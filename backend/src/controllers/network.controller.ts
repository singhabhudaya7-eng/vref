import { Request, Response } from 'express';
import { ConnectionStatus } from '@prisma/client';
import prisma from '../utils/prisma';
import { success, error, paginated, parsePagination, buildPagination } from '../utils/response';

// GET /network/connections
export async function listConnections(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const userId = req.user.userId;
  const { page, limit, skip } = parsePagination(req.query);

  const where = {
    status: 'Accepted' as ConnectionStatus,
    OR: [{ requesterId: userId }, { receiverId: userId }],
  };

  const [total, connections] = await Promise.all([
    prisma.connection.count({ where }),
    prisma.connection.findMany({
      where,
      skip,
      take: limit,
      orderBy: { acceptedAt: 'desc' },
      include: {
        requester: {
          select: {
            id: true, email: true, role: true,
            veteranProfile: { select: { id: true, fullName: true, rank: true, organisation: true, profilePhotoUrl: true } },
            employerProfile: { select: { id: true, companyName: true, logoUrl: true } },
          },
        },
        receiver: {
          select: {
            id: true, email: true, role: true,
            veteranProfile: { select: { id: true, fullName: true, rank: true, organisation: true, profilePhotoUrl: true } },
            employerProfile: { select: { id: true, companyName: true, logoUrl: true } },
          },
        },
      },
    }),
  ]);

  // Return the "other" user for each connection
  const formatted = connections.map((c) => ({
    ...c,
    otherUser: c.requesterId === userId ? c.receiver : c.requester,
  }));

  paginated(res, formatted, buildPagination(page, limit, total));
}

// GET /network/suggestions
export async function suggestions(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const userId = req.user.userId;

  // Get existing connections/requests
  const existing = await prisma.connection.findMany({
    where: { OR: [{ requesterId: userId }, { receiverId: userId }] },
    select: { requesterId: true, receiverId: true },
  });
  const connectedIds = new Set<string>();
  for (const c of existing) {
    connectedIds.add(c.requesterId === userId ? c.receiverId : c.requesterId);
  }
  connectedIds.add(userId);

  const excludedIds = Array.from(connectedIds);

  let suggestedUsers: unknown[] = [];

  if (req.user.role === 'VETERAN') {
    const vp = await prisma.veteranProfile.findUnique({
      where: { userId },
      select: { organisation: true, skills: { select: { skillCategory: true }, take: 3 } },
    });

    if (vp) {
      const skillCategories = vp.skills.map((s) => s.skillCategory);

      // Find veterans from same organisation or same skill categories
      const similarVeterans = await prisma.veteranProfile.findMany({
        where: {
          userId: { notIn: excludedIds },
          deletedAt: null,
          OR: [
            { organisation: vp.organisation },
            skillCategories.length > 0
              ? { skills: { some: { skillCategory: { in: skillCategories } } } }
              : {},
          ],
        },
        take: 10,
        include: {
          user: { select: { id: true, email: true, role: true } },
          skills: { take: 3 },
        },
      });

      suggestedUsers = similarVeterans.map((v) => ({
        userId: v.userId,
        profile: v,
        reason: v.organisation === vp.organisation ? 'Same organisation' : 'Similar skills',
      }));
    }
  } else {
    // For employers, suggest other active employers
    const employers = await prisma.employerProfile.findMany({
      where: {
        userId: { notIn: excludedIds },
        deletedAt: null,
      },
      take: 10,
      include: {
        user: { select: { id: true, email: true, role: true } },
      },
    });
    suggestedUsers = employers.map((e) => ({
      userId: e.userId,
      profile: e,
      reason: 'Employer network',
    }));
  }

  success(res, suggestedUsers);
}

