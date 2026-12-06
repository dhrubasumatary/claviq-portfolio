import { SplitWords } from "./SplitWords";

const STEPS = [
  { w: "Find", h: "AEO, SEO and content that earns the enquiry.", a: 'Someone searches "dentist open Saturday"', b: "Your clinic is the answer they get." },
  { w: "Win", h: "AI that answers, follows up and books.", a: "\u201CIs the flat still available?\u201D", b: "A reply in a minute, with two viewing times." },
  { w: "Keep", h: "Reminders, reorders and a reason to return.", a: "Last visit was in March.", b: "A reminder goes out with a slot held." },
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
            <li key={s.w} className="step" data-reveal="up">
              <p className="step-n">
                {s.w}
              </p>
              <h3 className="step-h">{s.h}</h3>
              <dl className="step-ex">
                <dt>It starts with</dt>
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
