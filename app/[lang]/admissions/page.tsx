import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Arrive } from "@/components/arrive";
import { ArrowRightIcon, InfoIcon, MailIcon, PhoneIcon } from "@/components/icons";
import { button, LineBadge, PageHead } from "@/components/ui";
import { admissionsStepsConfirmed } from "@/lib/admissions";
import { campuses } from "@/lib/campuses";
import { pathways } from "@/lib/pathways";
import { getDictionary } from "../dictionaries";
import { hasLocale } from "../locales";

export async function generateMetadata({
  params,
}: Pick<PageProps<"/[lang]/admissions">, "params">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { admissionsPage } = await getDictionary(lang);
  return { title: admissionsPage.metaTitle, description: admissionsPage.intro };
}

/**
 * Admissions, step by step: four stops from the first call to the first day, and which building's
 * office to call for each stage. There is no form: the school takes applications through its offices.
 */
export default async function AdmissionsPage({ params }: PageProps<"/[lang]/admissions">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);
  const { admissionsPage: page, pathways: stages, contact } = dict;

  return (
    <main id="main">
      <PageHead title={page.title} intro={page.intro} />

      {/* Until the school office confirms the steps, the page says they are a draft. */}
      {!admissionsStepsConfirmed && (
        <p className="wrap mt-8 flex items-start gap-3 text-[0.9375rem] font-semibold">
          <InfoIcon className="mt-0.5 size-5 shrink-0" />
          {page.draft}
        </p>
      )}

      <div className="wrap grid gap-x-16 gap-y-16 py-14 lg:grid-cols-12 lg:py-20">
        {/* The four steps, down a navy line. */}
        <Arrive as="ol" className="arrive-steps arrive-steps-down relative lg:col-span-7">
          <span
            aria-hidden="true"
            className="arrive-line absolute top-[1.125rem] bottom-8 left-[1.125rem] w-[var(--spacing-line)] -translate-x-1/2 bg-navy"
          />
          {page.steps.map((step, index) => (
            <li
              key={step.title}
              className="relative flex gap-6 pb-12 last:pb-0"
              style={{ "--stop": index } as CSSProperties}
            >
              <span
                aria-hidden="true"
                className={`arrive-stop relative flex size-9 shrink-0 items-center justify-center rounded-full border-[3px] border-navy text-[0.9375rem] font-extrabold ${
                  index === 0 ? "bg-gold [--stop-from:var(--color-gold)] [--stop-to:var(--color-gold)]" : "bg-white"
                }`}
                data-numeric
              >
                {index + 1}
              </span>
              <div className="pt-0.5">
                <h2 className="text-station">
                  <span className="sr-only">
                    {page.step} {index + 1}:{" "}
                  </span>
                  {step.title}
                </h2>
                <p className="mt-3 max-w-xl text-[1.0625rem] leading-relaxed text-navy">{step.text}</p>
              </div>
            </li>
          ))}
        </Arrive>

        {/* Which office to call: each building has its own, for the stages taught there. */}
        <section aria-labelledby="who-heading" className="lg:col-span-5">
          <h2 id="who-heading" className="text-station">
            {page.whoTitle}
          </h2>
          <p className="mt-3 text-lead text-navy">{page.whoIntro}</p>
          <ul className="mt-8 divide-y-2 divide-navy border-y-2 border-navy">
            {campuses.map((campus) => {
              const text = contact.campuses[campus.id];
              const here = pathways.filter((pathway) => pathway.campus === campus.id);
              return (
                <li key={campus.id} className="py-6">
                  <h3 className="text-xl font-bold">{text.name}</h3>
                  <p className="mt-2 flex flex-wrap gap-2">
                    {here.map((pathway) => (
                      <LineBadge key={pathway.id}>{stages.items[pathway.id].badge}</LineBadge>
                    ))}
                  </p>
                  <p className="mt-3 text-[0.9375rem] text-navy">{text.address.replace("\n", ", ")}</p>
                  <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                    <a
                      href={`tel:+30${campus.phone}`}
                      className="inline-flex min-h-11 items-center gap-2 font-semibold hover:text-gold-ink"
                      data-numeric
                    >
                      <PhoneIcon className="size-5 shrink-0" />
                      {campus.phoneDisplay}
                    </a>
                    <a
                      href={`mailto:${campus.email}`}
                      className="inline-flex min-h-11 items-center gap-2 font-semibold hover:text-gold-ink"
                    >
                      <MailIcon className="size-5 shrink-0" />
                      {campus.email}
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
          <Link href={`/${lang}/contact`} className={`${button.primary} mt-8`}>
            {page.more}
            <ArrowRightIcon />
          </Link>
        </section>
      </div>
    </main>
  );
}
