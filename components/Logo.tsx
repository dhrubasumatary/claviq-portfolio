export function KeyMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
      <path d="M8 24V8h16M8 16h8v8M16 8v8h8" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <KeyMark />
      <span className="logo-word">
        claviq<span className="logo-dot">.</span>
      </span>
    </span>
  );
}
