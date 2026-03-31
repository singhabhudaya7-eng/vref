import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { success, error, paginated, parsePagination, buildPagination } from '../utils/response';

// GET /admin/stats
export async function dashboardStats(req: Request, res: Response): Promise<void> {
  const [
    totalVeterans,
    totalEmployers,
    totalJobs,
    totalApplications,
    totalPlacements,
    totalBoardMembers,
    pendingJobs,
    pendingStories,
    recentActivity,
  ] = await Promise.all([
    prisma.veteranProfile.count({ where: { deletedAt: null } }),
    prisma.employerProfile.count({ where: { deletedAt: null } }),
    prisma.jobListing.count({ where: { isActive: true, isApproved: true, deletedAt: null } }),
    prisma.jobApplication.count(),
    prisma.jobApplication.count({ where: { status: 'Offered' } }),
    prisma.boardMember.count({ where: { isActive: true } }),
    prisma.jobListing.count({ where: { isApproved: false, deletedAt: null } }),
    prisma.successStory.count({ where: { isApproved: false } }),
    prisma.activityLog.findMany({
      take: 10,
      orderBy: { timestamp: 'desc' },
      include: {
        user: { select: { email: true, role: true } },
      },
    }),
  ]);

  success(res, {
    totalVeterans,
    totalEmployers,
    totalJobs,
    totalApplications,
    totalPlacements,
    totalBoardMembers,
    pendingJobs,
    pendingStories,
    recentActivity,
  });
}

// GET /admin/veterans
export async function listAllVeterans(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = parsePagination(req.query);
  const { search, organisation, isVerifiedByBoard } = req.query as Record<string, string>;

  const where: Record<string, unknown> = { deletedAt: null };
  if (organisation) where.organisation = organisation;
  if (isVerifiedByBoard !== undefined) where.isVerifiedByBoard = isVerifiedByBoard === 'true';
  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: 'insensitive' } },
      { serviceNumber: { contains: search, mode: 'insensitive' } },
      { rank: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [total, veterans] = await Promise.all([
    prisma.veteranProfile.count({ where }),
    prisma.veteranProfile.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, email: true, phone: true, isVerified: true, isActive: true, createdAt: true } },
        skills: { take: 3 },
        _count: { select: { applications: true } },
      },
    }),
  ]);

  paginated(res, veterans, buildPagination(page, limit, total));
}

// PATCH /admin/veterans/:id/verify
export async function verifyVeteran(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;
  const veteran = await prisma.veteranProfile.findFirst({ where: { id, deletedAt: null } });
  if (!veteran) { error(res, 'Veteran not found', 404); return; }

  const updated = await prisma.veteranProfile.update({
    where: { id },
    data: { isVerifiedByBoard: true },
  });

  // Notify veteran
  await prisma.notification.create({
    data: {
      userId: veteran.userId,
      type: 'PROFILE_VERIFIED',
      title: 'Profile Verified',
      body: 'Congratulations! Your profile has been verified by the VREF Board.',
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: req.user.userId,
      action: 'VETERAN_VERIFIED',
      entity: 'veteran_profiles',
      entityId: id,
    },
  });

  success(res, updated, 'Veteran profile verified');
}

// PATCH /admin/users/:id/suspend
export async function suspendUser(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;
  const { reason } = req.body as { reason?: string };

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) { error(res, 'User not found', 404); return; }

  if (user.role === 'ADMIN') {
    error(res, 'Cannot suspend admin users', 403);
    return;
  }

  await prisma.user.update({ where: { id }, data: { isActive: false } });

  // Revoke all refresh tokens
  await prisma.refreshToken.deleteMany({ where: { userId: id } });

  await prisma.activityLog.create({
    data: {
      userId: req.user.userId,
      action: 'USER_SUSPENDED',
      entity: 'users',
      entityId: id,
      metadata: { reason: reason || 'No reason provided' },
    },
  });

  success(res, null, 'User suspended');
}

// PATCH /admin/users/:id/reactivate
export async function reactivateUser(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) { error(res, 'User not found', 404); return; }

  await prisma.user.update({ where: { id }, data: { isActive: true } });

  await prisma.activityLog.create({
    data: {
      userId: req.user.userId,
      action: 'USER_REACTIVATED',
      entity: 'users',
      entityId: id,
    },
  });

  success(res, null, 'User reactivated');
}

// GET /admin/employers
export async function listAllEmployers(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = parsePagination(req.query);
  const { search, isVerified } = req.query as Record<string, string>;

  const where: Record<string, unknown> = { deletedAt: null };
  if (isVerified !== undefined) where.isVerified = isVerified === 'true';
  if (search) {
    where.OR = [
      { companyName: { contains: search, mode: 'insensitive' } },
      { contactPersonName: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [total, employers] = await Promise.all([
    prisma.employerProfile.count({ where }),
    prisma.employerProfile.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, email: true, isVerified: true, isActive: true, createdAt: true } },
        badges: true,
        _count: { select: { jobListings: true } },
      },
    }),
  ]);

  paginated(res, employers, buildPagination(page, limit, total));
}

