# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Commands

```bash
npm run dev          # Vite + API server (concurrently); UI on :5173, API on :3001
npm run dev:web      # Vite only
npm run dev:server   # API only (node --watch --import tsx, --use-system-ca)
npm run build        # tsc -b + vite build + tsc -p tsconfig.server.json
npm run build:server # server only -> server-dist/
npm start            # production: Express serves /api and dist/ (--use-system-ca)
npm run lint         # ESLint for client and server
npm test             # Vitest, single run
npm run test:watch
npm run preview      # Vite preview of dist (needs the API running)
```

Deployment guide: `docs/DEPLOY.md`; example systemd/nginx configs: `deploy/`.

## Stack

React 19 + TypeScript (strict) SPA and an Express 5 proxy backend.
Requires Node 22.15+ for `--use-system-ca` (corporate TLS interception).

| Library | Purpose |
|---|---|
| **MobX** + **mobx-react-lite** | Observable stores, `observer` components |
| **React Router v7** | `createBrowserRouter`, routes in `src/router.tsx` |
| **Bootstrap 5** + **react-bootstrap** | All UI components and utility classes |
| **@uiw/react-md-editor** | Markdown editor/preview |
| **lucide-react** | Icons (`size={18}` in toolbar buttons) |
| **Express 5** | API proxy, static serving, SPA fallback |
| **tsx / concurrently** | Dev server runner |
| **Vitest** | Unit tests for client stores and parsers |

## Architecture

**Annotator** annotates Russian legal acts with DeepSeek. The browser never sees
the API key: it calls `/api/chat` and `/api/config`; the Express server holds the key,
model and timeout in `.env`.

### Dev vs production

```
dev:   Browser → Vite :5173 ──/api proxy──▶ Express :3001 ──▶ DeepSeek
prod:  Browser → Express :3001 ──/api──────▶ DeepSeek
                         └─ static dist/ + index.html (SPA fallback)
```

- Vite reads `PORT` from `.env` for the proxy target (`vite.config.ts`); the API server
  reads the same variable. Keep them in sync.
- `tsconfig.server.json` compiles `server/**/*.ts` to `server-dist/` with `NodeNext`;
  source imports use `.js` extensions (`./config.js`), which resolve to the `.ts` files.

### Request flow

```
main.tsx → fetch /api/config → dynamic import of router → RouterProvider
        → App (TopNav + Outlet)
```

If `/api/config` fails, `main.tsx` renders a startup error instead of a blank page.

### Server (`server/`)

- `config.ts` — loads `.env` from the project root (resolved relative to the compiled
  file, not `process.cwd()`) via `process.loadEnvFile()` and merges defaults.
  Secrets: `DEEPSEEK_API_KEY`, `DEEPSEEK_API_URL`, `DEEPSEEK_MODEL`.
  Public runtime settings: iterations, delay, timeout, `MAX_DOCUMENT_CHARS`.
- `deepseek.ts` — `requestChat(systemPrompt, messages, clientSignal)` injects the key
  and model, applies `REQUEST_TIMEOUT_MS`, maps failures to `ProxyError` with status
  (502/503/504) and aborts upstream when the client disconnects.
- `api.ts` — `GET /api/config`, `GET /api/health` (`{keyConfigured}` diagnostics) and
  `POST /api/chat` with body validation: ≤20 messages, ≤100k prompt chars, ≤200k per
  message, ≤400k total; roles system/user/assistant. Unknown `/api/*` returns JSON 404.
- `index.ts` — JSON body limit 10 MB, mounts `/api`, serves `dist/` when present and
  falls back to `index.html` for client routes; binds `HOST` (default `127.0.0.1`).

### Client state (MobX)

- `src/store/root.ts` — `RootStore` with `laws`/`prompts` tabs and `RunsStore`.
  `AppTabs` notifies `recalcStatus()` when tabs change.
- `src/store/appTab.ts` — tabs: add, activate, close (activates next, else previous).
- `src/store/document.ts` — `AppDoc`: file handle, verbatim text, `open/save/saveAs`.
  `AppDocOptions.name`/`editable` create a draft tab (pasted text) that opens in the
  Markdown editor; file-backed documents stay read-only by default.
- `src/store/prompt.ts` — parses «Промпт аннотации» / «Промпт валидации» headings;
- `src/store/verdict.ts` — `isValidationPassed()` accepts a normalized pass word in
  the first or last non-empty line (`OK`/`ОК`, markdown/quotes/periods tolerated), so a
  verbose criteria list ending with `OK` passes, while `OK` inside a single list item
  does not.
