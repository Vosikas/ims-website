import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/app/[lang]/locales";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { newsSource, type NewsArticle, type NewsImage } from "@/lib/news";
import emblem from "@/public/images/brand/ims-emblem-name-white.png";

const dateLocales: Record<Locale, string> = {
  en: "en-GB",
  el: "el-GR",
};

// Set on an article's own text when it is in another language than the page.
export function textLang(article: NewsArticle, lang: Locale) {
  return article.language === lang ? undefined : article.language;
}

function formatDate(date: string, lang: Locale, month: "long" | "short" = "long") {
  return new Intl.DateTimeFormat(dateLocales[lang], {
    day: "numeric",
    month,
    year: "numeric",
    timeZone: "Europe/Athens",
  }).format(new Date(date));
}

/** The date and, when the post has one, its category: "12 Δεκεμβρίου 2026 · Εκδήλωση". */
export function NewsMeta({
  article,
  lang,
  className = "text-sm text-ink-2",
}: {
  article: NewsArticle;
  lang: Locale;
  className?: string;
}) {
  return (
    <p className={className}>
      <time dateTime={article.date}>{formatDate(article.date, lang)}</time>
      {article.category && <> · {article.category}</>}
    </p>
  );
}

// Fills its positioned parent. WordPress posts don't always have a featured image.
export function NewsCover({
  image,
  sizes,
  preload = false,
  className = "",
}: {
  image: NewsImage | null;
  sizes: string;
  preload?: boolean;
  className?: string;
}) {
  if (!image) {
    return (
      <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center bg-navy">
        <Image src={emblem} alt="" sizes="12rem" className="h-auto w-[42%] max-w-[12rem] opacity-90" />
      </div>
    );
  }

  return (
    <Image
      src={image.src}
      alt={image.alt}
      fill
      preload={preload}
      sizes={sizes}
      className={`object-cover ${className}`}
    />
  );
}

// Where the announcements come from, with a link to the school's official site.
export function SourceNotice({ text, lang }: { text: string; lang: Locale }) {
  return (
    <p className="mt-10 text-center text-sm text-ink-2">
      <a
        href={lang === "el" ? `${newsSource}/el/` : `${newsSource}/`}
        className="inline-flex items-center gap-1 font-medium hover:text-navy"
      >
        {text}
        <ArrowUpRightIcon className="size-4" />
      </a>
    </p>
  );
}

// The post on ims.edu.gr, at the end of an article.
export function SourceLink({ article, text }: { article: NewsArticle; text: string }) {
  return (
    <p className="mt-10 border-t border-line pt-5">
      <a href={article.link} className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold hover:text-gold-ink">
        {text}
        <ArrowUpRightIcon className="size-4" />
      </a>
    </p>
  );
}

type NewsCardProps = {
  article: NewsArticle;
  lang: Locale;
  heading?: "h2" | "h3";
  className?: string;
};

const coverZoom = "transition-transform duration-500 group-hover:scale-105";

/** A post in a grid: photo, date, title and the first lines. */
export function NewsCard({ article, lang, heading: Heading = "h2", className }: NewsCardProps) {
  return (
    <li className={className}>
      <Link
        href={`/${lang}/news/${article.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white transition-shadow duration-200 hover:shadow-lift"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-mist">
          <NewsCover
            image={article.image}
            sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
            className={coverZoom}
          />
        </div>
        <div className="flex flex-1 flex-col p-5">
          <NewsMeta article={article} lang={lang} />
          <Heading lang={textLang(article, lang)} className="mt-2 text-lg leading-snug font-semibold text-pretty">
            {article.title}
          </Heading>
          {article.excerpt && (
            <p lang={textLang(article, lang)} className="mt-2 line-clamp-3 text-[0.9375rem] leading-relaxed text-ink-2">
              {article.excerpt}
            </p>
          )}
        </div>
      </Link>
    </li>
  );
}

/** The newest post, wide: the photo on the left, the words on the right. */
export function FeaturedNewsCard({ article, lang, readMore }: { article: NewsArticle; lang: Locale; readMore: string }) {
  return (
    <Link
      href={`/${lang}/news/${article.slug}`}
      className="group grid overflow-hidden rounded-[var(--radius-card)] border border-line bg-white transition-shadow duration-200 hover:shadow-lift lg:grid-cols-[1.4fr_1fr]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-mist lg:aspect-auto lg:min-h-[22rem]">
        <NewsCover image={article.image} sizes="(min-width: 1024px) 700px, 100vw" preload className={coverZoom} />
      </div>
      <div className="flex flex-col justify-center p-6 lg:p-10">
        <NewsMeta article={article} lang={lang} className="text-sm font-medium text-gold-ink" />
        <h2 lang={textLang(article, lang)} className="mt-3 font-serif text-[1.75rem] leading-tight font-medium text-pretty sm:text-[2rem]">
          {article.title}
        </h2>
        {article.excerpt && (
          <p lang={textLang(article, lang)} className="mt-3 line-clamp-4 leading-relaxed text-ink-2">
            {article.excerpt}
          </p>
        )}
        <span className="mt-6 inline-flex items-center gap-2 text-[0.9375rem] font-semibold">
          {readMore}
          <ArrowRightIcon className="size-[1.125rem] transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
