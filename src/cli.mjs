import { parseArgs } from 'node:util';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { loadPresets } from './presets.mjs';
import { ask } from './prompts.mjs';
import { scaffold } from './template.mjs';
import { hasCommand, installPackages, run } from './installer.mjs';
import { writeExtensions, installExtensions } from './vscode.mjs';
import { update } from './updater.mjs';

const HELP = `
Uso: zinode <nombre> [opciones]
     zinode update

  --preset <id>     Preset a usar
  --pm <pnpm|npm>   Gestor de paquetes
  -y, --yes         Sin preguntas (valores por defecto)
  --install-exts    Instala las extensiones en VS Code
  --skip-install    No instala dependencias
  -l, --list        Lista los presets
  -v, --version     Muestra la versión
  -h, --help        Muestra esta ayuda
`;

export async function main(argv) {
  const { values: flags, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      preset: { type: 'string' },
      pm: { type: 'string' },
      yes: { type: 'boolean', short: 'y' },
      'install-exts': { type: 'boolean' },
      'skip-install': { type: 'boolean' },
      list: { type: 'boolean', short: 'l' },
      version: { type: 'boolean', short: 'v' },
      help: { type: 'boolean', short: 'h' },
    },
  });

  if (flags.help) return console.log(HELP);
  if (flags.version) {
    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
    return console.log(pkg.version);
  }
  const presets = loadPresets();
  if (flags.list) {
    const sorted = [...presets].sort((a, b) => a.category.localeCompare(b.category));
    return sorted.forEach((p) => console.log(`${p.category.padEnd(14)}${p.id.padEnd(18)}${p.label}`));
  }
  if (positionals[0] === 'update') return update();

  const config = await ask({ name: positionals[0], flags, presets });
  const { name, preset, pm, packages, extensions } = config;

  const target = path.resolve(name);
  if (existsSync(target)) throw new Error(`La carpeta "${name}" ya existe.`);
  if (!hasCommand(pm)) throw new Error(`"${pm}" no está disponible en el PATH.`);

  scaffold({ target, preset, pm, name });
  writeExtensions(target, extensions);

  const steps = [`cd ${name}`];
  // Si la instalación falla, los archivos quedan creados para poder reintentar
  if (flags['skip-install']) steps.push('Instala las dependencias (--skip-install omitió ese paso)');
  else installPackages({ pm, packages, cwd: target });

  if (flags['install-exts']) installExtensions(extensions);

  for (const [cmd, ...args] of (preset.postInstall ?? []).map((c) => c.split(' '))) {
    if (!run(cmd, args, target, { optional: true })) console.warn(`Aviso: falló "${cmd} ${args.join(' ')}"`);
  }

  steps.push(pm === 'pnpm' ? 'pnpm dev' : 'npm run dev');
  console.log(`\nProyecto "${name}" creado. Siguientes pasos:\n  ${steps.join('\n  ')}`);
}
