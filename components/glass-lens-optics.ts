export const glassLensOpticsShader = `
  vec3 glassLensSpectrum(float t) {
    return exp(-pow(abs(vec3(t) - vec3(0.0, 0.5, 1.0)) / 0.38, vec3(2.0)));
  }

  vec2 glassLensBend(vec2 radial, float nd, float angle, float radius) {
    float wave = sin(angle * 2.0) * 0.55 + sin(angle) * 0.25;
    return vec2(-radial.y, radial.x) * wave * smoothstep(0.58, 1.0, nd) * radius * 0.32;
  }

  vec3 glassLensLight(float nd, float angle, float time, float shimmer, vec3 tint) {
    float r2 = nd * nd * 0.25;
    float glow = (exp(-r2 / 0.12) + exp(-r2 / 0.84) * 0.18) * 0.07;
    float dC = nd * 0.5;
    float ring = exp(-pow((dC - 0.49) / 0.014, 2.0)) * 1.6;
    ring *= mix(1.0, sin(angle * 12.0 + time * 3.5) * 0.12 + 0.88, shimmer);
    float aura = exp(-pow((dC - 0.49) / 0.084, 2.0)) * 0.25;
    float highlight = exp(-pow((dC - 0.488) / 0.003, 2.0)) * 1.4;
    return vec3(glow + highlight) + tint * (ring + aura);
  }
`;
