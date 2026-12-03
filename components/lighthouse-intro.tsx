"use client";

import { useEffect, useRef } from "react";
import { InlineScript } from "@/components/inline-script";
import { playIntro } from "@/components/lighthouse-player";

const INTRO_ID = "ims-intro";
// Once per browser session.
const SEEN_KEY = "ims-intro-seen";
const MEDIA = "/videos/intro-lighthouse";
// If the page's JavaScript never arrives, the intro must not keep covering the page.
const HYDRATION_LIMIT_MS = 8000;

// The server renders the intro hidden, and this shows it before the first paint. Whoever won't see
// it gets neither a flash nor the download: the video has no address until here. It only runs on a
// full page load, so coming to the home page through the site's own links never plays it.
// "?intro=1" plays it every time, for showing it to someone.
const decisionScript = `(function(){var o=document.getElementById("${INTRO_ID}");if(!o)return;if(!/[?&]intro=1(&|$)/.test(location.search)){if(location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches||(navigator.connection&&navigator.connection.saveData))return;try{if(sessionStorage.getItem("${SEEN_KEY}"))return}catch(e){}}var v=o.querySelector("video"),f="${MEDIA}-"+(matchMedia("(orientation: portrait)").matches?"mobile":"desktop");v.poster=f+".jpg";v.src=f+".mp4";o.hidden=false;setTimeout(function(){if(!o.dataset.phase)o.hidden=true},${HYDRATION_LIMIT_MS})})()`;

type LighthouseIntroProps = {
  /** What a screen reader announces for the intro. */
  label: string;
  skipLabel: string;
};

/**
 * The school's spaces roll past faster and faster while night falls in the logo's colours, the logo
 * builds itself out of books and lights up, and the page comes out of its light.
 */
export function LighthouseIntro({ label, skipLabel }: LighthouseIntroProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay || overlay.hidden) return;
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      // Storage can be off; the intro then just plays again next time.
    }
    return playIntro(overlay);
  }, []);

  return (
    <>
      {/* "hidden" always stays true for React: the script above and playIntro change it on the
          element itself. As wide as the window with its scrollbar, so nothing moves when the page
          gets its scrollbar back. */}
      <div
        id={INTRO_ID}
        ref={overlayRef}
        hidden
        role="dialog"
        aria-modal="true"
        aria-label={label}
        suppressHydrationWarning
        className="fixed inset-y-0 left-0 z-[100] w-screen touch-none overflow-hidden overscroll-none bg-[#1a2553] data-[phase=leaving]:pointer-events-none data-[phase=leaving]:bg-transparent data-[phase=opening]:bg-transparent data-[phase=skipped]:pointer-events-none"
      >
        <video
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          aria-hidden="true"
          suppressHydrationWarning
          className="absolute inset-0 h-full w-full bg-[#b9b0a4] object-cover [&::-webkit-media-controls-start-playback-button]:hidden"
        />

        <canvas aria-hidden="true" className="absolute inset-0 h-full w-full" />

        <button
          type="button"
          className="absolute right-4 bottom-[max(1.4rem,calc(env(safe-area-inset-bottom)+0.75rem))] inline-flex h-11 cursor-pointer items-center rounded-full border border-white/70 bg-[#1a2553]/60 px-5 text-sm font-medium tracking-[0.04em] text-white transition-colors hover:bg-[#1a2553] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white in-data-[phase=leaving]:hidden in-data-[phase=opening]:hidden sm:right-6 sm:bottom-7"
        >
          {skipLabel}
        </button>
      </div>
      <InlineScript html={decisionScript} />
    </>
  );
}
