import Link from "next/link";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { ArrowRightIcon, ArrowUpRightIcon, MailIcon, PhoneIcon } from "@/components/icons";
import { Logo, type LogoLink } from "@/components/logo";
import { button, EclassLink, Stop } from "@/components/ui";
import { campuses } from "@/lib/campuses";

/** A pathway as the footer lists it: the eClass one leaves the site. */
export type FooterPathway = {
  href: string;
  external: boolean;
  title: string;
};

type SiteFooterProps = {
  dict: Dictionary;
  logo: LogoLink;
  pathways: FooterPathway[];
};

const headingClassName = "text-[0.9375rem] font-bold text-gold";
const linkClassName = "text-[0.9375rem] text-white transition-colors hover:text-white";

/**
 * The end of every page, drawn as the end of the line: the three buildings are its stations, each
 * with its own office's phone and email. Under them, the school's pages and its programmes.
 */
export function SiteFooter({ dict, logo, pathways }: SiteFooterProps) {
  const { footer, contact } = dict;
  const home = logo.href;
  const links = [
    { label: footer.links.about, href: `${home}#about` },
    { label: footer.links.schoolLife, href: `${home}/school-life` },
    { label: footer.links.news, href: `${home}/news` },
    { label: footer.links.admissions, href: `${home}/admissions` },
    { label: footer.links.contact, href: `${home}/contact` },
  ];

  return (
    <footer className="bg-navy-deep text-white">
      <div className="wrap pt-14 pb-8 lg:pt-16">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <Logo link={logo} variant="white" className="h-12" />
            <p className="mt-6 font-serif text-[1.625rem] leading-snug whitespace-pre-line italic">
              {footer.tagline}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={`${home}/admissions`} className={button.accent}>
              {dict.header.admissions}
              <ArrowRightIcon />
            </Link>
            <EclassLink className={button.outlineDark}>{dict.header.eclass}</EclassLink>
          </div>
        </div>

        {/* The three buildings, as stations on one yellow line. */}
        <ul className="relative mt-14 grid gap-y-10 sm:grid-cols-3 sm:gap-x-8">
          <span
            aria-hidden="true"
            className="absolute top-[calc(var(--spacing-stop)/2)] right-0 left-0 hidden h-[var(--spacing-line)] -translate-y-1/2 bg-gold sm:block"
          />
          {campuses.map((campus) => {
            const text = contact.campuses[campus.id];
            return (
              <li key={campus.id} className="relative">
                <Stop className="relative" />
                <p className="mt-4 text-[0.9375rem] text-white">{text.campus}</p>
                <h2 className="mt-1 text-xl font-bold">{text.name}</h2>
                <p className="mt-1.5 text-[0.9375rem] text-white">{text.address.replace("\n", ", ")}</p>
                <ul className="mt-3 space-y-1.5">
                  <li>
                    <a
                      href={`tel:+30${campus.phone}`}
                      className={`${linkClassName} inline-flex min-h-8 items-center gap-2`}
                      data-numeric
                    >
                      <PhoneIcon className="size-4 shrink-0" />
                      {campus.phoneDisplay}
                    </a>
                  </li>
                  <li>
                    <a
                      href={`mailto:${campus.email}`}
                      className={`${linkClassName} inline-flex min-h-8 items-center gap-2`}
                    >
                      <MailIcon className="size-4 shrink-0" />
                      {campus.email}
                    </a>
                  </li>
                </ul>
              </li>
            );
          })}
        </ul>

        <div className="mt-14 grid gap-x-8 gap-y-10 border-t border-white pt-10 sm:grid-cols-3">
          <nav aria-labelledby="footer-school">
            <h2 id="footer-school" className={headingClassName}>
              {footer.school}
            </h2>
            <ul className="mt-3 space-y-1.5">
              {links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={`${linkClassName} inline-flex min-h-8 items-center`}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-programmes" className="sm:col-span-2">
            <h2 id="footer-programmes" className={headingClassName}>
              {footer.programmes}
            </h2>
            <ul className="mt-3 grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
              {pathways.map((pathway) => (
                <li key={pathway.href}>
                  {pathway.external ? (
                    <a href={pathway.href} className={`${linkClassName} inline-flex min-h-8 items-center gap-1`}>
                      {pathway.title}
                      <ArrowUpRightIcon className="size-4" />
                    </a>
                  ) : (
                    <Link href={pathway.href} className={`${linkClassName} inline-flex min-h-8 items-center`}>
                      {pathway.title}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white pt-6 text-sm text-white">
          <p>{footer.rights}</p>
          <p>IB World School</p>
        </div>
      </div>
    </footer>
  );
}
