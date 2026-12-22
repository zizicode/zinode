import { cpSync, existsSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../templates/', import.meta.url));
const TEXT = /\.(json|[cm]?[jt]sx?|html|s?css|md|ya?ml|example)$|^\./;

export function scaffold({ target, preset, pm, name }) {
  const source = path.join(root, preset.template);
  if (!existsSync(source)) throw new Error(`Falta el template "${preset.template}"`);
  cpSync(path.join(root, '_shared'), target, { recursive: true });
  cpSync(source, target, { recursive: true });

  const tokens = {
    PROJECT_NAME: name,
    PACKAGE_MANAGER: pm,
    WORKSPACE_VERSION: pm === 'pnpm' ? 'workspace:*' : '*',
  };
  walk(target, tokens);

  // npm no admite pnpm-workspace.yaml: usa el campo "workspaces"
  if (pm === 'npm') {
    rmSync(path.join(target, 'pnpm-workspace.yaml'), { force: true });
    if (preset.workspaces) {
      const file = path.join(target, 'package.json');
      const pkg = JSON.parse(readFileSync(file, 'utf8'));
      pkg.workspaces = preset.workspaces;
      pkg.scripts = preset.npmScripts ?? pkg.scripts;
      writeFileSync(file, JSON.stringify(pkg, null, 2) + '\n');
    }
  }
}

function walk(dir, tokens) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    let file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(file, tokens);
      continue;
    }
    // npm excluye los .gitignore al publicar, por eso se guardan como _gitignore
    if (entry.name === '_gitignore') {
      renameSync(file, (file = path.join(dir, '.gitignore')));
    }
    if (!TEXT.test(path.basename(file))) continue;
    const text = readFileSync(file, 'utf8');
    writeFileSync(file, text.replace(/\{\{(\w+)\}\}/g, (match, key) => tokens[key] ?? match));
  }
}
