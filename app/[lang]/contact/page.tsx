import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CampusMap } from "@/components/campus-map";
import { ContactHours, ContactRhythm } from "@/components/contact-rhythm";
import { campuses } from "@/lib/campuses";
import { getDictionary } from "../dictionaries";
import { hasLocale } from "../locales";

export async function generateMetadata({
  params,
}: Pick<PageProps<"/[lang]/contact">, "params">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { contact } = await getDictionary(lang);
  return { title: contact.metaTitle, description: contact.intro };
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const { contact } = await getDictionary(lang);
  const { title, lead, labels, map, campuses: names, parents, programmes } = contact;

  return (
    <main id="main">
      <CampusMap campuses={campuses} contact={{ title, lead, labels, map, campuses: names }} />
      <ContactRhythm parents={parents} />
      <ContactHours parents={parents} programmes={programmes} />
    </main>
  );
}
