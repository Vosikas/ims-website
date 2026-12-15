import type { StaticImageData } from "next/image";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import type { Locale } from "@/app/[lang]/locales";
import type { CampusId } from "@/lib/campuses";
import ibDiploma from "@/public/images/school/computer-lab-students.jpg";
import kindergarten from "@/public/images/school/kindergarten-crafts.jpg";
import middleSchool from "@/public/images/school/middle-school-lounge.jpg";
import nursery from "@/public/images/school/nursery-mud-kitchen.jpg";
import primarySchool from "@/public/images/school/primary-parachute-game.jpg";
import generalLyceum from "@/public/images/school/students-studying.jpg";

export type PathwayId = keyof Dictionary["pathways"]["items"];
export type PagedPathwayId = keyof Dictionary["pathwayPages"]["items"];

export type Pathway = {
  id: PathwayId;
  number: string;
  /** The school's own photo, from ims.edu.gr. */
  image: StaticImageData;
  /** Where the photo is cropped, for the wide card and the pathway page. */
  focusClassName: string;
  /**
   * The age, in whole years, at which the line reaches this stop. The ages a stage spans overlap at
   * the edges (the dictionary gives them as the school does); this is where the age finder on the
   * home page puts a child of that age.
   */
  from: number;
  /** The two stops after the fork at 16: the IB Diploma, or the Lyceum for the Panhellenic exams. */
  branch?: "ib" | "exams";
  /** The pathway's own page under /[lang]/pathways/. */
  slug?: string;
  /** Where the card leads instead, when it leaves the site. */
  href?: string;
  /** The building it is taught in, as a key of the contact page's campuses. */
  campus: CampusId;
};

export const pathways: Pathway[] = [
  {
    id: "nursery",
    from: 1,
    campus: "earlyYears",
    number: "01",
    image: nursery,
    focusClassName: "object-[40%_45%]",
    slug: "nursery",
  },
  {
    id: "kindergarten",
    from: 3,
    campus: "earlyYears",
    number: "02",
    image: kindergarten,
    focusClassName: "object-[50%_42%]",
    slug: "kindergarten",
  },
  {
    id: "primarySchool",
    from: 6,
    campus: "primary",
    number: "03",
    image: primarySchool,
    focusClassName: "object-[45%_45%]",
    slug: "primary-school",
  },
  {
    id: "middleSchool",
    from: 12,
    campus: "middleHigh",
    number: "04",
    image: middleSchool,
    focusClassName: "object-[55%_60%]",
    slug: "middle-school",
  },
  {
    id: "ibDiploma",
    from: 16,
    branch: "ib",
    campus: "middleHigh",
    number: "05",
    image: ibDiploma,
    focusClassName: "object-[50%_62%]",
    slug: "ib-diploma",
  },
  // The General Lyceum card opens the eClass, where the Lyceum's courses and Panhellenic exams are.
  {
    id: "generalLyceum",
    from: 16,
    branch: "exams",
    campus: "middleHigh",
    number: "06",
    image: generalLyceum,
    focusClassName: "object-[50%_45%]",
    href: "/eclass",
  },
];

/** The pathways that have a page of their own, in the order the cards show them. */
export const pagedPathways = pathways.filter(
  (pathway): pathway is Pathway & { id: PagedPathwayId; slug: string } => Boolean(pathway.slug),
);

/** The first and last age on the line. */
export const lineAges = { first: 1, last: 18, fork: 16 } as const;

/** The stops for a child of this age: one, or both branches after the fork. */
export const stopsForAge = (age: number) => {
  if (age >= lineAges.fork) return pathways.filter((pathway) => pathway.branch);
  const trunk = pathways.filter((pathway) => !pathway.branch && pathway.from <= age);
  return trunk.slice(-1);
};

/** Where a pathway's card leads, and whether that is outside the site (the eClass). */
export function pathwayLink(pathway: Pathway, lang: Locale) {
  return pathway.href
    ? { href: pathway.href, external: true }
    : { href: `/${lang}/pathways/${pathway.slug}`, external: false };
}
