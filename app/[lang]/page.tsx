import { notFound } from "next/navigation";
import { CampusGallery } from "@/components/campus-gallery";
import { HomeAdmissions } from "@/components/home-admissions";
import { HomeFork } from "@/components/home-fork";
import { HomeLine } from "@/components/home-line";
import { HomeMessage, HomeStory } from "@/components/home-story";
import { LatestNews } from "@/components/latest-news";
import { LighthouseIntro } from "@/components/lighthouse-intro";
import { RouteHero, type RouteStop } from "@/components/route-hero";
import { mainOffice } from "@/lib/campuses";
import { pathwayLink, pathways } from "@/lib/pathways";
import overview from "@/public/images/school/primary-parachute-game.jpg";
import { getDictionary } from "./dictionaries";
import { hasLocale } from "./locales";

/*
 * The home page, as one line from top to bottom (docs/ib-redesign.md): the hero asks the child's age,
 * the strip map shows the stops, the line forks into the IB and the Panhellenic exams, and the page
 * ends at the next stop, admissions. Each section is one WordPress pattern.
 */
export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);

  const stops: RouteStop[] = pathways.map((pathway) => {
    const text = dict.pathways.items[pathway.id];
    return {
      id: pathway.id,
      from: pathway.from,
      branch: pathway.branch,
      title: text.title,
      meta: text.meta.split(" · ")[0],
      badge: text.badge,
      campus: dict.contact.campuses[pathway.campus].name,
      ...pathwayLink(pathway, lang),
      image: pathway.image,
      alt: text.alt,
      focusClassName: pathway.focusClassName,
    };
  });

  return (
    <>
      <LighthouseIntro label={dict.intro.label} skipLabel={dict.intro.skip} />
      <main id="main">
        <RouteHero
          hero={dict.hero}
          dict={dict.route}
          stops={stops}
          overview={overview}
          admissions={{ label: dict.header.admissions, href: `/${lang}/admissions` }}
          phone={{ display: mainOffice.phoneDisplay, href: `tel:+30${mainOffice.phone}` }}
        />
        <HomeLine lang={lang} dict={dict} />
        <HomeFork lang={lang} dict={dict} />
        <HomeStory dict={dict} />
        <HomeMessage dict={dict} />
        <CampusGallery
          dict={dict.campus}
          schoolLife={{ label: dict.header.nav.schoolLife, href: `/${lang}/school-life` }}
        />
        <LatestNews dict={dict.news} lang={lang} />
        <HomeAdmissions lang={lang} dict={dict} />
      </main>
    </>
  );
}
