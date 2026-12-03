// The intro's motion, with the Web Animations API. Times are in milliseconds.

// Where the build-up video ends: the navy columns start closing over it. The video was cut for this.
const LAND_SECONDS = 3.85;
// After LAND: the columns have covered the video, the lantern lands and lights up, the page opens.
const COVERED = 700;
const LIT = 1070;
const ENTER = 2800;
const ENTER_DURATION = 1150;

const FADE = 400;
// How long to wait for a smooth start, and how long without progress before giving up on the video.
const BUFFER_LIMIT = 1200;
const STALL_LIMIT = 4000;

const EASE_OUT = "cubic-bezier(.16,1,.3,1)";
const EASE_FALL = "cubic-bezier(.45,0,.9,.55)";
const EASE_SETTLE = "cubic-bezier(.2,.9,.3,1)";
const EASE_BURST = "cubic-bezier(.1,.7,.3,1)";

// The logo's own box, what is drawn of it, and where its light comes from.
const VIEW = { width: 1160, height: 588 };
const INK = { x: 4.9, y: 4.9, width: 1150, height: 578 };
const LAMP = { x: 205, y: 155 };
// The header's logo is this lockup followed by the IB mark.
const HEADER_LOCKUP_SHARE = 297 / 468;

type Parts = {
  one: <T extends Element = HTMLElement>(name: string) => T;
  all: (name: string) => HTMLElement[];
};

function partsOf(overlay: HTMLElement): Parts {
  const all = (name: string) =>
    Array.from(overlay.querySelectorAll<HTMLElement>(`[data-part="${name}"]`));
  return { all, one: <T extends Element>(name: string) => all(name)[0] as Element as T };
}

