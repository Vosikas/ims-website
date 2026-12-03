"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { InlineScript } from "@/components/inline-script";
import { beams, books, lantern, words } from "@/components/lighthouse-paths";
import { playIntro } from "@/components/lighthouse-scene";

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

// Shapes move around a point of their own, not of the whole drawing.
const ownBox = "[transform-box:fill-box]";
const shapeClassName = `origin-bottom ${ownBox}`;

const sparks = Array.from({ length: 18 }, (_, index) => ({
  angle: index * 20 + (index % 3) * 5 - 4,
  length: 40 + ((index * 53) % 50),
}));

type LockupProps = { part: string; className: string; children: ReactNode };

function Lockup({ part, className, children }: LockupProps) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <svg
        data-part={part}
        viewBox="0 0 1160 588"
        aria-hidden="true"
        className={`w-[min(50vw,105vh)] origin-top-left overflow-visible portrait:w-[80vw] ${className}`}
      >
        {children}
      </svg>
    </div>
  );
}

type LighthouseIntroProps = {
  /** What a screen reader announces for the intro. */
  label: string;
  skipLabel: string;
};

/**
 * The school's spaces roll past faster and faster while night falls in the logo's colours, the logo
 * builds itself out of books and lights up, and its beams sweep open onto the page.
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
        className="fixed inset-y-0 left-0 z-[100] w-screen overflow-hidden data-[phase=leaving]:pointer-events-none"
      >
        <video
          data-part="video"
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          aria-hidden="true"
          suppressHydrationWarning
          className="absolute inset-0 h-full w-full bg-[#b9b0a4] object-cover"
        />

        {/* Unseen until playIntro has put each piece where it starts from. */}
        <div data-part="stage" className="absolute inset-0 opacity-0 in-data-phase:opacity-100">
          {/* The light the page appears in, and the logo as it looks once the light has reached it. */}
          <div
            data-part="light"
            className="absolute top-0 left-0 size-[32rem] origin-top-left bg-[radial-gradient(circle,#fff6d6_0%,#ffd769_10%,#fcb714_34%,#fcb714_100%)] opacity-0"
          />
          <Lockup part="logoInLight" className="opacity-0 [--ink:#1a2553]">
            <use href="#ims-intro-mark" />
          </Lockup>

          {/* Everything in the night is cut away together by the opening beams. */}
          <div data-part="night" className="absolute inset-0">
            {["left-0", "left-[33.25%]", "left-[66.5%]"].map((position) => (
              <div
                key={position}
                data-part="column"
                className={`absolute -inset-y-px w-[33.5%] bg-[#1a2553] ${position}`}
              />
            ))}

            <Lockup part="logo" className="[--ink:#fff]">
              <defs>
                {[
                  { id: "ims-ray-left", x2: -1900 },
                  { id: "ims-ray-right", x2: 2300 },
                ].map(({ id, x2 }) => (
                  <linearGradient
                    key={id}
                    id={id}
                    gradientUnits="userSpaceOnUse"
                    x1="200"
                    y1="0"
                    x2={x2}
                    y2="0"
                  >
                    <stop offset="0" stopColor="#ffd769" stopOpacity=".95" />
                    <stop offset=".35" stopColor="#fcb714" stopOpacity=".5" />
                    <stop offset="1" stopColor="#fcb714" stopOpacity="0" />
                  </linearGradient>
                ))}
                <radialGradient id="ims-glow">
                  <stop offset="0" stopColor="#fff3c4" stopOpacity=".95" />
                  <stop offset=".3" stopColor="#fcb714" stopOpacity=".5" />
                  <stop offset="1" stopColor="#fcb714" stopOpacity="0" />
                </radialGradient>
                {/* The name slides out from behind the tower's edge. */}
                <clipPath id="ims-name-edge">
                  <rect x="370" y="200" width="800" height="400" />
                </clipPath>
              </defs>
              <g data-part="lockup">
                <g data-part="burst" className="opacity-0">
                  <path
                    data-part="rayLeft"
                    d="M205 150L-2000 -420L-2000 640L205 178Z"
                    fill="url(#ims-ray-left)"
                    className={`origin-[100%_52%] ${ownBox}`}
                  />
                  <path
                    data-part="rayRight"
                    d="M205 138L2400 -520L2400 560L205 168Z"
                    fill="url(#ims-ray-right)"
                    className={`origin-[0%_62%] ${ownBox}`}
                  />
                  <circle
                    data-part="glow"
                    cx="205"
                    cy="155"
                    r="620"
                    fill="url(#ims-glow)"
                    className={`origin-center ${ownBox}`}
                  />
                  <circle
                    data-part="ring"
                    cx="205"
                    cy="155"
                    r="430"
                    fill="none"
                    stroke="#fcb714"
                    strokeWidth="10"
                    vectorEffect="non-scaling-stroke"
                    className={`origin-center ${ownBox}`}
                  />
                  {sparks.map(({ angle, length }, index) => (
                    <g key={angle} transform={`translate(205 155) rotate(${angle})`}>
                      <rect
                        data-part="spark"
                        y="-4"
                        width={length}
                        height="8"
                        fill={index % 3 ? "#fcb714" : "#fff"}
                      />
                    </g>
                  ))}
                </g>
                <g id="ims-intro-mark">
                  <g clipPath="url(#ims-name-edge)" className="fill-(--ink)">
                    {words.map(({ name, d }) => (
                      <path key={name} data-part={name} d={d} fillRule="evenodd" className={shapeClassName} />
                    ))}
                  </g>
                  <g className="fill-(--ink)">
                    {[...books, lantern].map(({ name, d }) => (
                      <path key={name} data-part={name} d={d} fillRule="evenodd" className={shapeClassName} />
                    ))}
                  </g>
                  <g fill="#fcb714">
                    {beams.map(({ name, d }) => (
                      <path key={name} data-part={name} d={d} fillRule="evenodd" className={shapeClassName} />
                    ))}
                  </g>
                </g>
              </g>
            </Lockup>
          </div>
        </div>

        <button
          type="button"
          data-part="skip"
          className="absolute right-4 bottom-[max(1.4rem,calc(env(safe-area-inset-bottom)+0.75rem))] inline-flex h-11 cursor-pointer items-center rounded-full border border-white/70 bg-[#1a2553]/60 px-5 text-sm font-medium tracking-[0.04em] text-white transition-colors hover:bg-[#1a2553] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white in-data-[phase=leaving]:hidden sm:right-6 sm:bottom-7"
        >
          {skipLabel}
        </button>
      </div>
      <InlineScript html={decisionScript} />
    </>
  );
}
