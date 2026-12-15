import Link from "next/link";
import type { CSSProperties } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import type { Locale } from "@/app/[lang]/locales";
import { Arrive } from "@/components/arrive";
import { ArrowRightIcon, InfoIcon, PhoneIcon } from "@/components/icons";
import { button } from "@/components/ui";
import { admissionsStepsConfirmed } from "@/lib/admissions";
import { mainOffice } from "@/lib/campuses";

/**
 * The yellow band at the end of the home page: the next stop is meeting the school. The four steps
 * of admissions sit on a navy line, so a parent sees how far it is before they start.
 */
export function HomeAdmissions({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const { admissionsBand, admissionsPage, route } = dict;

  return (
    <section aria-labelledby="admissions-heading" className="bg-gold py-20 text-navy lg:py-24">
      <div className="wrap">
        <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 id="admissions-heading" className="text-title">
              {admissionsBand.title}
            </h2>
            <p className="mt-4 text-lead">{admissionsBand.text}</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <Link href={`/${lang}/admissions`} className={button.primary}>
              {admissionsBand.cta}
              <ArrowRightIcon />
            </Link>
            <a href={`tel:+30${mainOffice.phone}`} className={button.outlineGold}>
              <PhoneIcon />
              <span data-numeric>
                {route.phone} {mainOffice.phoneDisplay}
              </span>
            </a>
          </div>
        </div>

        {/* The four steps, as numbered stops on a navy line: across from 1024px, down on phones. */}
        <Arrive as="ol" className="arrive-steps relative mt-14 grid gap-y-8 lg:grid-cols-4 lg:gap-x-10">
          <span
            aria-hidden="true"
            className="arrive-line absolute top-[1.125rem] right-0 left-0 hidden h-[var(--spacing-line)] -translate-y-1/2 bg-navy lg:block"
          />
          <span
            aria-hidden="true"
            className="arrive-line absolute top-[1.125rem] bottom-4 left-[1.125rem] w-[var(--spacing-line)] -translate-x-1/2 bg-navy lg:hidden"
          />
          {admissionsPage.steps.map((step, index) => (
            <li
              key={step.title}
              className="relative flex items-start gap-5 lg:block"
              style={{ "--stop": index } as CSSProperties}
            >
              <span
                aria-hidden="true"
                className="arrive-stop relative flex size-9 shrink-0 items-center justify-center rounded-full border-[3px] border-navy bg-white text-[0.9375rem] font-extrabold [--stop-from:var(--color-gold)]"
                data-numeric
              >
                {index + 1}
              </span>
              <h3 className="pt-1 text-xl font-bold lg:mt-5 lg:pt-0">{step.title}</h3>
            </li>
          ))}
        </Arrive>

        {/* Until the school office confirms the steps, the band says they are a draft. */}
        {!admissionsStepsConfirmed && (
          <p className="mt-10 flex items-start gap-3 text-[0.9375rem] font-semibold">
            <InfoIcon className="mt-0.5 size-5 shrink-0" />
            {admissionsPage.draft}
          </p>
        )}
      </div>
    </section>
  );
}