/** The columns close, the books stack into the lighthouse, it lights up and the name comes out. */
function buildLogoScene({ one, all }: Parts, portrait: boolean) {
  const scene: Animation[] = [];
  const add = (
    element: Element,
    delay: number,
    duration: number,
    keyframes: Keyframe[],
    easing = "linear",
  ) => {
    const animation = element.animate(keyframes, { delay, duration, easing, fill: "both" });
    animation.pause();
    scene.push(animation);
  };

  // Each column closes the way its strip of film was rolling.
  all("column").forEach((column, index) =>
    add(column, index * 60, 340, [
      { transform: `translateY(${index === 1 ? -101 : 101}%)` },
      { transform: "none" },
    ], EASE_OUT),
  );

  const drops = [
    { name: "book1", delay: 290, tilt: -5 },
    { name: "book2", delay: 395, tilt: 6 },
    { name: "book3", delay: 490, tilt: -6 },
    { name: "book4", delay: 575, tilt: 7 },
  ];
  for (const { name, delay, tilt } of drops) {
    add(one(name), delay, 300, [
      { transform: `translateY(-1500px) rotate(${tilt}deg)`, easing: EASE_FALL },
      { transform: "translateY(0) scale(1.05,.78)", offset: 0.6, easing: EASE_SETTLE },
      { transform: "none" },
    ]);
  }
  for (const { name, delay, side } of [
    { name: "beamLeft", delay: 665, side: -1 },
    { name: "beamRight", delay: 750, side: 1 },
  ]) {
    add(one(name), delay, 310, [
      { transform: `translateX(${side * 1900}px)`, easing: EASE_FALL },
      { transform: `translateX(${side * -16}px) scaleX(.93)`, offset: 0.62, easing: EASE_SETTLE },
      { transform: "none" },
    ]);
  }
  add(one("lantern"), LIT - 205, 340, [
    { transform: "translateY(-1300px)", easing: EASE_FALL },
    { transform: "translateY(0) scale(1.08,.7)", offset: 0.6, easing: EASE_SETTLE },
    { transform: "none" },
  ]);

  add(one("burst"), LIT, 1250, [
    { opacity: 0 },
    { opacity: 1, offset: 0.03 },
    { opacity: 1, offset: 0.45 },
    { opacity: 0 },
  ]);
  for (const ray of ["rayLeft", "rayRight"]) {
    add(one(ray), LIT, 1250, [
      { transform: "scaleX(0) rotate(9deg)" },
      { transform: "scaleX(1) rotate(0deg)", offset: 0.24, easing: "linear" },
      { transform: "scaleX(1) rotate(-7deg)" },
    ], EASE_OUT);
  }
  add(one("glow"), LIT, 900, [
    { transform: "scale(.1)", opacity: 1 },
    { transform: "scale(1)", opacity: 0.8, offset: 0.3 },
    { transform: "scale(1.15)", opacity: 0 },
  ], "cubic-bezier(.2,.7,.3,1)");
  add(one("ring"), LIT, 800, [
    { transform: "scale(.12)", opacity: 1 },
    { transform: "scale(1.7)", opacity: 0 },
  ], EASE_BURST);
  all("spark").forEach((spark, index) => {
    const reach = 420 + ((index * 137) % 300);
    add(spark, LIT, 620 + ((index * 71) % 260), [
      { transform: "translateX(90px) scaleX(.4)", opacity: 1 },
      { transform: `translateX(${reach * 0.8}px) scaleX(1.3)`, opacity: 1, offset: 0.5 },
      { transform: `translateX(${reach}px) scaleX(.1)`, opacity: 0 },
    ], EASE_BURST);
  });
  // The blow shakes the whole picture.
  add(one("night"), LIT, 520, [
    { scale: 1 },
    { scale: 1.05, offset: 0.22, easing: "cubic-bezier(.3,0,.2,1)" },
    { scale: 1 },
  ], "cubic-bezier(.2,.8,.3,1)");

  // The tower is built large in the middle, then makes room and the name comes out from behind it.
  const size = portrait ? 1.75 : 1.38;
  const x = VIEW.width / 2 - LAMP.x * size;
  const y = VIEW.height / 2 - 300 * size;
  add(one("lockup"), LIT + 260, 600, [
    { transform: `translate(${x}px,${y}px) scale(${size})` },
    { transform: "translate(0px,0px) scale(1)" },
  ], "cubic-bezier(.65,0,.2,1)");
  ["word1", "word2", "word3"].forEach((word, index) =>
    add(one(word), LIT + 440 + index * 75, 620, [
      { transform: "translateX(-830px)" },
      { transform: "none" },
    ], EASE_OUT),
  );

  return scene;
}

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
const easeInOut = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);
const mix = (from: number, to: number, p: number) => from + (to - from) * p;

/**
 * The beams open like a fan until the whole night is cut away, while the logo, with the light still
 * coming from its lantern, flies into its place in the page's header.
 */
