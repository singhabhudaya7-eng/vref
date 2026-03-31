import { Request, Response } from 'express';
import { PostType, PostVisibility } from '@prisma/client';
import prisma from '../utils/prisma';
import { success, error, paginated, parsePagination, buildPagination } from '../utils/response';

// GET /feed
export async function getFeed(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = parsePagination(req.query);
  const userId = req.user?.userId;

  let where: Record<string, unknown> = {
    deletedAt: null,
    isApproved: true,
    visibility: 'Public' as PostVisibility,
  };

  if (userId) {
    // Get connection IDs
    const connections = await prisma.connection.findMany({
      where: {
        status: 'Accepted',
        OR: [{ requesterId: userId }, { receiverId: userId }],
      },
      select: { requesterId: true, receiverId: true },
    });
    const connectedUserIds = connections.map((c) =>
      c.requesterId === userId ? c.receiverId : c.requesterId,
    );

    where = {
      deletedAt: null,
      isApproved: true,
      OR: [
        { visibility: 'Public' },
        {
          visibility: 'Connections',
          authorId: { in: [...connectedUserIds, userId] },
        },
        { authorId: userId },
      ],
    };
  }

  const { postType } = req.query as { postType?: PostType };
  if (postType) (where as Record<string, unknown>).postType = postType;

  const [total, posts] = await Promise.all([
    prisma.post.count({ where }),
    prisma.post.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: {
            id: true, role: true,
            veteranProfile: { select: { fullName: true, profilePhotoUrl: true, rank: true, organisation: true } },
            employerProfile: { select: { companyName: true, logoUrl: true } },
          },
        },
        _count: { select: { likes: true, comments: true } },
        likes: userId ? { where: { userId }, select: { id: true } } : false,
      },
    }),
  ]);

  const formatted = posts.map((p) => ({
    ...p,
    isLikedByMe: userId ? (p.likes as unknown[]).length > 0 : false,
    likes: undefined,
  }));

  paginated(res, formatted, buildPagination(page, limit, total));
}

// POST /feed/posts
export async function createPost(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { content, mediaUrls, postType, visibility } = req.body as {
    content: string;
    mediaUrls?: string[];
    postType?: PostType;
    visibility?: PostVisibility;
  };

  if (!content || !content.trim()) {
    error(res, 'Post content is required', 400);
    return;
  }

  const post = await prisma.post.create({
    data: {
      authorId: req.user.userId,
      content: content.trim(),
      mediaUrls: mediaUrls || [],
      postType: postType || 'Update',
      visibility: visibility || 'Public',
      isApproved: true,
    },
    include: {
      author: {
        select: {
          id: true, role: true,
          veteranProfile: { select: { fullName: true, profilePhotoUrl: true } },
          employerProfile: { select: { companyName: true, logoUrl: true } },
        },
      },
    },
  });

  success(res, post, 'Post created', 201);
}

// DELETE /feed/posts/:id
export async function deletePost(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;
  const post = await prisma.post.findFirst({
    where: { id, deletedAt: null },
  });

  if (!post) { error(res, 'Post not found', 404); return; }

  // Allow author or admin to delete
  if (post.authorId !== req.user.userId && req.user.role !== 'ADMIN') {
    error(res, 'Access denied', 403);
    return;
  }

  await prisma.post.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  success(res, null, 'Post deleted');
}

// POST /feed/posts/:id/like
export async function toggleLike(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;
  const userId = req.user.userId;

  const post = await prisma.post.findFirst({ where: { id, deletedAt: null } });
  if (!post) { error(res, 'Post not found', 404); return; }

  const existing = await prisma.postLike.findUnique({
    where: { postId_userId: { postId: id, userId } },
  });

  if (existing) {
    await prisma.$transaction([
      prisma.postLike.delete({ where: { postId_userId: { postId: id, userId } } }),
      prisma.post.update({ where: { id }, data: { likesCount: { decrement: 1 } } }),
    ]);
    success(res, { liked: false }, 'Like removed');
  } else {
    await prisma.$transaction([
      prisma.postLike.create({ data: { postId: id, userId } }),
      prisma.post.update({ where: { id }, data: { likesCount: { increment: 1 } } }),
    ]);
    success(res, { liked: true }, 'Post liked');
  }
}

// POST /feed/posts/:id/comments
export async function addComment(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;
  const { content, parentCommentId } = req.body as {
    content: string;
    parentCommentId?: string;
  };

  if (!content || !content.trim()) {
    error(res, 'Comment content is required', 400);
    return;
  }

  const post = await prisma.post.findFirst({ where: { id, deletedAt: null } });
  if (!post) { error(res, 'Post not found', 404); return; }

  if (parentCommentId) {
    const parent = await prisma.postComment.findUnique({ where: { id: parentCommentId } });
    if (!parent || parent.postId !== id) {
      error(res, 'Parent comment not found', 404);
      return;
    }
  }

  const [comment] = await prisma.$transaction([
    prisma.postComment.create({
      data: {
        postId: id,
        userId: req.user.userId,
        content: content.trim(),
        parentCommentId: parentCommentId || null,
      },
    }),
    prisma.post.update({ where: { id }, data: { commentsCount: { increment: 1 } } }),
  ]);

  // Notify post author (not if they commented on their own post)
  if (post.authorId !== req.user.userId) {
    await prisma.notification.create({
      data: {
        userId: post.authorId,
        type: 'POST_COMMENT',
        title: 'New Comment',
        body: content.length > 60 ? content.substring(0, 60) + '...' : content,
        data: { postId: id, commentId: comment.id, commenterId: req.user.userId },
      },
    });
  }

  success(res, comment, 'Comment added', 201);
}

// GET /feed/stories
export async function listStories(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = parsePagination(req.query);

  const [total, stories] = await Promise.all([
    prisma.successStory.count({ where: { isApproved: true } }),
    prisma.successStory.findMany({
      where: { isApproved: true },
      skip,
      take: limit,
      orderBy: { publishedAt: 'desc' },
      include: {
        veteran: {
          select: {
            id: true, fullName: true, rank: true,
            organisation: true, profilePhotoUrl: true, state: true,
          },
        },
      },
    }),
  ]);

  paginated(res, stories, buildPagination(page, limit, total));
}

// POST /feed/stories
export async function submitStory(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Only veterans can submit success stories', 403); return; }

  const { headline, story, companyPlacedAt, roleTitle, salaryRange, photoUrl } = req.body as {
    headline: string;
    story: string;
    companyPlacedAt?: string;
    roleTitle?: string;
    salaryRange?: string;
    photoUrl?: string;
  };

  if (!headline || !story) {
    error(res, 'headline and story are required', 400);
    return;
  }

  const submission = await prisma.successStory.create({
    data: {
      veteranId: vp.id,
      headline,
      story,
      companyPlacedAt: companyPlacedAt || null,
      roleTitle: roleTitle || null,
      salaryRange: salaryRange || null,
      photoUrl: photoUrl || null,
      isApproved: false,
    },
  });

  success(res, submission, 'Story submitted for review. We will publish it once approved.', 201);
}
