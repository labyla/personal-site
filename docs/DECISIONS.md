# Decision log

## 2026-11-23 — Reuse carousel waves in chapter banners

Use the carousel ribbon code and palette in the four section banners. All
three ribbon fields cross above the title and reach the viewport edges. The
transition from a card preserves the live waves, reveals the chapter title
and then assembles the background flutes.
Keep the title and wave origin centred during entry and blur only the
glass in a feathered region around the ribbons.
Let the ribbons refract the blurred glass and cast local reflections.
Remove the sticky navigation and on-page carousel return button while the
next navigation treatment is pending.

## 2026-11-23 — Use the carousel lens for the ENTER portal

The expanding ENTER reveal uses the carousel edge lens's optical profile,
with distortion along the wave normal and the existing lilac crest. The
same WebGL pass shows the ready carousel as the portal opens.
The portal accelerates inward compression across a wider area, holds at
its peak and releases as a single centre flash and faster outward wave.
The reduced-motion path opens the menu immediately.
During the inward pull, the same lens scatters the backdrop to the edges.
The wordmark returns to focus at release and the revealed menu sharpens as
the wordmark fades.
The wordmark fades with its neutral outline. The menu reveal uses a Gaussian
filter instead of coarse mip levels for its overall focus blur.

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


## 2026-11-01 — Restart the personal site from a clean harness

The owner requested rebuilding the personal site from scratch, recreating `codex/site-rebuild` without its previous contents or commit ancestry, and using `https://github.com/labyla/get-that-quick` as the harness. Import source commit `ab1d83ab72e1da97499f9a5bfcc2f8efa4a99c1b` without its Git history. Keep other branches unchanged. No application implementation is part of this step.

## 2026-11-01 — First slice: Prisma background only

The owner requested copying the interactive background from https://tryprisma.xyz/ across the full page, with no other site content. Reuse the public effect composition and parameters through the published `shaders` package: Swirl, orange ChromaFlow, FlutedGlass, and FilmGrain. Do not depend on Prisma's assets or APIs at runtime.

## 2026-11-01 — Next.js + TypeScript

The owner selected Next.js + TypeScript over a minimal HTML/JavaScript page as the foundation for further site development. Use App Router and a client-only shader component. Docker and internal-browser checks follow the supplied repository instructions.

## Open decisions

Future content, CMS, storage, and hosting remain undecided. This step creates a local development baseline.

## 2026-11-01 — Pink and purple palette preview

The owner requested previewing the existing glass background with light pink instead of white and purple instead of orange, using an attached palette reference. Use light pink `#e8b0ff` / `#dba0f5` for the swirl and base, and purple `#8950ff` for all flow directions. Match the static CSS fallback to the pink palette. Keep the motion and glass parameters unchanged.

## 2026-11-01 — Editable glass-X intro, background temporarily disabled

The owner requested recreating the composition at https://liquidglassdesign.com/gallery/x-logo-liquid-glass-animation, looping it indefinitely, and disabling the current background until the intro is refined. After learning that the reference is a rendered video, the owner explicitly chose recreation in code so that form, material, and animation can be changed. Use a procedural Three.js scene, retain the existing background components, and mount only the intro on the home page. No automatic transition is included yet. The source is credited to Dmitry Lepisov; visual fidelity remains subject to owner review.

## 2026-11-02 — Staggered stripe braking, hold, and acceleration

The owner corrected the reference motion: each line approaches at maximum speed, decelerates toward a stop near the centre at a different time, holds, then accelerates away symmetrically. Replace the shared constant-speed shift with individual trajectories. Preserve the existing travel direction and central stripe formation. Initial timing within the existing 2.933333-second loop: 0.34 approach, 0.16 hold, 0.34 departure, 0.16 off-screen reset, with 0.035-cycle delays between adjacent stripes. The current reference video could not be replayed (gallery/media connection failure); this implementation follows the owner's explicit four-stage description rather than claiming a measured timing match.

## 2026-11-02 — Six reversed stripes with soft edges and full-frame travel

The owner requested bottom-left to top-right motion, six lines instead of nine, smoothly blurred edges on both sides, and no disappearance before the screen corners. Mirror both the trajectories and resting order, keep the approved braking/hold/acceleration timing, widen the symmetric lateral edge transition, and remove the fixed diagonal ribbon mask that caused premature fading. Loop resets still occur beyond the viewport.

## 2026-11-02 — Sharp centre, blurred perimeter

The owner clarified that stripe blur should disappear smoothly toward the centre of the screen and increase near its edges. Interpolate the lateral edge softness by distance from the centre in normalized screen coordinates, retaining stripe width, colour, count, motion, and full-frame travel.

## 2026-11-02 — Equal per-stripe sharpness, tighter spacing, steeper speed curve

