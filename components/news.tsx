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
  className = "text-sm text-navy",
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
  // Without a photo, the post gets a piece of the line: a yellow line on navy, with one stop and the
  // emblem, rather than an empty frame.
  if (!image) {
    return (
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-navy">
        <span className="absolute top-[62%] right-0 left-0 h-[var(--spacing-line)] -translate-y-1/2 bg-gold" />
        <span className="absolute top-[62%] left-[18%] block size-[var(--spacing-stop)] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-navy bg-white" />
        <Image
          src={emblem}
          alt=""
          sizes="8rem"
          className="absolute top-[30%] left-1/2 h-auto w-[30%] max-w-[8rem] -translate-x-1/2 -translate-y-1/2 opacity-90"
        />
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
    <p className="mt-10 text-center text-sm text-navy">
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
    <p className="mt-10 border-t border-navy pt-5">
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
      <Link href={`/${lang}/news/${article.slug}`} className="group flex h-full flex-col">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-sign)] bg-navy">
          <NewsCover
            image={article.image}
            sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
            className={coverZoom}
          />
        </div>
        <div className="flex flex-1 flex-col pt-5">
          <NewsMeta article={article} lang={lang} />
          <Heading
            lang={textLang(article, lang)}
            className="mt-2 text-xl leading-snug font-bold text-pretty decoration-gold decoration-2 underline-offset-4 group-hover:underline"
          >
            {article.title}
          </Heading>
          {article.excerpt && (
            <p lang={textLang(article, lang)} className="mt-2 line-clamp-3 text-[0.9375rem] leading-relaxed text-navy">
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
      className="group grid gap-x-10 gap-y-6 lg:grid-cols-[1.4fr_1fr]"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-sign)] bg-navy lg:aspect-auto lg:min-h-[22rem]">
        <NewsCover image={article.image} sizes="(min-width: 1024px) 700px, 100vw" preload className={coverZoom} />
      </div>
      <div className="flex flex-col justify-center">
        <NewsMeta article={article} lang={lang} className="text-sm font-semibold text-gold-ink" />
        <h2
          lang={textLang(article, lang)}
          className="mt-3 text-station font-extrabold text-pretty decoration-gold decoration-[3px] underline-offset-[6px] group-hover:underline"
        >
          {article.title}
        </h2>
        {article.excerpt && (
          <p lang={textLang(article, lang)} className="mt-3 line-clamp-4 leading-relaxed text-navy">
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
