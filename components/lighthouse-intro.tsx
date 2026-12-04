"use client";

import { useEffect, useRef } from "react";
import { InlineScript } from "@/components/inline-script";
import { playIntro } from "@/components/lighthouse-player";
import { warmUpScript } from "@/components/lighthouse-warm-up";

const INTRO_ID = "ims-intro";
// Once per browser session.
const SEEN_KEY = "ims-intro-seen";
const MEDIA = "/videos/intro-lighthouse";
// If the page's JavaScript never arrives, the intro must not keep covering the page.
const HYDRATION_LIMIT_MS = 5000;

// The server renders the intro hidden, and this shows it before the first paint. Whoever won't see
// it gets neither a flash nor the download: the video has no address until here. It only runs on a
// full page load, so coming to the home page through the site's own links never plays it.
// "?intro=1" plays it every time, for showing it to someone.
//
// It also starts the video, so that something moves while the page's JavaScript is still on its way;
// playIntro takes over from there. An iPhone loads only the first picture and then waits ("suspend").
// "data-waiting" is there for as long as nothing is moving. "data-alone" goes a little later, when the
// video is on the screen: until then the page stays unbuilt, so that a phone gets to the video sooner.
const openingScript = `(function () {
  var intro = document.getElementById("${INTRO_ID}");
  if (!intro) return;
  if (!/[?&]intro=1(&|$)/.test(location.search)) {
    var connection = navigator.connection || {};
    if (connection.saveData || /2g|3g/.test(connection.effectiveType)) return;
    if (location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try { if (sessionStorage.getItem("${SEEN_KEY}")) return; } catch (e) {}
  }
  try { sessionStorage.setItem("${SEEN_KEY}", "1"); } catch (e) {}

  var video = intro.querySelector("video");
  var started = false;
  function start() {
    if (started) return;
    started = true;
    video.play().catch(function () {});
  }
  video.addEventListener("canplaythrough", start);
  video.addEventListener("suspend", start);
  video.addEventListener("playing", function () { delete intro.dataset.waiting; });
  video.addEventListener("timeupdate", function () { if (video.currentTime > 0) delete intro.dataset.alone; });
  video.addEventListener("ended", function () { if (!intro.dataset.phase) intro.dataset.waiting = ""; });
  video.muted = true;
  video.src = "${MEDIA}-" + (matchMedia("(orientation: portrait)").matches ? "mobile" : "desktop") + ".mp4";

  function giveUp() { if (!intro.dataset.phase) intro.hidden = true; }
  intro.querySelector("button").addEventListener("click", giveUp);
  setTimeout(giveUp, ${HYDRATION_LIMIT_MS});
  intro.dataset.shown = performance.now();
  intro.dataset.waiting = "";
  intro.dataset.alone = "";
  intro.hidden = false;
  ${warmUpScript}
})()`;

type LighthouseIntroProps = {
  /** What a screen reader announces for the intro. */
  label: string;
  skipLabel: string;
};

/**
 * Out of plain navy, the school's spaces roll past faster and faster in the logo's colours. The logo
 * builds itself out of books and lights up, and the page comes out of its light.
 */
export function LighthouseIntro({ label, skipLabel }: LighthouseIntroProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay || overlay.hidden) return;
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
          className="absolute inset-0 h-full w-full object-cover [&::-webkit-media-controls-start-playback-button]:hidden"
        />

        {/* A distant light, for as long as nothing else is moving. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-200 in-data-waiting:opacity-100"
        >
          <span className="size-44 animate-[ims-beacon_1.3s_ease-out_0.2s_infinite_backwards] rounded-full bg-[radial-gradient(circle,#ffd769_0%,rgb(252_183_20/0.4)_28%,transparent_68%)]" />
        </div>

        <canvas aria-hidden="true" className="absolute inset-0 h-full w-full" />

        <button
          type="button"
          className="absolute right-4 bottom-[max(1.4rem,calc(env(safe-area-inset-bottom)+0.75rem))] inline-flex h-11 cursor-pointer items-center rounded-full border border-white/70 bg-[#1a2553]/60 px-5 text-sm font-medium tracking-[0.04em] text-white transition-colors hover:bg-[#1a2553] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white in-data-[phase=leaving]:hidden in-data-[phase=opening]:hidden sm:right-6 sm:bottom-7"
        >
          {skipLabel}
        </button>
      </div>
      <InlineScript html={openingScript} />
    </>
  );
}
