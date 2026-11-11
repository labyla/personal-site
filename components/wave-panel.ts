export const ribbonShader = `
  vec2 ribbon(vec2 uv, float phase, float time, float reaction) {
    float curve = sin(uv.x * 3.7 + phase + time * 0.19) * 0.19
      + sin(uv.x * 6.2 - time * 0.13 + phase) * 0.065;
    float width = 0.07 + 0.13 * (0.5 + 0.5 * sin(uv.x * 4.1 + phase - time * 0.16));
    float band = (uv.y - curve - reaction) / width;
    float lineCoord = band * 16.0;
    float lineDistance = abs(fract(lineCoord + 0.5) - 0.5);
    float aa = max(fwidth(lineCoord), 0.025);
    float line = 1.0 - smoothstep(0.04, 0.04 + aa, lineDistance);
    float envelope = exp(-band * band * 1.7);
    float crest = exp(-pow((band + 0.55) * 8.0, 2.0));
    float halo = exp(-pow((band + 0.55) * 3.0, 2.0));
    return vec2(line * envelope, envelope * 0.12 + crest * 0.85 + halo * 0.14);
  }
`;

// Analytic ribbons: dozens of lines per sheet without a per-line loop or blur pass.
export const wavePanelShader = `
  vec3 panelTint(int i) {
    if (i == 0) return vec3(0.58431, 0.47843, 0.58431);
    if (i == 1) return vec3(0.09020, 0.10980, 0.23922);
    if (i == 2) return vec3(0.30588, 0.12941, 0.30588);
    return vec3(0.68235, 0.69020, 0.73333);
  }
  ${ribbonShader}
  vec3 panelSurface(vec2 p, int i, float d, vec2 normal) {
    vec4 panel = panelRects[i];
    vec2 uv = (p - panel.xy) / (panel.zw * 2.0);
    float hover = clamp(panelHover[i], 0.0, 1.0);
    float time = wavesTime;
    vec2 pointer = (cardPointer - panel.xy) / (panel.zw * 2.0);
    float proximity = exp(-dot(uv - pointer, uv - pointer) * 14.0) * hover * panelMotion;
    float reaction = proximity * sin(uv.x * 5.0 + time * 0.7) * 0.035;
    vec2 back = ribbon(uv + vec2(0.0, 0.24), float(i) * 1.3, time, reaction)
      + ribbon(uv + vec2(0.18, -0.29), 2.4 + float(i), time, reaction);
    vec2 front = ribbon(vec2(-uv.x, uv.y) + vec2(0.0, -0.03), 4.7 + float(i), time, reaction);
    vec3 tint = panelTint(i);
    vec3 lightTint = mix(tint, vec3(0.92, 0.87, 1.0), i == 1 ? 0.32 : 0.22);
    if (i == 3) lightTint = mix(tint, vec3(0.58431, 0.47843, 0.58431), 0.4);
    vec3 color = vec3(0.008, 0.007, 0.014) + tint * 0.018;
    float strength = 0.65 + hover * 0.35 + proximity * 0.3 + pressPulse[i] * 0.85;
    color += lightTint * (back.x * 0.22 + back.y * 0.55) * strength;
    // Horizontal titles in the stacked layout; rotated titles in the desktop row.
    bool stacked = resolution.x < 960.0;
    float fontSize = stacked
      ? min(72.0, min(panel.w * 0.65, panel.z * 1.6 / titleAspect[i]))
      : min(92.0, min(panel.z * 0.65, panel.w * 1.4 / titleAspect[i]));
    vec2 local = p - panel.xy;
    vec2 textPoint = stacked ? local : vec2(local.y, -local.x);
    textPoint.y += sin(textPoint.x * 0.018 + time * 0.28) * hover * panelMotion * 0.9;
    vec2 pixel = vec2(512.0, 64.0) + textPoint * 96.0 / fontSize;
    float ink = 0.0;
    if (pixel.x > 1.0 && pixel.x < 1023.0 && pixel.y > 1.0 && pixel.y < 127.0)
      ink = texture2D(panelTitles, vec2(pixel.x / 1024.0, (3.0 - float(i)) * 0.25 + pixel.y / 512.0)).r;
    vec3 lettering = mix(vec3(0.93, 0.94, 0.96), lightTint, clamp(front.y * 0.7, 0.0, 0.28));
    lettering *= 0.78 + 0.22 * smoothstep(-0.45, 0.45, uv.y);
    color = mix(color, lettering, ink * titleVisibility);
    // The front sheet crosses both ink and background; its body gently shades the letters.
    color *= 1.0 - front.y * ink * 0.45;
    color += lightTint * (front.x * 0.29 + front.y * 0.65) * strength;
    color += lightTint * pressPulse[i] * exp(-length(uv - pointer) * 4.0) * 0.35;
    return color;
  }
`;
