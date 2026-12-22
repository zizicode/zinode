import * as p from '@clack/prompts';

const PMS = ['pnpm', 'npm'];
const NAME = /^[a-z0-9][a-z0-9._-]*$/;
const nameError = (v) => (NAME.test(v ?? '') ? undefined : 'Usa minúsculas, números, ".", "_" o "-"');

function unwrap(value) {
  if (p.isCancel(value)) {
    p.cancel('Cancelado.');
    process.exit(0);
  }
  return value;
}

// Primero el tipo de proyecto y después los presets de ese tipo
async function choosePreset(presets) {
  const categories = [...new Set(presets.map((x) => x.category))].sort();
  const category = unwrap(await p.select({
    message: 'Tipo de proyecto',
    options: categories.map((value) => ({ value, label: value })),
  }));
  return unwrap(await p.select({
    message: 'Preset',
    options: presets.filter((x) => x.category === category).map((x) => ({ value: x.id, label: x.label })),
  }));
}

export async function ask({ name, flags, presets }) {
  if (name && nameError(name)) throw new Error(`Nombre inválido "${name}". ${nameError(name)}`);
  if (flags.pm && !PMS.includes(flags.pm)) throw new Error('--pm debe ser pnpm o npm');
  if (flags.preset && !presets.some((x) => x.id === flags.preset)) {
    throw new Error(`No existe el preset "${flags.preset}" (usa --list)`);
  }
  if (flags.yes && !(name && flags.preset)) throw new Error('--yes requiere <nombre> y --preset');
  if (!flags.yes && !process.stdin.isTTY) {
    throw new Error('Terminal no interactiva. Usa --yes --preset <id>, o "winpty zinode.cmd" en Git Bash.');
  }

  if (!flags.yes) p.intro('zinode');
  name ??= unwrap(await p.text({ message: 'Nombre del proyecto', validate: nameError }));

  const id = flags.preset ?? await choosePreset(presets);
  const preset = presets.find((x) => x.id === id);

  const fallback = preset.defaultPm ?? 'pnpm';
  const pm = flags.pm ?? (flags.yes ? fallback : unwrap(await p.select({
    message: 'Gestor de paquetes',
    initialValue: fallback,
    options: PMS.map((value) => ({ value, label: value })),
  })));

  const all = ['prod', 'dev'].flatMap((type) =>
    (preset.packages[type] ?? []).map((pkg) => ({ ...pkg, type, key: `${type}:${pkg.target ?? ''}:${pkg.name}` })));
  const optional = all.filter((x) => !x.required);

  const choose = async (message, options, initialValues) =>
    flags.yes || !options.length ? initialValues
      : unwrap(await p.multiselect({ message, options, initialValues, required: false }));

  const chosen = await choose(
    'Librerías (espacio para marcar)',
    optional.map((x) => ({ value: x.key, label: x.alias ?? x.name, hint: x.target })),
    optional.filter((x) => x.selected).map((x) => x.key),
  );

  const exts = preset.vscodeExtensions ?? [];
  const extensions = await choose('Extensiones de VS Code', exts.map((value) => ({ value, label: value })), exts);

  return { name, preset, pm, extensions, packages: all.filter((x) => x.required || chosen.includes(x.key)) };
}
