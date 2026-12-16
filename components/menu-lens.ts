const radialLensProfileShader = `
  // Match the identity slope at the join, then flatten and fold the source.
  float lensFold(float t) {
    return t + t * t * (0.25 - 0.7 * t);
  }

  float portalRimStrength(float distance, float support) {
    return (1.0 - smoothstep(0.0, 0.12, abs(distance + 0.032))) * support;
  }
`;

// Wide-lens sampling inspired by the Warp Carousel: a folded source strip,
// channel-dependent magnification and a widening footprint at the outer edges.
export const menuLensShader = `
  vec3 softSample(sampler2D sourceTexture, vec2 uv, vec2 footprint, float blur) {
    return textureLod(sourceTexture, uv, blur).rgb * 0.4
      + textureLod(sourceTexture, uv + footprint, blur).rgb * 0.2
      + textureLod(sourceTexture, uv - footprint, blur).rgb * 0.2
      + textureLod(sourceTexture, uv + vec2(footprint.x, -footprint.y), blur).rgb * 0.1
      + textureLod(sourceTexture, uv + vec2(-footprint.x, footprint.y), blur).rgb * 0.1;
  }

  vec3 sampleMenu(vec2 uv, vec2 footprint, float lod, float focusBlur) {
    if (focusBlur >= 1.0) return softSample(blurredMenuTexture, uv, footprint, 0.0);
    vec3 sharp = softSample(menuTexture, uv, footprint, lod);
    if (focusBlur <= 0.0) return sharp;
    return mix(sharp, softSample(blurredMenuTexture, uv, footprint, 0.0), focusBlur);
  }

  ${radialLensProfileShader}

  float lensDispersion(float t) {
    return smoothstep(0.2, 1.0, t);
  }

  vec3 lensColor(vec2 screenUv, float blur) {
    vec2 p = screenUv - 0.5;
    bool vertical = resolution.x < 640.0;
    if (vertical) p = p.yx;
    float start = vertical ? 0.30 : 0.25;
    float t = clamp((abs(p.x) - start) / (0.5 - start), 0.0, 1.0);
    if (t <= 0.0) {
      if (blur >= 1.0) return textureLod(blurredMenuTexture, screenUv, 0.0).rgb;
      vec3 sharp = textureLod(menuTexture, screenUv, 0.0).rgb;
      if (blur <= 0.0) return sharp;
      return mix(sharp, textureLod(blurredMenuTexture, screenUv, 0.0).rgb, blur);
    }
    float sourceX = start + lensFold(t) * (0.5 - start);
    float softness = pow(t, 1.5);
    float flare = 1.0 + 0.9 * softness;
    float split = lensDispersion(t);
    vec2 footprint = (vertical ? vec2(8.0, 22.0) : vec2(22.0, 8.0)) / resolution * softness;
    vec3 color;
    for (int ch = 0; ch < 3; ch++) {
      float channel = float(ch) - 1.0;
      float x = sourceX + channel * 0.009 * split;
      float scale = flare * (1.0 - channel * 0.055 * split);
      vec2 samplePoint = vec2(sign(p.x) * x, p.y / scale);
      vec2 uv = 0.5 + (vertical ? samplePoint.yx : samplePoint);
      color[ch] = sampleMenu(uv, footprint, 4.5 * softness, blur)[ch];
    }
    return color * (1.0 + split * 0.2);
  }

  vec3 radialLensSample(sampler2D sourceTexture, vec2 uv, vec2 outward, vec2 footprint, float t, float blur, float rimBlur, bool prism) {
    // Turn the carousel's folded strip along the radial normal of the wave.
    vec2 source = uv - outward * (t - lensFold(t)) * 0.20;
    float softness = pow(t, 1.5);
    if (!prism) return softSample(sourceTexture, source, footprint * softness, rimBlur * softness);
    float split = lensDispersion(t);
    vec3 color;
    for (int ch = 0; ch < 3; ch++) {
      float channel = float(ch) - 1.0;
      vec2 channelUv = source + outward * channel * 0.013 * split;
      color[ch] = (rimBlur > 0.0
        ? sampleMenu(channelUv, footprint * softness, rimBlur * softness, blur)
        : softSample(sourceTexture, channelUv, footprint * softness, 0.0))[ch];
    }
    return color * (1.0 + split * 0.2);
  }

  vec3 portalLensColor(vec2 uv, vec2 outward, float t, float blur, bool prism) {
    if (t <= 0.0) return lensColor(uv, blur);
    vec3 color = radialLensSample(menuTexture, uv, outward, outward * 0.024, t, blur, 4.5, prism);
    if (t >= 0.42) return color;
    return mix(lensColor(uv, blur), color, smoothstep(0.0, 0.42, t));
  }
`;
