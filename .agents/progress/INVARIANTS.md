# Project invariants

- Before app edits run the README baseline (tests and typecheck). For cross-component work run available integration/E2E checks. Full verification requires a build and internal-browser intro and layout checks on desktop and mobile to catch visual regressions. [Checks](harness-migration/HISTORY.md#h-008)
- Preserve the backup until owner release for recovery. [Backup](harness-migration/HISTORY.md#h-002)
- Keep the site silent. No data collection, video or external runtime models, media or fonts. [Scope](site-rebuild/HISTORY.md#h-240)
- Keep one fixed Next.js stage for seamless chapter waves. Pause hidden rendering to avoid idle work. Use immediate Lenis scrolling for reduced motion. [Stage](site-rebuild/HISTORY.md#h-575)
- Discard scroll overshoot at each stop. Accept fresh input on arrival in the same gesture. Keep anchors. [Input](marrow/HISTORY.md#h-018)
- Keep PROJECTS on the shared chapter template until redesign. Retain inactive gallery files. [Reset](site-rebuild/HISTORY.md#h-577)
- Preserve the inactive Prisma design without mounting it. [Scope](site-rebuild/HISTORY.md#h-239)
