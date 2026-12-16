import type { NavigationPhase } from "./navigation-timeline.ts";
import { stepIntroScroll } from "./loading-timeline.ts";
import { SITE_SECTIONS } from "./site-sections.ts";

export function sectionFromHash(hash: string) {
  return SITE_SECTIONS.findIndex(section => hash === `#${section.slug}`);
}

export function sectionScrollTarget(top: number, max: number) {
  return Math.min(Math.max(0, top), Math.max(0, max));
}

export const STRIPE_STAGGER = 0.035;
export const STRIPE_ARRIVAL = 0.34;

export function stripeTravel(progress: number) {
  return Math.min(1, Math.max(0, progress)) ** 3;
}

export type ChapterScrollRange = { start: number; end: number };

export function nextChapterScrollRange<Range extends ChapterScrollRange>(current: number, target: number, ranges: readonly Range[]) {
  if (target > current) return ranges.find(range => current < range.end && target > range.start);
  if (target < current) return ranges.findLast(range => current > range.start && target < range.end);
}

export function stepChapterScroll(current: number, target: number, dt: number, height: number, ranges: readonly ChapterScrollRange[]) {
  const range = nextChapterScrollRange(current, target, ranges);
  if (range && current >= range.start && current <= range.end) {
    const length = range.end - range.start;
    const goal = (target - range.start) / length;
    const next = stepIntroScroll((current - range.start) / length, goal, dt, false, 3.2 * length / height);
    if (next === goal) return Math.min(range.end, Math.max(range.start, target));
    return Math.min(range.end, Math.max(range.start, range.start + next * length));
  }
  const edge = range ? target > current ? range.start : range.end : target;
  const goal = (edge - current) / height;
  const next = stepIntroScroll(0, goal, dt, false, 0.24);
  return next === goal ? edge : current + next * height;
}

// The gallery is the only internal stop between Projects and Experience.
export const galleryStop = SITE_SECTIONS.findIndex(section => section.slug === "projects") + 1;
export const scrollSteps = SITE_SECTIONS.length;
export function scrollStop(step: number, distance: number) {
  return Math.round(step * distance / scrollSteps);
}

export function chapterScrollStop(index: number, distance: number) {
  return scrollStop(index >= galleryStop ? index + 1 : index, distance);
}

export function chapterScrollBoundary(rendered: number, distance: number, direction: -1 | 1) {
  const first = direction > 0 ? 1 : scrollSteps - 1;
  for (let index = first; index >= 0 && index <= scrollSteps; index += direction) {
    const stop = scrollStop(index, distance);
    if ((stop - rendered) * direction > 0.5) return stop;
  }
  return direction > 0 ? distance : 0;
}

export function chapterScrollIntent(delta: number, target: number, rendered: number, distance: number) {
  // A queued destination never unlocks the following chapter. Only arrival does.
  const direction = delta > 0 ? 1 : -1;
  const boundary = chapterScrollBoundary(rendered, distance, direction);
  const start = (target - rendered) * direction < -.5 ? rendered : target;
  return direction > 0 ? Math.min(start + delta, boundary) : Math.max(start + delta, boundary);
}

export type PortfolioScrollPosition = { top: number; distance: number };

export function restorePortfolioScroll({ top, distance }: PortfolioScrollPosition, nextDistance: number) {
  return distance ? sectionScrollTarget(top * nextDistance / distance, nextDistance) : 0;
}

function phaseProgress(offset: number, start: number, end: number) {
  // ScrollTop can land within a fraction of a CSS pixel of an integer stop.
  return offset <= start + 0.5 ? 0 : offset >= end - 0.5 ? 1 : (offset - start) / (end - start);
}

function smoothProgress(progress: number) {
  const t = Math.min(1, Math.max(0, progress));
  return t * t * (3 - 2 * t);
}

export const CHAPTER_SNAP_IDLE_MS = 380;
export const CHAPTER_WHEEL_SECONDS = 1.15;
export const CHAPTER_SNAP_SECONDS = 1.1;

export function chapterWheelEasing(progress: number) {
  return Math.min(1, 1.001 - 2 ** (-10 * progress));
}

export function chapterSnapEasing(progress: number) {
  return 1 - (1 - progress) ** 4;
}

export function chapterSnapTarget(top: number, distance: number) {
  const { step, progress } = portfolioFlow(top, distance);
  if (progress === 0 || progress === 1) return;
  if (step === galleryStop - 1 || step === galleryStop) {
    return scrollStop(step + Number(progress >= .5), distance);
  }
  if (progress >= 0.01 && progress <= 0.3) return scrollStop(step, distance);
  if (progress >= 0.7 && progress <= 0.99) return scrollStop(step + 1, distance);
}

export function portfolioFlow(top: number, distance: number, backward = false) {
  const offset = sectionScrollTarget(top, distance);
  let step = 0;
  while (distance > 0 && step < scrollSteps - 1 && offset + 0.5 >= scrollStop(step + 1, distance)) step++;
  const progress = phaseProgress(offset, scrollStop(step, distance), scrollStop(step + 1, distance));
  const entering = step === galleryStop - 1;
  const leaving = step === galleryStop;
  const gallery = entering ? progress : leaving ? 1 - progress : 0;
  const lower = step >= galleryStop ? step - 1 : step;
  const upper = entering ? lower : lower + 1;
  // Let the J open onto the backdrop before the same wave crosses both titles.
  const waveProgress = entering ? 0 : leaving ? Math.max(0, (progress - .2) / .8) : progress;
  const blend = smoothProgress(progress) * (upper - lower);
  return {
    step, gallery, waveProgress,
    section: progress >= .5 ? upper : lower,
    position: lower + blend,
    travel: lower + progress * (upper - lower),
    lower, upper, blend, progress,
    waveTarget: backward ? lower : upper,
  };
}

export function portfolioVisibility(section: number, phase: NavigationPhase, menuMounted: boolean) {
  const contentVisible = section >= 0 && phase !== "dismiss";
  const menuVisible = menuMounted && !contentVisible;
  return { contentVisible, menuVisible };
}
