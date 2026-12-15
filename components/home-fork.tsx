import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import type { Locale } from "@/app/[lang]/locales";
import { Arrive } from "@/components/arrive";
import { ArrowRightIcon, ArrowUpRightIcon, InfoIcon } from "@/components/icons";
import { LineBadge, Stop } from "@/components/ui";
import { pathwayLink, pathways } from "@/lib/pathways";

/** A vertical piece of the line, centred on the stops at the left of the column. */
const lineClassName = "line-draw-down absolute w-[var(--spacing-line)] -translate-x-1/2";
const yellowLane = "left-[calc(var(--spacing-stop)/2)]";

/** Below 1024px the white way runs in its own lane, 1.5rem right of the yellow one. */
const whiteLane = "left-[calc(var(--spacing-stop)/2+1.5rem)]";
const whiteLaneBelowLg = "max-lg:left-[calc(var(--spacing-stop)/2+1.5rem)]";

/** The end of a way: a short bar across the line, as a transit map marks a terminus. */
function Terminus({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`terminus-reach absolute bottom-0 left-[calc(var(--spacing-stop)/2)] h-[var(--spacing-line)] w-[calc(var(--spacing-stop)+0.5rem)] -translate-x-1/2 ${className}`}
    />
  );
}

/**
 * Where the line forks, after the first year of Lyceum: the yellow way to the IB Diploma, the white
 * way to the Greek Lyceum and the Panhellenic exams. The yellow line arrives from the strip map above
 * (HomeLine) and runs straight on into the IB. The white one leaves it at the fork: below 1024px it
 * runs down its own lane beside the yellow, past the IB, to the Lyceum; from 1024px it curves off to
 * its own column. Each way ends in a terminus bar. The line keeps drawing with the scroll from the
 * strip map on, and at the fork it draws both ways at once.
 */
export function HomeFork({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const ways = pathways.filter((pathway) => pathway.branch);

  return (
    <section aria-labelledby="fork-heading" className="bg-navy pb-20 text-white lg:pb-28">
      <div className="wrap">
        <div className="relative pt-4 pb-10 pl-12 sm:pl-16">
          <span aria-hidden="true" className={`${lineClassName} ${yellowLane} inset-y-0 bg-gold`} />
          <h2 id="fork-heading" className="text-title">
            {dict.fork.title}
          </h2>
          <p className="mt-4 max-w-2xl text-lead text-white">{dict.fork.intro}</p>
        </div>

        {/* The fork itself. Its pieces reach 1px into the ones above and below, so no seam shows. */}
        <div aria-hidden="true" className="relative h-14 lg:h-24">
          <span className={`${lineClassName} ${yellowLane} -inset-y-px bg-gold`} />
          <svg
            className="line-draw-down absolute -top-px left-[calc(var(--spacing-stop)/2)] h-[calc(100%+2px)] w-6 overflow-visible lg:hidden"
            viewBox="0 0 100 96"
            preserveAspectRatio="none"
          >
            <path
              d="M0 0 C 0 56, 100 40, 100 96"
              fill="none"
              className="stroke-white"
              strokeWidth="8"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <svg
            className="line-draw-down absolute -top-px left-[calc(var(--spacing-stop)/2)] hidden h-[calc(100%+2px)] w-[calc(50%+1.5rem)] overflow-visible lg:block"
            viewBox="0 0 100 96"
            preserveAspectRatio="none"
          >
            <path
              d="M0 0 C 0 64, 100 32, 100 96"
              fill="none"
              className="stroke-white"
              strokeWidth="8"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>

        <ul className="grid gap-x-12 lg:grid-cols-2">
          {ways.map((pathway) => {
            const text = dict.pathways.items[pathway.id];
            const link = pathwayLink(pathway, lang);
            const ib = pathway.branch === "ib";
            return (
              <li key={pathway.id} className={`relative pl-16 ${ib ? "pb-14 lg:pb-0" : ""}`}>
                {/* Each way's own line, down its column to its terminus. */}
                <span
                  aria-hidden="true"
                  className={`${lineClassName} ${yellowLane} inset-y-0 ${ib ? "bg-gold" : `bg-white ${whiteLaneBelowLg}`}`}
                />
                {/* Below 1024px the white way passes the IB in its lane, on its way to the Lyceum. */}
                {ib && <span aria-hidden="true" className={`${lineClassName} ${whiteLane} inset-y-0 bg-white lg:hidden`} />}
                <Terminus className={ib ? "bg-gold" : `bg-white ${whiteLaneBelowLg}`} />
                <Stop
                  lit={ib}
                  className={`stop-reach absolute top-[0.45rem] left-0 sm:top-[0.6rem] ${ib ? "[--stop-to:var(--color-gold)]" : "max-lg:left-6"}`}
                />
                <h3 className="text-station">{text.title}</h3>
                <p
                  className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.9375rem] text-white"
                  data-numeric
                >
                  <LineBadge tone="dark">{text.badge}</LineBadge>
                  {text.meta.split(" · ")[0]}
                </p>
                <p className="mt-5 max-w-xl text-[1.0625rem] leading-relaxed text-white">
                  {ib ? dict.fork.ib : dict.fork.exams}
                </p>
                <Arrive className="arrive-window relative mt-8 aspect-[3/2] overflow-hidden rounded-[var(--radius-sign)] bg-navy-deep">
                  <Image
                    src={pathway.image}
                    alt={text.alt}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 1280px) 520px, (min-width: 1024px) 42vw, 90vw"
                    className={`object-cover ${pathway.focusClassName}`}
                  />
                </Arrive>
                {link.external ? (
                  <a href={link.href} className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold hover:text-gold">
                    {dict.line.eclass}
                    <ArrowUpRightIcon className="size-5" />
                  </a>
                ) : (
                  <Link
                    href={link.href}
                    className="group mt-6 inline-flex min-h-11 items-center gap-2 font-semibold hover:text-gold"
                  >
                    {dict.route.see}
                    <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                )}
              </li>
            );
          })}
        </ul>

        <p className="mt-6 flex items-start gap-3 text-[1.0625rem] lg:mt-16">
          <InfoIcon className="mt-0.5 size-6 shrink-0 text-gold" />
          {dict.fork.courses}
        </p>
      </div>
    </section>
  );
}
