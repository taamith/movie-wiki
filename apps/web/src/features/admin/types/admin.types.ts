export interface GenreDto {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface LanguageDto {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface CountryDto {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface CertificationDto {
  id: string;
  system: string;
  code: string;
  description: string;
  countryCode: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface ReportReasonDto {
  id: string;
  reasonCode: string;
  displayText: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface AdminUserDto {
  id: string;
  email: string;
  name: string;
  role: string;
  status: string;
  spoilerSafeMode: boolean;
  reviewsCount: number;
  reportsCount: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface PaginatedList<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface DashboardStatsDto {
  totalUsers: number;
  totalReviews: number;
  pendingReports: number;
  activeUsers: number;
  bannedUsers: number;
  recentAuditActions: number;
}

export interface AuditLogDto {
  id: string;
  actorUserId: string;
  actorUserName: string;
  actionType: string;
  entityType: string;
  entityId: string;
  metadata: string | null;
  timestamp: string;
}

export interface CreateUserRequest {
  email: string;
  name: string;
  role: string;
  temporaryPassword: string;
}

export interface UpdateUserRequest {
  id: string;
  name: string;
  role: string;
  status: string;
}

export interface CreateGenreRequest {
  name: string;
  slug: string;
  isActive: boolean;
  displayOrder: number;
}

export interface UpdateGenreRequest extends CreateGenreRequest {
  id: string;
}

export interface CreateLanguageRequest {
  name: string;
  code: string;
  isActive: boolean;
  displayOrder: number;
}

export interface UpdateLanguageRequest extends CreateLanguageRequest {
  id: string;
}

export interface CreateCountryRequest {
  name: string;
  code: string;
  isActive: boolean;
  displayOrder: number;
}

export interface UpdateCountryRequest extends CreateCountryRequest {
  id: string;
}

export interface CreateCertificationRequest {
  system: string;
  code: string;
  description: string;
  countryCode: string;
  isActive: boolean;
}

export interface UpdateCertificationRequest extends CreateCertificationRequest {
  id: string;
}

export interface CreateReportReasonRequest {
  reasonCode: string;
  displayText: string;
  isActive: boolean;
}

export interface UpdateReportReasonRequest extends CreateReportReasonRequest {
  id: string;
}

export interface ReportDto {
  id: string;
  targetType: number; // 0 = Review, 1 = Comment
  targetId: string;
  reasonCode: string;
  details: string | null;
  reporterUserId: string;
  reporterUserName: string;
  status: number; // 0=Pending, 1=Dismissed, 2=ContentRemoved, 3=UserWarned, 4=UserBanned
  resolvedByUserId: string | null;
  createdAt: string;
  resolvedAt: string | null;
}

export interface ResolveReportRequest {
  resolution: number;
}
