// The intro's picture after the video, drawn on one canvas: how it looks at any moment. One canvas
// instead of many moving elements keeps it light for a phone, and the same in every browser.

import { beams, books, lantern, words, type Shape } from "@/components/lighthouse-paths";

/** When things happen, in milliseconds after the navy starts closing over the video. */
export const TIMES = {
  /** The video can't be seen any more. */
  covered: 500,
  /** The lantern lands and lights up. */
  lit: 1070,
  /** The logo stands still for a moment. */
  still: 2300,
  /** The beams start sweeping the night away, and then have. */
  opens: 2650,
  open: 3250,
  /** The logo leaves for the header, and gets there. */
  flies: 2980,
  lands: 3880,
  over: 4040,
};

const NAVY = "#1a2553";
const GOLD = "#fcb714";

// The box the logo is drawn in, what is drawn of it, and where its light comes from.
const VIEW = { width: 1160, height: 588 };
const INK = { x: 4.9, y: 4.9, width: 1150, height: 578 };
const LAMP = { x: 205, y: 155 };
// The name slides out from behind the tower's edge.
const NAME_EDGE = 370;
// The header's logo is this one followed by the IB mark.
const HEADER_LOGO_SHARE = 297 / 468;

type Point = { x: number; y: number };
type Pose = { x?: number; y?: number; degrees?: number; scaleX?: number; scaleY?: number };

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
const progress = (time: number, start: number, duration: number) => clamp((time - start) / duration);
const mix = (from: number, to: number, p: number) => from + (to - from) * p;
const easeOut = (p: number) => 1 - (1 - p) ** 4;
const easeInOut = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);
const mixColor = (from: number[], to: number[], p: number) =>
  `rgb(${from.map((value, index) => Math.round(mix(value, to[index], p))).join(" ")})`;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** How far something still has to fall, and how squashed the landing has it: both from 0 to 1. */
function fall(time: number, start: number, duration = 300) {
  const p = progress(time, start, duration);
  const landing = 0.6;
  if (p < landing) {
    const fallen = (p / landing) ** 2.2;
    return { away: 1 - fallen, squash: fallen };
  }
  return { away: 0, squash: (1 - (p - landing) / (1 - landing)) ** 3 };
}

const bookDrops = [
  { start: 290, tilt: -5 },
  { start: 395, tilt: 6 },
  { start: 490, tilt: -6 },
  { start: 575, tilt: 7 },
];
const beamDrops = [
  { start: 665, side: -1 },
  { start: 750, side: 1 },
];

const sparks = Array.from({ length: 18 }, (_, index) => ({
  degrees: index * 20 + (index % 3) * 5 - 4,
  length: 40 + ((index * 53) % 50),
  reach: 420 + ((index * 137) % 300),
  duration: 620 + ((index * 71) % 260),
  color: index % 3 ? GOLD : "#fff",
}));

export type Scene = ReturnType<typeof createScene>;

