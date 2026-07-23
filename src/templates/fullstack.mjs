import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { writeTsConfig, writeGitIgnore } from './shared.mjs';
import { writeDevServer } from './shared-scripts.mjs';
import { writeBuildScript, writePreviewServer } from './shared-build.mjs';

export function generateFullstack(dir, name) {
  writeTsConfig(dir);
  writeGitIgnore(dir);
  writeDevServer(dir);
  writeBuildScript(dir);
  writePreviewServer(dir);
  mkdirSync(join(dir, 'src', 'services'), { recursive: true });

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
:root { --bg:#fafbfc; --surface:#fff; --border:#e5e7eb; --text:#1f2937; --muted:#6b7280; --accent:#4f46e5; --accent-light:#eef2ff; --radius:8px; --green:#22c55e; --red:#ef4444; }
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

  // src/services/http.ts — configured HTTP client
  writeFileSync(join(dir, 'src', 'services', 'http.ts'),
`import { createHttpClient } from 'onefold';

export const http = createHttpClient({
  baseUrl: '/api',
  interceptors: [
    {
      request: (config) => {
        const token = localStorage.getItem('auth_token');
        if (token) config.headers['Authorization'] = \`Bearer \${token}\`;
        return config;
      },
    },
  ],
});
`);

  // src/state/auth.ts — auth state with signals
  writeFileSync(join(dir, 'src', 'state', 'auth.ts'),
`import { createSignal, createPersisted } from 'onefold';

export interface User { id: string; name: string; email: string; }

export const currentUser = createSignal<User | null>(null);
export const isLoggedIn = () => currentUser() !== null;
export const authToken = createPersisted<string | null>('auth_token', null);
`);

  // src/main.ts — full app with routing, guards, i18n
  writeFileSync(join(dir, 'src', 'main.ts'),
`import { html, mount, Router, Link, currentRoute, createI18n, setPermissions, createSignal } from 'onefold';
import { HomePage } from './routes/Home';
import { LoginPage } from './routes/Login';
import { DashboardPage } from './routes/Dashboard';
import { NotFoundPage } from './routes/NotFound';
import { isLoggedIn } from './state/auth';

// i18n setup
export const i18n = createI18n({
  defaultLocale: 'en',
  messages: {
    en: { home: 'Home', login: 'Login', dashboard: 'Dashboard', welcome: 'Welcome to {name}' },
    es: { home: 'Inicio', login: 'Iniciar sesión', dashboard: 'Panel', welcome: 'Bienvenido a {name}' },
  },
});

// Permissions
const permissions = createSignal(new Set(['user']));
setPermissions(permissions);

function NavBar(): Node {
  return html\`
    <nav>
      <div>\${Link('/', '${name}', 'brand')}</div>
      <div class="nav-links">
        \${Link('/', i18n.t('home'), () => currentRoute() === '/' ? 'nav-link active' : 'nav-link')}
        \${() => isLoggedIn()
          ? Link('/dashboard', i18n.t('dashboard'), () => currentRoute() === '/dashboard' ? 'nav-link active' : 'nav-link')
          : Link('/login', i18n.t('login'), () => currentRoute() === '/login' ? 'nav-link active' : 'nav-link')
        }
      </div>
    </nav>
  \`;
}

function App(): Node {
  const router = Router([
    { path: '/', view: () => HomePage() },
    { path: '/login', view: () => LoginPage() },
    { path: '/dashboard', view: () => isLoggedIn() ? DashboardPage() : LoginPage() },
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
`import { html } from 'onefold';

export function HomePage(): Node {
  return html\`
    <div style=\${{ textAlign: 'center', padding: '48px 0' }}>
      <img src="/images/logo.svg" alt="onefold" width="64" height="64" style="margin-bottom: 12px" />
      <h1>Welcome</h1>
      <p style=\${{ color: 'var(--muted)' }}>Full-stack onefold template with routing, forms, i18n, and auth.</p>
    </div>
  \`;
}
`);

  // src/routes/Login.ts — form with validation
  writeFileSync(join(dir, 'src', 'routes', 'Login.ts'),
`import { html, css, createForm, required, email, minLength, navigate } from 'onefold';
import { currentUser, authToken } from '../state/auth';

const styles = css\`
  .login { max-width: 400px; margin: 40px auto; }
  h1 { margin-bottom: 20px; }
  .field { margin-bottom: 16px; }
  label { display: block; font-size: 14px; font-weight: 500; margin-bottom: 4px; }
  input { width: 100%; padding: 10px 12px; border: 1px solid var(--border); border-radius: var(--radius); font-size: 14px; }
  input.invalid { border-color: var(--red); }
  .error { color: var(--red); font-size: 12px; margin-top: 4px; }
  button { width: 100%; padding: 12px; background: var(--accent); color: white; border: none; border-radius: var(--radius); cursor: pointer; font-size: 14px; margin-top: 8px; }
  button:disabled { opacity: 0.5; }
\`;

export function LoginPage(): Node {
  const form = createForm({
    email: { initial: '', rules: [required(), email()] },
    password: { initial: '', rules: [required(), minLength(6)] },
  });

  const handleSubmit = (e: Event) => {
    e.preventDefault();
    form.submit((values) => {
      // Simulate login
      currentUser.set({ id: '1', name: 'User', email: values.email });
      authToken.set('mock-token-xyz');
      navigate('/dashboard');
    });
  };

  return html\`
    <div class=\${styles.scope}>
      <div class="login">
        <h1>Login</h1>
        <form onsubmit=\${handleSubmit}>
          <div class="field">
            <label>Email</label>
            <input type="email"
              class=\${() => form.fields.email.touched() && !form.fields.email.valid() ? 'invalid' : ''}
              oninput=\${form.fields.email.handle} />
            <div class="error">\${() => form.fields.email.error()}</div>
          </div>
          <div class="field">
            <label>Password</label>
            <input type="password"
              class=\${() => form.fields.password.touched() && !form.fields.password.valid() ? 'invalid' : ''}
              oninput=\${form.fields.password.handle} />
            <div class="error">\${() => form.fields.password.error()}</div>
          </div>
          <button type="submit">Sign In</button>
        </form>
      </div>
    </div>
  \`;
}
`);

  // src/routes/Dashboard.ts
  writeFileSync(join(dir, 'src', 'routes', 'Dashboard.ts'),
`import { html, navigate } from 'onefold';
import { currentUser, authToken } from '../state/auth';

export function DashboardPage(): Node {
  const logout = () => {
    currentUser.set(null);
    authToken.set(null);
    navigate('/');
  };

  return html\`
    <div>
      <h1>Dashboard</h1>
      <p>Welcome, \${() => currentUser()?.name ?? 'User'}!</p>
      <button onclick=\${logout} style=\${{ marginTop: '16px', padding: '8px 16px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', cursor: 'pointer' }}>
        Logout
      </button>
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

Built with [onefold](https://github.com/zahiruldu/onefold) (fullstack template).

## Features
- Routing with guards (protected dashboard)
- Reactive forms with validation
- HTTP client with auth interceptor
- i18n (English + Spanish)
- Persisted auth state (survives refresh)

\`\`\`bash
npm install
npm run dev       # http://localhost:3000
npm run build     # dist/
npm run preview   # http://localhost:4000
\`\`\`

## Structure
\`\`\`
src/
  main.ts           Entry + Router + i18n + guards
  components/       Reusable UI components
  routes/           Pages (Home, Login, Dashboard, NotFound)
  state/            Auth state (signals + persistence)
  services/         HTTP client configuration
\`\`\`
`);
}
