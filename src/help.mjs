const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const CYAN = '\x1b[36m';
const DIM = '\x1b[2m';

export function showHelp() {
  console.log(`
${BOLD}create-onefold${RESET} — Scaffold a new onefold project

${BOLD}Usage:${RESET}
  npm create onefold@latest ${CYAN}<project-name>${RESET} [options]
  npx create-onefold ${CYAN}<project-name>${RESET} [options]

${BOLD}Arguments:${RESET}
  ${CYAN}<project-name>${RESET}    Name of the project directory (use "." for current dir)

${BOLD}Options:${RESET}
  --template, -t   Project template to use (default: spa)
  --help, -h       Show this help message
  --version, -v    Show version number

${BOLD}Templates:${RESET}
  ${CYAN}base${RESET}             Minimal — single component, no routing
  ${CYAN}spa${RESET}              Single Page App — routing, pages, state ${DIM}(default)${RESET}
  ${CYAN}fullstack${RESET}        SPA + API layer, forms, i18n, auth guard
  ${CYAN}microfrontend${RESET}    Host shell + independent remote widgets

${BOLD}Examples:${RESET}
  ${DIM}$${RESET} npm create onefold@latest my-app
  ${DIM}$${RESET} npm create onefold@latest my-app --template base
  ${DIM}$${RESET} npm create onefold@latest my-app -t fullstack
  ${DIM}$${RESET} npx create-onefold . --template spa

${BOLD}What you get:${RESET}
  • Zero-config TypeScript (strict mode)
  • esbuild-powered dev server with SSE livereload
  • Production build → dist/ (index.html + app.js + style.css)
  • SPA routing fallback built-in
  • No Vite, no Webpack — just esbuild + Node.js

${BOLD}After scaffolding:${RESET}
  npm install          Install dependencies
  npm run dev          Start dev server (http://localhost:3000)
  npm run build        Production build → dist/
  npm run preview      Preview production build (http://localhost:4000)

${BOLD}Learn more:${RESET} https://github.com/zahiruldu/onefold
`);
}

export function showVersion() {
  console.log('create-onefold v0.1.0');
}
