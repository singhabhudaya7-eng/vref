import { UserRole, Organisation, RankCategory, SkillCategory, ProficiencyLevel } from '@prisma/client';

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface VeteranFilters extends PaginationQuery {
  organisation?: Organisation;
  rankCategory?: RankCategory;
  skillCategory?: SkillCategory;
  state?: string;
  openToWork?: boolean;
  search?: string;
  minAge?: number;
  maxAge?: number;
}

export interface JobFilters extends PaginationQuery {
  category?: SkillCategory;
  location?: string;
  jobType?: string;
  salaryMin?: number;
  salaryMax?: number;
  organisation?: string;
  search?: string;
  isFeatured?: boolean;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
