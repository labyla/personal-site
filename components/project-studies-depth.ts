import {
  CanvasTexture, Mesh, OrthographicCamera, PlaneGeometry, RawShaderMaterial, Scene, Vector2, WebGLRenderer,
} from "three";

export type StudyPose = {
  index: number;
  x: number;
  y: number;
  scale: number;
  roll: number;
  yaw: number;
  bend: number;
  depth: number;
  opacity: number;
};

const vertexShader = `
attribute vec2 uv;
uniform vec2 viewport, size, center, tilt;
uniform float scale, bend, yaw, roll, depth, focal;
varying vec2 vUV;
varying float vLight;
void main() {
  vUV = vec2(uv.x, 1. - uv.y);
  vec2 p = (vUV - .5) * size * scale;
  float x = vUV.x - .5, y = vUV.y - .5;
  float z = bend * (1. - 4. * x * x) + bend * .22 * sin(y * 3.14159265) * x * 2.;
  p.x += bend * .08 * sin(y * 3.14159265) * sin(x * 3.14159265);
  float ry = yaw + tilt.x, rx = tilt.y;
  float xx = p.x * cos(ry) + z * sin(ry);
  z = -p.x * sin(ry) + z * cos(ry);
  float yy = p.y * cos(rx) - z * sin(rx);
  z = p.y * sin(rx) + z * cos(rx) + depth;
  float c = cos(roll), s = sin(roll);
  vec2 q = vec2(xx * c - yy * s, xx * s + yy * c);
  float w = max(.22, 1. - z / focal);
  vec2 clip = 2. * (center * w + q) / viewport;
  gl_Position = vec4(clip.x, -clip.y, 0., w);
  vLight = 1. + .135 * sin(x * 3.14159) * sin(ry) + .022 * (z - depth) / max(1., size.x);
}`;

const fragmentShader = `
precision highp float;
uniform sampler2D image;
uniform vec2 size, crop;
uniform float opacity;
varying vec2 vUV;
varying float vLight;
void main() {
  vec2 q = abs((vUV - .5) * size) - (size * .5 - 8.);
  float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 8.;
  float edge = 1. - smoothstep(-.8, .8, d);
  vec3 color = texture2D(image, .5 + (vUV - .5) * crop).rgb * vLight;
  gl_FragColor = vec4(color, edge * opacity);
}`;

export function createStudyDepth(canvas: HTMLCanvasElement, images: HTMLCanvasElement[]) {
  // Keep the DOM photos visible if this stage cannot obtain a WebGL context.
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, depth: false });
  if (!context) return null;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true, depth: false });
  renderer.setClearColor(0, 0);
  const scene = new Scene();
  const camera = new OrthographicCamera();
  const geometry = new PlaneGeometry(1, 1, 36, 36);
  const textures = images.map(image => {
    const texture = new CanvasTexture(image);
    texture.flipY = false;
    return texture;
  });
  const planes = [0, 1].map(order => {
    const uniforms = {
      viewport: { value: new Vector2() }, size: { value: new Vector2() },
      center: { value: new Vector2() }, tilt: { value: new Vector2() }, crop: { value: new Vector2() },
      scale: { value: 1 }, bend: { value: 0 }, yaw: { value: 0 }, roll: { value: 0 },
      depth: { value: 0 }, focal: { value: 1 }, opacity: { value: 1 }, image: { value: textures[0] },
    };
    const material = new RawShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthTest: false, depthWrite: false });
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    scene.add(mesh);
    return { mesh, uniforms };
  });
  return {
    resize(width: number, height: number) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
      renderer.setSize(width, height, false);
    },
    render(poses: StudyPose[], width: number, height: number, cardWidth: number, cardHeight: number, px: number, py: number) {
      if (context.isContextLost()) return false;
      const ratio = (cardWidth / cardHeight) / (3 / 4);
      planes.forEach(({ mesh, uniforms }, index) => {
        const pose = poses[index];
        mesh.visible = pose.opacity > 0.001;
        if (!mesh.visible) return;
        uniforms.viewport.value.set(width, height);
        uniforms.size.value.set(cardWidth, cardHeight);
        uniforms.center.value.set(pose.x, pose.y);
        uniforms.tilt.value.set(px * .06, -py * .06);
        uniforms.crop.value.set(Math.min(1, ratio), Math.min(1, 1 / ratio));
        uniforms.scale.value = pose.scale;
        uniforms.bend.value = pose.bend;
        uniforms.yaw.value = pose.yaw;
        uniforms.roll.value = pose.roll;
        uniforms.depth.value = pose.depth;
        uniforms.focal.value = Math.max(height, 700) * 1.25;
        uniforms.opacity.value = pose.opacity;
        uniforms.image.value = textures[pose.index];
      });
      renderer.render(scene, camera);
      return true;
    },
    dispose() {
      textures.forEach(texture => texture.dispose());
      planes.forEach(({ mesh }) => mesh.material.dispose());
      geometry.dispose();
      renderer.dispose();
    },
  };
}
