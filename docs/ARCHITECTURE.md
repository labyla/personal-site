# Architecture

## 2026-11-23 — Wave banners and title-first chapter entry

Each chapter has a semantic heading and a banner drawn by the resident
content renderer. Visible banners reuse the carousel's three ribbon
fields and tint. The banner composites the title atlas below the three
full ribbon fields across the viewport width. The transparent areas reveal
the interactive glass background, and pointer input reaches both layers.
The HTML heading is retained for focus, accessibility, and the GPU fallback.
Each banner fills the viewport. The entry animation and chapter anchor use
the same origin, so the title gains opacity in place and the wave field
keeps its centre and scale. The content renderer applies separable Gaussian
blur to the interactive glass in a feathered band that follows the ribbons.
Each ribbon ridge refracts and lights the background at its actual position.
Refraction scales with the viewport, and local blur recedes along the
crests to reveal the disturbed glass detail.
A broader tinted light spill follows below each crest and lifts the real
glass reflections beneath the waves.
Chapter links live in the footer. Browser history still restores the carousel
and reading positions.

A carousel selection first fades the glass cards into the live ribbon
background. The chapter renderer takes over at the same wave time, using
the shared ribbon brightness and tint. The title opacity changes separately.
Only then does the content scene assemble its flutes behind the banner.
The chapter anchor is positioned under the menu before the title phase.
Reduced motion opens the chapter directly.

## 2026-11-23 — Glass portal from intro to menu

The lilac reveal advances the carousel's folded lens along the radial wave
normal. Both lenses use the same fold, channel separation and mipmapped
sampling of the menu render target. Behind the moving edge, the image
settles into the carousel's stationary edge lens. The intro background
refracts ahead of the reveal, and the wordmark fades after the wave clears.
The outgoing background and wordmark share an inward UV warp with a broader
radial falloff. The pull accelerates cubically over 480 ms and holds for
180 ms. A brief central flare launches the portal at 1.65 times the base
speed of the intro pulses.
During compression, the outgoing backdrop uses the portal rim's folded
sampling and chromatic split across the viewport, with a broader footprint
near the centre. The wordmark feathers during the pull and returns to
focus at release. During the reveal, two half-resolution Gaussian passes
soften the menu behind it. The blur radius, blend and slight dimming recede
with the wordmark opacity. The water render target uses full CSS resolution in narrow
views when the pixel budget permits and half-float storage when supported.

## 2026-11-23 — Liquid Editorial portfolio

The root document contains one scrollable portfolio with About, Projects,
Experience and Contact chapters. The original intro and carousel lead into
this document through the resident glass transition. Hash entries own
scroll offsets in the current document, and former section routes issue 308
redirects to those anchors. The scroll view stays mounted under the menu.

A single content shader blends section palettes and adjusts flute shape,
refraction and drift from the scroll position. HTML retains focus and reading
semantics. Intersection-based reveals, native project disclosures and a
scroll-linked timeline use CSS. The typed samples in portfolio-content.ts
are separate from section palette configuration in site-sections.ts.


## 2026-11-20 — Shared menu waves behind liquid glass

The menu draws one continuous procedural ribbon field across the screen.
Transparent cards amplify this field and refract it along their bevels.
The field keeps the original wave scale and section palette under a centred
card. Wave phase, background tint and glass lighting transition together
using the animated carousel position, including at the loop.


## 2026-11-20 — Idle carousel playback

The ready carousel starts or resumes autoplay after 1.5 seconds without
manual input. Automatic steps take 1.5 seconds on the current layout axis,
with a one-second pause between steps.
Manual wheel, drag and keyboard navigation defer the next step. Pointer
movement alone does not defer playback. Playback pauses for
keyboard focus, active drags, hidden tabs and reduced motion.


## 2026-11-20 — Lilac reveal wave and vertical mobile carousel

ENTER sends the intro's expanding, refracting wave across the ready menu
with a lilac crest. The glass wordmark stays in place until the wave clears
the screen, then fades over 0.65 seconds. Reduced motion enters immediately.
Menu cards scroll top to bottom below 640 pixels, with drag, snapping and
optical distortion along that axis. Desktop uses the horizontal carousel.


## 2026-11-20 — Reveal the ready menu through labyla

ENTER fades the finished carousel into the labyla glyphs first. The silver
contours then move outward with the expanding glyphs, joining into a single
front that fills the viewport. The full transition lasts 1.65 seconds. Reduced
motion opens the finished menu immediately. Side-lens displacement and texture
sampling now join smoothly at the edge of the central zone to remove the seam.
During expansion, the mask softens into a refracting wave with a silver crest, a diffuse halo and a weaker trailing pulse.


## 2026-11-20 — Dim inactive carousel headings

Owner requests strongly muted side-panel text and normal text on the main panel.
The wave shader now scales heading coverage from8% off-centre to100% at centre,
using a smoothstep of the actual animated panel position. Dragging and snapping
therefore fade text continuously without hover restoring side-title brightness.
Only lettering coverage changes; ribbons and the side lens retain their levels.


## 2026-11-15 — Liquid-glass carousel with a folded side lens

Replace hover-expanding menu layout with an infinite horizontal four-section
carousel. ABOUT ME starts centred. Side click centres a card; a settled central
click opens its existing route. Drag/swipe, debounced wheel and keyboard arrows
snap to centre with exponential easing; reduced motion settles immediately.
Retain coloured procedural ribbons, desktop vertical/mobile horizontal headings,
intro glyph flights, title/background fade and resident page transitions.

The side lens follows the Warp Carousel reference: mirrored backs, a folded
horizontal source strip, vertically flared geometry, channel-specific optical
scales and a progressively blurred outer footprint. A menu-only postprocess
samples one bounded mipmapped render target; intro and content rendering retain
their existing paths. Dispose/resize the target with the shared renderer.

References: https://21st.dev/@louisstudios/components/warp-carousel and
https://21st.dev/@harshjadhavconnect/components/liquid-glass-carousel.
No reference assets, packages or remote runtime dependencies added.


Current return input (2026-11-10): menu is interactive from return start, including
hover, keyboard and superseding navigation; transition overlays use default cursor.

Current section entry (2026-11-10): content fades in during the same 1.2s
panel dimming phase, then the resident background becomes interactive.

Current ENTER typography (2026-11-10): Arial / 600, matching card headings;
original sizing remains; shared Kinetic Distortion shading supersedes the cyan ENTER material.

Current backdrop (2026-11-10): intro and menu use slightly brighter white interactive
procedural waves rotated 90 degrees into vertical ribbons; aurora/beams are inactive. Content routes retain selected-colour flutes.

Current cards (2026-11-10): four cards use the former aurora/Cinematic Light Beams effect in their individual purple/navy/grey palettes. Wave-card source is preserved inactive. Geometry, typography, intro, expansion and accessible controls remain.


## Overview

Next.js App Router, TypeScript, React and Three.js. app/page.tsx mounts SiteExperience, which owns intro -> waiting -> melting -> ready. The earlier shaders-based Prisma background remains intact but unmounted.

## Components and responsibilities

- components/glass-intro.tsx: Canvas2D glyph masks and packed signed distances, responsive layout, fullscreen glass-text shader, four shared spatial wave reveals, resize and renderer lifecycle.
- components/site-experience.tsx: intro/menu and navigation phase orchestration.
- components/panel-material.ts: preserved black-panel shader, staggered assembly and cyan pointer response. Its scene/material/target and PointerFlow are only allocated when the fluted background is enabled.
- components/loading-timeline.ts: four-wave intro duration and preserved assembly/menu geometry.
- components/pointer-flow.ts: 128x128 CPU velocity/liquid field shared by one cursor and six independently moving buttons, with advected persistent trails and decay.
- components/intro-surface.ts: shared GLSL sheet coordinates, analytic slopes and ribbons for background/ENTER deformation and silver reflections.
- components/wave-background.ts: half-resolution backdrop using intro-surface.ts, sampled by glass-intro at .35 intensity. Cursor/time/motion uniforms share the menu lifecycle.
- components/cinematic-beams.ts: shared original beam/difference/blur shader; original background factory is preserved inactive.
- components/aurora-panel.ts: active card material using the shared beam shader, per-card palettes and pointer light/bending.
- components/wave-panel.ts: previous wave-card shader, preserved inactive.
- components/render-resolution.ts: fullscreen pixel and glyph-mask budgets.
- Tests: stripe motion, glyph distances (including fractional density), loader/morph timeline, persistent flow and render-resolution budgets (30 total).
- app/globals.css: black intro underlay and inactive background styles.
- components/background.tsx and components/prisma-background.tsx: preserved pink/purple background.
- Docker: Node 24 runtime/cache volumes and optional Python harness-check service.

