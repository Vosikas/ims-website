import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FeaturedNewsCard, NewsCard, SourceNotice } from "@/components/news";
import { PageHead } from "@/components/ui";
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
    <main id="main">
      <PageHead title={news.title} intro={news.intro} />
      <div className="wrap py-14 lg:py-20">
        <div>
          {featured ? (
            <FeaturedNewsCard article={featured} lang={lang} readMore={news.readMore} />
          ) : (
            <p className="rounded-[var(--radius-sign)] border-2 border-navy p-8 text-center text-lg text-navy">
              {news.empty}
            </p>
          )}
        </div>

        {others.length > 0 && (
          <ul className="mt-16 grid gap-x-8 gap-y-12 border-t-2 border-navy pt-12 sm:grid-cols-2 lg:grid-cols-3">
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