// POST /network/connect/:userId
export async function sendConnectionRequest(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { userId: targetUserId } = req.params;
  const requesterId = req.user.userId;

  if (targetUserId === requesterId) {
    error(res, 'Cannot connect with yourself', 400);
    return;
  }

  const targetUser = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!targetUser) { error(res, 'User not found', 404); return; }

  // Check if connection already exists
  const existing = await prisma.connection.findFirst({
    where: {
      OR: [
        { requesterId, receiverId: targetUserId },
        { requesterId: targetUserId, receiverId: requesterId },
      ],
    },
  });

  if (existing) {
    const msgs: Record<ConnectionStatus, string> = {
      Pending: 'Connection request already sent',
      Accepted: 'You are already connected',
      Rejected: 'Connection was previously rejected',
      Blocked: 'Cannot connect with this user',
    };
    error(res, msgs[existing.status] || 'Connection already exists', 409);
    return;
  }

  const connection = await prisma.connection.create({
    data: { requesterId, receiverId: targetUserId, status: 'Pending' },
  });

  // Notify target user
  await prisma.notification.create({
    data: {
      userId: targetUserId,
      type: 'CONNECTION_REQUEST',
      title: 'New Connection Request',
      body: 'Someone wants to connect with you on VREF.',
      data: { connectionId: connection.id, requesterId },
    },
  });

  success(res, connection, 'Connection request sent', 201);
}

// PATCH /network/connect/:connectionId
export async function respondToConnection(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { connectionId } = req.params;
  const { action } = req.body as { action: 'accept' | 'reject' | 'block' };

  if (!['accept', 'reject', 'block'].includes(action)) {
    error(res, 'action must be accept, reject, or block', 400);
    return;
  }

  const connection = await prisma.connection.findUnique({ where: { id: connectionId } });
  if (!connection) { error(res, 'Connection request not found', 404); return; }
  if (connection.receiverId !== req.user.userId) {
    error(res, 'Not authorized to respond to this request', 403);
    return;
  }
  if (connection.status !== 'Pending' && action !== 'block') {
    error(res, 'Connection request already responded to', 400);
    return;
  }

  const statusMap: Record<string, ConnectionStatus> = {
    accept: 'Accepted',
    reject: 'Rejected',
    block: 'Blocked',
  };
  const newStatus = statusMap[action];

  const updated = await prisma.connection.update({
    where: { id: connectionId },
    data: {
      status: newStatus,
      ...(newStatus === 'Accepted' && { acceptedAt: new Date() }),
    },
  });

  if (newStatus === 'Accepted') {
    await prisma.notification.create({
      data: {
        userId: connection.requesterId,
        type: 'CONNECTION_ACCEPTED',
        title: 'Connection Accepted',
        body: 'Your connection request has been accepted.',
        data: { connectionId, receiverId: req.user.userId },
      },
    });
  }

  success(res, updated, `Connection ${action}ed`);
}

// GET /network/inbox
export async function inbox(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const userId = req.user.userId;
  const { page, limit, skip } = parsePagination(req.query);

  const [total, threads] = await Promise.all([
    prisma.conversationThread.count({
      where: { OR: [{ participant1Id: userId }, { participant2Id: userId }] },
    }),
    prisma.conversationThread.findMany({
      where: { OR: [{ participant1Id: userId }, { participant2Id: userId }] },
      skip,
      take: limit,
      orderBy: { lastMessageAt: 'desc' },
      include: {
        participant1: {
          select: {
            id: true, email: true, role: true,
            veteranProfile: { select: { fullName: true, profilePhotoUrl: true } },
            employerProfile: { select: { companyName: true, logoUrl: true } },
          },
        },
        participant2: {
          select: {
            id: true, email: true, role: true,
            veteranProfile: { select: { fullName: true, profilePhotoUrl: true } },
            employerProfile: { select: { companyName: true, logoUrl: true } },
          },
        },
      },
    }),
  ]);

  const formatted = threads.map((t) => {
    const isP1 = t.participant1Id === userId;
    const otherUser = isP1 ? t.participant2 : t.participant1;
    const unreadCount = isP1 ? t.unreadCount1 : t.unreadCount2;
    return { ...t, otherUser, unreadCount };
  });

  paginated(res, formatted, buildPagination(page, limit, total));
}

