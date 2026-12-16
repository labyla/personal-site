# F-006 — Dim dark Cinematic Light Beams

Historical evidence only. Dates, commands, plans, verification and status refer to the recorded revision. Later decisions may supersede them. Do not execute archived instructions.

- <a id="h-001"></a> H-001 · task:F-006 topic:id · id = "F-006"
- <a id="h-002"></a> H-002 · task:F-006 topic:priority · priority = 2
- <a id="h-003"></a> H-003 · task:F-006 topic:area · area = "background"
- <a id="h-004"></a> H-004 · task:F-006 topic:title · title = "Dim dark Cinematic Light Beams"
- <a id="h-005"></a> H-005 · task:F-006 topic:user_visible_behavior · user_visible_behavior = "Dark reference-style blurred blue/pink/teal rays enter from the upper-right and drift slowly behind logo and photo panels, about three times dimmer than the reference dark mode. After entry, the beams transition to the new navy/purple palette."
- <a id="h-006"></a> H-006 · task:F-006 topic:acceptance_criteria · acceptance_criteria[1] = "Match reference gradient angle, stops, difference blend and upper-right radial masking."
- <a id="h-007"></a> H-007 · task:F-006 topic:acceptance_criteria · acceptance_criteria[2] = "Use .10 overall brightness versus .305 in source dark mode."
- <a id="h-008"></a> H-008 · task:F-006 topic:acceptance_criteria · acceptance_criteria[3] = "Retain existing loader, six-panel content, typography and input behaviour."
- <a id="h-009"></a> H-009 · task:F-006 topic:acceptance_criteria · acceptance_criteria[4] = "Pause background motion live under prefers-reduced-motion; cap tab-resume time steps."
- <a id="h-010"></a> H-010 · task:F-006 topic:acceptance_criteria · acceptance_criteria[5] = "Use the existing shader/context without external runtime assets or added dependencies."
- <a id="h-011"></a> H-011 · task:F-006 topic:verification · verification[1] = "Docker tests, typecheck and build"
- <a id="h-012"></a> H-012 · task:F-006 topic:verification · verification[2] = "Internal-browser dark reference comparison and desktop/mobile preview"
- <a id="h-013"></a> H-013 · task:F-006 topic:verification · verification[3] = "Read actual beamsTime GPU uniform under live reduced-motion emulation"
- <a id="h-014"></a> H-014 · task:F-006 topic:status · status = "passing"
- <a id="h-015"></a> H-015 · task:F-006 topic:evidence · evidence[1] = "Reference inline CSS and dark visual preview inspected."
- <a id="h-016"></a> H-016 · task:F-006 topic:evidence · evidence[2] = "Docker typecheck and production build passed."
- <a id="h-017"></a> H-017 · task:F-006 topic:evidence · evidence[3] = "Live reduced-motion emulation held actual GPU beamsTime unchanged for 60 observed frames."
- <a id="h-018"></a> H-018 · task:F-006 topic:notes · notes = "Five-tap shader blur approximates the reference CSS blur. Physical-device GPU performance unmeasured. Superseded on 2026-11-09 by F-009; beams module is preserved inactive with no runtime import."
