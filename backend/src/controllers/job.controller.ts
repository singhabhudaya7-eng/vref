import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { SkillCategory, JobType, SalaryType, ApplicationStatus } from '@prisma/client';
import prisma from '../utils/prisma';
import { success, error, paginated, parsePagination, buildPagination } from '../utils/response';

// GET /jobs
export async function listJobs(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = parsePagination(req.query);

  const {
    category, location, jobType, salaryMin, salaryMax,
    organisation, search, isFeatured,
  } = req.query as Record<string, string>;

  const where: Record<string, unknown> = {
    isActive: true,
    isApproved: true,
    deletedAt: null,
  };

  if (category) where.jobCategory = category as SkillCategory;
  if (location) where.location = { contains: location, mode: 'insensitive' };
  if (jobType) where.jobType = jobType as JobType;
  if (isFeatured === 'true') where.isFeatured = true;
  if (organisation) {
    where.preferredOrganisations = { has: organisation };
  }
  if (salaryMin || salaryMax) {
    where.salaryMin = {
      ...(salaryMin ? { gte: parseInt(salaryMin, 10) } : {}),
    };
    if (salaryMax) {
      where.salaryMax = { lte: parseInt(salaryMax, 10) };
    }
  }
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [total, jobs] = await Promise.all([
    prisma.jobListing.count({ where }),
    prisma.jobListing.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ isFeatured: 'desc' }, { postedAt: 'desc' }],
      include: {
        employer: {
          select: {
            id: true, companyName: true, logoUrl: true,
            city: true, state: true, isVerified: true,
          },
        },
        _count: { select: { applications: true } },
      },
    }),
  ]);

  // Increment view counts in background (fire and forget)
  const jobIds = jobs.map((j) => j.id);
  if (jobIds.length > 0) {
    prisma.jobListing
      .updateMany({ where: { id: { in: jobIds } }, data: { viewCount: { increment: 1 } } })
      .catch(() => null);
  }

  paginated(res, jobs, buildPagination(page, limit, total));
}

// GET /jobs/:id
export async function getJob(req: Request, res: Response): Promise<void> {
  const { id } = req.params;

  const job = await prisma.jobListing.findFirst({
    where: { id, isActive: true, isApproved: true, deletedAt: null },
    include: {
      employer: {
        include: { badges: true },
      },
    },
  });

  if (!job) { error(res, 'Job not found', 404); return; }

  // Increment view count
  await prisma.jobListing.update({
    where: { id },
    data: { viewCount: { increment: 1 } },
  });

  success(res, job);
}

// POST /jobs
export async function createJob(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const errors = validationResult(req);
  if (!errors.isEmpty()) { error(res, errors.array()[0].msg as string, 422); return; }

  const ep = await prisma.employerProfile.findUnique({ where: { userId: req.user.userId } });
  if (!ep) { error(res, 'Employer profile not found', 404); return; }

  const {
    title, description, requirements, skillsRequired, jobCategory,
    location, salaryMin, salaryMax, salaryType, jobType,
    preferredOrganisations, preferredRankCategories, minYearsService,
    maxAgeYears, expiresAt,
  } = req.body as {
    title: string;
    description: string;
    requirements?: string;
    skillsRequired?: string[];
    jobCategory?: SkillCategory;
    location: string;
    salaryMin?: number;
    salaryMax?: number;
    salaryType?: SalaryType;
    jobType?: JobType;
    preferredOrganisations?: string[];
    preferredRankCategories?: string[];
    minYearsService?: number;
    maxAgeYears?: number;
    expiresAt?: string;
  };

  if (!title || !description || !location) {
    error(res, 'title, description, and location are required', 400);
    return;
  }

  const job = await prisma.jobListing.create({
    data: {
      employerId: ep.id,
      title,
      description,
      requirements: requirements || null,
      skillsRequired: skillsRequired || [],
      jobCategory: jobCategory || null,
      location,
      salaryMin: salaryMin || null,
      salaryMax: salaryMax || null,
      salaryType: salaryType || 'Monthly',
      jobType: jobType || 'FullTime',
      preferredOrganisations: preferredOrganisations || [],
      preferredRankCategories: preferredRankCategories || [],
      minYearsService: minYearsService || null,
      maxAgeYears: maxAgeYears || null,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      isApproved: false,
      isActive: false,
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: req.user.userId,
      action: 'JOB_CREATED',
      entity: 'job_listings',
      entityId: job.id,
    },
  });

  success(res, job, 'Job listing submitted for approval', 201);
}

