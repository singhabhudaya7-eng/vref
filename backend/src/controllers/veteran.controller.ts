import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { Organisation, RankCategory, SkillCategory, ProficiencyLevel, DocType } from '@prisma/client';
import prisma from '../utils/prisma';
import { success, error, paginated, parsePagination, buildPagination } from '../utils/response';

// GET /veterans
export async function listVeterans(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = parsePagination(req.query);

  const {
    organisation,
    rankCategory,
    skillCategory,
    state,
    openToWork,
    search,
    minAge,
    maxAge,
  } = req.query as Record<string, string>;

  const where: Record<string, unknown> = {
    deletedAt: null,
    isProfileComplete: true,
  };

  if (organisation) where.organisation = organisation as Organisation;
  if (rankCategory) where.rankCategory = rankCategory as RankCategory;
  if (state) where.state = { contains: state, mode: 'insensitive' };
  if (openToWork !== undefined) where.openToWork = openToWork === 'true';
  if (minAge || maxAge) {
    where.age = {
      ...(minAge ? { gte: parseInt(minAge, 10) } : {}),
      ...(maxAge ? { lte: parseInt(maxAge, 10) } : {}),
    };
  }
  if (skillCategory) {
    where.skills = {
      some: { skillCategory: skillCategory as SkillCategory },
    };
  }
  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: 'insensitive' } },
      { rank: { contains: search, mode: 'insensitive' } },
      { bio: { contains: search, mode: 'insensitive' } },
      { district: { contains: search, mode: 'insensitive' } },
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
        skills: {
          take: 3,
          orderBy: { createdAt: 'desc' },
        },
        user: {
          select: { id: true, email: true, isVerified: true, createdAt: true },
        },
      },
    }),
  ]);

  paginated(res, veterans, buildPagination(page, limit, total));
}

// GET /veterans/:id
export async function getVeteran(req: Request, res: Response): Promise<void> {
  const { id } = req.params;

  const veteran = await prisma.veteranProfile.findFirst({
    where: { id, deletedAt: null },
    include: {
      user: { select: { id: true, email: true, isVerified: true, createdAt: true } },
      skills: { orderBy: { skillCategory: 'asc' } },
      awards: { orderBy: { year: 'desc' } },
      serviceRecords: { orderBy: { fromDate: 'desc' } },
      education: { orderBy: { toYear: 'desc' } },
      courses: { orderBy: { completedYear: 'desc' } },
      endorsements: {
        include: {
          boardMember: {
            select: { name: true, designation: true, photoUrl: true, boardRole: true },
          },
        },
      },
      preferences: true,
    },
  });

  if (!veteran) {
    error(res, 'Veteran not found', 404);
    return;
  }

  // Log profile view
  const viewerId = req.user?.userId;
  await prisma.profileViewLog.create({
    data: {
      viewedVeteranId: id,
      viewedByUserId: viewerId || null,
    },
  });

  // Increment cached counter
  await prisma.veteranProfile.update({
    where: { id },
    data: { profileViews: { increment: 1 } },
  });

  success(res, veteran);
}

