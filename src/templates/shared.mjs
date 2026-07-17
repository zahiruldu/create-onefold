import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function writeTsConfig(dir) {
  writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'ES2020',
      module: 'ESNext',
      moduleResolution: 'Bundler',
      lib: ['ES2020', 'DOM'],
      strict: true,
      noUncheckedIndexedAccess: true,
      noEmit: true,
      esModuleInterop: true,
      skipLibCheck: true,
    },
    include: ['src'],
  }, null, 2) + '\n');
}

export function writeGitIgnore(dir) {
  writeFileSync(join(dir, '.gitignore'), `node_modules
dist
.dev
`);
}