// PATCH /jobs/:id
export async function updateJob(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;
  const ep = await prisma.employerProfile.findUnique({ where: { userId: req.user.userId } });
  if (!ep) { error(res, 'Employer profile not found', 404); return; }

  const job = await prisma.jobListing.findFirst({
    where: { id, employerId: ep.id, deletedAt: null },
  });
  if (!job) { error(res, 'Job not found or access denied', 404); return; }

  const {
    title, description, requirements, skillsRequired, jobCategory,
    location, salaryMin, salaryMax, salaryType, jobType,
    preferredOrganisations, preferredRankCategories, minYearsService,
    maxAgeYears, expiresAt, isActive,
  } = req.body as Record<string, unknown>;

  const updated = await prisma.jobListing.update({
    where: { id },
    data: {
      ...(title !== undefined && { title: title as string }),
      ...(description !== undefined && { description: description as string }),
      ...(requirements !== undefined && { requirements: requirements as string }),
      ...(skillsRequired !== undefined && { skillsRequired: skillsRequired as string[] }),
      ...(jobCategory !== undefined && { jobCategory: jobCategory as SkillCategory }),
      ...(location !== undefined && { location: location as string }),
      ...(salaryMin !== undefined && { salaryMin: Number(salaryMin) }),
      ...(salaryMax !== undefined && { salaryMax: Number(salaryMax) }),
      ...(salaryType !== undefined && { salaryType: salaryType as SalaryType }),
      ...(jobType !== undefined && { jobType: jobType as JobType }),
      ...(preferredOrganisations !== undefined && { preferredOrganisations: preferredOrganisations as string[] }),
      ...(preferredRankCategories !== undefined && { preferredRankCategories: preferredRankCategories as string[] }),
      ...(minYearsService !== undefined && { minYearsService: Number(minYearsService) }),
      ...(maxAgeYears !== undefined && { maxAgeYears: Number(maxAgeYears) }),
      ...(expiresAt !== undefined && { expiresAt: new Date(expiresAt as string) }),
      ...(isActive !== undefined && { isActive: Boolean(isActive) }),
    },
  });

  success(res, updated, 'Job updated');
}

// DELETE /jobs/:id
export async function deleteJob(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;
  const ep = await prisma.employerProfile.findUnique({ where: { userId: req.user.userId } });
  if (!ep) { error(res, 'Employer profile not found', 404); return; }

  const job = await prisma.jobListing.findFirst({
    where: { id, employerId: ep.id, deletedAt: null },
  });
  if (!job) { error(res, 'Job not found or access denied', 404); return; }

  await prisma.jobListing.update({
    where: { id },
    data: { deletedAt: new Date(), isActive: false },
  });

  success(res, null, 'Job listing deleted');
}

// POST /jobs/:id/apply
export async function applyToJob(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;

  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  const job = await prisma.jobListing.findFirst({
    where: { id, isActive: true, isApproved: true, deletedAt: null },
    include: { employer: { select: { userId: true, companyName: true } } },
  });
  if (!job) { error(res, 'Job not found or not accepting applications', 404); return; }

  const existing = await prisma.jobApplication.findUnique({
    where: { jobId_veteranId: { jobId: id, veteranId: vp.id } },
  });
  if (existing) { error(res, 'You have already applied for this job', 409); return; }

  const { coverLetter, resumeUrl } = req.body as { coverLetter?: string; resumeUrl?: string };

  const [application] = await prisma.$transaction([
    prisma.jobApplication.create({
      data: {
        jobId: id,
        veteranId: vp.id,
        coverLetter: coverLetter || null,
        resumeUrl: resumeUrl || null,
        status: 'Applied',
      },
    }),
    prisma.jobListing.update({
      where: { id },
      data: { applicationCount: { increment: 1 } },
    }),
  ]);

  // Notify employer
  if (job.employer.userId) {
    await prisma.notification.create({
      data: {
        userId: job.employer.userId,
        type: 'NEW_APPLICATION',
        title: 'New Job Application',
        body: `${vp.fullName} has applied for ${job.title}`,
        data: { applicationId: application.id, jobId: id, veteranId: vp.id },
      },
    });
  }

  success(res, application, 'Application submitted successfully', 201);
}

// GET /jobs/:id/applicants
export async function getApplicants(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;
  const ep = await prisma.employerProfile.findUnique({ where: { userId: req.user.userId } });
  if (!ep) { error(res, 'Employer profile not found', 404); return; }

  const job = await prisma.jobListing.findFirst({
    where: { id, employerId: ep.id, deletedAt: null },
  });
  if (!job) { error(res, 'Job not found or access denied', 404); return; }

  const { page, limit, skip } = parsePagination(req.query);
  const { status } = req.query as { status?: ApplicationStatus };

  const where: Record<string, unknown> = { jobId: id };
  if (status) where.status = status;

  const [total, applications] = await Promise.all([
    prisma.jobApplication.count({ where }),
    prisma.jobApplication.findMany({
      where,
      skip,
      take: limit,
      orderBy: { appliedAt: 'desc' },
      include: {
        veteran: {
          include: {
            skills: { take: 5 },
            awards: { take: 3 },
            user: { select: { email: true, isVerified: true } },
          },
        },
      },
    }),
  ]);

  paginated(res, applications, buildPagination(page, limit, total));
}

