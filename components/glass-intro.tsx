"use client";

import { useEffect, useRef, type RefObject } from "react";
import {
  CanvasTexture,
  type Texture,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  HalfFloatType,
  UnsignedByteType,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { FLOW_SIZE, PointerFlow } from "./pointer-flow";
import { createPanelMaterial } from "./panel-material";
import { SITE_SECTIONS } from "./site-sections";
import { menuLensShader } from "./menu-lens";
import { carouselLayout, carouselDestination } from "./menu-carousel";
import { wavePanelShader } from "./wave-panel";
import { createWaveBackgroundMaterial, introWaveShader } from "./wave-background";
import { introSurfaceShader } from "./intro-surface";
import { menuGrainShader } from "./menu-grain";
import { renderResolution } from "./render-resolution";
import { encodeGlyphDistance } from "./glyph-distance";
import { MENU_DISMISS_SECONDS } from "./navigation-timeline";
import { gaussianBlurShader } from "./screen-blur";

import { PANEL_COUNT, entryVaporProgress, ASSEMBLY_SECONDS, transitionLight, stepEnterHover, entryRevealProgress, INTRO_SECONDS, INTRO_WAVE_SPEED, INTRO_WAVE_TAIL, introDuration, introScrollProgress, stepIntroScroll } from "./loading-timeline";

// Temporarily disabled; retain the original fluted background and assembly path.
const FLUTED_BACKGROUND_ENABLED = false;
const PORTAL_CHARGE_SECONDS = 0.48;
const PORTAL_HOLD_SECONDS = 0.18;
const PORTAL_PRELUDE_SECONDS = PORTAL_CHARGE_SECONDS + PORTAL_HOLD_SECONDS;
const PORTAL_WAVE_SPEED = INTRO_WAVE_SPEED * 1.65;
const WORDMARK_FADE_SECONDS = 0.65;
const CAROUSEL_IDLE_MS = 1500;
const CAROUSEL_AUTO_PAUSE_MS = 1000;
const CAROUSEL_AUTO_STEP_MS = 1500;
const PANEL_TITLES = SITE_SECTIONS.map(section => section.title);

export type ExperienceStage = "intro" | "assembling" | "entering" | "waiting" | "melting" | "ready";

export function GlassIntro({ onStageChange, onNavigate, active = true, skipIntro = false, waveClock }: {
  onStageChange: (stage: ExperienceStage) => void;
  onNavigate: (index: number) => void; active?: boolean; skipIntro?: boolean;
  waveClock: RefObject<number>;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLButtonElement>(null);
  const accordionRef = useRef<HTMLElement>(null);
  const activeRef = useRef(active);
  const navigateRef = useRef(onNavigate);
  const wakeRef = useRef<() => void>(() => {});
  useEffect(() => { activeRef.current = active; navigateRef.current = onNavigate; wakeRef.current(); }, [active, onNavigate]);
  const skipIntroRef = useRef(skipIntro);
  useEffect(() => { skipIntroRef.current = skipIntro; wakeRef.current(); }, [skipIntro]);
  const stageRef = useRef(onStageChange);
  useEffect(() => { stageRef.current = onStageChange; }, [onStageChange]);

  useEffect(() => {
    const host = hostRef.current;
    const enterButton = enterRef.current;
    const accordion = accordionRef.current;
    const scrollTrack = scrollRef.current;
    const hint = hintRef.current;
    if (!host || !enterButton || !accordion || !scrollTrack || !hint) return;
    const panelButtons = Array.from(accordion.querySelectorAll("button"));
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let panelMotion = !motionPreference.matches;


    // Shader contours already provide antialiasing; MSAA adds no detail to a fullscreen quad.
    const renderer = new WebGLRenderer({ antialias: false, depth: false, stencil: false });
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.prepend(renderer.domElement);
    const scene = new Scene();
    const panelScene = FLUTED_BACKGROUND_ENABLED ? new Scene() : undefined;
    const flow = FLUTED_BACKGROUND_ENABLED ? new PointerFlow() : undefined;
    const flowSources = [{ x: 0, y: 0, active: false }];
    const flowTexture = flow ? new DataTexture(flow.pixels, FLOW_SIZE, FLOW_SIZE) : undefined;
    if (flowTexture) {
      flowTexture.minFilter = flowTexture.magFilter = LinearFilter;
      flowTexture.needsUpdate = true;
    }
    const panelMaterial = flowTexture ? createPanelMaterial(flowTexture) : undefined;
    const panelTarget = panelMaterial ? new WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false }) : undefined;
    const backdropScene = new Scene();
    const backdropTarget = new WebGLRenderTarget(1, 1, {
      depthBuffer: false,
      stencilBuffer: false,
      type: renderer.extensions.has("EXT_color_buffer_float") || renderer.extensions.has("EXT_color_buffer_half_float")
        ? HalfFloatType : UnsignedByteType,
    });
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d")!;
    const texture = new CanvasTexture(canvas);
    let maskRatio = 2;
    const surfaceCanvas = document.createElement("canvas");
    const surfaceContext = surfaceCanvas.getContext("2d")!;
    const surfaceTexture = new CanvasTexture(surfaceCanvas);
    const enterCanvas = document.createElement("canvas");
    const enterContext = enterCanvas.getContext("2d")!;
    const enterTexture = new CanvasTexture(enterCanvas);
    const titleCanvas = document.createElement("canvas");
    titleCanvas.width = 1024; titleCanvas.height = 512;
    const titleContext = titleCanvas.getContext("2d")!;
    const titleTexture = new CanvasTexture(titleCanvas);
    titleTexture.generateMipmaps = false;
    titleTexture.minFilter = titleTexture.magFilter = LinearFilter;
    const titleAspect = new Float32Array(PANEL_COUNT);
    titleContext.font = "600 96px Arial";
    titleContext.fillStyle = "white";
    titleContext.textAlign = "center";
    PANEL_TITLES.forEach((title, i) => {
      const metrics = titleContext.measureText(title);
      titleAspect[i] = metrics.width / 96;
      titleContext.fillText(title, 512, i * 128 + 64 + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2);
    });
    const pointerTarget = new Vector2(-10000, -10000);
    const panelHover = new Float32Array(PANEL_COUNT);
    for (const dataTexture of [texture, surfaceTexture, enterTexture]) {
      dataTexture.generateMipmaps = false;
      dataTexture.minFilter = dataTexture.magFilter = LinearFilter;
    }
    let glyphsReady = false;
    const glyphBounds = Array.from({ length: 6 }, () => new Vector4());
    const panelRects = Array.from({ length: PANEL_COUNT }, () => new Vector4());
    let activePanel: number | null = null;
    let departing = false;
    let pressStart = -Infinity;
    let pressedPanel = -1;
    const pressPulse = new Float32Array(PANEL_COUNT);
    const sectionProgress = new Float32Array(PANEL_COUNT);
    let carouselPosition = 0;
    let carouselTarget = 0;
    let nextAutoStepAt = Infinity;
    let autoStepStart: number | undefined;
    const postponeAutoStep = (now: number) => {
      nextAutoStepAt = now + CAROUSEL_IDLE_MS;
      if (autoStepStart === undefined) return;
      autoStepStart = undefined;
      carouselTarget = Math.round(carouselPosition);
    };
    let dragStart: { coordinate: number; position: number; pointer: number } | null = null;
    let dragged = false;
    let wheelAt = -Infinity;
    let layoutDirty = true;

    const entryBounds = new Vector4();
    const enterBounds = new Vector4();
    const roundCoverage = (mask: ImageData) => {
      for (let i = 0; i < mask.data.length; i += 4) {
        const t = Math.max(0, Math.min(1, (mask.data[i] / 255 - 0.45) / 0.1));
        mask.data[i] = Math.round(255 * t * t * (3 - 2 * t));
      }
    };

    const drawWordmark = () => {
      const width = host.clientWidth, height = host.clientHeight;
      texture.dispose();
      canvas.width = Math.round(width * maskRatio);
      canvas.height = Math.round(height * maskRatio);
      context.setTransform(maskRatio, 0, 0, maskRatio, 0, 0);
      context.fillStyle = "#000000";
      context.fillRect(0, 0, width, height);
      const vertical = width < 640;
      context.font = '500 100px Arial';
      const metrics = context.measureText("labyla");
      const fontSize = vertical
        ? Math.min(width * 0.55, height * 0.6 / (6 * 1.15))
        : Math.min(
          width * 0.58 / metrics.width * 100,
          height * 0.26 / (metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent) * 100,
        );
      context.font = `500 ${fontSize}px Arial`;
      context.fillStyle = "#ffffff";
      context.strokeStyle = "#ffffff";
      context.lineJoin = "round";
      context.lineCap = "round";
      context.lineWidth = fontSize * 0.055;
      const draw = (text: string, centreY: number) => {
        const bounds = context.measureText(text);
        const x = width / 2 - (bounds.actualBoundingBoxRight - bounds.actualBoundingBoxLeft) / 2;
        const y = centreY + (bounds.actualBoundingBoxAscent - bounds.actualBoundingBoxDescent) / 2;
        context.strokeText(text, x, y);
        context.fillText(text, x, y);
      };
      const wordBounds = context.measureText("labyla");
      const wordX = width / 2 - (wordBounds.actualBoundingBoxRight - wordBounds.actualBoundingBoxLeft) / 2;
      const baseline = height / 2 + (wordBounds.actualBoundingBoxAscent - wordBounds.actualBoundingBoxDescent) / 2;
      Array.from("labyla").forEach((letter, index) => {
        const bounds = context.measureText(letter);
        const x = vertical ? width / 2 - (bounds.actualBoundingBoxRight - bounds.actualBoundingBoxLeft) / 2
          : wordX + context.measureText("labyla".slice(0, index)).width;
        const y = vertical ? height / 2 + (index - 2.5) * fontSize * 1.15
          + (bounds.actualBoundingBoxAscent - bounds.actualBoundingBoxDescent) / 2 : baseline;
        const left = x - bounds.actualBoundingBoxLeft, right = x + bounds.actualBoundingBoxRight;
        const top = y - bounds.actualBoundingBoxAscent, bottom = y + bounds.actualBoundingBoxDescent;
        glyphBounds[index].set((left + right) / 2, height - (top + bottom) / 2,
          (right - left) / 2 + fontSize * 0.035, (bottom - top) / 2 + fontSize * 0.035);
      });
      const left = Math.min(...glyphBounds.map(b => b.x - b.z));
      const right = Math.max(...glyphBounds.map(b => b.x + b.z));
      const bottom = Math.min(...glyphBounds.map(b => b.y - b.w));
      const top = Math.max(...glyphBounds.map(b => b.y + b.w));
      const entry = { x: (left + right) / 2, y: (bottom + top) / 2, width: right - left, height: top - bottom };
      entryBounds.set(entry.x, entry.y, entry.width / 2, entry.height / 2);
      if (vertical) {
        Array.from("labyla").forEach((letter, index) => {
          draw(letter, height / 2 + (index - 2.5) * fontSize * 1.15);
        });
      } else draw("labyla", height / 2);
      // Smooth both outer corners and inner joins before rebuilding the glass contour.
      const roundedMask = document.createElement("canvas");
      roundedMask.width = canvas.width;
      roundedMask.height = canvas.height;
      const roundedContext = roundedMask.getContext("2d")!;
      roundedContext.filter = "blur(" + fontSize * 0.012 * maskRatio + "px)";
      roundedContext.drawImage(canvas, 0, 0);
      const glyphs = roundedContext.getImageData(0, 0, canvas.width, canvas.height);
      roundCoverage(glyphs);
      // A smooth height field has no normal-direction jump at a stroke's centre.
      roundedContext.putImageData(glyphs, 0, 0);
      surfaceTexture.dispose();
      surfaceCanvas.width = canvas.width;
      surfaceCanvas.height = canvas.height;
      surfaceContext.filter = "blur(" + fontSize * 0.045 * maskRatio + "px)";
      surfaceContext.drawImage(roundedMask, 0, 0);
      surfaceTexture.needsUpdate = true;
      encodeGlyphDistance(glyphs.data, canvas.width, canvas.height, maskRatio);
      context.putImageData(glyphs, 0, 0);
      texture.needsUpdate = true;

      // A separate packed field draws ENTER behind the unchanged glass wordmark.
      enterTexture.dispose();
      enterCanvas.width = canvas.width;
      enterCanvas.height = canvas.height;
      enterContext.setTransform(maskRatio, 0, 0, maskRatio, 0, 0);
      enterContext.fillStyle = "#000000";
      enterContext.fillRect(0, 0, width, height);
      enterContext.font = '600 100px Arial';
      const enterMetrics = enterContext.measureText("ENTER");
      const enterFont = vertical ? fontSize : Math.min(
        entry.width / enterMetrics.width * 100,
        entry.height / (enterMetrics.actualBoundingBoxAscent + enterMetrics.actualBoundingBoxDescent) * 100,
      );
      enterContext.font = `600 ${enterFont}px Arial`;
      enterContext.fillStyle = enterContext.strokeStyle = "#ffffff";
      enterContext.lineJoin = "round";
      enterContext.lineWidth = enterFont * 0.055;
      let enterLeft = width, enterRight = 0, enterBottom = height, enterTop = 0;
      const drawEnter = (text: string, centreY: number) => {
        const m = enterContext.measureText(text);
        const x = width / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
        const y = centreY + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
        enterContext.strokeText(text, x, y);
        enterContext.fillText(text, x, y);
        enterLeft = Math.min(enterLeft, x - m.actualBoundingBoxLeft - enterFont * 0.035);
        enterRight = Math.max(enterRight, x + m.actualBoundingBoxRight + enterFont * 0.035);
        enterBottom = Math.min(enterBottom, height - y - m.actualBoundingBoxDescent - enterFont * 0.035);
        enterTop = Math.max(enterTop, height - y + m.actualBoundingBoxAscent + enterFont * 0.035);
      };
      if (vertical) Array.from("ENTER").forEach((letter, i) => drawEnter(letter, height / 2 + (i - 2) * enterFont * 1.15));
      else drawEnter("ENTER", height / 2);
      // Rasterize vectors at their final display size instead of stretching the SDF.
      const sourceX = (enterLeft + enterRight) / 2;
      const sourceY = height - (enterBottom + enterTop) / 2;
      const scaleX = entry.width * 1.2 / (enterRight - enterLeft);
      const scaleY = entry.height * 1.12 / (enterTop - enterBottom);
      enterContext.fillStyle = "#000000";
      enterContext.fillRect(0, 0, width, height);
      enterContext.setTransform(maskRatio * scaleX, 0, 0, maskRatio * scaleY,
        (entry.x - sourceX * scaleX) * maskRatio,
        (height - entry.y - sourceY * scaleY) * maskRatio);
      enterContext.fillStyle = "#ffffff";
      if (vertical) Array.from("ENTER").forEach((letter, i) => drawEnter(letter, height / 2 + (i - 2) * enterFont * 1.15));
      else drawEnter("ENTER", height / 2);
      enterBounds.set(entry.x, entry.y, entry.width * 0.6, entry.height * 0.56);
      roundedContext.clearRect(0, 0, canvas.width, canvas.height);
      roundedContext.filter = `blur(${0.6 * maskRatio}px)`;
      roundedContext.drawImage(enterCanvas, 0, 0);
      const enterMask = roundedContext.getImageData(0, 0, canvas.width, canvas.height);
      encodeGlyphDistance(enterMask.data, canvas.width, canvas.height, maskRatio);
      enterContext.putImageData(enterMask, 0, 0);
      enterTexture.needsUpdate = true;
      glyphsReady = true;
    };

    const uniforms = {
      wordmark: { value: texture as Texture },
      enterWordmark: { value: enterTexture as Texture },
      surface: { value: surfaceTexture as Texture },
      resolution: { value: new Vector2(1, 1) },
      viewSize: { value: new Vector2(10, 7.3) },
      panelMode: { value: 0 },
      flutedBackgroundEnabled: { value: Number(FLUTED_BACKGROUND_ENABLED) },
      panels: { value: panelTarget?.texture ?? titleTexture },
      backdrop: { value: backdropTarget.texture },
      accordionReady: { value: 0 },
      menuTexture: { value: backdropTarget.texture },
      blurredMenuTexture: { value: backdropTarget.texture },
      menuWaveTime: { value: -1 },
      wordmarkOpacity: { value: 1 },
      entryProgress: { value: 0 },
      entryVapor: { value: 0 },
      enterSourceRect: { value: enterBounds },
      surfaceTime: { value: 0 },
      entryHover: { value: 0 },
      entryAttention: { value: 0 },
      entryRect: { value: new Vector4() },
      entryScale: { value: new Vector2(1, 1) },
      panelRects: { value: panelRects },
      sectionProgress: { value: sectionProgress },
      panelTitles: { value: titleTexture },
      titleAspect: { value: titleAspect },
      menuPosition: { value: 0 },
      menuChrome: { value: 1 },
      wavesTime: { value: 0 },
      introTime: { value: 0 },
      cardPointer: { value: new Vector2(-10000, -10000) },
      panelHover: { value: panelHover },
      pressPulse: { value: pressPulse },
      panelMotion: { value: Number(panelMotion) },
      panelRadius: { value: 22 },
    };
    const material = new ShaderMaterial({
      uniforms,
      vertexShader: `varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `
        uniform sampler2D wordmark, enterWordmark, surface, panels, panelTitles, backdrop, menuTexture;
        uniform float titleAspect[4], wavesTime, introTime, menuPosition, menuChrome;
        uniform vec2 cardPointer;
        uniform float accordionReady, menuWaveTime, wordmarkOpacity;
        uniform sampler2D blurredMenuTexture;
        uniform float panelMode, entryProgress, entryVapor, surfaceTime, entryHover, entryAttention;
        uniform float flutedBackgroundEnabled;
        uniform vec4 entryRect, enterSourceRect;
        uniform vec2 entryScale;
        uniform vec4 panelRects[${PANEL_COUNT}];
        uniform float sectionProgress[${PANEL_COUNT}];
        uniform float panelHover[${PANEL_COUNT}];
        uniform float pressPulse[${PANEL_COUNT}];
        uniform float panelMotion, panelRadius;
        uniform vec2 resolution, viewSize;
        varying vec2 vUv;

        ${menuGrainShader}
        ${introWaveShader}
        ${menuLensShader}

        ${introSurfaceShader}

        // Both wordmarks refract in the passing front, then regain their exact contour.
        vec2 introTextUv(vec2 uv, float index) {
          if (introTime >= 0.0 && panelMotion > 0.5) {
            float age = introTime - introWaveStart(index);
            float frontDistance = introWaveRadius(uv) - age * ${INTRO_WAVE_SPEED.toFixed(8)};
            float wake = exp(-pow(frontDistance / 0.12, 2.0)) * smoothstep(0.0, 0.15, age);
            vec2 radial = (uv - 0.5) * resolution;
            vec2 direction = radial / max(length(radial), 1.0);
            vec2 ripple = direction * sin(frontDistance * 32.0)
              + vec2(-direction.y, direction.x) * sin(frontDistance * 24.0) * 0.25;
            uv += ripple * wake * min(resolution.x, resolution.y) * 0.02 / resolution;
          }
          return uv;
        }

        vec3 rearEnter(vec2 uv, vec3 base) {
          if (entryProgress <= 0.0 || entryVapor >= 1.0) return base;
          vec2 p = uv * resolution;
          float vapor = entryVapor * entryVapor * (3.0 - 2.0 * entryVapor);
          vec2 local = p - entryRect.xy - vec2(sin(p.y * 0.03 + surfaceTime) * vapor * 5.0, vapor * 28.0);
          local += (introTextUv(uv, 1.0) - uv) * resolution;
          vec2 target = entryRect.zw * vec2(1.2, 1.12) * entryScale;
          if (any(greaterThan(abs(local), target + 128.0))) return base;
          vec3 medium = introSurface(uv);
          vec2 pointerDelta = (p - cardPointer) / min(resolution.x, resolution.y);
          float proximity = exp(-dot(pointerDelta, pointerDelta) * 28.0) * panelMotion;
          float strength = (1.0 + entryHover * 0.45 + proximity * 0.65) * panelMotion;
          // Move the sampling coordinates, so each passing sheet stretches the
          // actual silhouette as well as its reflections. Bounds/centre stay fixed.
          float amplitude = min(target.x, target.y) * 0.075;
          local -= vec2(medium.x - 0.24, medium.y * 0.035)
            * amplitude * strength * (1.0 - vapor);
          // Refract the contour with the live fluid backdrop, using its existing
          // clock/pointer field rather than introducing another noise animation.
          float water = texture2D(backdrop, uv).g;
          float waterNext = texture2D(backdrop, uv + vec2(5.0) / resolution).g;
          local -= vec2(water - 0.12, (waterNext - water) * 3.0)
            * min(target.x, target.y) * 0.06 * panelMotion * (1.0 - vapor);
          vec2 source = enterSourceRect.xy + local / target * enterSourceRect.zw;
          vec2 sampleUv = source / resolution;
          vec2 stepUv = vec2(0.75) / resolution;
          vec4 mask = texture2D(enterWordmark, sampleUv);
          vec2 packed = mask.gb * 0.4
            + (texture2D(enterWordmark, sampleUv + vec2(stepUv.x, 0.0)).gb
            + texture2D(enterWordmark, sampleUv - vec2(stepUv.x, 0.0)).gb
            + texture2D(enterWordmark, sampleUv + vec2(0.0, stepUv.y)).gb
            + texture2D(enterWordmark, sampleUv - vec2(0.0, stepUv.y)).gb) * 0.15;
          float d = (dot(packed, vec2(255.0, 255.0 / 256.0)) - 128.0)
            * min(target.x / enterSourceRect.z, target.y / enterSourceRect.w);
          float edgeSoftness = clamp(min(target.x, target.y) * 0.035, 1.5, 4.5)
            * (1.0 + water * 0.65);
          float softness = mix(0.8, 10.0, vapor);
          // Keep the lettering crisp; only its lighting and evaporation soften.
          float coverage = mix(mask.r, 1.0 - smoothstep(-softness, softness, d),
            smoothstep(0.0, 0.2, vapor));
          float reveal = introWaveReveal(uv, 1.0) * smoothstep(0.05, 1.0, entryProgress) * pow(1.0 - vapor, 2.0);
          vec3 normal = normalize(vec3(-medium.yz * vec2(0.045, 0.028) * strength, 1.0));
          float reflection = dot(normal, normalize(vec3(-0.6, 0.8, 1.1)));
          float broad = 0.5 + 0.5 * sin(local.y / max(target.y, 1.0) * 4.0
            + local.x / max(target.x, 1.0) * 0.8 + medium.x * 2.0);
          float silver = 0.07 + broad * 0.46 + smoothstep(0.48, 0.95, reflection) * 0.1;
          float crest = pow(clamp(medium.x, 0.0, 1.0), 1.6);
          vec3 metal = mix(vec3(0.035, 0.038, 0.044), vec3(0.68, 0.70, 0.73), silver);
          metal += vec3(0.52, 0.53, 0.55) * crest * (0.7 + entryHover * 0.2);
          metal += vec3(0.32, 0.34, 0.37) * entryAttention;
          // Broad soft highlights merge the metal into its watery surroundings.
          float bevel = exp(-abs(d + 0.7) / edgeSoftness);
          metal += vec3(0.10) * bevel * (0.4 + reflection * 0.6);
          vec3 color = mix(base, metal, coverage * reveal);
          float rim = exp(-pow(d / edgeSoftness, 2.0));
          float glowDistance = max(d, 0.0);
          float glow = exp(-glowDistance / mix(8.0, 22.0, entryHover))
            * (1.0 - smoothstep(48.0, 96.0, glowDistance));
          vec3 hoverLight = vec3(0.11, 0.12, 0.135) * glow * entryHover * 1.8;
          vec3 attentionLight = vec3(0.26, 0.28, 0.31) * exp(-glowDistance / 30.0)
            * (1.0 - smoothstep(80.0, 140.0, glowDistance)) * entryAttention;
          return color + (vec3(0.035) * rim + hoverLight + attentionLight) * reveal;
        }

        float portalPressure() {
          float charge = clamp((menuWaveTime + ${PORTAL_PRELUDE_SECONDS}) / ${PORTAL_CHARGE_SECONDS}, 0.0, 1.0);
          return charge * charge * charge * (1.0 - smoothstep(0.0, 0.23, menuWaveTime));
        }

        float compressionDiffusion(vec2 uv) {
          return portalPressure() * mix(1.0, 0.52, smoothstep(0.055, 0.70, length(uv - 0.5)));
        }

        vec2 compressedPortalUv(vec2 uv) {
          float pressure = portalPressure();
          if (pressure <= 0.0) return uv;
          vec2 p = uv - 0.5;
          float radius = 2.0 * length(p);
          // Carry the pull farther into the backdrop while holding the viewport edges in place.
          float pull = max(0.0, 1.0 - radius) * (1.0 + 0.28 * radius);
          return 0.5 + p * (1.0 + 2.1 * pressure * pull * pull);
        }

        vec3 portalCoreLight(vec2 uv) {
          float pressure = portalPressure();
          if (pressure <= 0.0) return vec3(0.0);
          vec2 p = (uv - 0.5) * resolution / min(resolution.x, resolution.y);
          float radius = length(p);
          float rimDistance = (radius - mix(0.29, 0.032, pressure)) / 0.035;
          float closingRim = exp(-rimDistance * rimDistance)
            * pressure * (1.0 - smoothstep(0.0, 0.06, menuWaveTime));
          float flash = smoothstep(0.0, 0.035, menuWaveTime) * (1.0 - smoothstep(0.04, 0.23, menuWaveTime));
          float core = exp(-dot(p, p) / 0.006);
          float halo = exp(-dot(p, p) / 0.035);
          return vec3(0.60, 0.40, 0.84) * (closingRim * 0.25 + pressure * pressure * halo * 0.14)
            + vec3(0.83, 0.73, 1.0) * flash * (core * 0.72 + halo * 0.16);
        }

        vec3 background(vec2 uv) {
          float waveLight = 0.0;
          float reveal = 0.0;
          float lensStrength = 0.0;
          vec2 outward = vec2(0.0);
          vec2 sampleUv = compressedPortalUv(uv);
          vec3 coreLight = portalCoreLight(uv);
          float menuBlur = smoothstep(0.0, 0.35, wordmarkOpacity);
          float menuBrightness = 1.0 - 0.14 * wordmarkOpacity;
          if (menuWaveTime >= 0.0) {
            float launch = 0.18 * (1.0 - exp(-menuWaveTime * 15.0))
              * (1.0 - smoothstep(0.35, 1.2, menuWaveTime));
            float distance = introWaveRadius(uv) - (menuWaveTime + launch) * ${PORTAL_WAVE_SPEED.toFixed(8)};
            float onset = smoothstep(0.0, 0.085, menuWaveTime);
            reveal = (1.0 - smoothstep(-0.035, 0.035, distance)) * onset;
            if (distance < -0.16) return lensColor(uv, menuBlur) * menuBrightness + coreLight;
            vec2 radial = (uv - 0.5) * resolution;
            float radius = length(radial);
            float shortSide = min(resolution.x, resolution.y);
            outward = radial / max(radius, 1.0) * shortSide / resolution;
            float core = exp(-distance * distance / (0.018 * 0.018));
            float halo = exp(-distance * distance / (0.09 * 0.09));
            float support = (1.0 - smoothstep(0.10, 0.16, abs(distance))) * onset
              * smoothstep(0.015, 0.10, radius / shortSide);
            lensStrength = (1.0 - smoothstep(0.0, 0.12, abs(distance + 0.032))) * support;
            waveLight = (core * 0.48 + halo * 0.17) * support * (1.0 + 0.72 * exp(-menuWaveTime * 4.5));
            sampleUv += outward * sin(distance * 30.0) * halo * support * 0.024;
          }
          vec3 portalLight = coreLight + vec3(0.70, 0.52, 0.93) * waveLight;
          if (reveal >= 1.0) return portalLensColor(uv, outward, lensStrength, menuBlur) * menuBrightness + portalLight;
          float light = mix(0.90, 0.39, introWaveReveal(uv, 1.0));
          float diffusion = compressionDiffusion(uv);
          vec3 base;
          if (diffusion > 0.01) {
            vec2 radial = (uv - 0.5) * resolution / min(resolution.x, resolution.y);
            vec2 pixelScale = min(resolution.x, resolution.y) / resolution;
            vec2 normal = radial / max(length(radial), 0.065);
            vec2 footprint = max(abs(normal) * 0.052, vec2(0.015)) * pixelScale;
            base = radialLensSample(backdrop, sampleUv, normal * pixelScale, footprint, diffusion, 0.0, 0.0);
          } else {
            base = texture2D(backdrop, sampleUv).rgb;
          }
          base *= light;
          if (panelMode > 0.5) {
            if (flutedBackgroundEnabled > 0.5) base = texture2D(panels, sampleUv).rgb;
            base = rearEnter(sampleUv, base);
          }
          if (reveal > 0.0) base = mix(base, portalLensColor(uv, outward, lensStrength, menuBlur) * menuBrightness, reveal);
          return base + portalLight;
        }

        float sourceDistance(vec2 uv) {
          vec2 packed = texture2D(wordmark, uv).gb;
          return dot(packed, vec2(255.0, 255.0 / 256.0)) - 128.0;
        }

        float roundBox(vec2 p, vec2 halfSize, float radius) {
          vec2 q = abs(p) - halfSize + radius;
          return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
        }

        float glyphDistance(vec2 uv) {
          return sourceDistance(introTextUv(compressedPortalUv(uv), 0.0));
        }

        ${wavePanelShader}

        vec3 panelGlow(vec2 p, vec3 sceneTint) {
          vec3 glow = vec3(0.0);
          for (int i = 0; i < ${PANEL_COUNT}; i++) {
            float reveal = smoothstep(0.85, 1.0, sectionProgress[i]);
            if (reveal > 0.0) {
              vec4 panel = panelRects[i];
              vec2 local = (p - panel.xy) / panel.zw;
              float panelDistance = roundBox(p - panel.xy, panel.zw, min(panelRadius, min(panel.z, panel.w)));
              float hover = clamp(panelHover[i], 0.0, 1.0);
              float shimmer = 0.5 + 0.5 * sin(local.x * 2.5 + local.y - surfaceTime * 0.75 * panelMotion + float(i) * 0.85);
              vec3 tint = mix(mix(sceneTint, panelTint(i), 0.3), vec3(0.8, 0.75, 0.9), shimmer * 0.22);
              float halo = exp(-abs(panelDistance) / mix(7.0, 24.0, hover));
              float contour = 1.0 - smoothstep(0.45, 1.3, abs(panelDistance));
              vec3 rimTint = mix(tint, vec3(0.9), 0.25 + shimmer * 0.2);
              glow += (tint * halo * (0.018 + hover * 0.24 + pressPulse[i] * 0.35)
                + rimTint * contour * (0.12 + hover * 0.80)) * reveal;
            }
          }
          return glow;
        }

        vec3 readyMenu(vec2 uv) {
          vec2 p = uv * resolution;
          int from = int(floor(menuPosition));
          int to = (from + 1) % ${PANEL_COUNT};
          float blend = smoothstep(0.0, 1.0, fract(menuPosition));
          vec3 tint = mix(panelLightTint(from), panelLightTint(to), blend);
          vec2 samplePoint = p;
          float coverage = 0.0;
          float bevel = 0.0;
          float rimLight = 0.0;
          int glassPanel = 0;
          for (int i = 0; i < ${PANEL_COUNT}; i++) {
            vec4 panel = panelRects[i];
            vec2 local = p - panel.xy;
            float radius = min(panelRadius, min(panel.z, panel.w));
            float d = roundBox(local, panel.zw, radius);
            if (d < 1.0) {
              glassPanel = i;
              coverage = (1.0 - smoothstep(-1.0, 1.0, d)) * menuChrome;
              bevel = 1.0 - smoothstep(0.0, min(38.0, min(panel.z, panel.w) * 0.3), -d);
              vec2 q = abs(local) - panel.zw + radius;
              vec2 corner = max(q, 0.0);
              vec2 normal = length(corner) > 0.0001 ? sign(local) * normalize(corner)
                : (q.x > q.y ? vec2(sign(local.x), 0.0) : vec2(0.0, sign(local.y)));
              // Return to the undistorted field at the outer silhouette.
              samplePoint += normal * bevel * (1.0 - bevel) * 56.0 * menuChrome;
              rimLight = bevel * bevel * (0.35 + 0.65 * max(dot(normal, vec2(-0.54, 0.84)), 0.0));
              break;
            }
          }

          vec2 wave = menuWaves(samplePoint, from, to, blend);
          vec3 color = vec3(0.008, 0.007, 0.014) + tint * 0.015;
          color += tint * wave.x;
          if (coverage > 0.0) {
            vec3 glassTint = mix(tint, panelLightTint(glassPanel), 0.22);
            color += coverage * glassTint * (0.012 + rimLight * 0.23
              + pressPulse[glassPanel] * 0.16);
            color = mix(color, panelTitle(color, p, glassPanel, glassTint, wave.y, 1.0 - wordmarkOpacity), coverage);
          }
          return color + panelGlow(p, tint) * menuChrome;
        }

        void main() {
          if (accordionReady > 0.5) {
            gl_FragColor = vec4(readyMenu(vUv), 1.0);
            return;
          }
          if (wordmarkOpacity <= 0.0) {
            vec3 menu = menuChrome > 0.0 ? lensColor(vUv, 0.0) : readyMenu(vUv);
            if (menuChrome > 0.0 && menuChrome < 1.0) menu = mix(readyMenu(vUv), menu, menuChrome);
            gl_FragColor = vec4(menu, 1.0);
            return;
          }
          vec2 contourStep = 0.75 / resolution;
          vec3 color = background(vUv);
          vec3 revealedBackground = color;
          float distance = glyphDistance(vUv);
          // Keep shadow sampling continuous: an early return creates a visible
          // contour on Chrome's derivative-based shader execution.
          float d = distance;
          if (distance < 2.0) d = distance * 0.4
            + (glyphDistance(vUv + vec2(contourStep.x, 0.0))
            + glyphDistance(vUv - vec2(contourStep.x, 0.0))
            + glyphDistance(vUv + vec2(0.0, contourStep.y))
            + glyphDistance(vUv - vec2(0.0, contourStep.y))) * 0.15;

          float liquid = smoothstep(0.0, 0.7, entryProgress);
          float entrySurface = liquid;
          float wordmarkFocus = smoothstep(0.0, 0.075, menuWaveTime);
          float diffusion = compressionDiffusion(vUv) * (1.0 - wordmarkFocus);
          float feather = 7.0 * diffusion;
          color += vec3(0.009, 0.014, 0.015) * exp(-pow(max(d, 0.0) / 28.0, 2.0)) * liquid;
          // Bencho dark preset: Size 230, Bend 100, Fringe 40.
          float shadowDistance = glyphDistance(vUv + vec2(0.0, 9.0) / resolution);
          float shadow = (1.0 - smoothstep(-8.0, 26.0, shadowDistance)) * 0.3;
          if (d > 0.0) color *= 1.0 - shadow * (1.0 - diffusion * 0.65);
          if (d < 1.0 + feather) {
            vec2 e = 1.5 / resolution;
            vec2 slope = vec2(
              texture2D(surface, vUv + vec2(e.x, e.y)).r + 2.0 * texture2D(surface, vUv + vec2(e.x, 0.0)).r + texture2D(surface, vUv + vec2(e.x, -e.y)).r
                - texture2D(surface, vUv + vec2(-e.x, e.y)).r - 2.0 * texture2D(surface, vUv - vec2(e.x, 0.0)).r - texture2D(surface, vUv - e).r,
              texture2D(surface, vUv + vec2(e.x, e.y)).r + 2.0 * texture2D(surface, vUv + vec2(0.0, e.y)).r + texture2D(surface, vUv + vec2(-e.x, e.y)).r
                - texture2D(surface, vUv + vec2(e.x, -e.y)).r - 2.0 * texture2D(surface, vUv - vec2(0.0, e.y)).r - texture2D(surface, vUv - e).r
            ) / 4.0;
            if (entryProgress > 0.0) {
              vec2 gradient = vec2(glyphDistance(vUv + vec2(e.x, 0.0)) - glyphDistance(vUv - vec2(e.x, 0.0)),
                glyphDistance(vUv + vec2(0.0, e.y)) - glyphDistance(vUv - vec2(0.0, e.y))) / 3.0;
              slope = mix(slope, -gradient * 0.18 * exp(min(d, 0.0) / 16.0), liquid);
            }
            vec3 medium = introSurface(vUv);
            slope += medium.yz * 0.012 * entrySurface;
            vec2 normal = normalize(vec3(-slope * 8.0, 1.0)).xy;
            float radius = 230.0 / 2.0;
            float bevel = min(radius, max(22.0, radius * 0.36));
            float t = clamp(-d / bevel, 0.0, 1.0);
            float edge = pow(1.0 - t, 2.4);
            vec2 p = vUv * resolution;
            vec2 centre = mix(resolution * 0.5, p, liquid);
            vec2 magnified = centre + (p - centre) / 1.1;
            vec2 offset = normal * edge * bevel * 1.1;
            offset *= 1.0 - entrySurface * 0.65;
            vec2 q = (magnified + offset) / resolution;
            vec2 fringe = offset * 0.4 / resolution;
            fringe *= 1.0 - entrySurface * 0.95;
            vec3 glass = vec3(background(q + fringe).r, background(q).g, background(q - fringe).b);
            // The foreground transmits most of the rear metal, with a fine
            // neutral silver rim and the same travelling surface reflections.
            glass = mix(glass, background(q) * 0.72 + vec3(0.028)
              + vec3(0.09) * medium.x, entrySurface);
            vec2 lightDirection = normalize(vec2(-0.55, 0.85));
            float rim = smoothstep(0.0, 1.6, -d) * (1.0 - smoothstep(1.6, 4.5, -d));
            float lit = max(dot(normal, lightDirection), 0.0);
            float far = max(dot(normal, -lightDirection), 0.0);
            float light = rim * (0.18 + 0.75 * lit) + rim * far * 0.22 + edge * 0.08;
            light *= (1.0 - entrySurface * 0.55) * (1.0 - diffusion * 0.58);
            glass = clamp(glass * 1.08 + light, 0.0, 1.0);
            float aa = max(0.75, fwidth(distance) * 0.75) + feather;
            float coverage = entryProgress <= 0.0 ? texture2D(wordmark, vUv).r : 1.0 - smoothstep(-aa, aa, d);
            color = mix(color, glass, coverage);
          }
          float contourGlow = exp(-pow(d / 1.6, 2.0)) * 0.75
            + exp(-pow(d / 7.0, 2.0)) * 0.22;
          color += vec3(0.065, 0.068, 0.075) * contourGlow * entrySurface
            * (1.0 - diffusion * 0.72 + wordmarkFocus * 0.65);
          gl_FragColor = vec4(mix(revealedBackground, color, introWaveReveal(vUv, 0.0) * wordmarkOpacity), 1.0);
          // Match Bencho: its optical arithmetic outputs display RGB directly.
        }`,
      depthTest: false,
      depthWrite: false,
    });
    const geometry = new PlaneGeometry(2, 2);
    scene.add(new Mesh(geometry, material));
    if (panelScene && panelMaterial) panelScene.add(new Mesh(geometry, panelMaterial));
    const backdropMaterial = createWaveBackgroundMaterial({
      resolution: uniforms.resolution, wavesTime: uniforms.wavesTime,
      viewSize: uniforms.viewSize, introTime: uniforms.introTime,
      cardPointer: uniforms.cardPointer, panelMotion: uniforms.panelMotion,
    });
    backdropScene.add(new Mesh(geometry, backdropMaterial));
    const menuTarget = new WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false });
    menuTarget.texture.generateMipmaps = true;
    menuTarget.texture.minFilter = LinearMipmapLinearFilter;
    const blurScene = new Scene();
    const horizontalBlur = new WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false });
    const verticalBlur = new WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false });
    const blurUniforms = { source: { value: menuTarget.texture }, stepUv: { value: new Vector2() } };
    const blurMaterial = new ShaderMaterial({
      uniforms: blurUniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: material.vertexShader,
      fragmentShader: `
        varying vec2 vUv;
        uniform sampler2D source;
        uniform vec2 stepUv;
        ${gaussianBlurShader}
        void main() {
          gl_FragColor = vec4(gaussianBlur(source, vUv, stepUv).rgb, 1.0);
        }`,
    });
    blurScene.add(new Mesh(geometry, blurMaterial));
    let backdropDirty = true;
    let lastBackdropTime = -1;
    let lastBackdropMotion = -1;
    let lastBackdropIntro = -2;
    const lastBackdropPointer = new Vector2(-10000, -10000);
    const renderFrame = () => {
      if (stage !== "ready" && (backdropDirty || lastBackdropIntro !== uniforms.introTime.value
        || lastBackdropTime !== uniforms.wavesTime.value || lastBackdropMotion !== uniforms.panelMotion.value
        || !lastBackdropPointer.equals(uniforms.cardPointer.value))) {
        renderer.setRenderTarget(backdropTarget);
        renderer.render(backdropScene, camera);
        renderer.setRenderTarget(null);
        backdropDirty = false;
        lastBackdropTime = uniforms.wavesTime.value;
        lastBackdropMotion = uniforms.panelMotion.value;
        lastBackdropIntro = uniforms.introTime.value;
        lastBackdropPointer.copy(uniforms.cardPointer.value);
      }
      if (panelScene && panelTarget && buildStart !== undefined) {
        renderer.setRenderTarget(panelTarget);
        renderer.render(panelScene, camera);
        renderer.setRenderTarget(null);
      }
      if (stage === "melting" || (stage === "ready" && uniforms.menuChrome.value > 0)) {
        uniforms.accordionReady.value = 1;
        // Never bind a render target as a sampler while drawing into it.
        uniforms.menuTexture.value = backdropTarget.texture;
        renderer.setRenderTarget(menuTarget);
        renderer.render(scene, camera);
        if (stage === "melting" && uniforms.menuWaveTime.value >= 0) {
          const spread = 2.65 * uniforms.wordmarkOpacity.value;
          blurUniforms.source.value = menuTarget.texture;
          blurUniforms.stepUv.value.set(spread / width, 0);
          renderer.setRenderTarget(horizontalBlur);
          renderer.render(blurScene, camera);
          blurUniforms.source.value = horizontalBlur.texture;
          blurUniforms.stepUv.value.set(0, spread / height);
          renderer.setRenderTarget(verticalBlur);
          renderer.render(blurScene, camera);
          uniforms.blurredMenuTexture.value = verticalBlur.texture;
        }
        renderer.setRenderTarget(null);
        uniforms.menuTexture.value = menuTarget.texture;
        uniforms.accordionReady.value = 0;
      }
      renderer.render(scene, camera);
    };
    let width = 0, height = 0;
    let start: number | undefined;
    let introSeconds = INTRO_SECONDS;
    let menuWaveSeconds = 0;
    let scrollProgress = 0;
    let scrollTarget = 0;
    let introComplete = false;
    let attentionStart: number | undefined;
    let buildStart: number | undefined;
    let splitStart: number | undefined;
    let enterRequested = false;
    let enterHovered = false;
    let hover = { value: 0, velocity: 0 };
    let stage: ExperienceStage = "intro";
    let prepared = false;
    let pointerInside = false;
    let previousFrame: number | undefined;
    const changeStage = (next: ExperienceStage) => {
      stage = next;
      if (next === "waiting" && !introComplete) {
        introComplete = true;
        attentionStart = performance.now();
      }
      if (next === "ready") {
        postponeAutoStep(performance.now());
        uniforms.wordmarkOpacity.value = 0;
        // Completed panels use analytic shapes; release both CPU and GPU intro masks.
        uniforms.wordmark.value = uniforms.enterWordmark.value = uniforms.surface.value = titleTexture;
        for (const mask of [texture, enterTexture, surfaceTexture]) mask.dispose();
        for (const mask of [canvas, enterCanvas, surfaceCanvas]) mask.width = mask.height = 1;
      }
      host.dataset.stage = next;
      enterButton.disabled = next !== "waiting";
      enterButton.setAttribute("aria-hidden", String(next !== "waiting"));
      panelButtons.forEach((button) => {
        button.disabled = next !== "ready";
        button.setAttribute("aria-hidden", String(next !== "ready"));
      });
      accordion.setAttribute("aria-hidden", String(next !== "ready"));
      stageRef.current(next);
    };
    const wake = () => {
      if (!activeRef.current) {
        departing = false;
        postponeAutoStep(performance.now());
      }
      panelMotion = !motionPreference.matches;
      uniforms.panelMotion.value = Number(panelMotion);
      if (!document.hidden && activeRef.current) renderer.setAnimationLoop(animate);
    };
    wakeRef.current = wake;
    const scrub = () => {
      if (introComplete || enterRequested || splitStart !== undefined) return;
      scrollTarget = introScrollProgress(scrollTrack.scrollTop, scrollTrack.scrollHeight - scrollTrack.clientHeight);
      wake();
    };
    scrollTrack.addEventListener("scroll", scrub, { passive: true });
    const requestEnter = () => {
      if (stage === "waiting" && !enterRequested) { enterRequested = true; wake(); }
    };
    const hoverEnter = () => { enterHovered = true; };
    const leaveEnter = () => { enterHovered = enterButton.matches(":focus-visible"); };
    const blurEnter = () => { enterHovered = enterButton.matches(":hover"); };
    enterButton.addEventListener("click", requestEnter);
    enterButton.addEventListener("pointerenter", hoverEnter);
    enterButton.addEventListener("pointerleave", leaveEnter);
    enterButton.addEventListener("focus", hoverEnter);
    enterButton.addEventListener("blur", blurEnter);
    const centerPanel = (index: number) => {
      postponeAutoStep(performance.now());
      carouselTarget = carouselDestination(index, carouselTarget);
      wake();
    };
    const panelListeners = panelButtons.map((button, index) => {
      const over = () => { activePanel = index; wake(); };
      const out = () => { activePanel = null; wake(); };
      const focus = () => { if (stage === "ready" && !departing && button.matches(":focus-visible")) centerPanel(index); };
      const open = (event: MouseEvent) => {
        if (stage !== "ready" || departing || (dragged && event.detail > 0)) return;
        postponeAutoStep(performance.now());
        if (Math.abs(carouselDestination(index, carouselTarget) - carouselTarget) > 0.01
          || Math.abs(carouselPosition - carouselTarget) > 0.04) { centerPanel(index); return; }
        departing = true; pressStart = performance.now(); pressedPanel = index;
        wake(); navigateRef.current(index);
      };
      const key = (event: KeyboardEvent) => {
        const direction = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1
          : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
        if (direction) {
          event.preventDefault();
          postponeAutoStep(performance.now());
          const next = ((Math.round(carouselTarget) + direction) % PANEL_COUNT + PANEL_COUNT) % PANEL_COUNT;
          panelButtons[next].focus({ preventScroll: true });
        }
      };
      button.addEventListener("pointerenter", over);
      button.addEventListener("pointerleave", out);
      button.addEventListener("focus", focus);
      button.addEventListener("click", open);
      button.addEventListener("keydown", key);
      return () => {
        button.removeEventListener("pointerenter", over);
        button.removeEventListener("pointerleave", out);
        button.removeEventListener("focus", focus);
        button.removeEventListener("click", open);
        button.removeEventListener("keydown", key);
      };
    });
    const dragDown = (event: PointerEvent) => {
      if (stage !== "ready" || departing || event.button !== 0 || !event.isPrimary) return;
      postponeAutoStep(performance.now());
      dragged = false;
      dragStart = { coordinate: width < 640 ? event.clientY : event.clientX, position: carouselPosition, pointer: event.pointerId };
    };
    const dragMove = (event: PointerEvent) => {
      if (!dragStart || event.pointerId !== dragStart.pointer) return;
      const vertical = width < 640;
      const distance = (vertical ? event.clientY : event.clientX) - dragStart.coordinate;
      if (Math.abs(distance) > 8) {
        dragged = true;
        host.setPointerCapture(event.pointerId);
        const cards = carouselLayout(width, height);
        const stride = vertical ? cards[0].y - cards[1].y : cards[1].x - cards[0].x;
        carouselTarget = dragStart.position - distance / stride;
        wake();
      }
    };
    const dragUp = () => {
      if (!dragStart) return;
      postponeAutoStep(performance.now());
      carouselTarget = Math.round(carouselTarget);
      dragStart = null;
      wake();
    };
    const wheel = (event: WheelEvent) => {
      if (stage !== "ready" || departing) return;
      event.preventDefault();
      postponeAutoStep(performance.now());
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (Math.abs(delta) < 3 || performance.now() - wheelAt < 350) return;
      wheelAt = performance.now();
      carouselTarget = Math.round(carouselTarget) + Math.sign(delta);
      wake();
    };
    host.addEventListener("pointerdown", dragDown);
    host.addEventListener("pointermove", dragMove);
    host.addEventListener("pointerup", dragUp);
    host.addEventListener("pointercancel", dragUp);
    host.addEventListener("wheel", wheel, { passive: false });
    host.dataset.stage = "intro";
    const resize = new ResizeObserver(() => {
      const nextWidth = host.clientWidth, nextHeight = host.clientHeight;
      if (!nextWidth || !nextHeight || (nextWidth === width && nextHeight === height)) return;
      if (dragStart && (width < 640) !== (nextWidth < 640)) dragUp();
      width = nextWidth; height = nextHeight;
      introSeconds = introDuration(width, height);
      const quality = renderResolution(width, height, window.devicePixelRatio);
      maskRatio = quality.maskRatio;
      renderer.setPixelRatio(quality.pixelRatio);
      const aspect = width / height;
      const viewHeight = Math.max(7.3, 5.8 / aspect);
      uniforms.viewSize.value.set(viewHeight * aspect, viewHeight);
      uniforms.resolution.value.set(width, height);
      panelMaterial?.uniforms.resolution.value.set(width, height);
      renderer.setSize(width, height);
      menuTarget.setSize(Math.max(1, Math.round(width * quality.pixelRatio)), Math.max(1, Math.round(height * quality.pixelRatio)));
      horizontalBlur.setSize(Math.ceil(width / 2), Math.ceil(height / 2));
      verticalBlur.setSize(Math.ceil(width / 2), Math.ceil(height / 2));
      panelTarget?.setSize(Math.round(width * quality.pixelRatio), Math.round(height * quality.pixelRatio));
      // Narrow views fit a full CSS-resolution water pass within the old 1080p half-size budget.
      const backdropRatio = Math.max(0.5, Math.min(1, Math.sqrt(960 * 540 / (width * height))));
      backdropTarget.setSize(Math.ceil(width * backdropRatio), Math.ceil(height * backdropRatio));
      backdropDirty = true;
      layoutDirty = true;
      menuWaveSeconds = (Math.hypot(width, height) / (2 * Math.min(width, height)) + INTRO_WAVE_TAIL) / PORTAL_WAVE_SPEED;
      host.dataset.layout = width < 640 ? "vertical" : "horizontal";
      const panelRadius = width >= 960 ? Math.min(28, Math.max(22, width * 0.017)) : 22;
      uniforms.panelRadius.value = panelRadius;
      accordion.style.setProperty("--panel-radius", `${panelRadius}px`);
      // The finished accordion never samples the intro masks again.
      if (stage !== "ready" && !skipIntroRef.current) {
        drawWordmark();
        uniforms.entryRect.value.copy(entryBounds);
        enterButton.style.left = `${entryBounds.x}px`;
        enterButton.style.top = `${height - entryBounds.y}px`;
        enterButton.style.width = `${entryBounds.z * 2 * 1.2}px`;
        enterButton.style.height = `${entryBounds.w * 2 * 1.12}px`;
        prepared = false;
      } else if (skipIntroRef.current) {
        glyphsReady = true;
      }
      wake();
    });
    let disposed = false;
    void document.fonts.load('600 100px Arial', "ENTER").then(() => {
      if (!disposed) resize.observe(host);
    });
    const move = (event: PointerEvent) => {
      if (splitStart === undefined) return;
      pointerTarget.set(event.clientX, height - event.clientY);
      wake();
      const rect = host.getBoundingClientRect();
      panelMaterial?.uniforms.pointer.value.set((event.clientX - rect.left) / rect.width, 1 - (event.clientY - rect.top) / rect.height);
      pointerInside = true;
    };
    const leave = () => { pointerInside = false; pointerTarget.set(-10000, -10000); };
    const moveDuringDismissal = (event: PointerEvent) => {
      if (departing && activeRef.current && event.pointerType !== "touch") {
        pointerTarget.set(event.clientX, height - event.clientY);
      }
    };
    window.addEventListener("pointermove", moveDuringDismissal, { passive: true });
    {
      host.addEventListener("pointerenter", move);
      host.addEventListener("pointermove", move);
      host.addEventListener("pointerleave", leave);
    }
    let enterTransform = "";
    const animate = (now: number) => {
      if (!activeRef.current) { renderer.setAnimationLoop(null); return; }
      if (!glyphsReady) return;
      if (skipIntroRef.current && stage !== "ready") {
        start = now - 10000; buildStart = now - 10000; splitStart = now - 10000;
        sectionProgress.fill(1);
        carouselLayout(width, height).forEach((rect, i) => panelRects[i].set(rect.x, rect.y, rect.width / 2, rect.height / 2));
        uniforms.panelMode.value = uniforms.entryProgress.value = uniforms.entryVapor.value = 1;
        changeStage("ready");
      }
      panelMotion = !motionPreference.matches;
      uniforms.panelMotion.value = Number(panelMotion);
      if (!prepared) {
        // Upload textures and compile active paths before starting the visible clock.
        renderFrame();
        prepared = true;
        return;
      }
      const dt = previousFrame === undefined ? 0 : (now - previousFrame) / 1000;
      previousFrame = now;
      const dismissal = departing ? Math.min(1, Math.max(0, (now - pressStart) / (MENU_DISMISS_SECONDS * 1000))) : 0;
      uniforms.menuChrome.value = 1 - dismissal * dismissal * (3 - 2 * dismissal);
      if (start === undefined) {
        start = now;
        buildStart = now;
      }
      if (splitStart === undefined && !introComplete) {
        scrollProgress = stepIntroScroll(scrollProgress, scrollTarget, dt, !panelMotion, introSeconds);
        hint.style.opacity = String(1 - Math.min(1, scrollProgress / 0.08));
      }
      const scrollTime = scrollProgress * introSeconds;
      const elapsed = splitStart === undefined ? scrollTime : scrollTime + (now - splitStart) / 1000;
      if (splitStart === undefined) {
        const next = scrollProgress >= 1 ? "waiting" : "intro";
        if (stage !== next) changeStage(next);
      }
      if (buildStart !== undefined) {
        const buildTime = splitStart === undefined ? scrollTime : introSeconds;
        if (stage === "assembling" && buildTime >= ASSEMBLY_SECONDS) changeStage("entering");
        uniforms.entryProgress.value = entryRevealProgress(buildTime, FLUTED_BACKGROUND_ENABLED);
        if (enterRequested && splitStart === undefined) {
          splitStart = now;
          sectionProgress.fill(1);
          changeStage("melting");
        }
        const sinceActivation = splitStart === undefined ? undefined : (now - splitStart) / 1000;
        uniforms.entryVapor.value = entryVaporProgress(sinceActivation);
        if (splitStart === undefined) {
          hover = stepEnterHover(hover.value, hover.velocity, stage === "waiting" && enterHovered, dt);
          uniforms.entryHover.value = Math.max(0, Math.min(1, hover.value));
          const sx = 1 + hover.value * 0.045 + hover.velocity * 0.001;
          const sy = 1 + hover.value * 0.045 - hover.velocity * 0.001;
          uniforms.entryScale.value.set(sx, sy);
          const transform = `translate(-50%, -50%) scale(${sx}, ${sy})`;
          if (transform !== enterTransform) {
            enterTransform = transform;
            enterButton.style.transform = transform;
          }
        }
        const revealTime = (sinceActivation ?? 0) - PORTAL_PRELUDE_SECONDS;
        if (panelMaterial) {
          panelMaterial.uniforms.buildTime.value = buildTime;
          panelMaterial.uniforms.assemblyLight.value = transitionLight(buildTime);
        }
        uniforms.panelMode.value = 1;
        const easing = panelMotion ? 1 - Math.exp(-Math.min(dt, 0.1) * 7) : 1;
        for (let i = 0; i < PANEL_COUNT; i++) {
          const pulseTime = (now - pressStart) / 450;
          pressPulse[i] = panelMotion && i === pressedPanel && pulseTime >= 0 && pulseTime < 1 ? Math.sin(pulseTime * Math.PI) * (1 - pulseTime) : 0;
          const target = departing ? panelHover[i] : Number(stage === "ready" && activePanel === i);
          const value = Math.abs(target - panelHover[i]) < 0.0001 ? target
            : panelHover[i] + (target - panelHover[i]) * easing;
          if (value !== panelHover[i]) {
            panelHover[i] = value;
            layoutDirty = true;
          }

        }
        if (stage === "ready") {
          const focused = document.activeElement;
          const keyboardFocus = accordion.contains(focused) && focused?.matches(":focus-visible");
          if (!panelMotion || departing || dragStart || keyboardFocus) {
            postponeAutoStep(now);
          } else if (autoStepStart === undefined && now >= nextAutoStepAt && carouselPosition === carouselTarget) {
            autoStepStart = now;
            carouselTarget += 1;
          }
        }
        let nextPosition = !panelMotion ? carouselTarget
          : carouselPosition + (carouselTarget - carouselPosition) * (1 - Math.exp(-Math.min(dt, 0.1) * 8));
        if (autoStepStart !== undefined) {
          const progress = Math.min(1, (now - autoStepStart) / CAROUSEL_AUTO_STEP_MS);
          const eased = progress * progress * (3 - 2 * progress);
          nextPosition = carouselTarget - 1 + eased;
          if (progress === 1) {
            autoStepStart = undefined;
            nextAutoStepAt = now + CAROUSEL_AUTO_PAUSE_MS;
          }
        }
        if (nextPosition !== carouselPosition) {
          carouselPosition = Math.abs(nextPosition - carouselTarget) < 0.0001 ? carouselTarget : nextPosition;
          layoutDirty = true;
        }
        if (layoutDirty) {
          uniforms.menuPosition.value = ((carouselPosition % PANEL_COUNT) + PANEL_COUNT) % PANEL_COUNT;
          const sections = carouselLayout(width, height, carouselPosition);
          for (let i = 0; i < PANEL_COUNT; i++) {
            const rect = sections[i];
            panelRects[i].set(rect.x, rect.y, rect.width / 2, rect.height / 2);
            const button = panelButtons[i];
            button.style.left = `${rect.x - rect.width / 2}px`;
            button.style.top = `${height - rect.y - rect.height / 2}px`;
            button.style.width = `${rect.width}px`;
            button.style.height = `${rect.height}px`;
            const selection = autoStepStart === undefined ? carouselTarget : carouselPosition;
            const centered = ((Math.round(selection) % PANEL_COUNT) + PANEL_COUNT) % PANEL_COUNT === i;
            button.setAttribute("aria-current", String(centered));
            button.setAttribute("aria-description", centered ? "Открыть раздел" : "Переместить в центр");
            const open = panelHover[i];
            const padding = width >= 960 ? Math.min(36, Math.max(18, width * 0.0215)) : 18;
            button.style.setProperty("--panel-open", String(open));
            button.style.setProperty("--panel-padding", `${padding}px`);
          }
          layoutDirty = false;
        }
        if (stage === "melting") {
          uniforms.menuWaveTime.value = revealTime;
          const fade = Math.max(0, (revealTime - menuWaveSeconds) / WORDMARK_FADE_SECONDS);
          if (!panelMotion || fade >= 1) changeStage("ready");
          else uniforms.wordmarkOpacity.value = 1 - fade * fade * (3 - 2 * fade);
        }
      }
      if (panelMaterial && flow && flowTexture) {
        const pointer = panelMaterial.uniforms.pointer.value;
        flowSources[0].x = pointer.x;
        flowSources[0].y = pointer.y;
        flowSources[0].active = stage === "ready" && pointerInside;
        if (flow.updateMany(dt, flowSources, width / height)) flowTexture.needsUpdate = true;
        panelMaterial.uniforms.time.value = elapsed;
        panelMaterial.uniforms.driftTime.value = splitStart === undefined ? 0
          : Math.max(0, (now - splitStart) / 1000 - PORTAL_PRELUDE_SECONDS - menuWaveSeconds);
      }
      uniforms.introTime.value = stage === "intro" ? elapsed : -1;
      if (panelMotion) uniforms.wavesTime.value += Math.min(dt, 0.1);
      waveClock.current = uniforms.wavesTime.value;
      uniforms.cardPointer.value.lerp(pointerTarget, panelMotion ? 1 - Math.exp(-Math.min(dt, 0.1) * 8) : 1);
      const noticeTime = attentionStart === undefined ? -1 : (now - attentionStart) / 1400;
      uniforms.entryAttention.value = panelMotion && stage === "waiting" && noticeTime >= 0 && noticeTime < 1
        ? Math.sin(noticeTime * Math.PI) ** 2 : 0;
      uniforms.surfaceTime.value = elapsed;
      renderFrame();
      if (!panelMotion && (splitStart === undefined || stage === "ready")) renderer.setAnimationLoop(null);
    };
    let hiddenAt: number | undefined;
    const visibilityChange = () => {
      postponeAutoStep(performance.now());
      if (document.hidden) {
        hiddenAt = performance.now();
        renderer.setAnimationLoop(null);
      } else {
        const pause = hiddenAt === undefined ? 0 : performance.now() - hiddenAt;
        if (start !== undefined) start += pause;
        if (buildStart !== undefined) buildStart += pause;
        if (splitStart !== undefined) splitStart += pause;
        if (attentionStart !== undefined) attentionStart += pause;
        hiddenAt = undefined;
        previousFrame = undefined;
        wake();
      }
    };
    document.addEventListener("visibilitychange", visibilityChange);
    motionPreference.addEventListener("change", wake);
    visibilityChange();

    return () => {
      disposed = true;
      wakeRef.current = () => {};
      document.removeEventListener("visibilitychange", visibilityChange);
      motionPreference.removeEventListener("change", wake);
      resize.disconnect();
      scrollTrack.removeEventListener("scroll", scrub);
      panelListeners.forEach((remove) => remove());
      host.removeEventListener("pointerdown", dragDown);
      host.removeEventListener("pointermove", dragMove);
      host.removeEventListener("pointerup", dragUp);
      host.removeEventListener("pointercancel", dragUp);
      host.removeEventListener("wheel", wheel);
      enterButton.removeEventListener("click", requestEnter);
      enterButton.removeEventListener("pointerenter", hoverEnter);
      enterButton.removeEventListener("pointerleave", leaveEnter);
      enterButton.removeEventListener("focus", hoverEnter);
      enterButton.removeEventListener("blur", blurEnter);
      host.removeEventListener("pointerenter", move);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointermove", moveDuringDismissal);
      renderer.setAnimationLoop(null);
      geometry.dispose();
      material.dispose();
      menuTarget.dispose();
      blurMaterial.dispose();
      horizontalBlur.dispose();
      verticalBlur.dispose();
      panelMaterial?.dispose();
      panelTarget?.dispose();
      flowTexture?.dispose();
      backdropMaterial.dispose();
      backdropTarget.dispose();
      texture.dispose();
      enterTexture.dispose();
      surfaceTexture.dispose();
      titleTexture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} className="glass-intro">
    <div ref={scrollRef} className="intro-scroll" tabIndex={0} aria-label="Прокрутите, чтобы раскрыть интро">
      <div className="intro-scroll-distance" />
    </div>
    <div ref={hintRef} className="intro-scroll-hint">
      <span>SCROLL DOWN TO REVEAL</span>
      <span className="intro-scroll-line" aria-hidden="true" />
    </div>
    <main ref={accordionRef} className="accordion-controls" aria-label="Основной контент" aria-hidden="true">
      {PANEL_TITLES.map((title, index) => (
        <button key={index} className="accordion-panel" style={{ "--card-color": SITE_SECTIONS[index].color } as React.CSSProperties} type="button" disabled aria-hidden="true"
          aria-label={title}>
          <span className="panel-chrome" aria-hidden="true">
            <span className="panel-body">
              <span className="panel-title">{title}</span>
            </span>
          </span>
        </button>
      ))}
    </main>
    <button ref={enterRef} className="enter-button" type="button" disabled aria-hidden="true" aria-label="Enter site" />
  </div>;
}
