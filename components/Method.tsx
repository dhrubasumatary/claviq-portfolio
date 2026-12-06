import { SplitWords } from "./SplitWords";

const STEPS = [
  { n: "01", w: "Find", h: "AEO, SEO and content that earns the enquiry.", a: "Is the dentist open Saturday?", b: "Your clinic comes up as the answer." },
  { n: "02", w: "Win", h: "AI that answers, follows up and books.", a: "Is the flat still available?", b: "A reply goes out with two viewing times." },
  { n: "03", w: "Keep", h: "Reminders, reorders and a reason to return.", a: "Last visit was in March.", b: "A reminder goes out with a slot held." },
];

export function Method() {
  return (
    <section id="method" className="method" data-section data-cover="ink" aria-labelledby="method-title">
      <div className="wrap">
        <header className="grid12 section-head">
          <h2 id="method-title" className="h2" data-reveal="words">
            <SplitWords text="How it works." />
          </h2>
        </header>
        <ol className="steps">
          {STEPS.map((s) => (
            <li key={s.n} className="step" data-reveal="up">
              <p className="step-n">
                <span className="step-num">{s.n}</span> {s.w}
              </p>
              <h3 className="step-h">{s.h}</h3>
              <dl className="step-ex">
                <dt>A customer asks</dt>
                <dd>{s.a}</dd>
                <dt>What happens</dt>
                <dd className="step-out">{s.b}</dd>
              </dl>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
