import type { Dictionary } from "@/app/[lang]/dictionaries";

export type CampusId = keyof Dictionary["contact"]["campuses"];

export type Campus = {
  id: CampusId;
  phone: string;
  phoneDisplay: string;
  email: string;
  hours: string;
  mapLink: string;
  mapEmbed: string;
};

// Everything here is as published on ims.edu.gr/el/contact-us/, including the map embeds.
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
    mapEmbed:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3147.895328721994!2d23.7218783!3d37.909509199999995!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14a1bf4120cb49b5%3A0xe66c2a2ac0ca854!2sInternational%20Metropolitan%20School%20-%20Kindergarten!5e0!3m2!1sen!2sgr!4v1742549118971!5m2!1sen!2sgr",
  },
  {
    id: "primary",
    phone: "2109969866",
    phoneDisplay: "210 9969866",
    email: "dimotiko@ims.edu.gr",
    hours: "8:00 – 16:00",
    mapLink: "https://maps.app.goo.gl/nSdKHRK95X5riaUU9",
    mapEmbed:
      "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3147.936615950392!2d23.7338924!3d37.9085442!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14a1bfee81323fb7%3A0xd0e1c6de6a073bc2!2sInternational%20Metropolitan%20School%20-%20Primary!5e0!3m2!1sen!2sgr!4v1742549388746!5m2!1sen!2sgr",
  },
  {
    id: "middleHigh",
    phone: "2109824310",
    phoneDisplay: "210 9824310",
    email: "info@ims.edu.gr",
    hours: "8:00 – 17:00",
    mapLink: "https://maps.app.goo.gl/HA5qBAzWefQgcS4K8",
    mapEmbed:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3148.1339577661483!2d23.72766357653131!3d37.90393147195315!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14a1bf55e32d7ddb%3A0x1ceab491661d42d!2sInternational%20Metropolitan%20School%20-%20Gymnasium!5e0!3m2!1sen!2sgr!4v1742549061098!5m2!1sen!2sgr",
  },
];

/** The school office for general questions: the Middle and High School building. */
export const mainOffice = campuses[2];

export const findCampus = (id: CampusId) => campuses.find((campus) => campus.id === id) ?? mainOffice;
