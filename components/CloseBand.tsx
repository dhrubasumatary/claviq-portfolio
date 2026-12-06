import { Arrow } from "./Arrow";
import { SplitWords } from "./SplitWords";

export function CloseBand() {
  return (
    <section id="contact" className="close" data-section data-cover="lime" aria-labelledby="contact-title" data-reveal="clip">
      <div className="wrap">
        <p className="mono close-label">04 / Contact</p>
        <div className="close-grid">
          <h2 id="contact-title" className="h2 close-title">
            <SplitWords text={"No enquiry\nleft unanswered."} />
          </h2>
          <div className="close-side">
            <p className="close-line">
              Tell us how customers reach you today. We will walk you through the prototype closest to your business.
            </p>
            <a className="btn btn-ink" href="mailto:sales@claviq.ai">
              <span>Email sales@claviq.ai</span>
              <Arrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