## Dependency and data flows

Canvas2D rasterizes lowercase Arial 500 with a rounded outline stroke (5.5% of font size). A 1.2%-of-font-size mask blur followed by a smooth coverage threshold rounds both external corners and internal joins before distance encoding. From 640 px the letters share a horizontal baseline; below they stack upright. Measured ink bounds centre them. The old constraint fitting the word inside the foreground stripe band is removed because glass now belongs to the text.

The glyph mask is rasterized at up to 2x logical resolution, capped at approximately 2048x2048 pixels in total by renderResolution(). Distance encoding still uses logical pixels at fractional density. The texture stores sharp glyph coverage in R and packed signed distance in G/B. components/glyph-distance.ts computes a separable squared Euclidean distance to raster contour seeds, preserves holes and coverage, converts device pixels to logical pixels, and packs 1/256px precision over a +/-127px range. It runs only on resize. Two focused tests cover signs, contour distances, holes, symmetry and pixel-ratio scaling. The texture is numerical data without sRGB decoding. Disposal before redraw recreates GPU storage at changed dimensions.

The fullscreen shader draws six spectral lines on black. A smooth along-stripe gradient fades from display RGB (0, 0.92, 0.95) to (0.005, 0.055, 0.10), matching the latest cyan/deep-teal image. Inside glyph coverage the shader applies the inspected Bencho dark preset: size 230 gives radius 115 and bevel 41.4, bend=1, fringe=0.4, edge exponent 2.4, magnification 1.1, inner rim thresholds 1.6/4.5px, dark gain 1.08, directional near/far rim light and edge glow 0.08, plus a 9px shifted soft shadow. Corner affects the reference photograph, not glyph shape. The centre is the wordmark centre; the original circular SDF is replaced by raster glyph distance. The distance field controls rim placement, shadow and bevel depth. A separate Gaussian height texture (blur radius 4.5% of font size) supplies smooth surface slopes. Sobel differences feed a 3D normal with positive Z; its XY projection tends continuously to zero at stroke centres. This replaces normalized distance gradients, whose discontinuous medial-axis direction caused refraction folds in thin strokes. A five-tap 0.75px distance filter smooths rim shading. Display RGB is output directly as in the reference shader, avoiding an additional sRGB conversion. This preserves the material equations, but the source image and glyph geometry necessarily differ from the round photo lens.


The 2.933333-second loop restores six stripes, 0.95 pitch, 0.475 width and 0.035-cycle adjacent delay. It retains bottom-left to top-right cubic motion, 1.8 excursion, 0.34 approach, 0.16 hold, 0.34 departure and 0.16 off-screen reset. Derivative-based antialiasing widens line edges where refracted coordinates compress them. All stripes share crisp middles and blurred ends via abs(x - y), with no interior fade mask.

ResizeObserver updates one visible canvas. Renderer density is capped at 2 and a 1920x1080 total-pixel budget; native HTML labels remain at device resolution. Fullscreen shader contours provide antialiasing, so the context does not allocate MSAA/depth/stencil buffers. Cleanup stops rendering and disposes all geometry, materials, textures, render targets and renderer.

## Boundaries and invariants

No video, external model, runtime font or reference-site requests. Glass is a shader approximation rather than physical 3D geometry or SVG filters. No audio or visible controls. The loader now transitions automatically after resource readiness and a complete cycle. Preserve the inactive Prisma background.

## Runtime and deployment

Local Docker Desktop at http://localhost:3000. WebGL required; CSS underlay black. Physical-device performance and GPU-failure behavior unverified. Hosting undecided.

## Related references

- https://bencho.dev/blocks/glass-bubble?c=glass-bubble&size=230&bend=100&fringe=40&corner=0&theme=dark — bubble-glass principles now applied to the text.
- https://tryprisma.xyz/ — retained Arial 500 typography.
- https://kube.io/blog/liquid-glass-css-svg/ — earlier optical reference.
- https://liquidglassdesign.com/gallery/x-logo-liquid-glass-animation — historical composition and motion reference.

## Loading and transition lifecycle

SiteExperience waits for window load and document.fonts.ready. GlassIntro prepares both shader paths and uploads glyph textures before starting its visible clock. No hidden panel renderer runs during loading. Future page resources should join this readiness gate.

The complete loading cycle is about 2.977 seconds, including the last stripe delay. Non-wrapping stripe motion prevents respawning during the exit tail. Readiness still waits for a complete boundary and at least one cycle.

All stages use one opaque WebGL canvas, renderer and frame clock. At the boundary the panel shader renders into a render target; the text shader samples that current image for magnification, refraction and chromatic fringe. There is no transparent canvas handoff or CSS layer switch. The unoccupied background colour is identical on both paths. Glyph-distance filtering is restricted to the immediate glyph contour. Shadow sampling remains continuous without an early-return boundary; numerical glyph textures use linear filtering without mipmaps to avoid packed-distance contour artifacts.

Twelve panels translate from the upper-left with cubic braking (1.15s plus 0.075s stagger). transitionLight(buildTime) starts the existing 1.2s fade immediately after assembly and reaches zero, without waiting for activation or stopping at half illumination.

The original labyla distance field remains the foreground geometry until activation. A second packed ENTER field is sampled separately by rearEnter() at 112% of the original wordmark bounds. It has animated cyan/deep-teal gradient color and a diffuse halo, and is included in background() so the foreground glass can refract it. ENTER follows the horizontal/vertical responsive layout. Only after the 1.2s panel fade reaches zero does the rear layer reveal over 1.1s. ENTER is rasterized directly at its final display bounds with retained antialiased coverage; a five-tap filtered distance field smooths the narrow glow instead of stretching a thresholded mask. No interpolation of labyla into another word occurs.

One native transparent entry target covers the rear layer's bounds. Hover/focus spring scales rear ENTER and the native hit area by roughly 4.5%; foreground labyla and its glyph origins remain fixed. The hover scalar brightens ENTER and strongly increases its diffuse cyan glow. A narrow contour glow follows the illuminated gradient regions in both idle and hover states. Native keyboard focus and guarded activation remain. Waiting is not marked busy.

Activation immediately starts the six measured glyph flights; there is no returning stage or reverse morph. entryVaporProgress() drives rear text evaporation over 0.55s: slight upward drift, softer edges, a soft blurred fade and alpha decay. Only ENTER evaporates; labyla supplies the six animation sources in the same frame. Source order [5,4,3,2,1,0] and 100ms starts remain. Indices 5 and 4 have 3.2s flights continuing through the lower-left and up to the menu centre and information-block corner. Other flights retain 2.1s duration. Original glyph size, contour and positions are preserved before flight.

letterShape() supplies gathering (2–26% local flight), opening (66–100%), size correction and icon visibility. Path speed drives tangent-aligned stretch capped at 24%. Each arrival has 0.4s of bounded size overshoot/smaller rebound and gentle squash. Muted-gray icons resolve independently at 86–100%. The first two circles become analytic rounded rectangles through sectionLayout()/sectionReveal(): the menu expands around its centre; the block expands right/down from its top-left while its icon remains at letterMotion[4].yz. The home icon fades out during menu expansion. Shared glass shading/refraction stays in the same canvas. Each section unfolds for 0.85s, then settles for 0.4s. Ready starts 4.55s after activation; only then do cursor injection and autonomous flute drift start. During flight each moving letter/button supplies its own position and velocity to the same fluid simulation, using the cursor brush behavior. Button trails continue to advect and decay after landing; inactive cursor positions are tracked to avoid a jump on enabling. Resize recomputes responsive source/destination bounds; cleanup removes native button listeners and disposes the single renderer's resources.

The four remaining controls form a centered bottom row with 24px bottom clearance, minimum 16px side margins, diameter up to 84px and responsive gaps up to 16px. Ball radius shrinks on narrow screens so all six fit horizontally. The restored menu uses its previous 720px maximum width, 56px height, 22px corners and 20px top gap. The information block starts 104px down, is up to 960x420px and shrinks to preserve bottom-control clearance. Its icon inset equals the button radius. Shared refraction, frost, soft shadow and cyan rim remain. Ready rendering still samples live panels in the same WebGL context.

