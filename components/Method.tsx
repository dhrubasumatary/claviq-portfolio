import { SplitWords } from "./SplitWords";

const STEPS = [
  { n: "/01 Find", h: "Be the answer.", t: "Show up when the right buyer asks.", a: "Dentist open Saturday?", b: "Your clinic is the answer" },
  { n: "/02 Win", h: "Reply and follow up.", t: "Every enquiry gets a reply and a next step.", a: "Is the flat still available?", b: "Reply sent, viewing offered" },
  { n: "/03 Keep", h: "Bring them back.", t: "Give past customers a reason to return.", a: "Last visit in March", b: "Reminder sent, slot held" },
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
              <dl className="step-ex mono">
                <dt>Sample in</dt>
                <dd>{s.a}</dd>
                <dt>Sample out</dt>
                <dd className="step-out">{s.b}</dd>
              </dl>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
