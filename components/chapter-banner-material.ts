import { CanvasTexture, LinearFilter, ShaderMaterial, Vector2 } from "three";
import { encodeGlyphDistance } from "./glyph-distance";
import { SITE_SECTIONS } from "./site-sections";
import { menuRibbonShader } from "./wave-panel";
import { fluteAssemblyShader } from "./panel-material";

export const chapterRibbonFieldShader = `
  uniform vec2 waveScale, wavePointer;
  uniform float waveBlend, waveTime;
  uniform int waveFrom, waveTo;

  vec3 chapterRibbons(vec2 p) {
    vec2 uv = p / waveScale;
    float reaction = menuRibbonReaction(uv, (p - wavePointer) / waveScale, waveTime);
    return menuRibbonBands(uv, waveFrom, waveTo, waveBlend, waveTime, reaction);
  }

  vec3 chapterRibbonTint() {
    return mix(panelLightTint(waveFrom), panelLightTint(waveTo), waveBlend);
  }
`;

export const chapterTitleMaskShader = `
  uniform sampler2D text;
  uniform float titleScale;
  uniform int section;

  vec3 titleMask(vec2 p, int index, float scale) {
    vec2 glyph = p / scale / vec2(2048.0, 256.0) + 0.5;
    if (any(lessThanEqual(glyph, vec2(0.0))) || any(greaterThanEqual(glyph, vec2(1.0)))) return vec3(0.0, 1.0, 0.0);
    return texture2D(text, vec2(glyph.x, (3.0 - float(index) + glyph.y) * 0.25)).rgb;
  }

  float titleInk(vec2 p, int index, float scale) {
    return titleMask(p, index, scale).r;
  }
`;

let cachedTitleAtlas: { atlas: HTMLCanvasElement; widths: number[] } | undefined;

export const CHAPTER_TITLE_FONT = "700 192px Arial";
export const chapterTitleScale = (width: number, height: number, textWidth: number) =>
  Math.min(1.05, height * 0.205 / 192, width * 0.84 / textWidth);

export function chapterTitleAtlas() {
  if (cachedTitleAtlas) return cachedTitleAtlas;
  const atlas = document.createElement("canvas");
  atlas.width = 2048;
  atlas.height = 256 * SITE_SECTIONS.length;
  const context = atlas.getContext("2d", { willReadFrequently: true })!;
  context.font = CHAPTER_TITLE_FONT;
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  context.fillStyle = "#fff";
  const glyphs = SITE_SECTIONS.map(({ title }, index) => {
    const metrics = context.measureText(title);
    const height = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
    const baseline = 128 + index * 256 + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) * 0.5;
    context.fillText(title, 1024 + (metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) * 0.5, baseline);
    return { width: metrics.width, height, inkWidth: metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight };
  });
  const masks = glyphs.map(({ height, inkWidth }, index) => {
    const width = Math.min(2048, Math.ceil(inkWidth + 64));
    const rows = Math.min(256, Math.ceil(height + 64));
    const x = Math.floor((2048 - width) / 2);
    const y = index * 256 + Math.floor((256 - rows) / 2);
    const image = context.getImageData(x, y, width, rows);
    const { data } = image;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = data[i + 3];
      data[i + 3] = 255;
    }
    encodeGlyphDistance(data, width, rows, 1);
    return { image, x, y };
  });
  context.fillStyle = "#00ff00";
  context.fillRect(0, 0, atlas.width, atlas.height);
  for (const { image, x, y } of masks) context.putImageData(image, x, y);
  cachedTitleAtlas = { atlas, widths: glyphs.map(({ width }) => width) };
  return cachedTitleAtlas;
}

export function createChapterBannerMaterial(vertexShader: string) {
  const { atlas, widths } = chapterTitleAtlas();
  const text = new CanvasTexture(atlas);
  text.minFilter = LinearFilter;
  text.magFilter = LinearFilter;
  text.generateMipmaps = false;
  const ribbonUniforms = {
    waveScale: { value: new Vector2() },
    wavePointer: { value: new Vector2() },
    waveFrom: { value: 0 }, waveTo: { value: 0 },
    waveBlend: { value: 0 }, waveTime: { value: 0 },
  };
  const titleUniforms = {
    text: { value: text }, section: { value: 0 }, titleScale: { value: 1 },
  };
  const material = new ShaderMaterial({
    uniforms: {
      ...ribbonUniforms,
      ...titleUniforms,
      size: { value: new Vector2() },
      titleAssembling: { value: 0 },
      buildTime: { value: 0 }, surfaceOpacity: { value: 0 },
    },
    vertexShader,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    fragmentShader: `
      varying vec2 vUv;
      uniform vec2 size;
      uniform float titleAssembling, buildTime, surfaceOpacity;
      ${menuRibbonShader}
      ${chapterRibbonFieldShader}
      ${chapterTitleMaskShader}
      ${fluteAssemblyShader}

      float assemblingTitle() {
        vec2 glassSize = fluteSpace(size);
        vec2 point = (vUv - 0.5) * glassSize;
        float pitch = flutePitch(glassSize);
        float ink = 0.0;
        for (int i = -2; i < 14; i++) {
          float progress = fluteProgress(buildTime, i);
          vec2 local = point - fluteOffset(glassSize, progress);
          float centre = fluteCentre(float(i) + 1.5, pitch);
          float mask = fluteMask(dot(local, fluteNormal) - centre, pitch);
          if (mask > 0.0) ink += mask * titleInk(local / glassSize * size, section, titleScale);
        }
        return min(1.0, ink) * surfaceOpacity;
      }

      void main() {
        vec2 p = (vUv - 0.5) * size;
        vec3 bands = chapterRibbons(p);
        vec2 back = ribbon(bands.x) + ribbon(bands.y);
        vec2 front = ribbon(bands.z);
        float ink = titleAssembling > 0.5 ? assemblingTitle()
          : titleInk(p, section, titleScale);
        vec3 silver = vec3(0.93, 0.92, 0.96);
        float waveOpacity = menuRibbonLight(back, front);
        vec3 tint = chapterRibbonTint();
        float alpha = waveOpacity + ink * (1.0 - waveOpacity);
        vec3 color = tint * waveOpacity + silver * ink * (1.0 - waveOpacity);
        gl_FragColor = vec4(color / max(alpha, 0.0001), alpha);
      }`,
  });
  return { material, widths, text, ribbonUniforms, titleUniforms };
}