No audio context is created. The earlier pink/purple background remains preserved and unmounted.

## Persistent Prisma-style panel motion

The original shaders 4.0.6 ChromaFlow source supplies the simulation model: 128x128 velocity/liquid state, bilinear advection, momentum 13, radius 3.5, speed-dependent injection and one-second exponential-style decay. PointerFlow adapts it to the existing Three.js context; it does not mount a second shaders renderer. A byte texture publishes the liquid density, with five-tap smoothing and a lower visibility threshold appropriate to the black/cyan palette. Stationary cursors stop injecting; trails continue moving/fading after leaving.

The flutes retain the approved assembly, pitch and illumination. After the shared fade, a smooth-start 0.15-cell/s drift restores autonomous movement. Two offscreen guard flutes prevent gaps when the repeated pattern wraps. The rounded refraction profile uses exponent 3, refraction 4 and aberration 0.61 from the preserved Prisma settings. A subtle moving dark pattern adds variation beneath the glass. This is a port/adaptation into the assembled-panel shader, not pixel-identical output from the original pink/purple stack.


## 2026-11-05 — Shared flight into menu only

Owner requested all six buttons flying together on rounded paths and filling only the top menu. All sources now depart simultaneously, sweep right/down/left/up on neighbouring cubic lanes and converge on the menu centre. Arrivals are 60ms apart over 3.2–3.5s; every source unfolds into the same menu bounds over 0.85s, fading its icon. Final settling finishes at 4.75s, enabling cursor flow/drift. Information-block geometry and the bottom row are removed from this active sequence. ENTER, 1.2s panel fade, material and fluid trails remain.


## 2026-11-05 — Sketch trajectory and cumulative right-to-left fill

The owner supplied a sketch and clarified that the moving shapes are letters/liquid, not buttons. Removed procedural icon shader, uniforms and reveal state. All six sources start together, sweep right/below/left, then follow a broad rising curve across the top to an inlet 28px inside the menu right edge. Neighbouring arrivals are 180ms apart (3.2–4.1s). Each letter contributes one sixth of a single shared volume over 0.85s while its droplet radius shrinks. The menu right edge is fixed; its left edge advances left with a subtle settling ripple. A smooth SDF union joins drops into the common fill. No individual rectangle expansion, information block or bottom row is rendered. Final cursor/drift gate is 5.35s after ENTER.


## 2026-11-05 — Sequential liquefaction and uninterrupted acceleration

Owner requested sequential liquefaction, parabolic speed without pauses, a route just below the word and immediate per-letter menu assembly at progressively leftward destinations. Sources now start last-to-first every 0.3s with 2.8s flights. Cubic travelled distance gives quadratic speed; cached 300-segment arc-length tables per source remove control-point-dependent braking. Route floor uses the measured bottom of the word minus 32px, bounded inside the viewport. Each destination advances left by one sixth of the menu width. Deposits take 0.18s, complete before the next arrival, and contribute immediately to the shared right-anchored volume. Final interaction gate is 4.88s.

Baseline Docker tests passed 25/25. Final tests 26/26, typecheck and production build passed. Added actual curved-distance acceleration and raised-route assertions; updated sequential starts, destinations and completed-first-deposit checks. Desktop internal-browser samples verified sequential original glyphs/drops, a first menu segment at 3.0s with five sources still in flight and three segments at 3.62s. Ready completed without captured errors/warnings. Screenshots: /private/tmp/labyla-sequential-first.jpg and /private/tmp/labyla-sequential-growing.jpg. No commit/push.


## 2026-11-06 — Original two-arc motion, vertical reflection, left-to-right menu

Owner clarified direction: right/up/left, with menu assembly left-to-right. Restore the original bottom-control two joined cubic curves and cubic departure/mirrored approach timing from commit 4afe7b2, reflecting Y vertically. Only the final destinations/landing level adapt to the menu. Restore individual flights to 2.1s and starts to 100ms last-to-first. Remove the later arc-length cache and sketch-loop path. Keep per-letter volume deposits, now at progressively rightward menu segments with a fixed left boundary and a rippling right front. Absorption remains 0.18s; final background interaction starts at 3.18s. No icons or information block.

Baseline Docker tests 26/26 and typecheck passed. Final tests 26/26, typecheck and production build passed. Unit checks compare reflected points with the previous two-cubic formulas at 31 points per source across desktop/mobile/landscape layouts, and verify restored speed symmetry, starts, endpoints and accumulation. Browser verification follows. No commit or push.


## 2026-11-07 — Local custom ENTER font

`public/fonts/labyla-wide-black.woff2` is declared as Labyla Wide / 900 by globals.css. GlassIntro explicitly loads this face before starting ResizeObserver and building canvas glyph masks; its existing glyphsReady gate prevents visible fallback text. Cleanup prevents a late font promise from observing an unmounted host. ENTER uses filled original contours without the previous Arial outline inflation. Both rasterization and rearEnter shader preserve a uniform fit inside the previous 112% maximum envelope; native hit bounds use the fitted size. Foreground labyla, glow and animation timing are retained.

`public/fonts/labyla-wide-black.ttf` is the installable version. `scripts/build_display_font.py` builds original geometric glyphs with temporary Docker-only fontTools/Shapely/Pillow dependencies, validates all 95 printable ASCII characters after reopening both font formats, and renders `assets/fonts/specimen.png` plus the vector glyph proof. See `assets/fonts/README.md` for the pinned build command and scope. No third-party font source or external runtime font requests are used.


## 2026-11-07 — ENTER height 150%

Owner requested ENTER about 1.5 times the height of labyla. Set ENTER's rasterized height to 150% of measured foreground bounds while retaining its existing fitted width and shared centre. This supersedes the uniform aspect-ratio fit for the on-site ENTER composition only; the font assets are unchanged. Native hit bounds use the new rasterized size. Gradient, glow, reveal and activation timing remain.


## 2026-11-07 — Proportional ENTER cover

Owner clarified that ENTER stays behind labyla and grows proportionally until the foreground fits inside its bounds. Replace independent X/Y scaling with one cover scale: max(112% foreground width / natural ENTER width, 150% foreground height / natural ENTER height). Retain the shared centre, rear layer, local font and native hit bounds. The 150% height target remains; natural wide proportions intentionally extend ENTER beyond the desktop viewport, where the existing fullscreen canvas clips its sides. This supersedes the height-only stretch.


## 2026-11-07 — Roph ENTER trial

Owner supplied roph-regular_fontlotf145.otf and requested trying it on ENTER. Self-host an unchanged copy as public/fonts/roph-regular.otf, declared as Roph / 400. Explicitly load the face before canvas rasterization. Retain the uniform cover scale (112% width minimum, 150% height target), shared centre, rear layer and existing effects/activation. The original Labyla Wide files and source remain available; the active ENTER face is now Roph.


## 2026-11-07 — Restore original ENTER, retain custom font

Owner requested preserving the custom font and returning the site to its pre-font-experiment state. Restore Arial 500 ENTER, its rounded outline, independent 112% width/height fit, original shader target and matching native hit bounds. Remove the active Roph font-face and explicit font-loading gate. Retain Labyla Wide TTF/WOFF2, geometric source and specimen for future use; the supplied Roph copy is also retained but inactive. Foreground wordmark, gradient, glow, lifecycle and pre-existing menu-flight work remain unchanged.


## 2026-11-07 — Slightly wider ENTER

Owner requested a slightly wider ENTER. Increase its width from 112% to 120% of foreground bounds (about 7.1% wider than before). Keep Arial 500, 112% height, shared centre and existing effects/activation. Update raster width, source bounds, shader target and native hit width together. Custom font deliverables remain preserved.


## 2026-11-07 — Roph Bold ENTER

Owner requested Roph Bold for ENTER. Declare local roph-bold.woff2 as Roph / 700;
use it for canvas measurement and rasterization. Wait for explicit face loading
before observing resize and generating masks; cleanup prevents late observation
after unmount. Preserve 120% width, 112% height, shared centre, rounded outline,
gradient/glow and existing activation/flight timing. Foreground labyla stays Arial.


## 2026-11-07 — Roph Regular ENTER

Owner requested switching ENTER from Roph Bold to Roph Regular. Use local
roph-regular.woff2 / weight 400 for the declared face, canvas measurement,
rasterization and explicit readiness load. Preserve all current sizing,
rounded outline, effects, layout and activation timing. Bold assets remain available.


