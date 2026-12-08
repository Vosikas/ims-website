import type { Dictionary } from "@/app/[lang]/dictionaries";
import { Eyebrow } from "@/components/ui";

const pillarIds = ["academicExcellence", "supportiveCommunity", "internationalPerspective", "holisticDevelopment"] as const;

type AboutProps = {
  dict: Dictionary["about"];
  pillars: Dictionary["pillars"];
};

/** The school: who it is and its mission, a hundred years in four dates, and its four values. */
export function About({ dict, pillars }: AboutProps) {
  const { mission, history } = dict;

  return (
    <section id="about" aria-labelledby="about-heading" className="bg-paper py-16 lg:py-24">
      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <Eyebrow>{dict.eyebrow}</Eyebrow>
            <h2
              id="about-heading"
              className="mt-3 font-serif text-[2rem] leading-[1.15] font-medium text-balance sm:text-[2.5rem]"
            >
              {history.title}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-2">{dict.lead}</p>
            <p className="mt-4 leading-relaxed text-ink-2">{dict.campuses}</p>

            <h3 className="mt-10 font-serif text-[1.5rem] leading-tight font-medium">{mission.title}</h3>
            <p className="mt-3 leading-relaxed text-ink-2">{mission.text}</p>
          </div>

          {/* The order is the point: four dates, oldest first. */}
          <ol className="divide-y divide-line self-start border-y border-line">
            {history.items.map(({ year, text }) => (
              <li key={year} className="grid grid-cols-[5.5rem_1fr] gap-4 py-6 sm:grid-cols-[7rem_1fr]">
                <span className="font-serif text-[2rem] leading-none text-navy">{year}</span>
                <p className="leading-relaxed text-ink-2">{text}</p>
              </li>
            ))}
          </ol>
        </div>

        <ul aria-label={pillars.label} className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {pillarIds.map((id, index) => (
            <li key={id} className="border-t-2 border-navy pt-5">
              <p className="text-sm font-semibold text-gold-ink">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 text-lg font-semibold">{pillars.items[id].title}</h3>
              <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-2">{pillars.items[id].description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