The owner clarified that every stripe must have the same sharp middle and blurred ends, including the outer stripes. The previous radial screen-distance rule was incorrect. Use only the coordinate along the stripes (`x - y`) for softness; the perpendicular coordinate (`x + y`) controls stripe placement. Reduce resting pitch from 1.25 to 0.95 units. Scale the cubic displacement coefficient by 1.8 for a steeper parabolic speed curve, retaining the existing zero-speed start, holds, staggering, and mirrored approach/departure.

## 2026-11-02 — Responsive liquid-glass pseudonym

The owner approved the stripe work and requested replacing the X with lowercase `labyla`, using https://kube.io/blog/liquid-glass-css-svg/ as the glass reference. Apply refraction and edge highlights in the existing Three.js scene; retain approved stripe geometry, motion, and focus code. Use locally bundled Helvetiker Bold glyph outlines, with their embedded licence, and beveled transmissive lettering. At widths below 640 px stack upright letters top to bottom; otherwise use a horizontal baseline. Fit the wordmark to the viewport on every resize.

## 2026-11-02 — Black serif wordmark beneath frosted glass stripes

The owner changed the concept to a black background with flat labyla lettering like the attached heavy high-contrast serif reference. Move liquid glass to the six foreground stripes with slight frost and subtle glowing rims. Retain approved motion and responsive orientation. Locally bundled OFL Bodoni Moda at weight 900 visually approximates the reference; it is not an exact font identification. Replace physical text geometry with a Canvas2D texture and a fullscreen refraction shader. Remove the now-unused Helvetiker asset created for the superseded text.

## 2026-11-02 — Bencho optics, Prisma font and full glass coverage

The owner requested Bencho glass-bubble styling, Prisma’s font, and glass covering the complete word. Inspected Bencho preview and published optical notes: centre magnification, outward bevel refraction with a 2.4-power profile, chromatic fringe, directional rim and shadow. Adapt these to stripes. Prisma h1 computed font is Arial, Helvetica, sans-serif at weight 500; use system Arial 500 and remove superseded Bodoni assets. Reduce word size and fit its diagonal footprint within the glass band. Increase to ten stripes, with slightly overlapping full glass masks. Retain cubic motion, cycle, pitch, direction and hold duration; reduce adjacent delay to 0.015 cycles so all ten share a central hold. Transparent glass coverage keeps text visible through refraction rather than hiding it opaquely.

## 2026-11-02 — Glass text in front of restored white stripes

The owner requested moving the current liquid-glass style from the stripes to labyla and putting white lines behind it, with their earlier count and spacing. Restore six lines, 0.95 pitch, 0.475 width and original 0.035-cycle stagger. Keep current Arial 500, text size and responsive orientation while removing the superseded full-band word fitting. Apply bevel refraction, slight frost, chromatic fringe and rim light inside a sharp glyph mask, using a softened glyph mask for optical normals. This supersedes ten foreground glass lines and the shared-hold coverage requirement.

## 2026-11-02 — Specified Bencho optics and spectral transmitted light

The owner requested the full Bencho glass-bubble style at Size 230, Bend 100, Fringe 40, Corner 0 and dark theme, plus line colours that produce highlights like the attached multicolour glass image. Inspected the actual published shader and controls in the internal browser. Match its optical equations and normalized values (bend 1.0, fringe 0.4), dark lighting, magnification and shadow. Corner rounds the photo, not the lens or glyphs; no photo is present here. Replace the blurred-mask bevel approximation with packed signed glyph distance and smoothed contour normals. Use saturated along-line spectral gradients. Preserve Arial, responsive word size, six-line geometry and motion. The material is transferred to the existing text silhouette; this is not a claim of pixel-identical round-lens output with a different background.

## 2026-11-02 — Cyan gradient and rounded lettering

The owner requested the line gradient from the attached cyan/deep-blue-green image and rounded edges throughout the glass text. Replace the spectrum palette with a smooth bright-cyan to deep-teal gradient along the lines. Preserve the current glyph proportions and round their contours using a round-join outline plus small blur/threshold mask smoothing, including inner joins. Rebuild signed distance from that rounded silhouette so refraction and rims follow it. Retain Bencho optics, six-line motion and responsive orientation.

## 2026-11-02 — Remove refraction folds and pixel stair steps

The owner reported interior breaks and pixelated rims with close-up screenshots. The normalized signed-distance gradient changes direction at a thin stroke's medial axis, while the 41.4px reference bevel still applies a large displacement there. Separate surface slope from contour distance: use a smooth Gaussian glyph height field, derive a 3D normal with positive Z, and use its XY component for displacement and light. It continuously approaches zero at stroke centres. Keep distance for rim/bevel/shadow; filter it slightly for lighting, rasterize glyph masks at 2x, allow renderer DPR up to 2, and antialias compressed stripe samples via screen derivatives. Preserve silhouette, palette, layout and choreography. This is a necessary adaptation of round-lens optics to thin glyph strokes.

