import Image from "next/image";
import { TransitionLink } from "./motion/TransitionLink";
import { Arrow } from "./Arrow";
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
                  <TransitionLink className="text-link" href={`/#card-${p.id}`} short>
                    {p.industry}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="footer-col">
            <p className="mono footer-h">Offices</p>
            <ul>
              <li>Guwahati, Assam</li>
              <li>Orlando, Florida</li>
            </ul>
          </div>
          <div className="footer-col footer-cta">
            <p className="mono footer-h">A better conversation</p>
            <a className="footer-cta-link" href="mailto:sales@claviq.ai">
              <span className="footer-cta-line">Ask for a walkthrough</span>
              <span className="footer-cta-mail">
                sales@claviq.ai <Arrow />
              </span>
            </a>
          </div>
          <TransitionLink className="mono footer-top" href="/#intro" short>
            Back to top <Arrow dir="up" size={12} className="footer-top-arrow" />
          </TransitionLink>
        </div>
        <div className="footer-stage">
        <Image className="footer-key" src="/key.png" alt="" width={1240} height={1240} sizes="(max-width: 899px) 240px, 400px" aria-hidden="true" />
        <p className="footer-word" data-reveal="mask">
          <span className="sr-only">claviq</span>
          <span className="footer-mask" aria-hidden="true">
            <span className="footer-word-in">
              claviq<span className="footer-dot">.</span>
            </span>
          </span>
        </p>
        </div>
        <div className="footer-meta">
          <p className="mono">© 2026 Claviq Private Limited</p>
          <p className="mono">Prepared for client review</p>
        </div>
      </div>
    </footer>
  );
}
