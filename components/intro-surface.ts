// Shared screen-space sheets: the backdrop and metal use the same phase,
// pointer response and analytic slopes. No simulation or extra render pass.
export const introSurfaceShader = `
  vec2 introPoint(vec2 uv) {
    uv -= 0.5;
    return vec2(-uv.y, uv.x);
  }
  float introReaction(vec2 uv) {
    vec2 delta = uv - introPoint(cardPointer / resolution);
    float proximity = exp(-dot(delta, delta) * 14.0) * panelMotion;
    return proximity * sin(uv.x * 5.0 + wavesTime * 0.7) * 0.035;
  }
  // Band coordinate followed by its analytic gradient in rotated screen space.
  vec3 introSheet(vec2 uv, float phase, float reaction) {
    float a = uv.x * 3.7 + phase + wavesTime * 0.19;
    float b = uv.x * 6.2 - wavesTime * 0.13 + phase;
    float c = uv.x * 4.1 + phase - wavesTime * 0.16;
    float curve = sin(a) * 0.19 + sin(b) * 0.065;
    float width = 0.135 + 0.065 * sin(c);
    float band = (uv.y - curve - reaction) / width;
    float dx = (-cos(a) * 0.703 - cos(b) * 0.403
      - band * cos(c) * 0.2665) / width;
    return vec3(band, dx, 1.0 / width);
  }
  // Two opposing 45-degree sheets, with angles preserved on narrow screens.
  // Return slopes in screen UV space so metal normals follow the same ribbons.
  vec3 introDiagonalSheet(vec2 uv, float direction) {
    vec2 aspect = resolution / min(resolution.x, resolution.y);
    vec2 point = (uv - 0.5) * aspect;
    point = vec2(point.x + direction * point.y, point.y - direction * point.x) * 0.707107;
    vec2 delta = (uv - cardPointer / resolution) * aspect;
    float proximity = exp(-dot(delta, delta) * 14.0) * panelMotion;
    float reaction = proximity * sin(point.x * 5.0 + wavesTime * 0.7) * 0.035;
    vec3 sheet = introSheet(point + vec2(0.0, direction * 0.16),
      direction > 0.0 ? 4.3 : 2.0, reaction);
    sheet.yz = vec2(sheet.y - direction * sheet.z, direction * sheet.y + sheet.z)
      * 0.707107 * aspect;
    return sheet;
  }
  vec3 introRidge(vec3 sheet) {
    float ridge = exp(-pow((sheet.x + 0.55) * 1.8, 2.0));
    return vec3(ridge, sheet.yz * (-6.48 * (sheet.x + 0.55) * ridge));
  }
  // Height + gradient for two vertical and two diagonal sheets.
  vec3 introSurface(vec2 uv) {
    vec2 point = introPoint(uv);
    float reaction = introReaction(point);
    // Start the vertical pair near the quarter points, clear of the diagonals.
    vec3 a = introRidge(introSheet(point + vec2(0.0, 0.25), 3.141593, reaction));
    vec3 b = introRidge(introSheet(point + vec2(0.18, -0.28), 5.5, reaction));
    vec3 surface = a * 0.75 + b * 0.65;
    return vec3(surface.x, surface.z, -surface.y)
      + introRidge(introDiagonalSheet(uv, 1.0)) * 0.35
      + introRidge(introDiagonalSheet(uv, -1.0)) * 0.35;
  }
  vec2 introRibbon(vec3 sheet) {
    float lineCoord = sheet.x * 16.0;
    float lineDistance = abs(fract(lineCoord + 0.5) - 0.5);
    float aa = max(fwidth(lineCoord), 0.025);
    float line = 1.0 - smoothstep(0.04, 0.04 + aa, lineDistance);
    float envelope = exp(-sheet.x * sheet.x * 1.7);
    float crest = exp(-pow((sheet.x + 0.55) * 8.0, 2.0));
    return vec2(line * envelope, envelope * 0.12 + crest * 0.45);
  }
`;
