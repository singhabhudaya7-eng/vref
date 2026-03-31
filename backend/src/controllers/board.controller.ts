import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { BoardRole, Organisation } from '@prisma/client';
import prisma from '../utils/prisma';
import { success, error } from '../utils/response';
import { sendMail } from '../utils/mailer';

// GET /board/members
export async function listMembers(req: Request, res: Response): Promise<void> {
  const members = await prisma.boardMember.findMany({
    where: { isActive: true, isPublic: true },
    orderBy: { displayOrder: 'asc' },
    select: {
      id: true,
      name: true,
      designation: true,
      formerRank: true,
      formerOrganisation: true,
      retirementYear: true,
      photoUrl: true,
      bio: true,
      boardRole: true,
      organisationRepresented: true,
      quote: true,
      displayOrder: true,
      joinedBoardAt: true,
    },
  });

  success(res, members);
}

// GET /board/members/:id
export async function getMember(req: Request, res: Response): Promise<void> {
  const { id } = req.params;

  const member = await prisma.boardMember.findFirst({
    where: { id, isActive: true, isPublic: true },
    include: {
      endorsements: {
        orderBy: { endorsedAt: 'desc' },
        take: 10,
        include: {
          veteran: {
            select: {
              id: true,
              fullName: true,
              rank: true,
              organisation: true,
              profilePhotoUrl: true,
            },
          },
        },
      },
    },
  });

  if (!member) { error(res, 'Board member not found', 404); return; }

  success(res, member);
}

// POST /board/members (Admin only)
export async function createMember(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const errors = validationResult(req);
  if (!errors.isEmpty()) { error(res, errors.array()[0].msg as string, 422); return; }

  const {
    name, designation, formerRank, formerOrganisation, retirementYear,
    photoUrl, bio, linkedinUrl, boardRole, organisationRepresented,
    isPublic, displayOrder, quote, userId,
  } = req.body as {
    name: string;
    designation: string;
    formerRank?: string;
    formerOrganisation?: Organisation;
    retirementYear?: number;
    photoUrl?: string;
    bio?: string;
    linkedinUrl?: string;
    boardRole?: BoardRole;
    organisationRepresented?: string;
    isPublic?: boolean;
    displayOrder?: number;
    quote?: string;
    userId?: string;
  };

  if (!name || !designation) {
    error(res, 'name and designation are required', 400);
    return;
  }

  const member = await prisma.boardMember.create({
    data: {
      name,
      designation,
      formerRank: formerRank || null,
      formerOrganisation: formerOrganisation || null,
      retirementYear: retirementYear || null,
      photoUrl: photoUrl || null,
      bio: bio || null,
      linkedinUrl: linkedinUrl || null,
      boardRole: boardRole || 'Advisor',
      organisationRepresented: organisationRepresented || null,
      isPublic: isPublic ?? true,
      displayOrder: displayOrder ?? 99,
      quote: quote || null,
      userId: userId || null,
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: req.user.userId,
      action: 'BOARD_MEMBER_CREATED',
      entity: 'board_members',
      entityId: member.id,
    },
  });

  success(res, member, 'Board member created', 201);
}

// PATCH /board/members/:id (Admin only)
export async function updateMember(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;
  const member = await prisma.boardMember.findUnique({ where: { id } });
  if (!member) { error(res, 'Board member not found', 404); return; }

  const {
    name, designation, formerRank, formerOrganisation, retirementYear,
    photoUrl, bio, linkedinUrl, boardRole, organisationRepresented,
    isPublic, isActive, displayOrder, quote,
  } = req.body as Record<string, unknown>;

  const updated = await prisma.boardMember.update({
    where: { id },
    data: {
      ...(name !== undefined && { name: name as string }),
      ...(designation !== undefined && { designation: designation as string }),
      ...(formerRank !== undefined && { formerRank: formerRank as string }),
      ...(formerOrganisation !== undefined && { formerOrganisation: formerOrganisation as Organisation }),
      ...(retirementYear !== undefined && { retirementYear: Number(retirementYear) }),
      ...(photoUrl !== undefined && { photoUrl: photoUrl as string }),
      ...(bio !== undefined && { bio: bio as string }),
      ...(linkedinUrl !== undefined && { linkedinUrl: linkedinUrl as string }),
      ...(boardRole !== undefined && { boardRole: boardRole as BoardRole }),
      ...(organisationRepresented !== undefined && { organisationRepresented: organisationRepresented as string }),
      ...(isPublic !== undefined && { isPublic: Boolean(isPublic) }),
      ...(isActive !== undefined && { isActive: Boolean(isActive) }),
      ...(displayOrder !== undefined && { displayOrder: Number(displayOrder) }),
      ...(quote !== undefined && { quote: quote as string }),
    },
  });

  success(res, updated, 'Board member updated');
}

