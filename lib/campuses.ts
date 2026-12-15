import type { Dictionary } from "@/app/[lang]/dictionaries";

export type CampusId = keyof Dictionary["contact"]["campuses"];

export type Campus = {
  id: CampusId;
  phone: string;
  phoneDisplay: string;
  email: string;
  hours: string;
  mapLink: string;
  /** Where the building stands, for the map of the contact page. */
  position: { lat: number; lon: number };
};

// Everything here is as published on ims.edu.gr/el/contact-us/, with the positions from
// its Google map pins.
// The hours appear there with no label or days, so don't add either without confirming them.
// The contact page, the footer and each pathway's page all read from here.
export const campuses: Campus[] = [
  {
    id: "earlyYears",
    phone: "2109827447",
    phoneDisplay: "210 9827447",
    email: "nipio@ims.edu.gr",
    hours: "8:00 – 16:00",
    mapLink: "https://maps.app.goo.gl/UTMy8fCwXNGHxUREA",
    position: { lat: 37.9095092, lon: 23.7218783 },
  },
  {
    id: "primary",
    phone: "2109969866",
    phoneDisplay: "210 9969866",
    email: "dimotiko@ims.edu.gr",
    hours: "8:00 – 16:00",
    mapLink: "https://maps.app.goo.gl/nSdKHRK95X5riaUU9",
    position: { lat: 37.9085875, lon: 23.7386668 },
  },
  {
    id: "middleHigh",
    phone: "2109824310",
    phoneDisplay: "210 9824310",
    email: "info@ims.edu.gr",
    hours: "8:00 – 17:00",
    mapLink: "https://maps.app.goo.gl/HA5qBAzWefQgcS4K8",
    position: { lat: 37.9039147, lon: 23.7302242 },
  },
];

/** The school office for general questions: the Middle and High School building. */
export const mainOffice = campuses[2];

export const findCampus = (id: CampusId) => campuses.find((campus) => campus.id === id) ?? mainOffice;
