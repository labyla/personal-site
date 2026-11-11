import { ShaderMaterial, type Vector2 } from "three";
import { menuGrainShader } from "./menu-grain";

// Smooth silver field shared by loading, ENTER and menu at half CSS resolution.
export function createWaveBackgroundMaterial(uniforms: {
  resolution: { value: Vector2 };
  viewSize: { value: Vector2 };
  entryProgress: { value: number };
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
      uniform vec2 resolution, cardPointer, viewSize;
      uniform float wavesTime, panelMotion, entryProgress;
      ${menuGrainShader}
      void main() {
        vec2 delta = (vUv - cardPointer / resolution)
          * resolution / max(resolution.x, resolution.y);
        float proximity = exp(-dot(delta, delta) * 14.0) * panelMotion;
        vec2 uv = vUv + delta * proximity * 0.035;
        vec3 silver = silverMenu(uv);
        // Match the loading stripes' swatches and diagonal gradient exactly.
        float along = dot((vUv - 0.5) * viewSize, vec2(0.7071, -0.7071));
        vec3 loadingTint = mix(vec3(0.0, 0.92, 0.95), vec3(0.005, 0.055, 0.10),
          smoothstep(-5.0, 5.0, along));
        float silverReveal = smoothstep(0.05, 1.0, entryProgress);
        gl_FragColor = vec4(mix(silver * loadingTint, silver, silverReveal), 1.0);
      }`,
  });
}
