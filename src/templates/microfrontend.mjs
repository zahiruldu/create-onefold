import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { writeTsConfig, writeGitIgnore } from './shared.mjs';
import { writePreviewServer } from './shared-build.mjs';

export function generateMicrofrontend(dir, name) {
  writeTsConfig(dir);
  writeGitIgnore(dir);

  // Extra directories for MFE structure
  mkdirSync(join(dir, 'src', 'host'), { recursive: true });
  mkdirSync(join(dir, 'src', 'remotes', 'billing'), { recursive: true });
  mkdirSync(join(dir, 'src', 'remotes', 'analytics'), { recursive: true });
  mkdirSync(join(dir, 'src', 'shared'), { recursive: true });

  writeFileSync(join(dir, 'package.json'), JSON.stringify({
    name,
    version: '0.1.0',
    private: true,
    type: 'module',
    scripts: {
      dev: 'node dev.mjs',
      build: 'node build.mjs',
      'build:host': 'node build.mjs --target=host',
      'build:billing': 'node build.mjs --target=billing',
      'build:analytics': 'node build.mjs --target=analytics',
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
  <title>${name} — Microfrontend Shell</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="stylesheet" href="./style.css" />
</head>
<body>
  <div id="app"></div>
  <script type="module" src="./host.js"></script>
</body>
</html>
`);

  writeFileSync(join(dir, 'style.css'), `/* ${name} — Host Shell Styles */
:root { --bg:#0f172a; --surface:#1e293b; --border:#334155; --text:#f1f5f9; --muted:#94a3b8; --accent:#6366f1; --radius:12px; }
* { box-sizing: border-box; margin: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: var(--bg); color: var(--text); min-height: 100vh; }
.shell { max-width: 1100px; margin: 0 auto; padding: 32px 20px; }
.shell-header { text-align: center; margin-bottom: 32px; }
.shell-header h1 { font-size: 28px; margin-bottom: 8px; }
.shell-header p { color: var(--muted); font-size: 14px; }
.widgets { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px; }
.widget-frame { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
.widget-toolbar { display: flex; align-items: center; justify-content: space-between; padding: 10px 16px; background: rgba(255,255,255,0.02); border-bottom: 1px solid var(--border); }
.widget-toolbar span { font-size: 12px; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: 0.5px; }
.team-badge { font-size: 11px; padding: 2px 8px; border-radius: 10px; background: rgba(99,102,241,0.1); color: var(--accent); }
.widget-content { padding: 20px; }
.spinner { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 40px; color: var(--muted); font-size: 14px; }
.arch-box { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; margin-bottom: 24px; }
.arch-box h2 { font-size: 16px; margin-bottom: 12px; }
.arch-box pre { background: #131620; color: #e2e8f0; padding: 14px; border-radius: 8px; font-size: 13px; font-family: 'SF Mono', Menlo, monospace; overflow-x: auto; margin: 0; }
`);

  // src/host/main.ts — the shell that loads remote widgets
  writeFileSync(join(dir, 'src', 'host', 'main.ts'),
`import { html, mount, css, loadRemote, preloadRemote, configureSecurity } from 'onefold';

// Security: only allow remotes from these origins
configureSecurity({
  trustedOrigins: ['http://localhost:3001'],
  timeout: 10000,
});

const REMOTES = {
  billing: 'http://localhost:3001/billing.js',
  analytics: 'http://localhost:3001/analytics.js',
};

function LoadingFallback(): Node {
  return html\`<div class="spinner"><span>Loading widget...</span></div>\`;
}

function ErrorFallback(err: Error): Node {
  return html\`<div style=\${{ color: '#ef4444', padding: '20px', textAlign: 'center' }}>Failed: \${err.message}</div>\`;
}

const BillingWidget = loadRemote({
  url: REMOTES.billing,
  isolate: 'shadow',
  permissions: ['dom'],
  fallback: LoadingFallback,
  onError: ErrorFallback,
});

const AnalyticsWidget = loadRemote({
  url: REMOTES.analytics,
  isolate: 'shadow',
  permissions: ['dom'],
  fallback: LoadingFallback,
  onError: ErrorFallback,
});

function App(): Node {
  return html\`
    <div class="shell">
      <div class="shell-header">
        <img src="/images/logo.svg" alt="onefold" width="48" height="48" style="margin-bottom: 8px" />
        <h1>${name}</h1>
        <p>Microfrontend host shell — loading remote widgets from independent deployments</p>
      </div>

      <div class="arch-box">
        <h2>Architecture</h2>
        <pre>Host Shell (this page, port 3000)
 ├── loadRemote('http://localhost:3001/billing.js')   → Team: Payments
 └── loadRemote('http://localhost:3001/analytics.js') → Team: Data

Remote Server (port 3001, CORS enabled)
 ├── billing.js    (independently deployed)
 └── analytics.js  (independently deployed)</pre>
      </div>

      <div class="widgets">
        <div class="widget-frame"
          onmouseenter=\${() => preloadRemote(REMOTES.billing)}>
          <div class="widget-toolbar">
            <span>Billing Widget</span>
            <span class="team-badge">Team: Payments</span>
          </div>
          <div class="widget-content">\${BillingWidget({})}</div>
        </div>

        <div class="widget-frame"
          onmouseenter=\${() => preloadRemote(REMOTES.analytics)}>
          <div class="widget-toolbar">
            <span>Analytics Widget</span>
            <span class="team-badge">Team: Data</span>
          </div>
          <div class="widget-content">\${AnalyticsWidget({})}</div>
        </div>
      </div>
    </div>
  \`;
}

mount(App(), document.getElementById('app')!);
`);

  // src/remotes/billing/index.ts — self-contained widget
  writeFileSync(join(dir, 'src', 'remotes', 'billing', 'index.ts'),
`import { createSignal, html, css } from 'onefold';

const styles = css\`
  .billing { font-family: -apple-system, sans-serif; }
  h3 { font-size: 16px; margin-bottom: 12px; }
  .plan { background: linear-gradient(135deg, #6366f1, #8b5cf6); border-radius: 12px; padding: 20px; color: white; margin-bottom: 16px; }
  .plan-name { font-size: 20px; font-weight: 700; }
  .plan-price { font-size: 14px; opacity: 0.8; }
  .bar { height: 6px; background: rgba(255,255,255,0.3); border-radius: 3px; margin-top: 12px; overflow: hidden; }
  .fill { height: 100%; background: white; border-radius: 3px; transition: width 0.3s; }
  button { width: 100%; padding: 10px; background: #4f46e5; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; }
  button:hover { background: #4338ca; }
\`;

export default function BillingWidget(_props: Record<string, unknown>): Node {
  const usage = createSignal(67);

  return html\`
    <div class=\${styles.scope}>
      <div class="billing">
        <h3>Billing</h3>
        <div class="plan">
          <div class="plan-name">Pro Plan</div>
          <div class="plan-price">$49/month</div>
          <div class="bar"><div class="fill" style=\${() => ({ width: usage() + '%' })}></div></div>
          <div class="plan-price" style=\${{ marginTop: '6px' }}>\${() => usage() + '% API quota used'}</div>
        </div>
        <button onclick=\${() => usage.set(Math.min(100, Math.floor(Math.random() * 40) + 60))}>
          Simulate Usage
        </button>
      </div>
    </div>
  \`;
}
`);

  // src/remotes/analytics/index.ts — self-contained widget
  writeFileSync(join(dir, 'src', 'remotes', 'analytics', 'index.ts'),
`import { createSignal, html, css } from 'onefold';

const styles = css\`
  .analytics { font-family: -apple-system, sans-serif; }
  h3 { font-size: 16px; margin-bottom: 12px; }
  .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
  .stat { background: #f9fafb; border-radius: 10px; padding: 14px; text-align: center; }
  .stat-value { font-size: 22px; font-weight: 700; color: #1f2937; }
  .stat-label { font-size: 12px; color: #6b7280; }
  .chart { display: flex; align-items: flex-end; gap: 3px; height: 60px; }
  .bar { flex: 1; background: #6366f1; border-radius: 3px 3px 0 0; transition: height 0.3s; min-height: 4px; }
\`;

export default function AnalyticsWidget(_props: Record<string, unknown>): Node {
  const visitors = createSignal(1247);
  const views = createSignal(3891);
  const chartData = createSignal([35, 52, 41, 67, 45, 78, 62, 55, 71, 48, 83, 59]);

  // Simulate live data
  setInterval(() => {
    visitors.set(v => v + Math.floor(Math.random() * 10) - 3);
    views.set(v => v + Math.floor(Math.random() * 15));
    chartData.set(prev => [...prev.slice(1), Math.floor(Math.random() * 60) + 30]);
  }, 2000);

  return html\`
    <div class=\${styles.scope}>
      <div class="analytics">
        <h3>Analytics (Live)</h3>
        <div class="stats">
          <div class="stat"><div class="stat-value">\${() => visitors().toLocaleString()}</div><div class="stat-label">Visitors</div></div>
          <div class="stat"><div class="stat-value">\${() => views().toLocaleString()}</div><div class="stat-label">Page Views</div></div>
        </div>
        <div class="chart">
          \${() => chartData().map(v => html\`<div class="bar" style=\${{ height: v + '%' }}></div>\`)}
        </div>
      </div>
    </div>
  \`;
}
`);

  // src/shared/types.ts — shared types between host and remotes
  writeFileSync(join(dir, 'src', 'shared', 'types.ts'),
`/** Shared contract: all remote widgets must export a default function with this shape. */
export type RemoteWidget<P = Record<string, unknown>> = (props: P) => Node;
`);

  // build.mjs — builds host + remotes independently
  writeFileSync(join(dir, 'build.mjs'),
`import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, cpSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(__dirname, 'dist');
mkdirSync(outDir, { recursive: true });

const target = process.argv.find(a => a.startsWith('--target='))?.split('=')[1];
const minify = !process.argv.includes('--no-minify');

async function buildHost() {
  await build({ entryPoints: [resolve(__dirname, 'src/host/main.ts')], bundle: true, format: 'esm', outfile: resolve(outDir, 'host.js'), minify });
  copyFileSync(resolve(__dirname, 'index.html'), resolve(outDir, 'index.html'));
  const css = readFileSync(resolve(__dirname, 'style.css'), 'utf8');
  writeFileSync(resolve(outDir, 'style.css'), css.replace(/\\/\\*[\\s\\S]*?\\*\\//g,'').replace(/\\s*([{};:,])\\s*/g,'$1').replace(/\\n+/g,'').trim());
}

async function buildRemote(name, entry) {
  await build({ entryPoints: [resolve(__dirname, entry)], bundle: true, format: 'esm', outfile: resolve(outDir, name + '.js'), minify });
}

if (!target || target === 'host') await buildHost();
if (!target || target === 'billing') await buildRemote('billing', 'src/remotes/billing/index.ts');
if (!target || target === 'analytics') await buildRemote('analytics', 'src/remotes/analytics/index.ts');

// Copy public/ assets to dist/
const publicDir = resolve(__dirname, 'public');
if (existsSync(publicDir)) cpSync(publicDir, outDir, { recursive: true });

console.log(target ? \`Built → dist/\${target}.js\` : 'Built → dist/ (host + all remotes)');
`);

  // dev.mjs — serves host on :3000, remotes on :3001
  writeFileSync(join(dir, 'dev.mjs'),
`import { context, build as esbuild } from 'esbuild';
import http from 'node:http';
import { readFileSync, existsSync, mkdirSync, copyFileSync, watch } from 'node:fs';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const devDir = resolve(__dirname, '.dev');
mkdirSync(devDir, { recursive: true });

// Build host in watch mode
const hostCtx = await context({
  entryPoints: [resolve(__dirname, 'src/host/main.ts')],
  bundle: true, format: 'esm', outfile: resolve(devDir, 'host.js'), sourcemap: true,
});
await hostCtx.watch();

// Build remotes (one-shot on change)
async function buildRemotes() {
  await esbuild({ entryPoints: [resolve(__dirname, 'src/remotes/billing/index.ts')], bundle: true, format: 'esm', outfile: resolve(devDir, 'billing.js') });
  await esbuild({ entryPoints: [resolve(__dirname, 'src/remotes/analytics/index.ts')], bundle: true, format: 'esm', outfile: resolve(devDir, 'analytics.js') });
}
await buildRemotes();
copyFileSync(resolve(__dirname, 'style.css'), resolve(devDir, 'style.css'));

const sseClients = new Set();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.map': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

// Host server (:3000)
http.createServer((req, res) => {
  const urlPath = req.url?.split('?')[0] ?? '/';
  if (urlPath === '/__livereload') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    sseClients.add(res); req.on('close', () => sseClients.delete(res)); return;
  }
  let filePath;
  if (urlPath === '/' || !extname(urlPath)) filePath = resolve(__dirname, 'index.html');
  else {
    const publicPath = resolve(__dirname, 'public', urlPath.slice(1));
    if (existsSync(publicPath)) filePath = publicPath;
    else { filePath = resolve(devDir, urlPath.slice(1)); if (!existsSync(filePath)) filePath = resolve(__dirname, urlPath.slice(1)); }
  }
  if (!existsSync(filePath)) { res.writeHead(404); res.end('Not found'); return; }
  let content = readFileSync(filePath);
  const ext = extname(filePath);
  if (ext === '.html') {
    content = content.toString().replace('</body>', \`<script>new EventSource('/__livereload').onmessage=()=>location.reload();</script></body>\`);
    res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(content); return;
  }
  res.writeHead(200, { 'Content-Type': MIME[ext] ?? 'application/octet-stream' }); res.end(content);
}).listen(3000, () => console.log('  Host shell:  http://localhost:3000'));

// Remote server (:3001) — serves widget JS bundles with CORS
http.createServer((req, res) => {
  const urlPath = req.url?.split('?')[0] ?? '/';
  res.setHeader('Access-Control-Allow-Origin', '*');
  const filePath = resolve(devDir, urlPath.slice(1));
  if (!existsSync(filePath)) { res.writeHead(404); res.end('Not found'); return; }
  res.writeHead(200, { 'Content-Type': 'text/javascript' }); res.end(readFileSync(filePath));
}).listen(3001, () => console.log('  Remote widgets: http://localhost:3001'));

console.log('\\n  Watching for changes...\\n');

const reload = async () => {
  await buildRemotes();
  copyFileSync(resolve(__dirname, 'style.css'), resolve(devDir, 'style.css'));
  for (const c of sseClients) c.write('data:reload\\n\\n');
};
watch(resolve(__dirname, 'src'), { recursive: true }, reload);
watch(resolve(__dirname, 'style.css'), reload);
`);

  // preview.mjs
  writePreviewServer(dir);

  // README
  writeFileSync(join(dir, 'README.md'), `# ${name}

Microfrontend architecture built with [onefold](https://github.com/zahiruldu/onefold).

## Architecture

\`\`\`
Host Shell (port 3000)
 ├── loadRemote('http://localhost:3001/billing.js')   → Team: Payments
 └── loadRemote('http://localhost:3001/analytics.js') → Team: Data

Remote Server (port 3001, CORS enabled)
 ├── billing.js     (independent deployment)
 └── analytics.js   (independent deployment)
\`\`\`

## Development

\`\`\`bash
npm install
npm run dev       # Host on :3000, Remotes on :3001 (livereload)
\`\`\`

## Production Build

\`\`\`bash
npm run build             # Build everything → dist/
npm run build:host        # Build only host shell
npm run build:billing     # Build only billing widget
npm run build:analytics   # Build only analytics widget
npm run preview           # Serve dist/ on :4000
\`\`\`

## Security Features
- Trusted origins whitelist (\`configureSecurity\`)
- Shadow DOM isolation (CSS can't leak between host and remotes)
- SRI hash verification (add \`integrity\` option for production)
- Credential isolation (\`credentials: 'omit'\`)

## Project Structure

\`\`\`
src/
  host/
    main.ts           Shell app — loads remote widgets
  remotes/
    billing/
      index.ts        Billing widget (self-contained, independently deployable)
    analytics/
      index.ts        Analytics widget (self-contained)
  shared/
    types.ts          Shared type contracts between host and remotes
index.html            Host HTML
style.css             Host global styles
build.mjs             Builds host + remotes (supports --target for individual builds)
dev.mjs               Dev servers — host :3000, remotes :3001 (livereload)
\`\`\`

## Deploying Independently

Each remote can be deployed to a separate CDN/server:

\`\`\`bash
npm run build:billing     # → dist/billing.js (deploy to billing.cdn.com)
npm run build:analytics   # → dist/analytics.js (deploy to analytics.cdn.com)
\`\`\`

Then update the host's \`REMOTES\` URLs to point to production:
\`\`\`ts
configureSecurity({ trustedOrigins: ['https://billing.cdn.com', 'https://analytics.cdn.com'] });
\`\`\`
`);
}
