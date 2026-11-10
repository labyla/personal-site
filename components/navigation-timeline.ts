import { ASSEMBLY_SECONDS } from "./loading-timeline.ts";

export type NavigationPhase = "cover" | "covered" | "dim" | "background" | "fade-out" | "return-covered" | "uncover";
export function isMenuReturn(phase?: NavigationPhase) {
  return phase === "fade-out" || phase === "return-covered" || phase === "uncover";
}
export function navigationFrame(phase: NavigationPhase, seconds: number, reduced = false) {
  const duration = phase === "cover" || phase === "uncover" ? ASSEMBLY_SECONDS
    : phase === "dim" ? 1.2 : phase === "fade-out" ? 0.45 : Infinity;
  const progress = reduced ? 1 : Math.min(1, Math.max(0, seconds / duration));
  const smooth = progress * progress * (3 - 2 * progress);
  return {
    buildTime: phase === "cover" ? progress * ASSEMBLY_SECONDS : phase === "uncover" ? (1 - progress) * ASSEMBLY_SECONDS : phase === "fade-out" ? ASSEMBLY_SECONDS - Math.min(seconds, 0.45) : phase === "return-covered" ? ASSEMBLY_SECONDS - 0.45 : ASSEMBLY_SECONDS,
    light: phase === "cover" || phase === "covered" ? 1 : phase === "dim" ? 1 - smooth : phase === "fade-out" ? smooth : phase === "return-covered" || phase === "uncover" ? 1 : 0,
    done: Number.isFinite(duration) && progress === 1,
  };
}
