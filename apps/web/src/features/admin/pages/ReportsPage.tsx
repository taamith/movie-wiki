import { useState } from 'react';
import * as Mui from '@/shared/ui/mui';
import { useSnackbar } from '@/shared/components/SnackbarProvider';
import { getErrorMessage } from '@/shared/api/error-parser';
import { useAdminReports, useResolveReport } from '../api/admin.hooks';
import type { ReportDto } from '../types/admin.types';

const STATUS_LABELS: Record<number, string> = {
  0: 'Pending',
  1: 'Dismissed',
  2: 'Content Removed',
  3: 'User Warned',
  4: 'User Banned',
};

const STATUS_COLORS: Record<number, 'warning' | 'default' | 'error' | 'info' | 'success'> = {
  0: 'warning',
  1: 'default',
  2: 'error',
  3: 'info',
  4: 'error',
};

const TARGET_TYPE_LABELS: Record<number, string> = {
  0: 'Review',
  1: 'Comment',
};

const RESOLUTION_OPTIONS = [
  { value: 1, label: 'Dismiss', color: 'inherit' as const },
  { value: 2, label: 'Remove Content', color: 'warning' as const },
  { value: 3, label: 'Warn User', color: 'info' as const },
  { value: 4, label: 'Ban User', color: 'error' as const },
];

export function ReportsPage() {
  const { showSnackbar } = useSnackbar();
  const [statusFilter, setStatusFilter] = useState<number | undefined>(0); // Default to Pending
  const [page, setPage] = useState(0);
  const [confirmAction, setConfirmAction] = useState<{
    report: ReportDto;
    resolution: number;
    label: string;
  } | null>(null);

  const { data, isLoading } = useAdminReports(statusFilter, page + 1);
  const resolveMutation = useResolveReport();

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setStatusFilter(newValue === -1 ? undefined : newValue);
    setPage(0);
  };

  const handleResolve = async () => {
    if (!confirmAction) return;
    try {
      await resolveMutation.mutateAsync({
        reportId: confirmAction.report.id,
        resolution: confirmAction.resolution,
      });
      showSnackbar(`Report ${confirmAction.label.toLowerCase()}`, 'success');
      setConfirmAction(null);
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  return (
    <Mui.Box>
      <Mui.Typography variant="h4" mb={2}>
        Moderation Queue
      </Mui.Typography>

      <Mui.Tabs
        value={statusFilter ?? -1}
        onChange={handleTabChange}
        sx={{ mb: 2 }}
      >
        <Mui.Tab label="All" value={-1} />
        <Mui.Tab label="Pending" value={0} />
        <Mui.Tab label="Dismissed" value={1} />
        <Mui.Tab label="Content Removed" value={2} />
        <Mui.Tab label="User Warned" value={3} />
        <Mui.Tab label="User Banned" value={4} />
      </Mui.Tabs>

      <Mui.TableContainer component={Mui.Paper}>
        <Mui.Table size="small">
          <Mui.TableHead>
            <Mui.TableRow>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Type</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Reason</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Details</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Reporter</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Date</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Status</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600, width: 220 }}>Actions</Mui.TableCell>
            </Mui.TableRow>
          </Mui.TableHead>
          <Mui.TableBody>
            {isLoading ? (
              <Mui.TableRow>
                <Mui.TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                  <Mui.CircularProgress size={24} />
                </Mui.TableCell>
              </Mui.TableRow>
            ) : !data?.items.length ? (
              <Mui.TableRow>
                <Mui.TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                  <Mui.Typography color="text.secondary">No reports found.</Mui.Typography>
                </Mui.TableCell>
              </Mui.TableRow>
            ) : (
              data.items.map((report) => (
                <Mui.TableRow key={report.id}>
                  <Mui.TableCell>
                    <Mui.Chip
                      label={TARGET_TYPE_LABELS[report.targetType] ?? 'Unknown'}
                      size="small"
                      color={report.targetType === 0 ? 'primary' : 'secondary'}
                      variant="outlined"
                    />
                  </Mui.TableCell>
                  <Mui.TableCell>{report.reasonCode}</Mui.TableCell>
                  <Mui.TableCell>
                    <Mui.Typography variant="body2" sx={{ maxWidth: 200 }} noWrap title={report.details ?? ''}>
                      {report.details || '-'}
                    </Mui.Typography>
                  </Mui.TableCell>
                  <Mui.TableCell>{report.reporterUserName}</Mui.TableCell>
                  <Mui.TableCell>{new Date(report.createdAt).toLocaleDateString()}</Mui.TableCell>
                  <Mui.TableCell>
                    <Mui.Chip
                      label={STATUS_LABELS[report.status] ?? 'Unknown'}
                      size="small"
                      color={STATUS_COLORS[report.status] ?? 'default'}
                    />
                  </Mui.TableCell>
                  <Mui.TableCell>
                    {report.status === 0 ? (
                      <Mui.Box display="flex" gap={0.5}>
                        {RESOLUTION_OPTIONS.map((opt) => (
                          <Mui.Tooltip key={opt.value} title={opt.label}>
                            <Mui.Button
                              size="small"
                              variant="outlined"
                              color={opt.color}
                              onClick={() =>
                                setConfirmAction({
                                  report,
                                  resolution: opt.value,
                                  label: opt.label,
                                })
                              }
                              sx={{ minWidth: 0, px: 1, fontSize: '0.7rem' }}
                            >
                              {opt.label}
                            </Mui.Button>
                          </Mui.Tooltip>
                        ))}
                      </Mui.Box>
                    ) : (
                      <Mui.Typography variant="body2" color="text.secondary">
                        Resolved
                      </Mui.Typography>
                    )}
                  </Mui.TableCell>
                </Mui.TableRow>
              ))
            )}
          </Mui.TableBody>
        </Mui.Table>
        {data && (
          <Mui.TablePagination
            component="div"
            count={data.totalCount}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={20}
            rowsPerPageOptions={[20]}
          />
        )}
      </Mui.TableContainer>

      {/* Confirm Resolution Dialog */}
      <Mui.Dialog open={!!confirmAction} onClose={() => setConfirmAction(null)} maxWidth="xs" fullWidth>
        <Mui.DialogTitle>Confirm Action</Mui.DialogTitle>
        <Mui.DialogContent>
          <Mui.Typography>
            Are you sure you want to <strong>{confirmAction?.label.toLowerCase()}</strong> this report?
          </Mui.Typography>
          {confirmAction?.resolution === 4 && (
            <Mui.Alert severity="warning" sx={{ mt: 2 }}>
              This will ban the content author.
            </Mui.Alert>
          )}
          {confirmAction?.resolution === 2 && (
            <Mui.Alert severity="info" sx={{ mt: 2 }}>
              The reported content will be removed.
            </Mui.Alert>
          )}
        </Mui.DialogContent>
        <Mui.DialogActions>
          <Mui.Button onClick={() => setConfirmAction(null)}>Cancel</Mui.Button>
          <Mui.Button
            variant="contained"
            color={
              confirmAction?.resolution === 4
                ? 'error'
                : confirmAction?.resolution === 2
                  ? 'warning'
                  : 'primary'
            }
            onClick={handleResolve}
            disabled={resolveMutation.isPending}
          >
            {resolveMutation.isPending ? 'Processing...' : 'Confirm'}
          </Mui.Button>
        </Mui.DialogActions>
      </Mui.Dialog>
    </Mui.Box>
  );
}
