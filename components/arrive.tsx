"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

type ArriveProps = ComponentPropsWithoutRef<"div"> & { as?: "div" | "ul" | "ol" | "li" };

/**
 * Plays the drawings inside it once, from start to finish, when it comes up the screen (globals.css,
 * "Arrivals"). It never follows the scroll, so nobody stops to read and finds a drawing half made.
 *
 * The page arrives with every drawing finished. Only what is still below the screen is wound back to
 * its start, so nothing flashes, and without JavaScript or with reduced motion all of it just stands.
 */
export function Arrive({ as = "div", ...props }: ArriveProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || node.getBoundingClientRect().top < window.innerHeight) return;

    node.dataset.arrive = "waiting";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        node.dataset.arrive = "here";
        observer.disconnect();
      },
      // It starts a little above the bottom edge. The top has no edge, so what a jump down the page
      // passes over plays too, and is finished by the time somebody scrolls back up to it.
      { rootMargin: "1000000px 0px -10% 0px" },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      delete node.dataset.arrive;
    };
  }, []);

  // The four tags take the same props here; the cast only picks one of them for the types.
  const Tag = as as "div";
  return <Tag ref={ref} {...props} />;
}
