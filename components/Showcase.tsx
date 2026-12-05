import { prototypes } from "@/lib/prototypes";
import { PrototypeCard } from "./PrototypeCard";
import { SplitWords } from "./SplitWords";

export function Showcase() {
  return (
    <section id="prototypes" className="showcase" data-section data-cover="paper" aria-labelledby="prototypes-title">
      <div className="wrap">
        <header className="grid12 section-head">
          <p className="mono section-label">02 / Prototypes</p>
          <h2 id="prototypes-title" className="h2" data-reveal="words">
            <SplitWords text="Four prototypes." />
          </h2>
          <p className="section-note" data-reveal="up">
            Sample data only. Links open when each prototype goes live.
          </p>
        </header>
        <ul className="cards">
          {prototypes.map((p) => (
            <PrototypeCard key={p.id} p={p} />
          ))}
        </ul>
      </div>
    </section>
  );
}
