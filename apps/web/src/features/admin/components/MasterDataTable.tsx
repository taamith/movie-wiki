import { useState } from 'react';
import * as Mui from '@/shared/ui/mui';
import * as Icons from '@/shared/ui/icons';

export interface ColumnDef<T> {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
}

interface MasterDataTableProps<T> {
  title: string;
  data: T[] | undefined;
  isLoading: boolean;
  columns: ColumnDef<T>[];
  onAdd: () => void;
  onEdit: (row: T) => void;
}

export function MasterDataTable<T extends { id: string; isActive: boolean }>({
  title,
  data,
  isLoading,
  columns,
  onAdd,
  onEdit,
}: MasterDataTableProps<T>) {
  const [showInactive, setShowInactive] = useState(true);

  const filtered = showInactive ? data : data?.filter((r) => r.isActive);

  return (
    <Mui.Box>
      <Mui.Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Mui.Typography variant="h6">{title}</Mui.Typography>
        <Mui.Box display="flex" gap={1}>
          <Mui.Button
            size="small"
            variant={showInactive ? 'outlined' : 'contained'}
            onClick={() => setShowInactive(!showInactive)}
          >
            {showInactive ? 'Hide Inactive' : 'Show Inactive'}
          </Mui.Button>
          <Mui.Button variant="contained" startIcon={<Icons.AddIcon />} onClick={onAdd}>
            Add
          </Mui.Button>
        </Mui.Box>
      </Mui.Box>
      <Mui.TableContainer component={Mui.Paper}>
        <Mui.Table size="small">
          <Mui.TableHead>
            <Mui.TableRow>
              {columns.map((col) => (
                <Mui.TableCell key={col.key} sx={{ fontWeight: 600 }}>
                  {col.label}
                </Mui.TableCell>
              ))}
              <Mui.TableCell sx={{ fontWeight: 600 }}>Status</Mui.TableCell>
              <Mui.TableCell sx={{ fontWeight: 600, width: 60 }} />
            </Mui.TableRow>
          </Mui.TableHead>
          <Mui.TableBody>
            {isLoading ? (
              <Mui.TableRow>
                <Mui.TableCell colSpan={columns.length + 2} align="center" sx={{ py: 4 }}>
                  <Mui.CircularProgress size={24} />
                </Mui.TableCell>
              </Mui.TableRow>
            ) : !filtered?.length ? (
              <Mui.TableRow>
                <Mui.TableCell colSpan={columns.length + 2} align="center" sx={{ py: 4 }}>
                  <Mui.Typography color="text.secondary">No records found.</Mui.Typography>
                </Mui.TableCell>
              </Mui.TableRow>
            ) : (
              filtered.map((row) => (
                <Mui.TableRow key={row.id} sx={{ opacity: row.isActive ? 1 : 0.5 }}>
                  {columns.map((col) => (
                    <Mui.TableCell key={col.key}>
                      {col.render
                        ? col.render(row)
                        : String((row as Record<string, unknown>)[col.key] ?? '')}
                    </Mui.TableCell>
                  ))}
                  <Mui.TableCell>
                    <Mui.Chip
                      label={row.isActive ? 'Active' : 'Inactive'}
                      color={row.isActive ? 'success' : 'default'}
                      size="small"
                    />
                  </Mui.TableCell>
                  <Mui.TableCell>
                    <Mui.IconButton size="small" onClick={() => onEdit(row)}>
                      <Icons.EditIcon fontSize="small" />
                    </Mui.IconButton>
                  </Mui.TableCell>
                </Mui.TableRow>
              ))
            )}
          </Mui.TableBody>
        </Mui.Table>
      </Mui.TableContainer>
    </Mui.Box>
  );
}
