import { SplitWords } from "./SplitWords";

const STEPS = [
  { n: "/01 Find", h: "Be the answer.", t: "Show up when the right buyer asks." },
  { n: "/02 Win", h: "Reply and follow up.", t: "Every enquiry gets a reply and a next step." },
  { n: "/03 Keep", h: "Bring them back.", t: "Give past customers a reason to return." },
];

export function Method() {
  return (
    <section id="method" className="method" data-section data-cover="ink" aria-labelledby="method-title">
      <div className="wrap">
        <header className="grid12 section-head">
          <p className="mono section-label">03 / Method</p>
          <h2 id="method-title" className="h2" data-reveal="words">
            <SplitWords text="Find. Win. Keep." />
          </h2>
        </header>
        <ol className="steps">
          {STEPS.map((s) => (
            <li key={s.n} className="step" data-reveal="up">
              <span className="mono step-n">{s.n}</span>
              <h3 className="step-h">{s.h}</h3>
              <p className="step-t">{s.t}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
