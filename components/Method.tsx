import { SplitWords } from "./SplitWords";

const STEPS = [
  { w: "Find", h: "Be the answer when they search.", a: 'Someone asks Google or ChatGPT for "dentist open Saturday"', b: "Your clinic comes up, with Saturday hours." },
  { w: "Win", h: "Answer in seconds. Book the visit.", a: "\u201CIs the flat still available?\u201D", b: "A reply in seconds, with two viewing times offered." },
  { w: "Keep", h: "Bring them back before they drift.", a: "Last cleaning: March.", b: "A reminder goes out with a slot already held." },
];

export function Method() {
  return (
    <section id="method" className="method" data-section data-cover="ink" aria-labelledby="method-title">
      <div className="wrap">
        <header className="grid12 section-head">
          <h2 id="method-title" className="h2" data-reveal="words">
            <SplitWords text="From first search to second order." />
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
                <dt>The moment</dt>
                <dd>{s.a}</dd>
                <dt>What Claviq does</dt>
                <dd className="step-out">{s.b}</dd>
              </dl>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
