import { ShaderMaterial, type Vector2 } from "three";
import { introSurfaceShader } from "./intro-surface";

// Shared intro ribbons at half CSS resolution; the main shader applies .35 intensity.
export function createWaveBackgroundMaterial(uniforms: {
  resolution: { value: Vector2 };
  wavesTime: { value: number };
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
      uniform vec2 resolution, cardPointer;
      uniform float wavesTime, panelMotion;
      ${introSurfaceShader}
      void main() {
        vec2 uv = introPoint(vUv);
        vec2 pointer = introPoint(cardPointer / resolution);
        float proximity = exp(-dot(uv - pointer, uv - pointer) * 14.0) * panelMotion;
        float reaction = introReaction(uv);
        vec2 a = introRibbon(introSheet(uv + vec2(0.0, 0.25), 1.3, reaction));
        vec2 b = introRibbon(introSheet(uv + vec2(0.18, -0.28), 3.4, reaction));
        vec2 d = introRibbon(introDiagonalSheet(vUv, 1.0));
        vec2 e = introRibbon(introDiagonalSheet(vUv, -1.0));
        vec3 color = vec3(0.78) * (a.x * 0.20 + a.y * 0.55
          + b.x * 0.22 + b.y * 0.55
          + d.x * 0.20 + d.y * 0.50
          + e.x * 0.20 + e.y * 0.50);
        color *= 0.65 + proximity * 0.55;
        // Store full-range values to preserve precision in these very dim waves.
        gl_FragColor = vec4(color, 1.0);
      }`,
  });
}
