"use client";

import { useEffect, useRef } from "react";
import {
  CanvasTexture,
  type Texture,
  DataTexture,
  LinearFilter,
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
import { wavePanelShader } from "./wave-panel";
import { createWaveBackgroundMaterial } from "./wave-background";
import { introSurfaceShader } from "./intro-surface";
import { renderResolution } from "./render-resolution";
import { encodeGlyphDistance } from "./glyph-distance";
import { STRIPE_COUNT, stripePosition } from "./stripe-motion";

import { PANEL_COUNT, LETTER_PANELS, ASSEMBLY_SECONDS, MORPH_SECONDS, ballBounce, letterShape, entryVaporProgress, transitionLight, stepEnterHover, entryRevealProgress, ballLayout, ballTravel, SECTION_FLIGHT_SECONDS, SECTION_UNFOLD_SECONDS, TRANSITION_SECONDS, sectionLayout, sectionReveal, letterFlightProgress, letterFlightArrival, LOADING_CYCLE_SECONDS, LOADING_MOTION_SECONDS, shouldFinishLoading } from "./loading-timeline";

// Temporarily disabled; retain the original fluted background and assembly path.
const FLUTED_BACKGROUND_ENABLED = false;
const PANEL_TITLES = SITE_SECTIONS.map(section => section.title);

export type ExperienceStage = "loading" | "assembling" | "entering" | "waiting" | "melting" | "ready";

export function GlassIntro({ readyToExit, onStageChange, onNavigate, active = true, skipIntro = false }: {
  readyToExit: boolean; onStageChange: (stage: ExperienceStage) => void;
  onNavigate: (index: number) => void; active?: boolean; skipIntro?: boolean;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLButtonElement>(null);
  const accordionRef = useRef<HTMLElement>(null);
  const activeRef = useRef(active);
  const navigateRef = useRef(onNavigate);
  const wakeRef = useRef<() => void>(() => {});
  useEffect(() => { activeRef.current = active; navigateRef.current = onNavigate; wakeRef.current(); }, [active, onNavigate]);
  const readyRef = useRef(readyToExit);
  const stageRef = useRef(onStageChange);
  useEffect(() => { readyRef.current = readyToExit; stageRef.current = onStageChange; }, [readyToExit, onStageChange]);

  useEffect(() => {
    const host = hostRef.current;
    const enterButton = enterRef.current;
    const accordion = accordionRef.current;
    if (!host || !enterButton || !accordion) return;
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
    const flowSources = Array.from({ length: 7 }, () => ({ x: 0, y: 0, active: false }));
    const flowTexture = flow ? new DataTexture(flow.pixels, FLOW_SIZE, FLOW_SIZE) : undefined;
    if (flowTexture) {
      flowTexture.minFilter = flowTexture.magFilter = LinearFilter;
      flowTexture.needsUpdate = true;
    }
    const panelMaterial = flowTexture ? createPanelMaterial(flowTexture) : undefined;
    const panelTarget = panelMaterial ? new WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false }) : undefined;
    const backdropScene = new Scene();
    const backdropTarget = new WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false });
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
    const letterMotion = Array.from({ length: 6 }, () => new Vector4());
    const ballSquash = new Float32Array(6);
    const letterShapes = Array.from({ length: 6 }, () => new Vector4());
    const panelRects = Array.from({ length: PANEL_COUNT }, () => new Vector4());
    let activePanel: number | null = null;
    let departing = false;
    let pressStart = -Infinity;
    let pressedPanel = -1;
    const pressPulse = new Float32Array(PANEL_COUNT);
    const sectionProgress = new Float32Array(PANEL_COUNT);
    const panelWeights = [1, 1, 1, 1];
    let layoutDirty = true;
    let flightTargets = sectionLayout(1, 1);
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
      stripePositions: { value: new Float32Array(STRIPE_COUNT) },
      panelMode: { value: 0 },
      flutedBackgroundEnabled: { value: Number(FLUTED_BACKGROUND_ENABLED) },
      panels: { value: panelTarget?.texture ?? titleTexture },
      backdrop: { value: backdropTarget.texture },
      accordionReady: { value: 0 },
      morph: { value: 0 },
      entryProgress: { value: 0 },
      entryVapor: { value: 0 },
      enterSourceRect: { value: enterBounds },
      surfaceTime: { value: 0 },
      entryHover: { value: 0 },
      entryRect: { value: new Vector4() },
      entryScale: { value: new Vector2(1, 1) },
      glyphBounds: { value: glyphBounds },
      ballRadius: { value: 42 },
      letterMotion: { value: letterMotion },
      ballSquash: { value: ballSquash },
      letterShapes: { value: letterShapes },
      panelRects: { value: panelRects },
      sectionProgress: { value: sectionProgress },
      panelTitles: { value: titleTexture },
      titleAspect: { value: titleAspect },
      titleVisibility: { value: 0 },
      wavesTime: { value: 0 },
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
        uniform sampler2D wordmark, enterWordmark, surface, panels, panelTitles, backdrop;
        uniform float titleAspect[4], titleVisibility, wavesTime;
        uniform vec2 cardPointer;
        uniform float accordionReady;
        uniform float panelMode, morph, ballRadius, entryProgress, entryVapor, surfaceTime, entryHover;
        uniform float flutedBackgroundEnabled;
        uniform vec4 entryRect, enterSourceRect;
        uniform vec2 entryScale;
        uniform vec4 glyphBounds[6];
        uniform vec4 letterMotion[6];
        uniform float ballSquash[6];
        uniform vec4 letterShapes[6];
        uniform vec4 panelRects[${PANEL_COUNT}];
        uniform float sectionProgress[${PANEL_COUNT}];
        uniform float panelHover[${PANEL_COUNT}];
        uniform float pressPulse[${PANEL_COUNT}];
        uniform float panelMotion, panelRadius;
        uniform vec2 resolution, viewSize;
        uniform float stripePositions[${STRIPE_COUNT}];
        varying vec2 vUv;
        // Reference swatches #171C3D and #4E214E; luminous tints preserve readable rims.
        const vec3 pageBlue = vec3(0.09020, 0.10980, 0.23922);
        const vec3 pagePurple = vec3(0.30588, 0.12941, 0.30588);

        float stripes(vec2 uv) {
          vec2 point = (uv - 0.5) * viewSize;
          float diagonal = point.x + point.y;
          float distanceToStripe = 1000.0;
          for (int i = 0; i < ${STRIPE_COUNT}; i++) {
            distanceToStripe = min(distanceToStripe, abs(diagonal - stripePositions[i]));
          }
          float softness = mix(0.0125, 0.1375, smoothstep(1.2, 7.0, abs(point.x - point.y)));
          float antialias = max(softness, fwidth(diagonal) * 0.75);
          return 1.0 - smoothstep(0.2375 - antialias, 0.2375 + antialias, distanceToStripe);
        }

        ${introSurfaceShader}

        vec3 rearEnter(vec2 uv, vec3 base) {
          if (entryProgress <= 0.0 || entryVapor >= 1.0) return base;
          vec2 p = uv * resolution;
          float vapor = entryVapor * entryVapor * (3.0 - 2.0 * entryVapor);
          vec2 local = p - entryRect.xy - vec2(sin(p.y * 0.03 + surfaceTime) * vapor * 5.0, vapor * 28.0);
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
          float reveal = smoothstep(0.05, 1.0, entryProgress) * pow(1.0 - vapor, 2.0);
          vec3 normal = normalize(vec3(-medium.yz * vec2(0.045, 0.028) * strength, 1.0));
          float reflection = dot(normal, normalize(vec3(-0.6, 0.8, 1.1)));
          float broad = 0.5 + 0.5 * sin(local.y / max(target.y, 1.0) * 4.0
            + local.x / max(target.x, 1.0) * 0.8 + medium.x * 2.0);
          float silver = 0.07 + broad * 0.46 + smoothstep(0.48, 0.95, reflection) * 0.1;
          float crest = pow(clamp(medium.x, 0.0, 1.0), 1.6);
          vec3 metal = mix(vec3(0.035, 0.038, 0.044), vec3(0.68, 0.70, 0.73), silver);
          metal += vec3(0.52, 0.53, 0.55) * crest * (0.7 + entryHover * 0.2);
          // Broad soft highlights merge the metal into its watery surroundings.
          float bevel = exp(-abs(d + 0.7) / edgeSoftness);
          metal += vec3(0.10) * bevel * (0.4 + reflection * 0.6);
          vec3 color = mix(base, metal, coverage * reveal);
          float rim = exp(-pow(d / edgeSoftness, 2.0));
          float glowDistance = max(d, 0.0);
          float glow = exp(-glowDistance / mix(8.0, 22.0, entryHover))
            * (1.0 - smoothstep(48.0, 96.0, glowDistance));
          vec3 hoverLight = vec3(0.11, 0.12, 0.135) * glow * entryHover * 1.8;
          return color + (vec3(0.035) * rim + hoverLight) * reveal;
        }

        vec3 background(vec2 uv) {
          if (panelMode > 0.5) {
            vec3 base = texture2D(backdrop, uv).rgb * 0.35 * mix(1.0, 0.45, titleVisibility);
            if (flutedBackgroundEnabled > 0.5) base = texture2D(panels, uv).rgb;
            return rearEnter(uv, base);
          }
          float along = dot((uv - 0.5) * viewSize, vec2(0.7071, -0.7071));
          float fade = smoothstep(-5.0, 5.0, along);
          vec3 tint = mix(vec3(0.0, 0.92, 0.95), vec3(0.005, 0.055, 0.10), fade);
          return mix(texture2D(backdrop, uv).rgb * 0.35, tint, stripes(uv));
        }

        float sourceDistance(vec2 uv) {
          vec2 packed = texture2D(wordmark, uv).gb;
          return dot(packed, vec2(255.0, 255.0 / 256.0)) - 128.0;
        }

        float roundBox(vec2 p, vec2 halfSize, float radius) {
          vec2 q = abs(p) - halfSize + radius;
          return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
        }

        vec2 ballLocal(vec2 p, int index) {
          vec2 centre = letterMotion[index].yz;
          vec2 local = p - centre;
          float squash = 1.0 - ballSquash[index] * 0.14;
          local *= vec2(1.0 / squash, squash);
          vec2 direction = vec2(cos(letterMotion[index].w), sin(letterMotion[index].w));
          float stretch = 1.0 + letterShapes[index].w;
          vec2 along = direction * dot(local, direction);
          return along / stretch + (local - along) * sqrt(stretch);
        }

        float glyphDistance(vec2 uv) {
          vec2 p = uv * resolution;
          if (morph <= 0.0) {
            return sourceDistance(uv);
          }
          float result = 10000.0;
          for (int i = 0; i < 6; i++) {
            vec4 bounds = glyphBounds[i];
            vec4 shape = letterShapes[i];
            int panelIndex = i == 0 ? 0 : (i < 3 ? 1 : (i == 3 ? 2 : 3));
            float spread = sectionProgress[panelIndex];
            if (spread >= 1.0) {
              vec4 panel = panelRects[panelIndex];
              result = min(result, roundBox(p - panel.xy, panel.zw, min(panelRadius, min(panel.z, panel.w))));
              continue;
            }
            vec2 local = ballLocal(p, i) / shape.z;
            float sourceScale = mix(1.0, 0.55, shape.x);
            vec2 source = local / sourceScale;
            vec2 samplePoint = clamp(source, -bounds.zw, bounds.zw);
            float glyph = (sourceDistance((samplePoint + bounds.xy) / resolution) + length(source - samplePoint))
              * sourceScale;
            float radius = mix(ballRadius * 0.58, ballRadius * 0.7, shape.y);
            float drop = length(local) - radius;
            float sourceShape = mix(glyph, drop, shape.x) * shape.z;
            if (spread <= 0.0) {
              result = min(result, sourceShape);
            } else {
              vec4 panel = panelRects[panelIndex];
              vec2 panelLocal = p - panel.xy;
              // A rapid splash from the drop, then a slower liquid front and settling waves.
              float expansion = 1.0 - pow(1.0 - spread, 3.0);
              vec2 halfSize = mix(vec2(radius), panel.zw, expansion);
              float wave = sin(spread * 18.0 - length(panelLocal) * 0.035)
                * sin(atan(panelLocal.y, panelLocal.x) * 5.0 + spread * 9.0)
                * 7.0 * sin(spread * 3.141593) * (1.0 - spread);
              float liquidPanel = roundBox(panelLocal, halfSize, min(panelRadius, min(halfSize.x, halfSize.y))) + wave;
              result = min(result, liquidPanel);
            }
          }
          return result;
        }

        ${wavePanelShader}

        vec3 panelGlow(vec2 p) {
          vec3 glow = vec3(0.0);
          for (int i = 0; i < ${PANEL_COUNT}; i++) {
            float reveal = smoothstep(0.85, 1.0, sectionProgress[i]);
            if (reveal > 0.0) {
              vec4 panel = panelRects[i];
              vec2 local = (p - panel.xy) / panel.zw;
              float panelDistance = roundBox(p - panel.xy, panel.zw, min(panelRadius, min(panel.z, panel.w)));
              float hover = clamp(panelHover[i], 0.0, 1.0);
              float shimmer = 0.5 + 0.5 * sin(local.x * 2.5 + local.y - surfaceTime * 0.75 * panelMotion + float(i) * 0.85);
              vec3 tint = mix(panelTint(i), vec3(0.8, 0.75, 0.9), shimmer * 0.22);
              float halo = exp(-abs(panelDistance) / mix(7.0, 24.0, hover));
              float contour = 1.0 - smoothstep(0.45, 1.3, abs(panelDistance));
              vec3 rimTint = mix(panelTint(i), vec3(0.9), 0.25 + shimmer * 0.2);
              glow += (tint * halo * (0.018 + hover * 0.24 + pressPulse[i] * 0.35)
                + rimTint * contour * (0.12 + hover * 0.80)) * reveal;
            }
          }
          return glow;
        }

        void main() {
          vec2 p = vUv * resolution;
          // A single analytic surface covers the entire finished card, including its glass rim.
          // No interior fast-path boundary: derivative-based waves stay continuous during resize.
          if (accordionReady > 0.5) {
            vec3 color = background(vUv);
            for (int i = 0; i < ${PANEL_COUNT}; i++) {
              vec4 panel = panelRects[i];
              vec2 local = p - panel.xy;
              float radius = min(panelRadius, min(panel.z, panel.w));
              float d = roundBox(local, panel.zw, radius);
              float aa = max(0.75, fwidth(d) * 0.75);
              float shadow = roundBox(local + vec2(0.0, 9.0), panel.zw, radius);
              color *= 1.0 - (1.0 - smoothstep(-8.0, 26.0, shadow)) * 0.3;
              if (d < aa) {
                float bezel = min(17.0, min(panel.z, panel.w) * 0.20);
                float edge = 1.0 - smoothstep(0.0, bezel, -d);
                vec2 q = abs(local) - panel.zw + radius;
                vec2 corner = max(q, 0.0);
                vec2 normal = length(corner) > 0.0001 ? sign(local) * normalize(corner)
                  : (q.x > q.y ? vec2(sign(local.x), 0.0) : vec2(0.0, sign(local.y)));
                vec2 bend = normal * (edge * edge * (1.0 - edge)) * 54.0;
                vec3 surfaceColor = panelSurface(p + bend, i, d, normal);
                vec2 sampleUv = (p + normal * edge * 12.0) / resolution;
                vec2 fringe = normal * edge * 1.5 / resolution;
                vec3 refracted = vec3(texture2D(backdrop, sampleUv + fringe).r,
                  texture2D(backdrop, sampleUv).g, texture2D(backdrop, sampleUv - fringe).b) * 0.35 * mix(1.0, 0.45, titleVisibility);
                vec3 tint = mix(panelTint(i), vec3(0.85, 0.88, 0.95), 0.25);
                float light = 0.35 + 0.65 * max(dot(normal, normalize(vec2(-0.55, 0.85))), 0.0);
                vec3 glass = mix(surfaceColor, surfaceColor * 0.55 + refracted * 0.6 + tint * 0.06, edge);
                glass += tint * pow(edge, 3.0) * light * (0.10 + panelHover[i] * 0.06);
                color = mix(color, glass, 1.0 - smoothstep(-aa, aa, d));
              }
            }
            gl_FragColor = vec4(color + panelGlow(p), 1.0);
            return;
          }
          vec2 contourStep = 0.75 / resolution;
          vec3 color = background(vUv);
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
          float flying = smoothstep(0.0, 0.22, morph);
          float entrySurface = liquid * (1.0 - flying);
          color += vec3(0.009, 0.014, 0.015) * exp(-pow(max(d, 0.0) / 28.0, 2.0)) * liquid;
          // Bencho dark preset: Size 230, Bend 100, Fringe 40.
          float shadowDistance = glyphDistance(vUv + vec2(0.0, 9.0) / resolution);
          float shadow = (1.0 - smoothstep(-8.0, 26.0, shadowDistance)) * 0.3;
          if (d > 0.0) color *= 1.0 - shadow;
          if (d < 1.0) {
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
            vec2 centre = mix(resolution * 0.5, p, liquid);
            vec2 magnified = centre + (p - centre) / 1.1;
            vec2 offset = normal * edge * bevel * 1.1;
            offset *= 1.0 - entrySurface * 0.65;
            vec2 q = (magnified + offset) / resolution;
            vec2 fringe = offset * 0.4 / resolution;
            fringe *= 1.0 - entrySurface * 0.95;
            vec3 glass = vec3(background(q + fringe).r, background(q).g, background(q - fringe).b);
            vec2 frost = vec2(mix(2.2, 6.0, flying)) / resolution;
            vec3 blurred = (background(q + vec2(frost.x, 0.0)) + background(q - vec2(frost.x, 0.0))
              + background(q + vec2(0.0, frost.y)) + background(q - vec2(0.0, frost.y)) + glass * 2.0) / 6.0;
            glass = mix(glass, blurred, flying * 0.9);
            // The foreground transmits most of the rear metal, with a fine
            // neutral silver rim and the same travelling surface reflections.
            glass = mix(glass, background(q) * 0.72 + vec3(0.028)
              + vec3(0.09) * medium.x, entrySurface);
            vec2 lightDirection = normalize(vec2(-0.55, 0.85));
            float rim = smoothstep(0.0, 1.6, -d) * (1.0 - smoothstep(1.6, 4.5, -d));
            float lit = max(dot(normal, lightDirection), 0.0);
            float far = max(dot(normal, -lightDirection), 0.0);
            float light = rim * (0.18 + 0.75 * lit) + rim * far * 0.22 + edge * 0.08;
            light *= 1.0 - entrySurface * 0.55;
            glass = clamp(glass * mix(1.08, 1.0, flying) + light * mix(vec3(1.0), vec3(0.065, 0.038, 0.105), flying)
              + vec3(0.020, 0.024, 0.026) * flying, 0.0, 1.0);
            for (int i = 0; i < ${PANEL_COUNT}; i++) {
              vec4 panel = panelRects[i];
              vec2 local = p - panel.xy;
              if (sectionProgress[i] > 0.0 && abs(local.x) <= panel.z && abs(local.y) <= panel.w) {
                float bezel = min(17.0, min(panel.z, panel.w) * 0.20);
                float border = 1.0 - smoothstep(0.0, bezel, -d);
                vec3 panelColor = panelSurface(p, i, d, normal);
                // Retain the glass shoulder around the procedural surface.
                vec3 shoulder = mix(glass, panelColor, 0.2) + mix(pageBlue, pagePurple, 0.5) * 0.3
                  * border * (0.4 + lit * 0.6);
                vec3 wavePanel = mix(shoulder, panelColor, smoothstep(1.5, bezel, -d));
                glass = mix(glass, wavePanel, smoothstep(0.02, 0.6, sectionProgress[i]));
              }
            }
            float aa = max(0.75, fwidth(distance) * 0.75);
            float coverage = entryProgress <= 0.0 ? texture2D(wordmark, vUv).r : 1.0 - smoothstep(-aa, aa, d);
            color = mix(color, glass, coverage);
          }
          float contourGlow = exp(-pow(d / 1.6, 2.0)) * 0.75
            + exp(-pow(d / 7.0, 2.0)) * 0.22;
          color += vec3(0.065, 0.068, 0.075) * contourGlow * entrySurface;
          color += panelGlow(p);
          gl_FragColor = vec4(color, 1.0);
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
      viewSize: uniforms.viewSize, entryProgress: uniforms.entryProgress,
      cardPointer: uniforms.cardPointer, panelMotion: uniforms.panelMotion,
    });
    backdropScene.add(new Mesh(geometry, backdropMaterial));
    let backdropDirty = true;
    let lastBackdropTime = -1;
    let lastBackdropMotion = -1;
    let lastBackdropEntry = -1;
    const lastBackdropPointer = new Vector2(-10000, -10000);
    const renderFrame = () => {
      if (backdropDirty || lastBackdropEntry !== uniforms.entryProgress.value || lastBackdropTime !== uniforms.wavesTime.value || lastBackdropMotion !== uniforms.panelMotion.value || !lastBackdropPointer.equals(uniforms.cardPointer.value)) {
        renderer.setRenderTarget(backdropTarget);
        renderer.render(backdropScene, camera);
        renderer.setRenderTarget(null);
        backdropDirty = false;
        lastBackdropTime = uniforms.wavesTime.value;
        lastBackdropMotion = uniforms.panelMotion.value;
        lastBackdropEntry = uniforms.entryProgress.value;
        lastBackdropPointer.copy(uniforms.cardPointer.value);
      }
      if (panelScene && panelTarget && buildStart !== undefined) {
        renderer.setRenderTarget(panelTarget);
        renderer.render(panelScene, camera);
        renderer.setRenderTarget(null);
      }
      renderer.render(scene, camera);
    };
    let stripeTravel = 20;
    let width = 0, height = 0;
    let start: number | undefined;
    let previousElapsed = 0;
    let buildStart: number | undefined;
    let splitStart: number | undefined;
    let enterRequested = false;
    let enterHovered = false;
    let hover = { value: 0, velocity: 0 };
    let stage: ExperienceStage = "loading";
    let prepared = false;
    let pointerInside = false;
    let previousFrame: number | undefined;
    const changeStage = (next: ExperienceStage) => {
      stage = next;
      uniforms.accordionReady.value = Number(next === "ready");
      if (next === "ready") {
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
      if (!activeRef.current) departing = false;
      panelMotion = !motionPreference.matches;
      uniforms.panelMotion.value = Number(panelMotion);
      if (!document.hidden && activeRef.current) renderer.setAnimationLoop(animate);
    };
    wakeRef.current = wake;
    const requestEnter = () => {
      if (stage === "waiting" && !enterRequested) enterRequested = true;
    };
    const hoverEnter = () => { enterHovered = true; };
    const leaveEnter = () => { enterHovered = enterButton.matches(":focus-visible"); };
    const blurEnter = () => { enterHovered = enterButton.matches(":hover"); };
    enterButton.addEventListener("click", requestEnter);
    enterButton.addEventListener("pointerenter", hoverEnter);
    enterButton.addEventListener("pointerleave", leaveEnter);
    enterButton.addEventListener("focus", hoverEnter);
    enterButton.addEventListener("blur", blurEnter);
    const panelListeners = panelButtons.map((button, index) => {
      const select = () => { if (stage === "ready" && !departing) { activePanel = index; wake(); } };
      const over = (event: PointerEvent) => { if (event.pointerType === "mouse") select(); };
      const blur = (event: FocusEvent) => {
        if (!departing && !accordion.contains(event.relatedTarget as Node | null)) { activePanel = null; wake(); }
      };
      const open = () => {
        if (stage !== "ready" || departing) return;
        departing = true; pressStart = performance.now(); pressedPanel = index;
        wake(); navigateRef.current(index);
      };
      const key = (event: KeyboardEvent) => {
        const forward = event.key === "ArrowRight" || event.key === "ArrowDown";
        const backward = event.key === "ArrowLeft" || event.key === "ArrowUp";
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open();
        } else if (forward || backward) {
          event.preventDefault();
          panelButtons[(index + (forward ? 1 : PANEL_COUNT - 1)) % PANEL_COUNT].focus();
        } else if (event.key === "Escape") {
          button.blur();
          activePanel = null;
          wake();
        }
      };
      button.addEventListener("pointerenter", over);
      button.addEventListener("focus", select);
      const press = (event: PointerEvent) => { if (event.button === 0 && event.isPrimary) open(); };
      button.addEventListener("pointerdown", press);
      button.addEventListener("click", open);
      button.addEventListener("blur", blur);
      button.addEventListener("keydown", key);
      return () => {
        button.removeEventListener("pointerenter", over);
        button.removeEventListener("focus", select);
        button.removeEventListener("pointerdown", press);
        button.removeEventListener("click", open);
        button.removeEventListener("blur", blur);
        button.removeEventListener("keydown", key);
      };
    });
    const leaveAccordion = () => {
      if (!departing && !accordion.matches(":focus-within")) { activePanel = null; wake(); }
    };
    accordion.addEventListener("pointerleave", leaveAccordion);
    host.dataset.stage = "loading";
    const resize = new ResizeObserver(() => {
      const nextWidth = host.clientWidth, nextHeight = host.clientHeight;
      if (!nextWidth || !nextHeight || (nextWidth === width && nextHeight === height)) return;
      width = nextWidth; height = nextHeight;
      const quality = renderResolution(width, height, window.devicePixelRatio);
      maskRatio = quality.maskRatio;
      renderer.setPixelRatio(quality.pixelRatio);
      const aspect = width / height;
      const viewHeight = Math.max(7.3, 5.8 / aspect);
      stripeTravel = viewHeight * (aspect + 1) / 2 + 7;
      uniforms.viewSize.value.set(viewHeight * aspect, viewHeight);
      uniforms.resolution.value.set(width, height);
      panelMaterial?.uniforms.resolution.value.set(width, height);
      renderer.setSize(width, height);
      panelTarget?.setSize(Math.round(width * quality.pixelRatio), Math.round(height * quality.pixelRatio));
      backdropTarget.setSize(Math.max(1, Math.ceil(width / 2)), Math.max(1, Math.ceil(height / 2)));
      backdropDirty = true;
      layoutDirty = true;
      flightTargets = sectionLayout(width, height);
      host.dataset.layout = width < 640 ? "vertical" : "horizontal";
      uniforms.ballRadius.value = ballLayout(width).radius;
      const panelRadius = width >= 960 ? Math.min(28, Math.max(22, width * 0.017)) : 22;
      uniforms.panelRadius.value = panelRadius;
      accordion.style.setProperty("--panel-radius", `${panelRadius}px`);
      // The finished accordion never samples the intro masks again.
      if (stage !== "ready" && !skipIntro) {
        drawWordmark();
        uniforms.entryRect.value.copy(entryBounds);
        enterButton.style.left = `${entryBounds.x}px`;
        enterButton.style.top = `${height - entryBounds.y}px`;
        enterButton.style.width = `${entryBounds.z * 2 * 1.2}px`;
        enterButton.style.height = `${entryBounds.w * 2 * 1.12}px`;
        prepared = false;
      } else if (skipIntro) {
        glyphsReady = true;
      }
      wake();
    });
    let disposed = false;
    void document.fonts.load('600 100px Arial', "ENTER").then(() => {
      if (!disposed) resize.observe(host);
    });
    const move = (event: PointerEvent) => {
      pointerTarget.set(event.clientX, height - event.clientY);
      wake();
      const rect = host.getBoundingClientRect();
      panelMaterial?.uniforms.pointer.value.set((event.clientX - rect.left) / rect.width, 1 - (event.clientY - rect.top) / rect.height);
      pointerInside = true;
    };
    const leave = () => { pointerInside = false; pointerTarget.set(-10000, -10000); };
    {
      host.addEventListener("pointerenter", move);
      host.addEventListener("pointermove", move);
      host.addEventListener("pointerleave", leave);
    }
    let enterTransform = "";
    const animate = (now: number) => {
      if (!activeRef.current) { renderer.setAnimationLoop(null); return; }
      if (!glyphsReady) return;
      if (skipIntro && stage === "loading") {
        start = now - 10000; buildStart = now - 10000; splitStart = now - 10000;
        sectionProgress.fill(1);
        flightTargets.forEach((rect, i) => panelRects[i].set(rect.x, rect.y, rect.width / 2, rect.height / 2));
        uniforms.panelMode.value = uniforms.morph.value = uniforms.entryProgress.value = uniforms.entryVapor.value = 1;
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
      if (start === undefined) start = now;
      const elapsed = (now - start) / 1000;
      if (stage === "loading" && shouldFinishLoading(previousElapsed, elapsed, readyRef.current)) {
        buildStart = now;
        changeStage(FLUTED_BACKGROUND_ENABLED ? "assembling" : "entering");
      }
      if (buildStart !== undefined) {
        const buildTime = (now - buildStart) / 1000;
        if (stage === "assembling" && buildTime >= ASSEMBLY_SECONDS) changeStage("entering");
        uniforms.entryProgress.value = entryRevealProgress(buildTime, FLUTED_BACKGROUND_ENABLED);
        if (stage === "entering" && uniforms.entryProgress.value >= 1) changeStage("waiting");
        if (enterRequested && splitStart === undefined) {
          splitStart = now;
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
        const sinceFlight = sinceActivation ?? 0;
        if (panelMaterial) {
          panelMaterial.uniforms.buildTime.value = buildTime;
          panelMaterial.uniforms.assemblyLight.value = transitionLight(buildTime);
        }
        uniforms.panelMode.value = 1;
        uniforms.morph.value = Math.min(1, sinceFlight / MORPH_SECONDS);
        const easing = panelMotion ? 1 - Math.exp(-Math.min(dt, 0.1) * 7) : 1;
        for (let i = 0; i < PANEL_COUNT; i++) {
          if (stage === "melting") sectionProgress[i] = sectionReveal(sinceFlight, i);
          const pulseTime = (now - pressStart) / 450;
          pressPulse[i] = panelMotion && i === pressedPanel && pulseTime >= 0 && pulseTime < 1 ? Math.sin(pulseTime * Math.PI) * (1 - pulseTime) : 0;
          const target = departing ? panelHover[i] : Number(stage === "ready" && activePanel === i);
          const value = Math.abs(target - panelHover[i]) < 0.0001 ? target
            : panelHover[i] + (target - panelHover[i]) * easing;
          if (value !== panelHover[i]) {
            panelHover[i] = value;
            layoutDirty = true;
          }
          panelWeights[i] = 1 + panelHover[i] * 1.6;
        }
        if (layoutDirty) {
          const sections = sectionLayout(width, height, panelWeights);
          for (let i = 0; i < PANEL_COUNT; i++) {
            const rect = sections[i];
            panelRects[i].set(rect.x, rect.y, rect.width / 2, rect.height / 2);
            const button = panelButtons[i];
            button.style.left = `${rect.x - rect.width / 2}px`;
            button.style.top = `${height - rect.y - rect.height / 2}px`;
            button.style.width = `${rect.width}px`;
            button.style.height = `${rect.height}px`;
            button.setAttribute("aria-expanded", String(activePanel === i));
            const open = panelHover[i];
            const padding = width >= 960 ? Math.min(36, Math.max(18, width * 0.0215)) : 18;
            button.style.setProperty("--panel-open", String(open));
            button.style.setProperty("--panel-padding", `${padding}px`);
          }
          layoutDirty = false;
        }
        if (stage === "melting") for (let i = 0; i < 6; i++) {
          const progress = letterFlightProgress(sinceFlight, i);
          const arrival = letterFlightArrival(i);
          const sinceArrival = sinceFlight - arrival - SECTION_UNFOLD_SECONDS;
          ballSquash[i] = ballBounce(sinceArrival);
          const shape = letterShape(progress, sinceArrival);
          const bounds = glyphBounds[i];
          const x = bounds.x;
          const y = bounds.y;
          const target = flightTargets[LETTER_PANELS[i]];
          const dx = target.x - x, dy = target.y - y;
          const travel = ballTravel(progress);
          const px = x + dx * travel, py = y + dy * travel;
          const travelDelta = ballTravel(Math.min(1, progress + 0.001)) - ballTravel(Math.max(0, progress - 0.001));
          const speed = Math.hypot(dx, dy) * travelDelta
            / (0.002 * SECTION_FLIGHT_SECONDS * Math.max(width, height));
          letterShapes[i].set(shape.gather, shape.open, shape.size, Math.min(0.24, speed * 0.16));
          letterMotion[i].set(progress, px, py, Math.atan2(dy, dx));
          flowSources[i + 1].x = px / width;
          flowSources[i + 1].y = py / height;
          flowSources[i + 1].active = splitStart !== undefined && progress > 0 && progress < 1;
        }
        if (stage === "melting" && sinceFlight >= TRANSITION_SECONDS) changeStage("ready");
      } else {
        const phase = (elapsed % LOADING_CYCLE_SECONDS) / LOADING_MOTION_SECONDS;
        for (let i = 0; i < STRIPE_COUNT; i++) {
          uniforms.stripePositions.value[i] = stripePosition(phase, i, stripeTravel, false);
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
          : Math.max(0, (now - splitStart) / 1000 - TRANSITION_SECONDS);
      }
      if (panelMotion) uniforms.wavesTime.value += Math.min(dt, 0.1);
      uniforms.cardPointer.value.lerp(pointerTarget, panelMotion ? 1 - Math.exp(-Math.min(dt, 0.1) * 8) : 1);
      uniforms.titleVisibility.value = splitStart === undefined ? 0
        : (panelMotion ? Math.max(0, Math.min(1, ((now - splitStart) / 1000 - TRANSITION_SECONDS) / 0.65)) : Number(stage === "ready"));
      uniforms.surfaceTime.value = elapsed;
      renderFrame();
      previousElapsed = elapsed;
      if (stage === "ready" && !panelMotion && uniforms.morph.value === 1) renderer.setAnimationLoop(null);
    };
    let hiddenAt: number | undefined;
    const visibilityChange = () => {
      if (document.hidden) {
        hiddenAt = performance.now();
        renderer.setAnimationLoop(null);
      } else {
        const pause = hiddenAt === undefined ? 0 : performance.now() - hiddenAt;
        if (start !== undefined) start += pause;
        if (buildStart !== undefined) buildStart += pause;
        if (splitStart !== undefined) splitStart += pause;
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
      panelListeners.forEach((remove) => remove());
      accordion.removeEventListener("pointerleave", leaveAccordion);
      enterButton.removeEventListener("click", requestEnter);
      enterButton.removeEventListener("pointerenter", hoverEnter);
      enterButton.removeEventListener("pointerleave", leaveEnter);
      enterButton.removeEventListener("focus", hoverEnter);
      enterButton.removeEventListener("blur", blurEnter);
      host.removeEventListener("pointerenter", move);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      renderer.setAnimationLoop(null);
      geometry.dispose();
      material.dispose();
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
    <main ref={accordionRef} className="accordion-controls" aria-label="Основной контент" aria-hidden="true">
      {PANEL_TITLES.map((title, index) => (
        <button key={index} className="accordion-panel" style={{ "--card-color": SITE_SECTIONS[index].color } as React.CSSProperties} type="button" disabled aria-hidden="true"
          aria-label={title} aria-expanded="false">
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
