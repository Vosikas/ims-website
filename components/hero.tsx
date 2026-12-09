import Image from "next/image";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { polytonic } from "@/lib/polytonic";
import heroImage from "@/public/images/school/building-facade.jpg";

type HeroProps = {
  dict: Dictionary["hero"];
  motto: Pick<Dictionary["message"], "motto" | "mottoAuthor">;
};

/**
 * The start of the home page: the school in two sentences and four facts, and the building with the
 * school's motto. On a wide screen the building fills the right half, from the header to the next section.
 */
export function Hero({ dict, motto }: HeroProps) {
  // Two sentences, one per line: the second in italic.
  const [first, second] = dict.tagline.split("\n");

  return (
    <section aria-labelledby="hero-heading" className="relative bg-paper">
      <div className="relative lg:absolute lg:inset-y-0 lg:right-0 lg:left-1/2">
        <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:absolute lg:inset-0 lg:aspect-auto">
          <Image
            src={heroImage}
            alt={dict.alt}
            fill
            preload
            placeholder="blur"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-[50%_30%]"
          />
        </div>

        {/* The motto over the photo's lower edge, and on a wide screen half out into the paper beside it. */}
        <figure className="relative z-10 mx-5 -mt-12 max-w-[24rem] rounded-[var(--radius-card)] bg-navy-deep px-6 py-5 text-white shadow-lift sm:mx-8 sm:-mt-16 lg:absolute lg:bottom-14 lg:-left-12 lg:m-0">
          <blockquote lang="el" className={`${polytonic.className} text-[1.625rem] leading-[1.2] whitespace-pre-line italic lg:text-[1.75rem]`}>
            {motto.motto}
          </blockquote>
          <figcaption className="mt-3 text-sm font-semibold text-gold">{motto.mottoAuthor}</figcaption>
        </figure>
      </div>

      <div className="wrap grid lg:min-h-[clamp(36rem,calc(100svh-4.75rem),50rem)] lg:grid-cols-2">
        <div data-after-intro className="flex flex-col pt-10 pb-14 sm:pt-12 lg:py-14 lg:pr-20">
          <div className="lg:my-auto">
            <h1
              id="hero-heading"
              className="font-serif text-[2.75rem] leading-[1.04] font-normal tracking-[-0.015em] text-balance text-navy sm:text-[3.5rem] lg:text-[clamp(3.5rem,4.6vw,4.5rem)]"
            >
              <span className="block">{first}</span>
              {second && <span className="block italic">{second}</span>}
            </h1>
            <p className="mt-7 max-w-[32rem] text-lg leading-relaxed text-pretty text-ink-2 lg:text-[1.1875rem]">{dict.lead}</p>
          </div>

          <dl className="mt-12 grid max-w-[32rem] grid-cols-4 border-t border-navy/15 pt-5 lg:max-w-none">
            {dict.facts.map(({ value, label }) => (
              <div key={label} className="flex flex-col-reverse justify-end border-l border-line pl-3 first:border-l-0 first:pl-0 sm:pl-5">
                <dt className="mt-1.5 text-sm leading-snug text-ink-2">{label}</dt>
                <dd className="font-serif text-[1.75rem] leading-none text-navy tabular-nums lg:text-[2rem]">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
