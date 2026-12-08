"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { localeCookie, type Locale } from "@/app/[lang]/locales";
import {
  ArrowUpRightIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CloseIcon,
  GlobeIcon,
  MenuIcon,
} from "@/components/icons";
import { Logo, type LogoLink } from "@/components/logo";
import { button, EclassLink, eclassHref } from "@/components/ui";

const languages = [
  { locale: "el", code: "ΕΛ", name: "Ελληνικά" },
  { locale: "en", code: "EN", name: "English" },
] as const;

const oneYearInSeconds = 60 * 60 * 24 * 365;

/** A pathway as the phone menu lists it. */
export type MenuPathway = {
  href: string;
  external: boolean;
  title: string;
  meta: string;
};

type SiteHeaderProps = {
  lang: Locale;
  dict: Dictionary["header"];
  logo: LogoLink;
  pathways: MenuPathway[];
};

/** The same page in another language: "/en/news" becomes "/el/news". */
function languageHref(locale: Locale, lang: Locale, pathname: string | null) {
  return `/${locale}${pathname?.slice(lang.length + 1) ?? ""}`;
}

function rememberLanguage(locale: Locale) {
  document.cookie = `${localeCookie}=${locale}; path=/; max-age=${oneYearInSeconds}; samesite=lax`;
}

/* Plain links on purpose: a client navigation keeps the previous language's page hidden in the
   DOM, leaving duplicate ids and an empty document title. */

function LanguageSwitch({ lang, label, pathname }: { lang: Locale; label: string; pathname: string | null }) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-1.5 text-[0.9375rem]">
      <GlobeIcon className="size-[1.125rem] text-ink-2" />
      {languages.map(({ locale, code, name }, index) => (
        <span key={locale} className="flex items-center gap-1.5">
          {index > 0 && <span aria-hidden="true" className="text-ink-2/60">/</span>}
          <a
            href={languageHref(locale, lang, pathname)}
            hrefLang={locale}
            lang={locale}
            aria-label={name}
            aria-current={locale === lang ? "true" : undefined}
            onClick={() => rememberLanguage(locale)}
            className={locale === lang ? "font-semibold text-navy" : "text-ink-2 hover:text-navy"}
          >
            {code}
          </a>
        </span>
      ))}
    </div>
  );
}

function LanguageSegment({ lang, label, pathname }: { lang: Locale; label: string; pathname: string | null }) {
  return (
    <div className="flex items-center gap-3">
      <GlobeIcon className="size-5 text-ink-2" />
      <div role="group" aria-label={label} className="flex rounded-lg bg-mist p-1">
        {languages.map(({ locale, name }) => (
          <a
            key={locale}
            href={languageHref(locale, lang, pathname)}
            hrefLang={locale}
            lang={locale}
            aria-current={locale === lang ? "true" : undefined}
            onClick={() => rememberLanguage(locale)}
            className={`rounded-md px-4 py-2 text-[0.9375rem] font-semibold ${
              locale === lang ? "bg-white text-navy shadow-card" : "text-ink-2"
            }`}
          >
            {name}
          </a>
        ))}
      </div>
    </div>
  );
}

function HeaderWithPathname(props: SiteHeaderProps) {
  return <HeaderContent {...props} pathname={usePathname()} />;
}

// The current path isn't known while prerendering an article that was published after the
// build, so usePathname needs a boundary. Its fallback is the same header without the path.
export function SiteHeader(props: SiteHeaderProps) {
  return (
    <Suspense fallback={<HeaderContent {...props} pathname={null} />}>
      <HeaderWithPathname {...props} />
    </Suspense>
  );
}

