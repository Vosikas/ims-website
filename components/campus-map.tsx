"use client";

import Image from "next/image";
import { type CSSProperties, useState } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { ArrowUpRightIcon, MailIcon } from "@/components/icons";
import type { Campus, CampusId } from "@/lib/campuses";
import drawing from "@/public/images/map/campuses.svg";

/*
 * The neighbourhood, drawn by us from OpenStreetMap's data (which asks for the credit below the map):
 * nothing loads from Google, so there is no consent to ask for. These are the drawing's edges in
 * degrees. It is straight in both directions, so a place's spot on it is a plain share of its size,
 * and a building that moves needs only its new position in lib/campuses.ts.
 */
const edge = { north: 37.9185, south: 37.896, west: 23.702, east: 23.75 };

const spot = ({ lat, lon }: Campus["position"]): CSSProperties => ({
  left: `${((lon - edge.west) / (edge.east - edge.west)) * 100}%`,
  top: `${((edge.north - lat) / (edge.north - edge.south)) * 100}%`,
});

const places = {
  sea: { lat: 37.8992, lon: 23.7092 },
  avenue: { lat: 37.90775, lon: 23.7318 },
  metro: { lat: 37.9030265, lon: 23.7457 },
};

/** Which side of its stop a building's name goes, so that the names keep clear of each other. */
const plate: Record<CampusId, string> = {
  earlyYears: "bottom-9 -left-6",
  primary: "bottom-9 -right-6",
  middleHigh: "top-9 left-1/2 -translate-x-1/2",
};

/**
 * The drawing's place in its frame: wide enough for the three stops and never shorter than the frame,
 * with the middle of the three stops (59% across, 52% down) where the frame has room for them.
 */
const sheet =
  "absolute top-1/2 left-1/2 aspect-[1600/951] w-[max(min(190cqw,78rem),176cqh)] -translate-x-[59%] -translate-y-[52%] xl:left-[49%] xl:w-[max(152cqw,176cqh)]";

type CampusMapProps = {
  campuses: Campus[];
  contact: Pick<Dictionary["contact"], "title" | "lead" | "labels" | "map" | "campuses">;
};

/**
 * The top of the contact page: the three buildings as stops on the map, and how to reach each one:
 * beside the map from 1280px, under it on smaller screens. Pointing at either side lights the other. The list says everything the map shows, so the
 * map is hidden from screen readers and the keyboard goes through the list alone.
 */
