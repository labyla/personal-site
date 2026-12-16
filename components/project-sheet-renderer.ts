import { CanvasTexture, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer } from "three";
import { chapterTitleAtlas, chapterTitleScale } from "./chapter-banner-material";
import { SITE_SECTIONS } from "./site-sections";
import { smoothPortalDistance } from "./glyph-distance";
import { paintProjectCard } from "./project-title";
import { menuNoiseShader } from "./menu-grain";
import { PROJECT_STUDIES, STUDY_PAGES } from "./project-studies-data";
import { lensRadiusSquared, lensStrength, phases, type Point, type Slot, sheetLayout } from "./project-sheet";
import { chapterWaveShader } from "./wave-background";

const fragmentShader = `
  uniform sampler2D atlas;
  uniform float density;
  const vec3 paper = vec3(243.,242.,238.) / 255.;

  float box(vec2 p, vec2 dimensions, float radius) {
    vec2 d = abs(p) - dimensions * .5 + radius;
    return length(max(d, 0.)) + min(max(d.x,d.y),0.) - radius;
  }
  vec4 sampleCard(vec2 p, vec2 dimensions, float id, float radius) {
    float d = box(p,dimensions,radius);
    vec2 cell = vec2(mod(id,2.),floor(id*.5));
    float level = max(0.,log2(648. / (min(dimensions.x,dimensions.y)*density)));
    vec2 inset = exp2(ceil(level)) / vec2(1296.,1728.);
    // Map the full source rectangle onto the card without cropping.
    vec2 uv = clamp(p/dimensions+.5,inset,1.-inset);
    return vec4(textureLod(atlas,(cell+uv)*.5,level).rgb,1.-smoothstep(-.65,.65,d));
  }


  ${menuNoiseShader}
  ${chapterWaveShader}
  varying vec2 screen;
  uniform vec2 size, positionOnSheet, selected, pitch;
  uniform float phases[${phases.length}];
  uniform float tileWidth, activeIndex, wave, impulse;
  const vec2 portrait = vec2(1.,4./3.);

  vec2 sheetPoint(vec2 p) {
    vec2 q = p / (portrait * tileWidth);
    float r2 = dot(q,q);
    return p * (1. + ${lensStrength} * (r2-.25)/(r2+${lensRadiusSquared}));
  }

  vec3 sheet(vec2 p) {
    vec2 grid = sheetPoint(p)/pitch + positionOnSheet;
    float col = floor(grid.x+.5);
    grid.y -= phases[int(mod(col+3.,${phases.length}.))];
    vec2 cell = vec2(col,floor(grid.y+.5));
    if (activeIndex >= 0. && all(equal(cell,selected))) return paper;
    float id = mod(cell.y + 2.*cell.x + floor(.5*cell.x),${PROJECT_STUDIES.length}.);
    vec4 photo = sampleCard((grid-cell)*pitch,portrait*tileWidth,id,.055*tileWidth);
    return mix(paper,photo.rgb,photo.a);
  }

  vec3 optics(vec2 p, float blur) {
    float edge = smoothstep(.44,1.08,2.*length(p)/max(size.x,size.y*.9));
    vec2 ray = p/max(length(p),.001);
    float trail = edge*edge*size.x*.048;
    if (trail < .7 && blur < .01) return sheet(p);
    vec3 color = vec3(0.), total = vec3(0.);
    for (int i=0; i<13; i++) {
      float t = float(i)/12.;
      vec3 weight = max(vec3(0.),1.-abs(vec3(.87,.5,.13)-t)*2.25);
      vec2 shift = ray*trail*(t-.5);
      float angle = float(i)*2.4;
      shift += vec2(cos(angle),sin(angle))*sqrt(t)*blur*min(size.x,size.y)*.012;
      color += sheet(p+shift) * weight;
      total += weight;
    }
    return color/total;
  }

  uniform float assembly, reading, arrival;
  uniform vec2 glow;
  const vec3 night = vec3(.024,.033,.049);
  uniform sampler2D bannerText;
  uniform vec2 stem, bannerSize;
  uniform vec2 bannerScale;
  uniform float waveProgress;

  const vec2 bannerPixels = vec2(2048.,256.);
  float portalDistance(vec2 uv) {
    return dot(texture2D(bannerText,uv).gb,vec2(255.,255./256.))-128.;
  }

  vec4 glassTitle(vec2 p, vec2 point, float scale, float row) {
    vec2 uv = point/scale/bannerPixels+.5;
    if (any(lessThan(uv,vec2(0.))) || any(greaterThan(uv,vec2(1.)))) return vec4(0.);
    uv.y = (uv.y+row)*.5;
    float d = portalDistance(uv)*scale;
    // The distance jumps at the atlas padding. Keep antialiasing local to the ink.
    float aa = clamp(.5*fwidth(d),.55/density,1.5/density);
    float alpha = mix(texture2D(bannerText,uv).r,1.-smoothstep(-aa,aa,d),smoothstep(.1,.23,assembly));
    alpha *= smoothstep(0.,.055,assembly);
    if (alpha <= 0.) return vec4(0.);
    vec3 color = vec3(.93,.92,.96);
    // The gallery is farther from the camera than the glass face.
    // Measure the normal in glyph space so it stays stable throughout the zoom.
    vec2 tap = vec2(1.5,.75)/bannerPixels;
    vec2 gradient = vec2(
      portalDistance(uv+vec2(tap.x,0.))-portalDistance(uv-vec2(tap.x,0.)),
      portalDistance(uv+vec2(0.,tap.y))-portalDistance(uv-vec2(0.,tap.y)));
    vec2 normal = gradient/max(length(gradient),.001);
    float bevel = min(stem.y*scale*.42,min(size.x,size.y)*.055);
    float rim = 1.-smoothstep(0.,bevel,-d);
    float depth = 1.-smoothstep(.13,.92,assembly);
    vec2 ray = p*(1.+depth*(.58+1.85*depth*depth+.28*length(p/size)));
    vec3 scene = optics(ray-normal*rim*bevel*1.35,rim*.6);
    float light = dot(normal,vec2(-.6,-.8));
    scene = mix(scene,vec3(.62,.87,1.),rim*.32);
    scene += rim*(.18*light + .45*exp(-abs(d+1.)*1.4));
    color = mix(color,scene,smoothstep(.03,.24,assembly));
    return vec4(color*alpha,alpha);
  }

  vec4 portal(vec2 p) {
    float travel = smoothstep(.1,.92,assembly);
    float aim = smoothstep(.08,.47,assembly);
    float fillScale = max(size.x/(stem.y*.86),size.y/72.);
    vec2 scale = bannerScale * pow(fillScale/bannerScale.x,travel);
    vec2 center = (bannerSize-size)*.5*(1.-aim);
    vec2 point = p-center + vec2(stem.x,-12.)*scale.x*aim;
    if (waveProgress <= 0.) return glassTitle(p,point,scale.x,0.);

    // Match the chapter canvas' bottom-left origin, including the scrollbar gutter.
    vec2 radial = vec2(p.x+size.x*.5,size.y*.5-p.y);
    float age = chapterWaveAge(waveProgress,bannerSize);
    float distance = chapterWaveDistance(radial/bannerSize,bannerSize,age);
    float reveal = chapterWaveReveal(distance,age);
    float unit = min(bannerSize.x,bannerSize.y);
    float radius = length(radial);
    vec3 profile = portalWaveProfile(distance,age,radius/unit);
    point += vec2(1.,-1.)*radial/max(radius,1.)*unit*portalWaveRefraction(distance,profile.y);
    vec4 ink = vec4(0.);
    if (reveal < 1.) ink += (1.-reveal)*glassTitle(p,point,scale.x,0.);
    if (reveal > 0.) ink += reveal*glassTitle(p,point,scale.y,1.);
    ink.rgb += profile.x*ink.a*vec3(1.,.68,.35);
    return ink;
  }

  void main() {
    vec2 p = (screen-.5)*size;
    if (assembly < .92) {
      gl_FragColor = portal(p);
      return;
    }
    if (arrival > 0.) {
      float id = mod(activeIndex + 1., ${PROJECT_STUDIES.length}.);
      float approach = smoothstep(0.,.55,arrival);
      vec2 at = p - vec2(0.,(1.-approach)*size.y*.86);
      vec2 dims = portrait*tileWidth*mix(.58,1.,approach);
      float d = box(at,dims,.055*dims.x);
      float unit = min(size.x,size.y);
      float age = smoothstep(.55,1.,arrival)*(length(size)*.5/unit+.35);
      float dist = max(0.,d)/unit-age+.38*waveNoise(p/unit,age)*smoothstep(0.,.25,d/unit);
      vec3 crest = portalWaveProfile(dist,age,max(d,0.)/unit+.12);
      vec3 fill = sampleCard(dims*.4,dims,id,0.).rgb;
      vec3 ground = mix(night,fill,chapterWaveReveal(dist,age));
      ground += crest.x*vec3(.62,.92,1.);
      vec3 ink = sampleCard(sheetPoint(at),dims,id,0.).rgb;
      gl_FragColor = vec4(mix(ground,ink,1.-smoothstep(-.65,.65,d)),1.);
      return;
    }
    float flatten = smoothstep(0.,.34,wave);
    vec2 local = mix(sheetPoint(p),p,flatten);
    vec2 dimensions = portrait * tileWidth;
    vec2 q = local * 2. / dimensions;
    local *= 1. + impulse * (1. - .78*min(q.yx*q.yx,vec2(1.)));
    float corner = .055*tileWidth;
    // Sample the plain margin so the wave and card have identical colour.
    vec3 bg = sampleCard(dimensions*.4,dimensions,max(activeIndex,0.),0.).rgb;
    if (wave <= 0.) {
      bg = optics(p,0.);
    } else if (wave < 1.) {
      float unit = min(size.x,size.y);
      float radius = max(0.,box(local,dimensions,corner))/unit;
      float reach = box(size*.5,dimensions,8.)/unit + .25;
      float age = wave*reach;
      float distance = radius - age + .72*waveNoise(p/unit,age)*smoothstep(0.,.24,radius);
      vec3 profile = portalWaveProfile(distance,age,radius+.12);
      vec2 normal = sign(local)*max(abs(local)-dimensions*.5+corner,0.);
      normal /= max(length(normal),1.);
      vec2 bent = p + normal*unit*portalWaveRefraction(distance,profile.y);
      bg = mix(optics(bent,profile.z),bg,chapterWaveReveal(distance,age));
      bg *= 1. - profile.y*vec3(.18,.12,.08);
      bg = mix(bg,vec3(.79,.94,1.),profile.x);
    }
    if (activeIndex >= 0.) {
      // Only the contour reacts to the impulse. The mark keeps its grid coordinates.
      float rise = smoothstep(0.,.84,reading);
      float front = screen.y - 1.12 + reading*1.25
        + .045*menuNoise(vec2(screen.x*3.,reading*4.));
      float lens = exp(-abs(front)*27.);
      vec2 shift = vec2(0.,rise*(size.y*.5-36.) + lens*tileWidth*.09);
      vec2 mark = sheetPoint((p+shift)*mix(1.,max(1.,tileWidth/84.),rise));
      vec3 color = sampleCard(mark,dimensions,activeIndex,0.).rgb;
      bg = mix(bg,color,1.-smoothstep(-.65,.65,box(local+shift,dimensions,corner)));
      float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
      float light = exp(-length(p-(glow-.5)*size)/(.21*min(size.x,size.y)));
      bg += smoothstep(.5,1.,wave)*(grain*.023 + light*.12);
      if (reading > 0.) {
        vec3 dark = night + vec3(.014,.036,.048)*light + grain*.012;
        bg = mix(bg,dark,smoothstep(-.008,.02,front));
        bg += vec3(.44,.9,1.)*(lens*.23 + .66*exp(-abs(front)*345.))*smoothstep(0.,.16,reading)*(1.-smoothstep(.88,1.,reading));
      }
    }
    gl_FragColor = vec4(bg,1.);
  }`;

