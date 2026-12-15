import type { Dictionary } from "@/app/[lang]/dictionaries";
import type { Locale } from "@/app/[lang]/locales";
import { NewsCard } from "@/components/news";
import { ArrowLink, SectionHead } from "@/components/ui";
import { getNewsArticles } from "@/lib/news";

const latestCount = 3;

/** The three newest posts. With none to show (ims.edu.gr not answering), the section stays out. */
export async function LatestNews({ dict, lang }: { dict: Dictionary["news"]; lang: Locale }) {
  const articles = (await getNewsArticles(lang)).slice(0, latestCount);
  if (articles.length === 0) return null;

  return (
    <section aria-labelledby="news-heading" className="border-t-2 border-navy bg-white py-20 lg:py-28">
      <div className="wrap">
        <SectionHead
          id="news-heading"
          title={dict.title}
          more={<ArrowLink href={`/${lang}/news`}>{dict.back}</ArrowLink>}
        />
        <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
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
