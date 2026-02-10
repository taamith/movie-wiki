# Step 5 Implementation Plan: Refresh Token Hardening + Rate Limiting + Audit Logs

## Overview of Changes

### Phase A: Refresh Token Hardening (4 new/modified backend files)
- Add TokenFamily (reuse detection), IpAddress, UserAgent, ReplacedByToken to RefreshToken entity
- Token reuse detection: presenting a revoked token revokes ALL user sessions
- Session limit: max 5 concurrent active tokens per user on login
- RevokeAllSessions command + endpoint

### Phase B: Rate Limiting (2 files)
- Add AuthLogin (5 req/min sliding) and AuthRefresh (10 req/min sliding) policies to Program.cs
- Apply [EnableRateLimiting("AuthLogin"/"AuthRefresh")] to auth endpoints in AuthController
- Apply [EnableRateLimiting("WriteEndpoint")] to ReviewsController mutations

### Phase C: Audit Logs Backend (3 new files)
- AuditLogDto, GetAuditLogsQuery (paginated, filterable), AdminAuditLogsController
- Add audit logging to AuthController (Login, Logout, RefreshToken, RevokeAllSessions)
- Requires adding UserId to AuthResponseDto to get the actor ID after login

### Phase D: Dashboard + Frontend (7 files)
- Add RecentAuditActions count (24h) to DashboardStatsDto + handler
- Frontend: types, API, keys, hooks, AuditLogsPage, Layout sidebar, App.tsx route, DashboardPage stat card

## Ordered Implementation

### 1. Domain/Application/Infrastructure Changes

**`Domain/Entities/RefreshToken.cs`** — Add 4 properties:
```csharp
public string? TokenFamily { get; set; }
public string? ReplacedByToken { get; set; }
public string? IpAddress { get; set; }
public string? UserAgent { get; set; }
```

**`Infrastructure/Persistence/Configurations/RefreshTokenConfiguration.cs`** — Add EF config:
```csharp
builder.Property(rt => rt.TokenFamily).HasMaxLength(100);
builder.Property(rt => rt.ReplacedByToken).HasMaxLength(500);
builder.Property(rt => rt.IpAddress).HasMaxLength(50);
builder.Property(rt => rt.UserAgent).HasMaxLength(500);
builder.HasIndex(rt => rt.TokenFamily);
```

**`Application/Common/Interfaces/IJwtTokenService.cs`** — Update signature:
```csharp
RefreshToken GenerateRefreshToken(Guid userId, string tokenFamily, string? ipAddress = null, string? userAgent = null);
```

**`Infrastructure/Services/JwtTokenService.cs`** — Update implementation to populate new fields.

