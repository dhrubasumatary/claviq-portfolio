import { Arrow } from "./Arrow";
import { SplitWords } from "./SplitWords";

export function CloseBand() {
  return (
    <section id="contact" className="close" data-section data-cover="lime" aria-labelledby="contact-title" data-reveal="clip">
      <div className="wrap">
        <div className="close-grid">
          <h2 id="contact-title" className="h2 close-title">
            <SplitWords text="Talk about your business." />
          </h2>
          <div className="close-side">
            <p className="close-line">
              Tell us where customers reach you. We&rsquo;ll show you the prototype closest to it.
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
