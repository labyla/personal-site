export const ribbonShader = `
  float ribbonBand(vec2 uv, float phase, float time, float reaction) {
    float curve = sin(uv.x * 3.7 + phase + time * 0.19) * 0.19
      + sin(uv.x * 6.2 - time * 0.13 + phase) * 0.065;
    float width = 0.07 + 0.13 * (0.5 + 0.5 * sin(uv.x * 4.1 + phase - time * 0.16));
    return (uv.y - curve - reaction) / width;
  }
  vec2 ribbon(float band) {
    float lineCoord = band * 16.0;
    float lineDistance = abs(fract(lineCoord + 0.5) - 0.5);
    float aa = max(fwidth(lineCoord), 0.025);
    float line = 1.0 - smoothstep(0.04, 0.04 + aa, lineDistance);
    float envelope = exp(-band * band * 1.7);
    float ridge = band + 0.55;
    float crest = exp(-ridge * ridge * 64.0);
    float halo = exp(-ridge * ridge * 9.0);
    return vec2(line * envelope, envelope * 0.12 + crest * 0.85 + halo * 0.14);
  }
`;

// Analytic ribbons shared by the carousel and chapter banners.
export const menuRibbonShader = `
  vec3 panelTint(int i) {
    if (i == 0) return vec3(0.58431, 0.47843, 0.58431);
    if (i == 1) return vec3(0.09020, 0.10980, 0.23922);
    if (i == 2) return vec3(0.30588, 0.12941, 0.30588);
    return vec3(0.68235, 0.69020, 0.73333);
  }
  ${ribbonShader}
  vec3 panelLightTint(int i) {
    vec3 tint = panelTint(i);
    return i == 3 ? mix(tint, panelTint(0), 0.4)
      : mix(tint, vec3(0.92, 0.87, 1.0), i == 1 ? 0.32 : 0.22);
  }
  float menuWavePhase(int from, int to, float blend, float rate) {
    float phase = float(from) * rate;
    float turn = mod(float(to) * rate - phase + 3.141593, 6.283185) - 3.141593;
    return phase + blend * turn;
  }
  float menuRibbonReaction(vec2 uv, vec2 pointerDelta, float time) {
    return exp(-dot(pointerDelta, pointerDelta) * 14.0) * sin(uv.x * 5.0 + time * 0.7) * 0.035;
  }
  vec3 menuRibbonBands(vec2 uv, int from, int to, float blend, float time, float reaction) {
    float phase = menuWavePhase(from, to, blend, 1.0);
    return vec3(ribbonBand(uv + vec2(0.0, 0.24), menuWavePhase(from, to, blend, 1.3), time, reaction),
      ribbonBand(uv + vec2(0.18, -0.29), 2.4 + phase, time, reaction),
      ribbonBand(vec2(-uv.x, uv.y) + vec2(0.0, -0.03), 4.7 + phase, time, reaction));
  }
  void menuRibbonLayers(vec2 uv, int from, int to, float blend, float time, float reaction,
      out vec2 back, out vec2 front) {
    vec3 bands = menuRibbonBands(uv, from, to, blend, time, reaction);
    back = ribbon(bands.x) + ribbon(bands.y);
    front = ribbon(bands.z);
  }
  float menuRibbonLight(vec2 back, vec2 front) {
    return clamp((dot(back, vec2(0.22, 0.55)) + dot(front, vec2(0.29, 0.65))) * 0.70, 0.0, 0.88);
  }
`;

export const wavePanelShader = `
  ${menuRibbonShader}
  // Ribbons are anchored in screen space. Both the glass and the open background
  // sample this field, using the central card's dimensions as the wave scale.
  vec2 menuWaves(vec2 p, int from, int to, float blend) {
    vec2 scale = panelRects[0].zw * 2.0;
    vec2 uv = (p - resolution * 0.5) / scale;
    vec2 delta = (p - cardPointer) / scale;
    float reaction = menuRibbonReaction(uv, delta, wavesTime) * panelMotion;
    vec2 back, front;
    menuRibbonLayers(uv, from, to, blend, wavesTime, reaction, back, front);
    return vec2(menuRibbonLight(back, front), front.y);
  }

  vec3 panelTitle(vec3 color, vec2 p, int i, vec3 tint, float front, float focus) {
    vec4 panel = panelRects[i];
    vec2 uv = (p - panel.xy) / (panel.zw * 2.0);
    float hover = panelHover[i];
    // Horizontal titles in the vertical carousel and rotated titles in the desktop row.
    bool stacked = resolution.x < 640.0;
    float fontSize = stacked
      ? min(72.0, min(panel.w * 0.65, panel.z * 1.6 / titleAspect[i]))
      : min(92.0, min(panel.z * 0.65, panel.w * 1.4 / titleAspect[i]));
    vec2 local = p - panel.xy;
    vec2 textPoint = stacked ? local : vec2(local.y, -local.x);
    textPoint.y += sin(textPoint.x * 0.018 + wavesTime * 0.28) * hover * panelMotion * 0.9;
    vec2 pixel = vec2(512.0, 64.0) + textPoint * 96.0 / fontSize;
    float ink = 0.0;
    if (pixel.x > 1.0 && pixel.x < 1023.0 && pixel.y > 1.0 && pixel.y < 127.0)
      ink = texture2D(panelTitles, vec2(pixel.x / 1024.0, (3.0 - float(i)) * 0.25 + pixel.y / 512.0)).r;
    // Keep the focus near the centre, including when two cards pass it in a swipe.
    float offset = stacked ? abs(panel.y - resolution.y * 0.5) / (panel.w * 2.0)
      : abs(panel.x - resolution.x * 0.5) / (panel.z * 2.0);
    float centre = 1.0 - smoothstep(0.05, 0.78, offset);
    ink *= mix(0.08, 1.0, centre * centre * focus);
    vec3 lettering = mix(vec3(0.93, 0.94, 0.96), tint, clamp(front * 0.7, 0.0, 0.28));
    lettering *= 0.78 + 0.22 * smoothstep(-0.45, 0.45, uv.y);
    color = mix(color, lettering, ink);
    return color * (1.0 - front * ink * 0.32);
  }
`;
