import { useState } from 'react';
import * as Mui from '@/shared/ui/mui';
import { useSnackbar } from '@/shared/components/SnackbarProvider';
import { getErrorMessage } from '@/shared/api/error-parser';
import {
  useGenres, useCreateGenre, useUpdateGenre,
  useLanguages, useCreateLanguage, useUpdateLanguage,
  useCountries, useCreateCountry, useUpdateCountry,
  useCertifications, useCreateCertification, useUpdateCertification,
  useReportReasons, useCreateReportReason, useUpdateReportReason,
} from '../api/admin.hooks';
import { MasterDataTable, type ColumnDef } from '../components/MasterDataTable';
import { MasterDataDialog, type FieldDef } from '../components/MasterDataDialog';
import type {
  GenreDto, LanguageDto, CountryDto, CertificationDto, ReportReasonDto,
} from '../types/admin.types';

function TabPanel({ children, value, index }: { children: React.ReactNode; value: number; index: number }) {
  return value === index ? <Mui.Box mt={2}>{children}</Mui.Box> : null;
}

export function MasterDataPage() {
  const [tab, setTab] = useState(0);

  return (
    <Mui.Box>
      <Mui.Typography variant="h4" mb={2}>Master Data Configuration</Mui.Typography>
      <Mui.Tabs value={tab} onChange={(_, v: number) => setTab(v)} variant="scrollable" scrollButtons="auto">
        <Mui.Tab label="Genres" />
        <Mui.Tab label="Languages" />
        <Mui.Tab label="Countries" />
        <Mui.Tab label="Certifications" />
        <Mui.Tab label="Report Reasons" />
      </Mui.Tabs>
      <TabPanel value={tab} index={0}><GenresTab /></TabPanel>
      <TabPanel value={tab} index={1}><LanguagesTab /></TabPanel>
      <TabPanel value={tab} index={2}><CountriesTab /></TabPanel>
      <TabPanel value={tab} index={3}><CertificationsTab /></TabPanel>
      <TabPanel value={tab} index={4}><ReportReasonsTab /></TabPanel>
    </Mui.Box>
  );
}

// ── Genres ──
function GenresTab() {
  const { data, isLoading } = useGenres();
  const create = useCreateGenre();
  const update = useUpdateGenre();
  const { showSnackbar } = useSnackbar();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<GenreDto | null>(null);

  const columns: ColumnDef<GenreDto>[] = [
    { key: 'name', label: 'Name' },
    { key: 'slug', label: 'Slug' },
    { key: 'displayOrder', label: 'Order' },
  ];
  const fields: FieldDef[] = [
    { key: 'name', label: 'Name' },
    { key: 'slug', label: 'Slug' },
    { key: 'displayOrder', label: 'Display Order', type: 'number' },
  ];

  const handleSave = async (formData: Record<string, unknown>) => {
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, ...formData } as never);
        showSnackbar('Genre updated', 'success');
      } else {
        await create.mutateAsync(formData as never);
        showSnackbar('Genre created', 'success');
      }
      setDialogOpen(false);
      setEditing(null);
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  return (
    <>
      <MasterDataTable
        title="Genres"
        data={data}
        isLoading={isLoading}
        columns={columns}
        onAdd={() => { setEditing(null); setDialogOpen(true); }}
        onEdit={(row) => { setEditing(row); setDialogOpen(true); }}
      />
      <MasterDataDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditing(null); }}
        onSave={handleSave}
        title={editing ? 'Edit Genre' : 'Add Genre'}
        fields={fields}
        initialData={editing}
        saving={create.isPending || update.isPending}
      />
    </>
  );
}

// ── Languages ──
function LanguagesTab() {
  const { data, isLoading } = useLanguages();
  const create = useCreateLanguage();
  const update = useUpdateLanguage();
  const { showSnackbar } = useSnackbar();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<LanguageDto | null>(null);

  const columns: ColumnDef<LanguageDto>[] = [
    { key: 'name', label: 'Name' },
    { key: 'code', label: 'Code' },
    { key: 'displayOrder', label: 'Order' },
  ];
  const fields: FieldDef[] = [
    { key: 'name', label: 'Name' },
    { key: 'code', label: 'Code (e.g. en, hi, fr)' },
    { key: 'displayOrder', label: 'Display Order', type: 'number' },
  ];

  const handleSave = async (formData: Record<string, unknown>) => {
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, ...formData } as never);
        showSnackbar('Language updated', 'success');
      } else {
        await create.mutateAsync(formData as never);
        showSnackbar('Language created', 'success');
      }
      setDialogOpen(false);
      setEditing(null);
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  return (
    <>
      <MasterDataTable
        title="Languages"
        data={data}
        isLoading={isLoading}
        columns={columns}
        onAdd={() => { setEditing(null); setDialogOpen(true); }}
        onEdit={(row) => { setEditing(row); setDialogOpen(true); }}
      />
      <MasterDataDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditing(null); }}
        onSave={handleSave}
        title={editing ? 'Edit Language' : 'Add Language'}
        fields={fields}
        initialData={editing}
        saving={create.isPending || update.isPending}
      />
    </>
  );
}

