export type DateFormatOption = 'YYYY-MM-DD' | 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'MMM D, YYYY';

export function formatDate(value: string | Date | null | undefined, format: DateFormatOption = 'MMM D, YYYY'): string {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return String(value);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  switch (format) {
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`;
    case 'DD/MM/YYYY':
      return `${day}/${month}/${year}`;
    case 'MM/DD/YYYY':
      return `${month}/${day}/${year}`;
    case 'MMM D, YYYY':
    default:
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
  }
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeTime(value: string | Date | null | undefined): string {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return String(value);

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'Just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  if (diffSeconds < 604800) return `${Math.floor(diffSeconds / 86400)}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatYearLabel(year: number): string {
  const map: Record<number, string> = {
    1: 'Year 1 · Freshman',
    2: 'Year 2 · Sophomore',
    3: 'Year 3 · Junior',
    4: 'Year 4 · Senior',
    5: 'Year 5 · Graduate',
    6: 'Year 6 · Doctoral',
  };
  return map[year] || `Year ${year}`;
}

export function formatActionLabel(action: string): string {
  switch (action) {
    case 'STUDENT_CREATED':
      return 'Student Registered';
    case 'STUDENT_UPDATED':
      return 'Student Updated';
    case 'STUDENT_DELETED':
      return 'Student Deleted';
    case 'CSV_IMPORT':
      return 'CSV Import';
    case 'CSV_EXPORT':
      return 'CSV Export';
    case 'SYSTEM_EVENT':
    default:
      return 'System Event';
  }
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}
