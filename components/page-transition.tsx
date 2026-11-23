"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { Color, DataTexture, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, Scene, WebGLRenderer } from "three";
import { createPanelMaterial } from "./panel-material";
import { navigationFrame, type NavigationPhase } from "./navigation-timeline";
import { FLOW_SIZE, PointerFlow } from "./pointer-flow";
import { renderResolution } from "./render-resolution";
import type { portfolioFlow } from "./portfolio-navigation";
import { SITE_SECTIONS } from "./site-sections";

export function PageTransition({ phase, color, flow: scrollFlow, onComplete }: {
  phase: NavigationPhase; color: string; onComplete: () => void;
  flow: RefObject<ReturnType<typeof portfolioFlow>>;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const state = useRef({ phase, color, onComplete });
  const wakeRef = useRef<() => void>(() => {});
  useLayoutEffect(() => { state.current = { phase, color, onComplete }; wakeRef.current(); }, [phase, color, onComplete]);
  useLayoutEffect(() => {
    const host = hostRef.current!;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: false, depth: false, stencil: false });
    } catch {
      wakeRef.current = () => {
        if (state.current.phase !== "background") state.current.onComplete();
      };
      wakeRef.current();
      return () => { wakeRef.current = () => {}; };
    }
    renderer.setClearColor(0, 0);
    host.append(renderer.domElement);
    const flow = new PointerFlow();
    const sources = [{ x: 0, y: 0, active: false }];
    const flowTexture = new DataTexture(flow.pixels, FLOW_SIZE, FLOW_SIZE);
    flowTexture.minFilter = flowTexture.magFilter = LinearFilter;
    flowTexture.needsUpdate = true;
    const material = createPanelMaterial(flowTexture);
    material.transparent = true;
    material.uniforms.coverMode.value = 1;
    const palette = SITE_SECTIONS.map(section => new Color(section.color).convertLinearToSRGB());
    const tint = new Color();
    let targetColor = "";
    const targetTint = new Color();
    let position = scrollFlow.current.position;
    let travel = scrollFlow.current.travel;
    let separation = 0;
    const geometry = new PlaneGeometry(2, 2);
    const scene = new Scene();
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    scene.add(new Mesh(geometry, material));
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let previous: number | undefined;
    let elapsed = 0, time = 0;
    let current = state.current.phase;
    let notified = false;
    function wake() { if (!document.hidden) renderer.setAnimationLoop(render); }
    function applyTheme(dt: number, light: number) {
      const reading = current === "background" || current === "dim" || current === "fade-out";
      const field = scrollFlow.current;
      const ease = preference.matches || current !== "background" ? 1 : 1 - Math.exp(-dt * 9);
      position += ((preference.matches ? field.section : field.position) - position) * ease;
      travel += ((preference.matches ? 0 : field.travel) - travel) * ease;
      separation += ((preference.matches ? 0 : field.separation) - separation) * ease;
      if (state.current.color !== targetColor) {
        targetColor = state.current.color;
        targetTint.set(targetColor).convertLinearToSRGB();
      }
      const index = Math.floor(position);
      tint.copy(palette[index]).lerp(palette[Math.min(index + 1, palette.length - 1)], position - index);
      if (current === "cover" || current === "covered") tint.copy(targetTint);
      if (current === "dim") tint.lerp(targetTint, light);
      material.uniforms.transitionTint.value.set(tint.r, tint.g, tint.b);
      const closing = Math.max(0, position - 2);
      const weight = reading ? 1 - light : 0;
      material.uniforms.contentFlow.value.set(travel * weight, separation * weight, closing * weight, weight);
    }
    function resizeCanvas() {
      const { width, height } = host.getBoundingClientRect();
      renderer.setPixelRatio(Math.min(renderResolution(width, height, devicePixelRatio).pixelRatio, width < 640 ? 1 : 1.35));
      renderer.setSize(width, height);
      material.uniforms.resolution.value.set(width, height);
      wake();
    }
    function render(now: number) {
      if (document.hidden) { previous = undefined; renderer.setAnimationLoop(null); return; }
      const dt = previous === undefined ? 0 : Math.min((now - previous) / 1000, 0.1);
      previous = now;
      const next = state.current.phase;
      if (next !== current) {
        const continuingReturn = next === "uncover" && (current === "fade-out" || current === "return-covered");
        current = next; elapsed = continuingReturn ? 0.45 : 0; notified = false;
      }
      elapsed += dt;
      const frame = navigationFrame(current, elapsed, preference.matches);
      applyTheme(dt, frame.light);
      material.uniforms.buildTime.value = frame.buildTime;
      material.uniforms.assemblyLight.value = frame.light;
      const interactive = ["dim", "background", "fade-out"].includes(current) && !preference.matches;
      material.uniforms.interactive.value = Number(interactive);
      if (!preference.matches) time += dt;
      material.uniforms.time.value = time;
      if (current === "background" && !preference.matches) material.uniforms.driftTime.value += dt * (1 - 0.65 * Math.max(0, position - 2));
      if (interactive && flow.updateMany(dt, sources, material.uniforms.resolution.value.x / material.uniforms.resolution.value.y)) flowTexture.needsUpdate = true;
      renderer.render(scene, camera);
      if (!notified && frame.done) { notified = true; state.current.onComplete(); }
      if ((current === "background" && preference.matches) || current === "covered" || current === "return-covered") renderer.setAnimationLoop(null);
    }
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch" || preference.matches || current === "cover" || current === "uncover") return;
      sources[0].x = event.clientX / innerWidth; sources[0].y = 1 - event.clientY / innerHeight;
      sources[0].active = true;
      wake();
    };
    const leave = () => { sources[0].active = false; };
    const visibility = () => { previous = undefined; if (document.hidden) renderer.setAnimationLoop(null); else wake(); };
    wakeRef.current = wake;
    resizeCanvas();
    const initial = navigationFrame(current, 0, preference.matches);
    material.uniforms.buildTime.value = initial.buildTime;
    material.uniforms.assemblyLight.value = initial.light;
    applyTheme(0, initial.light);
    renderer.render(scene, camera);
    const resize = new ResizeObserver(resizeCanvas);
    resize.observe(host);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerout", leave);
    window.addEventListener("blur", leave);
    document.addEventListener("visibilitychange", visibility);
    preference.addEventListener("change", wake);
    return () => {
      wakeRef.current = () => {};
      resize.disconnect(); renderer.setAnimationLoop(null);
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerout", leave); window.removeEventListener("blur", leave);
      document.removeEventListener("visibilitychange", visibility); preference.removeEventListener("change", wake);
      material.dispose(); geometry.dispose(); flowTexture.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, [scrollFlow]);
  const idle = phase === "background";
  return <div ref={hostRef} className="page-transition" data-phase={phase} role={idle ? undefined : "status"} aria-hidden={idle || undefined} aria-label={idle ? undefined : "Переход между страницами"} />;
}
