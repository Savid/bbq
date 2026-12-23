# bbq

A field guide to the 57 cm Weber Master-Touch charcoal kettle, written for
Australia (Heat Beads, °C, en-AU). It steps through lighting a chimney, steak,
lamb chops, chicken (every cut from a whole bird to tenderloins, plain, marinated or crumbed),
pork (chops, loin and scotch steaks, fillet, belly strips, belly bites on a snake, and belly,
rolled loin or rack roasted with crackling), a bought leg ham
(reheated, scored and glazed, with its rind crisped on the side), cherry-smoked beef short ribs
and corn on the cob, tailored to your answers (a steak's thickness and doneness, say) and timed to
the clock, with side-cutaway and top-down drawings of the kettle that change
at every step, one-tap timers, and arrow-key and swipe stepping. Beside the cooks: a parts
diagram, a drip tray guide, heat control by weight or count for the fuel you
burn, a doneness slider and temperature cheat sheet, a smoking wood
guide, troubleshooting, a cook planner that works back from dinner, and
shutdown and fire-ban rules.

It is built on [savid/skeleton](https://github.com/savid/skeleton): a Go
daemon (`bbqd`) serving a spec-first HTTP API and the embedded React UI from
one static binary. Rules and layout: [AGENTS.md](AGENTS.md),
[web/AGENTS.md](web/AGENTS.md).

## The guide

- **Content.** Every cook, part, temperature, wood and fix is data under
  `web/src/lib/guide/`, with its sources listed in `reference.ts` (`SOURCES`;
  the site doesn't show them, and has no footer). A cook asks a few questions and builds its steps
  from the answers (`cooks.ts`; steak by thickness and doneness in
  `steak.ts`; chicken by cut and coating in `chicken.ts`; pork by cut in `pork.ts`; ham by weight in `ham.ts`). Each step is a change to the kettle's state (`kettle.ts`),
  which the drawings render, and its planned minutes, which the run sheet
  turns into clock times (`planner.ts`).
- **Fuel.** One choice for the whole site, in the header and on every
  docket: Heat Beads Classic, Competition or Wood Charcoal, or Weber
  briquettes (`fuel.ts`, kept by `useFuel`). Every cook builds its steps for
  it: the amount by weight or count, the firelighters, the time to ash over,
  the snake's rows and the drawings' briquettes.
- **Cooking.** Every cook page is a docket, a run sheet and cook mode
  (`web/src/pages/cook/`): the docket asks only what changes the cook, the run
  sheet prints each step with its clock time from now or back from when you
  eat, and cook mode fills the screen with one step at a time, its timer,
  grill heat and take-off temperature, and Back and Next under the thumb.
- **Drawings.** `web/src/components/Graphics/KettleStage/`: the 57 cm
  Master-Touch side-on and from above, as line drawings after ISO 128, drawn
  as a list of layers so a position between two steps tweens them
  (`tween.tsx`): changed parts fade and travel into place, and the snake's
  burn, the vents and the chimney's tip move continuously. Embers flicker,
  air flows and smoke rises; reduced motion stills all of it.
- **Step diagrams.** The ham's hands-on steps (peel, score, foil, probe, on the
  grate, glaze) each carry a large picture, in the run sheet and in cook mode:
  `Step.diagram`, drawn by `web/src/pages/cook/components/HamDiagram.tsx` from
  one solid ham (`hamSolid.ts`).
- **Scrubbing.** A cook's steps are a timeline under the drawing: drag the
  slider or the drawing itself, press play, or step with the buttons and
  arrow keys (`web/src/pages/cook/hooks/useScrubber.ts`).
- **Pages.** One route per lesson under `web/src/routes/`; the cooks share
  `web/src/pages/cook/`. Each cook's answers, step and whether it's on the
  grill, and the planner's choice, are kept in `localStorage`, so the home
  page shows every cook as you left it.
- **Look.** A dense technical manual: one warm-grey scale, hairline borders,
  Geist Sans and Mono on a 14 px base, a sidebar with every page (a tab bar
  on a phone), and spec tables over prose (`web/src/styles/tokens.css`).

## Quick start

Go 1.27 and golangci-lint 2.15 (`.tool-versions`), and pnpm 12
([standalone install](https://pnpm.io/installation) needs no Node). pnpm
downloads the Node 26 that `package.json` pins (`devEngines`) and runs every
pnpm command and `make` target with it; a bare `node` or an editor uses
whatever is on `PATH`, and npm refuses to run in the repo on another Node.
Behind a proxy or offline, set pnpm's `nodeDownloadMirrors`.

```bash
pnpm install
make build WEB=1 && build/bin/bbqd   # http://127.0.0.1:8080; -h lists flags
make check                                # what CI runs
```

UI work: `make run` and `pnpm --dir web dev` (:5173, proxies `/api/`).
`make storybook` (:6006). Browser tests need
`pnpm --dir web exec playwright install chromium`. `make help` lists targets.

## Parts

What each does, and where it lives.

- **Spec-first API.** `api/openapi.yaml` generates the Go server (ogen,
  `api/rest/`) and the web client (hey-api: types, Zod schemas, TanStack Query
  options, `web/src/api/`); `make generate-check` fails on stale output. The
  daemon serves the spec at `/openapi.yaml`. `api/`, `web/openapi-ts.config.ts`,
  `web/src/lib/api-client.ts`.
- **Daemon.** Flags, slog (text or JSON), graceful shutdown, RFC 9457 problem
  errors. `cmd/bbqd/`, `internal/server/{server,operations}.go`,
  `web/src/lib/problem.ts`.
- **Browser hardening.** Nothing authenticates the daemon, so it refuses what
  a web page could abuse: a Host it was not given (DNS rebinding; IPs and
  localhost pass, `-allowed-host` adds names) and a browser's cross-origin
  write (`http.CrossOriginProtection`), each as a 403 problem. Every response
  refuses sniffing, framing, cross-origin referrers and reads, and powerful
  browser features; API answers are never cached. The page's
  Content-Security-Policy allows same-origin resources and, by hash, the
  injected configuration, nothing else inline, and enforces Trusted Types;
  `make smoke` runs the built UI under it in Chromium.
  `internal/server/security.go`, `internal/ui/handler.go`, `web/e2e/`.
  Stdlib only.
- **Config in the page.** `getConfig`'s JSON is injected into `index.html`;
  the UI validates it and seeds the query cache before the first render.
  `internal/ui/handler.go`, `web/index.html`,
  `web/src/lib/{config,query-client}.ts`.
- **Request IDs.** `X-Request-Id` (the proxy's or a new one) is echoed and
  added to every log line in the request; access log at debug, warn on 5xx.
  `internal/server/{requestid,accesslog}.go`. Stdlib only.
- **Event stream.** SSE, hand-routed beside ogen; a contract test fails if any
  spec operation isn't served with its declared content type. The UI opens one
  `EventSource`, validates each event and writes it into the query cache,
  reconnecting with backoff. `internal/server/{sse,stream,contract_test}.go`,
  `web/src/hooks/useEventStream/`.
- **Embedded SPA.** `web/dist` embedded; index fallback for client routes, 404
  for `/api/` and missing files, immutable `assets/`. `web/embed.go`,
  `internal/ui/`. Stdlib only.
- **Import boundaries.** Who may import what, as a Go test, with lint twins.
  `internal/testutil/importguard/`, `api/generation_test.go`, `.golangci.yml`
  (`depguard`, `forbidigo`).
- **Web stack.** Vite, React 19 with React Compiler, TypeScript, Tailwind 4,
  TanStack Router (file routes) and Query, not-found and error pages. `web/src/{routes,pages,components}/`,
  `web/src/main.tsx`.
- **Design tokens.** One `@theme` of light/dark colour pairs and sizes with
  Tailwind's defaults removed, so only tokens compile; tests check contrast in
  both themes; Storybook Foundations pages document them. `web/src/styles/`,
  `web/src/design-docs/`, `web/.claude/rules/styling.md`.
- **Tests.** Go with `-race`; Vitest in jsdom; every story in Chromium under
  each colour scheme, failing on accessibility violations, console errors and
  unmocked `/api/` calls; MSW handlers shared by both; the event stream's
  schedule on a fake clock (`testing/synctest`); and `make smoke`, the built
  binary's page in Chromium. `web/vitest.config.ts`, `web/.storybook/`,
  `web/src/test-utils/`, `web/e2e/`.
- **Lint.** golangci-lint, eslint (React Compiler, token-only classes, zero
  warnings), prettier, knip, Redocly, govulncheck, tidy check. `.golangci.yml`,
  `web/eslint.config.js`, `knip.ts`, `.redocly.yaml`.
- **Image and CI.** Static binary on distroless, nonroot, cross-built for any
  architecture without emulation; base images pinned by digest and actions by
  commit, with weekly grouped Dependabot bumps (`.github/dependabot.yml`). Reached by a name (a proxy, a service name), the container needs
  `-allowed-host <name>`. CI runs api, go, web and image jobs and builds the
  image without pushing it. `Dockerfile`, `.github/workflows/ci.yml`.
- **Agent guidance.** `AGENTS.md`, `web/AGENTS.md`, `web/.claude/rules/`,
  `.agents/skills/` (also `.claude/skills`).

Not included: storage, authentication (the spec declares none), TLS, metrics or
tracing, environment or file configuration (flags only), image publishing.

## License

[MIT](LICENSE)
