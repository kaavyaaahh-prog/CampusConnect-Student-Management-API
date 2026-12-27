import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Building2,
  Calendar,
  Mail,
  Pencil,
  Phone,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DbNotice } from '../components/DbNotice';
import { useHealth } from '../context/HealthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { deleteStudent, fetchStudentById, updateStudent } from '../services/api';
import { DEPARTMENTS, type ActivityLog, type Student, type StudentPayload } from '../types';
import {
  formatActionLabel,
  formatDate,
  formatDateTime,
  formatYearLabel,
  getInitials,
} from '../utils/format';

export function StudentProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { preferences } = useSettings();
  const { showToast } = useToast();
  const { refreshUnreadCount } = useHealth();

  const [student, setStudent] = useState<Student | null>(null);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<StudentPayload>({
    name: '',
    email: '',
    department: DEPARTMENTS[0],
    year: 1,
    phone: '',
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const numericId = Number(id);

  const loadProfile = useCallback(async () => {
    if (!Number.isInteger(numericId) || numericId <= 0) {
      setError('Invalid student ID.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchStudentById(numericId);
      setStudent(data.student);
      setActivities(data.activities);
      setForm({
        name: data.student.name,
        email: data.student.email,
        department: data.student.department,
        year: data.student.year,
        phone: data.student.phone,
      });
    } catch (err) {
      setStudent(null);
      setError(err instanceof Error ? err.message : 'Unable to load student profile.');
    } finally {
      setLoading(false);
    }
  }, [numericId]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!student) return;
    setFormError(null);
    if (form.name.trim().length < 2) {
      setFormError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setFormError('Please provide a valid email address.');
      return;
    }
    if (form.year < 1 || form.year > 6) {
      setFormError('Academic year must be between 1 and 6.');
      return;
    }
    if (!/^[+]?[0-9\s\-().]{7,20}$/.test(form.phone.trim())) {
      setFormError('Please provide a valid phone number (7 to 20 digits/symbols).');
      return;
    }
    setSaving(true);
    try {
      await updateStudent(student.id, form);
      showToast('success', 'Profile updated', 'Changes saved to MySQL.');
      setEditing(false);
      await loadProfile();
      await refreshUnreadCount();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to update student.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!student) return;
    setDeleting(true);
    try {
      await deleteStudent(student.id);
      showToast('success', 'Student deleted', `${student.name} removed from directory.`);
      await refreshUnreadCount();
      navigate('/dashboard/students');
    } catch (err) {
      showToast('error', 'Delete failed', err instanceof Error ? err.message : 'Unable to delete student.');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="cc-skeleton h-8 w-36 rounded-lg" />
        <div className="cc-skeleton h-52 rounded-xl" />
        <div className="cc-skeleton h-64 rounded-xl" />
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="space-y-4">
        <Link
          to="/dashboard/students"
          className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
          style={{ color: 'var(--text-muted)' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Students
        </Link>
        <DbNotice message={error || 'Student record not found.'} onRetry={loadProfile} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/dashboard/students"
          className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
          style={{ color: 'var(--text-muted)' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Students
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-main)',
            }}
          >
            <Pencil className="h-3.5 w-3.5" />
            {editing ? 'Cancel Edit' : 'Edit Profile'}
          </button>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium text-white"
            style={{ backgroundColor: 'var(--status-danger)' }}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      </div>

      <div
        className="rounded-xl border p-6"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div
            className="font-heading flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold"
            style={{
              backgroundColor: 'var(--accent-muted)',
              color: 'var(--accent-primary)',
            }}
          >
            {getInitials(student.name)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-heading text-2xl font-bold">{student.name}</h2>
              <span className="font-mono-code text-xs tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                ID #{student.id}
              </span>
            </div>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              {student.department} · {formatYearLabel(student.year)}
            </p>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="mt-6 space-y-4 border-t pt-6" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-main)',
                  }}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-main)',
                  }}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Department
                </label>
                <select
                  value={form.department}
                  onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-main)',
                  }}
                >
                  {Array.from(new Set([student.department, ...DEPARTMENTS])).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Academic Year
                </label>
                <select
                  value={form.year}
                  onChange={(e) => setForm((f) => ({ ...f, year: Number(e.target.value) }))}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-main)',
                  }}
                >
                  {[1, 2, 3, 4, 5, 6].map((y) => (
                    <option key={y} value={y}>
                      Year {y}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Phone
                </label>
                <input
                  type="text"
                  required
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  className="font-mono-code w-full rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-main)',
                  }}
                />
              </div>
            </div>
            {formError && (
              <p className="text-xs font-medium" style={{ color: 'var(--status-danger)' }}>
                {formError}
              </p>
            )}
            <div className="flex justify-end gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg px-5 py-2 text-sm font-medium disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--button-text)',
                }}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <div
            className="mt-6 grid grid-cols-1 gap-4 border-t pt-6 sm:grid-cols-2 lg:grid-cols-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
              <div className="min-w-0">
                <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>Email</p>
                <p className="truncate text-sm font-medium">{student.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
              <div>
                <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>Phone</p>
                <p className="font-mono-code text-sm font-medium tabular-nums">{student.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
              <div>
                <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>Department</p>
                <p className="text-sm font-medium">{student.department}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
              <div>
                <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>Registered</p>
                <p className="text-sm font-medium tabular-nums">
                  {formatDate(student.created_at, preferences.dateFormat)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Activity History */}
      <div
        className="rounded-xl border p-6"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <h3 className="font-heading text-base font-semibold">Student Activity History</h3>
        {activities.length === 0 ? (
          <p className="mt-4 text-sm" style={{ color: 'var(--text-subtle)' }}>
            No recorded activity entries for this student yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {activities.map((item) => (
              <li key={item.id} className="flex items-start gap-3 py-3" style={{ borderColor: 'var(--border-subtle)' }}>
                <Activity className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{formatActionLabel(item.action)}</span>
                    <span className="text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                      {formatDateTime(item.created_at)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete Student Profile"
        description={`Remove ${student.name} (ID #${student.id}) from the MySQL database permanently?`}
        confirmLabel="Delete Student"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
