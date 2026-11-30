import { Container, DemoBadge, SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/motion/Reveal";
import { ModuleTour } from "@/components/applify/ModuleTour";

/**
 * Technology in action: the six-module Applify EMR product demonstration.
 * Desktop shows the full application (with a full-screen view); phones get
 * a compact preview that opens the interactive demo.
 */
export function TechInAction() {
  return (
    <section id="technology" aria-labelledby="technology-title" className="relative overflow-hidden bg-navy-950 py-24 text-white sm:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="bg-grid-dark absolute inset-0 [mask-image:radial-gradient(ellipse_60%_50%_at_70%_40%,black,transparent_80%)]" />
        <div className="absolute right-[-10%] top-[10%] h-[560px] w-[760px] rounded-full bg-[radial-gradient(closest-side,rgb(123_150_214/0.14),transparent)] motion-safe:animate-drift" />
      </div>

      <Container className="relative">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Reveal>
            <SectionHeading
              tone="dark"
              eyebrow="Technology in action"
              title={<span id="technology-title">See how connected systems simplify healthcare work.</span>}
              lead="Explore the Applify EMR product demonstration: six modules, from triage to NHIS claims, using fictional patients and data."
            />
          </Reveal>
          <Reveal delay={0.1}>
            <DemoBadge tone="dark">Product demonstration · fictional data</DemoBadge>
          </Reveal>
        </div>

        <Reveal className="mt-12">
          <ModuleTour tone="dark" idPrefix="tech" />
        </Reveal>
      </Container>
    </section>
  );
}
