import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { success, error, paginated, parsePagination, buildPagination } from '../utils/response';

// GET /notifications
export async function listNotifications(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const userId = req.user.userId;
  const { page, limit, skip } = parsePagination(req.query);
  const { isRead } = req.query as { isRead?: string };

  const where: Record<string, unknown> = { userId };
  if (isRead !== undefined) where.isRead = isRead === 'true';

  const [total, notifications, unreadCount] = await Promise.all([
    prisma.notification.count({ where }),
    prisma.notification.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.notification.count({ where: { userId, isRead: false } }),
  ]);

  const meta = buildPagination(page, limit, total);
  res.status(200).json({
    success: true,
    data: notifications,
    pagination: meta,
    unreadCount,
  });
}

// PATCH /notifications/:id/read
export async function markRead(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;

  const notification = await prisma.notification.findUnique({ where: { id } });
  if (!notification) { error(res, 'Notification not found', 404); return; }
  if (notification.userId !== req.user.userId) { error(res, 'Access denied', 403); return; }

  const updated = await prisma.notification.update({
    where: { id },
    data: { isRead: true },
  });

  success(res, updated, 'Notification marked as read');
}

// PATCH /notifications/read-all
export async function markAllRead(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { count } = await prisma.notification.updateMany({
    where: { userId: req.user.userId, isRead: false },
    data: { isRead: true },
  });

  success(res, { updated: count }, `${count} notifications marked as read`);
}

// DELETE /notifications/:id
export async function deleteNotification(req: Request, res: Response): Promise<void> {
  if (!req.user) { error(res, 'Authentication required', 401); return; }

  const { id } = req.params;

  const notification = await prisma.notification.findUnique({ where: { id } });
  if (!notification) { error(res, 'Notification not found', 404); return; }
  if (notification.userId !== req.user.userId) { error(res, 'Access denied', 403); return; }

  await prisma.notification.delete({ where: { id } });

  success(res, null, 'Notification deleted');
}
