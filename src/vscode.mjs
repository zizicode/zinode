import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { hasCommand, run } from './installer.mjs';

export function writeExtensions(target, recommendations) {
  mkdirSync(path.join(target, '.vscode'), { recursive: true });
  writeFileSync(path.join(target, '.vscode', 'extensions.json'), JSON.stringify({ recommendations }, null, 2) + '\n');
}

export function installExtensions(ids) {
  if (!hasCommand('code')) return console.warn('Aviso: "code" no está en el PATH; no se instalaron extensiones.');
  for (const id of ids) run('code', ['--install-extension', id], undefined, { optional: true });
}
