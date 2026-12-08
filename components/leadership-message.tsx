import Image from "next/image";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { Eyebrow } from "@/components/ui";
import ioannis from "@/public/images/school/director-ioannis-dimitrellos.jpg";
import konstantina from "@/public/images/school/director-konstantina-valsamidou-dimitrellou.jpg";
import emblem from "@/public/images/school/building-emblem.jpg";

// In the same order as dict.leaders.
const portraits = [ioannis, konstantina];

type LeadershipMessageProps = {
  dict: Dictionary["message"];
  emblem: Dictionary["about"]["mission"];
};

/** The directors' message, opened by the school's motto, next to the emblem on the building. */
export function LeadershipMessage({ dict, emblem: emblemText }: LeadershipMessageProps) {
  return (
    <section aria-labelledby="message-heading" className="bg-navy-deep py-16 text-white lg:py-24">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        {/* The emblem as it stands on the building: a lighthouse made of books. */}
        <figure className="hidden sm:block">
          <div className="relative aspect-[5/6] overflow-hidden rounded-[var(--radius-photo)] bg-white/10">
            <Image
              src={emblem}
              alt={emblemText.emblemAlt}
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover object-[50%_35%]"
            />
          </div>
          <figcaption className="mt-4 font-serif text-[1.0625rem] leading-relaxed text-white/70 italic">
            {emblemText.emblem}
          </figcaption>
        </figure>

        <div>
          <Eyebrow as="h2" id="message-heading" tone="dark">
            {dict.title}
          </Eyebrow>
          {/* The school's motto, in Demosthenes' own words, in Greek on either page. */}
          <figure className="mt-6">
            <blockquote lang="el" className="font-serif text-[2rem] leading-[1.2] text-balance italic sm:text-[2.5rem]">
              {dict.motto}
            </blockquote>
            <figcaption className="mt-4 text-[0.9375rem] text-white/75">
              {dict.mottoMeaning} <span className="ml-1 font-semibold text-gold">{dict.mottoAuthor}</span>
            </figcaption>
          </figure>

          <span aria-hidden="true" className="mt-8 block h-px w-12 bg-white/30" />
          <p className="mt-8 text-lg leading-relaxed text-white/80">{dict.text}</p>

          {/* The two directors who sign the message, in the order ims.edu.gr shows them. */}
          <div className="mt-8 flex items-center gap-4">
            <div className="flex -space-x-3">
              {dict.leaders.map((name, i) => (
                <div key={name} className="relative size-14 overflow-hidden rounded-full border-2 border-navy-deep bg-white/10">
                  <Image src={portraits[i]} alt="" fill placeholder="blur" sizes="56px" className="object-cover object-[50%_22%]" />
                </div>
              ))}
            </div>
            <p className="text-[0.9375rem]">
              <span className="block font-semibold">{dict.leaders.join(" · ")}</span>
              <span className="block text-white/65">{dict.signature}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