## 2026-11-02 — Synthesized arrival/departure sounds

The owner requested Bencho boot on line arrival and step on departure. The Download Boot action opened a Pro upgrade gate. Asked about source choice; owner explicitly selected similar sounds synthesized in code without Bencho Pro. Author original PCM approximations, not copied WAV or gated code. Sync arrival to each line's stop at local phase 0.34 and departure to 0.5. Add a compact accessible enable/mute toggle, initially off, to satisfy browser gesture requirements and let the visitor silence repeating effects. Generate buffers locally; retain visual timing and composition. Public Step description is 311ms/227Hz and Boot is 360ms/291Hz. Exact timbre fidelity is not claimed.

## 2026-11-02 — Silent resource loader and assembling black background

The owner removed audio entirely and made the intro a real loader: at least one full cycle, repeat while resources load, then finish the current cycle with every line off-screen. Gate readiness on window load, fonts and the main renderer's first frame. Non-wrapping line time handles the final delayed stripe without spawning the next first line.

Interpret the reference blocks as diagonal fluted-glass sections. Twelve panels fly from the upper-left with staggered cubic braking, then remain as a black background with cyan/deep-teal hover light. Use a separate shader in the established Three.js stack for actual panel translation; preserve the old pink/purple shaders-based Prisma components. Initial timings are about 2.977 seconds per full loader cycle and 1.975 seconds for assembly. There is no personal page content yet; no content was invented.

## 2026-11-02 — Retained text, illuminated assembly and shared evaporation

The owner requested keeping labyla until the panel-arrival animation ends, lighting every arriving panel as if hovered everywhere, then fading the light and text out simultaneously. Keep GlassIntro mounted as a transparent glyph-only overlay after its complete loading cycle. Illuminate all panels throughout the 1.975s assembly. Use one shared smoothstep value over the following 1.2s for panel light and text alpha; unmount text only after both reach zero. Enable ordinary local hover light afterward. No content is added in this slice.

## 2026-11-02 — Continuous rendering and retained transition optics

The owner reported loader stalls, a pre-assembly flash and lost text glass. Use one opaque WebGL renderer and clock for all stages. Prewarm panel and glyph paths before the loading clock, skip hidden panel frames during loading, and restrict expensive glyph sampling to its vicinity. During assembly/fade, render panels into a texture and refract that live image inside the unchanged glyph material. Preserve approved choreography and shared light/text fade. This replaces the previous transparent two-canvas overlay.

## 2026-11-02 — Persistent flow and autonomous glass motion

The owner reported an external dotted contour around Chrome text and clarified that panels should retain Prisma's cursor trails and autonomous animation. Remove the glyph shader's hard distance cutoff, filter the immediate contour only, and disable numerical texture mipmaps. Port ChromaFlow's velocity/advection/decay model from the installed shaders 4.0.6 dependency into the existing Three.js renderer (momentum 13/radius 3.5), adapting density visibility for cyan on black. Restore rounded cubic flute refraction and 0.15-cell/s drift after the synchronized fade. Keep assembly, palette, loader timing, one canvas and text optics.


## 2026-11-03 — Liquid letters become an empty fixed menu

The owner replaced text disappearance with simultaneous melting of all six letters into a fixed horizontal glass menu. Upward motion starts gently, accelerates with quadratic speed growth, brakes near the top and spreads into the menu. Preserve transparency and panel refraction, use soft diffuse cyan light without an opaque tint or bright outline, and give the menu slight frost. Narrow screens retain vertical initial letters and the same horizontal destination. The owner explicitly requested a placeholder without menu items or links.

Implement in the existing Three.js shader: warped glyph distances, capsule morphs and smooth union, rather than importing a Remotion/Framer runtime. RemotionUI documents blur/threshold goo as the source principle; the Framer marketplace page was available, but its linked preview could not be fetched. Local tuning: 3.2s morph after assembly, 2.4s panel dimming, max 720x56px menu with 20px top and minimum 16px side gaps. This supersedes the shared text/light fade decision. Menu content and hosting remain undecided.


## 2026-11-03 — Loose shared blot and full-width arrival

The owner approved making both melting letters and the combined mass loose and asymmetric like the supplied blot reference. Merge letters concurrently with the onset of movement, and flow into the whole menu width instead of collecting at the centre before expanding sideways. Preserve the existing glass material and acceleration/braking. Implement a shared connected envelope with moving lobes and indentations, an early glyph-to-envelope blend (first 12% of the 3.2s morph), width growth throughout flight and final smoothing from 72%. No detached droplets or new menu items were requested.


