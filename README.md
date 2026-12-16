# labyla — personal site

Next.js App Router and TypeScript portfolio with a silent WebGL intro, a glass menu and four chapters.

## Local development

Requires Docker Desktop. Run from this repository:

```sh
docker compose run --rm app npm ci
docker compose up --build
```

Open http://localhost:3000. Dependencies and Next.js cache live in Docker volumes.

## Verification

```sh
docker compose run --rm app npm test
docker compose run --rm app npm run typecheck
docker compose run --rm app npm run build
```

## Development memory

Use Bash, Python 3.9+, Git, Docker Desktop and HybridSearch 0.1.4+.
Start with `bash .agents/progress/resume.sh`.
Search code and history with `hybridsearch search "chapterScrollIntent" --refresh --json`.
See [task status](.agents/progress/INDEX.md) and [past work](.agents/progress/TASKS.md).
Finish with `bash .agents/progress/check_memory.sh`.
