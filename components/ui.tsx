import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";

/*
 * The site's small shared pieces: the label above a heading, the buttons, and the link with an
 * arrow. Every page uses these, so a change here changes the whole site.
 */

/** The eClass lives in its own app; next.config.ts sends /eclass there. */
export const eclassHref = "/eclass";

/** The short label above a heading: a yellow line and capitals. */
export function Eyebrow({
  children,
  tone = "light",
  as: Tag = "p",
  id,
  className = "",
}: {
  children: ReactNode;
  tone?: "light" | "dark";
  as?: "p" | "h2" | "span";
  id?: string;
  className?: string;
}) {
  return (
    <Tag
      id={id}
      className={`flex items-center gap-3 text-sm font-semibold tracking-[0.08em] uppercase ${
        tone === "dark" ? "text-gold" : "text-gold-ink"
      } ${className}`}
    >
      <span aria-hidden="true" className="h-0.5 w-6 shrink-0 bg-gold" />
      {children}
    </Tag>
  );
}

const buttonBase =
  "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-5 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors duration-150 [&>svg]:size-[1.125rem]";

export const button = {
  /** Navy: the page's main action. */
  primary: `${buttonBase} bg-navy text-white hover:bg-[#232f63]`,
  /** Yellow with navy text: admissions, on white or navy. */
  accent: `${buttonBase} bg-gold text-navy hover:bg-gold-soft`,
  /** White with a border: the second action. */
  outline: `${buttonBase} border border-navy/15 bg-white text-navy hover:border-navy/40`,
  /** A border on navy. */
  outlineDark: `${buttonBase} border border-white/35 text-white hover:border-white hover:bg-white/5`,
};

/** A link to a place, with an arrow that moves a little on hover. */
export function ArrowLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-navy hover:text-gold-ink ${className}`}
    >
      {children}
      <ArrowRightIcon className="size-[1.125rem] transition-transform group-hover:translate-x-0.5" />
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

/** A section's heading: the label, the title, and a link to more at the right. */
export function SectionHead({
  eyebrow,
  title,
  id,
  intro,
  more,
}: {
  eyebrow: string;
  title: string;
  id: string;
  intro?: string;
  more?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="max-w-2xl">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2
          id={id}
          className="mt-3 font-serif text-[2rem] leading-[1.15] font-medium text-balance text-navy sm:text-[2.5rem]"
        >
          {title}
        </h2>
        {intro && <p className="mt-3 text-lg leading-relaxed text-ink-2">{intro}</p>}
      </div>
      {more}
    </div>
  );
}
