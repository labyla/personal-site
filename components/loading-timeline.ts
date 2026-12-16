export function introScrollProgress(offset: number, range: number) {
  // Scroll extents are rounded to integers, while scrollTop can be fractional.
  if (offset > 0 && range - offset < 1) return 1;
  return Math.max(0, Math.min(1, offset / Math.max(1, range)));
}

export function stepIntroScroll(current: number, target: number, seconds: number, reducedMotion = false, duration = INTRO_SECONDS) {
  if (reducedMotion) return target;
  const dt = Math.min(seconds, 0.1);
  if (Math.abs(target - current) < 0.0005 && Math.abs(target - current) <= dt / duration) return target;
  const eased = (target - current) * (1 - Math.exp(-dt / 0.18));
  return current + Math.sign(eased) * Math.min(Math.abs(eased), dt / duration);
}

// Two slow outward pulses, including the distorted outer halo, must clear every corner.
export const INTRO_WAVE_COUNT = 2;
export const INTRO_WAVE_START = 0.4;
export const INTRO_WAVE_SPEED = 0.55;
export const INTRO_PAUSE_SECONDS = 0.5;
export const INTRO_WAVE_TAIL = 0.24;
export const WAVE_REVEAL_FEATHER = 0.035;
export const PORTAL_WAVE_SPEED = INTRO_WAVE_SPEED * 1.65;
export const PORTAL_RIM_TAIL = 0.16;
export const GLYPH_BEVEL = 41.4;
export function introWaveGap(width: number, height: number) {
  const corner = Math.hypot(width, height) / Math.min(width, height) / 2;
  return (corner + INTRO_WAVE_TAIL) / INTRO_WAVE_SPEED + INTRO_PAUSE_SECONDS;
}
export function introDuration(width: number, height: number) {
  return INTRO_WAVE_START + INTRO_WAVE_COUNT * introWaveGap(width, height) - INTRO_PAUSE_SECONDS;
}
export const INTRO_SECONDS = introDuration(16, 9);

export function introIndicatorFrame(time: number, enterStart: number, duration: number) {
  const first = Math.max(0, Math.min(1, (time - INTRO_WAVE_START) / (enterStart - INTRO_WAVE_START)));
  const second = Math.max(0, Math.min(1, (time - enterStart) / (duration - enterStart)));
  const step = time >= enterStart ? "enter" : time >= INTRO_WAVE_START ? "labyla" : "start";
  return { first, second, step };
}

export function portalWordmarkOpacity(secondsAfterWave: number) {
  const fade = Math.max(0, Math.min(1, secondsAfterWave - 1));
  return 1 - fade * fade * (3 - 2 * fade);
}

export function portalBackdropEnd(width: number, height: number) {
  const corner = Math.hypot(width, height) / 2;
  // Bound the bevel offset and farthest RGB sample, even outside the viewport.
  const refraction = GLYPH_BEVEL * 1.1 * 1.4;
  // Each of the three simplex corners contributes less than 1.08 before the 0.075 scale.
  const noise = 0.25;
  return ((corner + refraction) / Math.min(width, height) + noise + PORTAL_RIM_TAIL) / PORTAL_WAVE_SPEED;
}

export const ASSEMBLY_SECONDS = 1.15 + 11 * 0.075;
export const TRANSITION_FADE_SECONDS = 1.2;
export const BALL_BOUNCE_SECONDS = 0.4;
export const ENTER_REVEAL_SECONDS = 1.1;
export const ENTER_VAPOR_SECONDS = 0.55;
export const SECTION_FLIGHT_SECONDS = 0.65;
export const SECTION_UNFOLD_SECONDS = 0.85;
export const TRANSITION_SECONDS = SECTION_FLIGHT_SECONDS + 0.2 + SECTION_UNFOLD_SECONDS + BALL_BOUNCE_SECONDS;

export const PANEL_COUNT = 4;
// Six logo glyphs feed four panels, in source order.
export const LETTER_PANELS = [0, 1, 1, 2, 3, 3] as const;

