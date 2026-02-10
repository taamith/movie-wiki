import * as Mui from '@/shared/ui/mui';
import * as Icons from '@/shared/ui/icons';
import { useDashboardStats } from '../api/admin.hooks';

interface StatCardProps {
  icon: React.ReactNode;
  value: number | undefined;
  label: string;
  loading: boolean;
}

function StatCard({ icon, value, label, loading }: StatCardProps) {
  return (
    <Mui.Card>
      <Mui.CardContent sx={{ textAlign: 'center', py: 3 }}>
        {icon}
        <Mui.Typography variant="h3" mt={1}>
          {loading ? <Mui.CircularProgress size={32} /> : (value ?? 0)}
        </Mui.Typography>
        <Mui.Typography color="text.secondary">{label}</Mui.Typography>
      </Mui.CardContent>
    </Mui.Card>
  );
}

export function DashboardPage() {
  const { data: stats, isLoading } = useDashboardStats();

  return (
    <Mui.Box>
      <Mui.Typography variant="h4" mb={3}>
        Admin Dashboard
      </Mui.Typography>
      <Mui.Grid container spacing={3}>
        <Mui.Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <StatCard
            icon={<Icons.PeopleIcon sx={{ fontSize: 40, color: 'primary.main' }} />}
            value={stats?.totalUsers}
            label="Total Users"
            loading={isLoading}
          />
        </Mui.Grid>
        <Mui.Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <StatCard
            icon={<Icons.RateReviewIcon sx={{ fontSize: 40, color: 'secondary.main' }} />}
            value={stats?.totalReviews}
            label="Total Reviews"
            loading={isLoading}
          />
        </Mui.Grid>
        <Mui.Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <StatCard
            icon={<Icons.ReportIcon sx={{ fontSize: 40, color: 'warning.main' }} />}
            value={stats?.pendingReports}
            label="Pending Reports"
            loading={isLoading}
          />
        </Mui.Grid>
        <Mui.Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <StatCard
            icon={<Icons.CheckCircleIcon sx={{ fontSize: 40, color: 'success.main' }} />}
            value={stats?.activeUsers}
            label="Active Users"
            loading={isLoading}
          />
        </Mui.Grid>
        <Mui.Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <StatCard
            icon={<Icons.BlockIcon sx={{ fontSize: 40, color: 'error.main' }} />}
            value={stats?.bannedUsers}
            label="Banned Users"
            loading={isLoading}
          />
        </Mui.Grid>
        <Mui.Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <StatCard
            icon={<Icons.HistoryIcon sx={{ fontSize: 40, color: 'info.main' }} />}
            value={stats?.recentAuditActions}
            label="Audit Actions (24h)"
            loading={isLoading}
          />
        </Mui.Grid>
      </Mui.Grid>
    </Mui.Box>
  );
}
