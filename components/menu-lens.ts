// Wide-lens sampling inspired by the Warp Carousel: a folded source strip,
// channel-dependent magnification and a widening footprint at the outer edges.
export const menuLensShader = `
  vec3 softSample(vec2 uv, vec2 footprint, float blur) {
    return textureLod(menuTexture, uv, blur).rgb * 0.4
      + textureLod(menuTexture, uv + footprint, blur).rgb * 0.2
      + textureLod(menuTexture, uv - footprint, blur).rgb * 0.2
      + textureLod(menuTexture, uv + vec2(footprint.x, -footprint.y), blur).rgb * 0.1
      + textureLod(menuTexture, uv + vec2(-footprint.x, footprint.y), blur).rgb * 0.1;
  }

  vec3 lensColor(vec2 screenUv) {
    vec2 p = screenUv - 0.5;
    bool vertical = resolution.x < 640.0;
    if (vertical) p = p.yx;
    float start = vertical ? 0.30 : 0.25;
    float t = clamp((abs(p.x) - start) / (0.5 - start), 0.0, 1.0);
    if (t <= 0.0) {
      return textureLod(menuTexture, screenUv, 0.0).rgb;
    }
    // The derivative approaches zero, then reverses: a narrow strip stretches
    // horizontally into the edge and folds back on itself.
    // Match the identity slope at the join so the blur has no vertical seam.
    float h = start + (t + t * t * (0.25 - 0.7 * t)) * (0.5 - start);
    float sourceX = h;
    float flare = 1.0 + 0.9 * pow(t, 1.5);
    float split = smoothstep(0.2, 1.0, t);
    vec2 footprint = (vertical ? vec2(8.0, 22.0) : vec2(22.0, 8.0)) / resolution * pow(t, 1.5);
    vec3 color;
    for (int ch = 0; ch < 3; ch++) {
      float channel = float(ch) - 1.0;
      float x = sourceX + channel * 0.009 * split;
      float scale = flare * (1.0 - channel * 0.055 * split);
      vec2 samplePoint = vec2(sign(p.x) * x, p.y / scale);
      vec2 uv = 0.5 + (vertical ? samplePoint.yx : samplePoint);
      color[ch] = softSample(uv, footprint, 4.5 * pow(t, 1.5))[ch];
    }
    return color * (1.0 + split * 0.2);
  }

`;
