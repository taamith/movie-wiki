import * as Mui from '@/shared/ui/mui';
import { useEffect, useState } from 'react';

export interface FieldDef {
  key: string;
  label: string;
  type?: 'text' | 'number';
  required?: boolean;
}

interface MasterDataDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: Record<string, unknown>) => void;
  title: string;
  fields: FieldDef[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialData?: any;
  saving?: boolean;
}

export function MasterDataDialog({
  open,
  onClose,
  onSave,
  title,
  fields,
  initialData,
  saving,
}: MasterDataDialogProps) {
  const [formData, setFormData] = useState<Record<string, unknown>>({});

  useEffect(() => {
    if (open) {
      if (initialData) {
        setFormData({ ...initialData });
      } else {
        const defaults: Record<string, unknown> = { isActive: true };
        fields.forEach((f) => {
          if (f.type === 'number') defaults[f.key] = 0;
          else defaults[f.key] = '';
        });
        setFormData(defaults);
      }
    }
  }, [open, initialData, fields]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Mui.Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <Mui.DialogTitle>{title}</Mui.DialogTitle>
        <Mui.DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
          {fields.map((field) => (
            <Mui.TextField
              key={field.key}
              label={field.label}
              type={field.type === 'number' ? 'number' : 'text'}
              value={formData[field.key] ?? ''}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value,
                }))
              }
              required={field.required !== false}
              fullWidth
              size="small"
            />
          ))}
          <Mui.FormControlLabel
            control={
              <Mui.Checkbox
                checked={!!formData['isActive']}
                onChange={(e) => setFormData((prev) => ({ ...prev, isActive: e.target.checked }))}
              />
            }
            label="Active"
          />
        </Mui.DialogContent>
        <Mui.DialogActions>
          <Mui.Button onClick={onClose}>Cancel</Mui.Button>
          <Mui.Button type="submit" variant="contained" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Mui.Button>
        </Mui.DialogActions>
      </form>
    </Mui.Dialog>
  );
}
