// Flute profile adapted from shaders 4.0.6 (MIT; docs/SHADERS_LICENSE.txt).
import { ShaderMaterial, type Texture, Vector2, Vector3 } from "three";
import { aboutLightShader } from "./about-light";
import { menuRibbonShader } from "./wave-panel";
import { menuGrainShader } from "./menu-grain";
import { chapterWaveShader } from "./wave-background";

export const fluteAssemblyShader = `
  const vec2 fluteNormal = vec2(0.857167, -0.515038);
  const vec2 fluteTangent = vec2(0.515038, 0.857167);

  vec2 fluteSpace(vec2 resolution) {
    return vec2(resolution.x / resolution.y, 1.0) * 8.0;
  }

  float flutePitch(vec2 size) {
    return dot(size, abs(fluteNormal)) / 12.0;
  }

  float fluteCentre(float cell, float pitch) {
    return (cell - 7.0) * pitch;
  }

  float fluteProgress(float buildTime, int i) {
    return clamp((buildTime - clamp(float(i), 0.0, 11.0) * 0.075) / 1.15, 0.0, 1.0);
  }

  vec2 fluteOffset(vec2 size, float progress) {
    float excursion = pow(1.0 - progress, 3.0) * length(size) * 1.5;
    return vec2(-excursion, excursion);
  }

  float fluteMask(float across, float pitch) {
    float aa = max(fwidth(across), 0.0001);
    return 1.0 - smoothstep(pitch * 0.5 - aa, pitch * 0.5 + aa, abs(across));
  }
`;

