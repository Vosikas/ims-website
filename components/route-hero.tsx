"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useId, useState, type CSSProperties, type ReactNode } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { ArrowRightIcon, ArrowUpRightIcon, PhoneIcon } from "@/components/icons";
import { button, LineBadge } from "@/components/ui";
import { lineAges } from "@/lib/pathways";

/** A stop as the hero draws it: its place on the line, its sign, and where it leads. */
export type RouteStop = {
  id: string;
  from: number;
  branch?: "ib" | "exams";
  title: string;
  meta: string;
  badge: string;
  campus: string;
  href: string;
  external: boolean;
  image: StaticImageData;
  alt: string;
  focusClassName: string;
};

type RouteHeroProps = {
  hero: Dictionary["hero"];
  dict: Dictionary["route"];
  stops: RouteStop[];
  overview: StaticImageData;
  admissions: { label: string; href: string };
  phone: { display: string; href: string };
};

const { first, last, fork } = lineAges;

/** The ticks: every year from 2 to the fork on the trunk, then each year after it on both ways. */
const yearTicks = [
  ...Array.from({ length: fork - first - 1 }, (_, index) => ({ age: first + 1 + index, way: "trunk" as const })),
  ...Array.from({ length: last - fork - 1 }, (_, index) => [
    { age: fork + 1 + index, way: "ib" as const },
    { age: fork + 1 + index, way: "exams" as const },
  ]).flat(),
];

/** Where an age sits along the line, from 0 to 100. */
const place = (age: number) => ((Math.min(Math.max(age, first), last) - first) / (last - first)) * 100;

/** The stops a child of this age is at: one on the trunk, or both ways after the fork. */
const stopsAt = (stops: RouteStop[], age: number) =>
  age >= fork
    ? stops.filter((stop) => stop.branch)
    : stops.filter((stop) => !stop.branch && stop.from <= age).slice(-1);

/**
 * The start of the home page: the school in two sentences, and its line from 8 months to 18 years.
 * A parent slides the marker to their child's age, or taps a stop; the photo and its sign show the
 * stage. At 16 the line forks, and both ways light up: the IB Diploma or the Panhellenic exams.
 *
 * The marker is a native range input, so it works with a keyboard and a screen reader as it is.
 * Everything drawn on the line sits inside the range's thumb inset, so a stop is where its age is.
 */
