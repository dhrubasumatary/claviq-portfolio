import { Logo } from "./Logo";
import { prototypes } from "@/lib/prototypes";

export function Footer() {
  return (
    <footer className="site-footer" data-cover="ink">
      <div className="wrap">
        <div className="footer-dir">
          <div className="footer-brand">
            <Logo />
            <p className="footer-line">AI for revenue growth.</p>
            <p className="mono">Find. Win. Keep.</p>
          </div>
          <nav className="footer-col" aria-label="Prototypes">
            <p className="mono footer-h">Prototypes</p>
            <ul>
              {prototypes.map((p) => (
                <li key={p.id}>
                  <a className="text-link" href={`#card-${p.id}`}>
                    {p.industry}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="footer-col">
            <p className="mono footer-h">A better conversation</p>
            <ul>
              <li>
                <a className="text-link" href="mailto:sales@claviq.ai">
                  Email sales@claviq.ai
                </a>
              </li>
              <li>Guwahati, Assam</li>
              <li>Orlando, Florida</li>
            </ul>
          </div>
          <a className="mono footer-top" href="#intro">
            Back to top <span className="footer-top-arrow" aria-hidden="true">↑</span>
          </a>
        </div>
        <p className="footer-word" data-reveal="mask">
          <span className="sr-only">claviq</span>
          <span className="footer-mask" aria-hidden="true">
            <span className="footer-word-in">
              claviq<span className="footer-dot">.</span>
            </span>
          </span>
        </p>
        <div className="footer-meta">
          <p className="mono">© 2026 Claviq Private Limited</p>
          <p className="mono">Prepared for client review</p>
          <p className="mono">AI for revenue growth</p>
        </div>
      </div>
    </footer>
  );
}