// PATCH /admin/employers/:id/verify
export async function verifyEmployer(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;
  const ep = await prisma.employerProfile.findFirst({ where: { id, deletedAt: null } });
  if (!ep) { error(res, 'Employer not found', 404); return; }

  const updated = await prisma.employerProfile.update({
    where: { id },
    data: { isVerified: true },
  });

  await prisma.notification.create({
    data: {
      userId: ep.userId,
      type: 'EMPLOYER_VERIFIED',
      title: 'Company Verified',
      body: 'Your employer profile has been verified by VREF. You can now post job listings.',
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: req.user.userId,
      action: 'EMPLOYER_VERIFIED',
      entity: 'employer_profiles',
      entityId: id,
    },
  });

  success(res, updated, 'Employer verified');
}

// GET /admin/jobs
export async function listAllJobs(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = parsePagination(req.query);
  const { search, isApproved, isActive } = req.query as Record<string, string>;

  const where: Record<string, unknown> = { deletedAt: null };
  if (isApproved !== undefined) where.isApproved = isApproved === 'true';
  if (isActive !== undefined) where.isActive = isActive === 'true';
  if (search) {
    where.OR = [{ title: { contains: search, mode: 'insensitive' } }];
  }

  const [total, jobs] = await Promise.all([
    prisma.jobListing.count({ where }),
    prisma.jobListing.findMany({
      where,
      skip,
      take: limit,
      orderBy: { postedAt: 'desc' },
      include: {
        employer: { select: { companyName: true, logoUrl: true, isVerified: true } },
        _count: { select: { applications: true } },
      },
    }),
  ]);

  paginated(res, jobs, buildPagination(page, limit, total));
}

// PATCH /admin/jobs/:id/approve
export async function approveJob(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;
  const job = await prisma.jobListing.findFirst({ where: { id, deletedAt: null } });
  if (!job) { error(res, 'Job not found', 404); return; }

  const updated = await prisma.jobListing.update({
    where: { id },
    data: { isApproved: true, isActive: true },
    include: { employer: { select: { userId: true, companyName: true } } },
  });

  if (updated.employer.userId) {
    await prisma.notification.create({
      data: {
        userId: updated.employer.userId,
        type: 'JOB_APPROVED',
        title: 'Job Listing Approved',
        body: `Your job listing "${job.title}" has been approved and is now live.`,
        data: { jobId: id },
      },
    });
  }

  await prisma.activityLog.create({
    data: {
      userId: req.user.userId,
      action: 'JOB_APPROVED',
      entity: 'job_listings',
      entityId: id,
    },
  });

  success(res, updated, 'Job approved and activated');
}

// PATCH /admin/jobs/:id/feature
export async function featureJob(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;
  const job = await prisma.jobListing.findFirst({ where: { id, deletedAt: null } });
  if (!job) { error(res, 'Job not found', 404); return; }

  const updated = await prisma.jobListing.update({
    where: { id },
    data: { isFeatured: !job.isFeatured },
  });

  success(res, updated, `Job ${updated.isFeatured ? 'featured' : 'unfeatured'}`);
}

// GET /admin/board-members
export async function listBoardMembers(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = parsePagination(req.query);

  const [total, members] = await Promise.all([
    prisma.boardMember.count(),
    prisma.boardMember.findMany({
      skip,
      take: limit,
      orderBy: { displayOrder: 'asc' },
      include: {
        user: { select: { email: true, isActive: true } },
        _count: { select: { endorsements: true, verifiedVeterans: true } },
      },
    }),
  ]);

  paginated(res, members, buildPagination(page, limit, total));
}

// GET /admin/stats/snapshots
export async function statsSnapshots(req: Request, res: Response): Promise<void> {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const snapshots = await prisma.platformStatsSnapshot.findMany({
    where: { date: { gte: thirtyDaysAgo } },
    orderBy: { date: 'asc' },
  });

  success(res, snapshots);
}

// GET /admin/activity-logs
export async function activityLogs(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = parsePagination(req.query);
  const { action, userId } = req.query as Record<string, string>;

  const where: Record<string, unknown> = {};
  if (action) where.action = { contains: action, mode: 'insensitive' };
  if (userId) where.userId = userId;

  const [total, logs] = await Promise.all([
    prisma.activityLog.count({ where }),
    prisma.activityLog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { timestamp: 'desc' },
      include: {
        user: { select: { id: true, email: true, role: true } },
      },
    }),
  ]);

  paginated(res, logs, buildPagination(page, limit, total));
}

