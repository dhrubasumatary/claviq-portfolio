import { Logo } from "./Logo";
import { MobileMenu } from "./motion/MobileMenu";
import { HeaderIndex } from "./motion/HeaderIndex";
import { ScrollProgress } from "./motion/ScrollProgress";
import { TransitionLink } from "./motion/TransitionLink";

export function Header() {
  return (
    <header className="site-header" data-header data-scrolled="false">
      <div className="header-inner">
        <TransitionLink href="/#intro" className="logo-link" aria-label="Claviq, back to the top" short>
          <Logo />
        </TransitionLink>
        <HeaderIndex />
        <a className="text-link header-mail" href="mailto:sales@claviq.ai">
          sales@claviq.ai
        </a>
        <MobileMenu />
      </div>
      <ScrollProgress />
    </header>
  );
}