// GET /network/threads/:threadId
export async function getThread(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { threadId } = req.params;
  const userId = req.user.userId;
  const { page, limit, skip } = parsePagination(req.query);

  const thread = await prisma.conversationThread.findUnique({ where: { id: threadId } });
  if (!thread) { error(res, 'Thread not found', 404); return; }
  if (thread.participant1Id !== userId && thread.participant2Id !== userId) {
    error(res, 'Access denied', 403);
    return;
  }

  const isP1 = thread.participant1Id === userId;

  const [total, messages] = await Promise.all([
    prisma.message.count({ where: { threadId } }),
    prisma.message.findMany({
      where: { threadId },
      skip,
      take: limit,
      orderBy: { sentAt: 'asc' },
      include: {
        sender: {
          select: {
            id: true, role: true,
            veteranProfile: { select: { fullName: true, profilePhotoUrl: true } },
            employerProfile: { select: { companyName: true, logoUrl: true } },
          },
        },
      },
    }),
  ]);

  // Mark messages from other user as read
  await prisma.message.updateMany({
    where: { threadId, receiverId: userId, isRead: false },
    data: { isRead: true },
  });

  // Reset unread count
  await prisma.conversationThread.update({
    where: { id: threadId },
    data: isP1 ? { unreadCount1: 0 } : { unreadCount2: 0 },
  });

  paginated(res, messages, buildPagination(page, limit, total));
}

// POST /network/messages/:userId
export async function sendMessage(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { userId: receiverId } = req.params;
  const senderId = req.user.userId;
  const { content } = req.body as { content?: string };

  if (!content || !content.trim()) {
    error(res, 'Message content is required', 400);
    return;
  }

  const receiver = await prisma.user.findUnique({ where: { id: receiverId } });
  if (!receiver) { error(res, 'User not found', 404); return; }

  if (senderId === receiverId) {
    error(res, 'Cannot message yourself', 400);
    return;
  }

  // Determine canonical participant order (smaller id is participant1)
  const p1Id = senderId < receiverId ? senderId : receiverId;
  const p2Id = senderId < receiverId ? receiverId : senderId;
  const isP1Sender = senderId === p1Id;

  // Upsert thread
  const thread = await prisma.conversationThread.upsert({
    where: { participant1Id_participant2Id: { participant1Id: p1Id, participant2Id: p2Id } },
    create: {
      participant1Id: p1Id,
      participant2Id: p2Id,
      lastMessageAt: new Date(),
      lastMessageSnippet: content.substring(0, 100),
      unreadCount1: isP1Sender ? 0 : 1,
      unreadCount2: isP1Sender ? 1 : 0,
    },
    update: {
      lastMessageAt: new Date(),
      lastMessageSnippet: content.substring(0, 100),
      ...(isP1Sender ? { unreadCount2: { increment: 1 } } : { unreadCount1: { increment: 1 } }),
    },
  });

  const message = await prisma.message.create({
    data: {
      senderId,
      receiverId,
      threadId: thread.id,
      content: content.trim(),
    },
  });

  // Notify receiver
  await prisma.notification.create({
    data: {
      userId: receiverId,
      type: 'NEW_MESSAGE',
      title: 'New Message',
      body: content.length > 50 ? content.substring(0, 50) + '...' : content,
      data: { threadId: thread.id, senderId, messageId: message.id },
    },
  });

  success(res, { message, threadId: thread.id }, 'Message sent', 201);
}

// PATCH /network/threads/:threadId/read
export async function markThreadRead(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { threadId } = req.params;
  const userId = req.user.userId;

  const thread = await prisma.conversationThread.findUnique({ where: { id: threadId } });
  if (!thread) { error(res, 'Thread not found', 404); return; }
  if (thread.participant1Id !== userId && thread.participant2Id !== userId) {
    error(res, 'Access denied', 403);
    return;
  }

  const isP1 = thread.participant1Id === userId;

  await Promise.all([
    prisma.message.updateMany({
      where: { threadId, receiverId: userId, isRead: false },
      data: { isRead: true },
    }),
    prisma.conversationThread.update({
      where: { id: threadId },
      data: isP1 ? { unreadCount1: 0 } : { unreadCount2: 0 },
    }),
  ]);

  success(res, null, 'Thread marked as read');
}
