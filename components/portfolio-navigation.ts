import type { NavigationPhase } from "./navigation-timeline.ts";
import { SITE_SECTIONS } from "./site-sections.ts";

export function sectionFromHash(hash: string) {
  return SITE_SECTIONS.findIndex(section => hash === `#${section.slug}`);
}

export function sectionScrollTarget(top: number, max: number) {
  return Math.min(Math.max(0, top), Math.max(0, max));
}

export function portfolioFlow(top: number, height: number, starts: readonly number[]) {
  const readingLine = top + height * 0.30;
  let section = 0;
  let position = 0;
  let separation = 0;
  const radius = Math.max(1, height * 0.27);
  for (let i = 1; i < starts.length; i++) {
    const distance = readingLine - starts[i];
    if (distance >= 0) section = i;
    const t = Math.max(0, Math.min(1, (distance + radius) / (radius * 2)));
    position += t * t * (3 - 2 * t);
    separation = Math.max(separation, 4 * t * (1 - t));
  }
  return { section, position, separation, travel: top / Math.max(1, height) };
}

export function portfolioVisibility(section: number, phase: NavigationPhase, menuMounted: boolean) {
  const contentVisible = section >= 0 && phase !== "dismiss";
  const menuVisible = menuMounted && !contentVisible;
  return { contentVisible, menuVisible };
}
