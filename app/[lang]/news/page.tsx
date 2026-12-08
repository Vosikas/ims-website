import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FeaturedNewsCard, NewsCard, SourceNotice } from "@/components/news";
import { Eyebrow } from "@/components/ui";
import { getNewsArticles } from "@/lib/news";
import { getDictionary } from "../dictionaries";
import { hasLocale } from "../locales";

export async function generateMetadata({
  params,
}: Pick<PageProps<"/[lang]/news">, "params">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { news } = await getDictionary(lang);
  return { title: news.metaTitle, description: news.intro };
}

export default async function NewsPage({ params }: PageProps<"/[lang]/news">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const { news } = await getDictionary(lang);
  const [featured, ...others] = await getNewsArticles(lang);

  return (
    <main id="main" className="bg-paper">
      <div className="wrap py-12 lg:py-16">
        <Eyebrow>{news.eyebrow}</Eyebrow>
        <h1 className="mt-3 font-serif text-[2.5rem] leading-[1.1] font-normal sm:text-[3.25rem]">{news.title}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-ink-2">{news.intro}</p>

        <div className="mt-10">
          {featured ? (
            <FeaturedNewsCard article={featured} lang={lang} readMore={news.readMore} />
          ) : (
            <p className="rounded-[var(--radius-card)] border border-line bg-white p-8 text-center text-lg text-ink-2">
              {news.empty}
            </p>
          )}
        </div>

        {others.length > 0 && (
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((article) => (
              <NewsCard key={article.slug} article={article} lang={lang} />
            ))}
          </ul>
        )}

        <SourceNotice text={news.source} lang={lang} />
      </div>
    </main>
  );
}
