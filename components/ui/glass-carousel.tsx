"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { glassLensOpticsShader } from "../glass-lens-optics";
import { chapterTitleScale } from "../chapter-banner-material";
import { studyEntryPose, studyNeighbourDrop, studyPortraitHeight } from "../project-study-entry";
import { paintStudy } from "./glass-carousel-utils/studies";
import { carouselTitleGlyphs } from "./glass-carousel-utils/title-glyphs";
import "./glass-carousel-utils/glass-carousel.css";

/**
 * Glass Carousel
 * A row of portrait panels seen through a liquid glass lens in the middle. The row is
 * drawn into a texture, then a second shader bends it: the rim swirls and splits into colour,
 * a soft white bloom sits in the centre and a thin blue ring shimmers round the edge.
 * Click the centred panel to bring it forward; the rest fall away.
 */

export type CarouselItem = { title: string; image?: string };

export const DEFAULT_ITEMS: CarouselItem[] = [
  { title: "Salt Line" },
  { title: "Monsoon" },
  { title: "Second Light" },
  { title: "Falaj" },
  { title: "Night Market" },
  { title: "Copper Leaf" },
  { title: "Blue Hour" },
  { title: "Last Ferry" },
];

const PANEL_ASPECT = 3 / 4;

// ---------- shaders ----------
const QUAD_VS = `attribute vec2 a; uniform vec4 uRect; uniform vec2 uView; varying vec2 vUv;
void main(){ vUv = vec2(a.x, 1.0 - a.y); vec2 px = uRect.xy + (a - 0.5) * uRect.zw; gl_Position = vec4(px / (uView * 0.5), 0.0, 1.0); }`;
const QUAD_FS = `precision highp float; uniform sampler2D uTex, uGlyphs; uniform vec4 uTile;
uniform float uAlpha, uMorph, uGlyphFeather; uniform vec4 uGlyphTile; varying vec2 vUv;
void main(){
  vec4 c = texture2D(uTex, uTile.xy + vUv * uTile.zw);
  if (uMorph < 1.0) {
    vec3 glyph = texture2D(uGlyphs, uGlyphTile.xy + vUv * uGlyphTile.zw).rgb;
    float sdf = dot(glyph.gb, vec2(255.0, 255.0 / 256.0)) - 128.0;
    float mask = 1.0 - smoothstep(-uGlyphFeather, uGlyphFeather, sdf - 128.0 * uMorph * uMorph);
    vec4 letter = vec4(mix(vec3(0.93, 0.92, 0.96), c.rgb, smoothstep(0.08, 0.95, uMorph)), mask);
    c = mix(letter, c, smoothstep(0.92, 1.0, uMorph));
  }
  gl_FragColor = vec4(c.rgb, c.a * uAlpha);
}`;
const LENS_VS = `attribute vec2 a; varying vec2 vUv; void main(){ vUv = a; gl_Position = vec4(a * 2.0 - 1.0, 0.0, 1.0); }`;
const LENS_FS = `precision highp float;
uniform sampler2D uScene; uniform vec2 uRes; uniform vec2 uRadius; uniform float uFx; uniform float uTime; uniform float uShimmer; uniform vec3 uRing;
varying vec2 vUv;
${glassLensOpticsShader}
void main(){
  vec2 px = vUv * uRes;
  vec2 c = uRes * 0.5;
  vec2 off = px - c;
  vec2 p = off / uRadius;
  float nd = length(p);
  vec4 base = texture2D(uScene, vUv);
  if (nd > 1.0 || uFx < 0.001) { gl_FragColor = base; return; }
  vec2 rd = normalize(off + 1e-4);
  float ang = atan(p.y, p.x);
  float R = (uRadius.x + uRadius.y) * 0.5;
  vec2 bent = px + glassLensBend(rd, nd, ang, R) * uFx;
  vec2 disp = off * 11.0 * 0.004 * smoothstep(0.55, 1.0, nd) * uFx;
  vec3 col = vec3(0.0), coverage = vec3(0.0), w = vec3(0.0);
  for (int i = 0; i < 16; i++) {
    float t = float(i) / 15.0;
    vec4 s = texture2D(uScene, (bent + disp * (t - 0.5)) / uRes);
    vec3 k = glassLensSpectrum(t);
    col += s.rgb * k; coverage += s.a * k; w += k;
  }
  col /= max(w, vec3(0.001));
  col *= mix(0.91, 1.0, smoothstep(0.0, 0.38, nd));
  vec3 light = glassLensLight(nd, ang, uTime, uShimmer, uRing) * uFx;
  coverage /= max(w, vec3(0.001));
  float imageAlpha = max(coverage.r, max(coverage.g, coverage.b));
  float lightAlpha = clamp(max(light.r, max(light.g, light.b)), 0.0, 1.0);
  float lensAlpha = mix(lightAlpha, 1.0, imageAlpha);
  vec4 lens = vec4(min(col + light, vec3(lensAlpha)), lensAlpha);
  gl_FragColor = mix(base, lens, 1.0 - smoothstep(0.93, 1.0, nd));
}`;

