import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Arrive } from "@/components/arrive";
import { DayLine } from "@/components/day-line";
import makerspace from "@/public/images/campus/makerspace.jpg";
import basketball from "@/public/images/school/basketball.jpg";
import beachLesson from "@/public/images/school/beach-lesson.jpg";
import buses from "@/public/images/school/buses.jpg";
import imacLab from "@/public/images/school/imac-lab.jpg";
import library from "@/public/images/school/library-reading.jpg";
import lounge from "@/public/images/school/middle-school-lounge.jpg";
import robotics from "@/public/images/school/robotics-ipad.jpg";
import schoolTrip from "@/public/images/school/school-trip.jpg";
import science from "@/public/images/school/science-electronics.jpg";
import uniform from "@/public/images/school/uniform.jpg";
import { getDictionary } from "../dictionaries";
import { hasLocale } from "../locales";

export async function generateMetadata({
  params,
}: Pick<PageProps<"/[lang]/school-life">, "params">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { schoolLifePage } = await getDictionary(lang);
  return { title: schoolLifePage.metaTitle, description: schoolLifePage.description };
}

// Under the header and the day's line, which both stay on screen.
const sectionClassName = "scroll-mt-[8.75rem]! lg:scroll-mt-[9.25rem]!";
const detail = "max-w-[32rem] text-lg leading-relaxed font-medium";

type PhotoProps = { src: StaticImageData; alt: string; sizes: string; className: string; focusClassName?: string };

/** A photo in its frame, which opens like a train window as it comes up the screen. */
function Photo({ src, alt, sizes, className, focusClassName = "" }: PhotoProps) {
  return (
    <Arrive className={`arrive-window relative overflow-hidden rounded-[var(--radius-sign)] bg-navy ${className}`}>
      <Image src={src} alt={alt} fill placeholder="blur" sizes={sizes} className={`object-cover ${focusClassName}`} />
    </Arrive>
  );
}

type PlaceProps = Omit<PhotoProps, "alt" | "className"> & {
  place: { title: string; text: string; alt: string };
  /** The photo's shape. */
  ratio: string;
  className?: string;
};

/** Somewhere a lesson takes place: its photo, its name and what happens there. */
function Place({ place, ratio, className = "", ...photo }: PlaceProps) {
  return (
    <div className={className}>
      <Photo {...photo} alt={place.alt} className={ratio} />
      <h3 className="mt-4 text-station">{place.title}</h3>
      <p className={`mt-1.5 ${detail}`}>{place.text}</p>
    </div>
  );
}

/**
 * School life as one day, from the morning bus to the trips. The line under the header follows it. The
 * ground goes with the day: white in the morning, yellow at the break, navy in the afternoon.
 * The texts are the school's own (ims.edu.gr, "Η ζωή στο σχολείο"), shortened; the photos are too.
 */
