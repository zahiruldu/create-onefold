import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { writeTsConfig, writeGitIgnore } from './shared.mjs';
import { writeDevServer } from './shared-scripts.mjs';
import { writeBuildScript, writePreviewServer } from './shared-build.mjs';

export function generateSpa(dir, name) {
  writeTsConfig(dir);
  writeGitIgnore(dir);
  writeDevServer(dir);
  writeBuildScript(dir);
  writePreviewServer(dir);

  writeFileSync(join(dir, 'package.json'), JSON.stringify({
    name,
    version: '0.1.0',
    private: true,
    type: 'module',
    scripts: {
      dev: 'node dev.mjs',
      build: 'node build.mjs',
      preview: 'node preview.mjs',
    },
    dependencies: { onefold: 'latest' },
    devDependencies: { esbuild: '^0.25.11', typescript: '^7.0.0' },
  }, null, 2) + '\n');

  writeFileSync(join(dir, 'index.html'), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${name}</title>
 <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="stylesheet" href="./style.css" />
</head>
<body>
  <div id="app"></div>
  <script type="module" src="./app.js"></script>
</body>
</html>
`);

  writeFileSync(join(dir, 'style.css'), `/* ${name} — Global Styles */
:root {
  --bg: #fafbfc; --surface: #fff; --border: #e5e7eb;
  --text: #1f2937; --muted: #6b7280; --accent: #4f46e5;
  --accent-light: #eef2ff; --radius: 8px;
}
* { box-sizing: border-box; margin: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; min-height: 100vh; }
.app-shell { min-height: 100vh; display: flex; flex-direction: column; }
.main-content { flex: 1; max-width: 800px; width: 100%; margin: 0 auto; padding: 32px 20px; }
nav { background: var(--surface); border-bottom: 1px solid var(--border); padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 10; }
.brand { font-weight: 700; font-size: 18px; color: var(--accent); text-decoration: none; }
.nav-links { display: flex; gap: 4px; }
.nav-link { padding: 6px 14px; border-radius: 6px; text-decoration: none; color: var(--muted); font-size: 14px; font-weight: 500; transition: all 0.15s; }
.nav-link:hover, .nav-link.active { background: var(--accent-light); color: var(--accent); }
footer { border-top: 1px solid var(--border); padding: 20px; text-align: center; color: var(--muted); font-size: 13px; }
`);

  // src/main.ts
  writeFileSync(join(dir, 'src', 'main.ts'), `import { html, mount, Router, Link, currentRoute } from 'onefold';
import { HomePage } from './routes/Home';
import { AboutPage } from './routes/About';
import { NotFoundPage } from './routes/NotFound';

function NavBar(): Node {
  return html\`
    <nav>
      <div>\${Link('/', '${name}', 'brand')}</div>
      <div class="nav-links">
        \${Link('/', 'Home', () => currentRoute() === '/' ? 'nav-link active' : 'nav-link')}
        \${Link('/about', 'About', () => currentRoute() === '/about' ? 'nav-link active' : 'nav-link')}
      </div>
    </nav>
  \`;
}

function App(): Node {
  const router = Router([
    { path: '/', view: () => HomePage() },
    { path: '/about', view: () => AboutPage() },
  ], NotFoundPage);

  return html\`
    <div class="app-shell">
      \${NavBar()}
      <main class="main-content">\${router}</main>
      <footer>Built with onefold</footer>
    </div>
  \`;
}

mount(App(), document.getElementById('app')!);
`);

  // src/routes/Home.ts
  writeFileSync(join(dir, 'src', 'routes', 'Home.ts'),
`import { createSignal, html, css } from 'onefold';

const styles = css\`
  .hero { text-align: center; padding: 48px 0; }
  h1 { font-size: 2.5rem; margin-bottom: 8px; }
  p { color: var(--muted); margin-bottom: 24px; }
  .counter { display: flex; gap: 12px; justify-content: center; align-items: center; }
  .count { font-size: 3rem; font-weight: 700; min-width: 80px; }
  button { padding: 10px 20px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--surface); cursor: pointer; font-size: 1rem; transition: border-color 0.15s; }
  button:hover { border-color: var(--accent); color: var(--accent); }
\`;

export function HomePage(): Node {
  const count = createSignal(0);

  return html\`
    <div class=\${styles.scope}>
      <div class="hero">
        <img src="/images/logo.svg" alt="onefold" width="64" height="64" style="margin-bottom: 12px" />
        <h1>Welcome</h1>
        <p>Your onefold app is running.</p>
        <div class="counter">
          <button onclick=\${() => count.set(c => c - 1)}>−</button>
          <span class="count">\${() => count()}</span>
          <button onclick=\${() => count.set(c => c + 1)}>+</button>
        </div>
      </div>
    </div>
  \`;
}
`);

  // src/routes/About.ts
  writeFileSync(join(dir, 'src', 'routes', 'About.ts'),
`import { html } from 'onefold';

export function AboutPage(): Node {
  return html\`
    <div>
      <h1>About</h1>
      <p>This app was scaffolded with <code>create-onefold</code>.</p>
      <ul>
        <li>Signals for reactive state</li>
        <li>html tagged templates for rendering</li>
        <li>css scoped styles per component</li>
        <li>Router with dynamic params</li>
      </ul>
    </div>
  \`;
}
`);

  // src/routes/NotFound.ts
  writeFileSync(join(dir, 'src', 'routes', 'NotFound.ts'),
`import { html, Link } from 'onefold';

export function NotFoundPage(): Node {
  return html\`
    <div style=\${{ textAlign: 'center', padding: '80px 0' }}>
      <h1 style=\${{ fontSize: '72px', color: 'var(--muted)' }}>404</h1>
      <p style=\${{ color: 'var(--muted)', margin: '12px 0 24px' }}>Page not found</p>
      \${Link('/', 'Go Home')}
    </div>
  \`;
}
`);

  writeFileSync(join(dir, 'README.md'), `# ${name}

Built with [onefold](https://github.com/zahiruldu/onefold) (SPA template).

\`\`\`bash
npm install
npm run dev       # http://localhost:3000
npm run build     # dist/
npm run preview   # http://localhost:4000
\`\`\`

## Structure
\`\`\`
src/
  main.ts           Entry point + Router setup
  components/       Reusable UI components
  routes/           Page components (Home, About, NotFound)
  state/            Shared signals and stores
index.html          HTML shell
style.css           Global styles
\`\`\`
`);
}