// ── Countries ──
function CountriesTab() {
  const { data, isLoading } = useCountries();
  const create = useCreateCountry();
  const update = useUpdateCountry();
  const { showSnackbar } = useSnackbar();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CountryDto | null>(null);

  const columns: ColumnDef<CountryDto>[] = [
    { key: 'name', label: 'Name' },
    { key: 'code', label: 'Code' },
    { key: 'displayOrder', label: 'Order' },
  ];
  const fields: FieldDef[] = [
    { key: 'name', label: 'Name' },
    { key: 'code', label: 'Code (e.g. US, IN, JP)' },
    { key: 'displayOrder', label: 'Display Order', type: 'number' },
  ];

  const handleSave = async (formData: Record<string, unknown>) => {
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, ...formData } as never);
        showSnackbar('Country updated', 'success');
      } else {
        await create.mutateAsync(formData as never);
        showSnackbar('Country created', 'success');
      }
      setDialogOpen(false);
      setEditing(null);
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  return (
    <>
      <MasterDataTable
        title="Countries"
        data={data}
        isLoading={isLoading}
        columns={columns}
        onAdd={() => { setEditing(null); setDialogOpen(true); }}
        onEdit={(row) => { setEditing(row); setDialogOpen(true); }}
      />
      <MasterDataDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditing(null); }}
        onSave={handleSave}
        title={editing ? 'Edit Country' : 'Add Country'}
        fields={fields}
        initialData={editing}
        saving={create.isPending || update.isPending}
      />
    </>
  );
}

// ── Certifications ──
function CertificationsTab() {
  const { data, isLoading } = useCertifications();
  const create = useCreateCertification();
  const update = useUpdateCertification();
  const { showSnackbar } = useSnackbar();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CertificationDto | null>(null);

  const columns: ColumnDef<CertificationDto>[] = [
    { key: 'system', label: 'System' },
    { key: 'code', label: 'Code' },
    { key: 'description', label: 'Description' },
    { key: 'countryCode', label: 'Country' },
  ];
  const fields: FieldDef[] = [
    { key: 'system', label: 'System (e.g. MPAA, CBFC)' },
    { key: 'code', label: 'Code (e.g. PG-13, U/A)' },
    { key: 'description', label: 'Description', required: false },
    { key: 'countryCode', label: 'Country Code' },
  ];

  const handleSave = async (formData: Record<string, unknown>) => {
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, ...formData } as never);
        showSnackbar('Certification updated', 'success');
      } else {
        await create.mutateAsync(formData as never);
        showSnackbar('Certification created', 'success');
      }
      setDialogOpen(false);
      setEditing(null);
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  return (
    <>
      <MasterDataTable
        title="Certifications"
        data={data}
        isLoading={isLoading}
        columns={columns}
        onAdd={() => { setEditing(null); setDialogOpen(true); }}
        onEdit={(row) => { setEditing(row); setDialogOpen(true); }}
      />
      <MasterDataDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditing(null); }}
        onSave={handleSave}
        title={editing ? 'Edit Certification' : 'Add Certification'}
        fields={fields}
        initialData={editing}
        saving={create.isPending || update.isPending}
      />
    </>
  );
}

// ── Report Reasons ──
function ReportReasonsTab() {
  const { data, isLoading } = useReportReasons();
  const create = useCreateReportReason();
  const update = useUpdateReportReason();
  const { showSnackbar } = useSnackbar();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ReportReasonDto | null>(null);

  const columns: ColumnDef<ReportReasonDto>[] = [
    { key: 'reasonCode', label: 'Code' },
    { key: 'displayText', label: 'Display Text' },
  ];
  const fields: FieldDef[] = [
    { key: 'reasonCode', label: 'Reason Code (e.g. SPAM, ABUSE)' },
    { key: 'displayText', label: 'Display Text' },
  ];

  const handleSave = async (formData: Record<string, unknown>) => {
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, ...formData } as never);
        showSnackbar('Report reason updated', 'success');
      } else {
        await create.mutateAsync(formData as never);
        showSnackbar('Report reason created', 'success');
      }
      setDialogOpen(false);
      setEditing(null);
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  return (
    <>
      <MasterDataTable
        title="Report Reasons"
        data={data}
        isLoading={isLoading}
        columns={columns}
        onAdd={() => { setEditing(null); setDialogOpen(true); }}
        onEdit={(row) => { setEditing(row); setDialogOpen(true); }}
      />
      <MasterDataDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditing(null); }}
        onSave={handleSave}
        title={editing ? 'Edit Report Reason' : 'Add Report Reason'}
        fields={fields}
        initialData={editing}
        saving={create.isPending || update.isPending}
      />
    </>
  );
}
