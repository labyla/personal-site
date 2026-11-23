# Project brief

## 2026-11-23 — Chapter banners

The four chapters open with a large title under the corresponding menu
card's three fine-lined waves. The waves reach both screen edges. On entry from
the menu the cards disappear first, then the title appears on the waves,
followed by the glass background panels.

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
original sizing and activation remain; Kinetic Distortion material is described below.

Current backdrop (2026-11-10): intro and menu use slightly brighter white interactive
procedural waves rotated 90 degrees into vertical ribbons; aurora/beams are inactive. Content routes retain selected-colour flutes.

Current cards (2026-11-10): four cards use the former aurora/Cinematic Light Beams effect in their individual purple/navy/grey palettes. Wave-card source is preserved inactive. Geometry, typography, intro, expansion and accessible controls remain.


## Summary

Build labyla's personal site incrementally. The active experience is a silent glass-text loader, an assembling transition and a black interactive fluted-glass background.

## Users and need

- Owner: labyla, refining loading and transition choreography before adding page content.
- Visitors: watch loading finish cleanly, then see the assembled interactive background.

## Outcomes

- Remove all sound code, synthesis, controls and audio-specific tests.
- Wait for window load, font readiness and the background's first rendered frame.
- Always play at least one entire loading cycle. If resources are late, repeat; once ready, wait until the current cycle ends and all delayed lines are out of view.
- Retain rounded glass labyla and six cyan/deep-teal loading lines.
- Assemble fully illuminated glass sections from the upper-left with staggered braking. Keep labyla above the panels through the whole assembly.
- After assembly, keep original-size glass labyla in front. Panels fade fully to zero over 1.2s without stopping at 50%.
- Only after panels are fully dark, reveal a smoothly antialiased separate ENTER behind labyla, 12% larger in bounds, in graphite/silver with travelling metallic reflections and local silhouette deformation. Hover/focus increases the wave effect while retaining readability; foreground labyla keeps its size and uses translucent silver glass.
- On activation, rear ENTER evaporates over 0.55s while the six labyla letters immediately depart last-to-first, 100ms apart, along right/down/left arcs. The first two continue upwards: one unfolds into the restored empty top menu, the other into a wide empty information block beneath it with its icon fixed in the top-left corner. Four controls remain centered at the bottom.
- Retain compact lenses, speed-driven stretch, late opening, muted-gray icons and short settling. Keep the small controls' matte glass styling and weak glow. Bottom-control flights take 2.1s each; the first two take 3.2s, unfold over 0.85s and settle for 0.4s. The complete transition takes 4.55s. No capsule or reverse text morph is rendered.
- Moving letters/buttons leave the same persistent cyan/deep-teal fluid trails as the cursor. Enable cursor interaction and flute drift only after all flights and settling finish; trails advect and decay after movement stops.
- Preserve responsive layouts without scrollbars.

## Scope

Included: loading lifecycle, transition and interactive background in Next.js + TypeScript/Docker. The existing pink/purple Prisma components remain preserved and unmounted. Navigation destinations and links, personal content, CMS, backend, analytics and hosting are deferred.

## Constraints

Branch codex/site-rebuild. Use Docker and the internal browser; no Chrome DevTools MCP. No video or external runtime models/media/fonts. No data collection.

## Open questions

Owner review of extended button flights and menu/information-block unfolding. Content and hosting remain undecided.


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


## 2026-11-07 — Original Labyla Wide typeface

Owner requested a custom font inspired by the supplied heavy, wide P/R/O reference and confirmed uppercase A–Z, true lowercase a–z, digits and basic punctuation. Labyla Wide Black v1 includes all 95 printable ASCII characters as local TTF/WOFF2 assets, editable geometric source and a specimen. ENTER uses it; the foreground wordmark retains Arial. Preserve the custom face's aspect ratio inside the previous 112% maximum envelope instead of independently stretching its width and height. This supersedes the exact Druk asset request and its pending-file blocker.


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


## 2026-11-08 — Performance pass

Owner requests substantial optimization after loss of smoothness. Keep current
visual choreography and controls while removing repeated GPU beam work, completed
flight/layout work, idle DOM mutations and inactive background allocations.
Bound fullscreen/mask resolution on large displays, free intro resources after
entry, pause hidden rendering and stop idle rendering under reduced motion.
Preserved old assets remain available. Verification and measured results are
recorded in the latest PROGRESS/HANDOFF entry.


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


## 2026-11-10 — Kinetic Distortion ENTER

Owner requested the attached graphite/silver references while preserving current
ENTER/labyla bounds, placement and navigation. Use programmatic mask deformation
and metallic shading in the existing Three.js canvas. A shared screen-space
sheet field drives the existing vertical backdrop ribbons, the actual ENTER
silhouette, its reflections and foreground glass refraction. Smooth pointer
proximity and existing hover/focus spring intensify the effect. Keep Arial 600
ENTER, Arial 500 labyla, 120%/112% rear bounds, mobile stacking, loader and flights.
No added assets, dependencies or render passes. Reduced motion freezes the field.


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