// POST /board/endorse/:veteranId (Board member only)
export async function endorseVeteran(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { veteranId } = req.params;

  const boardMember = await prisma.boardMember.findUnique({ where: { userId: req.user.userId } });
  if (!boardMember) { error(res, 'Board member profile not found', 404); return; }

  const veteran = await prisma.veteranProfile.findFirst({
    where: { id: veteranId, deletedAt: null },
  });
  if (!veteran) { error(res, 'Veteran not found', 404); return; }

  const { endorsedSkills, note } = req.body as {
    endorsedSkills?: string[];
    note?: string;
  };

  const endorsement = await prisma.boardEndorsement.upsert({
    where: {
      boardMemberId_veteranId: { boardMemberId: boardMember.id, veteranId },
    },
    create: {
      boardMemberId: boardMember.id,
      veteranId,
      endorsedSkills: endorsedSkills || [],
      note: note || null,
    },
    update: {
      endorsedSkills: endorsedSkills || [],
      note: note || null,
      endorsedAt: new Date(),
    },
  });

  // Notify veteran
  if (veteran.userId) {
    await prisma.notification.create({
      data: {
        userId: veteran.userId,
        type: 'BOARD_ENDORSEMENT',
        title: 'You have been endorsed!',
        body: `${boardMember.name} (${boardMember.designation}) has endorsed your profile.`,
        data: { boardMemberId: boardMember.id, endorsementId: endorsement.id },
      },
    });
  }

  success(res, endorsement, 'Veteran endorsed successfully', 201);
}

// POST /board/interest (Public)
export async function expressInterest(req: Request, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) { error(res, errors.array()[0].msg as string, 422); return; }

  const { name, email, phone, organisation, message, interestType } = req.body as {
    name: string;
    email: string;
    phone?: string;
    organisation?: string;
    message?: string;
    interestType?: string;
  };

  if (!name || !email) {
    error(res, 'name and email are required', 400);
    return;
  }

  // Save to email_logs
  await prisma.emailLog.create({
    data: {
      templateName: 'interest_form',
      toEmail: email,
      status: 'received',
    },
  });

  // Send notification to admin
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@vref.in';
  const interestHtml = `
    <h2>New Interest Form Submission</h2>
    <table style="border-collapse: collapse; width: 100%;">
      <tr><td style="padding: 8px; font-weight: bold;">Name:</td><td style="padding: 8px;">${name}</td></tr>
      <tr><td style="padding: 8px; font-weight: bold;">Email:</td><td style="padding: 8px;">${email}</td></tr>
      ${phone ? `<tr><td style="padding: 8px; font-weight: bold;">Phone:</td><td style="padding: 8px;">${phone}</td></tr>` : ''}
      ${organisation ? `<tr><td style="padding: 8px; font-weight: bold;">Organisation:</td><td style="padding: 8px;">${organisation}</td></tr>` : ''}
      ${interestType ? `<tr><td style="padding: 8px; font-weight: bold;">Interest Type:</td><td style="padding: 8px;">${interestType}</td></tr>` : ''}
      ${message ? `<tr><td style="padding: 8px; font-weight: bold;">Message:</td><td style="padding: 8px;">${message}</td></tr>` : ''}
      <tr><td style="padding: 8px; font-weight: bold;">Submitted At:</td><td style="padding: 8px;">${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</td></tr>
    </table>
  `;

  try {
    await sendMail({
      to: adminEmail,
      subject: `VREF Interest Form: ${name} (${interestType || 'General'})`,
      html: interestHtml,
    });

    // Send acknowledgement to submitter
    await sendMail({
      to: email,
      subject: 'Thank you for your interest in VREF',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2D5016;">Thank You, ${name}!</h2>
          <p>We have received your enquiry and our team will get in touch with you within 2-3 business days.</p>
          <p>In the meantime, you can explore VREF's initiatives at <a href="https://vref.in">vref.in</a>.</p>
          <p>Jai Hind!</p>
          <p><strong>Team VREF</strong></p>
        </div>
      `,
    });
  } catch {
    // Non-fatal
  }

  success(res, null, 'Thank you for your interest. We will be in touch shortly.');
}
