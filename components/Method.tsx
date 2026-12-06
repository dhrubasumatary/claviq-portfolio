import { Arrow } from "./Arrow";
import { SplitWords } from "./SplitWords";
import { TransitionLink } from "./motion/TransitionLink";

const STEPS = [
  { n: "/01 Find", h: "Be the answer.", t: "When the right buyer searches or asks, your business shows up with a clear reply." },
  { n: "/02 Win", h: "Answer and follow up.", t: "Every enquiry gets a reply, a follow-up and a booked next step." },
  { n: "/03 Keep", h: "Bring them back.", t: "Give the customer you won a useful reason to return, at the right time." },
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
        <div className="method-actions" data-reveal="up">
          <TransitionLink className="method-link" href="/#prototypes" short>
            <span>See the four prototypes</span>
            <Arrow />
          </TransitionLink>
          <a className="method-link" href="mailto:sales@claviq.ai">
            <span>Talk about your business</span>
            <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}
