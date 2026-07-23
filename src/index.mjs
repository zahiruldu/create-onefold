#!/usr/bin/env node

/**
 * create-onefold — Scaffold a new onefold project.
 *
 * Usage:
 *   npm create onefold@latest my-app
 *   npm create onefold@latest my-app --template spa
 *   npx create-onefold my-app
 *   npx create-onefold .
 */

import { mkdirSync, writeFileSync, existsSync, readdirSync, copyFileSync } from 'node:fs';
import { resolve, basename, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { showHelp, showVersion } from './help.mjs';
import { generateBase } from './templates/base.mjs';
import { generateSpa } from './templates/spa.mjs';
import { generateFullstack } from './templates/fullstack.mjs';
import { generateMicrofrontend } from './templates/microfrontend.mjs';

const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const GREEN = '\x1b[32m';
const CYAN = '\x1b[36m';
const DIM = '\x1b[2m';
const YELLOW = '\x1b[33m';

// Parse CLI arguments
const args = process.argv.slice(2);
const flags = {};
const positional = [];

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg.startsWith('--')) {
    const eqIdx = arg.indexOf('=');
    if (eqIdx !== -1) {
      flags[arg.slice(2, eqIdx)] = arg.slice(eqIdx + 1);
    } else {
      // Check if next arg is the value (not another flag)
      const next = args[i + 1];
      if (next && !next.startsWith('-')) {
        flags[arg.slice(2)] = next;
        i++; // skip next
      } else {
        flags[arg.slice(2)] = true;
      }
    }
  } else if (arg.startsWith('-') && arg.length === 2) {
    const next = args[i + 1];
    if (next && !next.startsWith('-')) {
      flags[arg.slice(1)] = next;
      i++;
    } else {
      flags[arg.slice(1)] = true;
    }
  } else {
    positional.push(arg);
  }
}

// Handle --help, --version
if (flags.help || flags.h) { showHelp(); process.exit(0); }
if (flags.version || flags.v) { showVersion(); process.exit(0); }

const projectName = positional[0];
const template = flags.template || flags.t || 'spa';

// Validate project name
if (!projectName) {
  console.error(`\n  ${YELLOW}Error:${RESET} Project name is required.\n`);
  console.log(`  Usage: ${CYAN}npm create onefold@latest my-app${RESET}\n`);
  console.log(`  Run ${CYAN}--help${RESET} for all options.\n`);
  process.exit(1);
}

// Validate template
const TEMPLATES = ['base', 'spa', 'fullstack', 'microfrontend'];
if (!TEMPLATES.includes(template)) {
  console.error(`\n  ${YELLOW}Error:${RESET} Unknown template "${template}".`);
  console.log(`  Available: ${TEMPLATES.join(', ')}\n`);
  process.exit(1);
}

// Resolve target directory
const targetDir = resolve(process.cwd(), projectName);
const dirName = projectName === '.' ? basename(process.cwd()) : projectName;

// Check if directory exists and is non-empty
if (existsSync(targetDir) && projectName !== '.') {
  const files = readdirSync(targetDir);
  if (files.length > 0) {
    console.error(`\n  ${YELLOW}Error:${RESET} "${projectName}" already exists and is not empty.\n`);
    process.exit(1);
  }
}

// Create project
console.log(`\n${BOLD}${GREEN}onefold${RESET} ${DIM}v0.1.0${RESET}\n`);
console.log(`  Creating project: ${BOLD}${dirName}${RESET}`);
console.log(`  Template: ${CYAN}${template}${RESET}\n`);

// Create base directory structure
mkdirSync(join(targetDir, 'src', 'components'), { recursive: true });
mkdirSync(join(targetDir, 'src', 'routes'), { recursive: true });
mkdirSync(join(targetDir, 'src', 'state'), { recursive: true });
mkdirSync(join(targetDir, 'public', 'images'), { recursive: true });

// Copy logo and favicon from create-onefold/assets/ into the project's public/ folder
const __cliDir = dirname(fileURLToPath(import.meta.url));
const assetsDir = resolve(__cliDir, '..', 'assets');
copyFileSync(join(assetsDir, 'images', 'logo.svg'), join(targetDir, 'public', 'images', 'logo.svg'));
copyFileSync(join(assetsDir, 'favicon.svg'), join(targetDir, 'public', 'favicon.svg'));

// Generate files based on template
const generators = { base: generateBase, spa: generateSpa, fullstack: generateFullstack, microfrontend: generateMicrofrontend };
generators[template](targetDir, dirName);

// Print structure
console.log(`  ${DIM}├── src/${RESET}`);
console.log(`  ${DIM}│   ├── main.ts${RESET}          ${DIM}entry point${RESET}`);
console.log(`  ${DIM}│   ├── components/${RESET}      ${DIM}UI components${RESET}`);
console.log(`  ${DIM}│   ├── routes/${RESET}          ${DIM}page routes${RESET}`);
console.log(`  ${DIM}│   └── state/${RESET}           ${DIM}signals & stores${RESET}`);
console.log(`  ${DIM}├── public/${RESET}`);
console.log(`  ${DIM}│   └── images/logo.svg${RESET}  ${DIM}static assets${RESET}`);
console.log(`  ${DIM}├── index.html${RESET}`);
console.log(`  ${DIM}├── style.css${RESET}            ${DIM}global styles${RESET}`);
console.log(`  ${DIM}├── build.mjs${RESET}            ${DIM}production build${RESET}`);
console.log(`  ${DIM}├── dev.mjs${RESET}              ${DIM}dev server + livereload${RESET}`);
console.log(`  ${DIM}├── tsconfig.json${RESET}`);
console.log(`  ${DIM}└── package.json${RESET}`);

// Next steps
console.log(`\n${BOLD}Next steps:${RESET}\n`);
const cdCmd = projectName === '.' ? '' : `  ${CYAN}cd ${projectName}${RESET}\n`;
console.log(`${cdCmd}  ${CYAN}npm install${RESET}`);
console.log(`  ${CYAN}npm run dev${RESET}         ${DIM}→ http://localhost:3000${RESET}`);
console.log(`  ${CYAN}npm run build${RESET}       ${DIM}→ dist/ (deploy anywhere)${RESET}`);
console.log(`  ${CYAN}npm run preview${RESET}     ${DIM}→ http://localhost:4000${RESET}\n`);
