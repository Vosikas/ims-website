// How long after the intro appeared the video may still start, and how long it may stand still after
// that. The page then comes without it: anything that waits longer looks stuck.
const START_LIMIT = 2000;
const STALL_LIMIT = 900;
// The way out: the intro fades away while it comes a little closer, and the page is there.
const LEAVE = 800;

/** Makes everything but the intro unreachable while it plays, and returns how to undo it. */
function isolate(overlay: HTMLElement) {
  const made: HTMLElement[] = [];
  for (let node = overlay; node !== document.body && node.parentElement; node = node.parentElement) {
    for (const sibling of Array.from(node.parentElement.children)) {
      if (sibling instanceof HTMLElement && sibling !== node && !sibling.inert) {
        sibling.inert = true;
        made.push(sibling);
      }
    }
  }
  return () => made.forEach((element) => (element.inert = false));
}

/** The page's words come in once the intro has gone, so they never show through the logo. */
function showWords() {
  document.querySelectorAll("[data-after-intro]").forEach((element, index) => {
    const rises = !element.closest("header");
    element.animate(
      [{ opacity: 0, translate: rises ? "0 0.8rem" : "none" }, { opacity: 1, translate: "none" }],
      { duration: 650, delay: index * 60, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" },
    );
  });
}

/** Follows the intro's video over the page, takes it away when it's over, and returns how to stop it. */
export function playIntro(overlay: HTMLElement) {
  const video = overlay.querySelector("video")!;
  const skip = overlay.querySelector("button")!;

  // Also on the element, as the styles need it (see globals.css):
  // "playing": nothing of the page shows. "leaving": the intro fades away over the page.
  type Phase = "playing" | "leaving" | "over";
  let phase: Phase;
  const setPhase = (next: Phase) => {
    phase = next;
    overlay.dataset.phase = next;
  };

  let frame = 0;
  let fade: Animation | undefined;

  setPhase("playing");
  const release = isolate(overlay);
  // So that the page's first picture is ready when the intro fades away from it.
  document.querySelector<HTMLImageElement>("main img")?.decode().catch(() => {});

  const stop = () => {
    setPhase("over");
    cancelAnimationFrame(frame);
    window.removeEventListener("keydown", onKey);
    skip.removeEventListener("click", leave);
    fade?.cancel();
    release();
    video.pause();
  };

  const finish = () => {
    stop();
    overlay.hidden = true;
    showWords();
    // Lets go of the video's memory.
    video.removeAttribute("src");
    video.load();
  };

  /** At the end, when skipped, and when the video can't play. */
  function leave() {
    if (phase !== "playing") return;
    setPhase("leaving");
    cancelAnimationFrame(frame);
    delete overlay.dataset.waiting;
    delete overlay.dataset.alone;
    release();
    fade = overlay.animate(
      [
        { opacity: 1, scale: "1" },
        { opacity: 0, scale: "1.05" },
      ],
      { duration: LEAVE, easing: "ease-in-out", fill: "forwards" },
    );
    fade.onfinish = finish;
  }

  /** The video is already rolling (see lighthouse-intro.tsx): waits for its end, or for it to get stuck. */
  const followVideo = () => {
    const shown = Number(overlay.dataset.shown);
    let lastTime = video.currentTime;
    let lastProgress = performance.now();
    const watch = (now: number) => {
      if (video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        lastProgress = now;
      }
      const stuck = now - lastProgress > STALL_LIMIT && (lastTime > 0 || now - shown > START_LIMIT);
      if (video.ended || video.error || stuck) return leave();
      frame = requestAnimationFrame(watch);
    };
    frame = requestAnimationFrame(watch);
    // Ready but not playing: a phone in low power mode refuses, and the page comes straight away.
    if (video.paused && !video.ended && video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
      video.play().catch(leave);
    }
  };

  function onKey(event: KeyboardEvent) {
    if (event.key === "Escape") leave();
  }
  window.addEventListener("keydown", onKey);
  skip.addEventListener("click", leave);

  followVideo();

  return stop;
}
