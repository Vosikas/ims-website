"use client";

import { useState } from "react";
import { MapPinIcon } from "@/components/icons";

type MapEmbedProps = {
  src: string;
  title: string;
  note: string;
  button: string;
};

/**
 * A Google map that loads only when asked: until then Google gets no visit and sets no cookies,
 * and the page stays light.
 */
export function MapEmbed({ src, title, note, button }: MapEmbedProps) {
  const [shown, setShown] = useState(false);

  if (shown) {
    return (
      <iframe
        src={src}
        title={title}
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="absolute inset-0 size-full border-0"
      />
    );
  }

  return (
    <div className="absolute inset-0 grid place-items-center p-5">
      <div className="rounded-[var(--radius-sign)] bg-white px-5 py-4 text-center">
        <p className="text-sm text-navy">{note}</p>
        <button
          type="button"
          onClick={() => setShown(true)}
          className="mt-3 inline-flex h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-sign)] border-2 border-navy px-4 text-[0.9375rem] font-bold hover:bg-navy hover:text-white"
        >
          <MapPinIcon className="size-[1.125rem]" />
          {button}
        </button>
      </div>
    </div>
  );
}
