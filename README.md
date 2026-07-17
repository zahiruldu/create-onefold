# create-onefold

Scaffold a new [onefold](https://github.com/zahiruldu/onefold) project in seconds. Zero configuration required.

## Usage

```bash
npm create onefold@latest my-app
```

Or with npx:

```bash
npx create-onefold my-app
```

Then:

```bash
cd my-app
npm install
npm run dev       # → http://localhost:3000
npm run build     # → dist/ (deploy anywhere)
npm run preview   # → http://localhost:4000
```

## Templates

Choose a template that fits your project scope:

```bash
npm create onefold@latest my-app --template <name>
```

| Template | Description |
|----------|-------------|
| `base` | Minimal — single component, no routing. Good for widgets or embedded apps. |
| `spa` | Single Page App — routing, pages, state management, scoped CSS. **(default)** |
| `fullstack` | SPA + API layer, forms, i18n, auth guard, HTTP client. |
| `microfrontend` | Host shell + independent remote widgets with security, Shadow DOM, and CORS dev servers. |

### base

A minimal starting point with just signals, templates, and a dev server.

```
src/
  main.ts           Entry point
  components/
    Counter.ts      Example component
index.html
style.css
build.mjs           Production build (esbuild)
dev.mjs             Dev server + livereload
```

### spa

Adds client-side routing, multiple pages, state management, and a not-found page.

```
src/
  main.ts           App shell with router
  routes/
    Home.ts         Home page
    About.ts        About page
    NotFound.ts     404 page
  state/
    app.ts          Application state (signals)
  components/
    Nav.ts          Navigation bar
index.html
style.css
build.mjs
dev.mjs
```

### fullstack

Full-featured app with auth, forms, i18n, and an HTTP client layer.

```
src/
  main.ts           App shell with auth-guarded routes
  routes/
    Home.ts
    Login.ts        Login form with validation
    Dashboard.ts    Auth-protected page
    NotFound.ts
  state/
    auth.ts         Auth state (currentUser, authToken)
  components/
    Nav.ts          Navigation with auth-aware links
  i18n/
    index.ts        Internationalization setup
index.html
style.css
build.mjs
dev.mjs
```

### microfrontend

Host shell that loads independently-deployed remote widgets with enterprise security.

```
src/
  host/
    main.ts         Shell — loads remote widgets via loadRemote()
  remotes/
    billing/
      index.ts      Billing widget (self-contained, scoped CSS)
    analytics/
      index.ts      Analytics widget (self-contained)
  shared/
    types.ts        Type contracts between host and remotes
index.html          Host HTML
style.css           Host global styles
build.mjs           Builds host + remotes (supports --target for individual)
dev.mjs             Two servers: host :3000, remotes :3001 (CORS + livereload)
```

## CLI Options

| Option | Short | Description |
|--------|-------|-------------|
| `--template <name>` | `-t <name>` | Template to use (base, spa, fullstack, microfrontend) |
| `--help` | `-h` | Show help message |
| `--version` | `-v` | Show CLI version |

### Examples

```bash
# Default (spa template)
npm create onefold@latest my-app

# Specify template
npm create onefold@latest my-app --template fullstack
npm create onefold@latest my-app -t microfrontend

# Scaffold in current directory
npm create onefold@latest .

# Show help
npm create onefold@latest --help
```

## What Gets Generated

Every template includes:

- **TypeScript** — `tsconfig.json` pre-configured
- **esbuild** — zero-config production bundler (`build.mjs`)
- **Dev server** — livereload, no external dependencies (`dev.mjs`)
- **Preview server** — serve production build locally (`preview.mjs`)
- **onefold** — framework dependency pre-configured in `package.json`

No webpack. No babel. No vite config files. Just `build.mjs` (20 lines) and `dev.mjs` (40 lines) using esbuild directly.

## npm Scripts

Each generated project includes:

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server with livereload on port 3000 |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve `dist/` on port 4000 |

The microfrontend template adds:

| Script | Description |
|--------|-------------|
| `npm run build:host` | Build only the host shell |
| `npm run build:billing` | Build only the billing remote |
| `npm run build:analytics` | Build only the analytics remote |

## Requirements

- Node.js 18+
- npm 7+ (for `npm create` support)

## License

MIT
