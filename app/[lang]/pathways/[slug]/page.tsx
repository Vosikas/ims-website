import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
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
import { button, Eyebrow } from "@/components/ui";
import { findCampus } from "@/lib/campuses";
import { pagedPathways } from "@/lib/pathways";
import { getDictionary } from "../../dictionaries";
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
      <dt className="flex items-center gap-2 text-sm text-ink-2 [&>svg]:size-5">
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
      <div className="bg-paper">
        <div className="wrap pt-6 pb-12 lg:pb-16">
          <Link
            href={`/${lang}#pathways`}
            className="group inline-flex items-center gap-1 text-[0.9375rem] font-medium text-ink-2 hover:text-navy"
          >
            <ChevronLeftIcon className="size-[1.125rem] transition-transform group-hover:-translate-x-0.5" />
            {pathwayPages.back}
          </Link>

          <div className="mt-6 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <Eyebrow>
                {pathway.number} · {pathwayPages.stage}
              </Eyebrow>
              <h1 className="mt-4 font-serif text-[2.75rem] leading-[1.05] font-normal sm:text-[3.5rem]">{card.title}</h1>
              <p className="mt-4 text-lg font-semibold">{page.programme}</p>
              <p className="mt-4 max-w-[32rem] text-lg leading-relaxed text-ink-2">{oneLine(card.description)}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href={contactHref} className={button.primary}>
                  {pathwayPages.visit}
                  <ArrowRightIcon />
                </Link>
                <Link href={contactHref} className={button.outline}>
                  {header.nav.contact}
                </Link>
              </div>
            </div>
            <div className={`relative aspect-[4/3] overflow-hidden rounded-[var(--radius-photo)] ${pathway.tintClassName}`}>
              <Image
                src={pathway.image}
                alt={page.alt}
                fill
                preload
                placeholder="blur"
                sizes="(min-width: 1024px) 600px, 100vw"
                className={`object-cover ${pathway.focusClassName}`}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="border-y border-line bg-mist">
        <dl className="wrap flex flex-wrap gap-x-12 gap-y-4 py-5">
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
            <figure className="mb-8 border-l-[3px] border-gold pl-5">
              <blockquote className="font-serif text-[1.375rem] leading-snug italic">{page.quote}</blockquote>
              <figcaption className="mt-3 text-sm text-ink-2">{page.quoteSource}</figcaption>
            </figure>
          )}
          <div className="space-y-5 text-[1.0625rem] leading-[1.75]">
            {page.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <h2 className="mt-10 font-serif text-[1.5rem] font-medium">{pathwayPages.glance}</h2>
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
          <section aria-labelledby="pathway-contact" className="rounded-[var(--radius-card)] bg-navy-deep p-6 text-white">
            <h2 id="pathway-contact" className="text-lg font-semibold">
              {pathwayPages.contact}
            </h2>
            <ul className="mt-4 space-y-3 text-[0.9375rem]">
              <li className="flex items-start gap-2.5 text-white/80">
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
            <Link href={contactHref} className={`${button.accent} mt-5 w-full`}>
              {header.admissions}
            </Link>
          </section>

          <nav aria-label={pathwayPages.next}>
            <Link
              href={`/${lang}/pathways/${next.slug}`}
              className="group block overflow-hidden rounded-[var(--radius-card)] border border-line bg-white transition-shadow hover:shadow-lift"
            >
              <div className="relative aspect-[16/9] overflow-hidden">
                <Image
                  src={next.image}
                  alt=""
                  fill
                  placeholder="blur"
                  sizes="352px"
                  className={`object-cover transition-transform duration-500 group-hover:scale-105 ${next.focusClassName}`}
                />
              </div>
              <div className="flex items-center gap-3 p-4">
                <div className="flex-1">
                  <p className="text-sm text-ink-2">{pathwayPages.next}</p>
                  <p className="font-semibold">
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
