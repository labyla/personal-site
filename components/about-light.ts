// Both the study and the chapter use the same moving ribbons and beam positions.
export const aboutLightShader = `
  uniform bool surfacing;
  uniform vec4 beams; // phase, mix, distance from centre, active information block

  // Keep the Gaussian tails visible without a hard cutoff around each beam.
  float beamShade(float spill) {
    float unlit = 1. - spill;
    return unlit * unlit * unlit;
  }

  // The glass and the visible ribbons sample the same field in their own coordinates.
  void aboutField(vec2 p, vec2 scale, float aspect, float time, float progress, float beamEdge,
                  out float x, out vec3 bands, out vec3 power, out vec3 d, out vec3 glassResponse) {
    float dive = smoothstep(0., 1., progress);
    x = p.x / scale.x / (1. + dive * 2.);
    vec2 low = ribbonProfile(x, 0., time, 0., 1.);
    vec2 high = ribbonProfile(x + .18, 2.4, time, 0., 1.);
    vec2 nearWave = frontRibbonProfile(x, 0., time, 0., 1.);
    vec3 y = vec3(low.x - .24, high.x + .29, nearWave.x) * scale.y;
    y.z += dive * (.94 + .18 * cos(x * 3.));
    y.y += .25 * dive;
    y.x = mix(y.x, -.29 + y.x * .27, dive);
    vec3 widths = vec3(low.y, high.y, nearWave.y) * scale.y * vec3(1. + dive, 1., 1. + 5. * dive);

    // Later text passes replay the light while the camera stays submerged.
    float t = min(progress, 1.);
    float passTime = fract(progress);
    float radius = .061 / sqrt(aspect);
    power = vec3(.75, .85, 1.);
    // Follow the trailing threads as the foreground crest passes overhead.
    vec3 center = y;
    center.z = mix(y.z, .16 * nearWave.x + .05 * sin(7. * x + time * .24), smoothstep(.18,.58,t));

    float separation = progress <= 1. ? abs(beamEdge) : max(beamEdge, 0.);
    vec3 delta = vec3(abs(p.x) - separation) + vec3(.04,.02,0.) * (1. - 2. * t);

    bands = (p.y - y) / widths - .55;
    // Modulate individual strands, with a wider violet falloff around the white core.
    vec3 along = delta / radius;
    vec3 across = (p.y - center) / clamp(widths * .28, .024, .095);
    d = along * along + across * across;
    // Keep the beams lit through reading stops. Fade only on the final exit.
    if (beams.w > 0.) power *= 1. - smoothstep(3.85, 4., progress);
    else power *= smoothstep(.01,.12,passTime) * (1. - smoothstep(.85,1.,passTime));
    // A broad reflection and its slope bend the glass around each lit strand.
    vec3 spill = power * exp(-.16 * d);
    glassResponse = vec3(dot(spill, along) * (2. * smoothstep(-.045, .045, p.x) - 1.), dot(spill, across),
                         min(1., spill.x + spill.y + spill.z));
  }

  vec3 aboutLight(vec2 p, vec2 scale, float aspect, float time, float progress,
                  float beamEdge, out float edge, out float strands, out vec3 glassResponse) {
    float x;
    vec3 bands, power, d;
    aboutField(p, scale, aspect, time, progress, beamEdge, x, bands, power, d, glassResponse);
    edge = beamEdge - abs(p.x);
    float dive = smoothstep(0., 1., progress);
    float t = min(progress, 1.);
    vec3 energy = exp(-1.35 * d);
    float phase = x * 8. + time * .23;
    vec2 rear = ribbon(bands.x, phase, 0., 0.);
    vec2 middle = ribbon(bands.y, phase + 2.4, 0., 0.);
    vec2 front = ribbon(bands.z, phase + 4.7, 0., dive);
    vec3 tint = panelLightTint(0);
    vec3 light = tint * menuRibbonLight(rear + middle, front) * 1.35;

    light *= 1. - .76 * smoothstep(.02,.54,t) * beamShade(glassResponse.z);
    vec3 detail = vec3(rear.x, middle.x, front.x);
    strands = max(detail.x, max(detail.y, detail.z));
    // Extend only the middle ribbon across the copy to avoid a dense mesh.
    if (progress >= .5 && !surfacing) strands = ribbonLine(bands.y);
    vec3 body = vec3(rear.y, middle.y, front.y);
    light += vec3(1.,.88,1.) * dot(power * energy, 2.1 * detail + .94 * body);
    light += tint * dot(power * exp(-.22 * d), .72 * detail + .42 * body + .045);
    return light;
  }
`;
