import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import type { Locale } from "@/app/[lang]/locales";
import { Arrive } from "@/components/arrive";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { LineBadge, Stop } from "@/components/ui";
import { pathwayLink, pathways, type Pathway } from "@/lib/pathways";

type HomeLineProps = {
  lang: Locale;
  dict: Dictionary;
};

const legendCodes = ["PYP", "MYP", "DP"] as const;

/**
 * The line as a strip map, top to bottom: the four stops every child passes through, each with its
 * own photo, its ages, its building and its IB programme. The line runs on past the last of them
 * into the fork below (HomeFork), where it splits in two.
 */
export function HomeLine({ lang, dict }: HomeLineProps) {
  const trunk = pathways.filter((pathway) => !pathway.branch);

  return (
    <section id="line" aria-labelledby="line-heading" className="bg-white pt-20 lg:pt-28">
      <div className="wrap">
        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="line-heading" className="text-title">
              {dict.line.title}
            </h2>
            <p className="mt-4 max-w-xl text-lead text-navy">{dict.line.intro}</p>
          </div>
          {/* The key to the badges, as a transit map has one. */}
          <div className="self-end lg:col-span-5">
            <p className="text-[0.9375rem] font-bold">{dict.line.legendTitle}</p>
            <dl className="mt-3 grid gap-2.5">
              {legendCodes.map((code) => (
                <div key={code} className="flex items-center gap-3">
                  <dt>
                    <LineBadge>{code}</LineBadge>
                  </dt>
                  <dd className="text-[0.9375rem] text-navy">{dict.line.legend[code]}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <ol className="track relative mt-16 lg:mt-20">
          {/* The line itself, drawn down the page as it scrolls into view. It runs on into the fork. */}
          <span
            aria-hidden="true"
            className="line-draw-down absolute top-[calc(var(--spacing-stop)/2)] bottom-0 left-[calc(var(--spacing-stop)/2)] w-[var(--spacing-line)] -translate-x-1/2 bg-gold"
          />
          {/* The child's marker, from the hero, riding the line as the page scrolls. */}
          <span
            aria-hidden="true"
            className="line-rider pointer-events-none absolute top-[calc(var(--spacing-stop)/2)] bottom-0 left-[calc(var(--spacing-stop)/2)] z-10"
          >
            <span className="absolute top-0 left-0 size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-navy bg-gold shadow-[0_0_0_3px_var(--color-gold)]" />
          </span>
          {trunk.map((pathway) => (
            <LineStop key={pathway.id} pathway={pathway} lang={lang} dict={dict} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function LineStop({ pathway, lang, dict }: { pathway: Pathway; lang: Locale; dict: Dictionary }) {
  const text = dict.pathways.items[pathway.id];
  const campus = dict.contact.campuses[pathway.campus];
  const link = pathwayLink(pathway, lang);

  return (
    <li className="relative grid gap-x-12 gap-y-6 pb-20 pl-12 sm:pl-16 lg:grid-cols-12 lg:pb-28">
      <Stop className="stop-reach absolute top-[0.45rem] [--stop-to:var(--color-gold)] left-0 sm:top-[0.6rem]" />
      <div className="lg:col-span-5">
        <h3 className="text-station">{text.title}</h3>
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.9375rem] text-navy" data-numeric>
          <LineBadge>{text.badge}</LineBadge>
          {text.meta.split(" · ")[0]}
        </p>
        <p className="mt-5 text-xl leading-snug whitespace-pre-line">{text.description}</p>
        <p className="mt-5 text-[0.9375rem] text-navy">
          {dict.line.building}: <span className="font-semibold text-navy">{campus.name}</span>,{" "}
          {campus.address.replace("\n", ", ")}
        </p>
        <StopLink href={link.href} external={link.external} label={dict.route.see} eclass={dict.line.eclass} />
      </div>
      <Arrive className="arrive-window relative aspect-[3/2] overflow-hidden rounded-[var(--radius-sign)] bg-navy lg:col-span-7">
        <Image
          src={pathway.image}
          alt={text.alt}
          fill
          placeholder="blur"
          sizes="(min-width: 1280px) 680px, (min-width: 1024px) 55vw, 90vw"
          className={`object-cover ${pathway.focusClassName}`}
        />
      </Arrive>
    </li>
  );
}

function StopLink({
  href,
  external,
  label,
  eclass,
}: {
  href: string;
  external: boolean;
  label: string;
  eclass: string;
}) {
  const className = "group mt-6 inline-flex min-h-11 items-center gap-2 font-semibold hover:text-gold-ink";
  if (external) {
    return (
      <a href={href} className={className}>
        {eclass}
        <ArrowUpRightIcon className="size-5" />
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {label}
      <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