// Read the actual PROJECTS ink so the portal follows font metrics on every platform.
function projectPortal() {
  const { atlas, widths } = chapterTitleAtlas();
  const index = SITE_SECTIONS.findIndex(section => section.slug === "projects");
  const row = document.createElement("canvas");
  row.width = atlas.width;
  const rowHeight = 256;
  row.height = 2 * rowHeight;
  const ctx = row.getContext("2d")!;
  ctx.drawImage(atlas, 0, -index * rowHeight);
  const image = ctx.getImageData(0, 0, row.width, row.height);
  const { data } = image;
  const ink = (x: number, y: number) => data[(y * row.width + x) * 4] >= 128;
  // The fourth occupied column range is J. Its upper cross-section is the stem.
  const j = SITE_SECTIONS[index].title.indexOf("J") + 1;
  let letter = 0, occupied = false;
  const stem = new Vector2();
  for (let x = 0; x < row.width; x++) {
    let filled = false;
    for (let y = 0; y < rowHeight && !filled; y++) filled = ink(x, y);
    if (filled && !occupied) letter++;
    occupied = filled;
    if (letter > j) break;
    if (letter !== j || !filled) continue;
    if (ink(x, 116)) {
      stem.y++;
      stem.x = x + 1 - row.width / 2 - stem.y / 2;
    }
  }
  smoothPortalDistance(data, row.width, row.height);
  ctx.putImageData(image, 0, 0);
  const texture = new CanvasTexture(row);
  texture.flipY = false;
  texture.generateMipmaps = false;
  texture.minFilter = LinearFilter;
  return { texture, stem, projects: widths[index], experience: widths[index + 1] };
}

