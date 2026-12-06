import { Hero } from "@/components/Hero";
import { Showcase } from "@/components/Showcase";
import { Method } from "@/components/Method";
import { CloseBand } from "@/components/CloseBand";

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <Showcase />
      <Method />
      <CloseBand />
    </main>
  );
}
