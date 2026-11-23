"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { Color, DataTexture, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer, WebGLRenderTarget } from "three";
import { createPanelMaterial } from "./panel-material";
import { navigationFrame, type NavigationPhase } from "./navigation-timeline";
import { FLOW_SIZE, PointerFlow } from "./pointer-flow";
import { renderResolution } from "./render-resolution";
import type { portfolioFlow } from "./portfolio-navigation";
import { SITE_SECTIONS } from "./site-sections";
import { carouselLayout } from "./menu-carousel";
import { createChapterBannerMaterial } from "./chapter-banner-material";
import { gaussianBlurShader } from "./screen-blur";
import { menuRibbonShader } from "./wave-panel";

export function PageTransition({ phase, section, flow: scrollFlow, scrollRef, menuWaveClock, onComplete }: {
  phase: NavigationPhase; section: number; onComplete: () => void;
  flow: RefObject<ReturnType<typeof portfolioFlow>>;
  scrollRef: RefObject<HTMLDivElement | null>;
  menuWaveClock: RefObject<number>;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const state = useRef({ phase, section, onComplete });
  const wakeRef = useRef<() => void>(() => {});
  useLayoutEffect(() => { state.current = { phase, section, onComplete }; wakeRef.current(); }, [phase, section, onComplete]);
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
    renderer.autoClear = false;
    host.append(renderer.domElement);
    const flow = new PointerFlow();
    const sources = [{ x: 0, y: 0, active: false }];
    const pointer = new Vector2(-10000, -10000);
    const pointerTarget = new Vector2();
    const flowTexture = new DataTexture(flow.pixels, FLOW_SIZE, FLOW_SIZE);
    flowTexture.minFilter = flowTexture.magFilter = LinearFilter;
    flowTexture.needsUpdate = true;
    const material = createPanelMaterial(flowTexture);
    material.transparent = true;
    material.uniforms.coverMode.value = 1;
    const palette = SITE_SECTIONS.map(section => new Color(section.color).convertLinearToSRGB());
    const tint = new Color();
    let position = scrollFlow.current.position;
    let travel = scrollFlow.current.travel;
    let separation = 0;
    const geometry = new PlaneGeometry(2, 2);
    const scene = new Scene();
    const banner = createChapterBannerMaterial(material.vertexShader);
    const glassImage = new WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false });
    const horizontalBlur = new WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false });
    const blurStep = { value: new Vector2() };
    const blurRanges = SITE_SECTIONS.map(() => new Vector2(2, 2));
    const blurMaterial = new ShaderMaterial({
      uniforms: { source: { value: glassImage.texture }, blurStep },
      vertexShader: material.vertexShader,
      depthTest: false, depthWrite: false,
      fragmentShader: `
        varying vec2 vUv;
        uniform sampler2D source;
        uniform vec2 blurStep;
        ${gaussianBlurShader}
        void main() { gl_FragColor = gaussianBlur(source, vUv, vec2(blurStep.x, 0.0)); }`,
    });
    const backdropMaterial = new ShaderMaterial({
      uniforms: {
        source: { value: glassImage.texture }, blur: { value: horizontalBlur.texture }, blurStep,
        ranges: { value: blurRanges },
        viewSize: material.uniforms.resolution, waveScale: banner.material.uniforms.scale,
        waveTime: banner.material.uniforms.time, pointer: { value: pointer },
      },
      vertexShader: material.vertexShader,
      depthTest: false, depthWrite: false,
      fragmentShader: `
        varying vec2 vUv;
        uniform sampler2D source, blur;
        uniform vec2 blurStep, ranges[${SITE_SECTIONS.length}], viewSize, waveScale, pointer;
        uniform float waveTime;
        ${gaussianBlurShader}
        ${menuRibbonShader}
        void main() {
          float blend = 0.0;
          vec2 bend = vec2(0.0);
          vec3 waveLight = vec3(0.0);
          float crestFocus = 0.0;
          float glassGlow = 0.0;
          vec3 spillLight = vec3(0.0);
          for (int i = 0; i < ${SITE_SECTIONS.length}; i++) {
            vec2 range = ranges[i];
            float edge = min(vUv.y - range.x, range.y - vUv.y);
            if (edge <= 0.0) continue;
            float height = range.y - range.x;
            float y = vUv.y - (range.x + range.y) * 0.5;
            vec2 uv = vec2(vUv.x - 0.5, y) * viewSize / waveScale;
            float reaction = menuRibbonReaction(uv, (vUv * viewSize - pointer) / waveScale, waveTime);
            vec3 bands = menuRibbonBands(uv, i, i, 0.0, waveTime, reaction);
            vec3 ribbons = 1.0 - smoothstep(vec3(0.82), vec3(2.35), abs(bands + 0.35));
            float aroundWaves = 1.0 - (1.0 - ribbons.x) * (1.0 - ribbons.y) * (1.0 - ribbons.z);
            float centre = 1.0 - smoothstep(0.10, 0.32, abs(y) / height);
            float feather = smoothstep(0.0, 0.14 * height, edge);
            blend = max(blend, (centre + (1.0 - centre) * aroundWaves) * feather);
            // The same traveling ridges act as a local slope in the glass.
            vec3 ridge = bands + 0.55;
            float slope = clamp(dot(ridge * exp(-ridge * ridge * 1.6), vec3(1.0)), -0.55, 0.55);
            float reach = min(96.0, min(viewSize.x, viewSize.y) * 0.15);
            bend += vec2(0.32, 1.0) * slope * feather * reach / viewSize;
            float glint = min(1.0, dot(exp(-ridge * ridge * 7.0), vec3(1.0))) * feather;
            crestFocus = max(crestFocus, glint);
            vec3 tint = panelLightTint(i);
            waveLight += tint * glint * 0.23;
            // A broad light spill follows each crest across the glass below it.
            vec3 spill = ridge + 0.40;
            vec3 glow = exp(-spill * spill * 0.85);
            float illumination = (1.0 - (1.0 - glow.x) * (1.0 - glow.y) * (1.0 - glow.z)) * feather;
            glassGlow = max(glassGlow, illumination);
            spillLight += tint * illumination;
          }
          vec2 glassUv = vUv + bend;
          vec4 glass = texture2D(source, glassUv);
          if (blend > 0.0) {
            float localBlur = blend * (1.0 - crestFocus * 0.45);
            glass = mix(glass, gaussianBlur(blur, glassUv, vec2(0.0, blurStep.y)), localBlur);
          }
          float reflection = smoothstep(0.015, 0.34, max(max(glass.r, glass.g), glass.b));
          glass.rgb *= 1.0 + glassGlow * 0.45;
          glass.rgb += spillLight * glass.a * (0.13 + 0.14 * reflection);
          glass.rgb += waveLight * glass.a * (0.44 + 0.56 * reflection);
          gl_FragColor = glass;
        }`,
    });
    const backdropScene = new Scene();
    const backdropQuad = new Mesh(geometry, blurMaterial);
    backdropScene.add(backdropQuad);
    const bannerScene = new Scene();
    const scroll = scrollRef.current!;
    const banners = Array.from(scroll.querySelectorAll<HTMLElement>("[data-wave-banner]"));
    let rectangles: DOMRect[] = [];
    let geometryDirty = true;
    let viewWidth = 1, viewHeight = 1;
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    scene.add(new Mesh(geometry, material));
    bannerScene.add(new Mesh(geometry, banner.material));
    scroll.dataset.waveHeaders = "";
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let previous: number | undefined;
    let elapsed = 0, time = 0;
    let bannerTime = 0;
    let current = state.current.phase;
    let notified = false;
    function wake() { if (!document.hidden) renderer.setAnimationLoop(render); }
    function applyTheme(dt: number) {
      const reading = current === "background" || current === "assemble";
      const field = scrollFlow.current;
      const ease = preference.matches || current !== "background" ? 1 : 1 - Math.exp(-dt * 9);
      position += ((preference.matches ? field.section : field.position) - position) * ease;
      travel += ((preference.matches ? 0 : field.travel) - travel) * ease;
      separation += ((preference.matches ? 0 : field.separation) - separation) * ease;
      const index = Math.floor(position);
      tint.copy(palette[index]).lerp(palette[Math.min(index + 1, palette.length - 1)], position - index);
      if (current === "assemble") tint.copy(palette[state.current.section]);
      material.uniforms.transitionTint.value.set(tint.r, tint.g, tint.b);
      const closing = Math.max(0, position - 2);
      const weight = Number(reading);
      material.uniforms.contentFlow.value.set(travel * weight, separation * weight, closing * weight, weight);
    }
    function resizeCanvas() {
      const { width, height } = host.getBoundingClientRect();
      viewWidth = width; viewHeight = height;
      renderer.setPixelRatio(Math.min(renderResolution(width, height, devicePixelRatio).pixelRatio, width < 640 ? 1 : 1.35));
      renderer.setSize(width, height);
      const ratio = renderer.getPixelRatio();
      glassImage.setSize(Math.max(1, Math.floor(width * ratio)), Math.max(1, Math.floor(height * ratio)));
      horizontalBlur.setSize(Math.max(1, Math.ceil(width / 2)), Math.max(1, Math.ceil(height / 2)));
      blurStep.value.set(8 / Math.max(1, width), 8 / Math.max(1, height));
      material.uniforms.resolution.value.set(width, height);
      const card = carouselLayout(width, height)[0];
      banner.material.uniforms.scale.value.set(card.width, card.height);
      geometryDirty = true;
      wake();
    }
    function measureBanners() { geometryDirty = true; wake(); }
    function drawGlass(blurBehindBanner: boolean) {
      if (!blurBehindBanner) { renderer.render(scene, camera); return; }
      renderer.setRenderTarget(glassImage);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(horizontalBlur);
      backdropQuad.material = blurMaterial;
      renderer.render(backdropScene, camera);
      renderer.setRenderTarget(null);
      backdropQuad.material = backdropMaterial;
      renderer.render(backdropScene, camera);
    }
    function draw(frame: ReturnType<typeof navigationFrame>) {
      renderer.setViewport(0, 0, viewWidth, viewHeight);
      renderer.clear();
      if (geometryDirty) {
        rectangles = banners.map(element => element.getBoundingClientRect());
        geometryDirty = false;
      }
      const entering = current === "title" || current === "assemble";
      const { uniforms } = banner.material;
      uniforms.time.value = bannerTime;
      if (frame.surfaceOpacity > 0) {
        const blurBehindBanner = frame.bannerOpacity > 0 && (entering || rectangles.some(rect => rect.bottom > 0 && rect.top < viewHeight));
        if (blurBehindBanner) rectangles.forEach((rect, index) => {
          const range = blurRanges[index];
          if (entering) {
            if (index === state.current.section) range.set(0, 1);
            else range.set(2, 2);
          } else range.set(1 - rect.bottom / viewHeight, 1 - rect.top / viewHeight);
        });
        drawGlass(blurBehindBanner);
      }
      if (frame.bannerOpacity <= 0) return;
      uniforms.titleReveal.value = frame.titleReveal;
      uniforms.bannerOpacity.value = frame.bannerOpacity;
      rectangles.forEach((rect, index) => {
        if ((entering && index !== state.current.section) || rect.bottom <= 0 || rect.top >= viewHeight || !rect.width) return;
        uniforms.section.value = index;
        const height = entering ? viewHeight : rect.height;
        const bottom = entering ? viewHeight : rect.bottom;
        uniforms.size.value.set(viewWidth, height);
        uniforms.pointer.value.set(pointer.x - viewWidth * 0.5, pointer.y - (viewHeight - bottom + height * 0.5));
        uniforms.titleScale.value = Math.min(1.05, height * 0.205 / 192, rect.width * 0.84 / banner.widths[index]);
        renderer.setViewport(0, viewHeight - bottom, viewWidth, height);
        renderer.render(bannerScene, camera);
      });
    }
    function render(now: number) {
      if (document.hidden) { previous = undefined; renderer.setAnimationLoop(null); return; }
      const dt = previous === undefined ? 0 : Math.min((now - previous) / 1000, 0.1);
      previous = now;
      const next = state.current.phase;
      if (next !== current) {
        if (next === "title") bannerTime = menuWaveClock.current;
        current = next; elapsed = 0; notified = false;
      }
      elapsed += dt;
      const frame = navigationFrame(current, elapsed, preference.matches);
      applyTheme(dt);
      material.uniforms.buildTime.value = frame.buildTime;
      material.uniforms.surfaceOpacity.value = frame.surfaceOpacity;
      const interactive = current !== "dismiss" && !preference.matches;
      material.uniforms.interactive.value = Number(interactive);
      if (!preference.matches) time += dt;
      if (!preference.matches) bannerTime += dt;
      material.uniforms.time.value = time;
      if (current === "background" && !preference.matches) material.uniforms.driftTime.value += dt * (1 - 0.65 * Math.max(0, position - 2));
      if (interactive && flow.updateMany(dt, sources, material.uniforms.resolution.value.x / material.uniforms.resolution.value.y)) flowTexture.needsUpdate = true;
      if (interactive && sources[0].active) {
        pointerTarget.set(sources[0].x * viewWidth, sources[0].y * viewHeight);
        if (pointer.x < 0) pointer.copy(pointerTarget);
        else pointer.lerp(pointerTarget, 1 - Math.exp(-dt * 8));
      } else pointer.set(-10000, -10000);
      draw(frame);
      if (!notified && frame.done) { notified = true; state.current.onComplete(); }
      if (current === "background" && preference.matches) renderer.setAnimationLoop(null);
    }
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch" || preference.matches) return;
      sources[0].x = event.clientX / innerWidth; sources[0].y = 1 - event.clientY / innerHeight;
      sources[0].active = true;
      wake();
    };
    const leave = () => { sources[0].active = false; };
    const pointerOut = (event: PointerEvent) => { if (!event.relatedTarget) leave(); };
    const visibility = () => { previous = undefined; if (document.hidden) renderer.setAnimationLoop(null); else wake(); };
    wakeRef.current = wake;
    resizeCanvas();
    const initial = navigationFrame(current, 0, preference.matches);
    material.uniforms.buildTime.value = initial.buildTime;
    applyTheme(0);
    draw(initial);
    const resize = new ResizeObserver(resizeCanvas);
    resize.observe(host);
    const layout = new ResizeObserver(measureBanners);
    const main = scroll.querySelector("main");
    if (main) layout.observe(main);
    banners.forEach(element => { if (element.parentElement) layout.observe(element.parentElement); });
    scroll.addEventListener("scroll", measureBanners, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerout", pointerOut);
    window.addEventListener("blur", leave);
    document.addEventListener("visibilitychange", visibility);
    preference.addEventListener("change", wake);
    return () => {
      wakeRef.current = () => {};
      resize.disconnect(); renderer.setAnimationLoop(null);
      layout.disconnect(); scroll.removeEventListener("scroll", measureBanners);
      delete scroll.dataset.waveHeaders;
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerout", pointerOut); window.removeEventListener("blur", leave);
      document.removeEventListener("visibilitychange", visibility); preference.removeEventListener("change", wake);
      material.dispose(); geometry.dispose(); flowTexture.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
      banner.text.dispose(); banner.material.dispose();
      glassImage.dispose(); horizontalBlur.dispose(); blurMaterial.dispose(); backdropMaterial.dispose();
    };
  }, [scrollFlow, scrollRef, menuWaveClock]);
  const idle = phase === "background";
  return <div ref={hostRef} className="page-transition" data-phase={phase} role={idle ? undefined : "status"} aria-hidden={idle || undefined} aria-label={idle ? undefined : "Переход между страницами"} />;
}
