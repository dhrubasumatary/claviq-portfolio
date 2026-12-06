import { SplitWords } from "./SplitWords";

export function CloseBand() {
  return (
    <section id="contact" className="close" data-section data-cover="lime" aria-labelledby="contact-title" data-reveal="clip">
      <div className="wrap close-wrap">
        <p className="mono close-label">04 / Contact</p>
        <h2 id="contact-title" className="h2 close-title">
          <SplitWords text={"Talk about\nyour business."} />
        </h2>
        <p className="close-line">Demo links follow. Write to us for a walkthrough.</p>
        <a className="btn btn-ink" href="mailto:sales@claviq.ai">
          <span>Email sales@claviq.ai</span>
          <span className="arrow" aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
