import Image from "next/image";
import { KeyTiltLoader } from "./motion/KeyTiltLoader";

/** The lit, bevelled key, a pre-rendered palette PNG (public/key.png, see scripts/gen-key-3d.mjs). Decorative. */
export function HeroMark() {
  return (
    <div className="hero-mark" aria-hidden="true">
      <div className="hero-mark-float">
        <div className="hero-mark-tilt">
          <Image src="/key.png" alt="" width={1240} height={1240} unoptimized priority className="key-img" />
        </div>
      </div>
      <KeyTiltLoader />
    </div>
  );
}
