import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";

/*
 * The site's small shared pieces, drawn like the signs of a transit line: the buttons, the link with
 * an arrow, a programme's badge, a stop on the line, and a section's heading. Every page uses these,
 * so a change here changes the whole site. In the WordPress theme they become block styles
 * (docs/ib-redesign.md).
 */

/** The eClass lives in its own app; next.config.ts sends /eclass there. */
export const eclassHref = "/eclass";

const buttonBase =
  "inline-flex h-12 shrink-0 items-center justify-center gap-2.5 rounded-[var(--radius-sign)] px-5 text-base font-bold whitespace-nowrap transition-[background-color,border-color,color] duration-150 [&>svg]:size-5 [&>svg]:transition-transform hover:[&>svg]:translate-x-0.5";

export const button = {
  /** Navy: the page's main action on white. */
  primary: `${buttonBase} bg-navy text-white hover:bg-navy-deep`,
  /** Yellow with navy text: admissions, on white or navy. */
  accent: `${buttonBase} bg-gold text-navy hover:bg-gold-soft`,
  /** A navy border on white: the second action. On hover the sign fills. */
  outline: `${buttonBase} border-2 border-navy text-navy hover:bg-navy hover:text-white`,
  /** A white border on navy. */
  outlineDark: `${buttonBase} border-2 border-white text-white hover:bg-white hover:text-navy`,
  /** A navy border on the yellow band. */
  outlineGold: `${buttonBase} border-2 border-navy text-navy hover:bg-navy hover:text-gold`,
};

/** A link to a place, with an arrow that moves a little on hover. */
export function ArrowLink({
  href,
  children,
  tone = "light",
  className = "",
}: {
  href: string;
  children: ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2 text-base font-semibold ${
        tone === "dark" ? "text-white hover:text-gold" : "text-navy hover:text-gold-ink"
      } ${className}`}
    >
      {children}
      <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

/** The way into the eClass. A plain link: it leaves this app, so it needs a full page load. */
export function EclassLink({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <a href={eclassHref} className={className}>
      {children}
      <ArrowUpRightIcon className="size-4 shrink-0" />
    </a>
  );
}

/**
 * A programme's badge, drawn like a line's bullet on a transit sign: a filled disc for a three-letter
 * code (PYP, MYP, DP), a filled lozenge for a longer name (Πανελλαδικές). Navy with white letters on
 * white grounds; yellow with navy letters on navy.
 */
export function LineBadge({ children, tone = "light" }: { children: string; tone?: "light" | "dark" }) {
  const disc = children.length <= 3;
  return (
    <span
      className={`inline-flex h-10 shrink-0 items-center justify-center rounded-full text-[0.875rem] leading-none font-extrabold ${
        disc ? "w-10" : "px-4"
      } ${tone === "dark" ? "bg-gold text-navy" : "bg-navy text-white"}`}
    >
      {children}
    </span>
  );
}

/** A stop on the line: a white disc ringed in navy. Lit, it fills with yellow. */
export function Stop({ lit = false, className = "" }: { lit?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block size-[var(--spacing-stop)] shrink-0 rounded-full border-[3px] border-navy transition-[background-color,transform] duration-300 ${
        lit ? "scale-110 bg-gold" : "bg-white"
      } ${className}`}
    />
  );
}

/** A section's heading: the title, a line in the serif's voice, and a link to more at the right. */
export function SectionHead({
  title,
  id,
  intro,
  more,
  tone = "light",
}: {
  title: string;
  id: string;
  intro?: string;
  more?: ReactNode;
  tone?: "light" | "dark";
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
      <div className="max-w-3xl">
        <h2
          id={id}
          className={`text-title font-extrabold ${tone === "dark" ? "text-white" : "text-navy"}`}
        >
          {title}
        </h2>
        {intro && (
          <p
            className={`mt-4 max-w-2xl font-serif text-lead italic ${
              tone === "dark" ? "text-white" : "text-navy"
            }`}
          >
            {intro}
          </p>
        )}
      </div>
      {more}
    </div>
  );
}

/**
 * The top of an inner page: a navy sign with the page's name, a line in the serif's voice, and under
 * them a piece of the line with one lit stop: you are here.
 */
export function PageHead({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <div className="bg-navy text-white">
      <div className="wrap pt-12 pb-12 lg:pt-16 lg:pb-16">
        <h1 className="max-w-4xl text-title font-extrabold">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl font-serif text-lead text-white italic">{intro}</p>}
        <div aria-hidden="true" className="relative mt-10 h-[var(--spacing-stop)]">
          <span className="line-draw absolute top-1/2 right-0 left-0 h-[var(--spacing-line)] -translate-y-1/2 bg-gold" />
          <Stop lit className="absolute top-0 left-0" />
        </div>
        {children}
      </div>
    </div>
  );
}
