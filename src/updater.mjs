import { existsSync } from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { run } from './installer.mjs';

export function update() {
  const root = fileURLToPath(new URL('..', import.meta.url));
  if (!existsSync(path.join(root, '.git'))) {
    return console.log('No es una instalación vía Git. Usa: npm update -g @vimaz/zinode');
  }
  const head = () => execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const before = head();
  run('git', ['-C', root, 'pull', '--ff-only']);
  if (before === head()) return console.log('zinode ya está actualizado.');
  run('npm', ['install'], root);
  console.log('zinode actualizado.');
}
