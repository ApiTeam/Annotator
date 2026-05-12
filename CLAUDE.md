# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # start dev server with HMR
npm run build     # type-check then bundle (tsc -b && vite build)
npm run lint      # run ESLint
npm run preview   # serve the production build locally
```

No test runner is configured.

## Stack

React 19 + TypeScript + Vite SPA. Key libraries:

| Library | Purpose |
|---|---|
| **MobX** + **mobx-react-lite** | Observable stores for shared state |
| **React Router v7** | Client-side routing via `createBrowserRouter` |
| **Bootstrap 5** + **react-bootstrap** | UI components and CSS |

## Architecture

**VEDA** is a document processing / annotation tool for working with legal texts.

### Request flow

```
main.tsx  →  RouterProvider(router)  →  App (layout)  →  <Outlet> (page)
```

- **`src/router.tsx`** — single source of truth for all routes. Add new pages here.
- **`src/App.tsx`** — layout shell only: renders `<TopNav>` + `<AppContainer>` wrapping `<Outlet>`. Bootstrap CSS is imported here globally.
- **`src/navigate/TopNav.tsx`** — fixed dark navbar; uses react-bootstrap `Navbar` + React Router `Link`.
- **`src/pages/`** — one file per route. Current pages: `Home`, `WorkerSpace` (main editor), `Test`.
- **`src/store/`** — data/state layer. Currently holds `doc.ts` with a hardcoded test document string; intended to grow into MobX observable stores.

### WorkerSpace

The main working page (`/worker-space`). Renders a Bootstrap `Tabs` layout:
- **Doc** tab — document textarea (raw text from `store/doc.ts`)
- **Аннотация** tab — annotation view (in progress)
- **Текст** tab — processed text view (in progress)

Tab titles for closeable tabs use a local `TabTitle` component with a `CloseButton`.