## 2026-11-07 — Six liquid accordion panels

Owner confirmed replacing the shared empty top menu with six main-content panels,
one for each l-a-b-y-l-a source. The revised request explicitly removes long arcs:
each glyph gathers into a compact drop and moves directly to its own panel centre
with the existing cubic acceleration/braking. Flights last 0.65s with 40ms
last-to-first starts (0.2s total stagger). Each panel stays absent until its drop
arrives, then spreads from the centre over 0.85s with damped liquid-front ripples.
Final settling/interaction gate: 2.1s after activation.

At widths >=640px, six tall panels stand side by side inside a centred maximum
1120px-wide area, 68% viewport height (620px cap). Below 640px, six horizontal
panels stack top-to-bottom, 40px total horizontal inset and 78% viewport height
(800px cap). Gaps remain 10px. Hover/focus/tap expands the active panel using
springs while its neighbours give way; total extent remains fixed. Native buttons
match GPU bounds and support Tab, arrow keys, Return and Escape. Input is gated
until ready. All panels retain the current matte glass material; images, text
and destinations are not yet supplied. Roph Regular ENTER, loader, dark fluted
background and fluid trails remain. No additional dependencies or runtime media.


## 2026-11-07 — Full-viewport accordion

Owner requested panels occupying all available screen space. Remove the previous
outer margins, max-width/height and viewport-percentage limits. The six-panel
accordion now spans the complete viewport on both axes, preserving 10px internal
gaps, rounded corners, responsive orientation, opening springs and liquid births.
Panel destinations and native controls derive from this same full-viewport layout.


## 2026-11-07 — Reference photos and thick glass shoulders

Owner requested comfortable outer spacing, reference imagery, broad liquid-glass
edges blending into the images, dark idle photos and full-colour/wave hover.
Use 40px page insets at >=640px and 20px below; retain 10px internal gaps and
fill all remaining viewport space without dimension caps.

Downloaded the five original 320x480 JPEGs used by Bencho's public Accordion:
bird, cow, house, man, queue; sixth panel repeats bird with owner authorization.
Sources: public/images/accordion/SOURCES.md. Serve all images locally. Decode
images and load Roph before initial glyph construction; prepare one 960x960
CanvasTexture atlas with six native-resolution tiles. Clamp each sample to tile
texel centres to avoid neighbouring-image bleed. Cover-fit the 2:3 originals
without stretching, including responsive accordion resizing. Dispose atlas on
unmount; late readiness completion is guarded by the existing disposed flag.

The photo appears only as its panel spreads, clipped by the same liquid SDF.
A refracting glass shoulder up to 36px wide (scaled down for narrow panels)
blends continuously into the photo with a directional rim highlight. Idle image
brightness is 28%, saturation 35%. The same per-panel spring that opens the
accordion restores brightness/saturation to 100% on hover/focus/click. Reuse the
ENTER two-wave equations (directions 2.8/2.0 and -1.7/2.8, frequencies 0.75/0.48,
amplitudes 0.018/0.012) for image refraction and gentle cyan surface light.
The wave is multiplied by hover, so idle images remain still. Preserve loader,
letter-to-panel births, typography and background. No dependencies added.


## 2026-11-08 — Temporarily disable the fluted background

Owner clarified that only the fluted background and its assembly should be
disabled; retain the loader, ENTER and photo accordion. Set
FLUTED_BACKGROUND_ENABLED=false in components/glass-intro.tsx. Keep the original
panel material, render target, scene and assembly path available for restoration.
Gate fluted render passes and fluid-field updates; post-loader background returns
pure black, and CSS/loading underlays are black. ENTER starts its existing 1.1s
reveal directly after a complete loading cycle, bypassing the now-invisible
assembly/fade delay. entryRevealProgress retains the original default path and
accepts an explicit disabled-background mode. Photo accordion, images, margins,
liquid-glass shoulders and image hover waves remain active.


## 2026-11-08 — Shimmering accordion glow

Owner requested a subtle shifting glow for every panel, stronger on hover like
ENTER. Add a cyan/deep-teal contour and diffuse halo in the existing glass shader.
Use ENTER's spatial sine gradient and 0.75 time rate, with a per-panel phase offset.
Idle halo width is 8px; the existing panel interaction spring increases it to 22px
and strengthens both halo and lit contour on hover/focus/tap. Glow fades in only
at the end of panel spreading, so hidden panels do not reveal their rectangles
early. Decay on both sides of the contour preserves photo centres. Retain black
background, disabled fluted path, image dimming/colour/waves, margins and timing.


## 2026-11-08 — Reference-led editorial accordion redesign

Owner requested matching the supplied numbered glass-card reference using the
existing stack. Preserve six panels, original JPEGs/atlas, loader/ENTER and liquid
letter births, black background and original keyboard/pointer/tap actions.
Owner explicitly named the sixth panel MORE. Titles are ABOUT ME, PROJECTS,
EXPERIENCE, BLOG, CONTACT, MORE. Existing panels had no navigation destinations;
keep their native expansion buttons rather than invent routes.

Add native DOM typography over the existing GPU surfaces: 01–06 at top-left,
SVG northeast arrows at top-right, responsive uppercase Arial headings and cyan
rules beneath them. Chrome fades/rises into view only once ready. Font fitting
measures the longest word to prevent clipping; ABOUT ME may wrap. Frame updates
synchronize bounds, heading size/offset, number colour, arrow movement/glow and
rule growth with the same panel openness value used by the image shader.

Replace only accordion hover bounce with monotonic exponential easing (rate 7),
retaining the existing ENTER spring and liquid birth timing. Active weight 2.6x
versus 1x neighbours; extents and gaps stay fixed. Subtle 4.5% image zoom uses
that same eased state. Preserve image waves at a gentler amplitude; add top/bottom
vignettes for reference contrast, a narrower 17px glass shoulder, thin 0.9–2.6px
cyan/ice contour and broader active neon halo. Idle photos remain darker than
the active image, with original photograph content unchanged.

Desktop panels use reference-proportional page insets (3.125% width, 7.3% height,
minimum 32/40px) and 12–20px gaps. At <960px use horizontal rows with 20px outer
insets and 10px gaps, keeping six labels readable on tablets/phones. Wordmark's
existing 640px breakpoint stays unchanged. Panel corners scale 22–28px. Mobile
chrome positions the heading beside the number in short collapsed rows and
moves it lower-left when opened. Native focus/arrow-key/Return/Escape actions
remain, with focus-visible outlines. Reduced-motion preference makes accordion
interaction state immediate and disables added zoom/waves/shimmer/chrome motion.
No dependencies, image files or navigation routes changed.


## 2026-11-08 — One continuous mountain painting

Owner supplied a full mountain painting plus a separate contour sketch. Use the
unchanged 1672x941 painting as the common source for all six panels. Derive the
actual skyline from that painting (the independent sketch has different peak
positions). scripts/derive_mountain_outline.py uses a source-space ridge guide,
local painted-edge contrast and a median filter to avoid mistaking sky streaks
or blue snow shadows for the silhouette. SVG viewBox exactly matches the image.
Source assets/details: public/images/mountain/.

Both painting and faint background silhouette sample the SAME mountainUv mapping:
centred viewport-wide aspect-preserving cover, independent of panel rectangles.
All panels are windows into this layer; changing their widths simply reveals
different parts without rescaling individual crops. Mobile rows share the same
mapping and crop the panorama to the viewport rather than distorting the artwork.
A shared 2.5% eased zoom moves image and outline together. Per-panel geometric
zoom/refraction/wave offsets are replaced by the shared zoom and existing wave
LIGHT, so no displacement can break ridge alignment at panel boundaries.
Preserve native controls, titles, glyph-to-panel births, colour/brightness changes,
cyan rim/glow and reduced-motion behaviour. Old JPEGs remain retained inactive.

The faint contour is part of background() both during loading/logo and after
ENTER; it stays visible through gaps and outside panel bounds. Image and outline
both decode before the initial glyph frame, use linear-filtered native-resolution
CanvasTextures and are disposed on unmount. No runtime external requests or new
app dependencies. Fluted background remains disabled.


## 2026-11-08 — Revert shared mountain composition

Owner requested returning to the state before the last stage. Removed only the
shared mountain image/projection, contour texture, generator and assets created
for that stage. Restored the 960x960 atlas of bird/cow/house/man/queue/bird,
per-panel cover/zoom/refraction/wave offsets and black background without contour.
Preserved the earlier numbered reference redesign, MORE, Arial labels, cyan
frame/glow, responsive geometry, controls, Roph ENTER and liquid letter births.
This supersedes the shared-mountain decision above; its evidence is historical.


