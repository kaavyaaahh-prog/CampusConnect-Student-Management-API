import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, UserPlus } from 'lucide-react';
import { useHealth } from '../context/HealthContext';
import { useToast } from '../context/ToastContext';
import { createStudent } from '../services/api';
import { DEPARTMENTS, type StudentPayload } from '../types';

export function AddStudentPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { refreshUnreadCount } = useHealth();

  const [form, setForm] = useState<StudentPayload>({
    name: '',
    email: '',
    department: DEPARTMENTS[0],
    year: 1,
    phone: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) {
      next.name = 'Full name must be at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.department.trim()) {
      next.department = 'Please select a department.';
    }
    if (form.year < 1 || form.year > 6) {
      next.year = 'Academic year must be between 1 and 6.';
    }
    if (!/^[+]?[0-9\s\-().]{7,20}$/.test(form.phone.trim())) {
      next.phone = 'Enter a valid phone number (7–20 digits or symbols).';
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setApiError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const created = await createStudent(form);
      showToast('success', 'Student registered', `${created.name} added to MySQL (ID #${created.id}).`);
      await refreshUnreadCount();
      navigate(`/dashboard/students/${created.id}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to register student.';
      setApiError(message);
      showToast('error', 'Registration failed', message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/dashboard/students"
            className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
            style={{ color: 'var(--text-muted)' }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Students
          </Link>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
            New records are validated by both the client and Express middleware before insertion into MySQL.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border p-6 sm:p-8"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="space-y-5">
          <div>
            <label htmlFor="student-name" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Full Name *
            </label>
            <input
              id="student-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g., Aarav Mehta"
              className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: fieldErrors.name ? 'var(--status-danger)' : 'var(--border-subtle)',
                color: 'var(--text-main)',
              }}
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs" style={{ color: 'var(--status-danger)' }}>
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="student-email" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Email Address *
              </label>
              <input
                id="student-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="student@campus.edu"
                className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: fieldErrors.email ? 'var(--status-danger)' : 'var(--border-subtle)',
                  color: 'var(--text-main)',
                }}
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs" style={{ color: 'var(--status-danger)' }}>
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="student-phone" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Phone Number *
              </label>
              <input
                id="student-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="+1-555-0142"
                className="font-mono-code w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: fieldErrors.phone ? 'var(--status-danger)' : 'var(--border-subtle)',
                  color: 'var(--text-main)',
                }}
              />
              {fieldErrors.phone && (
                <p className="mt-1 text-xs" style={{ color: 'var(--status-danger)' }}>
                  {fieldErrors.phone}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="student-department" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Department *
              </label>
              <select
                id="student-department"
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: fieldErrors.department ? 'var(--status-danger)' : 'var(--border-subtle)',
                  color: 'var(--text-main)',
                }}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="student-year" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Academic Year *
              </label>
              <select
                id="student-year"
                value={form.year}
                onChange={(e) => setForm((f) => ({ ...f, year: Number(e.target.value) }))}
                className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: fieldErrors.year ? 'var(--status-danger)' : 'var(--border-subtle)',
                  color: 'var(--text-main)',
                }}
              >
                <option value={1}>Year 1 · Freshman</option>
                <option value={2}>Year 2 · Sophomore</option>
                <option value={3}>Year 3 · Junior</option>
                <option value={4}>Year 4 · Senior</option>
                <option value={5}>Year 5 · Graduate</option>
                <option value={6}>Year 6 · Doctoral</option>
              </select>
            </div>
          </div>

          {apiError && (
            <div
              className="flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm"
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.08)',
                borderColor: 'rgba(239, 68, 68, 0.3)',
                color: 'var(--status-danger)',
              }}
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          <div
            className="flex items-center justify-end gap-3 border-t pt-5"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <Link
              to="/dashboard/students"
              className="rounded-lg border px-4 py-2.5 text-sm font-medium"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-main)',
              }}
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--button-text)',
              }}
            >
              <UserPlus className="h-4 w-4" />
              {submitting ? 'Saving...' : 'Register Student'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
