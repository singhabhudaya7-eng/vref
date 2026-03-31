import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { error } from '../utils/response';
import { UserRole } from '@prisma/client';

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    error(res, 'Authentication required', 401);
    return;
  }

  const token = authHeader.substring(7);
  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
    next();
  } catch {
    error(res, 'Invalid or expired token', 401);
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      error(res, 'Authentication required', 401);
      return;
    }
    if (!roles.includes(req.user.role)) {
      error(res, 'Insufficient permissions', 403);
      return;
    }
    next();
  };
}

export const requireAdmin = requireRole(UserRole.ADMIN);
export const requireVeteran = requireRole(UserRole.VETERAN, UserRole.ADMIN);
export const requireEmployer = requireRole(UserRole.EMPLOYER, UserRole.ADMIN);
export const requireBoardMember = requireRole(UserRole.BOARD_MEMBER, UserRole.ADMIN);

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    try {
      req.user = verifyAccessToken(authHeader.substring(7));
    } catch {
      // optional — continue without user
    }
  }
  next();
}