## 2026-11-08 — Dim dark Cinematic Light Beams

Owner requested the effect at https://godrays-cloneable.webflow.io/ in dark mode,
with reduced brightness. Inspected its published inline CSS and dark preview:
100deg repeating black stripe stops 0/7/10/12/16%, blue/pink/blue/teal/blue colour
stops 10/15/20/25/30%, two background-size pairs (300/200% and 200/100%), animated
50%-to-350% positioning at 60s, difference blend, blur 10px, saturation 200%,
top-right elliptical radial mask 40–70%, opacity .61 * .50 = .305.

Ported those layers/coordinates/colour stops to the existing Three fragment
shader. Blur is a five-tap Gaussian approximation along the gradient normal.
Final intensity .10 is about one third of the source dark mode. Unbounded slow
phase avoids a loop reset jump; capped incremental beamsTime avoids tab-resume
jumps and pauses live under prefers-reduced-motion. The dark background function
feeds both logo/glass refraction and the post-entry scene, remaining behind all
photo panels/DOM labels. Original loading stripes, typography, photos, controls,
hover glow/waves and fluted-off state stay intact. No new DOM blur layers, render
passes, textures, runtime external requests or dependencies. No light-mode toggle.


## 2026-11-08 — Main-page blue/purple palette trial

Owner requested the two colours in the attached reference for the main page.
Sampled dark navy #171C3D and purple #4E214E from the image. CSS --page-blue /
--page-purple are the base swatches, with white-mixed tints for readable accents.
Apply them to panel numbers/arrows/rules/focus, glass shoulders, wave illumination,
shimmering frame/halo and post-activation background beams. Neutral title/photo
colours and all geometry/input/timing remain unchanged. Keep original loader and
ENTER colours; beams transition smoothly to the new two-colour palette after
activation via morph. Dark beam brightness .10 and reduced-motion gate retained.
GLSL base swatches match CSS values; no new assets/dependencies/render passes.


## 2026-11-08 — Rendering and lifecycle optimization

The original beam equations now run once per frame in a half-CSS-resolution
render target (linear filtering), instead of being reevaluated at every refraction
sample. Store full-range colour there and apply the original .10 intensity on
sampling to avoid dark-band quantization. Reuse the texture while beam time and
palette are unchanged. This supersedes the earlier no-additional-pass beam note.

Completed panel interiors reuse the exact photo/wave/shading and glow functions
and bypass glyph distances, Sobel normals, refraction and frost. Retain the
original optical path for shoulders, boundaries and all birth animation.
After ready, replace intro sampler bindings with the existing atlas and dispose
the three glyph/surface textures; release their Canvas2D backing stores too.
Resize no longer rasterizes text once the accordion is ready.

Cache destinations on resize; flights use the existing cubic travel function
and stop computing after ready. Only recalculate panel geometry/native button
styles while openness changes or size changes; snap the final <0.0001 tail to
its exact target. Stop touching the hidden ENTER button after activation.

Visibility changes stop/restart the renderer and shift stage clocks by the hidden
duration, preserving the current transition. Live reduced motion freezes shader
motion and renders settled ready state only on interaction/resize/preference
changes. All listeners are removed on unmount. No dependencies or assets changed.


## 2026-11-08 — First panel portrait

ABOUT ME uses the unchanged owner-supplied 941x1672 about-me.png in its own
native-resolution texture. The existing atlas retains panels 2–6, including bird
in the sixth slot. panelPhoto cover-fits the first image using its decoded size
and clamps to its own texel centres; all shading, animation and controls remain.
The texture joins image readiness and is disposed on unmount. No new render pass.


## 2026-11-08 — PROJECTS image replacement

Owner requested the supplied purple mountain/traveller scene in PROJECTS only.
Use unchanged 970x1622 projects.png in a separate native-resolution texture,
cover-fitted using decoded dimensions. It joins readiness and is disposed on
unmount. ABOUT ME and panels 3–6 retain their images; preserve all effects and
controls. Original cow.jpg remains inactive on disk. No dependencies or passes added.


## 2026-11-08 — EXPERIENCE image replacement

Owner supplied the purple ruins/path/moon scene for EXPERIENCE only. Store the
unchanged 969x1624 attachment as experience.png, cover-fit using decoded size
in a native-resolution texture, include in readiness and dispose on unmount.
Other panels and effects remain; house.jpg stays preserved but inactive.
No new dependency or render pass.


## 2026-11-08 — CONTACT image replacement

Owner supplied the purple tree/moon/meeting scene for CONTACT only. Store the
unchanged 969x1624 attachment as contact.png; cover-fit using decoded dimensions
in a native-resolution texture, include in readiness and dispose on unmount.
Other panels and effects remain; queue.jpg stays preserved but inactive.
No dependencies or render passes added.


## 2026-11-08 — BLOG image replacement

Owner supplied the purple library/writer/moon scene for BLOG only. Store the
unchanged 969x1624 attachment as blog.png; cover-fit using decoded dimensions
in a native-resolution texture, include in readiness and dispose on unmount.
Other panels/effects remain; man.jpg stays preserved but inactive.
No dependencies or render passes added.


## 2026-11-08 — Remove BLOG and MORE

Owner requested removing BLOG and MORE. Active order is now ABOUT ME, PROJECTS,
EXPERIENCE, CONTACT, numbered 01–04. Four panels fill the same outer bounds with
three gaps; preserve each retained image and effect. Keep six logo glyphs, mapping
them to panel indices [0,1,1,2,3,3]; each panel starts spreading after its final
source arrives. Keep original transition duration and loader. Keyboard navigation
wraps over four targets. Remove BLOG texture/loading and the now-unused reference
atlas/bird loading; retained assets remain on disk. No dependencies added.


## 2026-11-08 — Procedural wave menu

Owner requested replacing the four photos with programmatic translucent luminous
wave ribbons interwoven with centred -90-degree titles. Preserve current panel
geometry, rounding, responsive orientation, expansion, numbers, arrows and rules.
Colours: ABOUT ME #957A95, PROJECTS #171C3D, EXPERIENCE #4E214E, CONTACT #AEB0BB
with Soft Purple. Keep original intro/letter births and keyboard actions.

components/wave-panel.ts provides analytic line families (three sheets, no
per-line loops/blur passes). Composite back sheets, reusable glyph mask and front
sheet in the existing fragment shader. The front sheet shades/tints/crosses ink;
hover adds subpixel lettering displacement. One 1024x512 Canvas2D text atlas is
rasterized once; no photographic or reference images load. Existing image files
remain inactive on disk. Transparent native targets retain accessible names.

A smoothed pointer uniform controls local wave bending/light. A capped incremental
clock pauses hidden/reduced motion; reduced-motion ready rendering sleeps until
input or resize. Mobile keeps -90-degree type fitted to each existing short card,
growing as the card opens. No dependencies, additional canvas or render pass.


## 2026-11-08 — Continuous liquid-glass rim and stacked titles

Owner requested replacing the unstable faint inner contour-to-edge region with
liquid glass. Finished cards now use one analytic rounded-box render path across
the full surface instead of switching between the interior shortcut and legacy
intro optics. A <=17px rim smoothly refracts procedural waves and background,
adds subtle chromatic fringe and directional glass light, and blends into the
interior with smoothstep. Intro/birth rendering remains preserved.

At the existing <960px stacked-layout breakpoint, titles render horizontally and
fit the card width/height. Desktop titles remain rotated -90 degrees. Keep card
geometry, controls, colours, motion preferences and single-canvas budgets.


## 2026-11-09 — Section navigation through restored fluted panels

Owner approved card activation navigating to corresponding pages under the
previously disabled fluted assembly, coloured like the selected card, and asked
for convenient return. Routes: /about, /projects, /experience, /contact.
Root layout owns the persistent SiteExperience. Card click/Return covers the
current view with the original 1.15s + 11*0.075s upper-left assembly, commits
navigation only after coverage, then reverses assembly to reveal the route.
A temporary transparent WebGL overlay reuses panel-material.ts with an explicit
coverage alpha and selected display-RGB tint; original background mode defaults
remain. No fluid simulation runs in the overlay. Dispose it after reveal.

