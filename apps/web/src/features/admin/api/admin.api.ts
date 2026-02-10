import apiClient from '@/shared/api/axios';
import type {
  AdminUserDto,
  AuditLogDto,
  CertificationDto,
  CountryDto,
  CreateCertificationRequest,
  CreateCountryRequest,
  CreateGenreRequest,
  CreateLanguageRequest,
  CreateReportReasonRequest,
  CreateUserRequest,
  DashboardStatsDto,
  GenreDto,
  LanguageDto,
  PaginatedList,
  ReportDto,
  ReportReasonDto,
  UpdateCertificationRequest,
  UpdateCountryRequest,
  UpdateGenreRequest,
  UpdateLanguageRequest,
  UpdateReportReasonRequest,
  UpdateUserRequest,
} from '../types/admin.types';

export const adminApi = {
  // Dashboard
  getDashboardStats: async (): Promise<DashboardStatsDto> => {
    const res = await apiClient.get<DashboardStatsDto>('admin/dashboard/stats');
    return res.data;
  },

  // Users
  getUsers: async (q?: string, page = 1, pageSize = 20): Promise<PaginatedList<AdminUserDto>> => {
    const res = await apiClient.get<PaginatedList<AdminUserDto>>('admin/users', {
      params: { q, page, pageSize },
    });
    return res.data;
  },
  createUser: async (data: CreateUserRequest): Promise<AdminUserDto> => {
    const res = await apiClient.post<AdminUserDto>('admin/users', data);
    return res.data;
  },
  updateUser: async (data: UpdateUserRequest): Promise<AdminUserDto> => {
    const res = await apiClient.patch<AdminUserDto>(`admin/users/${data.id}`, data);
    return res.data;
  },
  resetPassword: async (userId: string, newPassword: string): Promise<void> => {
    await apiClient.post(`admin/users/${userId}/reset-password`, { newPassword });
  },
  banUser: async (userId: string): Promise<void> => {
    await apiClient.post(`admin/users/${userId}/ban`);
  },
  unbanUser: async (userId: string): Promise<void> => {
    await apiClient.post(`admin/users/${userId}/unban`);
  },

  // Genres
  getGenres: async (): Promise<GenreDto[]> => {
    const res = await apiClient.get<GenreDto[]>('admin/genres', { params: { includeInactive: true } });
    return res.data;
  },
  createGenre: async (data: CreateGenreRequest): Promise<GenreDto> => {
    const res = await apiClient.post<GenreDto>('admin/genres', data);
    return res.data;
  },
  updateGenre: async (data: UpdateGenreRequest): Promise<GenreDto> => {
    const res = await apiClient.patch<GenreDto>(`admin/genres/${data.id}`, data);
    return res.data;
  },

  // Languages
  getLanguages: async (): Promise<LanguageDto[]> => {
    const res = await apiClient.get<LanguageDto[]>('admin/languages', { params: { includeInactive: true } });
    return res.data;
  },
  createLanguage: async (data: CreateLanguageRequest): Promise<LanguageDto> => {
    const res = await apiClient.post<LanguageDto>('admin/languages', data);
    return res.data;
  },
  updateLanguage: async (data: UpdateLanguageRequest): Promise<LanguageDto> => {
    const res = await apiClient.patch<LanguageDto>(`admin/languages/${data.id}`, data);
    return res.data;
  },

  // Countries
  getCountries: async (): Promise<CountryDto[]> => {
    const res = await apiClient.get<CountryDto[]>('admin/countries', { params: { includeInactive: true } });
    return res.data;
  },
  createCountry: async (data: CreateCountryRequest): Promise<CountryDto> => {
    const res = await apiClient.post<CountryDto>('admin/countries', data);
    return res.data;
  },
  updateCountry: async (data: UpdateCountryRequest): Promise<CountryDto> => {
    const res = await apiClient.patch<CountryDto>(`admin/countries/${data.id}`, data);
    return res.data;
  },

  // Certifications
  getCertifications: async (): Promise<CertificationDto[]> => {
    const res = await apiClient.get<CertificationDto[]>('admin/certifications', { params: { includeInactive: true } });
    return res.data;
  },
  createCertification: async (data: CreateCertificationRequest): Promise<CertificationDto> => {
    const res = await apiClient.post<CertificationDto>('admin/certifications', data);
    return res.data;
  },
  updateCertification: async (data: UpdateCertificationRequest): Promise<CertificationDto> => {
    const res = await apiClient.patch<CertificationDto>(`admin/certifications/${data.id}`, data);
    return res.data;
  },

  // Report Reasons
  getReportReasons: async (): Promise<ReportReasonDto[]> => {
    const res = await apiClient.get<ReportReasonDto[]>('admin/report-reasons', { params: { includeInactive: true } });
    return res.data;
  },
  createReportReason: async (data: CreateReportReasonRequest): Promise<ReportReasonDto> => {
    const res = await apiClient.post<ReportReasonDto>('admin/report-reasons', data);
    return res.data;
  },
  updateReportReason: async (data: UpdateReportReasonRequest): Promise<ReportReasonDto> => {
    const res = await apiClient.patch<ReportReasonDto>(`admin/report-reasons/${data.id}`, data);
    return res.data;
  },

  // Reports (Moderation)
  getReports: async (status?: number, page = 1, pageSize = 20): Promise<PaginatedList<ReportDto>> => {
    const res = await apiClient.get<PaginatedList<ReportDto>>('admin/reports', {
      params: { status, page, pageSize },
    });
    return res.data;
  },
  resolveReport: async (reportId: string, resolution: number): Promise<void> => {
    await apiClient.post(`admin/reports/${reportId}/resolve`, { resolution });
  },

  // Audit Logs
  getAuditLogs: async (params: {
    actionType?: string;
    entityType?: string;
    from?: string;
    to?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PaginatedList<AuditLogDto>> => {
    const res = await apiClient.get<PaginatedList<AuditLogDto>>('admin/audit-logs', { params });
    return res.data;
  },
};
