import { ShaderMaterial, type Vector2 } from "three";
import { INTRO_WAVE_SPEED, INTRO_PAUSE_SECONDS, INTRO_WAVE_TAIL, INTRO_WAVE_COUNT, INTRO_WAVE_START, PORTAL_RIM_TAIL, PORTAL_WAVE_SPEED, WAVE_REVEAL_FEATHER } from "./loading-timeline";
import { crestThreadsShader } from "./wave-panel";
import { menuGrainShader } from "./menu-grain";

export const WATER_OVERSCAN = 1.4;

export const radialWaveShader = `
  float waveNoise(vec2 p, float time) {
    return menuNoise(p * 2.4 + time * 0.12) * 0.075;
  }
  float radialWaveRadius(vec2 uv, vec2 size, float time, vec2 origin) {
    vec2 p = (uv - origin) * size / min(size.x, size.y);
    return max(0.0, length(p) + waveNoise(p, time));
  }
  float waveReveal(float distance, float onset) {
    return (1.0 - smoothstep(-${WAVE_REVEAL_FEATHER}, ${WAVE_REVEAL_FEATHER}, distance)) * onset;
  }
  vec3 waterPulse(float distance, float age, float radius, float time, float index) {
    float support = (1.0 - smoothstep(0.10, 0.16, abs(distance)))
      * smoothstep(0.0, 0.15, age) * smoothstep(0.015, 0.10, radius);
    float core = exp(-pow(distance / 0.024, 2.0));
    float halo = exp(-pow(distance / 0.09, 2.0));
    float breath = 1.0 + sin(time * 1.4 + index * 0.7) * 0.10;
    bool first = index == 0.0;
    float light = first ? (core * 2.4 + halo * 0.55) : (core * 3.0 + halo * 0.65);
    return vec3(first ? light * support * breath : 0.0, first ? 0.0 : light * support * breath,
      sin(distance * 30.0) * halo * support * (first ? 0.014 : 0.055));
  }

  vec2 waveTextUv(vec2 uv, vec2 size, vec2 origin, float distance, float age) {
    float wake = exp(-pow(distance / 0.12, 2.0)) * smoothstep(0.0, 0.15, age);
    vec2 radial = (uv - origin) * size;
    vec2 direction = radial / max(length(radial), 1.0);
    vec2 ripple = direction * sin(distance * 32.0)
      + vec2(-direction.y, direction.x) * sin(distance * 24.0) * 0.25;
    return uv + ripple * wake * min(size.x, size.y) * 0.02 / size;
  }
`;

// Shared by the background and typography so each reveal follows the same front.
export const introWaveShader = `
  ${radialWaveShader}
  float introWaveStart(float index) {
    float corner = length(resolution * 0.5) / min(resolution.x, resolution.y);
    float gap = (corner + ${INTRO_WAVE_TAIL.toFixed(8)}) / ${INTRO_WAVE_SPEED.toFixed(8)}
      + ${INTRO_PAUSE_SECONDS.toFixed(8)};
    return ${INTRO_WAVE_START.toFixed(8)} + index * gap;
  }
  float introWaveRadius(vec2 uv) {
    return radialWaveRadius(uv, resolution, wavesTime, vec2(0.5));
  }
  float introWaveReveal(vec2 uv, float index) {
    if (introTime < 0.0) return 1.0;
    float age = introTime - introWaveStart(index);
    float front = age * ${INTRO_WAVE_SPEED.toFixed(8)};
    return waveReveal(introWaveRadius(uv) - front, smoothstep(0.0, 0.12, age));
  }
`;

// The ENTER portal and chapter transitions share the same travelling rim and halo.
export const portalWaveOpticsShader = `
  float portalWaveOnset(float age) {
    return smoothstep(0.0, 0.085, age);
  }
  vec3 portalWaveProfile(float distance, float age, float radius) {
    float support = (1.0 - smoothstep(0.10, ${PORTAL_RIM_TAIL}, abs(distance))) * portalWaveOnset(age)
      * smoothstep(0.015, 0.10, radius);
    float core = exp(-distance * distance / (0.018 * 0.018));
    float halo = exp(-distance * distance / (0.09 * 0.09));
    float light = (core * 0.48 + halo * 0.17) * support * (1.0 + 0.72 * exp(-age * 4.5));
    return vec3(light, halo * support, support);
  }
  float portalWaveRefraction(float distance, float halo) {
    return sin(distance * 30.0) * halo * 0.024;
  }
`;

