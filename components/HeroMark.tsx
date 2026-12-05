// Bayer 4x4 thresholds. A cell is on when its value is below density * 16.
const B4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
const CELL = 6; // matches DITHER_CELL, the one grain used across the site

function Bayer({ id, on }: { id: string; on: number }) {
  return (
    <pattern id={id} width={CELL * 4} height={CELL * 4} patternUnits="userSpaceOnUse">
      {B4.flatMap((row, y) =>
        row.map((v, x) =>
          v < on ? <rect key={`${x}${y}`} x={x * CELL} y={y * CELL} width={CELL} height={CELL} fill="var(--lime)" /> : null,
        ),
      )}
    </pattern>
  );
}

const KEY = "M80 240V80h160M80 160h80v80M160 80v80h80";

/** The key mark drawn large. Decorative. Stroke draws once, then the dither grain fades in. */
export function HeroMark() {
  return (
    <div className="hero-mark" aria-hidden="true">
      <p className="mono hero-mark-label">Key / 01</p>
      <div className="hero-mark-frame">
        <svg viewBox="0 0 320 320" role="presentation" focusable="false">
          <defs>
            <Bayer id="bayer-halo" on={4} />
            <Bayer id="bayer-fill" on={2} />
          </defs>
          <g className="mark-grain">
            <rect x="80" y="80" width="160" height="160" fill="url(#bayer-fill)" />
            <path d={KEY} stroke="url(#bayer-halo)" strokeWidth="50" fill="none" />
          </g>
          <path className="mark-stroke" d={KEY} pathLength={1} stroke="var(--lime)" strokeWidth="30" fill="none" />
        </svg>
      </div>
    </div>
  );
}