export default async function SchoolLifePage({ params }: PageProps<"/[lang]/school-life">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const { schoolLifePage: day } = await getDictionary(lang);
  const { morning, class: lessons, break: pause, afternoon, away } = day;
  const { places } = lessons;
  const [titleFirst, titleSecond] = day.title.split("\n");
  const moments = [
    { id: "morning", name: morning.name },
    { id: "class", name: lessons.name },
    { id: "break", name: pause.name },
    { id: "afternoon", name: afternoon.name },
    { id: "away", name: away.name },
  ];

  return (
    <main id="main">
      {/* The day opens on the buses: beside the words from 1024px, under them on smaller screens. */}
      <div className="relative bg-navy text-white">
        <div className="wrap pt-10 pb-8 lg:grid lg:min-h-[32rem] lg:grid-cols-12 lg:items-center lg:py-16">
          <div className="lg:col-span-5">
            <h1 className="text-display">
              {titleFirst} <span className="block text-gold">{titleSecond}</span>
            </h1>
            <p className="mt-5 max-w-[26rem] text-lead">{day.intro}</p>
          </div>
        </div>
        <div className="relative h-[17rem] sm:h-[24rem] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[56%]">
          <Image
            src={buses}
            alt={day.busesAlt}
            fill
            preload
            placeholder="blur"
            sizes="(min-width: 1024px) 56vw, 100vw"
            className="object-cover object-[60%_50%]"
          />
        </div>
      </div>

      <DayLine label={day.dayLabel} moments={moments} />

      <section id="morning" aria-labelledby="morning-heading" className={`${sectionClassName} bg-white pt-16 lg:pt-24`}>
        <div className="wrap grid items-center gap-x-16 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 id="morning-heading" className="text-title">
              {morning.title}
            </h2>
            <p className="mt-4 max-w-[32rem] text-lead font-medium">{morning.text}</p>
            <h3 className="mt-10 text-station">{morning.uniform.title}</h3>
            <p className={`mt-2 ${detail}`}>{morning.uniform.text}</p>
          </div>
          <Photo
            src={uniform}
            alt={morning.uniform.alt}
            sizes="(min-width: 1280px) 570px, (min-width: 1024px) 45vw, 90vw"
            className="aspect-[3/2] lg:col-span-6"
            focusClassName="object-[30%_40%]"
          />
        </div>
      </section>

      <section id="class" aria-labelledby="class-heading" className={`${sectionClassName} bg-white py-20 lg:py-28`}>
        <div className="wrap">
          <h2 id="class-heading" className="text-title">
            {lessons.title}
          </h2>
          {/* Two columns that start at different heights, as a walk from room to room. */}
          <div className="mt-10 grid gap-x-12 gap-y-12 lg:grid-cols-12 lg:gap-y-16">
            <div className="space-y-12 lg:col-span-7 lg:space-y-16">
              <Place
                place={places.library}
                src={library}
                sizes="(min-width: 1280px) 680px, (min-width: 1024px) 55vw, 90vw"
                ratio="aspect-[3/2]"
                focusClassName="object-[45%_55%]"
              />
              <Place
                place={places.outdoor}
                src={beachLesson}
                sizes="(min-width: 1280px) 580px, (min-width: 1024px) 45vw, 90vw"
                ratio="aspect-[4/3]"
                focusClassName="object-[50%_70%]"
                className="lg:ml-24"
              />
            </div>
            <div className="space-y-12 lg:col-span-5 lg:mt-40 lg:space-y-16">
              <Place
                place={places.science}
                src={science}
                sizes="(min-width: 1280px) 470px, (min-width: 1024px) 38vw, 90vw"
                ratio="aspect-[4/3] lg:aspect-[4/5]"
                focusClassName="object-[42%_50%]"
              />
              <Place
                place={places.makerspace}
                src={makerspace}
                sizes="(min-width: 1280px) 470px, (min-width: 1024px) 38vw, 90vw"
                ratio="aspect-[4/3]"
                focusClassName="object-[62%_55%]"
              />
            </div>
            <div className="grid items-center gap-x-12 gap-y-4 lg:col-span-12 lg:grid-cols-12">
              <Photo
                src={imacLab}
                alt={places.computers.alt}
                sizes="(min-width: 1280px) 785px, (min-width: 1024px) 62vw, 90vw"
                className="aspect-[3/2] sm:aspect-[21/9] lg:col-span-8"
                focusClassName="object-[50%_60%]"
              />
              <div className="lg:col-span-4">
                <h3 className="text-station">{places.computers.title}</h3>
                <p className={`mt-1.5 ${detail}`}>{places.computers.text}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="break" aria-labelledby="break-heading" className={`${sectionClassName} relative bg-gold`}>
        <div className="relative h-[17rem] sm:h-[24rem] lg:absolute lg:inset-y-0 lg:left-0 lg:h-auto lg:w-1/2">
          <Image
            src={lounge}
            alt={pause.alt}
            fill
            placeholder="blur"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-[60%_60%]"
          />
        </div>
        <div className="wrap grid lg:grid-cols-12">
          <div className="py-14 lg:col-span-5 lg:col-start-8 lg:py-28">
            <h2 id="break-heading" className="text-title">
              {pause.title}
            </h2>
            <p className="mt-4 text-lead font-medium">{pause.text}</p>
            <h3 className="mt-10 text-station">{pause.support.title}</h3>
            <p className={`mt-2 ${detail}`}>{pause.support.text}</p>
          </div>
        </div>
      </section>

      <section
        id="afternoon"
        aria-labelledby="afternoon-heading"
        className={`${sectionClassName} bg-navy py-20 text-white lg:py-28`}
      >
        <div className="wrap">
          <div className="grid items-center gap-x-16 gap-y-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 id="afternoon-heading" className="text-title">
                {afternoon.title}
              </h2>
              <p
                data-numeric
                className="mt-8 text-[clamp(2.75rem,1.4rem+6vw,6rem)] leading-none font-bold tracking-[-0.02em] whitespace-nowrap text-gold"
              >
                {afternoon.hours}
              </p>
              <div className="mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2">
                {afternoon.groups.map(({ title, text }) => (
                  <div key={title}>
                    <h3 className="text-station">{title}</h3>
                    <p className={`mt-2 ${detail}`}>{text}</p>
                  </div>
                ))}
              </div>
            </div>
            <Photo
              src={robotics}
              alt={afternoon.alt}
              sizes="(min-width: 1280px) 460px, (min-width: 1024px) 38vw, 90vw"
              className="aspect-[4/3] lg:col-span-5 lg:aspect-square"
              focusClassName="object-[40%_50%]"
            />
          </div>

          {/* What has no hours of its own. */}
          <div className="mt-14 grid items-center gap-x-16 gap-y-10 lg:mt-20 lg:grid-cols-12">
            <Photo
              src={basketball}
              alt={afternoon.moreAlt}
              sizes="(min-width: 1280px) 570px, (min-width: 1024px) 45vw, 90vw"
              className="aspect-[4/3] lg:col-span-6"
              focusClassName="object-[30%_50%]"
            />
            <ul className="divide-y-2 divide-white/25 border-y-2 border-white/25 lg:col-span-6">
              {afternoon.more.map(({ title, text }) => (
                <li key={title} className="py-6">
                  <h3 className="text-station">{title}</h3>
                  <p className={`mt-1.5 ${detail}`}>{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="away" aria-labelledby="away-heading" className={`${sectionClassName} bg-white py-20 lg:py-28`}>
        <div className="wrap">
          <h2 id="away-heading" className="text-title">
            {away.title}
          </h2>
          <p className="mt-4 max-w-[36rem] text-lead font-medium">{away.text}</p>

          {/* Where the trips go, as stops: across from 1024px, down on smaller screens. */}
          <Arrive as="ol" className="arrive-steps relative mt-12 grid gap-y-5 lg:mt-14 lg:grid-cols-5 lg:gap-x-6">
            <span
              aria-hidden="true"
              className="arrive-line absolute top-[1.125rem] right-0 left-0 hidden h-[var(--spacing-line)] -translate-y-1/2 bg-gold lg:block"
            />
            {away.stops.map(({ name, note }, index) => (
              <li
                key={name}
                className="group relative flex gap-5 lg:block"
                style={{ "--stop": index } as CSSProperties}
              >
                {/* On a phone each stop brings its own piece of the line, down to the next one. */}
                <span
                  aria-hidden="true"
                  className="absolute top-[1.125rem] -bottom-10 left-[1.125rem] w-[var(--spacing-line)] -translate-x-1/2 bg-gold group-last:hidden lg:hidden"
                />
                <span
                  aria-hidden="true"
                  className="arrive-stop relative block size-9 shrink-0 rounded-full border-[3px] border-navy bg-gold [--stop-to:var(--color-gold)]"
                />
                <div className="pt-0.5 lg:pt-4">
                  <h3 className="text-station">{name}</h3>
                  {note && <p className={`mt-1 ${detail}`}>{note}</p>}
                </div>
              </li>
            ))}
          </Arrive>

          <div className="mt-14 grid items-end gap-x-12 gap-y-10 lg:mt-20 lg:grid-cols-12">
            <Photo
              src={schoolTrip}
              alt={away.alt}
              sizes="(min-width: 1280px) 680px, (min-width: 1024px) 55vw, 90vw"
              className="aspect-[4/3] lg:col-span-7"
              focusClassName="object-[50%_40%]"
            />
            <div className="lg:col-span-5">
              <h3 className="text-station">{away.camp.title}</h3>
              <p
                data-numeric
                className="mt-3 text-[clamp(2.25rem,1.9rem+1.3vw,2.875rem)] leading-none font-bold tracking-[-0.015em] whitespace-nowrap"
              >
                {away.camp.hours}
              </p>
              <p className={`mt-4 ${detail}`}>{away.camp.text}</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
