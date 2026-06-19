import api from './client';
import {
  LoginRequest, RegisterRequest, TokenResponse, User, UserProfile,
  UserSettings, UserActivity, CodeAnalysisRequest, CodeAnalysis,
  CodeAnalysisSummary, StatsResponse, EnhancedStats, AdminUser,
  AdminStats, FolderUploadResponse,
} from '../types';

// Auth APIs
export const authAPI = {
  login: async (credentials: LoginRequest): Promise<TokenResponse> => {
    console.log('[AUTH API] Login called with username:', credentials.username);
    console.log('[AUTH API] API base URL:', api.defaults.baseURL);
    const formData = new FormData();
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);
    console.log('[AUTH API] Sending POST to /api/auth/login');
    const response = await api.post<TokenResponse>('/api/auth/login', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    console.log('[AUTH API] Login response:', response.data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<User> => {
    const response = await api.post<User>('/api/auth/register', data);
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<User>('/api/auth/me');
    return response.data;
  },
};

// Analysis APIs
export const analysisAPI = {
  analyzeCode: async (data: CodeAnalysisRequest): Promise<CodeAnalysis> => {
    const response = await api.post<CodeAnalysis>('/api/analysis/analyze-v2', data);
    return response.data;
  },

  uploadAndAnalyze: async (file: File): Promise<CodeAnalysis> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post<CodeAnalysis>('/api/analysis/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  uploadFolder: async (zipFile: File): Promise<FolderUploadResponse> => {
    const formData = new FormData();
    formData.append('file', zipFile);
    const response = await api.post<FolderUploadResponse>('/api/analysis/upload-folder', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  listAnalyses: async (
    skip = 0,
    limit = 20,
    search?: string,
    language?: string,
    status?: string
  ): Promise<CodeAnalysisSummary[]> => {
    const params: any = { skip, limit };
    if (search) params.search = search;
    if (language) params.language = language;
    if (status) params.status = status;
    const response = await api.get<CodeAnalysisSummary[]>('/api/analysis/list', { params });
    return response.data;
  },

  getAnalysis: async (id: number): Promise<CodeAnalysis> => {
    const response = await api.get<CodeAnalysis>(`/api/analysis/${id}`);
    return response.data;
  },

  deleteAnalysis: async (id: number): Promise<void> => {
    await api.delete(`/api/analysis/${id}`);
  },

  exportTests: (id: number, format: 'txt' | 'json' | 'csv' = 'txt'): string => {
    return `/api/analysis/${id}/export/tests?format=${format}`;
  },

  exportReport: (id: number): string => {
    return `/api/analysis/${id}/export/report`;
  },
};

// Stats APIs
export const statsAPI = {
  getSummary: async (): Promise<StatsResponse> => {
    const response = await api.get<StatsResponse>('/api/stats/summary');
    return response.data;
  },

  getEnhanced: async (): Promise<EnhancedStats> => {
    const response = await api.get<EnhancedStats>('/api/stats/enhanced');
    return response.data;
  },
};

// User Profile & Settings APIs
export const userAPI = {
  getProfile: async (): Promise<UserProfile> => {
    const response = await api.get<UserProfile>('/api/users/profile');
    return response.data;
  },

  updateProfile: async (data: Partial<UserProfile>): Promise<UserProfile> => {
    const response = await api.put<UserProfile>('/api/users/profile', data);
    return response.data;
  },

  getSettings: async (): Promise<UserSettings> => {
    const response = await api.get<UserSettings>('/api/users/settings');
    return response.data;
  },

  updateSettings: async (data: Partial<UserSettings>): Promise<UserSettings> => {
    const response = await api.put<UserSettings>('/api/users/settings', data);
    return response.data;
  },

  getActivity: async (page = 1, pageSize = 20): Promise<{ activities: UserActivity[]; total: number; page: number; page_size: number }> => {
    const response = await api.get('/api/users/activity', { params: { page, page_size: pageSize } });
    return response.data;
  },
};

// Admin APIs
export const adminAPI = {
  getStats: async (): Promise<AdminStats> => {
    const response = await api.get<AdminStats>('/api/admin/stats');
    return response.data;
  },

  getUsers: async (skip = 0, limit = 50, search?: string): Promise<AdminUser[]> => {
    const params: any = { skip, limit };
    if (search) params.search = search;
    const response = await api.get<AdminUser[]>('/api/admin/users', { params });
    return response.data;
  },

  updateUser: async (id: number, data: { is_active?: boolean; is_admin?: boolean }): Promise<AdminUser> => {
    const response = await api.put<AdminUser>(`/api/admin/users/${id}`, data);
    return response.data;
  },

  deleteUser: async (id: number): Promise<void> => {
    await api.delete(`/api/admin/users/${id}`);
  },

  getAllAnalyses: async (skip = 0, limit = 50): Promise<CodeAnalysisSummary[]> => {
    const response = await api.get<CodeAnalysisSummary[]>('/api/admin/analyses', { params: { skip, limit } });
    return response.data;
  },
};