## 2026-11-03 — Staggered catch-up into the b seed

The owner replaced simultaneous melting with the corrected order b → y → first a → second l → first l → final a, corresponding to positions 3 → 4 → 2 → 5 → 1 → 6 in labyla. The shared loose mass starts with b. Each later letter begins later, travels faster and flows into the growing mass en route. Preserve the existing irregular glass contour and full-width menu arrival. Local tuning: 160ms start offsets; follower movement durations shorten by 80ms per rank; all meet before the final menu smoothing. Future meeting positions avoid downward detours for upper letters on narrow screens. This supersedes simultaneous-melt requirements in earlier entries.


## 2026-11-03 — Continuous fast flow, overlapping menu and vertical order

The owner requested removing intermediate braking and waiting for full collection. Keep only final pool braking near the menu; the last 2–3 letters should flow into the already formed menu. The owner also specified strictly top-to-bottom order (positions 1–6) in vertical mode. Wide-screen order stays 3 → 4 → 2 → 5 → 1 → 6. The pool starts at the first letter in the active order (b horizontally, top l vertically).

Local tuning: reduce overall morph from 3.2s to 2.6s, complete the menu at 70%, and absorb the last three followers at 78/86/94%. Followers use quadratic displacement without individual braking; the pool accelerates through 80% of its flight, then brakes only at final arrival. Start offsets are 260ms with successively shorter follower travel. Smooth pool-area contributions and a common centre for blending mass/menu avoid size pulses and contour collapse. Existing glass optics, blank menu, loader and panel assembly are preserved. This supersedes earlier requirements to merge all letters before final menu formation and use the b order vertically.


## 2026-11-03 — Revert full-width sheets

At the owner’s request, revert only the latest full-width sheet and shortened-interval change. Restore compact liquid followers, 260ms start offsets and 78/86/94% late arrivals. Preserve the preceding 2.6s continuous flow, early menu formation and top-to-bottom vertical order.


## 2026-11-03 — Closer starts and bounded local spread

After reverting full-width sheets, the owner requested smaller start intervals and only slight lateral spreading when a letter flows into the menu, staying within its width. Use 156ms starts instead of 260ms. Retain compact followers, desktop custom order, vertical top-to-bottom order, 2.6s duration and accelerating motion. Gate widening/flattening to the final approach and cap it by available side space; constrain the joined silhouette at the menu side limits. Followers arrive at 65/68/71/74/77%, preserving shorter catch-up durations and three arrivals after menu formation. Full-width sheets remain reverted.


## 2026-11-03 — Exact 120ms start interval

The owner selected 120ms between letter starts. Derive normalized progress from 0.12 / MORPH_SECONDS; retain the existing arrival times, orders, 2.6s morph and bounded local spreading.


## 2026-11-03 — Exact 100ms start interval

The owner reduced the start interval from 120ms to 100ms. Use 0.1 / MORPH_SECONDS; preserve all other timing, ordering and glass behavior.


## 2026-11-03 — Elastic Liquid Glass contact

After reviewing Chan Karunamuni's Liquid Glass animation (https://x.com/chan_k/status/1932185261162766459), the owner requested trying similar motion for the text-to-menu transition. Adapt the observed directed stretching, short rounded necks, local relaxation and damped overshoot to letter absorption. Preserve 100ms starts, both layout orders, the 2.6s timeline, early empty menu and late arrivals. Replace continuous contour waves with travel-aligned glyph deformation and distance-gated meniscus connections. Keep the existing shader and material; no physical-simulation dependency. Tuning values are a first local interpretation for owner review, not measured Apple spring parameters. This supersedes the earlier continuous loose-lobe and sideways-spread geometry requirements.


## 2026-11-04 — Six independent glass balls

The owner approved replacing the upper menu with six separate glass balls inspired by the supplied circular glass controls. Reverse the letter order in both layouts: last-to-first horizontally and bottom-to-top vertically. Each glyph starts moving while melting, follows the drawn broad arc right/down/left, and finishes in a bottom row. Fill the row left-to-right in arrival order; use arbitrary white icons for now. No navigation destinations are invented. Keep the loader, panel assembly, 100ms starts and 2.6s morph; tune individual flights to 2.1s. This supersedes the shared upper-menu, absorption and contact-recoil geometry.


## 2026-11-04 — Loading-line speed and jelly arrival

The owner requested copying the loading lines' speed changes to the travelling objects and adding a jelly-like bounce at their destinations. Share the existing cubic movement function; combine departure acceleration and mirrored approach braking without the loading loop's central hold. On arrival, apply 0.7s of independently timed damped horizontal squash and reciprocal vertical stretch to each ball, including its glass shading and icon. Keep flights at 2.1s each and 100ms starts; finish ready after the final bounce, at 3.3s from morph start.


