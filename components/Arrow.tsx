/** Thin drawn arrow, same stroke as the hero chips. Text arrows (U+2197) have no glyph in the loaded fonts. */
export function Arrow({ dir = "up-right", size = 14, className = "arrow" }: { dir?: "up-right" | "up"; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden="true" focusable="false">
      <path d={dir === "up" ? "M7 12.5V2M2.5 6.5L7 2l4.5 4.5" : "M3 11L11 3M4.5 3H11v6.5"} stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}