// GET /admin/stories
export async function listStories(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = parsePagination(req.query);
  const { isApproved } = req.query as { isApproved?: string };

  const where: Record<string, unknown> = {};
  if (isApproved !== undefined) where.isApproved = isApproved === 'true';

  const [total, stories] = await Promise.all([
    prisma.successStory.count({ where }),
    prisma.successStory.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        veteran: {
          select: {
            id: true, fullName: true, rank: true,
            organisation: true, profilePhotoUrl: true,
          },
        },
      },
    }),
  ]);

  paginated(res, stories, buildPagination(page, limit, total));
}

// PATCH /admin/stories/:id/approve
export async function approveStory(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;
  const story = await prisma.successStory.findUnique({ where: { id } });
  if (!story) { error(res, 'Story not found', 404); return; }

  const updated = await prisma.successStory.update({
    where: { id },
    data: { isApproved: true, publishedAt: new Date() },
    include: {
      veteran: { select: { userId: true, fullName: true } },
    },
  });

  if (updated.veteran.userId) {
    await prisma.notification.create({
      data: {
        userId: updated.veteran.userId,
        type: 'STORY_APPROVED',
        title: 'Your Success Story is Published!',
        body: `Your story "${story.headline}" has been published on VREF.`,
        data: { storyId: id },
      },
    });
  }

  await prisma.activityLog.create({
    data: {
      userId: req.user.userId,
      action: 'STORY_APPROVED',
      entity: 'success_stories',
      entityId: id,
    },
  });

  success(res, updated, 'Story approved and published');
}

// GET /admin/export/:type
export async function exportCsv(req: Request, res: Response): Promise<void> {
  const { type } = req.params;

  let data: unknown[] = [];
  let filename = 'export.csv';

  switch (type) {
    case 'veterans': {
      const veterans = await prisma.veteranProfile.findMany({
        where: { deletedAt: null },
        include: {
          user: { select: { email: true, phone: true, isVerified: true, isActive: true } },
        },
      });
      data = veterans.map((v) => ({
        id: v.id,
        serviceNumber: v.serviceNumber || '',
        fullName: v.fullName,
        rank: v.rank,
        rankCategory: v.rankCategory,
        organisation: v.organisation,
        state: v.state || '',
        age: v.age || '',
        openToWork: v.openToWork,
        isVerifiedByBoard: v.isVerifiedByBoard,
        email: v.user.email,
        phone: v.user.phone || '',
        isActive: v.user.isActive,
        isEmailVerified: v.user.isVerified,
        createdAt: v.createdAt.toISOString(),
      }));
      filename = 'vref_veterans.csv';
      break;
    }
    case 'employers': {
      const employers = await prisma.employerProfile.findMany({
        where: { deletedAt: null },
        include: {
          user: { select: { email: true, isVerified: true, isActive: true } },
          _count: { select: { jobListings: true } },
        },
      });
      data = employers.map((e) => ({
        id: e.id,
        companyName: e.companyName,
        industry: e.industry || '',
        city: e.city || '',
        state: e.state || '',
        isVerified: e.isVerified,
        contactPersonName: e.contactPersonName || '',
        email: e.user.email,
        totalJobs: e._count.jobListings,
        createdAt: e.createdAt.toISOString(),
      }));
      filename = 'vref_employers.csv';
      break;
    }
    case 'jobs': {
      const jobs = await prisma.jobListing.findMany({
        where: { deletedAt: null },
        include: {
          employer: { select: { companyName: true } },
          _count: { select: { applications: true } },
        },
      });
      data = jobs.map((j) => ({
        id: j.id,
        title: j.title,
        employer: j.employer.companyName,
        location: j.location,
        jobType: j.jobType,
        salaryMin: j.salaryMin || '',
        salaryMax: j.salaryMax || '',
        isActive: j.isActive,
        isApproved: j.isApproved,
        isFeatured: j.isFeatured,
        applications: j._count.applications,
        postedAt: j.postedAt.toISOString(),
      }));
      filename = 'vref_jobs.csv';
      break;
    }
    default:
      error(res, 'Export type must be veterans, employers, or jobs', 400);
      return;
  }

  if (data.length === 0) {
    success(res, [], 'No data to export');
    return;
  }

  // Build CSV
  const headers = Object.keys(data[0] as object);
  const csvRows = [
    headers.join(','),
    ...(data as Record<string, unknown>[]).map((row) =>
      headers
        .map((h) => {
          const val = String(row[h] ?? '').replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(','),
    ),
  ];
  const csv = csvRows.join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.status(200).send(csv);
}
