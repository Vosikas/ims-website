import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CampusCard } from "@/components/campus-card";
import { CheckIcon } from "@/components/icons";
import { Eyebrow } from "@/components/ui";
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
      <div className="bg-paper py-12 lg:py-16">
        <div className="wrap">
          <Eyebrow>{contact.eyebrow}</Eyebrow>
          <h1 className="mt-3 font-serif text-[2.5rem] leading-[1.1] font-normal sm:text-[3.25rem]">{contact.title}</h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-ink-2">{contact.intro}</p>

          <ul className="mt-10 grid gap-5 md:grid-cols-3">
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

      <div className="bg-mist py-14 lg:py-20">
        <div className="wrap grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <div>
            <h2 className="font-serif text-[1.75rem] leading-tight font-medium sm:text-[2rem]">{contact.parents.title}</h2>
            <p className="mt-3 text-lg leading-relaxed text-ink-2">{contact.parents.intro}</p>

            <h3 className="mt-10 text-sm font-semibold tracking-[0.08em] text-gold-ink uppercase">
              {contact.programmes.title}
            </h3>
            <dl className="mt-4 space-y-4">
              {contact.programmes.items.map(({ name, hours, detail }) => (
                <div key={name}>
                  <dt className="font-semibold">
                    {name} <span className="font-normal text-ink-2">· {hours}</span>
                  </dt>
                  <dd className="mt-0.5 text-[0.9375rem] text-ink-2">{detail}</dd>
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
