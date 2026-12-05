import Image from "next/image";

/** The Bayer-banded key, a pre-rendered SVG (public/key.svg, see scripts/gen-key.mjs) so the page does not re-rasterise patterns. Decorative. */
export function HeroMark() {
  return (
    <div className="hero-mark" aria-hidden="true">
      <div className="hero-mark-float">
        <Image src="/key.svg" alt="" width={600} height={600} unoptimized priority className="key-img" />
      </div>
    </div>
  );
}