function buildEntrance({ one }: Parts, overlay: HTMLElement) {
  const width = overlay.clientWidth;
  const height = overlay.clientHeight;
  const start = one("logo").getBoundingClientRect();
  const unit = start.width / VIEW.width;

  const headerLogo = document.querySelector("header img");
  const header = headerLogo?.getBoundingClientRect();
  const lands = header !== undefined && header.height > 0 && header.top >= 0;
  const end = lands
    ? {
        scaleX: (header.width * HEADER_LOCKUP_SHARE) / (INK.width * unit),
        scaleY: header.height / (INK.height * unit),
      }
    : { scaleX: 1, scaleY: 1 };
  const flight = lands
    ? {
        x: header.left - INK.x * unit * end.scaleX - start.left,
        y: header.top - INK.y * unit * end.scaleY - start.top,
      }
    : { x: 0, y: 0 };

  // Where the edge of a beam leaves the screen, and the corner the night wraps around beyond it.
  const reach = (
    lamp: { x: number; y: number },
    side: "left" | "right",
    half: "up" | "down",
    degrees: number,
  ) => {
    const angle = (degrees * Math.PI) / 180;
    const dx = side === "right" ? Math.cos(angle) : -Math.cos(angle);
    const dy = -Math.sin(angle);
    const sideX = side === "right" ? width + 2 : -2;
    const toSide = Math.abs(dx) < 1e-6 ? Infinity : (sideX - lamp.x) / dx;
    const toEdge = Math.abs(dy) < 1e-6 ? Infinity : ((dy < 0 ? -2 : height + 2) - lamp.y) / dy;
    const distance = Math.min(toSide, toEdge);
    const point = [lamp.x + dx * distance, lamp.y + dy * distance];
    return { point, corner: toSide < toEdge ? [sideX, half === "up" ? -2 : height + 2] : point };
  };

  const night: Keyframe[] = [];
  const light: Keyframe[] = [];
  const logo: Keyframe[] = [];
  const lightSize = (2 * Math.hypot(width, height)) / one("light").offsetWidth;
  const lightRadius = Math.hypot(width, height);
  const STEPS = 48;
  for (let step = 0; step <= STEPS; step++) {
    const p = step / STEPS;
    const flown = easeInOut(clamp((p - 0.1) / 0.9));
    const opened = easeInOut(clamp(p / 0.85));
    const x = flight.x * flown;
    const y = flight.y * flown;
    const scaleX = mix(1, end.scaleX, flown);
    const scaleY = mix(1, end.scaleY, flown);
    const lamp = {
      x: start.left + x + LAMP.x * unit * scaleX,
      y: start.top + y + LAMP.y * unit * scaleY,
    };

    // The beams start as thin slits, tilted like the logo's two yellow books.
    const upLeft = reach(lamp, "left", "up", mix(-3, 90, opened));
    const upRight = reach(lamp, "right", "up", mix(5, 90, opened));
    const downRight = reach(lamp, "right", "down", mix(3, -90, opened));
    const downLeft = reach(lamp, "left", "down", mix(-5, -90, opened));
    const outline = [
      [lamp.x, lamp.y],
      upLeft.point,
      upLeft.corner,
      upRight.corner,
      upRight.point,
      [lamp.x, lamp.y],
      downRight.point,
      downRight.corner,
      downLeft.corner,
      downLeft.point,
    ];
    night.push({
      clipPath: `polygon(${outline.map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join(",")})`,
    });
    light.push({
      transform: `translate(${lamp.x - lightRadius}px,${lamp.y - lightRadius}px) scale(${lightSize})`,
      opacity: 1 - easeInOut(clamp((p - 0.1) / 0.75)),
    });
    logo.push({ transform: `translate(${x}px,${y}px) scale(${scaleX},${scaleY})` });
  }

  const timing = { duration: ENTER_DURATION, fill: "forwards" } as const;
  const animations = [
    one("night").animate(night, timing),
    one("light").animate(light, timing),
    one("logo").animate(logo, timing),
    one("logoInLight").animate(logo, timing),
    // The header's own logo takes over once this one has landed on it.
    one("logoInLight").animate([{ opacity: 1 }, { opacity: 1, offset: 0.86 }, { opacity: 0 }], {
      ...timing,
      duration: ENTER_DURATION + 200,
    }),
  ];
  if (headerLogo && lands) {
    const total = ENTER_DURATION + 60;
    animations.push(
      headerLogo.animate(
        [{ opacity: 0 }, { opacity: 0, offset: (ENTER_DURATION - 80) / total }, { opacity: 1 }],
        total,
      ),
    );
  }
  return animations;
}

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

