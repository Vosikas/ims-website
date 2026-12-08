import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeftIcon } from "@/components/icons";
import { NewsCard, NewsCover, NewsMeta, SourceLink, textLang } from "@/components/news";
import { ArrowLink } from "@/components/ui";
import { getNewsArticle, getNewsArticles } from "@/lib/news";
import { getDictionary } from "../../dictionaries";
import { hasLocale } from "../../locales";

const moreArticlesCount = 3;

// Cache Components needs at least one path. With no news yet, or with ims.edu.gr not answering
// during the build, this one stands in and shows the not-found page; real posts render on visit.
const noArticles = [{ slug: "no-articles-yet" }];

export async function generateStaticParams({ params }: { params: { lang: string } }) {
  if (!hasLocale(params.lang)) return noArticles;
  const articles = await getNewsArticles(params.lang);
  return articles.length > 0 ? articles.map(({ slug }) => ({ slug })) : noArticles;
}

export async function generateMetadata({
  params,
}: Pick<PageProps<"/[lang]/news/[slug]">, "params">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const article = await getNewsArticle(lang, slug);
  if (!article) return {};
  return { title: `${article.title} | IMS`, description: article.excerpt };
}

export default async function NewsArticlePage({ params }: PageProps<"/[lang]/news/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();

  const article = await getNewsArticle(lang, slug);
  if (!article) notFound();

  const { news } = await getDictionary(lang);
  const moreArticles = (await getNewsArticles(lang))
    .filter((other) => other.slug !== slug)
    .slice(0, moreArticlesCount);

  return (
    <main id="main">
      <article className="bg-paper">
        <div className="wrap pt-6 pb-14 lg:pb-20">
          <Link
            href={`/${lang}/news`}
            className="group inline-flex items-center gap-1 text-[0.9375rem] font-medium text-ink-2 hover:text-navy"
          >
            <ChevronLeftIcon className="size-[1.125rem] transition-transform group-hover:-translate-x-0.5" />
            {news.back}
          </Link>

          <header className="mt-6 max-w-3xl">
            <NewsMeta article={article} lang={lang} className="text-sm font-semibold tracking-[0.06em] text-gold-ink uppercase" />
            <h1
              lang={textLang(article, lang)}
              className="mt-3 font-serif text-[2.25rem] leading-[1.1] font-normal text-pretty sm:text-[3rem]"
            >
              {article.title}
            </h1>
            {article.excerpt && (
              <p lang={textLang(article, lang)} className="mt-4 text-lg leading-relaxed text-ink-2">
                {article.excerpt}
              </p>
            )}
          </header>

          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-[var(--radius-photo)] bg-mist lg:aspect-[21/9]">
            <NewsCover image={article.image} sizes="(min-width: 1200px) 1200px, 100vw" preload />
          </div>

          <div className="mt-10 max-w-[42rem]">
            {/* Written in the school's own WordPress at ims.edu.gr, not by site visitors. */}
            <div
              lang={textLang(article, lang)}
              className="article-content"
              dangerouslySetInnerHTML={{ __html: article.contentHtml }}
            />
            <SourceLink article={article} text={news.original} />
          </div>
        </div>
      </article>

      {moreArticles.length > 0 && (
        <section aria-labelledby="more-news" className="bg-mist py-14 lg:py-20">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="more-news" className="font-serif text-[1.75rem] leading-tight font-medium sm:text-[2rem]">
                {news.more}
              </h2>
              <ArrowLink href={`/${lang}/news`}>{news.back}</ArrowLink>
            </div>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {moreArticles.map((other) => (
                <NewsCard key={other.slug} article={other} lang={lang} heading="h3" />
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}
