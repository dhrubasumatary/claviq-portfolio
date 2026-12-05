import { TransitionLink } from "@/components/motion/TransitionLink";

export default function NotFound() {
  return (
    <main id="main" className="notfound" data-cover="ink">
      <div className="wrap">
        <p className="mono">404</p>
        <h1 className="h2">Page not found.</h1>
        <p className="lead">This link does not lead anywhere on this site.</p>
        <TransitionLink href="/#prototypes" className="btn btn-primary">
          <span>Back to the prototypes</span>
        </TransitionLink>
      </div>
    </main>
  );
}
