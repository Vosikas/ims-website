import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { ArrowRightIcon } from "@/components/icons";
import { button, Eyebrow } from "@/components/ui";
import { polytonic } from "@/lib/polytonic";
import heroImage from "@/public/images/school/building-facade.jpg";

type HeroProps = {
  dict: Dictionary["hero"];
  motto: Pick<Dictionary["message"], "motto" | "mottoAuthor">;
  contactHref: string;
};

/** The start of the home page: what the school is, two ways on, and the building with the school's motto. */
export function Hero({ dict, motto, contactHref }: HeroProps) {
  return (
    <section aria-labelledby="hero-heading" className="bg-paper">
      <div className="wrap grid items-center gap-10 pb-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 lg:py-20">
        <div className="relative lg:order-last">
          <div className="relative -mx-5 aspect-[3/2] overflow-hidden sm:mx-0 sm:mt-8 sm:rounded-[var(--radius-photo)] lg:mt-0 lg:aspect-[6/5]">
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

          {/* The motto beside the building: over the photo's lower edge, and out into the gap on a wide screen. */}
          <figure className="relative z-10 -mt-10 max-w-[25rem] rounded-[var(--radius-card)] bg-navy-deep px-6 py-5 text-white shadow-lift sm:-mt-14 sm:ml-6 lg:absolute lg:bottom-8 lg:-left-10 lg:mt-0 lg:ml-0 lg:max-w-[23rem]">
            <blockquote lang="el" className={`${polytonic.className} text-[1.625rem] leading-[1.2] whitespace-pre-line italic lg:text-[1.75rem]`}>
              {motto.motto}
            </blockquote>
            <figcaption className="mt-3 text-sm font-semibold text-gold">{motto.mottoAuthor}</figcaption>
          </figure>
        </div>

        <div data-after-intro>
          <Eyebrow>{dict.eyebrow}</Eyebrow>
          <h1
            id="hero-heading"
            className="mt-5 font-serif text-[2.75rem] leading-[1.05] font-normal tracking-[-0.01em] whitespace-pre-line text-navy sm:text-[3.5rem] lg:text-[4rem]"
          >
            {dict.tagline}
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-ink-2">{dict.lead}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={contactHref} className={button.primary}>
              {dict.visit}
              <ArrowRightIcon />
            </Link>
            <Link href="#pathways" className={button.outline}>
              {dict.programmes}
            </Link>
          </div>

          <dl className="mt-10 grid max-w-[34rem] grid-cols-4 gap-4 border-t border-line pt-6">
            {dict.facts.map(({ value, label }) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="mt-1 text-sm leading-snug text-ink-2">{label}</dt>
                <dd className="font-serif text-[1.625rem] leading-none text-navy">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
