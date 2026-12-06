import { HeroMark } from "./HeroMark";
import { SplitWords } from "./SplitWords";
import { TransitionLink } from "./motion/TransitionLink";
import { prototypes } from "@/lib/prototypes";

export function Hero() {
  return (
    <section id="intro" className="hero" data-section data-cover="ink" aria-labelledby="hero-title">
      <div className="wrap hero-wrap">
        <div className="grid12 hero-grid">
          <div className="hero-copy">
            <p className="mono hero-eyebrow">Prepared for client review / Sample data</p>
            <h1 id="hero-title" className="h1">
              <SplitWords text={"AI that finds,\nwins and keeps\ncustomers."} accentLine={2} />
            </h1>
            <HeroMark />
            <p className="lead hero-lead">
              Four early builds of the Claviq Revenue Engine, one per industry. Each one answers, follows up or brings a
              customer back. Shown with sample data.
            </p>
            <div className="hero-actions">
            <TransitionLink href="/#prototypes" className="btn btn-primary hero-cta">
              <span>See the prototypes</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 2v11M3 8.5l5 5 5-5" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </TransitionLink>
            <TransitionLink href="/#method" className="text-link hero-sub" short>
              How the Revenue Engine works
            </TransitionLink>
            </div>
          </div>
        </div>
        <nav className="chips" aria-label="Jump to a prototype">
          <ul>
            {prototypes.map((p, i) => (
              <li key={p.id} style={{ ["--i" as string]: i }}>
                <TransitionLink href={`/#card-${p.id}`} className="chip-link" short>
                  <span className="mono chip-index">{p.index} /</span>
                  <span className="chip-name">{p.industry}</span>
                  <svg className="chip-arrow" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="M3 11L11 3M4.5 3H11v6.5" stroke="currentColor" strokeWidth="1.25" />
                  </svg>
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
