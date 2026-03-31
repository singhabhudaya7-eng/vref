import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { UserRole } from '@prisma/client';
import prisma from '../utils/prisma';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { success, error } from '../utils/response';
import { sendMail, verifyEmailTemplate, passwordResetTemplate } from '../utils/mailer';

const BCRYPT_ROUNDS = 12;
const REFRESH_TOKEN_DAYS = 7;
const PASSWORD_RESET_HOURS = 1;
const EMAIL_VERIFY_HOURS = 24;
const DEVICE_INFO_PASSWORD_RESET = 'password-reset';
const DEVICE_INFO_EMAIL_VERIFY = 'email-verify';

function getRefreshExpiresAt(days = REFRESH_TOKEN_DAYS): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function getHoursExpiresAt(hours: number): Date {
  const d = new Date();
  d.setHours(d.getHours() + hours);
  return d;
}

// POST /auth/register
export async function register(req: Request, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    error(res, errors.array()[0].msg as string, 422);
    return;
  }

  const { email, password, role, fullName, phone, companyName } = req.body as {
    email: string;
    password: string;
    role: UserRole;
    fullName: string;
    phone?: string;
    companyName?: string;
  };

  const allowedRoles: UserRole[] = [UserRole.VETERAN, UserRole.EMPLOYER];
  if (!allowedRoles.includes(role)) {
    error(res, 'Role must be VETERAN or EMPLOYER', 400);
    return;
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    error(res, 'Email already registered', 409);
    return;
  }

  if (phone) {
    const existingPhone = await prisma.user.findUnique({ where: { phone } });
    if (existingPhone) {
      error(res, 'Phone number already registered', 409);
      return;
    }
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email,
      phone: phone || null,
      passwordHash,
      role,
    },
  });

  // Create profile record
  if (role === UserRole.VETERAN) {
    await prisma.veteranProfile.create({
      data: {
        userId: user.id,
        fullName: fullName || email.split('@')[0],
        rank: '',
        rankCategory: 'OR',
        organisation: 'OTHER',
      },
    });
  } else if (role === UserRole.EMPLOYER) {
    await prisma.employerProfile.create({
      data: {
        userId: user.id,
        companyName: companyName || fullName || email.split('@')[0],
        contactPersonName: fullName || null,
      },
    });
  }

  // Create email verification token (stored as refresh token with special device_info)
  const verifyToken = uuidv4();
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: verifyToken,
      expiresAt: getHoursExpiresAt(EMAIL_VERIFY_HOURS),
      deviceInfo: DEVICE_INFO_EMAIL_VERIFY,
    },
  });

  // Send verification email
  const frontendUrl = process.env.FRONTEND_URL || 'https://vref.in';
  const verifyLink = `${frontendUrl}/verify-email?token=${verifyToken}`;
  const displayName = fullName || companyName || email.split('@')[0];

  try {
    await sendMail({
      to: email,
      subject: 'Verify your VREF account',
      html: verifyEmailTemplate(displayName, verifyLink),
    });
  } catch {
    // Non-fatal — user can request resend
  }

  // Issue JWT tokens
  const payload = { userId: user.id, email: user.email, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshTokenValue = signRefreshToken(payload);

  const deviceInfo = (req.headers['user-agent'] || 'unknown').substring(0, 255);
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: refreshTokenValue,
      expiresAt: getRefreshExpiresAt(),
      deviceInfo,
    },
  });

  success(
    res,
    {
      accessToken,
      refreshToken: refreshTokenValue,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
    },
    'Registration successful. Please verify your email.',
    201,
  );
}

// POST /auth/login
export async function login(req: Request, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    error(res, errors.array()[0].msg as string, 422);
    return;
  }

  const { email, password } = req.body as { email: string; password: string };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    error(res, 'Invalid email or password', 401);
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    error(res, 'Invalid email or password', 401);
    return;
  }

  if (!user.isActive) {
    error(res, 'Your account has been suspended. Please contact support.', 403);
    return;
  }

  if (!user.isVerified) {
    error(res, 'Please verify your email before logging in.', 403);
    return;
  }

  const payload = { userId: user.id, email: user.email, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshTokenValue = signRefreshToken(payload);

  const deviceInfo = (req.headers['user-agent'] || 'unknown').substring(0, 255);
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: refreshTokenValue,
      expiresAt: getRefreshExpiresAt(),
      deviceInfo,
    },
  });

  // Log activity
  await prisma.activityLog.create({
    data: {
      userId: user.id,
      action: 'LOGIN',
      ipAddress: req.ip || null,
    },
  });

  success(res, {
    accessToken,
    refreshToken: refreshTokenValue,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
    },
  });
}

