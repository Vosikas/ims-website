"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { localeCookie, type Locale } from "@/app/[lang]/locales";
import {
  ArrowUpRightIcon,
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

type SiteHeaderProps = {
  lang: Locale;
  dict: Dictionary["header"];
  logo: LogoLink;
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
      <GlobeIcon className="size-[1.125rem] text-white" />
      {languages.map(({ locale, code, name }, index) => (
        <span key={locale} className="flex items-center gap-1.5">
          {index > 0 && <span aria-hidden="true" className="text-white">/</span>}
          <a
            href={languageHref(locale, lang, pathname)}
            hrefLang={locale}
            lang={locale}
            aria-label={name}
            aria-current={locale === lang ? "true" : undefined}
            onClick={() => rememberLanguage(locale)}
            className={locale === lang ? "font-bold text-gold" : "font-medium text-white hover:text-gold"}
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
      <GlobeIcon className="size-5 text-white" />
      <div role="group" aria-label={label} className="flex gap-2">
        {languages.map(({ locale, name }) => (
          <a
            key={locale}
            href={languageHref(locale, lang, pathname)}
            hrefLang={locale}
            lang={locale}
            aria-current={locale === lang ? "true" : undefined}
            onClick={() => rememberLanguage(locale)}
            className={`inline-flex h-11 items-center rounded-[var(--radius-sign)] px-4 text-[0.9375rem] font-bold ${
              locale === lang ? "bg-gold text-navy" : "border-2 border-white text-white"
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

function HeaderContent({ lang, dict, logo, pathname }: SiteHeaderProps & { pathname: string | null }) {
  const menu = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const home = logo.href;
  const contact = `${home}/contact`;
  const admissions = `${home}/admissions`;
  const navItems = [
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
    // The header is the line's signage: navy, with the white logo and one yellow sign, Admissions.
    <header className="sticky top-0 z-40 bg-navy text-white">
      <div className="wrap flex h-16 items-center gap-4 lg:h-[4.75rem] lg:gap-8">
        <Logo link={logo} variant="white" />

        <nav aria-label={dict.nav.label} data-after-intro className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-x-6 xl:gap-x-8">
            {navItems.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={item.current ? "page" : undefined}
                  className={`relative block py-2 text-[0.9375rem] whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-gold ${
                    item.current
                      ? "font-semibold text-white after:opacity-100"
                      : "font-medium text-white after:opacity-0 hover:after:opacity-100"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div data-after-intro className="hidden items-center gap-6 lg:flex">
          <span aria-hidden="true" className="h-6 w-px bg-white" />
          <LanguageSwitch lang={lang} label={dict.language} pathname={pathname} />
          <EclassLink className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-white hover:text-gold">
            eClass
          </EclassLink>
          <Link
            href={admissions}
            aria-current={pathname === admissions ? "page" : undefined}
            className={button.accent}
          >
            {dict.admissions}
          </Link>
        </div>

        {/* On a phone: Admissions stays in sight, everything else is in the menu. */}
        <div data-after-intro className="-mr-2.5 ml-auto flex items-center gap-1 lg:hidden">
          <Link href={admissions} className={`${button.accent} h-11! px-3.5! text-[0.9375rem]!`}>
            {dict.admissions}
          </Link>
          <button
            type="button"
            aria-label={dict.openMenu}
            aria-haspopup="dialog"
            aria-controls="site-menu"
            onClick={openMenu}
            className="grid size-11 cursor-pointer place-items-center rounded-[var(--radius-sign)] hover:bg-navy-deep"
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
        className="m-0 h-dvh max-h-none w-full max-w-none bg-navy p-0 text-white backdrop:bg-navy open:flex open:flex-col"
      >
        <div className="flex h-16 shrink-0 items-center gap-2 px-5">
          <Logo link={logo} variant="white" />
          <button
            ref={closeButton}
            type="button"
            aria-label={dict.closeMenu}
            onClick={() => menu.current?.close()}
            className="ml-auto grid size-11 cursor-pointer place-items-center rounded-[var(--radius-sign)] hover:bg-navy-deep"
          >
            <CloseIcon className="size-6" />
          </button>
        </div>

        {/* The menu is a short line: a stop for every page, on the yellow line. */}
        <nav aria-label={dict.nav.label} className="flex-1 overflow-y-auto px-5 pt-4">
          <ul className="relative before:absolute before:top-7 before:bottom-7 before:left-[calc(var(--spacing-stop)/2-var(--spacing-line)/2)] before:w-[var(--spacing-line)] before:bg-gold">
            {navItems.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={item.current ? "page" : undefined}
                  className="group relative flex items-center gap-4 py-3.5 text-2xl font-extrabold"
                >
                  <span
                    aria-hidden="true"
                    className={`size-[var(--spacing-stop)] shrink-0 rounded-full border-[3px] border-navy ${
                      item.current ? "bg-gold" : "bg-white"
                    }`}
                  />
                  <span className={item.current ? "text-gold" : "group-hover:text-gold"}>{item.label}</span>
                  <ChevronRightIcon className="ml-auto size-5" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="shrink-0 space-y-3 px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <Link href={admissions} className={`${button.accent} w-full`}>
            {dict.admissions}
          </Link>
          <a href={eclassHref} className={`${button.outlineDark} w-full`}>
            {dict.eclass}
            <ArrowUpRightIcon />
          </a>
          <LanguageSegment lang={lang} label={dict.language} pathname={pathname} />
        </div>
      </dialog>
    </header>
  );
}
