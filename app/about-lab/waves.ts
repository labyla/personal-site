import { aboutAbsorptionShader } from "../../components/about-absorption";
import { aboutLightShader } from "../../components/about-light";
import { opposingBeamEdge } from "../../components/portfolio-navigation";
import { menuRibbonShader } from "../../components/wave-panel";

export const waves = `
  varying vec2 positionUV;
  uniform vec2 scale, titleScale;
  uniform float progress, time, aspect, split;
  uniform int mode;
  ${menuRibbonShader}
  ${aboutLightShader}

  vec3 aboutTitleGlyph(vec2 point);
  ${aboutAbsorptionShader}
  vec3 aboutTitleGlyph(vec2 point) {
    return texture2D(ink, .5 + point * titleScale).rgb;
  }
  vec3 drawText(vec2 p, vec3 light, vec3 response, float edge, float strands, float t) {
    bool title = progress < .5;
    if (!title || mode == 1) return absorbText(p, light, response, edge, strands, t, aspect, title);
    float fade = 1. - smoothstep(.72, 1., t);
    float travel = edge * max(1., aspect);
    float hit = exp(-160. * travel * travel);
    float threads = smoothstep(.01, .4, strands);
    vec2 unit = min(1., aspect) / vec2(aspect, 1.);
    vec2 point = p + .026 * hit * response.xy * unit;
    float wordMask = 1.;
    if (mode == 2) {
      point = p * (1. + .65 * t * t) + .065 * t * response.xy * unit;
    } else if (mode == 4) {
      // Split in the measured space between ABOUT and ME.
      float side = p.x < split ? -1. : 1.;
      float shift = .13 * smoothstep(.1, .95, t);
      float offset = abs(p.x - split) - shift;
      wordMask = smoothstep(0., .012 / titleScale.x, offset);
      point.x = split + side * max(offset, 0.) / (1. + shift * 2.);
    }

    vec2 uv = .5 + point * titleScale;
    vec3 glyph = aboutTitleGlyph(point).rgb;
    float dist = dot(glyph.gb, vec2(255., 255./256.)) - 128.;
    float alpha = glyph.r * smoothstep(-.05, .065, travel);
    float glow = hit * exp(-abs(dist) / 6.);
    vec3 tint = panelLightTint(0);
    if (mode == 2) {
      float depth = smoothstep(0., .9, t);
      alpha = texture2D(ink, uv, 4. * depth).r * (1. - depth * (.5 + .5 * threads));
      glow *= .25;
    } else if (mode == 3) {
      float outline = 1. - smoothstep(.55, 1.65, abs(dist));
      float fill = smoothstep(-.02, .09, travel);
      alpha = mix(outline, glyph.r, fill) * smoothstep(-.23, -.09, travel);
      glow = exp(-abs(dist) / 4.) * (1. - fill) * smoothstep(-.25, -.1, travel);
    } else if (mode == 4) {
      alpha = wordMask * glyph.r * (1. - smoothstep(.15, .95, t));
      glow = wordMask * (glow + glyph.r * hit);
    } else if (mode == 5) {
      float energy = smoothstep(.04, .8, t);
      alpha = glyph.r * (1. - energy);
      float spill = texture2D(ink, uv, 5.).r;
      light += tint * energy * fade * threads * (1.5 * spill + .35 * response.z);
      glow = .5 * energy * spill;
    }
    return mix(light, vec3(.96,.95,1.), alpha * fade) + tint * glow * fade;
  }

  void main() {
    vec2 p = positionUV - .5;
    // At the midpoint the old copy is fully absorbed. Reverse the same
    // effect for the new copy. The last step has no incoming block.
    float absorbed = absorption(progress);
    float edge, strands;
    vec3 glassResponse;
    float beam = ${opposingBeamEdge(1)} * (1. - absorbed);
    vec3 light = aboutLight(p, scale, aspect, time, progress, beam, edge, strands, glassResponse);
    gl_FragColor = vec4(drawText(p, light, glassResponse, edge, strands, absorbed), 1.);
  }`;
