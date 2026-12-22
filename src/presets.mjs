import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../presets/', import.meta.url);

export function loadPresets() {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((file) => {
      const preset = JSON.parse(readFileSync(new URL(file, dir), 'utf8'));
      for (const key of ['id', 'label', 'category', 'template', 'packages']) {
        if (!preset[key]) throw new Error(`Preset ${file}: falta "${key}"`);
      }
      return preset;
    });
}
