import { useEffect, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { pixel, proportional, Table } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminNotice from '../../components/admin/AdminNotice';
import TableSkeleton from '../../components/admin/TableSkeleton';
import { useConfirm } from '../../hooks/useConfirm';
import {
  createAdminPillar,
  deleteAdminPillar,
  getAdminPillars,
  updateAdminPillar,
} from '../../lib/queries';
import { slugify } from '../../lib/slug';

const EMPTY_FORM = {
  name: '',
  slug: '',
  description: '',
  icon: '',
  color: '#8B4513',
};

export default function Themes() {
  const [pillars, setPillars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [slugEdited, setSlugEdited] = useState(false);
  const [editingThemeId, setEditingThemeId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [confirm, confirmDialog] = useConfirm();

  useEffect(() => {
    loadPillars();
  }, []);

  async function loadPillars() {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminPillars();
      setPillars(data.sort((a, b) => a.name.localeCompare(b.name)));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleNameChange(value) {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: slugEdited ? prev.slug : slugify(value),
    }));
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingThemeId(null);
    setSlugEdited(false);
  }

  function startEditingTheme(theme) {
    setEditingThemeId(theme.id);
    setSlugEdited(true);
    setError(null);
    setNotice(null);
    setForm({
      name: theme.name || '',
      slug: theme.slug || '',
      description: theme.description || '',
      icon: theme.icon || '',
      color: theme.color || '#8B4513',
    });
  }

  async function handleDeleteTheme(theme) {
    const confirmed = await confirm({
      title: `Delete ${theme.name}?`,
      description: 'This only works if no sermons are assigned to it.',
      actionLabel: 'Delete',
    });
    if (!confirmed) return;

    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await deleteAdminPillar(theme.id);
      setPillars((prev) => prev.filter((p) => p.id !== theme.id));
      if (editingThemeId === theme.id) {
        resetForm();
      }
      setNotice(`Theme “${theme.name}” deleted.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const payload = {
        name: form.name,
        slug: slugify(form.slug || form.name),
        description: form.description,
        icon: form.icon,
        color: form.color,
      };

      if (editingThemeId) {
        const updated = await updateAdminPillar({ id: editingThemeId, ...payload });
        setPillars((prev) => prev
          .map((p) => (p.id === updated.id ? updated : p))
          .sort((a, b) => a.name.localeCompare(b.name)));
        setNotice(`Theme “${updated.name}” updated.`);
      } else {
        const created = await createAdminPillar(payload);
        setPillars((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
        setNotice(`Theme “${created.name}” created.`);
      }
      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const setField = (field) => (value) => setForm((prev) => ({ ...prev, [field]: value }));

  const columns = [
    {
      key: 'name',
      header: 'Theme',
      width: proportional(1, { minWidth: 240 }),
      renderCell: (theme) => (
        <VStack>
          <Text weight="semibold">{theme.name}</Text>
          {theme.description && <Text color="secondary">{theme.description}</Text>}
        </VStack>
      ),
    },
    { key: 'slug', header: 'Link', width: pixel(210), renderCell: (theme) => `/pillar/${theme.slug}` },
    {
      key: 'actions',
      header: 'Actions',
      width: pixel(160),
      align: 'end',
      renderCell: (theme) => (
        <HStack justify="end" gap={1}>
          <Button
            size="sm"
            label="Edit"
            aria-label={`Edit ${theme.name}`}
            isDisabled={saving}
            onClick={() => {
              startEditingTheme(theme);
              document.getElementById('theme-form')?.scrollIntoView({ block: 'nearest' });
            }}
          />
          <Button
            size="sm"
            variant="ghost"
            label="Delete"
            aria-label={`Delete ${theme.name}`}
            isDisabled={saving}
            onClick={() => handleDeleteTheme(theme)}
          />
        </HStack>
      ),
    },
  ];

  return (
    <>
      <AdminHeader title="Themes" description="The themes visitors browse by. Sermons can belong to more than one." />
      <AdminNotice error={error} notice={notice} />

      <Grid className="grid-cols-[minmax(0,1fr)] items-start gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        {loading ? (
          <TableSkeleton rows={8} height={60} />
        ) : pillars.length === 0 ? (
          <Text color="secondary">No themes yet.</Text>
        ) : (
          <Table data={pillars} columns={columns} idKey="id" />
        )}

        <VStack
          as="form"
          id="theme-form"
          onSubmit={handleSubmit}
          className="order-first gap-5 bg-page-muted p-6 lg:sticky lg:top-6 lg:order-none"
        >
          <Heading level={2} className="font-display text-title">
            {editingThemeId ? 'Edit theme' : 'New theme'}
          </Heading>
          <TextInput label="Name" width="100%" required value={form.name} onChange={handleNameChange} placeholder="Evangelism" />
          <TextInput
            label="Link name"
            description="Used in the web address."
            width="100%"
            required
            value={form.slug}
            onChange={(value) => {
              setSlugEdited(true);
              setField('slug')(value);
            }}
            placeholder="evangelism"
          />
          <TextArea
            label="Description"
            rows={3}
            width="100%"
            value={form.description}
            onChange={setField('description')}
            placeholder="Sermons on…"
          />
          <Grid className="grid-cols-2 gap-4">
            <TextInput label="Colour" width="100%" value={form.color} onChange={setField('color')} placeholder="#8B4513" />
            <TextInput label="Icon" isOptional width="100%" value={form.icon} onChange={setField('icon')} />
          </Grid>
          <HStack gap={2}>
            <Button
              type="submit"
              variant="primary"
              label={editingThemeId ? 'Save theme' : 'Create theme'}
              isLoading={saving}
            />
            {editingThemeId && <Button label="Cancel" isDisabled={saving} onClick={resetForm} />}
          </HStack>
        </VStack>
      </Grid>
      {confirmDialog}
    </>
  );
}
