import Link from "next/link";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { ArrowUpRightIcon, MailIcon, PhoneIcon } from "@/components/icons";
import { Logo, type LogoLink } from "@/components/logo";
import { button, EclassLink } from "@/components/ui";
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

const headingClassName = "text-sm font-semibold tracking-[0.08em] text-gold uppercase";
const linkClassName = "text-[0.9375rem] text-white/75 transition-colors hover:text-white";

/** The end of every page: the school, its programmes, and the three buildings with their numbers. */
export function SiteFooter({ dict, logo, pathways }: SiteFooterProps) {
  const { footer, contact } = dict;
  const home = logo.href;
  const links = [
    { label: footer.links.about, href: `${home}#about` },
    { label: footer.links.schoolLife, href: `${home}/school-life` },
    { label: footer.links.news, href: `${home}/news` },
    { label: footer.links.admissions, href: `${home}/contact` },
    { label: footer.links.contact, href: `${home}/contact` },
  ];

  return (
    <footer className="bg-navy-deep text-white">
      <div className="wrap pt-14 pb-8 lg:pt-16">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <Logo link={logo} variant="white" className="h-12" />
            <p className="mt-6 font-serif text-[1.625rem] leading-snug whitespace-pre-line">{footer.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={`${home}/contact`} className={button.accent}>
              {dict.header.admissions}
            </Link>
            <EclassLink className={button.outlineDark}>{dict.header.eclass}</EclassLink>
          </div>
        </div>

        <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.3fr_1.3fr_1.3fr]">
          <nav aria-labelledby="footer-school">
            <h2 id="footer-school" className={headingClassName}>
              {footer.school}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={linkClassName}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-programmes">
            <h2 id="footer-programmes" className={headingClassName}>
              {footer.programmes}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {pathways.map((pathway) => (
                <li key={pathway.href}>
                  {pathway.external ? (
                    <a href={pathway.href} className={`${linkClassName} inline-flex items-center gap-1`}>
                      {pathway.title}
                      <ArrowUpRightIcon className="size-4" />
                    </a>
                  ) : (
                    <Link href={pathway.href} className={linkClassName}>
                      {pathway.title}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {campuses.map((campus) => {
            const text = contact.campuses[campus.id];
            return (
              <section key={campus.id} aria-labelledby={`footer-${campus.id}`}>
                <h2 className={headingClassName}>{text.campus}</h2>
                <p id={`footer-${campus.id}`} className="mt-4 font-semibold">
                  {text.name}
                </p>
                <p className="mt-1.5 text-[0.9375rem] text-white/75">{text.address.replace("\n", ", ")}</p>
                <ul className="mt-3 space-y-2">
                  <li>
                    <a href={`tel:+30${campus.phone}`} className={`${linkClassName} inline-flex items-center gap-2`}>
                      <PhoneIcon className="size-4 shrink-0" />
                      {campus.phoneDisplay}
                    </a>
                  </li>
                  <li>
                    <a href={`mailto:${campus.email}`} className={`${linkClassName} inline-flex items-center gap-2`}>
                      <MailIcon className="size-4 shrink-0" />
                      {campus.email}
                    </a>
                  </li>
                </ul>
              </section>
            );
          })}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-sm text-white/65">
          <p>{footer.rights}</p>
          <p>IB World School</p>
        </div>
      </div>
    </footer>
  );
}
