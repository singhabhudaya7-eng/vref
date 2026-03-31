import api from './api';
import type { User } from '@/types';

export interface RegisterVeteranData {
  email: string;
  password: string;
  phone?: string;
  role: 'VETERAN';
  fullName: string;
  organisation: string;
  rank: string;
  rankCategory: string;
  serviceNumber?: string;
  dateOfRetirement?: string;
}

export interface RegisterEmployerData {
  email: string;
  password: string;
  phone?: string;
  role: 'EMPLOYER';
  companyName: string;
  industry?: string;
  contactPersonName?: string;
  gstNumber?: string;
}

export interface AuthResult {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export const authService = {
  register: async (data: RegisterVeteranData | RegisterEmployerData): Promise<AuthResult> => {
    const res = await api.post('/auth/register', data);
    return res.data.data;
  },

  login: async (email: string, password: string): Promise<AuthResult> => {
    const res = await api.post('/auth/login', { email, password });
    return res.data.data;
  },

  logout: async (refreshToken: string): Promise<void> => {
    await api.post('/auth/logout', { refreshToken });
  },

  me: async (): Promise<User> => {
    const res = await api.get('/auth/me');
    return res.data.data;
  },

  forgotPassword: async (email: string): Promise<void> => {
    await api.post('/auth/forgot-password', { email });
  },

  resetPassword: async (token: string, password: string): Promise<void> => {
    await api.post('/auth/reset-password', { token, password });
  },

  verifyEmail: async (token: string): Promise<void> => {
    await api.get(`/auth/verify-email/${token}`);
  },
};
