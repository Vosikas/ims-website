import type { CSSProperties, ReactNode } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { Arrive } from "@/components/arrive";
import { PhoneIcon } from "@/components/icons";
import { SectionHead } from "@/components/ui";
import { findCampus } from "@/lib/campuses";

/*
 * How the school and the parents keep in touch, drawn with the line itself: how often something
 * happens is the shape of its piece of the line. The drawings say nothing the words beside them
 * don't, so screen readers skip them. Each row's drawing plays once as it comes up the screen (arrive.tsx).
 */

type ContactDict = Dictionary["contact"];

const place = (index: number) => ({ "--stop": index }) as CSSProperties;

/** A school week as five stops. Every day: all five light up. One day a week: one light, which moves. */
function Week({ days, every = false }: { days: string[]; every?: boolean }) {
  return (
    <div className="relative flex justify-between">
      <span className="arrive-line absolute top-[1.125rem] right-4 left-4 h-[var(--spacing-line)] -translate-y-1/2 bg-gold" />
      {days.map((day, index) => (
        <span key={day} className="relative flex w-9 flex-col items-center gap-2.5">
          <span
            className={`size-9 rounded-full border-[3px] border-navy ${every ? "arrive-stop bg-gold [--stop-to:var(--color-gold)]" : "bg-white"}`}
            style={every ? place(index) : undefined}
          />
          <span className="text-[1.0625rem] leading-none font-bold">{day}</span>
        </span>
      ))}
      {!every && (
        // As wide as the way from one stop to the next, so each step is 100% of itself.
        <span className="arrive-hop absolute top-0 left-0 w-[calc((100%-2.25rem)/4)] translate-x-full">
          <span className="block size-9 rounded-full border-[3px] border-navy bg-gold" />
        </span>
      )}
    </div>
  );
}

/** Two lines, the parent's and the teacher's, that come together at one stop. */
function Meeting() {
  // One half, drawn twice: the right side is the left one mirrored.
  const half = (
    <span className="arrive-line block">
      <svg viewBox="0 0 200 88" preserveAspectRatio="none" fill="none" className="block h-[5.5rem] w-full">
        <path d="M0 78H70C130 78 130 44 200 44" className="stroke-navy" strokeWidth="8" vectorEffect="non-scaling-stroke" />
        <path d="M0 10H70C130 10 130 44 200 44" className="stroke-gold" strokeWidth="8" vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
  return (
    <div className="relative grid grid-cols-2">
      {half}
      <span className="-scale-x-100">{half}</span>
      <span className="absolute inset-0 m-auto h-9 w-20">
        <span className="arrive-stop block size-full rounded-full border-[3px] border-navy bg-gold [--stop-to:var(--color-gold)]" style={place(4)} />
      </span>
    </div>
  );
}

/** Two lines side by side, one each way: a message and its answer. */
function BothWays() {
  const way = (tone: string) => (
    <span className="arrive-line relative block h-10">
      <span className={`absolute top-1/2 right-2 left-4 h-[var(--spacing-line)] -translate-y-1/2 bg-current ${tone}`} />
      <svg viewBox="0 0 28 40" fill="none" className={`absolute top-0 right-0 h-10 w-7 ${tone}`}>
        <path d="M5 5 20 20 5 35" stroke="currentColor" strokeWidth="8" />
      </svg>
      <span className="absolute top-0.5 left-0 size-9 rounded-full border-[3px] border-navy bg-white" />
    </span>
  );
  return (
    <div className="space-y-2">
      {way("text-gold")}
      <span className="block -scale-x-100">{way("text-navy")}</span>
    </div>
  );
}

export function ContactRhythm({ parents }: { parents: ContactDict["parents"] }) {
  // In the order of the dictionary's `ways`.
  const drawings: ReactNode[] = [
    <Week key="day" days={parents.weekdays} every />,
    <Week key="week" days={parents.weekdays} />,
    <Meeting key="year" />,
    <BothWays key="online" />,
  ];

  return (
    <section aria-labelledby="rhythm-heading" className="bg-white py-16 lg:py-24">
      <div className="wrap">
        <SectionHead id="rhythm-heading" title={parents.title} intro={parents.intro} />
        <ul className="mt-14 space-y-16 lg:mt-20 lg:space-y-24">
          {parents.ways.map(({ when, how, detail }, index) => (
            <Arrive as="li" key={when} className="grid items-center gap-x-20 gap-y-7 md:grid-cols-2">
              <div aria-hidden="true">{drawings[index]}</div>
              <div>
                <h3 className="text-[clamp(1.75rem,1.45rem+1.2vw,2.375rem)] leading-[1.15] font-bold tracking-[-0.012em]">
                  {when}
                </h3>
                <p className="mt-2.5 text-lead leading-snug font-bold">{how}</p>
                <p className="mt-1 max-w-[34rem] text-lg leading-relaxed font-medium">{detail}</p>
              </div>
            </Arrive>
          ))}
        </ul>
      </div>
    </section>
  );
}

const bigNumber = "mt-3 block w-fit text-[clamp(2.25rem,1.9rem+1.3vw,2.875rem)] leading-none font-bold tracking-[-0.015em] whitespace-nowrap";

/** The yellow band under it: whom to call in an emergency, and the hours of the two programmes. */
export function ContactHours({ parents, programmes }: Pick<ContactDict, "parents" | "programmes">) {
  const { phone, phoneDisplay } = findCampus("earlyYears");
  return (
    <div className="bg-gold py-14 text-navy lg:py-20">
      <div className="wrap grid gap-x-12 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
        <section>
          <h2 className="text-xl leading-tight font-bold">{parents.emergency.title}</h2>
          <a href={`tel:+30${phone}`} data-numeric className={`${bigNumber} group`}>
            {phoneDisplay}
            <PhoneIcon className="ml-3 inline size-7 -translate-y-1 transition-transform duration-150 group-hover:-translate-y-1.5" />
          </a>
          <p className="mt-4 max-w-[22rem] text-[1.0625rem] leading-relaxed font-medium">{parents.emergency.detail}</p>
        </section>
        {programmes.map(({ name, hours, detail }) => (
          <section key={name}>
            <h2 className="text-xl leading-tight font-bold">{name}</h2>
            <p data-numeric className={bigNumber}>
              {hours}
            </p>
            <p className="mt-4 max-w-[22rem] text-[1.0625rem] leading-relaxed font-medium">{detail}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
