import { ASSEMBLY_SECONDS } from "./loading-timeline.ts";

export const MENU_DISMISS_SECONDS = 0.42;
export const CHAPTER_TITLE_SECONDS = 0.58;
export type NavigationPhase = "dismiss" | "title" | "assemble" | "background";
export function navigationFrame(phase: NavigationPhase, seconds: number, reduced = false) {
  const duration = phase === "assemble" ? ASSEMBLY_SECONDS
    : phase === "dismiss" ? MENU_DISMISS_SECONDS : phase === "title" ? CHAPTER_TITLE_SECONDS : Infinity;
  const progress = reduced ? 1 : Math.min(1, Math.max(0, seconds / duration));
  const smooth = progress * progress * (3 - 2 * progress);
  return {
    buildTime: phase === "dismiss" || phase === "title" ? 0 : phase === "assemble" ? progress * ASSEMBLY_SECONDS : ASSEMBLY_SECONDS,
    surfaceOpacity: phase === "dismiss" || phase === "title" ? 0 : phase === "assemble" ? smooth : 1,
    titleReveal: phase === "title" ? smooth : 1,
    bannerOpacity: phase === "dismiss" ? 0 : 1,
    done: Number.isFinite(duration) && progress === 1,
  };
}
