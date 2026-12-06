import { Arrow } from "./Arrow";
import { SplitWords } from "./SplitWords";

export function CloseBand() {
  return (
    <section id="contact" className="close" data-section data-cover="lime" aria-labelledby="contact-title" data-reveal="clip">
      <div className="wrap">
        <div className="close-grid">
          <h2 id="contact-title" className="h2 close-title">
            <SplitWords text="Talk to us." />
          </h2>
          <div className="close-side">
            <p className="close-line">
              Tell us where your customers get in touch. We will show you the closest prototype.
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
