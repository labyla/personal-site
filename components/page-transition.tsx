"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { CanvasTexture, Color, DataTexture, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector4, WebGLRenderer, WebGLRenderTarget } from "three";
import { createPanelMaterial } from "./panel-material";
import { navigationFrame, type NavigationPhase } from "./navigation-timeline";
import { FLOW_SIZE, PointerFlow } from "./pointer-flow";
import { chapterGlassRatio, renderResolution } from "./render-resolution";
import { aboutAbsorptionShader } from "./about-absorption";
import { paintCopy } from "./about-lettering";
import { aboutLightShader } from "./about-light";
import { aboutFrame, chapterBeamEdge, type portfolioFlow } from "./portfolio-navigation";
import { SITE_SECTIONS } from "./site-sections";
import { carouselLayout } from "./menu-carousel";
import { chapterRibbonFieldShader, chapterTitleMaskShader, chapterTitleScale, createChapterBannerMaterial } from "./chapter-banner-material";
import { chapterWaveShader } from "./wave-background";
import { menuNoiseShader } from "./menu-grain";
import { gaussianBlurShader } from "./screen-blur";
import { menuRibbonShader } from "./wave-panel";

export function PageTransition({ phase, section, startedAt, flow: scrollFlow, scrollRef, menuWaveClock, menuWavePointer, onComplete }: {
  phase: NavigationPhase; section: number; onComplete: () => void;
  startedAt: number;
  flow: RefObject<ReturnType<typeof portfolioFlow>>;
  scrollRef: RefObject<HTMLDivElement | null>;
  menuWaveClock: RefObject<number>;
  menuWavePointer: RefObject<{ x: number; y: number }>;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const state = useRef({ phase, section, startedAt, onComplete });
  const wakeRef = useRef<() => void>(() => {});
  useLayoutEffect(() => { state.current = { phase, section, startedAt, onComplete }; wakeRef.current(); }, [phase, section, startedAt, onComplete]);
  function setupRenderer() {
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
    const geometry = new PlaneGeometry(2, 2);
    const scene = new Scene();
    const banner = createChapterBannerMaterial(material.vertexShader);
    const glassImage = new WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false });
    const horizontalBlur = new WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false });
    const blurStep = { value: new Vector2() };
    const compositeRibbons = { value: false };
    const chapterProgress = { value: 0 };
    const ink = { value: null as CanvasTexture | null };
    const inkScale = { value: new Vector2() };
    const beams = { value: new Vector4() };
    const surfacing = { value: false };
    material.uniforms.beams = beams;
    material.uniforms.waveScale = banner.ribbonUniforms.waveScale;
    material.uniforms.waveTime = banner.ribbonUniforms.waveTime;
    const projectsReveal = { value: 0 };
    const waveTarget = { value: 0 };
    const ribbonTintTo = { value: 0 };
    const nextTitle = { value: -1 };
    const nextTitleScale = { value: 1 };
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
        source: { value: glassImage.texture }, blur: { value: horizontalBlur.texture }, blurStep, compositeRibbons, chapterProgress, waveTarget, ribbonTintTo, nextTitle, nextTitleScale,
        projectsReveal, surfacing, beams, ink, inkScale,
        ...banner.ribbonUniforms,
        ...banner.titleUniforms,
        viewSize: material.uniforms.resolution,
      },
      vertexShader: material.vertexShader,
      depthTest: false, depthWrite: false,
      fragmentShader: `
        varying vec2 vUv;
        uniform sampler2D source, blur;
        uniform vec2 blurStep, viewSize;
        uniform bool compositeRibbons;
        uniform float chapterProgress, nextTitleScale, projectsReveal;
        uniform int nextTitle, waveTarget, ribbonTintTo;
        ${menuNoiseShader}
        ${chapterWaveShader}
        ${gaussianBlurShader}
        ${menuRibbonShader}
        ${aboutLightShader}
        ${chapterRibbonFieldShader}
        ${chapterTitleMaskShader}
        vec3 aboutTitleGlyph(vec2 point) {
          return titleMask(point * viewSize, 0, titleScale);
        }
        #define CHAPTER_COPY
        ${aboutAbsorptionShader}

        float softTitleInk(vec2 point, int index, float scale, float edge, float softness) {
          vec3 mask = titleMask(point, index, scale);
          float distance = (dot(mask.gb, vec2(255.0, 255.0 / 256.0)) - 128.0) * scale;
          float softInk = 1.0 - smoothstep(-edge, edge, distance);
          return mix(mask.r, softInk, smoothstep(0.0, 0.25, softness));
        }

        void main() {
          vec3 beamLight = vec3(0.);
          vec3 glassResponse = vec3(0.);
          float edge = 0., strands = 0.;
          if (beams.y > 0.) {
            beamLight = aboutLight(vUv - .5, waveScale / viewSize, viewSize.x / viewSize.y,
              waveTime, beams.x, beams.z, edge, strands, glassResponse);
          }
          float y = vUv.y - 0.5;
          vec2 point = (vUv - 0.5) * viewSize;
          vec3 bands = chapterRibbons(point);
          float visibility = 1. - beams.y;
          vec3 ribbons = visibility * (1.0 - smoothstep(vec3(0.82), vec3(2.35), abs(bands + 0.35)));
          float aroundWaves = 1.0 - (1.0 - ribbons.x) * (1.0 - ribbons.y) * (1.0 - ribbons.z);
          float centre = 1.0 - smoothstep(0.10, 0.32, abs(y));
          float feather = smoothstep(0.0, 0.14, 0.5 - abs(y));
          float blend = (centre + (1.0 - centre) * aroundWaves) * feather;
          vec3 ridge = bands + 0.55;
          float slope = clamp(dot(ridge * exp(-ridge * ridge * 1.6), vec3(visibility)), -0.55, 0.55);
          float reach = min(96.0, min(viewSize.x, viewSize.y) * 0.15);
          vec2 bend = vec2(0.32, 1.0) * slope * feather * reach / viewSize;
          float crestFocus = min(1.0, dot(exp(-ridge * ridge * 7.0), vec3(visibility))) * feather;
          vec3 spill = ridge + 0.40;
          vec3 glow = visibility * exp(-spill * spill * 0.85);
          float glassGlow = (1.0 - (1.0 - glow.x) * (1.0 - glow.y) * (1.0 - glow.z)) * feather;
          vec2 glassUv = vUv + bend
            + glassResponse.xy * reach * .19 / viewSize;
          vec2 titleUv = vUv;
          float reveal = chapterProgress;
          float rimLight = 0.0;
          float waveBlur = 0.0;
          if (compositeRibbons && chapterProgress > 0.0 && chapterProgress < 1.0) {
            float age = chapterWaveAge(chapterProgress, viewSize);
            float distance = chapterWaveDistance(vUv, viewSize, age);
            reveal = chapterWaveReveal(distance, age);
            if (abs(distance) < 0.16) {
              float shortSide = min(viewSize.x, viewSize.y);
              vec2 radial = vUv * viewSize;
              float radius = length(radial);
              vec3 profile = portalWaveProfile(distance, age, radius / shortSide);
              rimLight = profile.x;
              vec2 outward = radial / max(radius, 1.0) * shortSide / viewSize;
              titleUv += outward * portalWaveRefraction(distance, profile.y);
              waveBlur = (1.0 - smoothstep(0.0, 0.14, abs(distance)))
                * smoothstep(0.0, 0.15, age);
            }
          }
          vec3 tint = compositeRibbons
            ? mix(panelLightTint(waveFrom), panelLightTint(ribbonTintTo), reveal)
            : chapterRibbonTint();
          vec3 waveLight = tint * crestFocus * 0.23;
          vec3 spillLight = tint * glassGlow;
          vec4 glass = texture2D(source, glassUv);
          float localBlur = max(blend * (1.0 - crestFocus * 0.45), waveBlur);
          localBlur *= 1. - .68 * beams.y;
          if (localBlur > 0.0) {
            float radius = blurStep.y * (1.0 + 1.15 * waveBlur);
            glass = mix(glass, gaussianBlur(blur, glassUv, vec2(0.0, radius)), localBlur);
          }
          float reflection = smoothstep(0.015, 0.34, max(max(glass.r, glass.g), glass.b));
          glass.rgb *= 1.0 + glassGlow * 0.45;
          glass.rgb += spillLight * glass.a * (0.13 + 0.14 * reflection);
          glass.rgb += waveLight * glass.a * (0.44 + 0.56 * reflection);
          if (compositeRibbons) {
            vec2 back, front;
            menuRibbonLayers(bands, point.x / waveScale.x, waveTime, waveBlur, 0.0, back, front);
            float waveAlpha = menuRibbonLight(back, front);
            vec3 waveColor = tint * waveAlpha;
            float beamAlpha = min(1., max(beamLight.r, max(beamLight.g, beamLight.b)));
            waveAlpha = mix(waveAlpha, beamAlpha, beams.y);
            waveColor = mix(waveColor, beamLight, beams.y);
            vec2 titlePoint = (titleUv - 0.5) * viewSize;
            // Use the warped pixel footprint, as the packed distance jumps at the atlas padding.
            float footprint = max(length(dFdx(titlePoint)), length(dFdy(titlePoint)));
            float inkEdge = max(clamp(0.65 * footprint, 0.25, 3.0), 5.0 * waveBlur);
            float oldInk = section >= 0 ? (1.0 - reveal) * softTitleInk(titlePoint, section, titleScale,
              inkEdge, waveBlur) : 0.0;
            float newInk = nextTitle >= 0 ? reveal * softTitleInk(titlePoint, nextTitle, nextTitleScale, inkEdge, waveBlur) : 0.0;
            if (section == 0 && beams.x >= .5) oldInk = 0.;
            float chapterInk = oldInk + newInk;
            // Hand the lettering to the gallery canvas before the camera moves.
            chapterInk *= 1.0 - smoothstep(0.055, 0.1, projectsReveal);
            float galleryFade = 1.0 - smoothstep(0.0, 0.46, projectsReveal);
            waveAlpha *= galleryFade;
            float visibleInk = chapterInk * (1.0 - waveAlpha);
            float under = glass.a * (1.0 - waveAlpha) * (1.0 - chapterInk);
            float alpha = under + visibleInk + waveAlpha;
            vec3 color = glass.rgb * under + vec3(0.93, 0.92, 0.96) * visibleInk + waveColor * galleryFade;
            float luminance = dot(color, vec3(0.2126, 0.7152, 0.0722));
            vec3 matte = vec3(luminance * 0.68 + alpha * 0.12);
            color = mix(color, matte, 0.26 * waveBlur);
            color += panelTint(waveTarget) * rimLight;
            alpha = max(alpha, rimLight);
            if (section == 0 && (surfacing || beams.x < .5) && beams.y > 0.) {
              vec3 background = glass.rgb * glass.a * (1. - waveAlpha) + waveColor;
              vec3 title = absorbText(vUv - .5, background, glassResponse, edge, strands,
                surfacing ? beams.x : absorption(beams.x), viewSize.x / viewSize.y, true);
              color = mix(color, title, beams.y);
            } else if (beams.w > 0.) {
              color = absorbText(vUv - .5, color, glassResponse, edge, strands,
                absorption(beams.x), viewSize.x / viewSize.y, false);
            }
            glass = vec4(color / max(alpha, 0.0001), alpha);
          }
          gl_FragColor = glass;
        }`,
    });
    const backdropScene = new Scene();
    const backdropQuad = new Mesh(geometry, blurMaterial);
    backdropScene.add(backdropQuad);
    const bannerScene = new Scene();
    const scroll = scrollRef.current!;
    const blocks = scroll.querySelectorAll<HTMLElement>(".about-copy");
    const textures: CanvasTexture[] = [];
    function clearCopy() {
      textures.forEach(texture => texture.dispose());
      textures.length = 0;
      ink.value = null;
    }
    let viewWidth = 1, viewHeight = 1;
    let resizePending = false;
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
    const titleScale = (width: number, height: number, index: number) => chapterTitleScale(width, height, banner.widths[index]);
    function wake() { if (!document.hidden) renderer.setAnimationLoop(render); }
    function applyTheme() {
      const field = scrollFlow.current;
      const entering = current !== "background";
      const selected = entering ? state.current.section : field.section;
      const single = entering || preference.matches;
      const position = single ? selected : field.position;
      const travel = preference.matches ? 0 : entering ? selected : field.travel;
      const source = single ? selected : field.lower;
      const target = single ? source : field.upper;
      const { uniforms } = material;
      const progress = source === target ? 0 : field.waveProgress;
      const tint = palette[progress === 1 ? target : source];
      uniforms.transitionTint.value.set(tint.r, tint.g, tint.b);
      uniforms.nextTransitionTint.value.set(palette[target].r, palette[target].g, palette[target].b);
      uniforms.categoryWaveProgress.value = progress === 1 ? 0 : progress;
      // Preserve the usual field and palette motion without a mid-transition flute bend.
      uniforms.contentFlow.value.set(travel, Math.max(0, position - 2), Number(current !== "dismiss"));
    }
    function resizeCanvas() {
      const { width, height } = host.getBoundingClientRect();
      viewWidth = width; viewHeight = height;
      clearCopy();
      renderer.setPixelRatio(renderResolution(width, height, devicePixelRatio).pixelRatio);
      renderer.setSize(width, height);
      const ratio = chapterGlassRatio(width, height, renderer.getPixelRatio());
      glassImage.setSize(Math.max(1, Math.floor(width * ratio)), Math.max(1, Math.floor(height * ratio)));
      horizontalBlur.setSize(Math.max(1, Math.ceil(glassImage.width * 0.7)), Math.max(1, Math.ceil(glassImage.height * 0.7)));
      blurStep.value.set(8 / Math.max(1, width), 8 / Math.max(1, height));
      material.uniforms.resolution.value.set(width, height);
      const card = carouselLayout(width, height)[0];
      banner.ribbonUniforms.waveScale.value.set(card.width, card.height);
      wake();
    }
    function drawGlass() {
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
      if (current === "dismiss") return;
      renderer.setViewport(0, 0, viewWidth, viewHeight);
      renderer.clear();
      const entering = current !== "background";
      const field = scrollFlow.current;
      const pose = aboutFrame(entering ? 0 : field.about, preference.matches);
      surfacing.value = pose.surfacing;
      applyTheme();
      const index = pose.copyIndex;
      beams.value.set(pose.lightPhase, pose.beamMix, chapterBeamEdge(pose, viewWidth / viewHeight), Number(index >= 0));
      if (index >= 0) {
        if (!textures[index]) {
          const canvas = document.createElement("canvas");
          const [w, h] = paintCopy(canvas, blocks[index], Math.min(devicePixelRatio, 2));
          inkScale.value.set(viewWidth / w, viewHeight / h);
          textures[index] = new CanvasTexture(canvas);
        }
        ink.value = textures[index];
      }
      const selected = entering ? state.current.section : field.section;
      const single = entering || preference.matches;
      const from = single ? selected : field.lower;
      const to = single ? selected : field.upper;
      const { uniforms } = banner.material;
      const waves = banner.ribbonUniforms;
      waves.waveFrom.value = single ? selected : field.lower;
      waves.waveTo.value = single ? selected : field.upper;
      waves.waveBlend.value = single ? 0 : from === 0 ? field.waveProgress : field.blend;
      waves.waveTime.value = preference.matches ? 0 : bannerTime;
      waves.wavePointer.value.set(pointer.x - viewWidth * 0.5, pointer.y - viewHeight * 0.5);
      uniforms.section.value = from;
      uniforms.titleScale.value = titleScale(viewWidth, viewHeight, from);
      nextTitle.value = to;
      nextTitleScale.value = titleScale(viewWidth, viewHeight, to);
      chapterProgress.value = from === to ? 0 : field.waveProgress;
      projectsReveal.value = single ? 0 : field.gallery;
      waveTarget.value = field.waveTarget;
      ribbonTintTo.value = single ? selected : field.upper;
      compositeRibbons.value = !entering;
      if (frame.surfaceOpacity > 0) drawGlass();

      if (entering) {
        uniforms.titleAssembling.value = Number(current === "assemble" && !frame.done);
        uniforms.buildTime.value = frame.buildTime;
        uniforms.surfaceOpacity.value = frame.surfaceOpacity;
        uniforms.size.value.set(viewWidth, viewHeight);
        renderer.render(bannerScene, camera);
      }

    }
    function render(now: number) {
      if (document.hidden) { previous = undefined; renderer.setAnimationLoop(null); return; }
      if (resizePending) {
        resizePending = false;
        resizeCanvas();
      }
      const dt = previous === undefined ? 0 : Math.min((now - previous) / 1000, 0.1);
      previous = now;
      const next = state.current.phase;
      if (next !== current) {
        if (current === "dismiss" && next === "assemble" && !preference.matches) {
          const { x, y } = menuWavePointer.current;
          if (x >= 0 && x <= viewWidth && y >= 0 && y <= viewHeight) {
            pointer.set(x, y);
            if (!sources[0].active) Object.assign(sources[0], { x: x / viewWidth, y: y / viewHeight, active: true });
          }
        }
        current = next; elapsed = 0; notified = false;
      }
      elapsed = current === "dismiss" ? (now - state.current.startedAt) / 1000 : elapsed + dt;
      if (current === "background" && scrollFlow.current.gallery === 1) {
        renderer.setAnimationLoop(null);
        return;
      }
      const frame = navigationFrame(current, elapsed, preference.matches);
      material.uniforms.buildTime.value = frame.buildTime;
      material.uniforms.surfaceOpacity.value = frame.surfaceOpacity;
      material.uniforms.assemblyLight.value = frame.assemblyLight;
      const interactive = current !== "dismiss" && !preference.matches;
      if (!preference.matches) time += dt;
      if (current === "dismiss") bannerTime = menuWaveClock.current;
      else if (!preference.matches) bannerTime += dt;
      material.uniforms.time.value = time;
      if (current === "background" && !preference.matches) material.uniforms.driftTime.value += dt * (1 - 0.65 * Math.max(0, scrollFlow.current.position - 2));
      if (interactive && flow.updateMany(dt, sources, viewWidth / viewHeight)) flowTexture.needsUpdate = true;
      material.uniforms.interactive.value = Number(interactive && flow.hasTrail);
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
    if (!document.hidden) {
      resizeCanvas();
      const initial = navigationFrame(current, 0, preference.matches);
      material.uniforms.buildTime.value = initial.buildTime;
      material.uniforms.assemblyLight.value = initial.assemblyLight;
      draw(initial);
    }
    const resize = new ResizeObserver(() => {
      resizePending = true;
      wake();
    });
    resize.observe(host);
    scroll.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerout", pointerOut);
    window.addEventListener("blur", leave);
    document.addEventListener("visibilitychange", visibility);
    preference.addEventListener("change", wake);
    return () => {
      wakeRef.current = () => {};
      resize.disconnect(); renderer.setAnimationLoop(null);
      scroll.removeEventListener("scroll", wake);
      delete scroll.dataset.waveHeaders;
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerout", pointerOut); window.removeEventListener("blur", leave);
      document.removeEventListener("visibilitychange", visibility); preference.removeEventListener("change", wake);
      material.dispose(); geometry.dispose(); flowTexture.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
      clearCopy();
      banner.text.dispose(); banner.material.dispose();
      glassImage.dispose(); horizontalBlur.dispose(); blurMaterial.dispose(); backdropMaterial.dispose();
    };
  }
  useLayoutEffect(() => {
    if (state.current.phase !== "dismiss" && !document.hidden) return setupRenderer();
    // The canvas is transparent during dismissal. Let the menu paint its first frame.
    let dispose: (() => void) | undefined;
    let timer = 0;
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(() => { dispose = setupRenderer(); }, 0);
    });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      dispose?.();
    };
  }, [scrollFlow, scrollRef, menuWaveClock, menuWavePointer]);
  const idle = phase === "background";
  return <div ref={hostRef} className="page-transition" data-phase={phase} role={idle ? undefined : "status"} aria-hidden={idle || undefined} aria-label={idle ? undefined : "Переход между страницами"} />;
}
