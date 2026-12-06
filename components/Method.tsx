import { SplitWords } from "./SplitWords";

const STEPS = [
  { n: "/01", t: "Find. Be the answer when the right buyer goes looking." },
  { n: "/02", t: "Win. Reply, follow up and move each enquiry to a next step." },
  { n: "/03", t: "Keep. Give the customer you won a reason to come back." },
];

export function Method() {
  return (
    <section id="method" className="method" data-section data-cover="ink" aria-labelledby="method-title">
      <div className="wrap">
        <header className="grid12 section-head">
          <p className="mono section-label">03 / Method</p>
          <h2 id="method-title" className="h2" data-reveal="words">
            <SplitWords text="How the Revenue Engine works." />
          </h2>
        </header>
        <ol className="steps">
          {STEPS.map((s) => (
            <li key={s.n} className="step" data-reveal="up">
              <span className="mono step-n">{s.n}</span>
              <p className="step-t">{s.t}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