Pages currently contain title, number, colour and a prominent «К меню» button;
actual section content has not been supplied. Return uses browser back for a
known menu-origin visit, replace('/') for direct entry, and restores card focus.
Browser back/forward or external client navigation reveals from a covered frame.
Repeated activation is gated and content is inert during transitions; focus
moves to the new page heading on completion. Persistent menu pauses rendering
while away and resumes ready without replaying intro. Direct section entry skips
intro/mask rasterization when returning to menu. Section paths are prefetched;
unknown slugs return 404. Reduced motion swaps without travelling panels; hidden
frame time is excluded. No dependencies or user content invented.


## 2026-11-09 — Resident interactive flutes and immediate activation

Owner supersedes the departing-panels entry transition: selected-colour panels
now cover, stay fully assembled, dim over 1.2s, then reveal content over 650ms.
The same renderer remains behind the transparent section page, with original
128x128 PointerFlow trails, refraction and slow flute drift. Final assembly light
is zero; pointer movement illuminates/refracts the selected card colour.

К меню fades content for 450ms, then retracts those existing dark panels directly
to reveal the warm menu. No new covering assembly on return. Pointer/keyboard
activation starts on primary pointerdown / Enter-or-Space keydown; native click
remains for assistive activation. Navigation is requested at activation while the
menu remains visually under the covering panels. Duplicate activation stays gated.
Direct entry shows assembled dark background; browser history remains functional.

Phase timing is centralized in navigation-timeline.ts with tests for assembled
dimming/content, direct reverse return, and reduced-motion instantaneous phases.
Hidden tabs pause; reduced-motion resident background sleeps, with frozen drift
and no pointer simulation. Renderer/context is released on return to menu.
This supersedes the prior "uncover section and dispose overlay" implementation.


## 2026-11-09 — Locked press / impulse / simultaneous bright return

Owner reported collapse before entry, requested a press impulse and simultaneous
content fade, full relighting and retraction on return, plus missing corner flutes.
Freeze the departing menu hover geometry; ignore blur/pointerleave collapse while
inert. Add a 450ms damped per-card light pulse (disabled for reduced motion).
Return fade now starts panel retraction immediately and ramps light to one during
450ms; continuation resumes from that exact geometry, without resetting assembly.
Keep the menu visible underneath throughout. Transition flute indices remain
ordered with fractional-cell drift and two guards per side, instead of wrapping
the staggered indices after a long background visit. Original background path
retains periodic wrapping. Timeline tests assert continuous return geometry/light.


## 2026-11-10 — Kinetic Distortion material

intro-surface.ts factors the previous vertical background sheets into one GLSL
source. introSheet returns each ribbon band and its slope; introSurface combines
broad ridges on those same bands into a height/gradient field. Backdrop pattern,
phases, brightness, pointer bending and half-resolution target remain equivalent.
rearEnter uses that field to displace mask sampling coordinates before reading
coverage and packed distance, physically bending/stretching glyph silhouettes.
Height, normals, broad reflections and a fine bevel shade graphite/silver metal.
Pointer proximity and entryHover strengthen displacement with a bounded amplitude
relative to the existing text bounds; native hover sizing remains synchronized.

Foreground labyla retains its geometry. The shared slopes bend its reflections;
reduced refraction/fringe, translucent transmission and subdued silver contours
replace the previous cyan entry highlights. Loading and flight materials retain
their existing appearance. No additional textures, passes, assets or dependencies.
The existing wavesTime freezes under reduced motion and pauses while hidden.
Mask antialiasing is retained rather than derivatives inside conditional
refraction samples, avoiding rectangular artifacts at the ENTER sampling bounds.


## 2026-11-10 — Slightly brighter background waves

Owner requested slightly brighter background waves. Increase only the neutral
backdrop gain from .65 to .78 (+20%); retain wave geometry, motion, pointer
response, shared Kinetic Distortion field and all text/card materials.


## 2026-11-10 — Two additional diagonal waves

Owner requested two diagonal background waves in addition to the existing three
vertical sheets. Add opposing 45-degree sheets to the shared intro surface and
backdrop, retaining the existing per-wave brightness, phases and vertical waves.
Aspect-correct diagonal coordinates preserve the angle on mobile; their slopes
are transformed back into screen UV space for aligned ENTER/glass reflections.
Reuse the same clock, smooth pointer reaction, reduced-motion gate and render
passes. No new textures or dependencies.


## 2026-11-10 — Four waves and restored ENTER hover glow

Owner requested two vertical and two diagonal waves, plus the earlier ENTER
hover glow. Remove the third reflected vertical sheet from both backdrop and
shared text surface. Restore the 8-to-22px distance-based diffuse halo using
the existing hover/focus spring, in silver to match the current metal. Fade its
tail smoothly to zero before the sampling bounds to avoid a rectangular edge.
Keep text bounds, deformation, brightness, native input and entry timings.


## 2026-11-10 — Aurora material trial for menu cards

Owner requested trying the earlier northern-lights background inside menu cards
instead of their waves. Reuse the preserved Cinematic Light Beams equations:
two moving difference-blended gradient layers, five-tap directional blur,
saturation and corner mask. Extract those optics as shared GLSL while retaining
the original background factory. aurora-panel.ts applies them in card-local
coordinates, with each card's existing palette, slow time offset and smooth
pointer distortion/light. Titles retain their orientation, size, reveal and
subtle hover motion; the single continuous glass-rim path still shades the
material during births and in ready mode. Intro waves/ENTER and section flutes
are unchanged. Existing wavesTime, visibility pause and reduced-motion gates
control the effect. No added textures, render passes or dependencies. Preserve
wave-panel.ts inactive for comparison.


## 2026-11-10 — Spread the initial wave phases

Owner reported that the four backdrop waves bunch up in the centre at startup.
Change only their initial phases: vertical pair 1.3/3.4 -> pi/5.5, diagonals
2.1/5.6 -> 4.3/2.0. At time zero the vertical sheet centre lines at mid-height
move from about 49.6%/56.5% to 25.0%/77.9% of viewport width; diagonal crests
also clear the centre. Use matching phases for backdrop and shared text surface.
Keep the two vertical/two diagonal count, amplitudes, speed, brightness, hover
glow, native entry, card rendering and reduced-motion behavior. No extra work
or render passes per frame.


## 2026-11-10 — Minimal menu chrome

Owner requested removing card numbers and bottom rules and moving the link icon
to the top centre. Remove those decorative DOM nodes and their unused CSS,
and use title-only accessible button names. Position each existing arrow at
left:50% with translateX(-50%); preserve its small upward hover movement and
light, responsive size and top padding. Geometry, titles, colours, expansion
and navigation remain unchanged.


## 2026-11-10 — Matte small-wave menu treatment

Owner requested distinguishing cards from the page waves with a matte treatment.
Change only wave-panel.ts: fewer, softer fine bands, wider/dimmer crests, reduced
line contrast, a lifted charcoal surface and subtle static frost grain. Composite
the light under the text to preserve readability. Keep card palettes, movement,
pointer response, geometry and centred arrows. Page/intro wave shaders untouched.
No additional render passes, assets or dependencies.


## 2026-11-10 — Separate menu and backdrop waves

Owner requested a strongly subdued menu backdrop, stronger primary wave light
and no link icons. Fade backdrop sampling to 12% as menu titles reveal, including
the card-rim refraction path. Intro/loading retain full backdrop intensity.
Increase only card ribbon crests (.45 -> .85) and add their soft halo (.14);
fine-line and secondary envelope weights stay unchanged. Remove arrow SVGs and
unused arrow CSS. Preserve card geometry, text, input and navigation.


## 2026-11-11 — Silver grainy menu backdrop from contact reference

Owner supplied https://niksoriginals.in/ and its contact-block screenshot.
Inspected the rendered contact canvas and public PaperShader implementation in
/_next/static/chunks/26etbyo8f8jx0.js. Adapted its nested simplex/four-octave field
and grain-driven colour-stop mapping in menu-grain.ts, replacing blue/cyan/violet
stops with neutral graphite/silver. Use analytic static grain instead of a new
noise texture. Existing half-resolution target, paused clock and motion preference
are reused. Menu reveal crossfades the backdrop; cache includes that reveal.
Intro retains its old wave field. Card shader/layout/controls are untouched.
Menu sampling uses .35*.45 gain to keep silver forms subdued behind the cards.
No extra renderer/pass, asset dependency or runtime reference-site requests.


## 2026-11-11 — Smooth reference effect inside menu cards

