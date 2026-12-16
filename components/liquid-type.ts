import { GLYPH_BEVEL } from "./loading-timeline";

export function roundCoverage(mask: ImageData) {
  for (let i = 0; i < mask.data.length; i += 4) {
    const t = Math.max(0, Math.min(1, (mask.data[i] / 255 - 0.45) / 0.1));
    mask.data[i] = Math.round(255 * t * t * (3 - 2 * t));
  }
}

// Both scenes supply their own background and glyph distance field.
export const liquidTypeShader = `
vec3 liquidType(vec2 vUv, vec3 color) {
  vec2 contourStep = 0.75 / resolution;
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
    float bevel = ${GLYPH_BEVEL};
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
    vec3 centreSample = background(q);
    vec3 glass = vec3(background(q + fringe).r, centreSample.g, background(q - fringe).b);
    // The foreground transmits most of the rear metal, with a fine
    // neutral silver rim and the same travelling surface reflections.
    glass = mix(glass, centreSample * 0.72 + vec3(0.028)
      + vec3(0.09) * medium.x, entrySurface);
    vec2 lightDirection = normalize(vec2(-0.55, 0.85));
    float rim = smoothstep(0.0, 1.6, -d) * (1.0 - smoothstep(1.6, 4.5, -d));
    float lit = max(dot(normal, lightDirection), 0.0);
    float far = max(dot(normal, -lightDirection), 0.0);
    float light = rim * (0.18 + 0.75 * lit) + rim * far * 0.22 + edge * 0.08;
    light *= 1.0 - entrySurface * 0.55;
    glass = clamp(glass * 1.08 + light, 0.0, 1.0);
    float aa = max(0.75, fwidth(distance) * 0.75);
    float coverage = entryProgress <= 0.0 ? texture2D(wordmark, vUv).r : 1.0 - smoothstep(-aa, aa, d);
    color = mix(color, glass, coverage);
  }
  float contourGlow = exp(-pow(d / 1.6, 2.0)) * 0.75
    + exp(-pow(d / 7.0, 2.0)) * 0.22;
  color += vec3(0.065, 0.068, 0.075) * contourGlow * entrySurface;
  return color;
}
`;