export function createSheet(canvas: HTMLCanvasElement, request: () => void) {
  const renderer = new WebGLRenderer({ canvas, alpha: true });
  const atlas = document.createElement("canvas");
  atlas.width = 1296;
  atlas.height = 1728;
  const ctx = atlas.getContext("2d")!;
  const texture = new CanvasTexture(atlas);
  texture.flipY = false;
  PROJECT_STUDIES.forEach((work, i) => {
    paintProjectCard(ctx, work, STUDY_PAGES[work.title], i, () => {
      texture.needsUpdate = true;
      request();
    });
  });
  const portal = projectPortal();
  const uniforms = {
    bannerText: { value: portal.texture }, bannerScale: { value: new Vector2() }, bannerSize: { value: new Vector2() },
    stem: { value: portal.stem },
    assembly: { value: 0 }, waveProgress: { value: 0 },
    reading: { value: 0 }, arrival: { value: 0 }, glow: { value: new Vector2(-2,-2) },
    atlas: { value: texture }, size: { value: new Vector2() },
    positionOnSheet: { value: new Vector2() }, selected: { value: new Vector2() },
    phases: { value: phases }, tileWidth: { value: 1 }, pitch: { value: new Vector2() },
    density: { value: 1 }, activeIndex: { value: -1 }, wave: { value: 0 }, impulse: { value: 0 },
  };
  const quad = new PlaneGeometry(2, 2);
  const material = new ShaderMaterial({ uniforms, fragmentShader, vertexShader: `
    varying vec2 screen;
    void main() {
      screen = vec2(uv.x,1.-uv.y);
      gl_Position = vec4(position.xy,0.,1.);
    }` });
  const scene = new Scene(), camera = new OrthographicCamera();
  scene.add(new Mesh(quad, material));
  return {
    resize(layout: ReturnType<typeof sheetLayout>) {
      const { width, height } = layout;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(3200000 / (width * height))));
      uniforms.bannerSize.value.set(innerWidth, height);
      uniforms.bannerScale.value.set(
        chapterTitleScale(innerWidth, height, portal.projects),
        chapterTitleScale(innerWidth, height, portal.experience),
      );
      uniforms.density.value = renderer.getPixelRatio();
      renderer.setSize(width, height, false);
      uniforms.tileWidth.value = layout.detail;
      uniforms.pitch.value.set(layout.dx, layout.dy);
      uniforms.size.value.set(width, height);
    },
    transition(assembly: number, waveProgress: number) {
      uniforms.assembly.value = assembly;
      uniforms.waveProgress.value = waveProgress;
    },
    light(x: number, y: number) {
      uniforms.glow.value.set(x,y);
    },
    draw(position: Point, slot: Slot | null, wave: number, impulse: number, reading: number, arrival: number) {
      uniforms.positionOnSheet.value.copy(position);
      if (slot) uniforms.selected.value.set(slot.col, slot.row);
      uniforms.activeIndex.value = slot?.index ?? -1;
      uniforms.reading.value = reading;
      uniforms.arrival.value = arrival;
      uniforms.wave.value = wave;
      uniforms.impulse.value = impulse;

      renderer.render(scene, camera);
    },
    dispose() {
      quad.dispose();
      material.dispose();
      portal.texture.dispose();
      texture.dispose();
      renderer.dispose();
    },
  };
}
