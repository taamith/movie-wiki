import { useState } from 'react';
import * as Mui from '@/shared/ui/mui';
import * as Icons from '@/shared/ui/icons';
import { useSnackbar } from '@/shared/components/SnackbarProvider';
import { getErrorMessage } from '@/shared/api/error-parser';
import {
  useAdminUsers,
  useCreateUser,
  useUpdateUser,
  useResetPassword,
  useBanUser,
  useUnbanUser,
} from '../api/admin.hooks';
import type { AdminUserDto } from '../types/admin.types';

export function UsersPage() {
  const { showSnackbar } = useSnackbar();
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState<AdminUserDto | null>(null);
  const [resetUser, setResetUser] = useState<AdminUserDto | null>(null);

  const { data, isLoading } = useAdminUsers(search || undefined, page + 1);
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const resetPwMutation = useResetPassword();
  const banMutation = useBanUser();
  const unbanMutation = useUnbanUser();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(0);
  };

  const handleBan = async (user: AdminUserDto) => {
    try {
      await banMutation.mutateAsync(user.id);
      showSnackbar(`${user.name} has been banned`, 'success');
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  const handleUnban = async (user: AdminUserDto) => {
    try {
      await unbanMutation.mutateAsync(user.id);
      showSnackbar(`${user.name} has been unbanned`, 'success');
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'success' as const;
      case 'Banned': return 'error' as const;
      default: return 'default' as const;
    }
  };

  return (
    <Mui.Box>
      <Mui.Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Mui.Typography variant="h4">User Management</Mui.Typography>
        <Mui.Button variant="contained" startIcon={<Icons.AddIcon />} onClick={() => setCreateOpen(true)}>
          Create User
        </Mui.Button>
      </Mui.Box>

      <Mui.Box component="form" onSubmit={handleSearch} display="flex" gap={1} mb={2}>
        <Mui.TextField
          size="small"
          placeholder="Search by name or email..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          sx={{ width: 300 }}
        />
        <Mui.Button type="submit" variant="outlined" size="small">Search</Mui.Button>
      </Mui.Box>

      <Mui.TableContainer component={Mui.Paper}>
        <Mui.Table size="small">
          <Mui.TableHead>
            <Mui.TableRow>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Name</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Email</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Role</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Status</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Reviews</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600 }}>Reports</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600, width: 150 }}>Actions</Mui.TableCell>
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
                  <Mui.Typography color="text.secondary">No users found.</Mui.Typography>
                </Mui.TableCell>
              </Mui.TableRow>
            ) : (
              data.items.map((user) => (
                <Mui.TableRow key={user.id}>
                  <Mui.TableCell>{user.name}</Mui.TableCell>
                  <Mui.TableCell>{user.email}</Mui.TableCell>
                  <Mui.TableCell>
                    <Mui.Chip label={user.role} size="small" color={user.role === 'Admin' ? 'primary' : 'default'} />
                  </Mui.TableCell>
                  <Mui.TableCell>
                    <Mui.Chip label={user.status} size="small" color={statusColor(user.status)} />
                  </Mui.TableCell>
                  <Mui.TableCell>{user.reviewsCount}</Mui.TableCell>
                  <Mui.TableCell>{user.reportsCount}</Mui.TableCell>
                  <Mui.TableCell>
                    <Mui.IconButton size="small" title="Edit" onClick={() => setEditUser(user)}>
                      <Icons.EditIcon fontSize="small" />
                    </Mui.IconButton>
                    <Mui.IconButton size="small" title="Reset Password" onClick={() => setResetUser(user)}>
                      <Icons.LockResetIcon fontSize="small" />
                    </Mui.IconButton>
                    {user.status === 'Banned' ? (
                      <Mui.IconButton size="small" title="Unban" color="success" onClick={() => handleUnban(user)}>
                        <Icons.CheckCircleIcon fontSize="small" />
                      </Mui.IconButton>
                    ) : (
                      <Mui.IconButton size="small" title="Ban" color="error" onClick={() => handleBan(user)}>
                        <Icons.BlockIcon fontSize="small" />
                      </Mui.IconButton>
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

      {/* Create User Dialog */}
      <CreateUserDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        mutation={createMutation}
      />

      {/* Edit User Dialog */}
      <EditUserDialog
        user={editUser}
        onClose={() => setEditUser(null)}
        mutation={updateMutation}
      />

      {/* Reset Password Dialog */}
      <ResetPasswordDialog
        user={resetUser}
        onClose={() => setResetUser(null)}
        mutation={resetPwMutation}
      />
    </Mui.Box>
  );
}

// ── Create User Dialog ──
function CreateUserDialog({
  open,
  onClose,
  mutation,
}: {
  open: boolean;
  onClose: () => void;
  mutation: ReturnType<typeof useCreateUser>;
}) {
  const { showSnackbar } = useSnackbar();
  const [form, setForm] = useState({ email: '', name: '', role: 'User', temporaryPassword: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await mutation.mutateAsync(form);
      showSnackbar('User created', 'success');
      onClose();
      setForm({ email: '', name: '', role: 'User', temporaryPassword: '' });
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  return (
    <Mui.Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <Mui.DialogTitle>Create User</Mui.DialogTitle>
        <Mui.DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
          <Mui.TextField label="Email" type="email" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} size="small" />
          <Mui.TextField label="Name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} size="small" />
          <Mui.TextField label="Role" select required value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} size="small">
            <Mui.MenuItem value="User">User</Mui.MenuItem>
            <Mui.MenuItem value="Admin">Admin</Mui.MenuItem>
          </Mui.TextField>
          <Mui.TextField label="Temporary Password" type="password" required value={form.temporaryPassword} onChange={(e) => setForm((f) => ({ ...f, temporaryPassword: e.target.value }))} size="small" />
        </Mui.DialogContent>
        <Mui.DialogActions>
          <Mui.Button onClick={onClose}>Cancel</Mui.Button>
          <Mui.Button type="submit" variant="contained" disabled={mutation.isPending}>
            {mutation.isPending ? 'Creating...' : 'Create'}
          </Mui.Button>
        </Mui.DialogActions>
      </form>
    </Mui.Dialog>
  );
}

// ── Edit User Dialog ──
function EditUserDialog({
  user,
  onClose,
  mutation,
}: {
  user: AdminUserDto | null;
  onClose: () => void;
  mutation: ReturnType<typeof useUpdateUser>;
}) {
  const { showSnackbar } = useSnackbar();
  const [form, setForm] = useState({ name: '', role: '', status: '' });

  const open = !!user;

  // Sync form when user changes
  if (user && form.name === '' && form.role === '') {
    setForm({ name: user.name, role: user.role, status: user.status });
  }

  const handleClose = () => {
    setForm({ name: '', role: '', status: '' });
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await mutation.mutateAsync({ id: user.id, ...form });
      showSnackbar('User updated', 'success');
      handleClose();
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  return (
    <Mui.Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <Mui.DialogTitle>Edit User</Mui.DialogTitle>
        <Mui.DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
          <Mui.TextField label="Email" value={user?.email ?? ''} disabled size="small" />
          <Mui.TextField label="Name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} size="small" />
          <Mui.TextField label="Role" select required value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} size="small">
            <Mui.MenuItem value="User">User</Mui.MenuItem>
            <Mui.MenuItem value="Admin">Admin</Mui.MenuItem>
          </Mui.TextField>
          <Mui.TextField label="Status" select required value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} size="small">
            <Mui.MenuItem value="Active">Active</Mui.MenuItem>
            <Mui.MenuItem value="Inactive">Inactive</Mui.MenuItem>
            <Mui.MenuItem value="Banned">Banned</Mui.MenuItem>
          </Mui.TextField>
        </Mui.DialogContent>
        <Mui.DialogActions>
          <Mui.Button onClick={handleClose}>Cancel</Mui.Button>
          <Mui.Button type="submit" variant="contained" disabled={mutation.isPending}>
            {mutation.isPending ? 'Saving...' : 'Save'}
          </Mui.Button>
        </Mui.DialogActions>
      </form>
    </Mui.Dialog>
  );
}

// ── Reset Password Dialog ──
function ResetPasswordDialog({
  user,
  onClose,
  mutation,
}: {
  user: AdminUserDto | null;
  onClose: () => void;
  mutation: ReturnType<typeof useResetPassword>;
}) {
  const { showSnackbar } = useSnackbar();
  const [newPassword, setNewPassword] = useState('');

  const open = !!user;

  const handleClose = () => {
    setNewPassword('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await mutation.mutateAsync({ userId: user.id, newPassword });
      showSnackbar('Password reset successfully', 'success');
      handleClose();
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  return (
    <Mui.Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <Mui.DialogTitle>Reset Password for {user?.name}</Mui.DialogTitle>
        <Mui.DialogContent sx={{ pt: '8px !important' }}>
          <Mui.TextField
            label="New Password"
            type="password"
            required
            fullWidth
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            size="small"
            inputProps={{ minLength: 6 }}
          />
        </Mui.DialogContent>
        <Mui.DialogActions>
          <Mui.Button onClick={handleClose}>Cancel</Mui.Button>
          <Mui.Button type="submit" variant="contained" disabled={mutation.isPending}>
            {mutation.isPending ? 'Resetting...' : 'Reset Password'}
          </Mui.Button>
        </Mui.DialogActions>
      </form>
    </Mui.Dialog>
  );
}
