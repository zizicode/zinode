# ⚡ zinode

**Crea proyectos listos para programar con un solo comando.**

![Node](https://img.shields.io/badge/node-%3E%3D20.12-339933?logo=node.js&logoColor=white)
![Gestores](https://img.shields.io/badge/pnpm%20%7C%20npm-compatibles-F69220)

zinode es un pequeño CLI para dejar de repetir la misma configuración en cada proyecto nuevo: carpetas, TypeScript, Sass, dependencias, extensiones de VS Code y `git init`.

```console
$ zinode mi-app
┌  zinode
◇  Tipo de proyecto
│  Frontend
◇  Preset
│  React + TS + Sass
◇  Gestor de paquetes
│  pnpm
```

## ✨ Qué hace

- 🧭 Menú por tipo de proyecto, o un solo comando sin preguntas.
- 📦 Funciona con `pnpm` y `npm`, incluidos los monorepos.
- ✅ Tú eliges las librerías opcionales y las extensiones de VS Code.
- 🧩 Los presets son JSON y carpetas: agregar uno no requiere tocar el código.

## 🧱 Presets

| Tipo | Preset | Incluye |
| :--- | :--- | :--- |
| Frontend | `react-ts` | React, Vite, TypeScript, Sass |
| API | `hono-api` | Hono, TypeScript, tsx |
| Full-stack | `react-ts-hono` | React y Hono en un solo proyecto |
| Monorepo | `monorepo-pnpm` | `apps/web` y `apps/api` |

Según el preset, puedes sumar Supabase, Zustand, Axios o Zod.

## 🚀 Instalación

Necesitas Node.js 20.12 o superior (las plantillas pueden pedir una versión más reciente), Git y `pnpm` o `npm`.

```bash
git clone https://github.com/<usuario>/zinode.git
cd zinode
npm install
npm link
```

## 🛠️ Uso

```bash
zinode mi-app                                        # con menús
zinode mi-api --preset hono-api --pm pnpm --yes      # sin preguntas
zinode --list                                        # ver presets
zinode update                                        # actualizar zinode
```

Si en Git Bash los menús no responden, usa `winpty zinode.cmd mi-app`.

## 📚 Documentación

La [guía completa](docs/GUIA.md) explica cómo funciona por dentro, cómo crear tus propios presets y cómo mantener el proyecto.

## 🗺️ Próximos pasos

- [ ] Preset para móvil con Expo
- [ ] Preset de escritorio con Electron
- [ ] Pruebas automatizadas
- [ ] Publicación en npm

## 🤝 Contribuir

Las ideas y los presets nuevos son bienvenidos. Abre un *issue* o un *pull request*, y prueba tus cambios con `pnpm` y con `npm`.