// POST /auth/refresh
export async function refreshToken(req: Request, res: Response): Promise<void> {
  const { refreshToken: token } = req.body as { refreshToken?: string };
  if (!token) {
    error(res, 'Refresh token required', 400);
    return;
  }

  // Verify JWT signature first
  let payload: ReturnType<typeof verifyRefreshToken>;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    error(res, 'Invalid or expired refresh token', 401);
    return;
  }

  // Check token exists in DB and is not a special token
  const storedToken = await prisma.refreshToken.findUnique({ where: { token } });
  if (
    !storedToken ||
    storedToken.deviceInfo === DEVICE_INFO_PASSWORD_RESET ||
    storedToken.deviceInfo === DEVICE_INFO_EMAIL_VERIFY ||
    storedToken.expiresAt < new Date()
  ) {
    error(res, 'Refresh token not found or expired', 401);
    return;
  }

  const user = await prisma.user.findUnique({ where: { id: payload.userId } });
  if (!user || !user.isActive) {
    error(res, 'User not found or suspended', 401);
    return;
  }

  const newPayload = { userId: user.id, email: user.email, role: user.role };
  const accessToken = signAccessToken(newPayload);

  success(res, { accessToken });
}

// POST /auth/logout
export async function logout(req: Request, res: Response): Promise<void> {
  const { refreshToken: token } = req.body as { refreshToken?: string };
  if (token) {
    await prisma.refreshToken.deleteMany({ where: { token } });
  }
  success(res, null, 'Logged out successfully');
}

// POST /auth/forgot-password
export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    error(res, errors.array()[0].msg as string, 422);
    return;
  }

  const { email } = req.body as { email: string };

  // Always respond with same message to prevent enumeration
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    success(res, null, 'If that email is registered, a reset link has been sent.');
    return;
  }

  // Delete any existing password reset tokens for this user
  await prisma.refreshToken.deleteMany({
    where: { userId: user.id, deviceInfo: DEVICE_INFO_PASSWORD_RESET },
  });

  const resetToken = uuidv4();
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: resetToken,
      expiresAt: getHoursExpiresAt(PASSWORD_RESET_HOURS),
      deviceInfo: DEVICE_INFO_PASSWORD_RESET,
    },
  });

  const frontendUrl = process.env.FRONTEND_URL || 'https://vref.in';
  const resetLink = `${frontendUrl}/reset-password?token=${resetToken}`;

  // Get display name
  let displayName = email.split('@')[0];
  if (user.role === UserRole.VETERAN) {
    const vp = await prisma.veteranProfile.findUnique({ where: { userId: user.id } });
    if (vp) displayName = vp.fullName;
  } else if (user.role === UserRole.EMPLOYER) {
    const ep = await prisma.employerProfile.findUnique({ where: { userId: user.id } });
    if (ep) displayName = ep.contactPersonName || ep.companyName;
  }

  try {
    await sendMail({
      to: email,
      subject: 'Reset your VREF password',
      html: passwordResetTemplate(displayName, resetLink),
    });
  } catch {
    // Non-fatal
  }

  success(res, null, 'If that email is registered, a reset link has been sent.');
}

// POST /auth/reset-password
export async function resetPassword(req: Request, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    error(res, errors.array()[0].msg as string, 422);
    return;
  }

  const { token, password } = req.body as { token: string; password: string };

  const storedToken = await prisma.refreshToken.findUnique({ where: { token } });
  if (
    !storedToken ||
    storedToken.deviceInfo !== DEVICE_INFO_PASSWORD_RESET ||
    storedToken.expiresAt < new Date()
  ) {
    error(res, 'Invalid or expired reset token', 400);
    return;
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: storedToken.userId },
      data: { passwordHash },
    }),
    prisma.refreshToken.delete({ where: { id: storedToken.id } }),
    // Invalidate all existing login sessions
    prisma.refreshToken.deleteMany({
      where: {
        userId: storedToken.userId,
        deviceInfo: { not: DEVICE_INFO_EMAIL_VERIFY },
      },
    }),
  ]);

  success(res, null, 'Password reset successful. Please log in with your new password.');
}

// POST /auth/verify-email
export async function verifyEmail(req: Request, res: Response): Promise<void> {
  const { token } = req.body as { token?: string };
  if (!token) {
    error(res, 'Verification token required', 400);
    return;
  }

  const storedToken = await prisma.refreshToken.findUnique({ where: { token } });
  if (
    !storedToken ||
    storedToken.deviceInfo !== DEVICE_INFO_EMAIL_VERIFY ||
    storedToken.expiresAt < new Date()
  ) {
    error(res, 'Invalid or expired verification token', 400);
    return;
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: storedToken.userId },
      data: { isVerified: true },
    }),
    prisma.refreshToken.delete({ where: { id: storedToken.id } }),
  ]);

  success(res, null, 'Email verified successfully. You can now log in.');
}

// GET /auth/me
export async function me(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    error(res, 'Authentication required', 401);
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.userId },
    include: {
      veteranProfile: {
        include: {
          skills: { take: 5, orderBy: { createdAt: 'desc' } },
          preferences: true,
        },
      },
      employerProfile: {
        include: { badges: true },
      },
      boardMember: true,
    },
  });

  if (!user) {
    error(res, 'User not found', 404);
    return;
  }

  const { passwordHash: _pw, ...safeUser } = user;
  success(res, safeUser);
}
