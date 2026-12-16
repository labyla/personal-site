// Adapted from the public PaperShader in niksoriginals.in's contact block.
// Retains its nested simplex/four-octave field; uses smooth silver stops without granular noise.
export const menuNoiseShader = `
vec3 menuPermute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float menuNoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
    -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = menuPermute(menuPermute(i.y + vec3(0.0, i1.y, 1.0))
    + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy),
      dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float menuFbm(vec2 uv) {
  float v = 0.0;
  float a = 0.5;
  vec2 shift = vec2(100.0);
  mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
  for (int i = 0; i < 4; ++i) {
    v += a * menuNoise(uv);
    uv = rot * uv * 2.0 + shift;
    a *= 0.5;
  }
  return v;
}


`;

export const menuGrainShader = `
  ${menuNoiseShader}
  vec3 silverField(vec2 uv, float t) {
    float n1 = menuNoise(uv * 2.0 + vec2(t * 0.2, t * 0.15));
    float n2 = menuNoise(uv * 3.5 - vec2(t * 0.15, t * 0.25) + n1 * 0.5);
    float field = menuFbm(uv * 2.5 + vec2(n1, n2) * 0.4);
    float pattern = smoothstep(0.08, 0.76, clamp(field * 0.8 + n2 * 0.3 + 0.04, 0.0, 1.0));
    vec3 silver = mix(vec3(0.0), vec3(0.42), smoothstep(-0.0167, 0.6833, pattern));
    silver = mix(silver, vec3(0.60), smoothstep(0.3167, 1.0167, pattern));
    silver = mix(silver, vec3(0.94), smoothstep(0.65, 1.35, pattern));
    return silver;
  }
  vec3 silverMenu(vec2 uv) {
    uv = (uv - 0.5) * resolution / max(resolution.x, resolution.y) * 1.35 + 0.5;
    return silverField(uv, wavesTime * 0.24);
  }
`;