## 2026-11-04 — Reference-style letter contraction and lens opening

The owner requested applying the reviewed Chan Karunamuni Liquid Glass effects to the current letter animations. Keep six independent balls, reverse order, 100ms starts, 2.1s flights, the 2.6s overall morph and existing trajectories. Each glyph gathers into a compact lens, travels with speed-dependent stretch, and opens near arrival. Replace the previous 0.7s repeated jelly bounce with a 0.4s size overshoot/smaller rebound and gentle glass squash. Reveal/resolve icons separately without distorting them with the shell. Derive broad reflection and refraction from the evolving surface rather than adding independent circular highlights. No joining bridges are introduced for intentionally separate buttons. Values adapt the reference; they are not recovered Apple parameters.


## 2026-11-04 — Use the removed menu material on the buttons

The owner rejected the current button appearance and requested the removed menu's design. Restore its exact glass-material block from commit 07c88c6: 16px surface-slope falloff, existing refraction/fringe, five-sample frost, soft cyan rim/glow and shadow. Remove the newer broad spherical reflection. Keep the six circular silhouettes, icons, layout and reference-style letter animation. This supersedes the added broad-reflection styling, not the motion.


## 2026-11-04 — Matte buttons and muted smaller icons

The owner requested more frost, slightly smaller gray icons matching the supplied dark-gray icon reference, and a very weak diffuse button glow. Retain existing icon outlines, circle size, animation and menu-derived optics. Reduce icon scale from 0.90 to 0.74 of ball radius (about 18%), use neutral display gray 0.32, increase transmitted-background frost to 6px/90% blend with a subtle matte veil, and replace the previous cyan exponential halo with a weaker neutral/cyan 28px Gaussian falloff. This refines the restored menu material; no navigation behavior is added.


## 2026-11-04 — ENTER gateway before the bottom controls

The owner requested a new entry concept and confirmed a horizontal mobile button and panel dimming only after activation. After the existing loader and illuminated panel assembly, morph labyla into one matte glass ENTER button over 1.1s. Desktop button bounds match the measured wordmark; below 640px use a centered horizontal button (up to 320x80px). Keep panels fully lit while waiting indefinitely. ENTER has an animated turquoise/deep-teal gradient and brightens on hover/focus; a damped spring increases the glass and hit area by about 4.5%. Use the current matte button material with more frost/darkening for the large surface.

Native button activation (pointer, keyboard or touch-generated click) starts the existing 2.6s, right-to-left, 100ms-staggered bottom-control sequence, now sourced from six sections of the large button instead of glyphs. The remaining button contracts as pieces peel away; short smooth connections disappear as pieces round into lenses. Panels dim over 2.4s from activation. Keep the existing 2.1s flights, acceleration/braking, destination row, gray icons and 0.4s settling. Hover light and flute drift resume after the final arrival. No navigation destinations are invented.


## 2026-11-04 — Capsule ENTER, half-lit panels and flowing surface waves

The owner requested the supplied glass capsule shape, 50% panel dimming during the word-to-button morph and animated shimmering waves. Use full semicircular ends (corner radius equal to half the button height) while retaining responsive button dimensions. During the 1.1s entry morph, smooth panel illumination from 1 to 0.5; hold 0.5 in waiting. ENTER activation fades the remaining half to zero over the existing 2.4s. Two broad travelling wave fields modify the large button's surface normals/refraction and soft cyan caustic light, with a shared frame-time uniform. Fade the effect out as splitting begins; keep small controls, hover spring and text shimmer unchanged. This supersedes fully illuminated waiting from the earlier gateway decision.


## 2026-11-04 — Compact ENTER and hover-responsive contour glow

The owner requested reducing ENTER about twofold and adding a light contour glow that strengthens on hover like the text. Halve both previous width and height, preserving the center and capsule proportions: desktop uses half the measured wordmark bounds; mobile uses up to 160x40px. Change the wordmark morph to monotonic 1-to-0.5 source contraction so letters visibly gather into the compact button. Add a subtle cyan contour plus narrow diffuse halo using the evolving distance field. A clamped hover/focus spring value increases this glow from 1x to 1.5x. Preserve waves, matte material, 50% waiting illumination and the click-triggered six-control sequence.


## 2026-11-04 — Clickable wordmark instead of the capsule

The owner rejected the capsule and requested labyla itself as the entry control, a dark shimmering ENTER hint inside it, and the former letter-to-bottom-controls animation on activation. Retain original wordmark size and responsive orientation (horizontal desktop, upright stacked mobile); there is no word-to-capsule morph or separate glass button surface. The existing 1.1s post-assembly phase now reveals the hint and dims panels to 50%. Keep native pointer/keyboard activation, hover/focus spring, contour glow and subtle glass waves on the letters. ENTER uses a dark, softly shimmering gradient; on mobile it follows the vertical layout. Restore the original glyph glass material rather than applying the removed capsule's extra frost/darkening.

