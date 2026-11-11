import { menuGrainShader } from "./menu-grain";

export const silverPanelShader = `
  ${menuGrainShader}
  vec3 panelTint(int i) {
    if (i == 0) return vec3(0.58431, 0.47843, 0.58431);
    if (i == 1) return vec3(0.09020, 0.10980, 0.23922);
    if (i == 2) return vec3(0.30588, 0.12941, 0.30588);
    return vec3(0.68235, 0.69020, 0.73333);
  }

  vec3 panelSurface(vec2 p, int i, float d, vec2 normal) {
    vec4 panel = panelRects[i];
    vec2 uv = (p - panel.xy) / (panel.zw * 2.0);
    float hover = clamp(panelHover[i], 0.0, 1.0);
    vec2 pointer = (cardPointer - panel.xy) / (panel.zw * 2.0);
    vec2 delta = uv - pointer;
    float proximity = exp(-dot(delta, delta) * 12.0) * hover * panelMotion;
    float angle = float(i) * 0.57;
    vec2 field = uv + delta * proximity * 0.075;
    field = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * field;
    field += vec2(0.5 + float(i) * 1.7, 0.5 + float(i) * 0.83);
    float time = wavesTime * 0.24 + float(i) * 3.1;
    vec3 surface = silverField(field, time);
    // Blur only the material, before compositing the crisp title. The existing
    // hover spring continuously brings the surface back into focus.
    vec2 blur = vec2(10.0 * (1.0 - hover)) / (panel.zw * 2.0);
    vec2 bx = vec2(cos(angle), -sin(angle)) * blur.x;
    vec2 by = vec2(sin(angle), cos(angle)) * blur.y;
    if (hover < 0.99) {
      surface = surface * 0.4 + (silverField(field + bx, time)
        + silverField(field - bx, time) + silverField(field + by, time)
        + silverField(field - by, time)) * 0.15;
    }
    // Lift the darker original swatches without losing their hue.
    vec3 tint = panelTint(i);
    tint /= max(max(tint.r, tint.g), tint.b);
    vec3 color = vec3(0.012, 0.014, 0.018)
      + surface * tint
      * (0.95 + hover * 0.15 + pressPulse[i] * 0.1);
    // Horizontal titles in the stacked layout; rotated titles in the desktop row.
    bool stacked = resolution.x < 960.0;
    float fontSize = stacked
      ? min(72.0, min(panel.w * 0.65, panel.z * 1.6 / titleAspect[i]))
      : min(92.0, min(panel.z * 0.65, panel.w * 1.4 / titleAspect[i]));
    vec2 local = p - panel.xy;
    vec2 textPoint = stacked ? local : vec2(local.y, -local.x);
    vec2 pixel = vec2(512.0, 64.0) + textPoint * 96.0 / fontSize;
    float ink = 0.0;
    if (pixel.x > 1.0 && pixel.x < 1023.0 && pixel.y > 1.0 && pixel.y < 127.0)
      ink = texture2D(panelTitles, vec2(pixel.x / 1024.0, (3.0 - float(i)) * 0.25 + pixel.y / 512.0)).r;
    color = mix(color, vec3(0.93, 0.94, 0.96), ink * titleVisibility);
    return color;
  }
`;
