import { SplitWords } from "./SplitWords";

const STEPS = [
  { n: "/01", t: "Find where revenue is lost." },
  { n: "/02", t: "Connect the tools your team already uses." },
  { n: "/03", t: "Agree the starting numbers, then measure the change." },
];

export function Method() {
  return (
    <section id="method" className="method" data-section data-cover="ink" aria-labelledby="method-title">
      <div className="wrap">
        <header className="grid12 section-head">
          <p className="mono section-label">03 / Method</p>
          <h2 id="method-title" className="h2" data-reveal="words">
            <SplitWords text="How we would work." />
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