- `src/store/documentSize.ts` — char/token estimate and limit check.
- `src/store/run.ts` — `Run` (status, log entries, annotation, error, document size,
  `AbortController`) and `RunsStore` (last 20, active run). A run is not an `AppDoc`.
- `src/store/taskStatus.ts` — global `IDLE_ALL|IDLE_DOC|IDLE_PROMPT|READY|RUNNING|DONE|
  FAILED`; must not import `RootStore` (avoids a cycle).

### AI flow

`src/store/ai.ts` → `AppAI(docSource, docPrompt, run)`:

1. measure the document (`documentSize.ts`) and reject it over `MAX_DOCUMENT_CHARS`;
2. parse the prompt (`parsePrompt()`); missing sections fail the run;
3. per iteration call `POST /api/chat` with `{systemPrompt, messages}`; each request has
   a client `AbortController` and timeout; `Run.abort()` cancels both client and upstream;
4. validate through `/api/chat` and check `isValidationPassed()`;
5. on errors append the report and regenerate, up to `ITERATIONS_COUNT`;
6. write logs, then `run.complete()` / `run.fail()` inside `try/catch/finally`; `finally`
   sets global `DONE`/`FAILED`, and `AiStart` shows a toast with the error.

Client timeout is `REQUEST_TIMEOUT_MS` from `/api/config`; the server enforces the same
value independently.

### Result UI

- `src/pages/Run.tsx` — run metadata (document size), run selector, «Остановить»,
  `RunLog`, `AnnotationPanel`.
- `AnnotationPanel` copies to clipboard and saves `.txt` via `showSaveFilePicker`;
  failed drafts are shown with a warning and remain copyable/savable.

### Prompt format

Two Markdown sections: «Промпт аннотации» and «Промпт валидации» (`##`, `**...**` or a
plain line; case/colon-insensitive). Text before the first heading is ignored.
A valid example is `docs/selctor.prompt.md`; no prompt assets live in `public/`.

## Conventions

- **TypeScript strict is on** in `tsconfig.app.json` and `tsconfig.server.json`.
- **Styling: Bootstrap only.** No Tailwind classes. Custom CSS is limited to layout
  glue in `src/App.css` and `src/index.css`.
- **MobX**: annotate state/actions explicitly (`makeObservable`) or use
  `makeAutoObservable`; mutate observables in actions.
- **Secrets**: only `.env` (server). Never add API keys, DeepSeek URLs or models to
  `src/`, `public/` or `/api/config`.
- **Server imports** use NodeNext `.js` extensions; new server files go under `server/`.
- **Tests**: colocated `src/**/*.test.ts`, Vitest `environment: 'node'`, no globals.
  Store tests must not touch `window`/File System Access API.
- Do not reintroduce `worker-space`/`sessionStorage` multi-window logic.

## Gotchas

- `getConfig()` throws before `/api/config` is loaded; keep the load order in `main.tsx`.
- The API server is required even for the Vite dev server; `/api` is proxied, not mocked.
- `.env` must live in the project root; the server resolves it relative to itself, so
  `npm start` from another directory still works. It is read once at startup — restart
  the server after editing it. `GET /api/health` reports `keyConfigured`.
- Node does not use the Windows certificate store by default. Corporate TLS proxies
  (Kaspersky) cause `fetch failed` / `SELF_SIGNED_CERT_IN_CHAIN`; the npm scripts pass
  `--use-system-ca` to fix it. On Node <22.15 set `NODE_EXTRA_CA_CERTS` in the
  environment before starting (not in `.env`).
- Changing `PORT` in `.env` updates both the server and the Vite proxy; restart `npm run dev`.
- `npm run build` writes `dist/` and `server-dist/`; both are ignored by git.
- The status store is a module singleton; changing tab counts can overwrite
  `RUNNING`/`DONE`/`FAILED`. Per-run status lives on `Run`.
- The proxy has no authentication; keep it bound to `127.0.0.1` or put it behind an
  authenticated reverse proxy.
- Documents over `MAX_DOCUMENT_CHARS` are rejected; chunking is not implemented.
- Server unit tests do not exist yet; changes to `server/` need a manual smoke test
  (`/api/config`, `/api/chat` without key → 503, static `/`, `/api/unknown` → 404).