On activation, hide the hint and restore the six measured glyphs as animation sources, last-to-first with 100ms starts and the existing paths, compact lenses, late opening, gray icons and settling. Capture hover scale consistently for source contours and positions. Fade panels from 50% to zero over 2.4s. Preserve the loader, assembly, bottom control styling and ready-state interactions. Remove capsule geometry, section splitting, source-capture rectangle and obsolete capsule layout helper/test; no commit/push requested.


## 2026-11-04 — Gradient ENTER behind the unchanged wordmark

The owner requested retaining labyla while placing a slightly larger gradient ENTER behind it, stronger hover enlargement/glow and evaporation on activation. Keep the existing post-assembly 2.4s panel fade all the way to zero, without a 50% waiting stop. Keep the original labyla contour and size. Render ENTER as a separate rear layer at 112% of the wordmark bounds, with the existing cyan/deep-teal colors and animated gradient. Only rear ENTER enlarges with the hover/focus spring; add a bright diffuse cyan glow on hover. Native hit bounds follow the larger layer.

On activation, dissolve/soften and raise the rear text over 0.55s while immediately starting the existing six-letter flights from labyla. Remove the currently present labyla-to-ENTER morph and the reverse preflight delay. Rear text is included in background sampling so the foreground glass refracts it. Preserve the current pointer-flow/flute interaction start, bottom controls, timing and icon styling.


## 2026-11-04 — Lit ENTER contours and click-gated background

The owner requested contour glow on the illuminated portions of gradient ENTER both idle and hovered, and background interaction only after activation. Add a narrow signed-distance rim weighted by the same moving gradient illumination; retain the existing diffuse halo and hover amplification. Gate pointer-flow injection and autonomous flute drift with the existing splitStart activation timestamp, replacing the reveal-completion timestamp. ENTER hover/focus visuals remain available while waiting; the background becomes interactive immediately on activation, not after the flights settle.


## 2026-11-04 — Smooth ENTER, sequential reveal and button-driven flow

The owner requested fixing rippled ENTER edges, delaying its appearance until panels are completely dark, enabling background cursor interaction after the button animation, and having moving buttons affect the background like the cursor. Rasterize ENTER directly at its final display dimensions, preserve smooth coverage and filter the distance-based glow. Begin the 1.1s reveal only after assembly plus the complete 2.4s fade. Enable cursor flow and autonomous flute drift at ready (2.6s flights plus 0.4s settling). During flights feed six independent button positions/velocities into the existing fluid simulation using the same brush behavior; leave their trails to advect and decay after landing. Keep tracking inactive cursor positions so activation does not create a spurious trail. This supersedes immediate click-gated background interaction.


## 2026-11-04 — Faster pre-ENTER panel fade

The owner clarified that faster fading applies to panels before ENTER, not fluid trails. Shorten the complete panel fade from 2.4s to 1.2s. ENTER still waits for the common zero endpoint before its existing 1.1s reveal. Button/cursor trail decay and subsequent choreography remain unchanged.


## 2026-11-04 — First two buttons become page sections

The owner defined each button as an information section and requested extending the first two flights: the first becomes the previous top menu, the second unfolds into an information block with its icon retained in the top-left corner. The owner confirmed a temporarily empty wide block beneath the menu and four remaining controls at the bottom. Keep their existing muted icons and shared matte-glass rendering. Restore the previous menu geometry: width up to 720px, height 56px, 22px corners and 20px top gap. The block starts at 104px from the top, is up to 960px wide and 420px high, and shrinks to fit above the bottom controls on short screens. Its icon inset equals the source button radius so the initial circle and expanded block share their top/left bounds.

Preserve 100ms source starts and the existing first right/down arc. Extend the first two paths around the lower-left and up to their destinations over 3.2s each, then unfold over 0.85s with 0.4s final settling. The first home icon fades as the empty menu unfolds; the second icon stays at its arrival position while the block grows right/down. The other four flights keep their 2.1s duration and finish in a centered bottom row. Cursor injection and autonomous flute drift wait for the final expansion/settling (4.55s after ENTER). All moving sources keep driving the shared fluid field. No navigation behavior or content is added in this slice.


## 2026-11-05 — Shared flight into menu only

Owner requested all six buttons flying together on rounded paths and filling only the top menu. All sources now depart simultaneously, sweep right/down/left/up on neighbouring cubic lanes and converge on the menu centre. Arrivals are 60ms apart over 3.2–3.5s; every source unfolds into the same menu bounds over 0.85s, fading its icon. Final settling finishes at 4.75s, enabling cursor flow/drift. Information-block geometry and the bottom row are removed from this active sequence. ENTER, 1.2s panel fade, material and fluid trails remain.


