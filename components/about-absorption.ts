export const aboutAbsorptionShader = `
  uniform sampler2D ink;
  uniform vec2 inkScale;

  float absorption(float progress) {
    return progress >= 3. ? progress - 3. : 1. - abs(2. * fract(progress) - 1.);
  }

  vec3 paperColor(float y) {
    #ifdef CHAPTER_COPY
      return vec3(.93, .92, .96);
    #else
      return mix(vec3(.84,.82,.9), vec3(.96,.95,1.), smoothstep(-.03,.0,y));
    #endif
  }

  vec3 absorbText(vec2 p, vec3 light, vec3 response, float edge, float strands, float t, float aspect, bool title) {
    float fade = 1. - smoothstep(.72, 1., t);
    float travel = edge * max(1., aspect);
    float hit = exp(-160. * travel * travel);
    float threads = title ? smoothstep(.01, .4, strands) : strands;
    vec2 unit = min(1., aspect) / vec2(aspect, 1.);
    vec2 point = p + .026 * hit * response.xy * unit;
    point.y += (title ? .036 : .014) * t * threads * unit.y;
    vec2 uv = .5 + point * inkScale;
    vec3 glyph = title ? aboutTitleGlyph(point) : texture2D(ink, uv, -1.5).rgb;
    float dist = dot(glyph.gb, vec2(255., 255./256.)) - 128.;
    vec3 tint = panelLightTint(0);
    float absorb = smoothstep(.12, .78, t);
    float alpha = glyph.r * mix(1., threads, absorb);
    float glow = absorb * threads * (glyph.r + .4 * hit * exp(-abs(dist) / 6.));
    if (!title) {
      // Extend the moving highlights across both lines of copy with a soft falloff.
      vec2 area = p * inkScale / vec2(.48, .30);
      float spread = exp(-dot(area, area) * .75);
      float wash = smoothstep(.08, .68, t) * (1. - smoothstep(.78, 1., t));
      light += tint * spread * wash * (.06 + threads * (.42 + .48 * hit));
      #ifndef CHAPTER_COPY
        float shadow = texture2D(ink, uv, 2.5).r;
        light *= 1. - .84 * smoothstep(.01,.28,shadow) * (1. - smoothstep(.0,.65,t));
      #endif
    }
    vec3 paper = title ? vec3(.96,.95,1.) : paperColor(p.y);
    return mix(light, paper, alpha * fade) + tint * glow * fade;
  }
`;
