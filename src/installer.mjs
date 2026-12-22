import spawn from 'cross-spawn'; // resuelve npm.cmd / pnpm.cmd en Windows

export function hasCommand(cmd) {
  return spawn.sync(cmd, ['--version'], { stdio: 'ignore' }).status === 0;
}

export function run(cmd, args, cwd, { optional = false } = {}) {
  const ok = spawn.sync(cmd, args, { cwd, stdio: 'inherit' }).status === 0;
  if (!ok && !optional) throw new Error(`Falló: ${cmd} ${args.join(' ')} (en ${cwd ?? '.'})`);
  return ok;
}

export function addArgs(pm, names, { dev, target }) {
  if (pm === 'pnpm') {
    return [...(target ? ['--filter', `./${target}`] : []), 'add', ...(dev ? ['-D'] : []), ...names];
  }
  return ['install', ...(target ? ['-w', target] : []), ...(dev ? ['-D'] : []), ...names];
}

export function installPackages({ pm, packages, cwd }) {
  const groups = Map.groupBy
    ? Map.groupBy(packages, (x) => `${x.type}|${x.target ?? ''}`)
    : packages.reduce((m, x) => {
        const k = `${x.type}|${x.target ?? ''}`;
        return m.set(k, [...(m.get(k) ?? []), x]);
      }, new Map());

  run(pm, ['install'], cwd);
  for (const [key, list] of groups) {
    const [type, target] = key.split('|');
    // En la raíz de un workspace pnpm exige -w
    const args = addArgs(pm, list.map((x) => x.name), { dev: type === 'dev', target });
    if (pm === 'pnpm' && !target && list.some((x) => x.root)) args.push('-w');
    run(pm, args, cwd);
  }
}