// PATCH /veterans/profile
export async function updateProfile(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const errors = validationResult(req);
  if (!errors.isEmpty()) { error(res, errors.array()[0].msg as string, 422); return; }

  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  const {
    fullName, rank, rankCategory, organisation, dateOfRetirement, yearsOfService,
    district, state, bio, linkedinUrl, openToWork, availableFrom,
    expectedSalaryMin, expectedSalaryMax, currentCity, age, serviceNumber,
  } = req.body as Record<string, unknown>;

  const updated = await prisma.veteranProfile.update({
    where: { id: vp.id },
    data: {
      ...(fullName !== undefined && { fullName: fullName as string }),
      ...(rank !== undefined && { rank: rank as string }),
      ...(rankCategory !== undefined && { rankCategory: rankCategory as RankCategory }),
      ...(organisation !== undefined && { organisation: organisation as Organisation }),
      ...(dateOfRetirement !== undefined && { dateOfRetirement: new Date(dateOfRetirement as string) }),
      ...(yearsOfService !== undefined && { yearsOfService: Number(yearsOfService) }),
      ...(district !== undefined && { district: district as string }),
      ...(state !== undefined && { state: state as string }),
      ...(bio !== undefined && { bio: bio as string }),
      ...(linkedinUrl !== undefined && { linkedinUrl: linkedinUrl as string }),
      ...(openToWork !== undefined && { openToWork: Boolean(openToWork) }),
      ...(availableFrom !== undefined && { availableFrom: new Date(availableFrom as string) }),
      ...(expectedSalaryMin !== undefined && { expectedSalaryMin: Number(expectedSalaryMin) }),
      ...(expectedSalaryMax !== undefined && { expectedSalaryMax: Number(expectedSalaryMax) }),
      ...(currentCity !== undefined && { currentCity: currentCity as string }),
      ...(age !== undefined && { age: Number(age) }),
      ...(serviceNumber !== undefined && { serviceNumber: serviceNumber as string }),
    },
  });

  // Recalculate profile completion
  const completionFields = [
    updated.fullName, updated.rank, updated.bio, updated.state,
    updated.profilePhotoUrl, updated.dateOfRetirement, updated.yearsOfService,
  ];
  const filled = completionFields.filter(Boolean).length;
  const isProfileComplete = filled >= 5;

  if (isProfileComplete !== updated.isProfileComplete) {
    await prisma.veteranProfile.update({ where: { id: vp.id }, data: { isProfileComplete } });
  }

  success(res, { ...updated, isProfileComplete });
}

// POST /veterans/skills
export async function addSkill(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  const { skillName, skillCategory, proficiencyLevel, yearsExp } = req.body as {
    skillName: string;
    skillCategory: SkillCategory;
    proficiencyLevel?: ProficiencyLevel;
    yearsExp?: number;
  };

  if (!skillName || !skillCategory) {
    error(res, 'skillName and skillCategory are required', 400);
    return;
  }

  const skill = await prisma.veteranSkill.create({
    data: {
      veteranId: vp.id,
      skillName,
      skillCategory,
      proficiencyLevel: proficiencyLevel || 'Intermediate',
      yearsExp: yearsExp || null,
    },
  });

  success(res, skill, 'Skill added', 201);
}

// DELETE /veterans/skills/:skillId
export async function removeSkill(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  const { skillId } = req.params;
  const skill = await prisma.veteranSkill.findFirst({ where: { id: skillId, veteranId: vp.id } });
  if (!skill) { error(res, 'Skill not found', 404); return; }

  await prisma.veteranSkill.delete({ where: { id: skillId } });
  success(res, null, 'Skill removed');
}

// POST /veterans/service-records
export async function addServiceRecord(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  const { organisation, unit, postingLocation, fromDate, toDate, roleTitle, highlights } = req.body as {
    organisation: Organisation;
    unit?: string;
    postingLocation?: string;
    fromDate: string;
    toDate?: string;
    roleTitle: string;
    highlights?: string;
  };

  if (!organisation || !fromDate || !roleTitle) {
    error(res, 'organisation, fromDate, and roleTitle are required', 400);
    return;
  }

  const record = await prisma.veteranServiceRecord.create({
    data: {
      veteranId: vp.id,
      organisation,
      unit: unit || null,
      postingLocation: postingLocation || null,
      fromDate: new Date(fromDate),
      toDate: toDate ? new Date(toDate) : null,
      roleTitle,
      highlights: highlights || null,
    },
  });

  success(res, record, 'Service record added', 201);
}

// POST /veterans/documents
export async function uploadDocument(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  const { docType, docUrl, fileName } = req.body as {
    docType: DocType;
    docUrl: string;
    fileName?: string;
  };

  if (!docType || !docUrl) {
    error(res, 'docType and docUrl are required', 400);
    return;
  }

  const doc = await prisma.veteranDocument.create({
    data: {
      veteranId: vp.id,
      docType,
      docUrl,
      fileName: fileName || null,
    },
  });

  success(res, doc, 'Document uploaded', 201);
}

// POST /veterans/awards
export async function addAward(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  const { awardName, awardedBy, year, description, documentUrl } = req.body as {
    awardName: string;
    awardedBy?: string;
    year?: number;
    description?: string;
    documentUrl?: string;
  };

  if (!awardName) { error(res, 'awardName is required', 400); return; }

  const award = await prisma.veteranAward.create({
    data: {
      veteranId: vp.id,
      awardName,
      awardedBy: awardedBy || null,
      year: year || null,
      description: description || null,
      documentUrl: documentUrl || null,
    },
  });

  success(res, award, 'Award added', 201);
}

