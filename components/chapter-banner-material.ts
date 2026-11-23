import { CanvasTexture, LinearFilter, ShaderMaterial, Vector2 } from "three";
import { SITE_SECTIONS } from "./site-sections";
import { menuRibbonShader } from "./wave-panel";

export function createChapterBannerMaterial(vertexShader: string) {
  const atlas = document.createElement("canvas");
  atlas.width = 2048;
  atlas.height = 256 * SITE_SECTIONS.length;
  const context = atlas.getContext("2d")!;
  context.font = "700 192px Arial";
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  context.fillStyle = "#fff";
  const widths = SITE_SECTIONS.map(({ title }, index) => {
    const metrics = context.measureText(title);
    const baseline = 128 + index * 256 + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) * 0.5;
    context.fillText(title, 1024 + (metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) * 0.5, baseline);
    return metrics.width;
  });
  const text = new CanvasTexture(atlas);
  text.minFilter = text.magFilter = LinearFilter;
  text.generateMipmaps = false;
  const material = new ShaderMaterial({
    uniforms: {
      text: { value: text }, size: { value: new Vector2() }, scale: { value: new Vector2() },
      pointer: { value: new Vector2(-10000, -10000) },
      time: { value: 0 }, section: { value: 0 }, titleScale: { value: 1 },
      titleReveal: { value: 1 }, bannerOpacity: { value: 1 },
    },
    vertexShader,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D text;
      uniform vec2 size, scale, pointer;
      uniform float time, titleScale, titleReveal, bannerOpacity;
      uniform int section;
      ${menuRibbonShader}
      void main() {
        vec2 p = (vUv - 0.5) * size;
        vec2 back, front;
        vec2 uv = p / scale;
        vec2 distanceToPointer = (p - pointer) / scale;
        float reaction = menuRibbonReaction(uv, distanceToPointer, time);
        menuRibbonLayers(uv, section, section, 0.0, time, reaction, back, front);
        vec2 glyph = p / titleScale / vec2(2048.0, 256.0) + 0.5;
        float ink = 0.0;
        if (all(greaterThan(glyph, vec2(0.0))) && all(lessThan(glyph, vec2(1.0)))) {
          ink = texture2D(text, vec2(glyph.x, (3.0 - float(section) + glyph.y) * 0.25)).a;
          ink *= titleReveal;
        }
        float waveOpacity = menuRibbonLight(back, front);
        float alpha = waveOpacity + ink * (1.0 - waveOpacity);
        vec3 tint = panelLightTint(section);
        vec3 color = tint * waveOpacity + vec3(0.93, 0.92, 0.96) * ink * (1.0 - waveOpacity);
        gl_FragColor = vec4(color / max(alpha, 0.0001), alpha * bannerOpacity);
      }`,
  });
  return { material, widths, text };
}
