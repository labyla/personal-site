export const gaussianBlurShader = `
  vec4 gaussianBlur(sampler2D source, vec2 uv, vec2 stepUv) {
    vec2 inner = stepUv * 1.384615;
    vec2 outer = stepUv * 3.230769;
    vec4 color = texture2D(source, uv) * 0.227027;
    color += (texture2D(source, uv + inner) + texture2D(source, uv - inner)) * 0.316216;
    color += (texture2D(source, uv + outer) + texture2D(source, uv - outer)) * 0.070270;
    return color;
  }
`;