/** Plays the intro over the page, hides it when it's over, and returns how to stop it. */
export function playIntro(overlay: HTMLElement) {
  const parts = partsOf(overlay);
  const video = parts.one<HTMLVideoElement>("video");
  const skip = parts.one<HTMLButtonElement>("skip");
  const initialWidth = overlay.clientWidth;
  const portrait = overlay.clientHeight >= overlay.clientWidth;

  // Also on the element: the styles need it (see globals.css).
  type Phase = "video" | "logo" | "leaving" | "over";
  let phase: Phase;
  const setPhase = (next: Phase) => {
    phase = next;
    overlay.dataset.phase = next;
  };

  let animations: Animation[] = [];
  let frame = 0;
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
    animations.forEach((animation) => animation.cancel());
    release();
    video.pause();
    video.style.visibility = "";
    parts.one("stage").style.opacity = "";
  };

  const finish = () => {
    stop();
    overlay.hidden = true;
    // Lets go of the video's memory.
    video.removeAttribute("src");
    video.load();
  };

  // From here on the page underneath can be used.
  const letGo = () => {
    setPhase("leaving");
    cancelAnimationFrame(frame);
    timers.forEach((timer) => window.clearTimeout(timer));
    release();
  };

  /** The plain way out: skipped, stuck on a slow connection, or the window changed shape. */
  function fadeOut() {
    if (phase === "leaving" || phase === "over") return;
    letGo();
    const fade = overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: FADE,
      easing: "ease-in-out",
      fill: "forwards",
    });
    animations.push(fade);
    fade.onfinish = finish;
  }

  const enterPage = () => {
    letGo();
    const entrance = buildEntrance(parts, overlay);
    animations.push(...entrance);
    after(ENTER_DURATION + 220, finish);
  };

  const showLogo = () => {
    if (phase !== "video") return;
    setPhase("logo");
    cancelAnimationFrame(frame);
    animations.forEach((animation) => animation.play());
    after(COVERED, () => {
      video.style.visibility = "hidden";
      video.pause();
    });
    after(ENTER, enterPage);
  };

  const playVideo = () => {
    let lastTime = -1;
    let lastProgress = performance.now();
    const watch = (now: number) => {
      if (video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        lastProgress = now;
      }
      if (video.currentTime >= LAND_SECONDS || video.ended) return showLogo();
      if (now - lastProgress > STALL_LIMIT) return fadeOut();
      frame = requestAnimationFrame(watch);
    };
    frame = requestAnimationFrame(watch);
    // The muted property is what lets a browser autoplay. A phone in low power mode still refuses;
    // the logo then appears over the first picture, as it does if the video can't load.
    video.muted = true;
    video.play().catch(showLogo);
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

  // Draws moments of the logo scene and the entrance once, next to invisible, while the first picture
  // is still. A browser that has just opened would otherwise stutter on its first drawing of them.
  const rehearse = () => {
    const stage = parts.one("stage");
    stage.style.opacity = "0.012";
    const moments = [200, 420, 560, 760, 960, 1110, 1250, 1500, 1900];
    const drawLogo = () => {
      const moment = moments.shift();
      animations.forEach((animation) => (animation.currentTime = moment ?? 0));
      frame = requestAnimationFrame(moment === undefined ? drawEntrance : drawLogo);
    };
    const drawEntrance = () => {
      const entrance = buildEntrance(parts, overlay);
      animations.push(...entrance);
      entrance.forEach((animation) => {
        animation.pause();
        animation.currentTime = ENTER_DURATION / 2;
      });
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          entrance.forEach((animation) => animation.cancel());
          animations = animations.filter((animation) => !entrance.includes(animation));
          stage.style.opacity = "";
          waitForVideo();
        });
      });
    };
    drawLogo();
  };

  function onKey(event: KeyboardEvent) {
    if (event.key === "Escape") fadeOut();
  }
  // Only the width: on phones the address bar changes the height all the time.
  function onResize() {
    if (overlay.clientWidth !== initialWidth) fadeOut();
  }
  window.addEventListener("keydown", onKey);
  window.addEventListener("resize", onResize);
  skip.addEventListener("click", fadeOut);

  animations = buildLogoScene(parts, portrait);
  rehearse();

  return stop;
}
