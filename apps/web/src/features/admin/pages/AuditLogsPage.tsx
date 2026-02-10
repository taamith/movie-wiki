import { useState } from 'react';
import * as Mui from '@/shared/ui/mui';
import { useAuditLogs } from '../api/admin.hooks';

const ACTION_TYPES = [
  'Login', 'Logout', 'RefreshToken', 'RevokeAllSessions',
  'Create', 'Update', 'Delete', 'Ban', 'Unban',
  'ResetPassword', 'ResolveReport',
];

const ENTITY_TYPES = [
  'User', 'Genre', 'Language', 'Country',
  'Certification', 'ReportReason', 'Report',
];

export function AuditLogsPage() {
  const [actionType, setActionType] = useState('');
  const [entityType, setEntityType] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(0);

  const { data, isLoading } = useAuditLogs(
    actionType || undefined,
    entityType || undefined,
    from || undefined,
    to || undefined,
    page + 1,
  );

  const handleFilterChange = (setter: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setter(e.target.value);
    setPage(0);
  };

  return (
    <Mui.Box>
      <Mui.Typography variant="h4" mb={2}>
        Audit Logs
      </Mui.Typography>

      {/* Filters */}
      <Mui.Box display="flex" gap={2} mb={2} flexWrap="wrap">
        <Mui.TextField
          select
          label="Action"
          size="small"
          value={actionType}
          onChange={handleFilterChange(setActionType)}
          sx={{ minWidth: 160 }}
        >
          <Mui.MenuItem value="">All</Mui.MenuItem>
          {ACTION_TYPES.map((a) => (
            <Mui.MenuItem key={a} value={a}>{a}</Mui.MenuItem>
          ))}
        </Mui.TextField>

        <Mui.TextField
          select
          label="Entity Type"
          size="small"
          value={entityType}
          onChange={handleFilterChange(setEntityType)}
          sx={{ minWidth: 160 }}
        >
          <Mui.MenuItem value="">All</Mui.MenuItem>
          {ENTITY_TYPES.map((e) => (
            <Mui.MenuItem key={e} value={e}>{e}</Mui.MenuItem>
          ))}
        </Mui.TextField>

        <Mui.TextField
          label="From"
          type="date"
          size="small"
          value={from}
          onChange={handleFilterChange(setFrom)}
          InputLabelProps={{ shrink: true }}
        />

        <Mui.TextField
          label="To"
          type="date"
          size="small"
          value={to}
          onChange={handleFilterChange(setTo)}
          InputLabelProps={{ shrink: true }}
        />
      </Mui.Box>

      <Mui.TableContainer component={Mui.Paper}>
        <Mui.Table size="small">
          <Mui.TableHead>
            <Mui.TableRow>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Timestamp</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Actor</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Action</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Entity Type</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Entity ID</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Details</Mui.TableCell>
            </Mui.TableRow>
          </Mui.TableHead>
          <Mui.TableBody>
            {isLoading ? (
              <Mui.TableRow>
                <Mui.TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <Mui.CircularProgress size={24} />
                </Mui.TableCell>
              </Mui.TableRow>
            ) : !data?.items.length ? (
              <Mui.TableRow>
                <Mui.TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <Mui.Typography color="text.secondary">No audit logs found.</Mui.Typography>
                </Mui.TableCell>
              </Mui.TableRow>
            ) : (
              data.items.map((log) => (
                <Mui.TableRow key={log.id}>
                  <Mui.TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {new Date(log.timestamp).toLocaleString()}
                  </Mui.TableCell>
                  <Mui.TableCell>{log.actorUserName}</Mui.TableCell>
                  <Mui.TableCell>
                    <Mui.Chip
                      label={log.actionType}
                      size="small"
                      color={
                        log.actionType === 'Ban' || log.actionType === 'Delete'
                          ? 'error'
                          : log.actionType === 'Login' || log.actionType === 'Create'
                            ? 'success'
                            : 'default'
                      }
                      variant="outlined"
                    />
                  </Mui.TableCell>
                  <Mui.TableCell>{log.entityType}</Mui.TableCell>
                  <Mui.TableCell>
                    <Mui.Typography variant="body2" sx={{ maxWidth: 200, fontFamily: 'monospace', fontSize: '0.75rem' }} noWrap>
                      {log.entityId}
                    </Mui.Typography>
                  </Mui.TableCell>
                  <Mui.TableCell>
                    <Mui.Tooltip title={log.metadata ?? ''} placement="left">
                      <Mui.Typography variant="body2" sx={{ maxWidth: 200 }} noWrap>
                        {log.metadata || '-'}
                      </Mui.Typography>
                    </Mui.Tooltip>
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
    </Mui.Box>
  );
}
