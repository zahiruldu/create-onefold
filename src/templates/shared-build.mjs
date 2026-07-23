import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function writeBuildScript(dir) {
  writeFileSync(join(dir, 'build.mjs'), `import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, cpSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(__dirname, 'dist');
mkdirSync(outDir, { recursive: true });

await build({
  entryPoints: [resolve(__dirname, 'src/main.ts')],
  bundle: true,
  format: 'esm',
  outfile: resolve(outDir, 'app.js'),
  minify: true,
  splitting: false,
  define: { '__DEV__': 'false' },
  drop: ['debugger'],
});

copyFileSync(resolve(__dirname, 'index.html'), resolve(outDir, 'index.html'));

const css = readFileSync(resolve(__dirname, 'style.css'), 'utf8');
const minified = css
  .replace(/\\/\\*[\\s\\S]*?\\*\\//g, '')
  .replace(/\\s*([{};:,])\\s*/g, '$1')
  .replace(/\\n+/g, '')
  .trim();
writeFileSync(resolve(outDir, 'style.css'), minified);

// Copy public/ assets to dist/
const publicDir = resolve(__dirname, 'public');
if (existsSync(publicDir)) {
  cpSync(publicDir, outDir, { recursive: true });
}

console.log('Built → dist/ (index.html + app.js + style.css + public assets)');
`);
}

export function writePreviewServer(dir) {
  writeFileSync(join(dir, 'preview.mjs'), `import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(__dirname, 'dist');
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

http.createServer((req, res) => {
  let urlPath = (req.url?.split('?')[0] ?? '/');
  if (urlPath === '/' || !extname(urlPath)) urlPath = '/index.html';
  const filePath = resolve(distDir, urlPath.slice(1));
  if (!existsSync(filePath)) {
    const index = resolve(distDir, 'index.html');
    if (existsSync(index)) { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(readFileSync(index)); return; }
    res.writeHead(404); res.end('Not found'); return;
  }
  res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] ?? 'application/octet-stream' });
  res.end(readFileSync(filePath));
}).listen(PORT, () => console.log(\`\\n  Preview: http://localhost:\${PORT}\\n\`));
`);
}
