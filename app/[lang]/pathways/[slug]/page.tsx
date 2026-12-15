import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type CSSProperties, type ReactNode } from "react";
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronLeftIcon,
  GraduationCapIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  UsersIcon,
} from "@/components/icons";
import { button, LineBadge } from "@/components/ui";
import { findCampus } from "@/lib/campuses";
import { pagedPathways, pathwayLink, pathways as allPathways, type PathwayId } from "@/lib/pathways";
import type { Dictionary } from "../../dictionaries";
import { getDictionary } from "../../dictionaries";
import type { Locale } from "../../locales";
import { hasLocale } from "../../locales";

export function generateStaticParams({ params }: { params: { lang: string } }) {
  if (!hasLocale(params.lang)) return [];
  return pagedPathways.map(({ slug }) => ({ slug }));
}

const findPathway = (slug: string) => pagedPathways.find((pathway) => pathway.slug === slug);
const oneLine = (text: string) => text.replace(/\n/g, " ");

export async function generateMetadata({
  params,
}: Pick<PageProps<"/[lang]/pathways/[slug]">, "params">): Promise<Metadata> {
  const { lang, slug } = await params;
  const pathway = findPathway(slug);
  if (!hasLocale(lang) || !pathway) return {};
  const { pathways } = await getDictionary(lang);
  const text = pathways.items[pathway.id];
  return { title: `${text.title} | IMS`, description: oneLine(text.description) };
}

// The page reads its slug inside Suspense, so navigating to it never waits on URL data.
export default function PathwayPage({ params }: PageProps<"/[lang]/pathways/[slug]">) {
  return (
    <Suspense fallback={null}>
      <Pathway params={params} />
    </Suspense>
  );
}

function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="flex items-center gap-2 text-sm text-navy [&>svg]:size-5">
        {icon}
        {label}
      </dt>
      <dd className="pl-7 font-semibold">{children}</dd>
    </div>
  );
}

