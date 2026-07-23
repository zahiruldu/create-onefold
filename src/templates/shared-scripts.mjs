import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function writeDevServer(dir) {
  writeFileSync(join(dir, 'dev.mjs'), `import { context } from 'esbuild';
import http from 'node:http';
import { readFileSync, existsSync, mkdirSync, copyFileSync, watch } from 'node:fs';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const devDir = resolve(__dirname, '.dev');
mkdirSync(devDir, { recursive: true });

const ctx = await context({
  entryPoints: [resolve(__dirname, 'src/main.ts')],
  bundle: true,
  format: 'esm',
  outfile: resolve(devDir, 'app.js'),
  sourcemap: true,
  define: { '__DEV__': 'true' },
});
await ctx.watch();
copyFileSync(resolve(__dirname, 'style.css'), resolve(devDir, 'style.css'));

const sseClients = new Set();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.map': 'application/json', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff' };

const server = http.createServer((req, res) => {
  const urlPath = (req.url?.split('?')[0] ?? '/');

  if (urlPath === '/__livereload') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    sseClients.add(res);
    req.on('close', () => sseClients.delete(res));
    return;
  }

  let filePath;
  if (urlPath === '/' || (!extname(urlPath) && urlPath !== '/favicon.ico')) {
    filePath = resolve(__dirname, 'index.html');
  } else {
    // Resolution order: public/ → .dev/ → project root
    const publicPath = resolve(__dirname, 'public', urlPath.slice(1));
    if (existsSync(publicPath)) { filePath = publicPath; }
    else {
      filePath = resolve(devDir, urlPath.slice(1));
      if (!existsSync(filePath)) filePath = resolve(__dirname, urlPath.slice(1));
    }
  }

  if (!existsSync(filePath)) { res.writeHead(404); res.end('Not found'); return; }

  let content = readFileSync(filePath);
  const ext = extname(filePath);

  if (ext === '.html') {
    content = content.toString().replace('</body>', \`<script>
const es = new EventSource('/__livereload');
es.onmessage = () => location.reload();
</script></body>\`);
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(content);
    return;
  }

  res.writeHead(200, { 'Content-Type': MIME[ext] ?? 'application/octet-stream' });
  res.end(content);
});

server.listen(PORT, () => {
  console.log(\`\\n  onefold dev server\\n  Local: http://localhost:\${PORT}\\n\`);
});

const reload = () => {
  copyFileSync(resolve(__dirname, 'style.css'), resolve(devDir, 'style.css'));
  for (const client of sseClients) client.write('data: reload\\n\\n');
};
watch(resolve(__dirname, 'src'), { recursive: true }, reload);
watch(resolve(__dirname, 'style.css'), reload);
`);
}