// POST /veterans/education
export async function addEducation(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  const { degree, institution, fieldOfStudy, fromYear, toYear } = req.body as {
    degree: string;
    institution: string;
    fieldOfStudy?: string;
    fromYear?: number;
    toYear?: number;
  };

  if (!degree || !institution) { error(res, 'degree and institution are required', 400); return; }

  const edu = await prisma.veteranEducation.create({
    data: {
      veteranId: vp.id,
      degree,
      institution,
      fieldOfStudy: fieldOfStudy || null,
      fromYear: fromYear || null,
      toYear: toYear || null,
    },
  });

  success(res, edu, 'Education added', 201);
}

// POST /veterans/courses
export async function addCourse(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  const { courseName, institution, completedYear, certificateUrl } = req.body as {
    courseName: string;
    institution?: string;
    completedYear?: number;
    certificateUrl?: string;
  };

  if (!courseName) { error(res, 'courseName is required', 400); return; }

  const course = await prisma.veteranCourse.create({
    data: {
      veteranId: vp.id,
      courseName,
      institution: institution || null,
      completedYear: completedYear || null,
      certificateUrl: certificateUrl || null,
    },
  });

  success(res, course, 'Course added', 201);
}

// PUT /veterans/preferences
export async function updatePreferences(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  const {
    preferredJobTypes, preferredLocations, preferredSectors,
    willingToRelocate, willingForNightShift, willingForField,
  } = req.body as {
    preferredJobTypes?: string[];
    preferredLocations?: string[];
    preferredSectors?: string[];
    willingToRelocate?: boolean;
    willingForNightShift?: boolean;
    willingForField?: boolean;
  };

  const prefs = await prisma.veteranPreference.upsert({
    where: { veteranId: vp.id },
    create: {
      veteranId: vp.id,
      preferredJobTypes: preferredJobTypes || [],
      preferredLocations: preferredLocations || [],
      preferredSectors: preferredSectors || [],
      willingToRelocate: willingToRelocate ?? false,
      willingForNightShift: willingForNightShift ?? false,
      willingForField: willingForField ?? true,
    },
    update: {
      ...(preferredJobTypes !== undefined && { preferredJobTypes }),
      ...(preferredLocations !== undefined && { preferredLocations }),
      ...(preferredSectors !== undefined && { preferredSectors }),
      ...(willingToRelocate !== undefined && { willingToRelocate }),
      ...(willingForNightShift !== undefined && { willingForNightShift }),
      ...(willingForField !== undefined && { willingForField }),
    },
  });

  success(res, prefs, 'Preferences updated');
}

// POST /veterans/photo
export async function uploadPhoto(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  const { photoUrl } = req.body as { photoUrl?: string };
  if (!photoUrl) { error(res, 'photoUrl is required', 400); return; }

  const updated = await prisma.veteranProfile.update({
    where: { id: vp.id },
    data: { profilePhotoUrl: photoUrl },
  });

  success(res, { profilePhotoUrl: updated.profilePhotoUrl }, 'Photo updated');
}

// GET /veterans/dashboard
export async function dashboard(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const vp = await prisma.veteranProfile.findUnique({
    where: { userId: req.user.userId },
    include: {
      skills: true,
      awards: true,
      serviceRecords: true,
      education: true,
      courses: true,
      preferences: true,
    },
  });

  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  // Profile completion calculation
  const fields = [
    vp.fullName, vp.rank, vp.bio, vp.state, vp.profilePhotoUrl,
    vp.dateOfRetirement, vp.yearsOfService, vp.serviceNumber,
    vp.skills.length > 0, vp.serviceRecords.length > 0,
  ];
  const filled = fields.filter(Boolean).length;
  const profileCompletion = Math.round((filled / fields.length) * 100);

  // Recent applications (last 5)
  const recentApplications = await prisma.jobApplication.findMany({
    where: { veteranId: vp.id },
    orderBy: { appliedAt: 'desc' },
    take: 5,
    include: {
      job: {
        select: {
          id: true, title: true, location: true,
          employer: { select: { companyName: true, logoUrl: true } },
        },
      },
    },
  });

  // Profile views in last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const profileViewsLast30 = await prisma.profileViewLog.count({
    where: { viewedVeteranId: vp.id, timestamp: { gte: thirtyDaysAgo } },
  });

  // Matched open jobs (by skill category if preferences exist)
  let matchedJobs: unknown[] = [];
  if (vp.skills.length > 0) {
    const skillCategories = [...new Set(vp.skills.map((s) => s.skillCategory))];
    matchedJobs = await prisma.jobListing.findMany({
      where: {
        isActive: true,
        isApproved: true,
        deletedAt: null,
        jobCategory: { in: skillCategories },
      },
      take: 5,
      orderBy: { postedAt: 'desc' },
      select: { id: true, title: true, location: true, jobCategory: true, salaryMin: true, salaryMax: true },
    });
  }

  success(res, {
    profile: vp,
    profileCompletion,
    recentApplications,
    profileViewsLast30,
    totalProfileViews: vp.profileViews,
    matchedJobs,
  });
}