async function Pathway({ params }: Pick<PageProps<"/[lang]/pathways/[slug]">, "params">) {
  const { lang, slug } = await params;
  const pathway = findPathway(slug);
  if (!hasLocale(lang) || !pathway) notFound();

  const { pathways, pathwayPages, contact, header } = await getDictionary(lang);
  const card = pathways.items[pathway.id];
  const page = pathwayPages.items[pathway.id];
  const campus = findCampus(pathway.campus);
  const campusText = contact.campuses[campus.id];
  const address = campusText.address.replace("\n", ", ");
  const index = pagedPathways.indexOf(pathway);
  const next = pagedPathways[(index + 1) % pagedPathways.length];
  const contactHref = `/${lang}/contact`;

  return (
    <main id="main">
      {/* The station's sign: where this stop is on the line, its name, and the way to admissions. */}
      <div className="bg-navy text-white">
        <div className="wrap pt-6 pb-14 lg:pb-20">
          <Link
            href={`/${lang}#line`}
            className="group inline-flex min-h-11 items-center gap-1 text-[0.9375rem] font-medium text-white hover:text-white"
          >
            <ChevronLeftIcon className="size-[1.125rem] transition-transform group-hover:-translate-x-0.5" />
            {pathwayPages.back}
          </Link>

          <LineStrip lang={lang} current={pathway.id} label={pathwayPages.back} titles={pathways.items} />

          <div className="mt-12 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <h1 className="text-title font-extrabold">{card.title}</h1>
              <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.9375rem] text-white" data-numeric>
                <LineBadge tone="dark">{card.badge}</LineBadge>
                {page.ages}
              </p>
              <p className="mt-6 max-w-[32rem] font-serif text-lead text-white italic">{oneLine(card.description)}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={`/${lang}/admissions`} className={button.accent}>
                  {header.admissions}
                  <ArrowRightIcon />
                </Link>
                <Link href={contactHref} className={button.outlineDark}>
                  {header.nav.contact}
                </Link>
              </div>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-sign)] bg-navy-deep lg:col-span-6">
              <Image
                src={pathway.image}
                alt={page.alt}
                fill
                preload
                placeholder="blur"
                sizes="(min-width: 1280px) 576px, (min-width: 1024px) 48vw, 100vw"
                className={`object-cover ${pathway.focusClassName}`}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-navy bg-white">
        <dl className="wrap flex flex-wrap gap-x-12 gap-y-4 py-6">
          <Fact icon={<UsersIcon />} label={pathwayPages.ages}>
            {page.ages}
          </Fact>
          <Fact icon={<GraduationCapIcon />} label={pathwayPages.programme}>
            {page.programme}
          </Fact>
          <Fact icon={<MapPinIcon />} label={pathwayPages.building}>
            {campusText.campus} · {address}
          </Fact>
        </dl>
      </div>

      <div className="wrap grid gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-20 lg:py-20">
        <div className="max-w-[42rem]">
          {page.quote && (
            <figure className="mb-10 before:mb-5 before:block before:h-[var(--spacing-line)] before:w-16 before:bg-gold">
              <blockquote className="font-serif text-[1.5rem] leading-snug italic">{page.quote}</blockquote>
              <figcaption className="mt-3 text-sm text-navy">{page.quoteSource}</figcaption>
            </figure>
          )}
          <div className="space-y-5 text-[1.0625rem] leading-[1.75]">
            {page.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <h2 className="mt-12 text-station font-extrabold">{pathwayPages.glance}</h2>
          <ul className="mt-4 space-y-3">
            {page.facts.map((fact) => (
              <li key={fact} className="flex gap-3 leading-relaxed">
                <CheckIcon className="mt-1 size-[1.125rem] shrink-0 text-gold-ink" />
                {fact}
              </li>
            ))}
          </ul>
        </div>

        <aside className="space-y-5 self-start lg:sticky lg:top-24">
          <section aria-labelledby="pathway-contact" className="rounded-[var(--radius-sign)] bg-navy-deep p-6 text-white">
            <h2 id="pathway-contact" className="text-lg font-bold">
              {pathwayPages.contact}
            </h2>
            <ul className="mt-4 space-y-3 text-[0.9375rem]">
              <li className="flex items-start gap-2.5 text-white">
                <MapPinIcon className="mt-0.5 size-[1.125rem] shrink-0 text-gold" />
                {address}
              </li>
              <li>
                <a href={`tel:+30${campus.phone}`} className="flex items-center gap-2.5 hover:text-gold">
                  <PhoneIcon className="size-[1.125rem] shrink-0 text-gold" />
                  {campus.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${campus.email}`} className="flex items-center gap-2.5 hover:text-gold">
                  <MailIcon className="size-[1.125rem] shrink-0 text-gold" />
                  {campus.email}
                </a>
              </li>
            </ul>
            <Link href={`/${lang}/admissions`} className={`${button.accent} mt-5 w-full`}>
              {header.admissions}
            </Link>
          </section>

          <nav aria-label={pathwayPages.next}>
            <Link
              href={`/${lang}/pathways/${next.slug}`}
              className="group block"
            >
              <div className="relative aspect-[16/9] overflow-hidden rounded-[var(--radius-sign)] bg-navy">
                <Image
                  src={next.image}
                  alt=""
                  fill
                  placeholder="blur"
                  sizes="352px"
                  className={`object-cover transition-transform duration-500 group-hover:scale-105 ${next.focusClassName}`}
                />
              </div>
              <div className="flex items-center gap-3 pt-4">
                <div className="flex-1">
                  <p className="text-sm text-navy">{pathwayPages.next}</p>
                  <p className="font-bold group-hover:text-gold-ink">
                    {pathways.items[next.id].title} · {pathwayPages.items[next.id].ages}
                  </p>
                </div>
                <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          </nav>
        </aside>
      </div>
    </main>
  );
}

const stripLabelClassName = "absolute w-[20%] -translate-x-1/2 text-center text-[0.8125rem] leading-tight";

/** Where each stop sits on the strip: across, in %, and its way (the trunk, or a way after 16). */
const stripPlace = {
  nursery: { x: 10, way: "trunk" },
  kindergarten: { x: 30, way: "trunk" },
  primarySchool: { x: 50, way: "trunk" },
  middleSchool: { x: 70, way: "trunk" },
  ibDiploma: { x: 90, way: "ib" },
  generalLyceum: { x: 90, way: "exams" },
} as const satisfies Record<PathwayId, { x: number; way: "trunk" | "ib" | "exams" }>;

/** The height of each way on the strip, from its top. The trunk runs at 5.25rem. */
const stripY = { trunk: "5.25rem", ib: "3.5rem", exams: "7rem" } as const;

/**
 * The whole line at the top of a station page, drawn as on the home page: four stops to 16, then the
 * fork, the IB Diploma on the upper way and the Lyceum on the lower one. The current stop is lit and
 * named; the others are links, named from 640px.
 */
function LineStrip({
  lang,
  current,
  label,
  titles,
}: {
  lang: Locale;
  current: PathwayId;
  label: string;
  titles: Dictionary["pathways"]["items"];
}) {
  return (
    <nav aria-label={label} className="mt-6">
      <ol className="relative h-[10.25rem]">
        {/* The trunk, then the fork from the last stop before 16. */}
        <span
          aria-hidden="true"
          className="absolute top-[5.25rem] left-[10%] h-[var(--spacing-line)] w-[64%] -translate-y-1/2 rounded-l-full bg-gold"
        />
        <svg
          aria-hidden="true"
          className="absolute top-[3.5rem] left-[74%] h-[3.5rem] w-[16%] overflow-visible"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <path d="M0 50 C 40 50, 45 0, 85 0 L 100 0" fill="none" className="stroke-gold" strokeWidth="8" vectorEffect="non-scaling-stroke" />
          <path d="M0 50 C 40 50, 45 100, 85 100 L 100 100" fill="none" className="stroke-white" strokeWidth="8" vectorEffect="non-scaling-stroke" />
        </svg>

        {allPathways.map((pathway) => {
          const { x, way } = stripPlace[pathway.id];
          const lit = pathway.id === current;
          const link = pathwayLink(pathway, lang);
          const title = titles[pathway.id].title;
          // The upper way's name sits above its stop; every other name sits below.
          const labelPlace =
            way === "ib"
              ? { left: `${x}%`, bottom: `calc(100% - ${stripY.ib} + var(--spacing-stop) / 2 + 0.375rem)` }
              : { left: `${x}%`, top: `calc(${stripY[way]} + var(--spacing-stop) / 2 + 0.5rem)` };
          return (
            <li key={pathway.id}>
              <span
                aria-hidden="true"
                className={`absolute block size-[var(--spacing-stop)] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-navy ${
                  lit ? "scale-125 bg-gold" : "bg-white"
                }`}
                style={{ left: `${x}%`, top: stripY[way] }}
              />
              {lit ? (
                <span aria-current="page" className={`${stripLabelClassName} font-bold text-gold`} style={labelPlace}>
                  {title}
                </span>
              ) : (
                <StripLink href={link.href} external={link.external} style={labelPlace}>
                  {title}
                </StripLink>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function StripLink({
  href,
  external,
  style,
  children,
}: {
  href: string;
  external: boolean;
  style: CSSProperties;
  children: ReactNode;
}) {
  const className = `${stripLabelClassName} hidden font-medium text-white hover:text-gold sm:block`;
  return external ? (
    <a href={href} className={className} style={style}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className} style={style}>
      {children}
    </Link>
  );
}