**`Application/Auth/DTOs/AuthResponseDto.cs`** — Add `Guid UserId` (needed for audit logging in controller after login, when user ID isn't in JWT yet).

**`Application/Auth/Commands/Login/LoginCommand.cs`** — Add optional `IpAddress?` and `UserAgent?` (controller fills from HttpContext, not JSON body).

**`Application/Auth/Commands/Login/LoginCommandHandler.cs`** —
- Generate `tokenFamily = Guid.NewGuid().ToString()`
- Pass tokenFamily + ipAddress + userAgent to `GenerateRefreshToken`
- After save, enforce max 5 sessions: query active tokens ordered by CreatedAt, revoke oldest if >5
- Return `new AuthResponseDto(accessToken, refreshToken.Token, refreshToken.ExpiresAt, user.Id)`

**`Application/Auth/Commands/RefreshToken/RefreshTokenCommand.cs`** — Add optional `IpAddress?` and `UserAgent?`.

**`Application/Auth/Commands/RefreshToken/RefreshTokenCommandHandler.cs`** — Split check, add reuse detection:
```csharp
if (existingToken == null) throw ForbiddenException("Invalid refresh token.");
if (existingToken.IsRevoked) {
    // Reuse detected - revoke ALL active tokens for this user
    var allActive = await _db.RefreshTokens.Where(rt => rt.UserId == existingToken.UserId && rt.RevokedAt == null).ToListAsync(ct);
    foreach (var t in allActive) t.RevokedAt = DateTime.UtcNow;
    await _db.SaveChangesAsync(ct);
    throw ForbiddenException("Token reuse detected. All sessions revoked.");
}
if (existingToken.IsExpired) throw ForbiddenException("Refresh token expired.");
existingToken.RevokedAt = DateTime.UtcNow;
var newToken = _jwtService.GenerateRefreshToken(existingToken.UserId, existingToken.TokenFamily ?? Guid.NewGuid().ToString(), request.IpAddress, request.UserAgent);
existingToken.ReplacedByToken = newToken.Token;
_db.RefreshTokens.Add(newToken);
await _db.SaveChangesAsync(ct);
return new AuthResponseDto(accessToken, newToken.Token, newToken.ExpiresAt, existingToken.UserId);
```

**NEW `Application/Auth/Commands/RevokeAllSessions/RevokeAllSessionsCommand.cs`** — Single-file CQRS:
Revokes all active refresh tokens for the current user (`ICurrentUserService.UserId`).

### 2. Rate Limiting

**`WebApi/Program.cs`** — Add inside existing AddRateLimiter block:
```csharp
options.AddPolicy("AuthLogin", context =>
    RateLimitPartition.GetSlidingWindowLimiter(
        partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        factory: _ => new SlidingWindowRateLimiterOptions { PermitLimit = 5, Window = TimeSpan.FromMinutes(1), SegmentsPerWindow = 2, QueueLimit = 0 }));
options.AddPolicy("AuthRefresh", context =>
    RateLimitPartition.GetSlidingWindowLimiter(
        partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        factory: _ => new SlidingWindowRateLimiterOptions { PermitLimit = 10, Window = TimeSpan.FromMinutes(1), SegmentsPerWindow = 2, QueueLimit = 0 }));
```

### 3. AuthController Overhaul

**`WebApi/Controllers/AuthController.cs`** — Major update:
- Inject `IAuditService` and `ICurrentUserService`
- `Login`: extract IP/UA from HttpContext, enrich command with `with {}`, add audit log using `result.UserId`
- `Refresh`: same IP/UA extraction, enrich command, add audit log
- `Logout`: add audit log using `_currentUser.UserId`
- Add `[EnableRateLimiting("AuthLogin")]` on Login, `[EnableRateLimiting("AuthRefresh")]` on Refresh
- Add new `POST auth/revoke-all-sessions` endpoint with `[Authorize]` + audit log

### 4. ReviewsController Rate Limiting

**`WebApi/Controllers/ReviewsController.cs`** — Add `[EnableRateLimiting("WriteEndpoint")]` to:
Create, Update, Delete, Vote, CreateComment, DeleteComment, Report methods
Add `using Microsoft.AspNetCore.RateLimiting;`

### 5. EF Migration

```
dotnet ef migrations add AddRefreshTokenHardening -p apps/api/src/Infrastructure -s apps/api/src/WebApi
```

All new RefreshToken columns are nullable — no data migration needed.

### 6. Admin Audit Log Backend

**NEW `Application/Admin/DTOs/AuditLogDto.cs`**:
```csharp
public record AuditLogDto(Guid Id, Guid ActorUserId, string ActorUserName, string ActionType, string EntityType, string EntityId, string? Metadata, DateTime Timestamp);
```

**NEW `Application/Admin/AuditLogs/GetAuditLogsQuery.cs`** — Single-file CQRS:
- Params: `ActionType?`, `EntityType?`, `From?`, `To?`, `Page`, `PageSize`
- Filters on AuditLogs, orders by Timestamp descending
- Joins with Users to resolve ActorUserName
- Returns `PaginatedList<AuditLogDto>`

**NEW `WebApi/Controllers/Admin/AdminAuditLogsController.cs`**:
- `[Authorize(Policy = "AdminOnly")]`
- `GET /api/admin/audit-logs` with query params

### 7. Dashboard Stats Update

**`Application/Admin/DTOs/DashboardStatsDto.cs`** — Add `int RecentAuditActions`.

**`Application/Admin/Dashboard/GetDashboardStatsQuery.cs`** — Add:
```csharp
var since24h = DateTime.UtcNow.AddHours(-24);
var recentAuditActions = await _db.AuditLogs.CountAsync(a => a.Timestamp >= since24h, ct);
return new DashboardStatsDto(totalUsers, totalReviews, pendingReports, activeUsers, bannedUsers, recentAuditActions);
```

### 8. Frontend

**`features/admin/types/admin.types.ts`** — Add `AuditLogDto` interface; add `recentAuditActions: number` to `DashboardStatsDto`.

**`features/admin/api/admin.api.ts`** — Add `getAuditLogs(params)` returning `PaginatedList<AuditLogDto>`.

**`features/admin/api/admin.keys.ts`** — Add `auditLogs(actionType?, entityType?, from?, to?, page?)` key.

**`features/admin/api/admin.hooks.ts`** — Add `useAuditLogs(actionType?, entityType?, from?, to?, page)`.

**`shared/ui/icons.ts`** — Add `export { default as HistoryIcon } from '@mui/icons-material/History';`

**NEW `features/admin/pages/AuditLogsPage.tsx`** — Follow ReportsPage pattern:
- Filter row: Action Type dropdown, Entity Type dropdown, From/To date inputs
- Table: Timestamp, Actor, Action, Entity Type, Entity ID, Details (truncated)
- Pagination

**`shared/components/Layout.tsx`** — Add to `adminNavItems`:
```ts
{ text: 'Audit Logs', icon: <Icons.HistoryIcon />, path: '/admin/audit-logs' }
```

**`App.tsx`** — Import AuditLogsPage, add `<Route path="/admin/audit-logs" element={<AuditLogsPage />} />`

**`features/admin/pages/DashboardPage.tsx`** — Add 6th stat card with HistoryIcon and `stats?.recentAuditActions`.

### Build & Verify
- `dotnet build MovieWiki.sln` (with WebApi process stopped)
- `npm run build` in apps/web
