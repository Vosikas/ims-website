import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import { notFound } from "next/navigation";
import { Eyebrow } from "@/components/ui";
import makerspace from "@/public/images/campus/makerspace.jpg";
import court from "@/public/images/campus/court.jpg";
import basketball from "@/public/images/school/basketball.jpg";
import imacLab from "@/public/images/school/imac-lab.jpg";
import learningSupport from "@/public/images/school/learning-support.jpg";
import library from "@/public/images/school/library-reading.jpg";
import outdoorClassroom from "@/public/images/school/outdoor-classroom.jpg";
import robotics from "@/public/images/school/robotics-ipad.jpg";
import schoolTrip from "@/public/images/school/school-trip.jpg";
import science from "@/public/images/school/science-electronics.jpg";
import studentLounge from "@/public/images/school/student-lounge.jpg";
import { getDictionary, type Dictionary } from "../dictionaries";
import { hasLocale } from "../locales";

type SectionId = keyof Dictionary["schoolLifePage"]["sections"];

type Section = {
  id: SectionId;
  image: StaticImageData;
  focusClassName?: string;
};

// Texts and photos from ims.edu.gr ("Η ζωή στο σχολείο"). The places come first, large and in
// turn left and right; the everyday comes after, as cards.
const places: Section[] = [
  { id: "library", image: library, focusClassName: "object-[45%_55%]" },
  { id: "science", image: science },
  { id: "technology", image: imacLab, focusClassName: "object-[50%_60%]" },
  { id: "makerspace", image: makerspace, focusClassName: "object-[62%_55%]" },
];

const everyday: Section[] = [
  { id: "wellbeing", image: studentLounge },
  { id: "learning", image: learningSupport, focusClassName: "object-[50%_62%]" },
  { id: "sports", image: basketball, focusClassName: "object-[30%_50%]" },
  { id: "trips", image: schoolTrip, focusClassName: "object-[50%_40%]" },
  { id: "outdoor", image: outdoorClassroom },
  { id: "afterSchool", image: robotics },
];

const practicalItems = ["canteen", "uniform", "transport", "camp", "languages", "maths"] as const;

export async function generateMetadata({
  params,
}: Pick<PageProps<"/[lang]/school-life">, "params">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { schoolLifePage } = await getDictionary(lang);
  return { title: schoolLifePage.metaTitle, description: schoolLifePage.intro };
}

export default async function SchoolLifePage({ params }: PageProps<"/[lang]/school-life">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const { schoolLifePage: dict } = await getDictionary(lang);
  const jumps = [...places, ...everyday].map(({ id }) => ({ id, label: dict.sections[id].title }));

  return (
    <main id="main">
      <div className="relative isolate overflow-hidden bg-navy-deep text-white">
        <Image
          src={court}
          alt=""
          fill
          preload
          placeholder="blur"
          sizes="100vw"
          className="-z-10 object-cover opacity-45"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-deep via-navy-deep/80 to-navy-deep/20" />
        <div className="wrap py-20 lg:py-28">
          <Eyebrow tone="dark">{dict.eyebrow}</Eyebrow>
          <h1 className="mt-4 max-w-2xl font-serif text-[2.75rem] leading-[1.05] font-normal text-balance sm:text-[3.5rem]">
            {dict.title}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/80">{dict.intro}</p>
        </div>
      </div>

      <nav aria-label={dict.jump} className="border-b border-line bg-white">
        <ul className="wrap flex gap-2 overflow-x-auto py-4 [scrollbar-width:none] lg:flex-wrap">
          {jumps.map(({ id, label }) => (
            <li key={id} className="shrink-0">
              <a
                href={`#${id}`}
                className="inline-flex h-9 items-center rounded-full border border-line px-4 text-sm font-medium whitespace-nowrap hover:border-navy/40"
              >
                {label}
              </a>
            </li>
          ))}
          <li className="shrink-0">
            <a
              href="#practical"
              className="inline-flex h-9 items-center rounded-full border border-line px-4 text-sm font-medium whitespace-nowrap hover:border-navy/40"
            >
              {dict.practical.title}
            </a>
          </li>
        </ul>
      </nav>

      <div className="bg-paper py-14 lg:py-20">
        <div className="wrap space-y-14 lg:space-y-20">
          {places.map(({ id, image, focusClassName }, i) => (
            <section key={id} id={id} aria-labelledby={`${id}-heading`} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
              <div
                className={`relative aspect-[3/2] overflow-hidden rounded-[var(--radius-photo)] bg-mist ${i % 2 ? "lg:order-2" : ""}`}
              >
                <Image
                  src={image}
                  alt={dict.sections[id].alt}
                  fill
                  placeholder="blur"
                  sizes="(min-width: 1024px) 600px, 100vw"
                  className={`object-cover ${focusClassName ?? ""}`}
                />
              </div>
              <div className="max-w-[32rem]">
                <p className="text-sm font-semibold text-gold-ink">{String(i + 1).padStart(2, "0")}</p>
                <h2 id={`${id}-heading`} className="mt-2 font-serif text-[2rem] leading-tight font-medium sm:text-[2.5rem]">
                  {dict.sections[id].title}
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-ink-2">{dict.sections[id].text}</p>
              </div>
            </section>
          ))}
        </div>
      </div>

      <section aria-labelledby="everyday-heading" className="bg-mist py-14 lg:py-20">
        <div className="wrap">
          <h2 id="everyday-heading" className="font-serif text-[1.75rem] leading-tight font-medium sm:text-[2rem]">
            {dict.everyday}
          </h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {everyday.map(({ id, image, focusClassName }) => (
              <li key={id} id={id} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-white">
                <div className="relative aspect-[16/9] bg-mist">
                  <Image
                    src={image}
                    alt={dict.sections[id].alt}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
                    className={`object-cover ${focusClassName ?? ""}`}
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-semibold">{dict.sections[id].title}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">{dict.sections[id].text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="practical" aria-labelledby="practical-heading" className="bg-white py-14 lg:py-20">
        <div className="wrap">
          <h2 id="practical-heading" className="font-serif text-[1.75rem] leading-tight font-medium sm:text-[2rem]">
            {dict.practical.title}
          </h2>
          <dl className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {practicalItems.map((id) => (
              <div key={id} className="border-t-2 border-navy pt-4">
                <dt className="text-lg font-semibold">{dict.practical.items[id].title}</dt>
                <dd className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-2">{dict.practical.items[id].text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  );
}
