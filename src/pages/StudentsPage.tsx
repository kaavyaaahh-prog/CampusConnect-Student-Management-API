import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  LayoutGrid,
  List,
  Pencil,
  Search,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { CsvImportModal } from '../components/CsvImportModal';
import { DbNotice } from '../components/DbNotice';
import { TableSkeleton } from '../components/Skeletons';
import { useHealth } from '../context/HealthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import {
  deleteStudent,
  downloadStudentsCsv,
  fetchStudents,
  updateStudent,
} from '../services/api';
import { DEPARTMENTS, type Pagination, type Student, type StudentPayload } from '../types';
import { formatDate, getInitials } from '../utils/format';

export function StudentsPage() {
  const { preferences } = useSettings();
  const { showToast } = useToast();
  const { refreshUnreadCount } = useHealth();

  const [students, setStudents] = useState<Student[]>([]);
  const [availableDepartments, setAvailableDepartments] = useState<string[]>(DEPARTMENTS);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: preferences.studentsPageSize,
    total: 0,
    totalPages: 1,
  });

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('ALL');
  const [year, setYear] = useState('ALL');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>(preferences.defaultStudentsView);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const [importOpen, setImportOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [editTarget, setEditTarget] = useState<Student | null>(null);
  const [editForm, setEditForm] = useState<StudentPayload>({
    name: '',
    email: '',
    department: '',
    year: 1,
    phone: '',
  });
  const [editError, setEditError] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Keep view mode synchronized if user updates Settings default
  useEffect(() => {
    setViewMode(preferences.defaultStudentsView);
  }, [preferences.defaultStudentsView]);

  // Close edit modal on Escape key
  useEffect(() => {
    if (!editTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !savingEdit) {
        setEditTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editTarget, savingEdit]);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchStudents({
        search: search || undefined,
        department: department !== 'ALL' ? department : undefined,
        year: year !== 'ALL' ? year : undefined,
        sortBy,
        sortOrder,
        page,
        limit: preferences.studentsPageSize,
      });
      setStudents(res.items);
      setPagination(res.pagination);
      if (res.departments.length > 0) {
        const merged = Array.from(new Set([...res.departments, ...DEPARTMENTS])).sort();
        setAvailableDepartments(merged);
      }
    } catch (err) {
      setStudents([]);
      setError(err instanceof Error ? err.message : 'Unable to fetch students.');
    } finally {
      setLoading(false);
    }
  }, [search, department, year, sortBy, sortOrder, page, preferences.studentsPageSize]);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await downloadStudentsCsv({
        search: search || undefined,
        department: department !== 'ALL' ? department : undefined,
        year: year !== 'ALL' ? year : undefined,
      });
      showToast('success', 'CSV exported', 'Filtered student records downloaded.');
    } catch (err) {
      showToast('error', 'Export failed', err instanceof Error ? err.message : 'Unable to export CSV.');
    } finally {
      setExporting(false);
    }
  };

  const openEditModal = (student: Student) => {
    setEditTarget(student);
    setEditForm({
      name: student.name,
      email: student.email,
      department: student.department,
      year: student.year,
      phone: student.phone,
    });
    setEditError(null);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setEditError(null);
    if (editForm.name.trim().length < 2) {
      setEditError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email.trim())) {
      setEditError('Please provide a valid email address.');
      return;
    }
    if (!/^[+]?[0-9\s\-().]{7,20}$/.test(editForm.phone.trim())) {
      setEditError('Please provide a valid phone number.');
      return;
    }
    setSavingEdit(true);
    try {
      await updateStudent(editTarget.id, editForm);
      showToast('success', 'Student updated', `${editForm.name} saved to MySQL.`);
      setEditTarget(null);
      await loadStudents();
      await refreshUnreadCount();
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Failed to update student.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteStudent(deleteTarget.id);
      showToast('success', 'Student deleted', `${deleteTarget.name} was removed.`);
      setDeleteTarget(null);
      if (students.length === 1 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      } else {
        await loadStudents();
      }
      await refreshUnreadCount();
    } catch (err) {
      showToast('error', 'Delete failed', err instanceof Error ? err.message : 'Unable to delete student.');
    } finally {
      setDeleting(false);
    }
  };

  const cellPad = preferences.tableDensity === 'compact' ? 'py-2' : 'py-3.5';

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Manage student records with real-time search, filters, sorting, pagination, and CSV tools.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors hover:bg-[var(--bg-elevated)] whitespace-nowrap"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-main)',
            }}
          >
            <Upload className="h-3.5 w-3.5" />
            Import CSV
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors hover:bg-[var(--bg-elevated)] disabled:opacity-50 whitespace-nowrap"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-main)',
            }}
          >
            <Download className="h-3.5 w-3.5" />
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
          <Link
            to="/dashboard/students/add"
            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium transition-opacity hover:opacity-90 whitespace-nowrap"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--button-text)',
            }}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Add Student
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
      <div
        className="grid grid-cols-1 gap-3 rounded-xl border p-4 md:grid-cols-12"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="relative md:col-span-5">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--text-subtle)' }}
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, ID, email, department, or year..."
            className="w-full rounded-lg border py-2 pr-9 pl-9 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-main)',
            }}
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 hover:opacity-80"
              style={{ color: 'var(--text-subtle)' }}
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="md:col-span-3">
          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-main)',
            }}
            aria-label="Filter by department"
          >
            <option value="ALL">All Departments</option>
            {availableDepartments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={year}
            onChange={(e) => {
              setYear(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-main)',
            }}
            aria-label="Filter by academic year"
          >
            <option value="ALL">All Years</option>
            {[1, 2, 3, 4, 5, 6].map((y) => (
              <option key={y} value={String(y)}>
                Year {y}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-end gap-1 md:col-span-2">
          <div
            className="inline-flex rounded-lg border p-0.5"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className="rounded-md px-2.5 py-1.5 transition-colors"
              style={{
                backgroundColor: viewMode === 'table' ? 'var(--bg-elevated)' : 'transparent',
                color: viewMode === 'table' ? 'var(--accent-primary)' : 'var(--text-subtle)',
              }}
              aria-label="Table view"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className="rounded-md px-2.5 py-1.5 transition-colors"
              style={{
                backgroundColor: viewMode === 'cards' ? 'var(--bg-elevated)' : 'transparent',
                color: viewMode === 'cards' ? 'var(--accent-primary)' : 'var(--text-subtle)',
              }}
              aria-label="Card view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results Area */}
      {error ? (
        <DbNotice message={error} onRetry={loadStudents} />
      ) : (
        <div
          className="overflow-hidden rounded-xl border"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {loading ? (
            <TableSkeleton rows={6} />
          ) : students.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="font-heading text-base font-semibold">No students found</p>
              <p className="mt-1.5 text-sm" style={{ color: 'var(--text-muted)' }}>
                {search || department !== 'ALL' || year !== 'ALL'
                  ? 'Try adjusting your search term or active filters.'
                  : 'Register your first student or import a CSV file to populate the directory.'}
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                {(search || department !== 'ALL' || year !== 'ALL') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      setSearch('');
                      setDepartment('ALL');
                      setYear('ALL');
                    }}
                    className="rounded-lg border px-4 py-2 text-xs font-medium"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-strong)',
                    }}
                  >
                    Clear Filters
                  </button>
                )}
                <Link
                  to="/dashboard/students/add"
                  className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--button-text)',
                  }}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Add Student
                </Link>
              </div>
            </div>
          ) : viewMode === 'table' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead
                  className="border-b text-xs"
                  style={{
                    backgroundColor: 'var(--bg-sidebar)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-subtle)',
                  }}
                >
                  <tr>
                    <th className="px-4 py-3 font-medium">
                      <button type="button" onClick={() => handleSort('id')} className="inline-flex items-center gap-1 hover:text-[var(--text-main)]">
                        ID <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3 font-medium">
                      <button type="button" onClick={() => handleSort('name')} className="inline-flex items-center gap-1 hover:text-[var(--text-main)]">
                        Full Name <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">
                      <button type="button" onClick={() => handleSort('department')} className="inline-flex items-center gap-1 hover:text-[var(--text-main)]">
                        Department <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3 font-medium">
                      <button type="button" onClick={() => handleSort('year')} className="inline-flex items-center gap-1 hover:text-[var(--text-main)]">
                        Year <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3 font-medium">Phone</th>
                    <th className="px-4 py-3 font-medium">
                      <button type="button" onClick={() => handleSort('created_at')} className="inline-flex items-center gap-1 hover:text-[var(--text-main)]">
                        Registered <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {students.map((student) => (
                    <tr
                      key={student.id}
                      className="transition-colors hover:bg-[var(--bg-elevated)]"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <td className={`font-mono-code px-4 ${cellPad} text-xs tabular-nums`} style={{ color: 'var(--text-subtle)' }}>
                        #{student.id}
                      </td>
                      <td className={`px-4 ${cellPad} font-medium`}>
                        <Link to={`/dashboard/students/${student.id}`} className="hover:underline">
                          {student.name}
                        </Link>
                      </td>
                      <td className={`px-4 ${cellPad} text-xs`} style={{ color: 'var(--text-muted)' }}>
                        {student.email}
                      </td>
                      <td className={`px-4 ${cellPad} text-xs`} style={{ color: 'var(--text-muted)' }}>
                        {student.department}
                      </td>
                      <td className={`px-4 ${cellPad} text-xs tabular-nums`} style={{ color: 'var(--accent-secondary)' }}>
                        Year {student.year}
                      </td>
                      <td className={`font-mono-code px-4 ${cellPad} text-xs tabular-nums`} style={{ color: 'var(--text-muted)' }}>
                        {student.phone}
                      </td>
                      <td className={`px-4 ${cellPad} text-xs tabular-nums`} style={{ color: 'var(--text-subtle)' }}>
                        {formatDate(student.created_at, preferences.dateFormat)}
                      </td>
                      <td className={`px-4 ${cellPad} text-right`}>
                        <div className="inline-flex items-center gap-1">
                          <Link
                            to={`/dashboard/students/${student.id}`}
                            className="rounded-md p-1.5 transition-colors hover:bg-[var(--bg-input)]"
                            style={{ color: 'var(--text-muted)' }}
                            title="View profile"
                            aria-label={`View ${student.name}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEditModal(student)}
                            className="rounded-md p-1.5 transition-colors hover:bg-[var(--bg-input)]"
                            style={{ color: 'var(--accent-primary)' }}
                            title="Edit student"
                            aria-label={`Edit ${student.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(student)}
                            className="rounded-md p-1.5 transition-colors hover:bg-[var(--bg-input)]"
                            style={{ color: 'var(--status-danger)' }}
                            title="Delete student"
                            aria-label={`Delete ${student.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
              {students.map((student) => (
                <div
                  key={student.id}
                  className="flex flex-col rounded-xl border p-4"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="font-heading flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-semibold"
                        style={{
                          backgroundColor: 'var(--accent-muted)',
                          color: 'var(--accent-primary)',
                        }}
                      >
                        {getInitials(student.name)}
                      </span>
                      <div className="min-w-0">
                        <Link
                          to={`/dashboard/students/${student.id}`}
                          className="block truncate font-semibold hover:underline"
                        >
                          {student.name}
                        </Link>
                        <p className="font-mono-code text-xs tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                          ID #{student.id}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs tabular-nums" style={{ color: 'var(--accent-secondary)' }}>
                      Year {student.year}
                    </span>
                  </div>

                  <div className="mt-4 space-y-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                    <p className="truncate">{student.email}</p>
                    <p>{student.department}</p>
                    <p className="font-mono-code tabular-nums">{student.phone}</p>
                  </div>

                  <div
                    className="mt-4 flex items-center justify-between border-t pt-3 text-xs"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <span style={{ color: 'var(--text-subtle)' }}>
                      {formatDate(student.created_at, preferences.dateFormat)}
                    </span>
                    <div className="flex items-center gap-1">
                      <Link
                        to={`/dashboard/students/${student.id}`}
                        className="rounded-md p-1.5 hover:bg-[var(--bg-elevated)]"
                        style={{ color: 'var(--text-muted)' }}
                        aria-label={`View ${student.name}`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEditModal(student)}
                        className="rounded-md p-1.5 hover:bg-[var(--bg-elevated)]"
                        style={{ color: 'var(--accent-primary)' }}
                        aria-label={`Edit ${student.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(student)}
                        className="rounded-md p-1.5 hover:bg-[var(--bg-elevated)]"
                        style={{ color: 'var(--status-danger)' }}
                        aria-label={`Delete ${student.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination Footer */}
          {!loading && students.length > 0 && (
            <div
              className="flex flex-col items-center justify-between gap-3 border-t px-4 py-3 text-xs sm:flex-row"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              <span className="tabular-nums">
                Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-medium disabled:opacity-40"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-main)',
                  }}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-medium disabled:opacity-40"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-main)',
                  }}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Edit Student Modal */}
      {editTarget && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => !savingEdit && setEditTarget(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl border p-6 shadow-2xl"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-strong)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
              <h2 className="font-heading text-lg font-semibold">Edit Student #{editTarget.id}</h2>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="rounded-lg p-1.5 hover:opacity-80"
                style={{ color: 'var(--text-muted)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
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
                  value={editForm.email}
                  onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-main)',
                  }}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    Department
                  </label>
                  <select
                    value={editForm.department}
                    onChange={(e) => setEditForm((f) => ({ ...f, department: e.target.value }))}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-main)',
                    }}
                  >
                    {availableDepartments.map((d) => (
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
                    value={editForm.year}
                    onChange={(e) => setEditForm((f) => ({ ...f, year: Number(e.target.value) }))}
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
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Phone Number
                </label>
                <input
                  type="text"
                  required
                  value={editForm.phone}
                  onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                  className="font-mono-code w-full rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-main)',
                  }}
                />
              </div>

              {editError && (
                <p className="text-xs font-medium" style={{ color: 'var(--status-danger)' }}>
                  {editError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={savingEdit}
                  onClick={() => setEditTarget(null)}
                  className="rounded-lg border px-4 py-2 text-sm font-medium"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--button-text)',
                  }}
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Student Record"
        description={
          deleteTarget
            ? `Permanently delete ${deleteTarget.name} (ID #${deleteTarget.id}) from the MySQL database? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Student"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <CsvImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={() => {
          void loadStudents();
          void refreshUnreadCount();
        }}
      />
    </div>
  );
}
