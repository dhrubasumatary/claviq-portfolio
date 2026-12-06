import { prototypes } from "@/lib/prototypes";
import { PrototypeCard } from "./PrototypeCard";
import { SplitWords } from "./SplitWords";

export function Showcase() {
  return (
    <section id="prototypes" tabIndex={-1} className="showcase" data-section data-cover="paper" aria-labelledby="prototypes-title">
      <div className="wrap">
        <header className="grid12 section-head">
          <p className="mono section-label">02 / Prototypes</p>
          <h2 id="prototypes-title" className="h2" data-reveal="words">
            <SplitWords text="One prototype per industry." />
          </h2>
          <p className="section-note" data-reveal="up">
            Demo links to follow.
          </p>
        </header>
        <ul className="cards" tabIndex={0} aria-label="Prototypes, swipe for more">
          {prototypes.map((p) => (
            <PrototypeCard key={p.id} p={p} />
          ))}
        </ul>
      </div>
    </section>
  );
}
