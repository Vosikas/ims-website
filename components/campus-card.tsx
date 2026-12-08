import type { Dictionary } from "@/app/[lang]/dictionaries";
import type { Locale } from "@/app/[lang]/locales";
import { ArrowUpRightIcon, MailIcon, MapPinIcon, PhoneIcon } from "@/components/icons";
import { MapEmbed } from "@/components/map-embed";
import type { Campus } from "@/lib/campuses";

type ContactDict = Dictionary["contact"];

type CampusCardProps = {
  campus: Campus;
  text: ContactDict["campuses"][Campus["id"]];
  labels: ContactDict["labels"];
  lang: Locale;
};

const rowClassName = "text-[0.9375rem]";
const valueClassName = "flex items-start gap-2.5";
const iconClassName = "mt-0.5 size-[1.125rem] shrink-0 text-ink-2";

/** One building: its map on request, what is taught there, and how to reach it. */
export function CampusCard({ campus, text, labels, lang }: CampusCardProps) {
  const { phone, phoneDisplay, email, hours, mapLink, mapEmbed } = campus;

  return (
    <li className="flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white">
      <div className="relative aspect-[16/10] bg-mist">
        <MapEmbed
          src={mapEmbed.replaceAll("!1sen!", `!1s${lang}!`)}
          title={`${labels.map}: ${text.name}`}
          note={labels.mapNote}
          button={labels.loadMap}
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm font-semibold tracking-[0.08em] text-gold-ink uppercase">{text.campus}</p>
        <h2 className="mt-1.5 text-lg font-semibold">{text.name}</h2>
        <dl className="mt-4 mb-5 space-y-2.5">
          <div className={rowClassName}>
            <dt className="sr-only">{labels.address}</dt>
            <dd className={`${valueClassName} text-ink-2`}>
              <MapPinIcon className={iconClassName} />
              {text.address.replace("\n", ", ")}
            </dd>
          </div>
          <div className={rowClassName}>
            <dt className="sr-only">{labels.phone}</dt>
            <dd className={valueClassName}>
              <PhoneIcon className={iconClassName} />
              <a href={`tel:+30${phone}`} className="font-semibold hover:text-gold-ink">
                {phoneDisplay}
              </a>
            </dd>
          </div>
          <div className={rowClassName}>
            <dt className="sr-only">{labels.email}</dt>
            <dd className={valueClassName}>
              <MailIcon className={iconClassName} />
              <a href={`mailto:${email}`} className="font-semibold hover:text-gold-ink">
                {email}
              </a>
            </dd>
          </div>
          <div className={`${rowClassName} flex gap-1.5`}>
            <dt className="font-medium">{labels.hours}:</dt>
            <dd className="text-ink-2">{hours}</dd>
          </div>
        </dl>
        <a
          href={mapLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold hover:text-gold-ink"
        >
          {labels.openMap}
          <ArrowUpRightIcon className="size-4" />
        </a>
      </div>
    </li>
  );
}
