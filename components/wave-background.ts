import { ShaderMaterial, type Vector2 } from "three";
import { INTRO_WAVE_SPEED, INTRO_PAUSE_SECONDS, INTRO_WAVE_TAIL, INTRO_WAVE_COUNT, INTRO_WAVE_START } from "./loading-timeline";
import { menuGrainShader } from "./menu-grain";

// Shared by the background and typography so each reveal follows the same front.
export const introWaveShader = `
  float introWaveStart(float index) {
    float corner = length(resolution * 0.5) / min(resolution.x, resolution.y);
    float gap = (corner + ${INTRO_WAVE_TAIL.toFixed(8)}) / ${INTRO_WAVE_SPEED.toFixed(8)}
      + ${INTRO_PAUSE_SECONDS.toFixed(8)};
    return ${INTRO_WAVE_START.toFixed(8)} + index * gap;
  }
  float introWaveRadius(vec2 uv) {
    vec2 p = (uv - 0.5) * resolution / min(resolution.x, resolution.y);
    float warp = menuNoise(p * 2.4 + wavesTime * 0.12) * 0.075;
    return max(0.0, length(p) + warp);
  }
  float introWaveReveal(vec2 uv, float index) {
    if (introTime < 0.0) return 1.0;
    float age = introTime - introWaveStart(index);
    float front = age * ${INTRO_WAVE_SPEED.toFixed(8)};
    return (1.0 - smoothstep(-0.035, 0.035, introWaveRadius(uv) - front))
      * smoothstep(0.0, 0.12, age);
  }
`;

// Smooth silver field shared by intro, ENTER and menu at half CSS resolution.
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
      void main() {
        vec2 delta = (vUv - cardPointer / resolution)
          * resolution / max(resolution.x, resolution.y);
        float proximity = exp(-dot(delta, delta) * 14.0) * panelMotion;
        vec2 uv = vUv + delta * proximity * 0.035;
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
            float support = (1.0 - smoothstep(0.10, 0.16, abs(distance)))
              * smoothstep(0.0, 0.15, age) * smoothstep(0.015, 0.10, radius);
            float core = exp(-pow(distance / 0.024, 2.0));
            float halo = exp(-pow(distance / 0.09, 2.0));
            float breath = 1.0 + sin(wavesTime * 1.4 + float(i) * 0.7) * 0.10;
            if (i == 0) crests += (core * 2.4 + halo * 0.55) * support * breath;
            else illumination += (core * 3.0 + halo * 0.65) * support * breath;
            refraction += sin(distance * 30.0) * halo * support * (i == 0 ? 0.014 : 0.055);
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
        float highlights = (pow(reflection, 8.0) * 0.18 + pow(reflection, 48.0) * 0.65
          + pow(1.0 - normal.z, 3.0) * 0.12) * facets;
        water += vec3(highlights);
        vec3 silver = water * illumination * introWaveReveal(vUv, 0.0) + vec3(crests);
        // Retain the intro palette and its diagonal gradient.
        float along = dot((vUv - 0.5) * viewSize, vec2(0.7071, -0.7071));
        vec3 introTint = mix(vec3(0.0, 0.92, 0.95), vec3(0.005, 0.055, 0.10),
          smoothstep(-5.0, 5.0, along));
        float silverReveal = introWaveReveal(vUv, 1.0);
        gl_FragColor = vec4(mix(silver * introTint, silver, silverReveal), 1.0);
      }`,
  });
}
