import { prototypes } from "@/lib/prototypes";
import { PrototypeCard } from "./PrototypeCard";
import { CardsRow } from "./CardsRow";
import { SplitWords } from "./SplitWords";

export function Showcase() {
  return (
    <section id="prototypes" tabIndex={-1} className="showcase" data-section data-cover="paper" aria-labelledby="prototypes-title">
      <div className="wrap">
        <header className="grid12 section-head">
          <h2 id="prototypes-title" className="h2" data-reveal="words">
            <SplitWords text="Pick your industry." />
          </h2>
          <p className="section-note" data-reveal="up">
            Live demos are coming. For now, these run on sample data.
          </p>
        </header>
        <CardsRow>
          {prototypes.map((p) => (
            <PrototypeCard key={p.id} p={p} />
          ))}
        </CardsRow>
      </div>
    </section>
  );
}
