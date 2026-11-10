import { ShaderMaterial, type Vector2 } from "three";

// Evaluate the soft background once at half CSS resolution, then reuse it for refraction.
export function createBeamsMaterial(uniforms: {
  resolution: { value: Vector2 };
  morph: { value: number };
  beamsTime: { value: number };
}) {
  return new ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform vec2 resolution;
      uniform float morph, beamsTime;
      const vec3 pageBlue = vec3(0.09020, 0.10980, 0.23922);
      const vec3 pagePurple = vec3(0.30588, 0.12941, 0.30588);

      float beamGradient(vec2 uv, float size, float position) {
        vec2 direction = vec2(0.984808, -0.173648);
        vec2 centre = vec2(0.5 + (1.0 - size) * (position - 0.5), 0.5);
        float extent = dot(abs(direction), resolution * vec2(size, 1.0));
        return dot((uv - centre) * resolution, direction) / extent + 0.5;
      }

      vec3 beamRainbow(float t) {
        float x = fract((t - 0.10) / 0.20) * 4.0;
        float palette = smoothstep(0.0, 0.2, morph);
        vec3 blue = mix(vec3(0.37647, 0.64706, 0.98039), pageBlue * 2.7, palette);
        vec3 pink = mix(vec3(0.90980, 0.47451, 0.97647), pagePurple * 2.1, palette);
        vec3 teal = mix(vec3(0.36863, 0.91765, 0.83137), pageBlue * 2.7, palette);
        if (x < 1.0) return mix(blue, pink, x);
        if (x < 2.0) return mix(pink, blue, x - 1.0);
        if (x < 3.0) return mix(blue, teal, x - 2.0);
        return mix(teal, blue, x - 3.0);
      }

      float beamWindow(float t) {
        float x = mod(t, 0.16);
        return clamp((x - 0.07) / 0.03, 0.0, 1.0) * (1.0 - clamp((x - 0.12) / 0.04, 0.0, 1.0));
      }

      vec3 beamLayers(vec2 uv) {
        float position = 0.5 + beamsTime * 0.05;
        vec3 base = beamRainbow(beamGradient(uv, 2.0, 0.5)) * beamWindow(beamGradient(uv, 3.0, 0.5));
        vec3 moving = beamRainbow(beamGradient(uv, 1.0, position)) * beamWindow(beamGradient(uv, 2.0, position));
        return abs(base - moving);
      }

      void main() {
        vec2 step = vec2(0.984808, -0.173648) * 10.0 / resolution;
        vec3 rays = beamLayers(vUv) * 0.227027
          + (beamLayers(vUv + step * 1.384615) + beamLayers(vUv - step * 1.384615)) * 0.316216
          + (beamLayers(vUv + step * 3.230769) + beamLayers(vUv - step * 3.230769)) * 0.070270;
        float grey = dot(rays, vec3(0.2126, 0.7152, 0.0722));
        rays = clamp(mix(vec3(grey), rays, 2.0), 0.0, 1.0);
        float mask = clamp((0.70 - length((vUv - vec2(1.0)) / 1.414214)) / 0.30, 0.0, 1.0);
        // Store full-range colour; apply dark intensity after sampling to avoid banding.
        gl_FragColor = vec4(rays * mask, 1.0);
      }`,
  });
}
