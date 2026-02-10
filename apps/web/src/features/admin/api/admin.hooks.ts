import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from './admin.api';
import { adminKeys } from './admin.keys';

// Dashboard
export function useDashboardStats() {
  return useQuery({
    queryKey: adminKeys.dashboard(),
    queryFn: adminApi.getDashboardStats,
  });
}

// Users
export function useAdminUsers(search?: string, page = 1) {
  return useQuery({
    queryKey: adminKeys.users(search, page),
    queryFn: () => adminApi.getUsers(search, page),
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.users() }),
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.updateUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.users() }),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: ({ userId, newPassword }: { userId: string; newPassword: string }) =>
      adminApi.resetPassword(userId, newPassword),
  });
}

export function useBanUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.banUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.users() }),
  });
}

export function useUnbanUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.unbanUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.users() }),
  });
}

// Genres
export function useGenres() {
  return useQuery({ queryKey: adminKeys.genres(), queryFn: adminApi.getGenres });
}
export function useCreateGenre() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createGenre,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.genres() }),
  });
}
export function useUpdateGenre() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.updateGenre,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.genres() }),
  });
}

// Languages
export function useLanguages() {
  return useQuery({ queryKey: adminKeys.languages(), queryFn: adminApi.getLanguages });
}
export function useCreateLanguage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createLanguage,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.languages() }),
  });
}
export function useUpdateLanguage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.updateLanguage,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.languages() }),
  });
}

// Countries
export function useCountries() {
  return useQuery({ queryKey: adminKeys.countries(), queryFn: adminApi.getCountries });
}
export function useCreateCountry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createCountry,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.countries() }),
  });
}
export function useUpdateCountry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.updateCountry,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.countries() }),
  });
}

// Certifications
export function useCertifications() {
  return useQuery({ queryKey: adminKeys.certifications(), queryFn: adminApi.getCertifications });
}
export function useCreateCertification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createCertification,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.certifications() }),
  });
}
export function useUpdateCertification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.updateCertification,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.certifications() }),
  });
}

// Report Reasons
export function useReportReasons() {
  return useQuery({ queryKey: adminKeys.reportReasons(), queryFn: adminApi.getReportReasons });
}
export function useCreateReportReason() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createReportReason,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.reportReasons() }),
  });
}
export function useUpdateReportReason() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.updateReportReason,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.reportReasons() }),
  });
}

// Reports (Moderation)
export function useAdminReports(status?: number, page = 1) {
  return useQuery({
    queryKey: adminKeys.reports(status, page),
    queryFn: () => adminApi.getReports(status, page),
  });
}

export function useResolveReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ reportId, resolution }: { reportId: string; resolution: number }) =>
      adminApi.resolveReport(reportId, resolution),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.reports() });
      qc.invalidateQueries({ queryKey: adminKeys.dashboard() });
    },
  });
}

// Audit Logs
export function useAuditLogs(
  actionType?: string,
  entityType?: string,
  from?: string,
  to?: string,
  page = 1,
) {
  return useQuery({
    queryKey: adminKeys.auditLogs(actionType, entityType, from, to, page),
    queryFn: () => adminApi.getAuditLogs({ actionType, entityType, from, to, page }),
  });
}