export const chapterWaveShader = `
  ${radialWaveShader}
  ${portalWaveOpticsShader}
  float chapterWaveAge(float progress, vec2 size) {
    return progress * (length(size) / min(size.x, size.y) + ${INTRO_WAVE_TAIL})
      / ${PORTAL_WAVE_SPEED};
  }
  float chapterWaveDistance(vec2 uv, vec2 size, float age) {
    return radialWaveRadius(uv, size, age, vec2(0.0)) - age * ${PORTAL_WAVE_SPEED};
  }
  float chapterWaveReveal(float distance, float age) {
    return waveReveal(distance, portalWaveOnset(age));
  }
`;

// Smooth silver field shared by intro, ENTER and menu.
export function createWaveBackgroundMaterial(uniforms: {
  resolution: { value: Vector2 };
  viewSize: { value: Vector2 };
  wavesTime: { value: number };
  introTime: { value: number };
  cardPointer: { value: Vector2 };
  panelMotion: { value: number };
}) {
  return new ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform vec2 resolution, cardPointer, viewSize;
      uniform float wavesTime, panelMotion, introTime;
      ${menuGrainShader}
      ${introWaveShader}
      ${crestThreadsShader}
      void main() {
        if (introTime >= 0.0 && introTime <= ${INTRO_WAVE_START}) {
          gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
          return;
        }
        vec2 sceneUv = 0.5 + (vUv - 0.5) * ${WATER_OVERSCAN};
        vec2 delta = (sceneUv - cardPointer / resolution)
          * resolution / max(resolution.x, resolution.y);
        float proximity = exp(-dot(delta, delta) * 14.0) * panelMotion;
        vec2 uv = sceneUv + delta * proximity * 0.035;
        // First wave emits light; later waves stretch and light only the native water.
        float crests = 0.0;
        float illumination = 1.0;
        if (introTime >= 0.0) {
          vec2 p = (uv - 0.5) * resolution / min(resolution.x, resolution.y);
          float radius = length(p);
          float waveRadius = introWaveRadius(uv);
          float refraction = 0.0;
          for (int i = 0; i < ${INTRO_WAVE_COUNT}; i++) {
            float age = introTime - introWaveStart(float(i));
            float distance = waveRadius - age * ${INTRO_WAVE_SPEED.toFixed(8)};
            vec3 pulse = waterPulse(distance, age, radius, wavesTime, float(i));
            float threads = crestThreads(distance * 5.0, dot(p, vec2(7.0, 5.0)) + wavesTime * 0.23);
            pulse.xy *= 0.90 + threads * 0.32;
            crests += pulse.x;
            illumination += pulse.y;
            refraction += pulse.z;
          }
          uv += p / max(radius, 0.001) * refraction
            * min(resolution.x, resolution.y) / resolution;
        }
        // Smooth optical normals from the water itself, independent of pixel density.
        float height = silverMenu(uv).r;
        vec2 stepUv = 0.008 * min(resolution.x, resolution.y) / resolution;
        vec2 slope = vec2(silverMenu(uv + vec2(stepUv.x, 0.0)).r - height,
          silverMenu(uv + vec2(0.0, stepUv.y)).r - height) / 0.008;
        vec3 normal = normalize(vec3(-slope * 0.16, 1.0));
        vec2 refractedUv = uv + normal.xy * 0.012 * min(resolution.x, resolution.y) / resolution;
        vec3 water = silverMenu(refractedUv);
        vec3 light = normalize(vec3(-0.65 + sin(wavesTime * 0.17) * 0.25, 0.75, 1.0));
        vec3 halfVector = normalize(light + vec3(0.0, 0.0, 1.0));
        float reflection = max(dot(normal, halfVector), 0.0);
        float facets = smoothstep(0.015, 0.12, height) * smoothstep(0.04, 0.3, length(slope));
        // Average the sharp specular lobe over the fragment's reflection range.
        float halfFootprint = clamp(fwidth(reflection) * 0.5, 0.0005, 0.045);
        float low = max(0.0, reflection - halfFootprint);
        float high = min(1.0, reflection + halfFootprint);
        float specular = (pow(high, 49.0) - pow(low, 49.0)) / (49.0 * (high - low));
        float highlights = (pow(reflection, 8.0) * 0.18 + specular * 0.65
          + pow(1.0 - normal.z, 3.0) * 0.12) * facets;
        water += vec3(highlights);
        vec3 silver = water * illumination * introWaveReveal(sceneUv, 0.0) + vec3(crests);
        // Retain the intro palette and its diagonal gradient.
        float along = dot((sceneUv - 0.5) * viewSize, vec2(0.7071, -0.7071));
        vec3 introTint = mix(vec3(0.0, 0.92, 0.95), vec3(0.005, 0.055, 0.10),
          smoothstep(-5.0, 5.0, along));
        float silverReveal = introWaveReveal(sceneUv, 1.0);
        gl_FragColor = vec4(mix(silver * introTint, silver, silverReveal), 1.0);
      }`,
  });
}
