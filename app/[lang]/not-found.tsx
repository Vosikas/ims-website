import Link from "next/link";
import { lang } from "next/root-params";
import { button, EclassLink } from "@/components/ui";
import { getDictionary } from "./dictionaries";
import { defaultLocale, hasLocale } from "./locales";

const chipClassName =
  "inline-flex h-9 items-center gap-1 rounded-full border border-line px-4 text-sm font-medium hover:border-navy/40";

export default async function NotFound() {
  const param = await lang();
  const locale = hasLocale(param) ? param : defaultLocale;
  const { notFound, header } = await getDictionary(locale);
  const home = `/${locale}`;

  return (
    <main id="main" className="wrap py-20 lg:py-28">
      <div className="mx-auto max-w-[44rem] text-center">
        <p className="font-serif text-[4.5rem] leading-none text-gold-ink">404</p>
        <h1 className="mt-4 font-serif text-[2rem] leading-tight font-medium sm:text-[2.5rem]">{notFound.title}</h1>
        <p className="mt-3 text-lg text-ink-2">{notFound.text}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={home} className={button.primary}>
            {notFound.link}
          </Link>
          <Link href={`${home}/contact`} className={button.outline}>
            {header.nav.contact}
          </Link>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2 border-t border-line pt-6">
          <span className="mr-1 text-sm text-ink-2">{notFound.suggest}</span>
          <Link href={`${home}#pathways`} className={chipClassName}>
            {header.nav.pathways}
          </Link>
          <Link href={`${home}/school-life`} className={chipClassName}>
            {header.nav.schoolLife}
          </Link>
          <Link href={`${home}/news`} className={chipClassName}>
            {header.nav.newsEvents}
          </Link>
          <EclassLink className={chipClassName}>{header.eclass}</EclassLink>
        </div>
      </div>
    </main>
  );
}
