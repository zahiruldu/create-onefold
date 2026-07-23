import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { writeTsConfig, writeGitIgnore } from './shared.mjs';
import { writeDevServer } from './shared-scripts.mjs';
import { writeBuildScript, writePreviewServer } from './shared-build.mjs';

export function generateBase(dir, name) {
  writeTsConfig(dir);
  writeGitIgnore(dir);
  writeDevServer(dir);
  writeBuildScript(dir);
  writePreviewServer(dir);

  // package.json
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

  // index.html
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

  // style.css
  writeFileSync(join(dir, 'style.css'), `/* ${name} — Global Styles */
:root {
  --bg: #fafbfc;
  --surface: #ffffff;
  --border: #e5e7eb;
  --text: #1f2937;
  --muted: #6b7280;
  --accent: #4f46e5;
  --radius: 8px;
}
* { box-sizing: border-box; margin: 0; }
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.6;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
`);

  // src/main.ts
  writeFileSync(join(dir, 'src', 'main.ts'), `import { mount } from 'onefold';
import { App } from './components/App';

mount(App(), document.getElementById('app')!);
`);

  // src/components/App.ts
  writeFileSync(join(dir, 'src', 'components', 'App.ts'),
`import { createSignal, html, css } from 'onefold';

const styles = css\`
  .app { text-align: center; }
  h1 { font-size: 2rem; margin-bottom: 0.5rem; }
  p { color: var(--muted); margin-bottom: 1.5rem; }
  .counter { display: flex; gap: 12px; justify-content: center; align-items: center; }
  .count { font-size: 3rem; font-weight: 700; min-width: 80px; }
  button {
    padding: 10px 20px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
    cursor: pointer;
    font-size: 1.1rem;
    transition: border-color 0.15s;
  }
  button:hover { border-color: var(--accent); color: var(--accent); }
\`;

export function App(): Node {
  const count = createSignal(0);

  return html\`
    <div class=\${styles.scope}>
      <div class="app">
        <img src="/images/logo.svg" alt="onefold" width="80" height="80" style="margin-bottom: 16px" />
        <h1>onefold</h1>
        <p>Zero-dependency TypeScript UI framework</p>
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

  // README.md
  writeFileSync(join(dir, 'README.md'), `# ${name}

Built with [onefold](https://github.com/zahiruldu/onefold).

\`\`\`bash
npm install
npm run dev       # http://localhost:3000
npm run build     # dist/
npm run preview   # http://localhost:4000
\`\`\`
`);
}
