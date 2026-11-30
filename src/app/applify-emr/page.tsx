import type { Metadata } from "next";
import { product } from "@/content/site";
import { capabilityIcons } from "@/components/brand/solutionIcons";
import { ButtonLink, Container, DemoBadge, SectionHeading } from "@/components/ui/primitives";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { ModuleTour } from "@/components/applify/ModuleTour";
import { InformationFlow } from "@/components/applify/InformationFlow";
import { Photo, photos } from "@/components/ui/Photo";
import { WhoWeServe } from "@/components/sections/WhoWeServe";
import { CtaBand } from "@/components/sections/CtaBand";

export const metadata: Metadata = {
  title: "Applify EMR",
  description:
    "Applify EMR is an Electronic Medical Records system developed and owned by Prime-Techmate, helping healthcare facilities in Ghana manage patient information and improve clinical workflows.",
  alternates: { canonical: "/applify-emr/" },
};

const DEMO_HREF = "/contact/?interest=applify-demo";

export default function ApplifyPage() {
  return (
    <>
      <PageHero
        eyebrow="Our product"
        title={
          <>
            Applify <span className="text-signal-500">EMR.</span>
          </>
        }
        lead={product.summary}
      >
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={DEMO_HREF} arrow>
            Request a product demonstration
          </ButtonLink>
          <ButtonLink href="#demo" variant="secondary">
            Explore the demo
          </ButtonLink>
        </div>
      </PageHero>

      <section id="demo" aria-labelledby="demo-title" className="scroll-mt-24 pb-24 sm:pb-32">
        <Container>
          <Reveal>
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <SectionHeading
                eyebrow="Product demonstration"
                title={<span id="demo-title">Six modules, one patient record.</span>}
                lead="Move between clinical and finance modules, select sample patients and try the main actions. Everything uses fictional data and stays in your browser."
              />
              <DemoBadge>Product demonstration · fictional data</DemoBadge>
            </div>
          </Reveal>
          <Reveal delay={0.06} className="mt-10">
            <ModuleTour idPrefix="applify-page" />
          </Reveal>
        </Container>
      </section>

      <section aria-labelledby="flow-title" className="bg-mist py-24 sm:py-32">
        <Container>
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="Information flow"
              title={<span id="flow-title">Each visit takes its own path.</span>}
              lead="Information recorded in one module is available where it is needed next, without paper folders moving between departments."
            />
          </Reveal>
          <Reveal delay={0.06} className="mt-12">
            <InformationFlow />
          </Reveal>
        </Container>
      </section>

      <section aria-labelledby="digital-title" className="py-24 sm:py-32">
        <Container>
          <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <SectionHeading
                eyebrow="Fully digital records"
                title={<span id="digital-title">Less paperwork. Faster access to what matters.</span>}
              />
              <p className="mt-6 text-lg leading-relaxed text-body">{product.detail}</p>
              <p className="mt-4 text-lg leading-relaxed text-body">
                From registration to billing, every step of the patient&apos;s visit is recorded in one connected system.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <Photo photo={photos.cliniciansDashboard} imgClassName="aspect-[3/2]" />
            </Reveal>
          </div>
        </Container>
      </section>

      <section id="capabilities" aria-labelledby="capabilities-title" className="bg-mist py-24 sm:py-32">
        <Container>
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="Key capabilities"
              title={<span id="capabilities-title">Everything a facility needs in one system.</span>}
            />
          </Reveal>
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {product.capabilities.map((c, i) => {
              const Icon = capabilityIcons[c.icon];
              return (
                <li key={c.title} className={i === product.capabilities.length - 1 ? "sm:col-span-2 lg:col-span-1" : undefined}>
                  <Reveal delay={(i % 4) * 0.06} className="h-full">
                    <article className="group flex h-full flex-col rounded-3xl border border-line bg-white p-5 transition-[transform,box-shadow,border-color] duration-500 ease-premium hover:-translate-y-1 hover:border-charcoal-900/15 hover:shadow-lift sm:p-7">
                      <span className="grid size-11 place-items-center rounded-xl bg-cloud text-charcoal-900 transition-colors duration-500 group-hover:bg-accent-600 group-hover:text-white">
                        <Icon aria-hidden className="size-5" strokeWidth={1.8} />
                      </span>
                      <h3 className="mt-6 text-lg font-bold tracking-[-0.02em] text-ink">{c.title}</h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-body">{c.text}</p>
                    </article>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <WhoWeServe title="Built for every level of care." lead={product.scalability} />

      <div className="pt-24 sm:pt-32">
        <CtaBand
          title="Interested in Applify EMR?"
          lead="Tell us about your facility and we will walk you through the product demonstration and how Applify EMR could support your team."
          cta={{ label: "Request a product demonstration", href: DEMO_HREF }}
        />
      </div>
    </>
  );
}