// GET /veterans/applications
export async function myApplications(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  const { page, limit, skip } = parsePagination(req.query);

  const [total, applications] = await Promise.all([
    prisma.jobApplication.count({ where: { veteranId: vp.id } }),
    prisma.jobApplication.findMany({
      where: { veteranId: vp.id },
      skip,
      take: limit,
      orderBy: { appliedAt: 'desc' },
      include: {
        job: {
          include: {
            employer: { select: { companyName: true, logoUrl: true, city: true, state: true } },
          },
        },
      },
    }),
  ]);

  paginated(res, applications, buildPagination(page, limit, total));
}

// GET /veterans/stats
export async function myStats(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  const [
    totalViews,
    totalApplications,
    applicationsByStatus,
  ] = await Promise.all([
    prisma.profileViewLog.count({ where: { viewedVeteranId: vp.id } }),
    prisma.jobApplication.count({ where: { veteranId: vp.id } }),
    prisma.jobApplication.groupBy({
      by: ['status'],
      where: { veteranId: vp.id },
      _count: { status: true },
    }),
  ]);

  const statusMap: Record<string, number> = {};
  for (const row of applicationsByStatus) {
    statusMap[row.status] = row._count.status;
  }

  success(res, {
    profileViews: vp.profileViews,
    totalProfileViewsLogged: totalViews,
    totalApplications,
    applicationsByStatus: statusMap,
  });
}

// POST /veterans/onboarding
export async function saveOnboardingStep(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const vp = await prisma.veteranProfile.findUnique({ where: { userId: req.user.userId } });
  if (!vp) { error(res, 'Veteran profile not found', 404); return; }

  const { step, data } = req.body as { step: number; data: Record<string, unknown> };

  if (!step || !data) {
    error(res, 'step and data are required', 400);
    return;
  }

  // Map step data to profile fields
  const updateData: Record<string, unknown> = {};

  switch (step) {
    case 1: // Basic info
      if (data.fullName) updateData.fullName = data.fullName;
      if (data.rank) updateData.rank = data.rank;
      if (data.rankCategory) updateData.rankCategory = data.rankCategory;
      if (data.organisation) updateData.organisation = data.organisation;
      if (data.serviceNumber) updateData.serviceNumber = data.serviceNumber;
      if (data.age) updateData.age = Number(data.age);
      break;
    case 2: // Service details
      if (data.dateOfRetirement) updateData.dateOfRetirement = new Date(data.dateOfRetirement as string);
      if (data.yearsOfService) updateData.yearsOfService = Number(data.yearsOfService);
      if (data.state) updateData.state = data.state;
      if (data.district) updateData.district = data.district;
      if (data.currentCity) updateData.currentCity = data.currentCity;
      break;
    case 3: // Bio & preferences
      if (data.bio) updateData.bio = data.bio;
      if (data.openToWork !== undefined) updateData.openToWork = Boolean(data.openToWork);
      if (data.expectedSalaryMin) updateData.expectedSalaryMin = Number(data.expectedSalaryMin);
      if (data.expectedSalaryMax) updateData.expectedSalaryMax = Number(data.expectedSalaryMax);
      if (data.linkedinUrl) updateData.linkedinUrl = data.linkedinUrl;
      break;
    default:
      error(res, 'Invalid step number', 400);
      return;
  }

  const updated = await prisma.veteranProfile.update({
    where: { id: vp.id },
    data: updateData,
  });

  success(res, updated, `Step ${step} saved`);
}
