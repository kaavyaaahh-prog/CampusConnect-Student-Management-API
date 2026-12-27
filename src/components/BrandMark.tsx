interface BrandMarkProps {
  collapsed?: boolean;
  size?: 'sm' | 'md';
}

export function BrandMark({ collapsed = false, size = 'md' }: BrandMarkProps) {
  const boxSize = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        className={`${boxSize} inline-flex items-center justify-center rounded-lg border shrink-0 transition-transform duration-150`}
        style={{
          background: 'linear-gradient(135deg, var(--accent-muted), color-mix(in srgb, var(--accent-secondary) 12%, transparent))',
          borderColor: 'var(--border-strong)',
          color: 'var(--accent-primary)',
        }}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3 2 8l10 5 10-5-10-5Z" />
          <path d="M6 10.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-5.5" />
        </svg>
      </span>
      {!collapsed && (
        <span
          className="font-heading text-[17px] font-extrabold tracking-tight"
          style={{ color: 'var(--text-main)' }}
        >
          Campus<span style={{ color: 'var(--accent-primary)' }}>Connect</span>
        </span>
      )}
    </span>
  );
}
