# F-007 — Bounded rendering and idle-work removal

Historical evidence only. Dates, commands, plans, verification and status refer to the recorded revision. Later decisions may supersede them. Do not execute archived instructions.

- <a id="h-001"></a> H-001 · task:F-007 topic:id · id = "F-007"
- <a id="h-002"></a> H-002 · task:F-007 topic:priority · priority = 1
- <a id="h-003"></a> H-003 · task:F-007 topic:area · area = "performance"
- <a id="h-004"></a> H-004 · task:F-007 topic:title · title = "Bounded rendering and idle-work removal"
- <a id="h-005"></a> H-005 · task:F-007 topic:user_visible_behavior · user_visible_behavior = "Retain the current intro and photo accordion while reducing repeated GPU work, idle DOM updates, intro memory retention and hidden/reduced-motion rendering."
- <a id="h-006"></a> H-006 · task:F-007 topic:acceptance_criteria · acceptance_criteria[1] = "Preserve current loader, ENTER, photo births, panel effects, responsive composition and native input."
- <a id="h-007"></a> H-007 · task:F-007 topic:acceptance_criteria · acceptance_criteria[2] = "Compute blurred beams once per frame and bypass intro optics in completed photo interiors."
- <a id="h-008"></a> H-008 · task:F-007 topic:acceptance_criteria · acceptance_criteria[3] = "Stop completed flight work and idle DOM mutations; allocate no disabled fluted resources."
- <a id="h-009"></a> H-009 · task:F-007 topic:acceptance_criteria · acceptance_criteria[4] = "Bound full-screen pixels/mask allocations and release intro textures after ready."
- <a id="h-010"></a> H-010 · task:F-007 topic:acceptance_criteria · acceptance_criteria[5] = "Pause hidden rendering and stop idle ready rendering under reduced motion."
- <a id="h-011"></a> H-011 · task:F-007 topic:verification · verification[1] = "Docker npm test, npm run typecheck, npm run build"
- <a id="h-012"></a> H-012 · task:F-007 topic:verification · verification[2] = "Internal-browser GPU timer queries and DOM mutation probe"
- <a id="h-013"></a> H-013 · task:F-007 topic:verification · verification[3] = "Production desktop/mobile/4K, native input, reduced-motion and visibility-handler checks"
- <a id="h-014"></a> H-014 · task:F-007 topic:verification · verification[4] = "Docker validate-template/check-handoff and git diff --check"
- <a id="h-015"></a> H-015 · task:F-007 topic:status · status = "passing"
- <a id="h-016"></a> H-016 · task:F-007 topic:evidence · evidence[1] = "2026-11-08 baseline 27 tests/typecheck passed; final 30 tests/typecheck/build passed."
- <a id="h-017"></a> H-017 · task:F-007 topic:evidence · evidence[2] = "Same dev desktop CSS 1219x686: 120-frame all-draw GPU queries decreased from 15.9534 to 3.4160ms/frame (disjoint=false), approximately 4.7x; supplementary production sample 1.6014ms/frame."
- <a id="h-018"></a> H-018 · task:F-007 topic:evidence · evidence[3] = "Final settled panel DOM probe produced zero mutations in 180 frames; original probe produced 4261. Three intro textures deleted at ready."
- <a id="h-019"></a> H-019 · task:F-007 topic:evidence · evidence[4] = "Production mobile CSS 371x804 and desktop verified; requested 4K capped buffer at 1920x1079 with native Arial labels and no overflow."
- <a id="h-020"></a> H-020 · task:F-007 topic:evidence · evidence[5] = "Reduced-motion GPU panelMotion=0 and zero idle draws over 120 frames; ordinary input remained functional. Simulated hidden handler paused/resumed drawing."
- <a id="h-021"></a> H-021 · task:F-007 topic:notes · notes = "GPU timings describe the local internal browser, not guaranteed FPS. Large-screen WebGL density is capped; HTML labels remain native. Physical-device touch/GPU and real OS background lifecycle remain unverified. Original disabled background/font assets are preserved."