Owner requested applying the new silver reference effect to the cards instead
of ribbons, removing its granular appearance. Extract shared silverField from
menu-grain.ts and remove the hash grain layer. silver-panel.ts samples this
continuous field with unique card rotations/phases and gentle pointer warp;
white titles composite last. The shared backdrop is also smooth. Preserve
geometry, controls, intro and paused/reduced-motion clock. Existing wave-panel.ts
remains inactive for comparison. No new textures, dependencies or render passes.


## 2026-11-11 — Defocused idle cards with original colours

Owner requested blurred inactive cards and the earlier individual colours.
Apply a five-tap material-only blur with a 10px idle sampling radius, shrinking
continuously with the existing hover/focus spring. Composite titles afterward
so they remain sharp. Restore per-card original tint hues (#957A95, #171C3D,
#4E214E, #AEB0BB), normalizing peak intensity to retain visible navy/purple light.
No blur on menu text, no backdrop edits, no new passes/textures/dependencies.


## 2026-11-11 — Shared fluid backdrop, restored wave cards

Owner requested applying the smooth reference material to the overall background
on both intro and menu, restoring the previous wave menu. wave-background.ts
now samples silverMenu throughout loading/ENTER/menu with subtle smoothed pointer
warp. Removed the obsolete menuReveal uniform/cache state and ribbon blending.
Preserve the subdued menu intensity and existing lifecycle/resolution budget.
Restore wavePanelShader, retaining original colours, strong primary crests and
minimal title-only chrome. silver-panel.ts remains inactive for comparison.
No new texture/render pass/dependency; section-route flutes stay unchanged.


## 2026-11-11 — Loading palette fades to silver with ENTER

Owner requested the shared fluid backdrop to match loader stripes until ENTER
appears. Reuse exact cyan/deep-teal swatches and the same diagonal viewSize
gradient. Mix coloured field to its neutral silver using the same
smoothstep(.05,1,entryProgress) as rear ENTER reveal. Pass existing entryProgress
and viewSize uniforms to the backdrop; include entry progress in its cache key
so colour changes even when the reduced-motion wave clock is frozen. Menu and
skipIntro remain fully silver. Geometry, motion, cards and timing unchanged.


## 2026-11-11 — Sharper, denser shared fluid backdrop

Owner requested less blur and more spatial frequency to fill empty regions.
Increase only backdrop sampling frequency to 1.35x, narrow the field transfer
from smoothstep(.1,.9) to (.08,.76), and lift the field threshold input by .04
for slightly broader coverage. Retain continuous noise (no grain), all palette
transition logic, movement speed, card waves and rendering budgets. No extra
samples or shader passes.


## 2026-11-11 — Watery ENTER contours

Owner requested soft ENTER boundaries matching the fluid backdrop. Replace
sharp mask coverage with a size-aware signed-distance fade (1.5–4.5px baseline),
modulated by live backdrop height. Two backdrop samples also gently refract the
contour; reuse existing clock and pointer field, freezing displacement with
reduced motion. Broaden/dim the hard bevel/rim and remove the dark inset line.
Keep text dimensions, foreground labyla, hover halo, native bounds and entry
timing. No extra render pass, texture or noise simulation.


## 2026-11-11 — Crisp ENTER with soft watery lighting

Owner liked the fluid treatment but found the lettering too blurred. Restore
antialiased mask coverage for the visible ENTER silhouette; keep soft bevel/rim
lighting and backdrop-driven contour refraction. Blend to distance-based softness
only during the existing evaporation. No changes to labyla, sizing, native input,
water field, palette transitions or animation timings.


## 2026-11-11 — Wavy glass panels on section pages

Owner supplied a curved/fluted glass reference and requested wavy page panels.
In coverMode only, bend the shared across-panel coordinate with two broad slow
sine curves. Use its analytic derivative for curved refraction normals. Keep
the same 12-cell partition/guard panels, assembly/retraction timing and pointer
flow. Add low-key directional reflections and faint chromatic edge light so
curvature remains visible at idle. Existing section tint/readable content stay.
Intro/menu materials and disabled original panel path remain unchanged.
No extra pass/texture/dependency; existing time freeze handles reduced motion.


## 2026-11-13 — Fluid field behind section-page glass panels

Owner requested combining the home-screen fluid backdrop with existing content
page panels. Reuse menuGrainShader in panel-material.ts for coverMode only.
Sample the same smooth silver field at the flutes' refracted coordinates, with
a subdued section-colour tint. Preserve current straight panel geometry, pointer
flow, assembly/retraction and content. wavesTime aliases the existing time
uniform, keeping pause/reduced-motion behaviour without a new clock or renderer.
No extra render target, pass, texture or dependency. Intro/menu unchanged.


## 2026-11-13 — Calm Silk motion on the home backdrop

Owner requested the animation from Calm Violet Silk while keeping current colours
and other visuals. Reference: https://cdn.21st.dev/dhxwhy/calm-violet-silk-shader-hero-background/default/bundle.1791647137501-4ba0b088-6e62-4b58-86f5-d72caf697c1b.html
Adapt its four sequential cosine folds, scale1.2, seed7, time scale.328 and slow
drift in wave-background.ts. Use existing silver stops and cyan/deep-teal loader
tint with the existing ENTER crossfade and menu dimming. Smooth pointer swirl
uses the existing pointer/motion uniforms. Omit reference violet colours/grain.
Keep menu-card waves, ENTER materials and content-page simplex/flute background.
Reuse half-resolution target and paused/reduced-motion clock; no extra passes
or dependencies. This supersedes only the homepage's earlier simplex field.


## 2026-11-15 — Bright radial-wave loading

Replace the six loading stripes with outward, organic radial pulses inspired by
https://21st.dev/@designali-in/components/shader-lines. Use smooth Gaussian crests,
noise-bent radii and radial refraction inside the existing half-resolution
wave-background material. Bright cores and broad soft halos retain cyan/deep-
teal loading colours; all three slow pulses leave the viewport before ENTER
reveal; then the usual silver backdrop/menu dimming returns. Retain labyla optics, readiness gating,
ENTER input, card waves and section-page panels. At least three slow pulses play,
even when resources are ready early. Cycle length is derived from the farthest
viewport corner plus the halo/noise margin; incomplete resources repeat whole
cycles. No pulse fade at ENTER: the last wave physically clears the viewport.
Existing wavesTime freezes under reduced motion; no extra canvas, renderer, render target or dependency.
Remove unused stripe runtime/module/tests; preserve loading-readiness tests.

Checkout correction: the interrupted Calm Silk trial recorded above is not
present in wave-background.ts. The current simplex water field is retained as
the actual baseline, matching the owner's request to adapt to the current
background. Historical silk notes do not describe the active implementation.


## 2026-11-15 — Loading pulses belong to the water surface

Owner requested waves travelling through the background rather than over it.
In wave-background.ts replace additive ring emission with multiplicative lighting
of silverMenu's existing forms, and increase radial UV displacement .014 -> .055.
Dark gaps remain dark while the water stretches/compresses and its highlights
intensify. Retain three slow pulses, cyan/deep-teal palette, full viewport exit
before ENTER, readiness gating and the same render target/clock. No new samples,
passes or dependencies; content-page background and menu-card shaders unchanged.


## 2026-11-15 — One-shot four-wave intro, not a resource loader

Owner replaces loading with an intro: initial black; wave1 reveals the cyan/teal
water, wave2 reveals glass labyla, wave3 leaves silver water behind, wave4 reveals
ENTER. Restore additive luminous fronts and .014 refraction from the earlier
pulse design. Retain the original simplex-noise radius warp (2.4 scale/.075 amplitude),
Gaussian crests, halo and .014 refraction exactly. Shared introWaveShader
radius/reveal masks in background and text
keep the four fronts aligned. Revealed pixels persist behind each front. Start
with .4s black, retain .55 wave speed. Each wave fully clears the viewport,
then waits .5s before the next starts. Finish only after wave4 clears
the farthest corner. Enable ENTER at sequence completion. Play once regardless
of resource readiness; a separate loading screen is deferred to future work.
Rename live phase to intro and remove resource-readiness props/state/effect and
repeat-cycle gating. Existing glyph preparation still precedes the visible
clock. Reduced motion skips directly to the completed ENTER composition. Preserve
ENTER hover/activation, card flights/navigation and content backgrounds. Reuse
current renderer/half-resolution target; no added dependencies or passes.


## 2026-11-15 — Combine water and wordmark reveal

Owner combines the first two intro stages. Exactly three original-shape pulses
remain: wave1 reveals cyan/teal water and labyla together, wave2 leaves silver
water, wave3 reveals ENTER. Each wave clears the entire viewport, then pauses
.5s before the next. Keep .4s initial black, .55 speed, original noise/crest/halo
and refraction, one-shot timing and reduced-motion bypass. This supersedes the
four-wave mapping above; no separate resource loader is introduced.


## 2026-11-15 — Four stages with internal pulses after the first

Owner restores separate water and labyla reveals: four sequential stages reveal
water, labyla, silver, ENTER. Only wave1 emits the original additive luminous
crest (.014 refraction). Waves2-4 instead multiply native water illumination
(core3/halo.65) and displace its UVs by .055, as in the earlier integrated
version. Preserve the original noise radius, .55 speed, .4s black start and .5s
pause after each wave fully clears the viewport. Shared masks, one-shot intro,
reduced-motion bypass and navigation remain. No extra samples/passes/dependencies.


## 2026-11-15 — Combined first reveal with watery labyla

Owner combines water and labyla into wave1 and requests a water-like text
appearance. Three stages now reveal water+labyla, silver, ENTER. During wave1
only, displace the actual labyla distance-mask sampling radially/tangentially
with a narrow decaying wake tied to the same original noise radius/front.
Letters refract/stretch locally and settle to the unchanged crisp silhouette;
no static image or persistent blur. Preserve first additive crest, later
internal water illumination/deformation, .55 speed, .5s gaps after full exit,
black start, reduced-motion bypass and navigation. No extra render passes.


## 2026-11-15 — Brighter backdrops and watery ENTER reveal

Owner requests brighter first water background, slightly brighter silver and
the same watery appearance for ENTER. Main backdrop gain .75 -> .90 for cyan/
teal, .35 -> .39 for silver. Share introTextUv between labyla glyph-distance
sampling (wave0) and ENTER local mask coordinates (wave2). Both use identical
radial/tangential transient refraction at their own fronts and return to the
original crisp contour. Retain three stages, original impulse shape, .5s pauses,
reduced-motion bypass and ENTER hover/activation. No extra samples or passes.


## 2026-11-15 — Combine silver and ENTER into the second wave

Owner merges the last two stages. Two sequential pulses now reveal water+labyla,
then silver+ENTER together. Move both ENTER reveal and watery mask distortion
to wave1 (zero-based), matching silver conversion. Preserve initial luminous
front, internal second pulse, .90/.39 gains, .5s post-exit gap, original speed,
reduced-motion bypass and activation. Duration now ends after wave2 exits.


## 2026-11-15 — Refracted light on the home water background

Owner requests more light refraction/depth. In wave-background.ts derive smooth
optical normals from three samples of the existing water field at .008
short-side spacing. Refract one water sample by normal.xy*.012 and add broad/
sharp moving specular reflections plus grazing-edge light. Highlights depend
on existing height/slope, preserving dark gaps. Keep cyan/silver tint, gains,
two-stage reveals, original pulse shape and typography/input unchanged. Existing
clock pauses light under reduced motion/hidden tabs. Four field samples total
at half CSS resolution, no extra pass/target/dependency. Content shaders stay.


## 2026-11-15 — Reversible scroll-controlled intro

Owner requests scrubbed reveals and a dark initial scroll prompt. Add a native
focusable scroll surface (three viewport heights of travel) with pan-y touch
and hidden scrollbar. Its clamped progress drives both intro timing and every
pre-activation visual clock, including water, refraction, text and highlights.
Reverse scroll reverses the two-stage sequence; stopping scroll freezes the
entire scene and suspends rendering. Pointer motion cannot inject animation
before ENTER. At full progress ENTER enables; scrolling back disables it again.
ENTER wakes the renderer and keeps existing autonomous flights/menu/navigation.
Initial SCROLL DOWN TO REVEAL in muted silver with a fine fading vertical line
disappears as progress advances. No time-based hint animation. Reduced motion
still uses scroll progress, suppressing existing deformations; no auto skip.
Keep palette, brighter optics, original wave shape, two stage mapping and
original .5s timeline gap (now a fixed interval of scroll travel). Existing
section-page scroll/menus unaffected. Native wheel, keyboard and touch scrolling
share the same DOM scroll position; no wheel/touch interception or dependency.


## 2026-11-15 — Live ambient motion while scroll progression rests

Owner refines scroll behaviour: freeze progression, not the water. Keep introTime
from native scroll progress but let wavesTime run independently for water,
refraction, light and subtle noise-warp motion. Add +/-10% slow pulse brightness
breathing. The front's mean travel stays tied to scroll; no automatic stage
advance. Continue normal render loop at idle; reduced motion still freezes
ambient time and stops idle rendering. Hint and reverse scrolling retained.
This supersedes the prior full-freeze choice. No extra renderer/dependency.


## 2026-11-15 — Smooth scroll playback and committed finale

Owner requests continuous video-like scrolling, no rewind after completion and
a one-shot ENTER attention flash. Native scroll now supplies target progress;
frame-rate-independent exponential easing (.18s time constant) continuously
drives the whole reveal timeline. Stop input gently catches up; ambient water
and pulse breathing remain live. Reduced motion uses target directly.

At visual completion latch introComplete, ignore future scrub updates, hide
scroll surface/hint and retain final progress through keyboard/wheel attempts.
ENTER receives one 1.4s sine-squared silver fill/rim/halo flash, separate from
hover. It respects hidden-tab pause, suppresses animation under reduced motion
and ends on activation. Existing menu/navigation retained. Two easing tests
cover monotonic approach/exact settling/reversal and 60vs120Hz equivalence.


## 2026-11-15 — Cap scrub playback at original 1x tempo

Owner clarifies fast input must play the original sequence, not accelerate it.
Limit eased progress per frame to dt/introSeconds (both directions); fast native
scroll sets a distant target while the visual timeline advances at most one
original second per second. Retain .18s smoothing near target and exact settling
within the rate bound. Final latch/attention occur after visual completion, not
after input reaches the end. Reduced motion still uses target directly.
A speed-cap test verifies that three seconds of catch-up cannot advance more
than three original seconds. This supersedes unrestricted exponential catch-up.


## 2026-11-15 — Central liquid blot bursts to reveal the menu

Owner replaces post-ENTER glyph flights: glass labyla gathers into one smooth
SDF-unioned central blot over1.3s, holds .35s, then bursts into a brief flash,
eight fading droplets and an outward noise-bent wave. The same per-pixel wave
mask reveals fixed menu cards including text/shadows/rims and dims backdrop to
its existing .45 gain behind the front. Remove six-letter flight runtime and
its orphan uniforms/imports; preserve historical helpers/tests. Current menu
card bounds/colours/expansion/navigation stay unchanged. Release glyph textures
and enable native menu buttons only after the wave clears the farthest corner.
Use current renderer/clock, pause hidden tabs, skip to menu under reduced motion.
No added target/texture/dependency. Intro scroll, final latch and attention stay.


## 2026-11-15 — Direct wave wipe to the ready menu

Owner rejects blot/burst choreography. ENTER immediately starts the original
noise-bent reveal front at .55 speed, matching ENTER reveal. Composite the
unchanged outgoing intro with a fully prepared menu using one per-pixel mask.
Outgoing labyla/ENTER remain ahead of the front; behind it, cards are already
in final geometry and background is dimmed. No gather, explosion, droplets,
flights, card construction or global outgoing-text fade. readyMenu is shared
by the incoming composition and final ready state. Unlock menu input/release
glyph masks only when the wave exits every corner; reduced motion skips to
ready. Preserve scroll/attention/ambient optics and section navigation. This
supersedes the interrupted blot trial above. No extra render target/dependency.


## 2026-11-15 — Restore labyla flights and smooth background dimming

Owner restores the earlier post-ENTER animation. Restore original six-glyph
flight/drop-to-card SDF and its position/shape uniforms from the prior source;
six letters travel directly into four cards and unfold with original timing.
Restore ENTER evaporation and .65s global title/background crossfade after
TRANSITION_SECONDS. Retain current .90/.39 backdrop gains/reflections, watery
intro lettering, scroll smoothing/1x cap, final latch and attention pulse. Remove
the trial menu wave clock/helper/test and blot/explosion path. Reduced motion
completes directly to ready menu. Existing card style/navigation preserved.
