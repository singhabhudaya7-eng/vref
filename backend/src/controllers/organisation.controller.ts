import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { WelfareOrgType } from '@prisma/client';
import prisma from '../utils/prisma';
import { success, error } from '../utils/response';

// GET /organisations
export async function listOrgs(req: Request, res: Response): Promise<void> {
  const { type, isPartner } = req.query as { type?: WelfareOrgType; isPartner?: string };

  const where: Record<string, unknown> = { deletedAt: null };
  if (type) where.type = type;
  if (isPartner !== undefined) where.isPartner = isPartner === 'true';

  const orgs = await prisma.welfareOrganisation.findMany({
    where,
    orderBy: { name: 'asc' },
    include: {
      contacts: {
        where: { isPrimary: true },
        take: 1,
      },
    },
  });

  success(res, orgs);
}

// GET /organisations/:id
export async function getOrg(req: Request, res: Response): Promise<void> {
  const { id } = req.params;

  const org = await prisma.welfareOrganisation.findFirst({
    where: { id, deletedAt: null },
    include: {
      contacts: { orderBy: { isPrimary: 'desc' } },
    },
  });

  if (!org) { error(res, 'Organisation not found', 404); return; }

  success(res, org);
}

// POST /organisations (Admin only)
export async function createOrg(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const errors = validationResult(req);
  if (!errors.isEmpty()) { error(res, errors.array()[0].msg as string, 422); return; }

  const {
    name, type, parentOrganisation, contactEmail, contactPhone,
    website, logoUrl, description, isPartner, partnerSince,
    veteranCountApprox, dataShareAgreement,
    contacts,
  } = req.body as {
    name: string;
    type: WelfareOrgType;
    parentOrganisation?: string;
    contactEmail?: string;
    contactPhone?: string;
    website?: string;
    logoUrl?: string;
    description?: string;
    isPartner?: boolean;
    partnerSince?: string;
    veteranCountApprox?: number;
    dataShareAgreement?: boolean;
    contacts?: Array<{
      name: string;
      designation?: string;
      email?: string;
      phone?: string;
      isPrimary?: boolean;
    }>;
  };

  if (!name || !type) {
    error(res, 'name and type are required', 400);
    return;
  }

  const org = await prisma.welfareOrganisation.create({
    data: {
      name,
      type,
      parentOrganisation: parentOrganisation || null,
      contactEmail: contactEmail || null,
      contactPhone: contactPhone || null,
      website: website || null,
      logoUrl: logoUrl || null,
      description: description || null,
      isPartner: isPartner ?? false,
      partnerSince: partnerSince ? new Date(partnerSince) : null,
      veteranCountApprox: veteranCountApprox || null,
      dataShareAgreement: dataShareAgreement ?? false,
      contacts: contacts && contacts.length > 0
        ? {
            create: contacts.map((c) => ({
              name: c.name,
              designation: c.designation || null,
              email: c.email || null,
              phone: c.phone || null,
              isPrimary: c.isPrimary ?? false,
            })),
          }
        : undefined,
    },
    include: { contacts: true },
  });

  await prisma.activityLog.create({
    data: {
      userId: req.user.userId,
      action: 'ORG_CREATED',
      entity: 'welfare_organisations',
      entityId: org.id,
    },
  });

  success(res, org, 'Organisation created', 201);
}

// PATCH /organisations/:id (Admin only)
export async function updateOrg(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;
  const org = await prisma.welfareOrganisation.findFirst({ where: { id, deletedAt: null } });
  if (!org) { error(res, 'Organisation not found', 404); return; }

  const {
    name, type, parentOrganisation, contactEmail, contactPhone,
    website, logoUrl, description, isPartner, partnerSince,
    veteranCountApprox, dataShareAgreement,
  } = req.body as Record<string, unknown>;

  const updated = await prisma.welfareOrganisation.update({
    where: { id },
    data: {
      ...(name !== undefined && { name: name as string }),
      ...(type !== undefined && { type: type as WelfareOrgType }),
      ...(parentOrganisation !== undefined && { parentOrganisation: parentOrganisation as string }),
      ...(contactEmail !== undefined && { contactEmail: contactEmail as string }),
      ...(contactPhone !== undefined && { contactPhone: contactPhone as string }),
      ...(website !== undefined && { website: website as string }),
      ...(logoUrl !== undefined && { logoUrl: logoUrl as string }),
      ...(description !== undefined && { description: description as string }),
      ...(isPartner !== undefined && { isPartner: Boolean(isPartner) }),
      ...(partnerSince !== undefined && { partnerSince: new Date(partnerSince as string) }),
      ...(veteranCountApprox !== undefined && { veteranCountApprox: Number(veteranCountApprox) }),
      ...(dataShareAgreement !== undefined && { dataShareAgreement: Boolean(dataShareAgreement) }),
    },
    include: { contacts: true },
  });

  success(res, updated, 'Organisation updated');
}
