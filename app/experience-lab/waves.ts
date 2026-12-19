import { menuRibbonShader } from "../../components/wave-panel";

export const waves = `
  varying vec2 positionUV;
  uniform vec2 size, card;
  uniform float time, reveal, travel, camera, zoom, stretch;
  ${menuRibbonShader}

  // The path and its light sources follow the same foreground crest.
  float crest(float x) {
    float u = (x / zoom + travel * .38) * size.x / (card.x * (1. + .65 * reveal));
    float y = frontRibbonProfile(u, 2., time, 0., 1.).x;
    return y * card.y * (1. - .76 * reveal) * zoom + stretch * sin(10. * x) * size.y * .05;
  }

  void main() {
    vec2 p = positionUV - .5;
    // Open the ribbons around the path, with the closest layer moving fastest.
    float x = p.x * size.x / (card.x * (1. + 2. * reveal) * zoom);
    vec2 low = ribbonProfile(x + .17 * camera, 2.6, time, 0., 1.);
    vec2 high = ribbonProfile(x + .18 + .46 * camera, 4.4, time, 0., 1.);
    vec2 nearWave = frontRibbonProfile(x + .85 * camera, 2., time, 0., 1.);
    vec3 y = vec3(low.x - .24, high.x + .29, nearWave.x) * card.y / size.y;
    y.x = mix(y.x, -.32 + .38 * y.x, reveal);
    y.y += .18 * reveal;
    y.z += reveal * (.78 + .16 * cos(3. * x + camera));
    vec3 width = vec3(low.y, high.y, nearWave.y) * card.y / size.y;
    width *= 1. + reveal * vec3(1.6, 1., 5.);
    vec3 bands = (p.y / zoom - y) / width - .55;
    vec2 back, front;
    menuRibbonLayers(bands, x, time, 0., 0., back, front);
    vec3 tint = panelTint(2);
    float field = menuRibbonLight(back, front);
    float dy = p.y * size.y - crest(p.x);
    float glow = exp(-abs(dy) / 48.);
    vec3 color = tint * (field * (1. - .48 * reveal) + .075 * glow);
    float thread = exp(-abs(dy) / 1.15);
    vec3 warm = panelLightTint(2);
    color += reveal * (tint * glow * .12 + warm * thread * .6);

    // Crossfade the two neighbouring lights as their stages pass the centre.
    float spacing = .38 * zoom * (1. + stretch * .18);
    float radius = .061 * sqrt(size.x * size.y);
    for (int i = 0; i < 4; i++) {
      float offset = float(i) - travel;
      float focus = 1. - smoothstep(0., 1., abs(offset));
      float power = reveal * mix(.16, 1., focus);
      float stageX = offset * spacing;
      vec2 delta = vec2((p.x - stageX) * size.x, p.y * size.y - crest(stageX)) / zoom;

      // About Me's narrow white light and wider coloured falloff on the strands.
      vec2 spread = delta / (radius * mix(.38, 1., focus) * vec2(1., .72));
      float d = dot(spread, spread);
      float detail = back.x + front.x;
      float body = back.y + front.y;
      float core = exp(-dot(delta, delta) / mix(20., 56., focus));
      color += power * (vec3(1., .95, .88) * (core * 1.6
        + exp(-1.35 * d) * (2.1 * detail + .94 * body + thread))
        + warm * exp(-.22 * d) * (.72 * detail + .42 * body + .16)
        + tint * exp(-d * 4.) * .46);
    }
    float shade = smoothstep(.075, .12, abs(p.y)) * (1. - smoothstep(.24, .48, abs(p.x)));
    color *= 1. - .68 * shade * reveal;
    gl_FragColor = vec4(color, 1.);
  }`;

// Projects gallery optics, with the trail length driven by the dive.
export const optics = `
  varying vec2 positionUV;
  uniform sampler2D image;
  uniform vec2 size;
  uniform float strength;

  void main() {
    vec2 p = (positionUV - .5) * size;
    float edge = smoothstep(.44, 1.08, 2. * length(p) / max(size.x, size.y * .9));
    float trail = edge * edge * size.x * .048 * strength;
    if (trail < .7) {
      gl_FragColor = texture2D(image, positionUV);
      return;
    }
    vec2 shift = normalize(p) * trail / size;
    vec3 color = vec3(0.), total = vec3(0.);
    for (int i = 0; i < 13; i++) {
      float t = float(i) / 12.;
      vec3 weight = max(vec3(0.), 1. - abs(vec3(.87, .5, .13) - t) * 2.25);
      color += texture2D(image, positionUV + shift * (t - .5)).rgb * weight;
      total += weight;
    }
    gl_FragColor = vec4(color / total, 1.);
  }`;
