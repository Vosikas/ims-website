import Link from "next/link";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import type { Locale } from "@/app/[lang]/locales";
import { PhoneIcon } from "@/components/icons";
import { NewsCard } from "@/components/news";
import { ArrowLink, button, SectionHead } from "@/components/ui";
import { mainOffice } from "@/lib/campuses";
import { getNewsArticles } from "@/lib/news";

const latestCount = 3;

/** The three newest posts. With none to show (ims.edu.gr not answering), the section stays out. */
export async function LatestNews({ dict, lang }: { dict: Dictionary["news"]; lang: Locale }) {
  const articles = (await getNewsArticles(lang)).slice(0, latestCount);
  if (articles.length === 0) return null;

  return (
    <section aria-labelledby="news-heading" className="bg-mist py-16 lg:py-24">
      <div className="wrap">
        <SectionHead
          id="news-heading"
          eyebrow={dict.eyebrow}
          title={dict.title}
          more={<ArrowLink href={`/${lang}/news`}>{dict.back}</ArrowLink>}
        />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {articles.map((article, index) => (
            // The newest on a phone, two from 640px, three from 1024px.
            <NewsCard
              key={article.slug}
              article={article}
              lang={lang}
              heading="h3"
              className={["", "hidden sm:block", "hidden lg:block"][index]}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The yellow band at the end of the home page: come and see the school. */
export function VisitCta({ dict, contactHref }: { dict: Dictionary["cta"]; contactHref: string }) {
  return (
    <section aria-labelledby="visit-heading" className="bg-gold py-14 lg:py-16">
      <div className="wrap flex flex-wrap items-center justify-between gap-8">
        <div>
          <h2 id="visit-heading" className="font-serif text-[2rem] leading-tight font-medium sm:text-[2.5rem]">
            {dict.title}
          </h2>
          <p className="mt-2 text-lg text-navy/85">{dict.text}</p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link href={contactHref} className={button.primary}>
            {dict.contact}
          </Link>
          <a href={`tel:+30${mainOffice.phone}`} className={`${button.outline} border-navy/20`}>
            <PhoneIcon />
            {dict.call} {mainOffice.phoneDisplay}
          </a>
        </div>
      </div>
    </section>
  );
}