// PATCH /jobs/:jobId/applications/:applicationId
export async function updateApplicationStatus(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { jobId, applicationId } = req.params;
  const ep = await prisma.employerProfile.findUnique({ where: { userId: req.user.userId } });
  if (!ep) { error(res, 'Employer profile not found', 404); return; }

  const application = await prisma.jobApplication.findFirst({
    where: {
      id: applicationId,
      jobId,
      job: { employerId: ep.id },
    },
    include: {
      veteran: { select: { userId: true, fullName: true } },
      job: { select: { title: true } },
    },
  });
  if (!application) { error(res, 'Application not found or access denied', 404); return; }

  const { status, employerNotes, interviewDate } = req.body as {
    status: ApplicationStatus;
    employerNotes?: string;
    interviewDate?: string;
  };

  if (!status) { error(res, 'status is required', 400); return; }

  const updated = await prisma.jobApplication.update({
    where: { id: applicationId },
    data: {
      status,
      lastStatusUpdate: new Date(),
      ...(employerNotes !== undefined && { employerNotes }),
      ...(interviewDate !== undefined && { interviewDate: new Date(interviewDate) }),
    },
  });

  // Notify veteran
  const statusMessages: Record<string, string> = {
    Reviewed: 'Your application has been reviewed',
    Shortlisted: 'Congratulations! You have been shortlisted',
    Interview: `You have been invited for an interview${interviewDate ? ` on ${new Date(interviewDate).toLocaleDateString('en-IN')}` : ''}`,
    Offered: 'Congratulations! You have received a job offer',
    Rejected: 'We regret to inform you that your application was not selected',
  };

  if (application.veteran.userId) {
    await prisma.notification.create({
      data: {
        userId: application.veteran.userId,
        type: 'APPLICATION_STATUS_UPDATE',
        title: 'Application Status Update',
        body: statusMessages[status] || `Your application status has been updated to ${status}`,
        data: { applicationId, jobId, status },
      },
    });
  }

  success(res, updated, 'Application status updated');
}

// POST /jobs/:id/save
export async function toggleSaveJob(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;
  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  const job = await prisma.jobListing.findFirst({ where: { id, deletedAt: null } });
  if (!job) { error(res, 'Job not found', 404); return; }

  const existing = await prisma.savedJob.findUnique({
    where: { veteranId_jobId: { veteranId: vp.id, jobId: id } },
  });

  if (existing) {
    await prisma.savedJob.delete({
      where: { veteranId_jobId: { veteranId: vp.id, jobId: id } },
    });
    success(res, { saved: false }, 'Job removed from saved list');
  } else {
    await prisma.savedJob.create({ data: { veteranId: vp.id, jobId: id } });
    success(res, { saved: true }, 'Job saved');
  }
}

// GET /jobs/saved
export async function savedJobs(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  const { page, limit, skip } = parsePagination(req.query);

  const [total, saved] = await Promise.all([
    prisma.savedJob.count({ where: { veteranId: vp.id } }),
    prisma.savedJob.findMany({
      where: { veteranId: vp.id },
      skip,
      take: limit,
      orderBy: { savedAt: 'desc' },
      include: {
        job: {
          include: {
            employer: { select: { companyName: true, logoUrl: true, isVerified: true } },
          },
        },
      },
    }),
  ]);

  paginated(res, saved, buildPagination(page, limit, total));
}

// GET /jobs/employer/listings
export async function employerListings(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const ep = await prisma.employerProfile.findUnique({ where: { userId: req.user.userId } });
  if (!ep) { error(res, 'Employer profile not found', 404); return; }

  const { page, limit, skip } = parsePagination(req.query);

  const [total, jobs] = await Promise.all([
    prisma.jobListing.count({ where: { employerId: ep.id, deletedAt: null } }),
    prisma.jobListing.findMany({
      where: { employerId: ep.id, deletedAt: null },
      skip,
      take: limit,
      orderBy: { postedAt: 'desc' },
      include: {
        _count: { select: { applications: true } },
      },
    }),
  ]);

  paginated(res, jobs, buildPagination(page, limit, total));
}
