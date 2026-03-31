import api from './api';
import type { JobListing, JobApplication } from '@/types';

export const jobService = {
  list: async (params?: Record<string, unknown>) => {
    const res = await api.get('/jobs', { params });
    return res.data;
  },

  get: async (id: string): Promise<JobListing> => {
    const res = await api.get(`/jobs/${id}`);
    return res.data.data;
  },

  create: async (data: Partial<JobListing>): Promise<JobListing> => {
    const res = await api.post('/jobs', data);
    return res.data.data;
  },

  update: async (id: string, data: Partial<JobListing>): Promise<JobListing> => {
    const res = await api.put(`/jobs/${id}`, data);
    return res.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/jobs/${id}`);
  },

  apply: async (jobId: string, data: { coverLetter?: string; resumeUrl?: string }): Promise<JobApplication> => {
    const res = await api.post(`/jobs/${jobId}/apply`, data);
    return res.data.data;
  },

  getApplicants: async (jobId: string, params?: Record<string, unknown>) => {
    const res = await api.get(`/jobs/${jobId}/applicants`, { params });
    return res.data;
  },

  updateApplicationStatus: async (appId: string, status: string, notes?: string) => {
    const res = await api.put(`/jobs/applications/${appId}/status`, { status, employerNotes: notes });
    return res.data.data;
  },

  toggleSave: async (jobId: string): Promise<{ saved: boolean }> => {
    const res = await api.post(`/jobs/save/${jobId}`);
    return res.data.data;
  },

  savedJobs: async (params?: Record<string, unknown>) => {
    const res = await api.get('/jobs/saved', { params });
    return res.data;
  },

  employerListings: async (params?: Record<string, unknown>) => {
    const res = await api.get('/jobs/employer/listings', { params });
    return res.data;
  },
};
