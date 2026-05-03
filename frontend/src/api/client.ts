import axios from 'axios';
import type { CreateJobRequest, CreateJobResponse, JobResponse } from '@/types/api';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: `${BASE_URL}/api/v1`,
  timeout: 30000,
});

export const uploadHeadshot = async (file: File): Promise<{ url: string }> => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post<{ url: string }>('/upload-headshot', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const createJob = async (request: CreateJobRequest): Promise<CreateJobResponse> => {
  const response = await api.post<CreateJobResponse>('/jobs', request);
  return response.data;
};

export const getJob = async (jobId: string): Promise<JobResponse> => {
  const response = await api.get<JobResponse>(`/jobs/${jobId}`);
  return response.data;
};

export const getJobStreamUrl = (jobId: string): string => {
  return `${BASE_URL}/api/v1/jobs/${jobId}/stream`;
};