## 2026-11-05 — Sketch trajectory and cumulative right-to-left fill

The owner supplied a sketch and clarified that the moving shapes are letters/liquid, not buttons. Removed procedural icon shader, uniforms and reveal state. All six sources start together, sweep right/below/left, then follow a broad rising curve across the top to an inlet 28px inside the menu right edge. Neighbouring arrivals are 180ms apart (3.2–4.1s). Each letter contributes one sixth of a single shared volume over 0.85s while its droplet radius shrinks. The menu right edge is fixed; its left edge advances left with a subtle settling ripple. A smooth SDF union joins drops into the common fill. No individual rectangle expansion, information block or bottom row is rendered. Final cursor/drift gate is 5.35s after ENTER.


## 2026-11-05 — Sequential liquefaction and uninterrupted acceleration

Owner requested sequential liquefaction, parabolic speed without pauses, a route just below the word and immediate per-letter menu assembly at progressively leftward destinations. Sources now start last-to-first every 0.3s with 2.8s flights. Cubic travelled distance gives quadratic speed; cached 300-segment arc-length tables per source remove control-point-dependent braking. Route floor uses the measured bottom of the word minus 32px, bounded inside the viewport. Each destination advances left by one sixth of the menu width. Deposits take 0.18s, complete before the next arrival, and contribute immediately to the shared right-anchored volume. Final interaction gate is 4.88s.


## 2026-11-06 — Original two-arc motion, vertical reflection, left-to-right menu

Owner clarified direction: right/up/left, with menu assembly left-to-right. Restore the original bottom-control two joined cubic curves and cubic departure/mirrored approach timing from commit 4afe7b2, reflecting Y vertically. Only the final destinations/landing level adapt to the menu. Restore individual flights to 2.1s and starts to 100ms last-to-first. Remove the later arc-length cache and sketch-loop path. Keep per-letter volume deposits, now at progressively rightward menu segments with a fixed left boundary and a rippling right front. Absorption remains 0.18s; final background interaction starts at 3.18s. No icons or information block.


## 2026-11-07 — Custom English display font

The owner chose creating an original font inspired by the attached image instead of obtaining Druk Wide Super, and confirmed A–Z, a–z, digits and basic punctuation. Working name: Labyla Wide Black. Create geometric outlines directly, without commercial font source files. Ship all printable ASCII characters in TTF and self-hosted WOFF2 plus the editable Python generator and visual proof. Keep one display weight (900); Cyrillic and additional styles are outside this request. Apply the face only to ENTER, retaining existing gradient, glow and activation. A uniform fit preserves the wide outlines within the existing maximum text bounds; the native hit area follows the fitted glyph bounds.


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


## 2026-11-07 — Retain Roph Regular/Bold preview assets

Owner requested extracting both preview faces and explicitly replacing the existing
Regular OTF. Save the exact decoded OTFs and lossless WOFF2 conversions in public/fonts;
retain all preview glyphs and layout tables. This request changes stored assets only.
Source and verification details: assets/fonts/roph.md.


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


## 2026-11-08 — Optimize the existing visual experience

Owner reports stuttering and requests substantial optimization and removal of
unnecessary work. Preserve the current loader, Roph ENTER, letter births,
six-photo accordion, navy/purple accents and dark beams. Preserve previously
retained background/font sources; exclude disabled resources from active work.

Cache beams in a half-CSS-resolution target and retain full-resolution original
optics only where they affect the result (panel shoulders/births). Bound the
fullscreen framebuffer to approximately 1080p, DPR <=2, and glyph masks to
approximately 4.19M pixels; HTML typography remains native-resolution. This trades
some shader sharpness on very large/Retina displays for bounded fill/memory use.
Free intro masks after ready; stop completed flight calculations and unchanged
DOM writes. Pause hidden-tab clocks/rendering and idle reduced-motion rendering.
No broader redesign, dependency changes, deletion of preserved assets or hosting
changes are part of this request.


## 2026-11-08 — Replace first panel image

Owner supplied the purple hooded portrait and requested replacing the first
image. Apply it only to ABOUT ME. Keep the attachment unchanged at 941x1672,
using proportional cover fitting and a separate native-resolution texture rather
than stretching/downsampling it into the reference atlas. Panels 2–6 retain their
previous photos; preserve existing hover/refraction/glow and responsive geometry.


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

## 2026-11-09 — Waves replace aurora outside content routes

Owner requested similar but dimmer interactive waves on non-content pages and
removal of aurora. Apply to intro/loading/ENTER/menu via the existing backdrop
texture, reusing analytic card ribbons, pointer smoothing and reduced-motion
clock. Keep section page flutes and transition choreography unchanged. Retain
half-resolution rendering and cache unchanged frames; preserve old source inactive.

