# Week Eat Planner frontend

Nuxt 4, Vue 3, Node.js 24 and Bun 1.3.14.

From the repository root:

```bash
make fe_install
make fe_start
make fe_lint
make fe_test
```

Tests use `bun:test` and exercise TypeScript logic directly. Run `bun test` or
`bun test --coverage` from `frontend/`. Coverage thresholds are in `bunfig.toml`.
The test preload supplies Nuxt autoimports; there are no component tests or DOM
fixtures. Forms use Zod validation, following the pattern in `../ibbm-front`.

Nuxt uses the backend OpenAPI schema on port 8000 for generated types. To build
for production, run `bun run build` from `frontend/`.
