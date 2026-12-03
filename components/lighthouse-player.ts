import { createScene, TIMES } from "@/components/lighthouse-scene";

// Where the build-up video ends: the navy starts closing over it. The video was cut for this.
const LAND_SECONDS = 3.85;

const FADE = 400;
// How long to wait for a smooth start, and how long without progress before giving up on the video.
const BUFFER_LIMIT = 1200;
const STALL_LIMIT = 4000;
// The longest the scene moves on in one step: after a hiccup it carries on from where it was, not ahead.
const LONGEST_STEP = 50;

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

/** The page's words come in once the logo has landed, so they never show through it. */
function showWords() {
  document.querySelectorAll("[data-after-intro]").forEach((element, index) => {
    const rises = !element.closest("header");
    element.animate(
      [{ opacity: 0, translate: rises ? "0 0.8rem" : "none" }, { opacity: 1, translate: "none" }],
      { duration: 650, delay: index * 60, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" },
    );
  });
}

/** Plays the intro over the page, hides it when it's over, and returns how to stop it. */
export function playIntro(overlay: HTMLElement) {
  const video = overlay.querySelector("video")!;
  const canvas = overlay.querySelector("canvas")!;
  const skip = overlay.querySelector("button")!;
  const headerLogo = document.querySelector<HTMLElement>("header img");
  const initialWidth = overlay.clientWidth;

  // Also on the element, as the styles need it (see globals.css):
  // "video", "logo": nothing of the page shows. "opening": its pictures are there, under the night.
  // "leaving": the page comes out of the light. "skipped": the intro fades away.
  type Phase = "video" | "logo" | "opening" | "leaving" | "skipped" | "over";
  let phase: Phase;
  const setPhase = (next: Phase) => {
    phase = next;
    overlay.dataset.phase = next;
  };

  let frame = 0;
  let fade: Animation | undefined;
  const timers: number[] = [];
  const after = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));

  setPhase("video");
  const release = isolate(overlay);

  const stop = () => {
    setPhase("over");
    cancelAnimationFrame(frame);
    timers.forEach((timer) => window.clearTimeout(timer));
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("resize", onResize);
    skip.removeEventListener("click", fadeOut);
    fade?.cancel();
    release();
    video.pause();
    video.style.visibility = "";
    canvas.style.opacity = "";
    if (headerLogo) headerLogo.style.opacity = "";
  };

  const finish = () => {
    stop();
    overlay.hidden = true;
    // Lets go of the memory of both.
    video.removeAttribute("src");
    video.load();
    canvas.width = canvas.height = 0;
  };

  /** The plain way out: skipped, stuck on a slow connection, or the window changed shape. */
  function fadeOut() {
    if (phase === "leaving" || phase === "skipped" || phase === "over") return;
    setPhase("skipped");
    cancelAnimationFrame(frame);
    timers.forEach((timer) => window.clearTimeout(timer));
    release();
    if (headerLogo) headerLogo.style.opacity = "";
    fade = overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: FADE,
      easing: "ease-in-out",
      fill: "forwards",
    });
    fade.onfinish = finish;
  }

  const context = canvas.getContext("2d");
  const scene = context && createScene(canvas, context);

  const playScene = () => {
    if (phase !== "video") return;
    if (!scene) return fadeOut();
    cancelAnimationFrame(frame);
    setPhase("logo");
    // So that the page's first picture is ready when the light reaches it.
    document.querySelector<HTMLImageElement>("main img")?.decode().catch(() => {});

    let time = 0;
    let previous = performance.now();
    const step = (now: number) => {
      time += Math.min(Math.max(now - previous, 0), LONGEST_STEP);
      previous = now;

      if (time >= TIMES.covered && !video.paused) video.pause();
      if (time >= TIMES.covered) video.style.visibility = "hidden";
      if (time >= TIMES.still && phase === "logo") {
        setPhase("opening");
        release();
        if (headerLogo) headerLogo.style.opacity = "0";
        scene.aimAt(headerLogo?.getBoundingClientRect());
      }
      if (time >= TIMES.open && phase === "opening") {
        setPhase("leaving");
      }
      if (time >= TIMES.lands && headerLogo?.style.opacity === "0") {
        headerLogo.style.opacity = "";
        headerLogo.animate([{ opacity: 0 }, { opacity: 1 }], TIMES.over - TIMES.lands);
        showWords();
      }
      if (time >= TIMES.over) return finish();

      scene.draw(time);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };

  const playVideo = () => {
    let lastTime = -1;
    let lastProgress = performance.now();
    const watch = (now: number) => {
      if (video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        lastProgress = now;
      }
      if (video.currentTime >= LAND_SECONDS || video.ended) return playScene();
      if (now - lastProgress > STALL_LIMIT) return fadeOut();
      frame = requestAnimationFrame(watch);
    };
    frame = requestAnimationFrame(watch);
    // The muted property is what lets a browser autoplay. A phone in low power mode still refuses;
    // the logo then appears over the first picture, as it does if the video can't load.
    video.muted = true;
    video.play().catch(playScene);
  };

  const waitForVideo = () => {
    if (video.readyState === HTMLMediaElement.HAVE_ENOUGH_DATA || video.error) return playVideo();
    let started = false;
    const start = () => {
      if (started || phase !== "video") return;
      started = true;
      playVideo();
    };
    video.addEventListener("canplaythrough", start, { once: true });
    after(BUFFER_LIMIT, start);
  };

  // Draws a few moments of the scene once, next to invisible, while the first picture is still. A
  // browser that has just opened would otherwise stutter on its first drawing of them.
  const rehearse = () => {
    const moments = [700, TIMES.lit + 20, TIMES.lit + 80, TIMES.lit + 600, TIMES.flies, TIMES.open + 200];
    canvas.style.opacity = "0.01";
    const next = () => {
      const moment = moments.shift();
      scene?.draw(moment ?? 0);
      if (moment !== undefined) {
        frame = requestAnimationFrame(next);
      } else {
        canvas.style.opacity = "";
        waitForVideo();
      }
    };
    next();
  };

  function onKey(event: KeyboardEvent) {
    if (event.key === "Escape") fadeOut();
  }
  // On phones the address bar changes the height all the time; only another width is another shape.
  function onResize() {
    if (overlay.clientWidth !== initialWidth) return fadeOut();
    scene?.fit(overlay.clientWidth, overlay.clientHeight);
    if (phase === "opening" || phase === "leaving") scene?.aimAt(headerLogo?.getBoundingClientRect());
  }
  window.addEventListener("keydown", onKey);
  window.addEventListener("resize", onResize);
  skip.addEventListener("click", fadeOut);

  scene?.fit(overlay.clientWidth, overlay.clientHeight);
  rehearse();

  return stop;
}