## 2026-11-10 — Neutral white backdrop waves

Owner requested white, slightly brighter background waves. Replace coloured
ribbon weights with neutral vec3(.65); preserve .35 texture sampling, animation,
pointer response, card colours and content-page backgrounds.

## 2026-11-10 — ENTER matches card headings

Owner requested the same font as menu blocks. Use Arial / 600 for both ENTER
measurement/rasterization and font readiness, matching the title atlas. Preserve
existing bounds, glass shading, hover and activation. Custom font assets remain.

## 2026-11-10 — Reveal content during panel dimming

Owner requested simultaneous content appearance and panel dimming. Remove the
separate content-in phase. After cover, reveal content with a 1.2s opacity fade
while assembled panels dim over 1.2s; then release transition input/focus gating.
Keep return choreography and reduced motion. ENTER already matches the menu
atlas (Arial / 600), so no further font change is needed.

## 2026-11-10 — Interactive menu throughout panel return

Owner requested ordinary cursor during navigation and menu input from the start
of reverse animation. Replace progress cursor with default. Keep menu outside
content inert gate during fade-out/return-covered/uncover; uncover overlay passes
pointer input while remaining visually above it. Restore menu focus at return
start, without stealing a later selection at completion. Permit card activation
to supersede a return; ignore a late root-route arrival from that return while
new outgoing cover is pending. Outgoing transitions still block duplicate input.

## 2026-11-10 — Vertical backdrop waves

Owner requested rotating only background waves by 90 degrees. Rotate shader UV
and normalized pointer coordinates together, preserving cursor alignment, white
colour, brightness and timing. Card waves and content-page flutes stay unchanged.


## 2026-11-10 — Graphite/silver Kinetic Distortion intro

Owner explicitly requested the attached metallic references, true animated
deformation, pointer-local waves, restrained silver glass labyla and unchanged
text geometry/entry behavior. Use the current Three.js mask/SDF pipeline and a
shared GLSL surface with the vertical background waves. Preserve typography,
120%/112% rear bounds, mobile stacking, hover scale and all transition timings.
Use no static lettering image, added dependency or extra render pass. The shared
clock respects reduced motion. This supersedes the previous cyan ENTER material.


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


## 2026-11-10 — Reuse former aurora inside menu cards

Owner requested a trial replacing menu-card waves with the earlier aurora
background. Repository evidence identifies this as the retained Cinematic Light
Beams effect. Reuse its exact gradient/difference/blur/mask optics as shared GLSL,
with card-local coordinates and existing per-card colours. Preserve wave-panel.ts
inactive for comparison; keep intro backdrop/ENTER, section backgrounds, labels,
geometry and navigation. No new dependency, texture or render pass.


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

## 2026-11-20 — Dim inactive carousel headings

Owner requests strongly muted side-panel text and normal text on the main panel.
The wave shader now scales heading coverage from8% off-centre to100% at centre,
using a smoothstep of the actual animated panel position. Dragging and snapping
therefore fade text continuously without hover restoring side-title brightness.
Only lettering coverage changes; ribbons and the side lens retain their levels.

## 2026-11-20 — Reveal the ready menu through labyla

ENTER fades the finished carousel into the labyla glyphs first. The silver
contours then move outward with the expanding glyphs, joining into a single
front that fills the viewport. The full transition lasts 1.65 seconds. Reduced
motion opens the finished menu immediately. Side-lens displacement and texture
sampling now join smoothly at the edge of the central zone to remove the seam.
During expansion, the mask softens into a refracting wave with a silver crest, a diffuse halo and a weaker trailing pulse.

## 2026-11-20 — Lilac reveal wave and vertical mobile carousel

ENTER sends the intro's expanding, refracting wave across the ready menu
with a lilac crest. The glass wordmark stays in place until the wave clears
the screen, then fades over 0.65 seconds. Reduced motion enters immediately.
Menu cards scroll top to bottom below 640 pixels, with drag, snapping and
optical distortion along that axis. Desktop uses the horizontal carousel.

## 2026-11-20 — Idle carousel playback

The ready carousel starts or resumes autoplay after 1.5 seconds without
manual input. Automatic steps take 1.5 seconds on the current layout axis,
with a one-second pause between steps.
Manual wheel, drag and keyboard navigation defer the next step. Pointer
movement alone does not defer playback. Playback pauses for
keyboard focus, active drags, hidden tabs and reduced motion.

## 2026-11-20 — Shared menu waves behind liquid glass

The menu draws one continuous procedural ribbon field across the screen.
Transparent cards amplify this field and refract it along their bevels.
The field keeps the original wave scale and section palette under a centred
card. Wave phase, background tint and glass lighting transition together
using the animated carousel position, including at the loop.
