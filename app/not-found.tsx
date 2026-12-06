import { TransitionLink } from "@/components/motion/TransitionLink";

export default function NotFound() {
  return (
    <main id="main" className="notfound" data-cover="ink">
      <div className="wrap">
        <p className="mono">404</p>
        <h1 className="h2">That page does not exist.</h1>
        <p className="lead">The link may be old or mistyped.</p>
        <TransitionLink href="/#prototypes" className="btn btn-primary">
          <span>Back to the prototypes</span>
        </TransitionLink>
      </div>
    </main>
  );
}
