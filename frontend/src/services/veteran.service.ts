import api from './api';
import type { VeteranProfile, JobApplication } from '@/types';

export const veteranService = {
  list: async (params?: Record<string, unknown>) => {
    const res = await api.get('/veterans', { params });
    return res.data;
  },

  get: async (id: string): Promise<VeteranProfile> => {
    const res = await api.get(`/veterans/${id}`);
    return res.data.data;
  },

  updateProfile: async (data: Partial<VeteranProfile>): Promise<VeteranProfile> => {
    const res = await api.put('/veterans/profile', data);
    return res.data.data;
  },

  addSkill: async (data: Record<string, unknown>) => {
    const res = await api.post('/veterans/skills', data);
    return res.data.data;
  },

  removeSkill: async (id: string) => {
    const res = await api.delete(`/veterans/skills/${id}`);
    return res.data;
  },

  addServiceRecord: async (data: Record<string, unknown>) => {
    const res = await api.post('/veterans/service', data);
    return res.data.data;
  },

  uploadDocument: async (formData: FormData) => {
    const res = await api.post('/veterans/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  addAward: async (data: Record<string, unknown>) => {
    const res = await api.post('/veterans/awards', data);
    return res.data.data;
  },

  addEducation: async (data: Record<string, unknown>) => {
    const res = await api.post('/veterans/education', data);
    return res.data.data;
  },

  addCourse: async (data: Record<string, unknown>) => {
    const res = await api.post('/veterans/courses', data);
    return res.data.data;
  },

  updatePreferences: async (data: Record<string, unknown>) => {
    const res = await api.put('/veterans/preferences', data);
    return res.data.data;
  },

  uploadPhoto: async (formData: FormData) => {
    const res = await api.post('/veterans/photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  dashboard: async () => {
    const res = await api.get('/veterans/dashboard');
    return res.data.data;
  },

  myApplications: async (params?: Record<string, unknown>): Promise<{ data: JobApplication[]; pagination: unknown }> => {
    const res = await api.get('/veterans/applications', { params });
    return { data: res.data.data, pagination: res.data.pagination };
  },

  myStats: async () => {
    const res = await api.get('/veterans/stats');
    return res.data.data;
  },

  saveOnboardingStep: async (data: Record<string, unknown>) => {
    const res = await api.put('/veterans/onboarding', data);
    return res.data.data;
  },
};
