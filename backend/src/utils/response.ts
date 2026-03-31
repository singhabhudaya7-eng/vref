import { Response } from 'express';
import { ApiResponse, PaginationMeta } from '../types';

export function success<T>(res: Response, data: T, message?: string, status = 200): Response {
  const body: ApiResponse<T> = { success: true, data, message };
  return res.status(status).json(body);
}

export function paginated<T>(
  res: Response,
  data: T[],
  pagination: PaginationMeta,
  status = 200
): Response {
  const body: ApiResponse<T[]> = { success: true, data, pagination };
  return res.status(status).json(body);
}

export function error(res: Response, message: string, status = 400): Response {
  const body: ApiResponse = { success: false, error: message };
  return res.status(status).json(body);
}

export function buildPagination(
  page: number,
  limit: number,
  total: number
): PaginationMeta {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}

export function parsePagination(query: Record<string, unknown>) {
  const page = Math.max(1, parseInt(String(query.page || '1'), 10));
  const limit = Math.min(100, Math.max(1, parseInt(String(query.limit || '20'), 10)));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}