export function RouteHero({ hero, dict, stops, overview, admissions, phone }: RouteHeroProps) {
  const [age, setAge] = useState<number | null>(null);
  const questionId = useId();

  const [taglineFirst, taglineSecond] = hero.tagline.split("\n");
  const trunk = stops.filter((stop) => !stop.branch);
  const branches = stops.filter((stop) => stop.branch);
  const current = age === null ? [] : stopsAt(stops, age);
  const ageText = (value: number) => (value === 1 ? dict.yearOne : dict.years.replace("{n}", String(value)));
  const valueText = (value: number) =>
    `${ageText(value)}: ${stopsAt(stops, value)
      .map((stop) => stop.title)
      .join(` ${dict.or} `)}`;

  // From 16 the marker waits at the fork, and both ways light up.
  const markerAt = place(Math.min(age ?? first, fork));
  const lineStyle = { "--fork": `${place(fork)}%` } as CSSProperties;

  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden bg-navy text-white">
      {/* On a phone: the words, the line, then the photo and its sign. From 1024px the photo sits
          beside the words, and the line runs the full width under both. */}
      <div className="wrap grid gap-x-12 gap-y-8 pt-10 pb-12 lg:grid-cols-12 lg:pb-10">
        <h1 id="hero-heading" data-after-intro className="text-display font-extrabold lg:col-span-12">
          <span className="block">{taglineFirst}</span>
          {taglineSecond && <span className="block text-gold">{taglineSecond}</span>}
        </h1>

        <div data-after-intro className="lg:col-span-5 lg:row-start-2">
          <p className="max-w-[34rem] text-lead text-white">{hero.lead}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={admissions.href} className={button.accent}>
              {admissions.label}
              <ArrowRightIcon />
            </Link>
            <a href={phone.href} className={button.outlineDark}>
              <PhoneIcon />
              <span data-numeric>
                {dict.phone} {phone.display}
              </span>
            </a>
          </div>
        </div>

        {/* The photo answers the line: the whole school, a stage, or both ways at the fork. Its
            name plate sits on its bottom edge, at the corner, clear of the faces. */}
        <div className="relative order-last aspect-[4/3] overflow-hidden rounded-[var(--radius-sign)] bg-navy-deep sm:aspect-[16/9] lg:order-none lg:col-span-7 lg:col-start-6 lg:row-start-2 lg:aspect-[9/4]">
          <HeroPhoto stops={current} overview={overview} dict={dict} />
        </div>

        {/* The line. */}
        <div role="group" aria-labelledby={questionId} className="lg:col-span-12 lg:row-start-3">
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
            <p id={questionId} className="text-station font-bold">
              {dict.question}
            </p>
            <p className="text-[0.9375rem] text-white">{dict.hint}</p>
          </div>

          <div className="relative mt-4 h-28 md:mt-1 md:h-36">
            {/* From 768px the two ways' names sit past their ends, so the line leaves them room. */}
            <div
              className="absolute inset-y-0 right-0 left-0 [--exams-y:1.7rem] [--ib-y:-1.7rem] md:right-44 md:[--exams-y:2.125rem] md:[--ib-y:-2.125rem]"
              style={lineStyle}
            >
              <div className="pointer-events-none absolute inset-y-0 inset-x-[1.375rem]">
                {/* The trunk: a solid line, as a line in service is drawn. */}
                <div className="line-draw absolute top-1/2 left-0 h-[var(--spacing-line)] w-[var(--fork)] -translate-y-1/2 rounded-l-full bg-gold" />
                {/* One tick for every year, standing on the line like a ruler's, and on both ways to 18. */}
                {yearTicks.map(({ age: year, way }) => (
                  <span
                    key={`${way}-${year}`}
                    aria-hidden="true"
                    className={`line-draw absolute h-1.5 w-0.5 -translate-x-1/2 ${way === "exams" ? "bg-white" : "bg-gold"}`}
                    style={{
                      left: `${place(year)}%`,
                      top: `calc(50% + ${way === "trunk" ? "0px" : `var(--${way}-y)`} - var(--spacing-line) / 2 - 0.375rem)`,
                    }}
                  />
                ))}
                {/* The fork: one way up to the IB Diploma, one down to the Panhellenic exams. */}
                <svg
                  aria-hidden="true"
                  className="line-draw absolute top-1/2 left-[calc(var(--fork)-1px)] h-[3.4rem] w-[calc(100%-var(--fork)+1px)] -translate-y-1/2 overflow-visible md:h-[4.25rem]"
                  viewBox="0 0 100 80"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0 40 C 18 40, 22 0, 40 0 L 100 0"
                    fill="none"
                    className="stroke-gold"
                    strokeWidth="8"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d="M0 40 C 18 40, 22 80, 40 80 L 100 80"
                    fill="none"
                    className="stroke-white"
                    strokeWidth="8"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>

                {trunk.map((stop, index) => (
                  <StopMark
                    key={stop.id}
                    stop={stop}
                    lit={current.includes(stop)}
                    left={`${place(stop.from)}%`}
                    // Names take turns below and above the line, as on a transit map.
                    labelAt={index % 2 === 0 ? "below" : "above"}
                    onPick={() => setAge(stop.from)}
                  />
                ))}
                {branches.map((stop) => (
                  <StopMark
                    key={stop.id}
                    stop={stop}
                    lit={current.includes(stop)}
                    left="100%"
                    branch={stop.branch}
                    labelAt="after"
                    onPick={() => setAge(fork)}
                  />
                ))}

                {/* The marker: where the child is, with their age on it. */}
                <div
                  aria-hidden="true"
                  className="route-marker absolute top-1/2 z-10 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-navy bg-gold text-[0.9375rem] font-extrabold text-navy shadow-[0_0_0_3px_var(--color-gold)] transition-[left] duration-500 ease-[var(--ease-out-expo)] motion-reduce:transition-none"
                  style={{ left: `${markerAt}%` }}
                  data-numeric
                >
                  {age !== null && (age >= fork ? `${fork}+` : age)}
                </div>
              </div>

              <input
                type="range"
                min={first}
                max={last}
                step={1}
                value={age ?? first}
                onChange={(event) => setAge(Number(event.target.value))}
                onPointerDown={(event) => setAge(Number(event.currentTarget.value))}
                aria-label={dict.ageLabel}
                aria-valuetext={age === null ? dict.question : valueText(age)}
                className="route-range absolute inset-x-0 top-1/2 h-12 w-full -translate-y-1/2 cursor-pointer"
              />
            </div>
          </div>

          {/* The same stops as buttons, below 768px, for whoever would rather tap a name than slide. */}
          <ul className="mt-2 flex flex-wrap gap-2 md:hidden">
            {stops.map((stop) => (
              <li key={stop.id}>
                <button
                  type="button"
                  onClick={() => setAge(stop.branch ? fork : stop.from)}
                  aria-pressed={current.includes(stop)}
                  className={`h-11 rounded-[var(--radius-sign)] px-3.5 text-[0.9375rem] font-bold text-navy transition-colors ${
                    current.includes(stop) ? "bg-gold" : "bg-white hover:bg-gold"
                  }`}
                >
                  {stop.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/**
 * A stop on the hero's line, with its name from 768px. A click on the name picks the stop; the range
 * already gives a keyboard every stop, so the names stay out of the tab order.
 */
function StopMark({
  stop,
  lit,
  left,
  branch,
  labelAt,
  onPick,
}: {
  stop: RouteStop;
  lit: boolean;
  left: string;
  branch?: "ib" | "exams";
  labelAt: "above" | "below" | "after";
  onPick: () => void;
}) {
  // A way's stop sits at the end of its branch, above or below the trunk.
  const lift = branch === "ib" ? "top-[var(--ib-y)]" : branch === "exams" ? "top-[var(--exams-y)]" : "top-0";
  const labelPlace = {
    above: "bottom-[1.4rem] left-[-0.5rem]",
    below: "top-[1.4rem] left-[-0.5rem]",
    after: "top-0 left-[1.4rem] -translate-y-1/2",
  }[labelAt];

  return (
    <div className="absolute top-1/2" style={{ left }}>
      <div className={`absolute ${lift}`}>
        <span
          className={`absolute top-0 left-0 block size-[var(--spacing-stop)] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-navy transition-[background-color,scale] duration-300 ${
            lit ? "scale-125 bg-gold" : "bg-white"
          }`}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={onPick}
          className={`group pointer-events-auto absolute hidden w-max max-w-[10rem] cursor-pointer text-left md:block ${labelPlace}`}
        >
          <span
            className={`block text-[0.9375rem] leading-tight font-bold transition-colors ${
              lit ? "text-gold" : "text-white group-hover:text-gold"
            }`}
          >
            {stop.title}
          </span>
          <span className="mt-0.5 block text-[0.8125rem] leading-tight text-white" data-numeric>
            {stop.meta}
          </span>
        </button>
      </div>
    </div>
  );
}

/**
 * The photo and its name plate: the whole school, a stage's own photo, or, at the fork, both ways side
 * by side with the yellow line between them, each with its own plate.
 */
function HeroPhoto({
  stops,
  overview,
  dict,
}: {
  stops: RouteStop[];
  overview: StaticImageData;
  dict: Dictionary["route"];
}) {
  if (stops.length === 0) {
    return (
      <>
        <Image
          src={overview}
          alt={dict.overviewAlt}
          fill
          preload
          placeholder="blur"
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-cover object-[45%_45%]"
        />
        <Plate>
          <span className="block text-lg leading-tight font-extrabold sm:text-xl">{dict.overviewTitle}</span>
        </Plate>
      </>
    );
  }

  const [only] = stops;
  return (
    <div className="absolute inset-0 flex gap-1.5 bg-gold">
      {stops.map((stop) => (
        <div key={stop.id} className="relative flex-1 overflow-hidden">
          <Image
            src={stop.image}
            alt={stop.alt}
            fill
            placeholder="blur"
            sizes={stops.length > 1 ? "(min-width: 1024px) 28vw, 50vw" : "(min-width: 1024px) 55vw, 100vw"}
            className={`photo-in object-cover ${stop.focusClassName}`}
          />
          {stops.length > 1 && (
            <Plate>
              <span className="flex items-center gap-2.5">
                <LineBadge tone="dark">{stop.badge}</LineBadge>
                <StopLink stop={stop} />
              </span>
            </Plate>
          )}
        </div>
      ))}
      {stops.length === 1 && (
        <Plate>
          <span className="flex items-center gap-2.5">
            <span className="text-lg leading-tight font-extrabold sm:text-xl">{only.title}</span>
            <LineBadge tone="dark">{only.badge}</LineBadge>
          </span>
          <span className="mt-1.5 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-[0.9375rem]">
            <span data-numeric>
              {only.meta} · {only.campus}
            </span>
            <StopLink stop={only} label={only.external ? undefined : dict.see} />
          </span>
        </Plate>
      )}
    </div>
  );
}

/** A station's name plate on the photo's bottom edge, at the corner. */
function Plate({ children }: { children: ReactNode }) {
  return (
    <span className="absolute bottom-0 left-0 block max-w-[calc(100%-1.5rem)] rounded-tr-[var(--radius-sign)] bg-navy px-4 py-3 text-white sm:px-5">
      {children}
    </span>
  );
}

function StopLink({ stop, label }: { stop: RouteStop; label?: string }) {
  const className = "group inline-flex items-center gap-1.5 font-bold text-gold hover:text-white";
  const text = label ?? stop.title;
  if (stop.external) {
    return (
      <a href={stop.href} className={className}>
        {text}
        <ArrowUpRightIcon className="size-[1.125rem]" />
      </a>
    );
  }
  return (
    <Link href={stop.href} className={className}>
      {text}
      <ArrowRightIcon className="size-[1.125rem] transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
