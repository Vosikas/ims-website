import Image, { type StaticImageData } from "next/image";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { Arrive } from "@/components/arrive";
import { ArrowLink, SectionHead } from "@/components/ui";
import entrance from "@/public/images/campus/entrance.jpg";
import labConversation from "@/public/images/campus/lab-conversation.jpg";
import library from "@/public/images/campus/library.jpg";
import makerspace from "@/public/images/campus/makerspace.jpg";
import team from "@/public/images/campus/team.jpg";

type CampusDict = Dictionary["campus"];

type Photo = {
  id: keyof CampusDict["items"];
  image: StaticImageData;
  /** The entrance is the large one, two cells wide and two high. */
  large?: boolean;
  /** Keeps the subject in frame when the cell crops the photo. */
  focusClassName: string;
};

const photos: Photo[] = [
  { id: "entrance", image: entrance, large: true, focusClassName: "object-[30%_22%]" },
  { id: "library", image: library, focusClassName: "object-[45%_70%]" },
  { id: "lab", image: labConversation, focusClassName: "object-[55%_40%]" },
  { id: "makerspace", image: makerspace, focusClassName: "object-[62%_55%]" },
  { id: "team", image: team, focusClassName: "object-[50%_45%]" },
];

type CampusGalleryProps = {
  dict: CampusDict;
  schoolLife: { label: string; href: string };
};

export function CampusGallery({ dict, schoolLife }: CampusGalleryProps) {
  return (
    <section id="campus" aria-labelledby="campus-heading" className="bg-white py-20 lg:py-28">
      <div className="wrap">
        <SectionHead
          id="campus-heading"
          title={dict.title}
          intro={dict.intro}
          more={<ArrowLink href={schoolLife.href}>{schoolLife.label}</ArrowLink>}
        />

        <ul className="mt-12 grid auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] lg:grid-cols-4 lg:gap-4">
          {photos.map(({ id, image, large, focusClassName }) => (
            <Arrive
              as="li"
              key={id}
              className={`arrive-settle relative overflow-hidden rounded-[var(--radius-sign)] bg-navy ${large ? "col-span-2 row-span-2" : ""}`}
            >
              <figure className="h-full">
                <Image
                  src={image}
                  alt={dict.items[id].alt}
                  fill
                  placeholder="blur"
                  sizes={large ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                  className={`object-cover ${focusClassName}`}
                />
                {/* A station's name plate, in the corner, clear of the faces. */}
                <figcaption className="absolute bottom-0 left-0 rounded-tr-[var(--radius-sign)] bg-navy px-3 py-1.5 text-sm font-bold text-white">
                  {dict.items[id].caption}
                </figcaption>
              </figure>
            </Arrive>
          ))}
        </ul>
      </div>
    </section>
  );
}