// Coordinates use the shader's bottom-left origin; source order is l-a-b-y-l-a.
export function sectionLayout(width: number, height: number, weights: readonly number[] = [1, 1, 1, 1]) {
  const verticalPanels = width >= 960;
  const gap = verticalPanels ? Math.min(20, Math.max(12, width * 0.012)) : 10;
  const paddingX = verticalPanels ? Math.max(32, width * 0.03125) : 20;
  const paddingY = verticalPanels ? Math.max(40, height * 0.073) : 20;
  const areaWidth = width - paddingX * 2;
  const areaHeight = height - paddingY * 2;
  const length = (verticalPanels ? areaWidth : areaHeight) - gap * (PANEL_COUNT - 1);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let offset = 0;
  return Array.from({ length: PANEL_COUNT }, (_, index) => {
    const size = length * weights[index] / total;
    const panel = {
      x: verticalPanels ? (width - areaWidth) / 2 + offset + size / 2 : width / 2,
      y: verticalPanels ? height / 2 : (height + areaHeight) / 2 - offset - size / 2,
      width: verticalPanels ? size : areaWidth,
      height: verticalPanels ? areaHeight : size,
    };
    offset += size + gap;
    return panel;
  });
}

// Near-simultaneous short departures, preserving the last-to-first order.
export function letterFlightArrival(index: number) {
  return SECTION_FLIGHT_SECONDS + (5 - index) * 0.04;
}

export function letterFlightProgress(seconds: number, index: number) {
  return Math.max(0, Math.min(1, (seconds - (5 - index) * 0.04) / SECTION_FLIGHT_SECONDS));
}

export function sectionReveal(seconds: number, index: number) {
  const t = Math.max(0, Math.min(1, (seconds - letterFlightArrival(LETTER_PANELS.findIndex(panel => panel === index))) / SECTION_UNFOLD_SECONDS));
  return t * t * (3 - 2 * t);
}

export function entryRevealProgress(elapsed: number, withFlutedBackground = true) {
  const delay = withFlutedBackground ? ASSEMBLY_SECONDS + TRANSITION_FADE_SECONDS : 0;
  return Math.max(0, Math.min(1, (elapsed - delay) / ENTER_REVEAL_SECONDS));
}

// Cubic acceleration and mirrored braking over a short direct displacement.
export function ballTravel(progress: number) {
  const t = Math.max(0, Math.min(1, progress));
  return t < 0.5 ? (t * 2) ** 3 * 0.5 : 1 - ((1 - t) * 2) ** 3 * 0.5;
}

// A short size overshoot and smaller rebound after the lens opens.
export function ballBounce(secondsAfterArrival: number) {
  const t = Math.max(0, Math.min(1, secondsAfterArrival / BALL_BOUNCE_SECONDS));
  if (t === 0 || t === 1) return 0;
  return Math.sin(t * Math.PI * 2) * Math.exp(-2 * t) * (1 - t) ** 2;
}

export function letterShape(progress: number, secondsAfterArrival: number) {
  const smooth = (a: number, b: number) => {
    const t = Math.max(0, Math.min(1, (progress - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  return {
    gather: smooth(0.02, 0.26),
    open: smooth(0.66, 1),
    size: 1 + ballBounce(secondsAfterArrival) * 0.26,
  };
}

// Direct source-to-panel motion without a detour or an arc.
export function letterBallPosition(progress: number, index: number, x: number, y: number, width: number, height: number) {
  const target = sectionLayout(width, height)[LETTER_PANELS[index]];
  const travel = ballTravel(progress);
  return { x: x + (target.x - x) * travel, y: y + (target.y - y) * travel };
}

export function transitionLight(elapsed: number) {
  const progress = Math.max(0, Math.min(1, (elapsed - ASSEMBLY_SECONDS) / TRANSITION_FADE_SECONDS));
  return 1 - progress * progress * (3 - 2 * progress);
}

export function entryVaporProgress(secondsSinceClick?: number) {
  return secondsSinceClick === undefined ? 0
    : Math.max(0, Math.min(1, secondsSinceClick / ENTER_VAPOR_SECONDS));
}

export function stepEnterHover(value: number, velocity: number, hovered: boolean, seconds: number) {
  // Substeps keep the spring stable after a slow frame or tab switch.
  const steps = Math.max(1, Math.ceil(Math.min(seconds, 0.1) / 0.008));
  const dt = Math.min(seconds, 0.1) / steps;
  for (let i = 0; i < steps; i++) {
    velocity += ((Number(hovered) - value) * 190 - velocity * 16) * dt;
    value += velocity * dt;
  }
  return { value, velocity };
}