function HeaderContent({ lang, dict, logo, pathways, pathname }: SiteHeaderProps & { pathname: string | null }) {
  const menu = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const home = logo.href;
  const contact = `${home}/contact`;
  const navItems = [
    { key: "about", label: dict.nav.about, href: `${home}#about`, current: false },
    {
      key: "pathways",
      label: dict.nav.pathways,
      href: `${home}#pathways`,
      current: Boolean(pathname?.startsWith(`${home}/pathways`)),
    },
    { key: "schoolLife", label: dict.nav.schoolLife, href: `${home}/school-life`, current: pathname === `${home}/school-life` },
    { key: "news", label: dict.nav.newsEvents, href: `${home}/news`, current: Boolean(pathname?.startsWith(`${home}/news`)) },
    { key: "contact", label: dict.nav.contact, href: contact, current: pathname === contact },
  ];

  // The phone menu has no place on a wide screen: if the window grows, it closes.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 64rem)");
    const close = (event: MediaQueryListEvent) => event.matches && menu.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  const openMenu = () => {
    menu.current?.showModal();
    closeButton.current?.focus();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-md">
      <div className="wrap flex h-16 items-center gap-8 lg:h-[4.75rem]">
        <Logo link={logo} />

        <nav aria-label={dict.nav.label} data-after-intro className="hidden lg:block">
          <ul className="flex items-center gap-x-6 xl:gap-x-8">
            {navItems.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={item.current ? "page" : undefined}
                  className={`relative block py-2 text-[0.9375rem] whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-gold ${
                    item.current
                      ? "font-semibold text-navy after:opacity-100"
                      : "font-medium text-navy/80 after:opacity-0 hover:text-navy"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div data-after-intro className="ml-auto hidden items-center gap-6 lg:flex">
          <LanguageSwitch lang={lang} label={dict.language} pathname={pathname} />
          <EclassLink className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-navy hover:text-gold-ink">
            eClass
          </EclassLink>
          <Link href={contact} className={button.accent}>
            {dict.admissions}
          </Link>
        </div>

        <div data-after-intro className="ml-auto flex items-center gap-2 lg:hidden">
          <EclassLink className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-navy/15 px-3 text-[0.9375rem] font-semibold">
            eClass
          </EclassLink>
          <button
            type="button"
            aria-label={dict.openMenu}
            aria-haspopup="dialog"
            aria-controls="site-menu"
            onClick={openMenu}
            className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-mist"
          >
            <MenuIcon className="size-6" />
          </button>
        </div>
      </div>

      {/* The phone menu: a modal dialog, so Esc closes it and focus stays inside. */}
      <dialog
        id="site-menu"
        ref={menu}
        aria-label={dict.nav.label}
        onClick={(event) => {
          if ((event.target as Element).closest("a")) menu.current?.close();
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-white p-0 text-navy backdrop:bg-navy/40 open:flex open:flex-col"
      >
        <div className="flex h-16 shrink-0 items-center gap-2 border-b border-line px-5">
          <Logo link={logo} />
          <EclassLink className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-lg border border-navy/15 px-3 text-[0.9375rem] font-semibold">
            eClass
          </EclassLink>
          <button
            ref={closeButton}
            type="button"
            aria-label={dict.closeMenu}
            onClick={() => menu.current?.close()}
            className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-mist"
          >
            <CloseIcon className="size-6" />
          </button>
        </div>

        <nav aria-label={dict.nav.label} className="flex-1 overflow-y-auto px-5">
          <ul className="divide-y divide-line">
            {navItems.map((item) =>
              item.key === "pathways" ? (
                <li key={item.key}>
                  <details className="group" open={item.current}>
                    <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-xl font-semibold [&::-webkit-details-marker]:hidden">
                      {item.label}
                      <ChevronDownIcon className="size-5 text-ink-2 transition-transform group-open:rotate-180" />
                    </summary>
                    <ul className="mb-4 ml-1 border-l-2 border-line">
                      {pathways.map((pathway) => (
                        <li key={pathway.href}>
                          {pathway.external ? (
                            <a href={pathway.href} className="flex items-center justify-between gap-4 py-2.5 pl-4">
                              <span className="flex items-center gap-1.5 text-[1.0625rem]">
                                {pathway.title}
                                <ArrowUpRightIcon className="size-4" />
                              </span>
                              <span className="text-sm text-ink-2">{pathway.meta.split(" · ")[0]}</span>
                            </a>
                          ) : (
                            <Link
                              href={pathway.href}
                              aria-current={pathname === pathway.href ? "page" : undefined}
                              className="flex items-center justify-between gap-4 py-2.5 pl-4 aria-[current=page]:font-semibold"
                            >
                              <span className="text-[1.0625rem]">{pathway.title}</span>
                              <span className="text-sm text-ink-2">{pathway.meta.split(" · ")[0]}</span>
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </details>
                </li>
              ) : (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    aria-current={item.current ? "page" : undefined}
                    className="flex items-center justify-between py-4 text-xl font-semibold"
                  >
                    {item.label}
                    <ChevronRightIcon className="size-5 text-ink-2" />
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="shrink-0 space-y-3 border-t border-line px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <Link href={contact} className={`${button.accent} w-full`}>
            {dict.admissions}
          </Link>
          <a href={eclassHref} className={`${button.outline} w-full`}>
            {dict.eclass}
            <ArrowUpRightIcon />
          </a>
          <LanguageSegment lang={lang} label={dict.language} pathname={pathname} />
        </div>
      </dialog>
    </header>
  );
}
