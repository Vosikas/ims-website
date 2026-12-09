import { notFound } from "next/navigation";
import { About } from "@/components/about";
import { CampusGallery } from "@/components/campus-gallery";
import { Hero } from "@/components/hero";
import { LatestNews, VisitCta } from "@/components/latest-news";
import { LeadershipMessage } from "@/components/leadership-message";
import { LighthouseIntro } from "@/components/lighthouse-intro";
import { Pathways } from "@/components/pathways";
import { getDictionary } from "./dictionaries";
import { hasLocale } from "./locales";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);
  const contactHref = `/${lang}/contact`;

  return (
    <>
      <LighthouseIntro label={dict.intro.label} skipLabel={dict.intro.skip} />
      <main id="main">
        <Hero dict={dict.hero} motto={dict.message} contactHref={contactHref} />
        <Pathways dict={dict.pathways} lang={lang} eclassLabel={dict.header.eclass} />
        <About dict={dict.about} pillars={dict.pillars} />
        <LeadershipMessage dict={dict.message} emblem={dict.about.mission} />
        <CampusGallery
          dict={dict.campus}
          schoolLife={{ label: dict.header.nav.schoolLife, href: `/${lang}/school-life` }}
        />
        <LatestNews dict={dict.news} lang={lang} />
        <VisitCta dict={dict.cta} contactHref={contactHref} />
      </main>
    </>
  );
}