export function createPanelMaterial(flowTexture: Texture) {
    const uniforms = {
      interactive: { value: 0 },
      coverMode: { value: 0 },
      transitionTint: { value: new Vector3() },
      nextTransitionTint: { value: new Vector3() },
      categoryWaveProgress: { value: 0 },
      contentFlow: { value: new Vector3() },
      resolution: { value: new Vector2(1, 1) },
      buildTime: { value: -1 },
      pointer: { value: new Vector2(-10, -10) },
      flowField: { value: flowTexture },
      time: { value: 0 },
      driftTime: { value: 0 },
      assemblyLight: { value: 0 },
      surfaceOpacity: { value: 1 },
    };
    return new ShaderMaterial({
      uniforms: { ...uniforms, wavesTime: uniforms.time },
      vertexShader: `varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `
        varying vec2 vUv;
        uniform vec2 resolution, waveScale;
        uniform float waveTime;
        uniform float buildTime, assemblyLight, time, driftTime, coverMode, interactive;
        uniform float wavesTime, surfaceOpacity;
        uniform vec3 transitionTint, nextTransitionTint;
        uniform float categoryWaveProgress;
        uniform vec3 contentFlow;
        uniform sampler2D flowField;
        ${menuGrainShader}
        ${chapterWaveShader}
        ${fluteAssemblyShader}
        ${menuRibbonShader}
        ${aboutLightShader}
        float aboutFlow(vec2 uv, float dim) {
          float x;
          vec3 bands, power, d, response;
          aboutField(uv - .5, waveScale / resolution, resolution.x / resolution.y, waveTime,
            beams.x, beams.z, x, bands, power, d, response);
          vec3 ridge = bands + .55;
          vec3 glow = exp(-ridge * ridge * 1.6);
          float waves = max(glow.x, max(glow.y, glow.z));
          return beams.y * mix(.18 * waves * (1. - dim), 1., 1. - beamShade(response.z));
        }
        float liquid(vec2 uv) {
          vec2 e = vec2(1.0 / 128.0);
          float density = texture2D(flowField, uv).r
            + texture2D(flowField, uv + vec2(e.x, 0.0)).r
            + texture2D(flowField, uv - vec2(e.x, 0.0)).r
            + texture2D(flowField, uv + vec2(0.0, e.y)).r
            + texture2D(flowField, uv - vec2(0.0, e.y)).r;
          return smoothstep(0.0, 0.035, density * 0.2 / 8.0);
        }
        void main() {
          vec3 categoryTint = transitionTint;
          if (categoryWaveProgress > 0.0) {
            float age = chapterWaveAge(categoryWaveProgress, resolution);
            float distance = chapterWaveDistance(vUv, resolution, age);
            categoryTint = mix(transitionTint, nextTransitionTint, chapterWaveReveal(distance, age));
          }
          vec2 size = fluteSpace(resolution);
          vec2 point = (vUv - 0.5) * size;
          vec2 normal = fluteNormal;
          vec2 tangent = fluteTangent;
          float pitch = flutePitch(size);
          vec3 color = vec3(0.00243);
          float coverage = 0.0;
          for (int i = -2; i < 14; i++) {
            float progress = fluteProgress(buildTime, i);
            vec2 local = point - fluteOffset(size, progress);
            // Prisma FlutedGlass speed 0.15: one flute every 6.67s.
            float drift = 0.15 * (driftTime - 0.6 * (1.0 - exp(-driftTime / 0.6)));
            // Keep guard cells ordered during transition; long drift must not wrap their stagger indices.
            float cell = coverMode > 0.5 ? float(i) + 1.5 + fract(drift) : mod(float(i) + 1.5 + drift, 14.0);
            float centre = fluteCentre(cell, pitch);
            float across = dot(local, fluteNormal) - centre;
            float mask = fluteMask(across, pitch);
            coverage = min(1.0, coverage + mask);
            if (mask <= 0.0) continue;
            float profile = clamp(across / (pitch * 0.5), -1.0, 1.0);
            float rim = exp(-pow((abs(profile) - 0.97) / 0.035, 2.0));
            float bevel = pow(abs(profile), 5.0);
            // Rounded Prisma profile: softness 1 => exponent 3; refraction 4.
            float slope = profile * abs(profile) * abs(profile);
            vec2 offset = -normal * slope * pitch * 0.5 * (4.0 - contentFlow.y * 2.2);
            vec2 refracted = local + offset;
            vec2 uv = refracted / size + 0.5;
            vec2 fringe = offset / size * 0.61 * 0.5;
            vec3 flow = vec3(assemblyLight);
            if (coverMode < 0.5 || interactive > 0.5) flow = max(flow, vec3(liquid(uv + fringe), liquid(uv), liquid(uv - fringe)));
            // Light the same refracted glass as the cursor, even when the pointer is idle.
            float dim = .78 * beams.y * smoothstep(.02, .65, beams.x);
            if (coverMode > .5 && beams.y > 0.) flow = max(flow, vec3(aboutFlow(uv, dim)));
            float fade = smoothstep(-5.0, 5.0, dot(refracted, tangent));
            vec3 cyan = mix(vec3(0.0, 0.92, 0.95), vec3(0.005, 0.055, 0.10), fade);
            if (coverMode > 0.5) {
              vec3 litTint = mix(categoryTint, vec3(0.85, 0.88, 1.0), assemblyLight * 0.36);
              cyan = litTint * mix(0.35, 1.0, fade);
            }
            float moving = 1.0 - smoothstep(0.75, 1.0, progress);
            float swirl = 0.5 + 0.5 * sin(dot(refracted, tangent) * 1.7 + time * 0.18
              + sin(dot(refracted, normal) * 1.7 - time * 0.12));
            vec3 glass = vec3(0.004 + swirl * 0.004 + 0.008 * bevel + rim * 0.025 * (1.0 - contentFlow.y * 0.62));
            if (coverMode > 0.5) {
              // The home-screen fluid field lies beneath the existing lenses:
              // sample refracted coordinates so every flute bends the same scene.
              vec3 tint = categoryTint / max(max(max(categoryTint.r, categoryTint.g), categoryTint.b), 0.001);
              vec3 water = silverMenu(uv + tangent * contentFlow.x * 0.035);
              glass += water * mix(vec3(1.0), tint, 0.22) * (0.48 + bevel * 0.22) * (1.0 - contentFlow.y * 0.46);
            }
            glass += vec3(0.03, 0.038, 0.045) * moving * (0.2 + bevel);
            // Dim the resting glass while keeping the cursor and passing beams bright.
            glass *= 1. - dim * (1. - flow);
            glass += cyan * flow * (0.4 + bevel * 0.45 + rim * 0.35);
            color = mix(color, glass, mask);
          }
          float readingLight = mix(0.66, 0.88, smoothstep(0.25, 0.90, vUv.x));
          if (resolution.x < 640.0) readingLight = 0.67;
          gl_FragColor = vec4(color * mix(1.0, readingLight, contentFlow.z), mix(1.0, coverage, coverMode) * surfaceOpacity);
        }`,
    });
}
