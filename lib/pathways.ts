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
  /** The card's tint from 1024px, where it is a card; below that it is a plain row. */
  panelClassName: string;
  /** The stage's tint, for its own page. */
  tintClassName: string;
  accentClassName?: string;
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
    campus: "earlyYears",
    number: "01",
    image: nursery,
    focusClassName: "object-[40%_45%]",
    panelClassName: "lg:bg-nursery",
    tintClassName: "bg-nursery",
    accentClassName: "text-nursery-ink",
    slug: "nursery",
  },
  {
    id: "kindergarten",
    campus: "earlyYears",
    number: "02",
    image: kindergarten,
    focusClassName: "object-[50%_42%]",
    panelClassName: "lg:bg-kindergarten",
    tintClassName: "bg-kindergarten",
    slug: "kindergarten",
  },
  {
    id: "primarySchool",
    campus: "primary",
    number: "03",
    image: primarySchool,
    focusClassName: "object-[45%_45%]",
    panelClassName: "lg:bg-primary-school",
    tintClassName: "bg-primary-school",
    slug: "primary-school",
  },
  {
    id: "middleSchool",
    campus: "middleHigh",
    number: "04",
    image: middleSchool,
    focusClassName: "object-[55%_60%]",
    panelClassName: "lg:bg-middle-school",
    tintClassName: "bg-middle-school",
    slug: "middle-school",
  },
  {
    id: "ibDiploma",
    campus: "middleHigh",
    number: "05",
    image: ibDiploma,
    focusClassName: "object-[50%_62%]",
    panelClassName: "lg:bg-ib-diploma",
    tintClassName: "bg-ib-diploma",
    slug: "ib-diploma",
  },
  // The General Lyceum card opens the eClass, where the Lyceum's courses and Panhellenic exams are.
  {
    id: "generalLyceum",
    campus: "middleHigh",
    number: "06",
    image: generalLyceum,
    focusClassName: "object-[50%_45%]",
    panelClassName: "lg:bg-general-lyceum",
    tintClassName: "bg-general-lyceum",
    href: "/eclass",
  },
];

/** The pathways that have a page of their own, in the order the cards show them. */
export const pagedPathways = pathways.filter(
  (pathway): pathway is Pathway & { id: PagedPathwayId; slug: string } => Boolean(pathway.slug),
);

/** Where a pathway's card leads, and whether that is outside the site (the eClass). */
export function pathwayLink(pathway: Pathway, lang: Locale) {
  return pathway.href
    ? { href: pathway.href, external: true }
    : { href: `/${lang}/pathways/${pathway.slug}`, external: false };
}
