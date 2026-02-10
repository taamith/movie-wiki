export const adminKeys = {
  all: ['admin'] as const,
  dashboard: () => [...adminKeys.all, 'dashboard'] as const,
  users: (search?: string, page?: number) => [...adminKeys.all, 'users', { search, page }] as const,
  genres: () => [...adminKeys.all, 'genres'] as const,
  languages: () => [...adminKeys.all, 'languages'] as const,
  countries: () => [...adminKeys.all, 'countries'] as const,
  certifications: () => [...adminKeys.all, 'certifications'] as const,
  reportReasons: () => [...adminKeys.all, 'report-reasons'] as const,
  reports: (status?: number, page?: number) => [...adminKeys.all, 'reports', { status, page }] as const,
  auditLogs: (actionType?: string, entityType?: string, from?: string, to?: string, page?: number) =>
    [...adminKeys.all, 'audit-logs', { actionType, entityType, from, to, page }] as const,
};