function program(gl: WebGLRenderingContext, vs: string, fs: string) {
  const mk = (t: number, s: string) => {
    const sh = gl.createShader(t)!;
    gl.shaderSource(sh, s);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
    return sh;
  };
  const p = gl.createProgram()!;
  gl.attachShader(p, mk(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link");
  return p;
}

// ---------- tiny tween engine ----------
type Ease = (t: number) => number;
const clampProgress = (progress: number) => Math.min(1, Math.max(0, progress));
const E = {
  out3: (t: number) => 1 - (1 - t) ** 3,
  out4: (t: number) => 1 - (1 - t) ** 4,
  inOut3: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
};
type Tween = {
  get: () => number;
  set: (v: number) => void;
  from?: number;
  to: number;
  start: number;
  dur: number;
  ease: Ease;
  done?: () => void;
};

function hexRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export type GlassCarouselProps = {
  items?: CarouselItem[];
  /** Target panel height in px; scaled down to 52% of a shorter container. */
  panelHeight?: number;
  gap?: number;
  theme?: "white" | "night";
  transparent?: boolean;
  /** Current rise-and-grow phase, sampled on the render frame. */
  readEntryProgress?: () => number;
  readStudyEntry?: () => number;
  entryTitle?: string;
  motion?: "full" | "reduced";
  className?: string;
  style?: CSSProperties;
  onActiveChange?: (index: number) => void;
  initialIndex?: number;
  verticalScrollThrough?: boolean;
};

export function GlassCarousel({
  items = DEFAULT_ITEMS,
  panelHeight = 450,
  gap = 12,
  theme = "white",
  transparent = false,
  readEntryProgress,
  readStudyEntry,
  entryTitle,
  motion = "full",
  className = "",
  style,
  onActiveChange,
  initialIndex,
  verticalScrollThrough = false,
}: GlassCarouselProps) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const engine = useRef<{
    next: () => void;
    prev: () => void;
    close: () => void;
  } | null>(null);
  const [startIndex] = useState(initialIndex ?? (entryTitle ? Math.floor(items.length / 2) : 0));
  const [active, setActive] = useState(startIndex);
  const [focused, setFocused] = useState(false);
  const [failed, setFailed] = useState(false);
  const [fallbackImgs, setFallbackImgs] = useState<string[]>([]);
  const labelId = useId();
  const cb = useRef(onActiveChange);
  cb.current = onActiveChange;
  const bg = theme === "night" ? "#0b0b0c" : "#ffffff";

  useEffect(() => {
    const el = host.current,
      cv = canvas.current;
    if (!el || !cv || !items.length) return;
    const gl = cv.getContext("webgl", {
      antialias: true,
      alpha: transparent,
      premultipliedAlpha: true,
    });
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (!gl) {
      setFailed(true);
      setFallbackImgs(
        items.map(
          (it, i) =>
            it.image ??
            paintStudy(i * 2 + 5, 360, 480).toDataURL("image/jpeg", 0.85),
        ),
      );
      return;
    }
    let qp: WebGLProgram, lp: WebGLProgram;
    try {
      qp = program(gl, QUAD_VS, QUAD_FS);
      lp = program(gl, LENS_VS, LENS_FS);
    } catch {
      setFailed(true);
      return;
    }
    const N = items.length;
    const [br, bgc, bb] = transparent ? [0, 0, 0] : hexRgb(bg);

    // Unit quad shared by both passes.
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]),
      gl.STATIC_DRAW,
    );
    const U = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
    const uq = {
      rect: U(qp, "uRect"),
      view: U(qp, "uView"),
      tex: U(qp, "uTex"),
      tile: U(qp, "uTile"),
      alpha: U(qp, "uAlpha"),
      glyphs: U(qp, "uGlyphs"),
      glyphTile: U(qp, "uGlyphTile"),
      glyphFeather: U(qp, "uGlyphFeather"),
      morph: U(qp, "uMorph"),
    };
    const ul = {
      scene: U(lp, "uScene"),
      res: U(lp, "uRes"),
      radius: U(lp, "uRadius"),
      fx: U(lp, "uFx"),
      time: U(lp, "uTime"),
      shimmer: U(lp, "uShimmer"),
      ring: U(lp, "uRing"),
    };

    // Atlas of panels (4 columns).
    const cols = Math.min(4, N),
      rows = Math.ceil(N / cols),
      TW = 420,
      TH = 560;
    const atlasCanvas = document.createElement("canvas");
    atlasCanvas.width = cols * TW;
    atlasCanvas.height = rows * TH;
    const actx = atlasCanvas.getContext("2d")!;
    const atlas = gl.createTexture();
    const pushAtlas = () => {
      gl.bindTexture(gl.TEXTURE_2D, atlas);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        atlasCanvas,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    items.forEach((it, i) => {
      const x = (i % cols) * TW,
        y = Math.floor(i / cols) * TH;
      if (it.image) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          const s = Math.max(TW / img.width, TH / img.height);
          actx.drawImage(
            img,
            x + (TW - img.width * s) / 2,
            y + (TH - img.height * s) / 2,
            img.width * s,
            img.height * s,
          );
          pushAtlas();
        };
        img.src = it.image;
      }
      actx.drawImage(paintStudy(i * 2 + 5, TW, TH), x, y);
    });
    pushAtlas();
    const title = entryTitle?.length === N ? carouselTitleGlyphs(entryTitle, gl.getParameter(gl.MAX_TEXTURE_SIZE)) : null;
    const glyphTexture = title ? gl.createTexture() : null;
    if (title) {
      gl.bindTexture(gl.TEXTURE_2D, glyphTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, title.canvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    const tileOf = (i: number) =>
      [
        (i % cols) / cols,
        Math.floor(i / cols) / rows,
        1 / cols,
        1 / rows,
      ] as const;

    // Offscreen target for pass one.
    const fb = gl.createFramebuffer();
    const fbTex = gl.createTexture();
    let W = 1,
      H = 1,
      dpr = 1,
      PANEL_H = panelHeight;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = Math.max(1, el.clientWidth);
      H = Math.max(1, el.clientHeight);
      PANEL_H = Math.max(120, Math.min(panelHeight, Math.round(H * 0.52)));
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      gl.bindTexture(gl.TEXTURE_2D, fbTex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        cv.width,
        cv.height,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        fbTex,
        0,
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    };
    resize();

    // ---------- state ----------
    const slot = () => PANEL_ASPECT * PANEL_H + gap;
    let scroll = 0,
      target = 0,
      velocity = 0,
      energy = 0,
      prev = 0,
      lastInput = 0,
      snapped = true,
      lastCenter = -1;
    let dragging = false,
      dragX = 0,
      dragDist = 0,
      dragVel = 0,
      dragT = 0,
      suppress = false,
      dragType = "mouse";
    let hover = false,
      pmx = -1,
      pmy = -1,
      inside = false;
    const focus = {
      on: false,
      fx: 1,
      scale: 1,
      index: -1,
    };
    const drop = new Float32Array(N * 7);
    let reveal = -1;
    let studyEntry = 0;
    let reduced = motion === "reduced" || preference.matches;
    let entering = !reduced && (readEntryProgress?.() ?? 1) < 1;
    const tweens: Tween[] = [];
    const tween = (
      get: () => number,
      set: (v: number) => void,
      to: number,
      dur: number,
      delay: number,
      ease: Ease,
      done?: () => void,
    ) =>
      tweens.push({
        get,
        set,
        to,
        start: performance.now() + delay * 1000,
        dur: dur * 1000,
        ease,
        done,
      });

    const firstLetter = -Math.floor(N / 2);
    const lastLetter = firstLetter + N - 1;
    const clampSlot = (k: number) => title ? Math.min(lastLetter, Math.max(firstLetter, k)) : k;
    const nearest = (v: number) => clampSlot(Math.round(v / slot()));
    const centreOf = (k: number) => clampSlot(k) * slot();
    scroll = target = prev = centreOf(title ? startIndex + firstLetter : startIndex);
    const srcOf = (k: number) => title ? k - firstLetter : ((k % N) + N) % N;
    // Per-panel animation state is keyed by absolute slot, so it survives scrolling.
    const M = N * 7;
    const slotOf = (k: number) => ((k % M) + M) % M;

    type Drawn = {
      k: number;
      src: number;
      x: number;
      y: number;
      w: number;
      h: number;
      slotIdx: number;
      glyph: number;
      alpha: number;
    };
    let drawn: Drawn[] = [];
    const layout = () => {
      drawn = [];
      const s = slot();
      const shrink = 1 - 0.25 * energy;
      const study = studyEntry > 0 ? studyEntryPose(studyEntry) : null;
      let studyCard: Drawn | undefined;
      const first = Math.floor((scroll - W / 2) / s) - 1,
        last = Math.ceil((scroll + W / 2) / s) + 1;
      const kc = nearest(scroll);
      const maxDistance = Math.max(kc - first, last - kc, 1);
      const titleScale = title ? chapterTitleScale(W, H, title.width) : 1;
      const start = title ? firstLetter : first;
      const end = title ? lastLetter : last;
      const glyphAt = (k: number) => title?.glyphs[k - firstLetter];
      const panelAt = (k: number) => {
        const glyph = glyphAt(k);
        const delay = 0.04 * (1 - Math.min(1, Math.abs(k - kc) / maxDistance));
        const approach = clampProgress((reveal - 0.1 - delay) / 0.86);
        const growth = E.inOut3(approach);
        const initialWidth = glyph ? glyph.w * titleScale : 80 * PANEL_ASPECT;
        const initialHeight = glyph ? glyph.h * titleScale : 80;
        return {
          growth,
          w: initialWidth + (PANEL_H * PANEL_ASPECT - initialWidth) * growth,
          h: initialHeight + (PANEL_H - initialHeight) * growth,
        };
      };
      const anchor = glyphAt(kc);
      const anchorGrowth = panelAt(kc).growth;
      for (let k = start; k <= end; k++) {
        const slotIdx = slotOf(k);
        const src = srcOf(k);
        const isFocused = focus.on && k === focus.index;
        const scale = shrink * (isFocused ? focus.scale : 1);
        let h = PANEL_H * scale;
        let w = h * PANEL_ASPECT;
        let x = k * s - scroll;
        let y = isFocused ? 0 : -drop[slotIdx] * H * 1.4;
        const isStudy = study !== null && k === kc;
        let opacity = 1;
        if (isStudy) {
          x *= 1 - study.grow;
          h += (studyPortraitHeight(W, H) - h) * study.grow;
          w = h * PANEL_ASPECT;
          opacity = study.rowPortrait;
        } else if (study) {
          const drop = studyNeighbourDrop(studyEntry, Math.abs(k - kc));
          y = -drop * H * 1.4;
          opacity = 1 - drop;
        }
        const glyphIndex = k - firstLetter;
        const glyph = glyphAt(k);
        if (entering) {
          const panel = panelAt(k);
          const entryScale = 1 + (scale - 1) * panel.growth;
          let off = 0;
          const distance = k - kc;
          const direction = Math.sign(distance);
          // Pack neighbours from their current widths so letter gaps become card gaps.
          for (let j = 0; j < Math.abs(distance); j++) {
            const a = kc + direction * j;
            const b = a + direction;
            const from = panelAt(a);
            const to = panelAt(b);
            const fromGlyph = glyphAt(a);
            const toGlyph = glyphAt(b);
            const initialGap = fromGlyph && toGlyph
              ? (Math.abs(toGlyph.x - fromGlyph.x) - (fromGlyph.w + toGlyph.w) / 2) * titleScale
              : gap;
            const spacing = initialGap + (gap - initialGap) * (from.growth + to.growth) / 2;
            off += direction * ((from.w + to.w) / 2 + spacing);
          }
          x = off + (anchor?.x ?? 0) * titleScale * (1 - anchorGrowth) + (kc * s - scroll) * anchorGrowth;
          y = (glyph?.y ?? 0) * titleScale * (1 - panel.growth) + y * panel.growth;
          w = panel.w * entryScale;
          h = panel.h * entryScale;
        }
        if (opacity <= 0 || x + w / 2 < -W / 2 - 20 || x - w / 2 > W / 2 + 20) continue;
        const card = { k, src, x, y, w, h, slotIdx, glyph: glyph ? glyphIndex : -1, alpha: opacity };
        if (isStudy) studyCard = card;
        else drawn.push(card);
      }
      if (studyCard) drawn.push(studyCard);
    };

    const centred = () =>
      drawn.reduce<Drawn | null>(
        (b, d) => (!b || Math.abs(d.x) < Math.abs(b.x) ? d : b),
        null,
      );
    const hit = (mx: number, my: number) => {
      const x = mx - W / 2,
        y = H / 2 - my;
      return (
        drawn.find(
          (d) => Math.abs(x - d.x) <= d.w / 2 && Math.abs(y - d.y) <= d.h / 2,
        ) ?? null
      );
    };

    // ---------- render ----------
    const render = (now: number) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(br, bgc, bb, transparent ? 0 : 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(qp);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      const la = gl.getAttribLocation(qp, "a");
      gl.enableVertexAttribArray(la);
      gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlas);
      gl.uniform1i(uq.tex, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, glyphTexture ?? atlas);
      gl.uniform1i(uq.glyphs, 1);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(uq.view, W, H);
      const morph = E.inOut3(clampProgress((reveal - 0.24) / 0.54));
      for (const d of drawn) {
        gl.uniform4f(uq.rect, d.x, d.y, d.w, d.h);
        gl.uniform4f(uq.tile, ...tileOf(d.src));
        gl.uniform1f(uq.alpha, d.alpha);
        gl.uniform1f(uq.morph, d.glyph < 0 ? 1 : morph);
        if (title && d.glyph >= 0 && morph < 1) {
          gl.uniform1f(uq.glyphFeather, Math.max(0.35, 0.65 * Math.max(124 / d.w, 156 / d.h) / dpr));
          gl.uniform4f(uq.glyphTile, (d.glyph + title.insetX) / N, title.insetY,
            (1 - 2 * title.insetX) / N, 1 - 2 * title.insetY);
        }
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.useProgram(lp);
      const lla = gl.getAttribLocation(lp, "a");
      gl.enableVertexAttribArray(lla);
      gl.vertexAttribPointer(lla, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, fbTex);
      gl.uniform1i(ul.scene, 0);
      gl.uniform2f(ul.res, cv.width, cv.height);
      const lensH = PANEL_H * 0.5 * 0.985,
        lensW = Math.min(W * 0.46, PANEL_H * PANEL_ASPECT * 0.5 * 1.32);
      gl.uniform2f(ul.radius, lensW * dpr, lensH * dpr);
      const revealLens = E.inOut3(clampProgress((reveal - 0.43) / 0.36));
      const studyLens = studyEntry > 0 ? studyEntryPose(studyEntry).lens : 1;
      gl.uniform1f(ul.fx, focus.fx * revealLens * studyLens);
      gl.uniform1f(ul.time, now / 1000);
      gl.uniform1f(ul.shimmer, reduced || entering ? 0 : 1);
      gl.uniform3f(ul.ring, 0, 0.616, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    // ---------- loop ----------
    let raf = 0,
      visible = true,
      alive = true;
    const tick = (now: number) => {
      raf = 0;
      if (!alive || !visible || document.hidden) return;
      reduced = motion === "reduced" || preference.matches;
      const nextReveal = reduced ? 1 : readEntryProgress?.() ?? 1;
      if (nextReveal !== reveal) {
        reveal = nextReveal;
        entering = reveal < 1;
        el.style.setProperty("--gc-entry", String(reveal));
      }
      for (let i = tweens.length - 1; i >= 0; i--) {
        const t = tweens[i];
        if (now < t.start) continue;
        if (t.from === undefined) t.from = t.get();
        const k = Math.min(1, (now - t.start) / Math.max(1, t.dur));
        t.set(t.from + (t.to - t.from) * t.ease(k));
        if (k >= 1) {
          tweens.splice(i, 1);
          t.done?.();
        }
      }
      const nextStudyEntry = reduced ? 0 : readStudyEntry?.() ?? 0;
      if (nextStudyEntry !== studyEntry) {
        studyEntry = nextStudyEntry;
        el.style.setProperty("--gc-study-entry", String(studyEntry));
      }
      if (studyEntry > 0) {
        target = scroll;
        velocity = 0;
        snapped = false;
      } else if (!dragging) {
        target += velocity;
        velocity *= 0.865;
        if (Math.abs(velocity) < 0.05) velocity = 0;
        if (!snapped && !focus.on && performance.now() - lastInput > 120) {
          target = centreOf(nearest(scroll));
          snapped = true;
        }
      }
      if (title) target = Math.min(centreOf(lastLetter), Math.max(centreOf(firstLetter), target));
      const follow =
        dragging && dragType !== "mouse"
          ? 0.22
          : reduced
            ? 0.28
            : snapped
              ? 0.05
              : 0.09;
      scroll += (target - scroll) * follow;
      const speed = Math.abs(scroll - prev);
      prev = scroll;
      const n = Math.min(1, speed / 60);
      energy += (n - energy) * (n > energy ? 0.25 : 0.06);
      layout();
      const c = srcOf(nearest(scroll));
      if (c !== lastCenter) {
        lastCenter = c;
        setActive(c);
        cb.current?.(c);
      }
      if (!verticalScrollThrough && inside && dragType === "mouse" && !dragging) {
        const panel = hit(pmx, pmy);
        const h = !focus.on && !entering && studyEntry === 0 && !!panel;
        if (h !== hover) {
          hover = h;
          el.dataset.hover = h ? "" : "x";
          if (!h) delete el.dataset.hover;
        }
      }
      render(now);
      if (title) cv.toggleAttribute("data-gc-title-drawn", true);
      raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf && alive) raf = requestAnimationFrame(tick);
    };

    // ---------- focus ----------
    const ranked = (fromK: number) =>
      drawn
        .filter((d) => d.k !== fromK)
        .map((d) => ({ d, r: Math.abs(d.k - fromK) }))
        .sort((a, b) => a.r - b.r);
    const open = () => {
      const c = centred();
      if (!c || focus.on) return;
      focus.on = true;
      focus.index = c.k;
      target = centreOf(c.k);
      tween(
        () => focus.fx,
        (v) => (focus.fx = v),
        0,
        0.85,
        0,
        E.out3,
      );
      tween(
        () => focus.scale,
        (v) => (focus.scale = v),
        1.18,
        0.9,
        0,
        E.out3,
      );
      for (const { d, r } of ranked(c.k))
        tween(
          () => drop[d.slotIdx],
          (v) => (drop[d.slotIdx] = v),
          1,
          0.7,
          (r - 1) * 0.06,
          E.out4,
        );
      setFocused(true);
      wake();
    };
    const close = () => {
      if (!focus.on) return;
      const list = ranked(focus.index).reverse();
      tween(
        () => focus.fx,
        (v) => (focus.fx = v),
        1,
        0.68,
        0,
        E.inOut3,
      );
      tween(
        () => focus.scale,
        (v) => (focus.scale = v),
        1,
        0.76,
        0,
        E.out3,
        () => {
          focus.on = false;
        },
      );
      const maxR = list[0]?.r ?? 0;
      for (const { d, r } of list)
        tween(
          () => drop[d.slotIdx],
          (v) => (drop[d.slotIdx] = v),
          0,
          0.6,
          (maxR - r) * 0.042,
          E.out4,
        );
      setFocused(false);
      wake();
    };
    const step = (dir: number) => {
      if (focus.on || entering) return;
      velocity = 0;
      target = centreOf(nearest(scroll) + dir);
      snapped = true;
      lastInput = performance.now();
      wake();
    };
    engine.current = { next: () => step(1), prev: () => step(-1), close };

    // ---------- input ----------
    const local = (e: PointerEvent | MouseEvent) => {
      const r = el.getBoundingClientRect();
      const k = r.width / el.offsetWidth || 1;
      return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
    };
    const onWheel = (e: WheelEvent) => {
      if (focus.on || entering) return;
      if (verticalScrollThrough && !e.shiftKey && Math.abs(e.deltaY) >= Math.abs(e.deltaX)) return;
      e.preventDefault();
      if (verticalScrollThrough) e.stopPropagation();
      target += (verticalScrollThrough ? e.deltaX || e.deltaY : e.deltaY || e.deltaX) * 1.4;
      lastInput = performance.now();
      snapped = false;
      wake();
    };
    const onDown = (e: PointerEvent) => {
      suppress = false;
      if (focus.on || entering || (e.pointerType === "mouse" && e.button !== 0))
        return;
      dragging = true;
      dragType = e.pointerType || "mouse";
      cv.setPointerCapture(e.pointerId);
      dragX = local(e).x;
      dragDist = 0;
      dragVel = 0;
      dragT = performance.now();
      velocity = 0;
      snapped = false;
      el.dataset.dragging = "";
      wake();
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      pmx = p.x;
      pmy = p.y;
      inside = true;
      if (cursor.current && e.pointerType === "mouse")
        cursor.current.style.translate = `${p.x}px ${p.y}px`;
      if (dragging) {
        const sens = dragType === "mouse" ? 1.6 : 1;
        const dx = p.x - dragX;
        dragX = p.x;
        dragDist += Math.abs(dx);
        target -= dx * sens;
        dragVel = dragVel * 0.6 - dx * sens * 0.4;
        dragT = lastInput = performance.now();
      }
      wake();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      delete el.dataset.dragging;
      velocity = performance.now() - dragT > 90 ? 0 : dragVel;
      lastInput = performance.now();
      suppress = dragDist > (dragType === "mouse" ? 6 : 12);
      wake();
    };
    const onLeave = () => {
      inside = false;
      hover = false;
      delete el.dataset.hover;
    };
    const onClick = (e: MouseEvent) => {
      if (suppress) return void (suppress = false);
      if (focus.on || entering) return;
      const p = local(e);
      const h = hit(p.x, p.y);
      if (!h) return;
      const c = centred();
      if (c && h.k === c.k) return open();
      velocity = 0;
      target = centreOf(h.k);
      snapped = true;
      wake();
    };
    cv.addEventListener("wheel", onWheel, { passive: false });
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", onUp);
    cv.addEventListener("pointerleave", onLeave);
    if (!verticalScrollThrough) cv.addEventListener("click", onClick);
    const ro = new ResizeObserver(() => {
      resize();
      target = scroll = centreOf(nearest(scroll));
      wake();
    });
    ro.observe(el);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) wake();
    });
    io.observe(el);
    const onVis = () => !document.hidden && wake();
    document.addEventListener("visibilitychange", onVis);
    wake();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      cv.removeEventListener("wheel", onWheel);
      cv.removeEventListener("pointerdown", onDown);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerup", onUp);
      cv.removeEventListener("pointercancel", onUp);
      cv.removeEventListener("pointerleave", onLeave);
      cv.removeEventListener("click", onClick);
      cv.removeAttribute("data-gc-title-drawn");
      if (glyphTexture) gl.deleteTexture(glyphTexture);
      engine.current = null;
    };
  }, [items, panelHeight, gap, bg, transparent, readEntryProgress, readStudyEntry, entryTitle, motion, startIndex, verticalScrollThrough]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") engine.current?.next();
    else if (e.key === "ArrowLeft") engine.current?.prev();
    else if (e.key === "Escape") engine.current?.close();
    else return;
    e.preventDefault();
  };

  const current = items[active] ?? items[0];
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      ref={host}
      className={`gc gc--${theme} ${className}`}
      style={{ background: transparent ? "transparent" : bg, ...style }}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-labelledby={labelId}
      onKeyDown={onKeyDown}
      data-focused={focused ? "" : undefined}
    >
      <p id={labelId} className="gc__sr">
        {verticalScrollThrough ? "Project carousel. Use the arrow keys to move, or scroll down to view the projects."
          : "Project carousel. Use the left and right arrow keys to move, and Escape to close a focused project."}
      </p>
      <p className="gc__sr" aria-live="polite">
        {current?.title}, {pad(active + 1)} of {pad(items.length)}
        {focused ? ", focused" : ""}
      </p>
      {failed ? (
        <ul className="gc__fallback">
          {items.map((it, i) => (
            <li key={it.title}>
              {fallbackImgs[i] && <img src={fallbackImgs[i]} alt="" />}
              <span>{it.title}</span>
            </li>
          ))}
        </ul>
      ) : (
        <canvas ref={canvas} className="gc__canvas" aria-hidden="true" />
      )}
      <p className="gc__title" aria-hidden="true">
        {current?.title}
      </p>
      <p className="gc__count" aria-hidden="true">
        {pad(active + 1)}/{pad(items.length)}
      </p>
      {!verticalScrollThrough && <><div ref={cursor} className="gc__cursor" aria-hidden="true">
        View
      </div>
      <button
        type="button"
        className="gc__close"
        onClick={() => engine.current?.close()}
        tabIndex={focused ? 0 : -1}
      >
        Close
      </button></>}
    </div>
  );
}

export default GlassCarousel;
