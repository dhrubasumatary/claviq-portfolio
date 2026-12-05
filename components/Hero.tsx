import { HeroMark } from "./HeroMark";
import { SplitWords } from "./SplitWords";
import { TransitionLink } from "./motion/TransitionLink";
import { prototypes } from "@/lib/prototypes";

export function Hero() {
  return (
    <section id="intro" className="hero" data-section data-cover="ink" aria-labelledby="hero-title">
      <div className="wrap hero-wrap">
        <div className="grid12 hero-grid">
          <HeroMark />
          <div className="hero-copy">
            <p className="mono hero-eyebrow">Claviq / Prepared for client review</p>
            <h1 id="hero-title" className="h1">
              <SplitWords text={"Working prototypes,\nbuilt for revenue."} />
            </h1>
            <p className="lead hero-lead">
              Four prototypes from the Claviq Revenue Engine, which helps companies find customers, win the sale and
              keep them coming back. Each one opens as a working demo with sample data.
            </p>
            <TransitionLink href="/#prototypes" className="btn btn-primary hero-cta">
              <span>See the prototypes</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 2v11M3 8.5l5 5 5-5" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </TransitionLink>
          </div>
        </div>
        <nav className="chips" aria-label="Jump to a prototype">
          <ul>
            {prototypes.map((p, i) => (
              <li key={p.id} style={{ ["--i" as string]: i }}>
                <TransitionLink href={`/#card-${p.id}`} className="chip-link mono-ui" short>
                  <span>{p.index}</span> {p.industry}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
