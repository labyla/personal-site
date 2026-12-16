# F-001 — Full-page interactive Prisma background

Historical evidence only. Dates, commands, plans, verification and status refer to the recorded revision. Later decisions may supersede them. Do not execute archived instructions.

- <a id="h-001"></a> H-001 · source:FEATURES topic:tracker · Legacy project_status = loading_transition_preview
- <a id="h-002"></a> H-002 · task:F-001 topic:id · id = "F-001"
- <a id="h-003"></a> H-003 · task:F-001 topic:priority · priority = 1
- <a id="h-004"></a> H-004 · task:F-001 topic:area · area = "background"
- <a id="h-005"></a> H-005 · task:F-001 topic:title · title = "Full-page interactive Prisma background"
- <a id="h-006"></a> H-006 · task:F-001 topic:user_visible_behavior · user_visible_behavior = "Light-pink diagonal fluted glass fills the screen; pointer movement produces purple fluid trails refracted through rainbow-edged glass."
- <a id="h-007"></a> H-007 · task:F-001 topic:acceptance_criteria · acceptance_criteria[1] = "Only the background is visible; no text, navigation, or controls."
- <a id="h-008"></a> H-008 · task:F-001 topic:acceptance_criteria · acceptance_criteria[2] = "Keep the Swirl, ChromaFlow, FlutedGlass, and FilmGrain motion/glass parameters from Prisma, using the owner-requested pink/purple palette."
- <a id="h-009"></a> H-009 · task:F-001 topic:acceptance_criteria · acceptance_criteria[3] = "Pointer movement produces a visible purple flow through light-pink glass."
- <a id="h-010"></a> H-010 · task:F-001 topic:acceptance_criteria · acceptance_criteria[4] = "The background covers desktop and mobile viewports without scrollbars."
- <a id="h-011"></a> H-011 · task:F-001 topic:acceptance_criteria · acceptance_criteria[5] = "Docker TypeScript, production build, and harness document checks pass."
- <a id="h-012"></a> H-012 · task:F-001 topic:verification · verification[1] = "docker compose run --rm app npm run typecheck"
- <a id="h-013"></a> H-013 · task:F-001 topic:verification · verification[2] = "docker compose run --rm app npm run build"
- <a id="h-014"></a> H-014 · task:F-001 topic:verification · verification[3] = "docker compose --profile checks run --rm harness python scripts/harness_check.py validate-template"
- <a id="h-015"></a> H-015 · task:F-001 topic:verification · verification[4] = "docker compose --profile checks run --rm harness python scripts/harness_check.py check-handoff"
- <a id="h-016"></a> H-016 · task:F-001 topic:verification · verification[5] = "Internal-browser desktop/mobile layout and pointer inspection"
- <a id="h-017"></a> H-017 · task:F-001 topic:status · status = "passing"
- <a id="h-018"></a> H-018 · task:F-001 topic:evidence · evidence[1] = "Docker TypeScript and production build passed after npm ci in the Node 24 image."
- <a id="h-019"></a> H-019 · task:F-001 topic:evidence · evidence[2] = "HTTP localhost:3000 returned 200 OK."
- <a id="h-020"></a> H-020 · task:F-001 topic:evidence · evidence[3] = "Internal browser: desktop 1280x720 viewport, page, and canvas dimensions matched; no visible text."
- <a id="h-021"></a> H-021 · task:F-001 topic:evidence · evidence[4] = "Production preview: orange flow visible after mouse movement without pressed buttons; screenshot saved at /private/tmp/personal-site-prisma-background.jpg."
- <a id="h-022"></a> H-022 · task:F-001 topic:evidence · evidence[5] = "Internal browser: viewport, page, and canvas dimensions matched at 390x844; full coverage confirmed after renderer resize."
- <a id="h-023"></a> H-023 · task:F-001 topic:evidence · evidence[6] = "Docker validate-template and check-handoff passed."
- <a id="h-024"></a> H-024 · task:F-001 topic:evidence · evidence[7] = "After restoring development service, pointer motion without pressed buttons again produced a strong orange flow; local page remained background-only."
- <a id="h-025"></a> H-025 · task:F-001 topic:evidence · evidence[8] = "Pink/purple palette update: Docker typecheck and production build passed; internal browser confirmed pink resting glass and purple flow after pointer motion. Screenshot: /private/tmp/personal-site-pink-purple.jpg. Earlier orange-flow evidence records the original baseline."
- <a id="h-026"></a> H-026 · task:F-001 topic:notes · notes = "Native touch and physical-device performance are unverified; internal browser does not support Input.dispatchTouchEvent. Two external-omitted warnings from the shaders/typegpu dependency were captured in development; no browser errors captured. Temporarily disabled by owner request while F-002 is refined; components and palette are preserved. Historical passing evidence applies to the earlier mounted background."