export function CampusMap({ campuses, contact }: CampusMapProps) {
  const [lit, setLit] = useState<CampusId>("middleHigh");
  const { labels, map } = contact;

  const pick = (id: CampusId) => {
    setLit(id);
    // Beside the map the row is already on screen, and nothing moves. On a phone it is further down.
    document.getElementById(`campus-${id}`)?.scrollIntoView({ block: "nearest" });
  };

  return (
    <div className="relative overflow-hidden bg-navy text-white">
      <div className="pointer-events-none relative z-10 wrap pt-10 xl:grid xl:grid-cols-12 xl:pt-14 xl:pb-8">
        <div className="pointer-events-auto xl:col-span-5">
          <h1 className="text-title">{contact.title}</h1>
          <p className="mt-3 text-lead">{contact.lead}</p>
        </div>
      </div>

      <div className="relative mt-8 h-[21rem] overflow-hidden [container-type:size] sm:h-[28rem] xl:absolute xl:inset-y-0 xl:right-0 xl:mt-0 xl:h-auto xl:w-[66%]">
        {/* Beside the list the streets fade out under it. The stops are a layer above, so they don't. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 xl:[mask-image:linear-gradient(to_right,transparent,#000_22%)]"
        >
          <div className={sheet}>
            <Image src={drawing} alt="" fill unoptimized priority />
            <span className="absolute text-[0.9375rem] whitespace-nowrap" style={spot(places.sea)}>
              {map.sea}
            </span>
          </div>
        </div>
        <div aria-hidden="true" className={sheet}>
          <span
            className="absolute -translate-y-1/2 -rotate-[7deg] text-[0.875rem] leading-none whitespace-nowrap"
            style={spot(places.avenue)}
          >
            {map.avenue}
          </span>
          <span
            className="absolute hidden -translate-x-full -translate-y-1/2 items-center gap-2 text-[0.875rem] whitespace-nowrap min-[90rem]:flex"
            style={spot(places.metro)}
          >
            {map.metro}
            <span className="size-3.5 rounded-full border-[3px] border-white bg-navy" />
          </span>

          {campuses.map(({ id, position }, index) => (
            <div
              key={id}
              className={`map-stop absolute ${lit === id ? "z-10" : ""}`}
              style={{ ...spot(position), "--stop": index } as CSSProperties}
            >
              <button
                type="button"
                tabIndex={-1}
                onClick={() => pick(id)}
                onPointerEnter={(event) => event.pointerType === "mouse" && setLit(id)}
                className={`absolute flex size-11 -translate-1/2 cursor-pointer items-center justify-center rounded-full border-4 border-navy text-lg font-extrabold text-navy transition-[background-color,scale,box-shadow] duration-200 ${
                  lit === id
                    ? "scale-125 bg-gold shadow-[0_0_0_4px_var(--color-gold)]"
                    : "bg-white shadow-[0_0_0_3px_#fff]"
                }`}
              >
                {index + 1}
              </button>
              <span
                className={`pointer-events-none absolute hidden rounded-[var(--radius-sign)] px-3 py-1.5 text-[0.9375rem] leading-tight font-bold whitespace-nowrap text-navy transition-colors duration-200 lg:block ${
                  plate[id]
                } ${lit === id ? "bg-gold" : "bg-white"}`}
              >
                {contact.campuses[id].name}
              </span>
            </div>
          ))}
        </div>
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute right-3 bottom-2 text-[0.875rem] hover:text-gold"
        >
          © OpenStreetMap
        </a>
      </div>

      <div className="pointer-events-none relative z-10 wrap pt-4 pb-12 xl:grid xl:grid-cols-12 xl:pt-0 xl:pb-16">
        <ul className="pointer-events-auto lg:max-xl:grid lg:max-xl:grid-cols-3 lg:max-xl:gap-x-8 xl:col-span-5">
          {campuses.map((campus, index) => {
            const { id, phone, phoneDisplay, email, hours, mapLink } = campus;
            const text = contact.campuses[id];
            return (
              <li
                key={id}
                id={`campus-${id}`}
                onPointerEnter={(event) => event.pointerType === "mouse" && setLit(id)}
                onFocus={() => setLit(id)}
                className="flex scroll-mb-6 gap-5 border-t-2 border-white/25 py-5 last:border-b-2 lg:max-xl:last:border-b-0"
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[1.0625rem] leading-none font-extrabold text-navy transition-colors duration-200 ${
                    lit === id ? "bg-gold" : "bg-white"
                  }`}
                >
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <h2 className="text-lg leading-tight font-bold">{text.name}</h2>
                  <a
                    href={`tel:+30${phone}`}
                    data-numeric
                    className={`mt-1 block w-fit text-[2.125rem] leading-tight font-bold tracking-[-0.01em] transition-colors duration-200 hover:text-gold ${
                      lit === id ? "text-gold" : ""
                    }`}
                  >
                    <span className="sr-only">{labels.phone}: </span>
                    {phoneDisplay}
                  </a>
                  <p className="mt-1 text-[0.9375rem]">
                    <span className="sr-only">{labels.address}: </span>
                    {text.address.replace("\n", ", ")}
                    <span aria-hidden="true">&nbsp;· </span>
                    <span className="sr-only">, {labels.hours}: </span>
                    <span data-numeric className="whitespace-nowrap">
                      {hours}
                    </span>
                  </p>
                  <p className="mt-1 flex flex-wrap gap-x-6 text-[0.9375rem] font-semibold">
                    <a href={`mailto:${email}`} className="inline-flex items-center gap-2 py-1 hover:text-gold">
                      <MailIcon className="size-[1.125rem]" />
                      {email}
                    </a>
                    <a
                      href={mapLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 py-1 hover:text-gold"
                    >
                      {labels.directions}
                      <span className="sr-only">
                        {" "}
                        {labels.inGoogleMaps}: {text.name}
                      </span>
                      <ArrowUpRightIcon className="size-4" />
                    </a>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
