import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CampusCard } from "@/components/campus-card";
import { CheckIcon } from "@/components/icons";
import { PageHead } from "@/components/ui";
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

  return (
    <main id="main">
      <PageHead title={contact.title} intro={contact.intro} />
      <div className="bg-white py-14 lg:py-20">
        <div className="wrap">
          <ul className="grid gap-x-8 gap-y-12 md:grid-cols-3">
            {campuses.map((campus) => (
              <CampusCard
                key={campus.id}
                campus={campus}
                text={contact.campuses[campus.id]}
                labels={contact.labels}
                lang={lang}
              />
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-white pb-16 lg:pb-24">
        <div className="wrap grid gap-10 border-t-2 border-navy pt-14 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <div>
            <h2 className="text-station font-extrabold">{contact.parents.title}</h2>
            <p className="mt-3 text-lg leading-relaxed text-navy">{contact.parents.intro}</p>

            <h3 className="mt-10 text-lg font-bold">
              {contact.programmes.title}
            </h3>
            <dl className="mt-4 space-y-4">
              {contact.programmes.items.map(({ name, hours, detail }) => (
                <div key={name}>
                  <dt className="font-semibold">
                    {name} <span className="font-normal text-navy">· {hours}</span>
                  </dt>
                  <dd className="mt-0.5 text-[0.9375rem] text-navy">{detail}</dd>
                </div>
              ))}
            </dl>
          </div>

          <ul className="space-y-4">
            {contact.parents.items.map((item) => (
              <li key={item} className="flex gap-3 leading-relaxed">
                <CheckIcon className="mt-1 size-[1.125rem] shrink-0 text-gold-ink" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
