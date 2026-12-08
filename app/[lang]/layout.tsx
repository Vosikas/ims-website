import type { Metadata, Viewport } from "next";
import { Commissioner, Source_Serif_4 } from "next/font/google";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, type MenuPathway } from "@/components/site-header";
import { pathwayLink, pathways } from "@/lib/pathways";
import "../globals.css";
import { getDictionary } from "./dictionaries";
import { hasLocale, locales } from "./locales";

// One pair for both languages, each with its Greek letters.
const commissioner = Commissioner({
  variable: "--font-commissioner",
  subsets: ["greek", "latin"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["greek", "latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: Pick<LayoutProps<"/[lang]">, "params">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { metadata } = await getDictionary(lang);
  return metadata;
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);
  const logo = { href: `/${lang}`, label: dict.logo.label };
  const menuPathways: MenuPathway[] = pathways.map((pathway) => ({
    ...pathwayLink(pathway, lang),
    title: dict.pathways.items[pathway.id].title,
    meta: dict.pathways.items[pathway.id].meta,
  }));

  // The header and footer live here so there's only ever one of each, as visited pages stay
  // hidden in the DOM. Every page's <main> has id="main", where the skip link leads.
  return (
    <html
      lang={lang}
      data-scroll-behavior="smooth"
      className={`${commissioner.variable} ${sourceSerif.variable} antialiased`}
    >
      <body className="bg-white font-sans text-navy">
        <a
          href="#main"
          className="fixed top-3 left-3 z-50 -translate-y-24 rounded-lg bg-navy px-4 py-3 font-semibold text-white focus:translate-y-0"
        >
          {dict.header.skip}
        </a>
        <SiteHeader lang={lang} dict={dict.header} logo={logo} pathways={menuPathways} />
        {children}
        <SiteFooter dict={dict} logo={logo} pathways={menuPathways} />
      </body>
    </html>
  );
}
