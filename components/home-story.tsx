import Image from "next/image";
import type { CSSProperties } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { Arrive } from "@/components/arrive";
import { Stop } from "@/components/ui";
import emblem from "@/public/images/school/building-emblem.jpg";

const pillarIds = ["academicExcellence", "supportiveCommunity", "internationalPerspective", "holisticDevelopment"] as const;

/**
 * The school's own story, as a line of its four dates from 1922, then what it sets out to do and the
 * four things it holds to. The id stays "about", where the footer's link points.
 */
export function HomeStory({ dict }: { dict: Dictionary }) {
  const { about, pillars, story } = dict;

  return (
    <section id="about" aria-labelledby="story-heading" className="bg-white py-20 lg:py-28">
      <div className="wrap">
        <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12">
          <h2 id="story-heading" className="text-title lg:col-span-6">
            {story.title}
          </h2>
          <p className="self-end text-lead text-navy lg:col-span-6">{about.campuses}</p>
        </div>

        {/* A hundred years as a line, oldest first. Across from 1024px, down on smaller screens. */}
        <Arrive as="ol" className="arrive-steps relative mt-14 grid gap-y-10 lg:mt-20 lg:grid-cols-4 lg:gap-x-10">
          <span
            aria-hidden="true"
            className="arrive-line absolute top-[calc(var(--spacing-stop)/2)] bottom-0 left-[calc(var(--spacing-stop)/2)] w-[var(--spacing-line)] -translate-x-1/2 bg-gold lg:top-[calc(4.5rem+var(--spacing-stop)/2)] lg:right-0 lg:bottom-auto lg:left-0 lg:h-[var(--spacing-line)] lg:w-auto lg:translate-x-0 lg:-translate-y-1/2"
          />
          {about.history.items.map(({ year, text }, index) => (
            <li key={year} className="relative pl-12 sm:pl-16 lg:pl-0" style={{ "--stop": index } as CSSProperties}>
              <time
                dateTime={year}
                className="block text-[2.5rem] leading-none font-bold tracking-[-0.01em] lg:h-[4.5rem] lg:text-[3.5rem]"
              >
                {year}
              </time>
              <Stop
                lit
                className="arrive-stop absolute top-[0.55rem] left-0 [--stop-to:var(--color-gold)] lg:static lg:mt-0"
              />
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-navy lg:mt-6">{text}</p>
            </li>
          ))}
        </Arrive>

        <div className="mt-20 grid gap-x-12 gap-y-12 border-t-2 border-navy pt-12 lg:mt-28 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h3 className="text-station">{about.mission.title}</h3>
            <p className="mt-4 text-[1.0625rem] leading-relaxed text-navy">{about.mission.text}</p>
          </div>
          <ul aria-label={pillars.label} className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-7">
            {pillarIds.map((id) => (
              <li key={id}>
                <h3 className="text-lg font-bold">{pillars.items[id].title}</h3>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-navy">{pillars.items[id].description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/**
 * The directors' message, opened by the school's motto, next to the emblem on the building. No
 * portraits: the directors asked for their photos to stay off the site.
 */
export function HomeMessage({ dict }: { dict: Dictionary }) {
  const { message, about, story } = dict;

  return (
    <section aria-labelledby="message-heading" className="bg-navy-deep py-20 text-white lg:py-28">
      <div className="wrap grid items-start gap-x-12 gap-y-12 lg:grid-cols-12">
        {/* The emblem as it stands on the building: a lighthouse made of books. */}
        <figure className="lg:col-span-5">
          <Arrive className="arrive-settle relative aspect-[4/5] overflow-hidden rounded-[var(--radius-sign)] bg-navy">
            <Image
              src={emblem}
              alt={about.mission.emblemAlt}
              fill
              placeholder="blur"
              sizes="(min-width: 1280px) 470px, (min-width: 1024px) 40vw, 90vw"
              className="object-cover object-[50%_35%]"
            />
          </Arrive>
          <figcaption className="mt-5">
            <span className="block text-lg font-bold">{story.emblemTitle}</span>
            <span className="mt-1.5 block text-[0.9375rem] leading-relaxed text-white">{about.mission.emblem}</span>
          </figcaption>
        </figure>

        <div className="lg:col-span-7 lg:pt-4">
          <h2 id="message-heading" className="text-station">
            {message.title}
          </h2>
          {/* The school's motto, in Demosthenes' own words and polytonic spelling, in Greek on either page. */}
          <figure className="mt-8">
            <blockquote
              lang="el"
              className="font-serif text-[1.875rem] leading-[1.3] whitespace-pre-line text-gold italic sm:text-[2.625rem]"
            >
              {message.motto}
            </blockquote>
            <figcaption className="mt-4 text-[0.9375rem] text-white">
              {message.mottoMeaning} <span className="ml-1 font-semibold text-white">{message.mottoAuthor}</span>
            </figcaption>
          </figure>

          <p className="mt-10 font-serif text-[1.1875rem] leading-[1.75] text-white">{message.text}</p>

          <p className="mt-8 text-[0.9375rem]">
            <span className="block font-semibold">{message.leaders.join(" · ")}</span>
            <span className="block text-white">{message.signature}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
