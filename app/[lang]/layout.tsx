import type { Metadata, Viewport } from "next";
import { EB_Garamond, Ysabeau_Office } from "next/font/google";
import { notFound } from "next/navigation";
import { type FooterPathway, SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { pathwayLink, pathways } from "@/lib/pathways";
import "../globals.css";
import { getDictionary } from "./dictionaries";
import { hasLocale, locales } from "./locales";

// The site's typeface. Ysabeau is Garamond drawn without its serifs, so it comes from the same hand as
// the Garamond of the school's motto; the Office cut has lining figures, for dates and phone numbers.
const ysabeau = Ysabeau_Office({
  variable: "--font-ysabeau",
  subsets: ["greek", "latin"],
});

// Only for words somebody said: the motto, the directors' message, a quote. It has the breathings and
// circumflexes of polytonic Greek (greek-ext). Few pages quote anyone, so it loads only where it's used.
const garamond = EB_Garamond({
  variable: "--font-garamond",
  subsets: ["greek", "greek-ext", "latin"],
  style: ["normal", "italic"],
  preload: false,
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

const directionContract = `<!--
THESIS: The school is one line a child rides from 8 months to 18; the home page lets a parent find their stop.
OWN-WORLD: Transit signage. Navy ground, yellow line, white stops ringed in navy, roundel badges (PYP, MYP, DP, Πανελλαδικές), buttons as signs; Ysabeau Office, Garamond without its serifs, sets every word; EB Garamond itself only quotes people: the motto, the directors, a stage's quote.
STORY: The hero asks the child's age; a strip map shows four stops; at 16 the line forks, yellow to the IB Diploma, white to the Panhellenic exams; 1922 as a line of dates; the polytonic motto; the buildings; news; admissions as four numbered stops.
FIRST VIEWPORT: Navy hero at 1440x900: two-line tagline (second line yellow), the admissions sign and the office phone, a photo with its plate, and the age line with all six stops.
FORM: seed 82e256fa, direction 1 of 7 (transit route diagram); two inks on white, hard-edged colour blocks, strict 12-column grid, faces clear of text, one motion idea: the child's marker rides the line down the page as it scrolls, and each stop lights as it arrives.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, and DESIGN.md
-->`;

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);
  const logo = { href: `/${lang}`, label: dict.logo.label };
  const footerPathways: FooterPathway[] = pathways.map((pathway) => ({
    ...pathwayLink(pathway, lang),
    title: dict.pathways.items[pathway.id].title,
  }));

  // The header and footer live here so there's only ever one of each, as visited pages stay
  // hidden in the DOM. Every page's <main> has id="main", where the skip link leads.
  return (
    <html
      lang={lang}
      data-scroll-behavior="smooth"
      className={`${ysabeau.variable} ${garamond.variable} antialiased`}
    >
      <body className="bg-white font-sans text-navy">
        {/* The design's direction, kept in the page for whoever builds on it (docs/ib-redesign.md). */}
        <div hidden dangerouslySetInnerHTML={{ __html: directionContract }} />
        <a
          href="#main"
          className="fixed top-3 left-3 z-50 -translate-y-24 rounded-lg bg-navy px-4 py-3 font-semibold text-white focus:translate-y-0"
        >
          {dict.header.skip}
        </a>
        <SiteHeader lang={lang} dict={dict.header} logo={logo} />
        {children}
        <SiteFooter dict={dict} logo={logo} pathways={footerPathways} />
      </body>
    </html>
  );
}
