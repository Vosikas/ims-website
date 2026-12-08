import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import type { Locale } from "@/app/[lang]/locales";
import { ArrowRightIcon, ArrowUpRightIcon, ChevronRightIcon } from "@/components/icons";
import { SectionHead } from "@/components/ui";
import { pathwayLink, pathways, type Pathway } from "@/lib/pathways";

type PathwaysDict = Dictionary["pathways"];

type CardLinkProps = {
  href: string;
  external: boolean;
  className: string;
  children: ReactNode;
};

// The eClass is another app, which needs a full page load.
function CardLink({ href, external, className, children }: CardLinkProps) {
  if (external) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function PathwayCard({
  pathway,
  text,
  lang,
  eclassLabel,
}: {
  pathway: Pathway;
  text: PathwaysDict["items"][Pathway["id"]];
  lang: Locale;
  eclassLabel: string;
}) {
  const { number, image, focusClassName, panelClassName } = pathway;
  const { href, external } = pathwayLink(pathway, lang);

  // A row with a thumbnail on phones; from 1024px a card with the photo on top and its stage's tint.
  return (
    <li>
      <CardLink
        href={href}
        external={external}
        className="group flex h-full items-center gap-4 p-3 transition-[box-shadow,transform] duration-200 lg:flex-col lg:items-stretch lg:gap-0 lg:overflow-hidden lg:rounded-[var(--radius-card)] lg:p-0 lg:hover:-translate-y-0.5 lg:hover:shadow-lift"
      >
        <div className="relative size-14 shrink-0 overflow-hidden rounded-lg lg:aspect-[4/3] lg:size-auto lg:rounded-none">
          <Image
            src={image}
            alt=""
            fill
            placeholder="blur"
            sizes="(min-width: 1024px) 15vw, 56px"
            className={`object-cover transition-transform duration-500 lg:group-hover:scale-105 ${focusClassName}`}
          />
        </div>
        <div className={`flex min-w-0 flex-1 items-center gap-3 lg:flex-col lg:items-stretch lg:gap-0 lg:px-4 lg:pt-3 lg:pb-4 ${panelClassName}`}>
          <div className="min-w-0 flex-1">
            <p className="text-[1.0625rem] font-semibold lg:text-base">
              <span className="text-ink-2 lg:block lg:text-sm lg:font-normal lg:text-navy/70">
                {number}
                <span className="lg:hidden"> · </span>
              </span>
              <span className="lg:mt-1 lg:block">{text.title}</span>
            </p>
            <p className="mt-0.5 text-sm text-ink-2 lg:text-navy/75">{text.meta}</p>
          </div>
          {external ? (
            <span className="flex shrink-0 items-center gap-1 text-sm font-semibold lg:mt-3">
              <span className="lg:hidden">eClass</span>
              <span className="hidden lg:inline">{eclassLabel}</span>
              <ArrowUpRightIcon className="size-4" />
            </span>
          ) : (
            <>
              <ChevronRightIcon className="size-5 shrink-0 text-ink-2 lg:hidden" />
              <ArrowRightIcon className="mt-3 hidden size-[1.125rem] self-end transition-transform group-hover:translate-x-0.5 lg:block" />
            </>
          )}
        </div>
      </CardLink>
    </li>
  );
}

export function Pathways({ dict, lang, eclassLabel }: { dict: PathwaysDict; lang: Locale; eclassLabel: string }) {
  return (
    <section id="pathways" aria-labelledby="pathways-heading" data-after-intro className="bg-white py-16 lg:py-24">
      <div className="wrap">
        <SectionHead id="pathways-heading" eyebrow={dict.eyebrow} title={dict.title} intro={dict.intro} />

        <ul className="mt-10 divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-white lg:grid lg:grid-cols-6 lg:gap-4 lg:divide-y-0 lg:overflow-visible lg:rounded-none lg:border-0">
          {pathways.map((pathway) => (
            <PathwayCard
              key={pathway.id}
              pathway={pathway}
              text={dict.items[pathway.id]}
              lang={lang}
              eclassLabel={eclassLabel}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
