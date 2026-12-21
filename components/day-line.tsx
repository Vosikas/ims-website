"use client";

import { useEffect, useState } from "react";

type DayLineProps = {
  label: string;
  /** The parts of the day, in order: the id of each one's section, and its name. */
  moments: { id: string; name: string }[];
};

/**
 * The school day as a line that stays under the header while the page scrolls: it shows which part of
 * the day is on screen, and each stop leads to its part. Below 360px only the current name fits.
 */
export function DayLine({ label, moments }: DayLineProps) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const sections = moments.flatMap(({ id }) => document.getElementById(id) ?? []);
    // The part being read is the last one to have passed a line 45% of the way down the screen. The
    // area watched has no top, so a section counts as passed for good, even after a jump over it.
    const passed = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => (isIntersecting ? passed.add(target) : passed.delete(target)));
        setCurrent(Math.max(0, passed.size - 1));
      },
      { rootMargin: "1000000px 0px -55% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [moments]);

  const track =
    "absolute top-[calc(var(--spacing-stop)/2)] right-[10%] left-[10%] h-[var(--spacing-line)] -translate-y-1/2";

  return (
    <nav aria-label={label} className="sticky top-16 z-30 border-b-2 border-navy bg-white lg:top-[4.75rem]">
      <div className="wrap py-3">
        <ol className="relative -mx-5 grid grid-cols-5 sm:mx-0">
          <span aria-hidden="true" className={`${track} bg-navy/15`} />
          <span
            aria-hidden="true"
            className={`${track} origin-left bg-gold transition-transform duration-300 ease-out motion-reduce:transition-none`}
            style={{ transform: `scaleX(${current / (moments.length - 1)})` }}
          />
          {moments.map(({ id, name }, index) => (
            <li key={id} className="relative">
              <a
                href={`#${id}`}
                aria-current={index === current ? "location" : undefined}
                className="group flex flex-col items-center gap-1.5"
              >
                <span
                  aria-hidden="true"
                  className={`size-[var(--spacing-stop)] rounded-full border-[3px] border-navy transition-[background-color,scale] duration-300 group-hover:bg-gold ${
                    index <= current ? "bg-gold" : "bg-white"
                  } ${index === current ? "scale-125" : ""}`}
                />
                <span
                  className={`text-[0.875rem] leading-tight whitespace-nowrap max-sm:tracking-[-0.01em] sm:text-[0.9375rem] ${
                    index === current ? "font-bold" : "font-medium max-[22.4rem]:sr-only"
                  }`}
                >
                  {name}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
