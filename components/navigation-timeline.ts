import { ASSEMBLY_SECONDS } from "./loading-timeline.ts";

export const MENU_FADE_SECONDS = 0.32;
export const CHAPTER_ASSEMBLY_SECONDS = 2.35;
export const CHAPTER_SETTLE_SECONDS = 1.1;

function smoothProgress(seconds: number, duration: number) {
  const t = Math.min(1, Math.max(0, seconds / duration));
  return t * t * (3 - 2 * t);
}

export function menuDismissOpacity(seconds: number, reduced = false) {
  return reduced ? 0 : 1 - smoothProgress(seconds, MENU_FADE_SECONDS);
}

export type NavigationPhase = "dismiss" | "assemble" | "settle" | "background";
export function navigationFrame(phase: NavigationPhase, seconds: number, reduced = false) {
  const duration = phase === "assemble" ? CHAPTER_ASSEMBLY_SECONDS
    : phase === "dismiss" ? MENU_FADE_SECONDS
    : phase === "settle" ? CHAPTER_SETTLE_SECONDS : Infinity;
  const progress = reduced ? 1 : Math.min(1, Math.max(0, seconds / duration));
  const smooth = progress * progress * (3 - 2 * progress);
  return {
    buildTime: phase === "dismiss" ? 0 : phase === "assemble" ? smooth * ASSEMBLY_SECONDS : ASSEMBLY_SECONDS,
    surfaceOpacity: phase === "dismiss" ? 0 : phase === "assemble" ? smooth : 1,
    assemblyLight: reduced ? 0 : phase === "assemble" ? 1 : phase === "settle" ? 1 - smooth : 0,
    done: Number.isFinite(duration) && progress === 1,
  };
}