export function createScene(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  const paths = new Map(
    [...books, ...beams, lantern, ...words].map(({ name, d }) => [name, new Path2D(d)]),
  );

  let width = 0;
  let height = 0;
  let density = 1;
  // The logo as it stands in the middle of the screen: the size of its unit, and its corner.
  let unit = 1;
  let corner: Point = { x: 0, y: 0 };
  // The tower is built larger than that, before it makes room for the name.
  let towerSize = 1;
  let header: { corner: Point; scaleX: number; scaleY: number } | null = null;

  /** Fits the picture to the screen. */
  const fit = (newWidth: number, newHeight: number) => {
    width = newWidth;
    height = newHeight;
    // Three pixels for every one is more than the eye needs here, and more than a phone can draw.
    density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);

    const portrait = height >= width;
    // A laptop's tab is wide and low, so there it's the height that has to leave room around the logo.
    unit = (portrait ? width * 0.8 : Math.min(width * 0.46, height * 0.9)) / VIEW.width;
    corner = { x: (width - VIEW.width * unit) / 2, y: (height - VIEW.height * unit) / 2 };
    towerSize = Math.min(portrait ? 1.75 : 1.38, (height * 0.6) / (VIEW.height * unit));
  };

  /** Where the logo flies to. Without it, it fades away with the light. */
  const aimAt = (logo: DOMRect | undefined) => {
    if (!logo || logo.height === 0 || logo.top < 0) {
      header = null;
      return;
    }
    const scaleX = (logo.width * HEADER_LOGO_SHARE) / (INK.width * unit);
    const scaleY = logo.height / (INK.height * unit);
    header = {
      corner: { x: logo.left - INK.x * unit * scaleX, y: logo.top - INK.y * unit * scaleY },
      scaleX,
      scaleY,
    };
  };

  const drawShape = (shape: Shape, { x = 0, y = 0, degrees = 0, scaleX = 1, scaleY = 1 }: Pose) => {
    const [baseX, baseY] = shape.base;
    context.save();
    context.translate(baseX + x, baseY + y);
    context.rotate(radians(degrees));
    context.scale(scaleX, scaleY);
    context.translate(-baseX, -baseY);
    context.fill(paths.get(shape.name)!, "evenodd");
    context.restore();
  };

  /** The books stack into the lighthouse, the lantern lands on them, and the name comes out. */
  const drawLogo = (time: number, ink: string) => {
    if (time > TIMES.lit) {
      context.save();
      context.beginPath();
      context.rect(NAME_EDGE, 0, VIEW.width, VIEW.height);
      context.clip();
      context.fillStyle = ink;
      words.forEach((word, index) => {
        const out = easeOut(progress(time, TIMES.lit + 440 + index * 75, 620));
        if (out > 0) drawShape(word, { x: -830 * (1 - out) });
      });
      context.restore();
    }

    context.fillStyle = ink;
    books.forEach((book, index) => {
      const { start, tilt } = bookDrops[index];
      if (time < start) return;
      const { away, squash } = fall(time, start);
      drawShape(book, {
        y: -1500 * away,
        degrees: tilt * away,
        scaleX: 1 + 0.05 * squash,
        scaleY: 1 - 0.22 * squash,
      });
    });
    const lanternStart = TIMES.lit - 205;
    if (time >= lanternStart) {
      const { away, squash } = fall(time, lanternStart, 340);
      drawShape(lantern, { y: -1300 * away, scaleX: 1 + 0.08 * squash, scaleY: 1 - 0.3 * squash });
    }

    context.fillStyle = GOLD;
    beams.forEach((beam, index) => {
      const { start, side } = beamDrops[index];
      if (time < start) return;
      const { away, squash } = fall(time, start);
      drawShape(beam, { x: side * (1900 * away - 16 * squash), scaleX: 1 - 0.07 * squash });
    });
  };

  /** The lantern lights up: two beams, a glow, a ring and sparks. */
  const drawBurst = (time: number) => {
    const p = progress(time, TIMES.lit, 1250);
    if (p === 0 || p === 1) return;
    const strength = clamp(p / 0.03) * (1 - clamp((p - 0.45) / 0.55));
    const { x, y } = LAMP;
    context.save();

    const grown = easeOut(clamp(p / 0.24));
    const turned = p < 0.24 ? mix(9, 0, grown) : mix(0, -7, (p - 0.24) / 0.76);
    for (const side of [-1, 1]) {
      const tip = x + side * 2200;
      const ray = context.createLinearGradient(x, 0, tip, 0);
      ray.addColorStop(0, "rgba(255,215,105,.95)");
      ray.addColorStop(0.35, "rgba(252,183,20,.5)");
      ray.addColorStop(1, "rgba(252,183,20,0)");
      context.save();
      context.globalAlpha = strength;
      context.translate(x, y);
      context.rotate(radians(turned));
      context.scale(grown, 1);
      context.translate(-x, -y);
      context.beginPath();
      context.moveTo(x, y - 12);
      context.lineTo(tip, side < 0 ? -420 : -520);
      context.lineTo(tip, side < 0 ? 640 : 560);
      context.lineTo(x, y + 18);
      context.fillStyle = ray;
      context.fill();
      context.restore();
    }

    const glowing = progress(time, TIMES.lit, 900);
    if (glowing < 1) {
      const radius = 620 * mix(0.1, 1.1, easeOut(glowing));
      const glow = context.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, "rgba(255,243,196,.95)");
      glow.addColorStop(0.3, "rgba(252,183,20,.5)");
      glow.addColorStop(1, "rgba(252,183,20,0)");
      context.globalAlpha = strength * (1 - glowing);
      context.fillStyle = glow;
      context.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
    }

    const ringing = progress(time, TIMES.lit, 800);
    if (ringing < 1) {
      context.globalAlpha = strength * (1 - ringing);
      context.strokeStyle = GOLD;
      context.lineWidth = 14;
      context.beginPath();
      context.arc(x, y, 430 * mix(0.12, 1.7, easeOut(ringing)), 0, 2 * Math.PI);
      context.stroke();
    }

    for (const { degrees, length, reach, duration, color } of sparks) {
      const flown = progress(time, TIMES.lit, duration);
      if (flown === 1) continue;
      context.save();
      context.globalAlpha = strength * (1 - clamp((flown - 0.5) / 0.5));
      context.translate(x, y);
      context.rotate(radians(degrees));
      context.fillStyle = color;
      context.fillRect(mix(90, reach, easeOut(flown)), -4, length * mix(1.2, 0.2, flown), 8);
      context.restore();
    }
    context.restore();
  };

  /** Cuts the beams out of whatever is drawn next. They start as slits, tilted like the logo's. */
  const cutBeams = (lamp: Point, opened: number) => {
    const far = 3 * (width + height);
    context.beginPath();
    context.rect(-far, -far, 2 * far + width, 2 * far + height);
    for (const side of [-1, 1]) {
      context.moveTo(lamp.x, lamp.y);
      for (let step = 0; step <= 4; step++) {
        const angle = radians(mix(side * 4 + mix(1, -1, step / 4), mix(90, -90, step / 4), opened));
        context.lineTo(lamp.x + side * Math.cos(angle) * far, lamp.y - Math.sin(angle) * far);
      }
      context.closePath();
    }
    context.clip("evenodd");
  };

  const draw = (time: number) => {
    // Faster and faster, so that the last of the night is gone at once instead of thinning to a line.
    const opened = progress(time, TIMES.opens, TIMES.open - TIMES.opens) ** 2.2;
    const flown = easeInOut(progress(time, TIMES.flies, TIMES.lands - TIMES.flies));
    // The page comes out of the light only when the logo is nearly in its place.
    const light = 1 - easeInOut(progress(time, TIMES.open, TIMES.lands - TIMES.open));

    const scaleX = header ? mix(1, header.scaleX, flown) : 1;
    const scaleY = header ? mix(1, header.scaleY, flown) : 1;
    const x = header ? mix(corner.x, header.corner.x, flown) : corner.x;
    const y = header ? mix(corner.y, header.corner.y, flown) : corner.y;
    const lamp = { x: x + LAMP.x * unit * scaleX, y: y + LAMP.y * unit * scaleY };

    const screen = () => context.setTransform(density, 0, 0, density, 0, 0);
    const intoLogo = () => {
      context.translate(x, y);
      context.scale(unit * scaleX, unit * scaleY);
    };

    screen();
    context.globalAlpha = 1;
    context.clearRect(0, 0, width, height);

    if (opened > 0) {
      // Gold at first, then day: the page's blue would turn muddy under gold.
      const day = easeInOut(progress(time, TIMES.open - 120, 420));
      const reach = Math.hypot(width, height);
      const glow = context.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, reach);
      glow.addColorStop(0, "#fffdf6");
      glow.addColorStop(0.16, mixColor([255, 240, 196], [255, 252, 242], day));
      glow.addColorStop(0.45, mixColor([253, 203, 77], [255, 248, 228], day));
      glow.addColorStop(1, mixColor([252, 183, 20], [255, 243, 210], day));
      context.globalAlpha = light;
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);
      context.globalAlpha = header ? 1 : light;
      intoLogo();
      drawLogo(time, NAVY);
      context.globalAlpha = 1;
    }
    if (opened === 1) return;

    screen();
    context.save();
    if (opened > 0) cutBeams(lamp, opened);

    // The blow of the lantern shakes the whole picture.
    const shaken = progress(time, TIMES.lit, 520);
    const shake = 1 + 0.05 * (shaken < 0.22 ? easeOut(shaken / 0.22) : 1 - easeInOut((shaken - 0.22) / 0.78));
    context.translate(width / 2, height / 2);
    context.scale(shake, shake);
    context.translate(-width / 2, -height / 2);

    // Each column closes the way its strip of film was rolling.
    context.fillStyle = NAVY;
    if (time >= TIMES.covered) {
      context.fillRect(0, 0, width, height);
    } else {
      for (let column = 0; column < 3; column++) {
        const away = 1 - easeOut(progress(time, column * 60, 340));
        const top = (column === 1 ? -1 : 1) * away * height;
        context.fillRect((column * width) / 3 - 1, top, width / 3 + 2, height);
      }
    }

    intoLogo();
    // Built large in the middle, then it makes room for the name.
    const settled = easeInOut(progress(time, TIMES.lit + 260, 600));
    const size = mix(towerSize, 1, settled);
    context.translate(
      mix(VIEW.width / 2 - LAMP.x * towerSize, 0, settled),
      mix(VIEW.height / 2 - 300 * towerSize, 0, settled),
    );
    context.scale(size, size);
    drawBurst(time);
    drawLogo(time, "#fff");
    context.restore();
  };

  return { fit, aimAt, draw };
}
