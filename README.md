# zinode

CLI para crear proyectos listos para programar con un solo comando.

[![npm](https://img.shields.io/npm/v/@vimaz/zinode)](https://www.npmjs.com/package/@vimaz/zinode)
![Node](https://img.shields.io/badge/node-%3E%3D20.12-339933)

zinode evita repetir la misma configuración en cada proyecto nuevo: estructura de carpetas, TypeScript, dependencias, extensiones de VS Code y repositorio Git.

## Contenido

- [Características](#características)
- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Uso](#uso)
- [Presets disponibles](#presets-disponibles)
- [Primeros pasos según el proyecto](#primeros-pasos-según-el-proyecto)
- [Documentación](#documentación)
- [Contribuir](#contribuir)
- [Licencia](#licencia)

## Características

- **Menú guiado** por tipo de proyecto, o ejecución directa sin preguntas.
- **Compatible con `pnpm` y `npm`**, incluidos los monorepos.
- **Selección de librerías** opcionales y extensiones de VS Code.
- **Extensible:** cada preset es un archivo JSON y una carpeta de plantilla, sin tocar el código del CLI.

## Requisitos

- Node.js 20.12 o superior. Algunas plantillas pueden requerir una versión más reciente.
- Git.
- `pnpm` o `npm`.
- Docker, solo para las bases de datos de los presets con PostgreSQL o MongoDB.

## Instalación

```bash
npm install -g @vimaz/zinode
# o
pnpm add -g @vimaz/zinode
```

Sin instalar:

```bash
npx @vimaz/zinode mi-app
```

## Uso

```bash
zinode mi-app
```

El asistente solicita el tipo de proyecto, el preset, el gestor de paquetes, las librerías y las extensiones.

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

### Sin preguntas

```bash
zinode mi-api --preset hono-api --pm pnpm --yes
```

### Opciones

| Opción | Descripción |
| :--- | :--- |
| `--preset <id>` | Preset a utilizar |
| `--pm <pnpm\|npm>` | Gestor de paquetes |
| `-y`, `--yes` | Usa los valores por defecto. Requiere nombre y `--preset` |
| `--install-exts` | Instala las extensiones en VS Code |
| `--skip-install` | Crea los archivos sin instalar dependencias |
| `-l`, `--list` | Lista los presets |
| `-v`, `--version` | Muestra la versión |
| `-h`, `--help` | Muestra la ayuda |

### Actualizar

```bash
npm update -g @vimaz/zinode
# o
pnpm update -g @vimaz/zinode
```

## Presets disponibles

| Tipo | Preset | Tecnologías |
| :--- | :--- | :--- |
| Frontend | `react-ts` | React, Vite, TypeScript, Sass |
| Frontend | `react-ts-axios-sass-zustand` | React, Axios, TanStack Query, Zustand, Sass |
| Backend | `hono-api` | Hono, TypeScript |
| Backend | `hono-ts-pg` | Hono, Drizzle, PostgreSQL |
| Backend | `fastify-ts-pg` | Fastify, Drizzle, PostgreSQL |
| Backend | `mern-api-ts` | Express, Mongoose, MongoDB |
| Full-stack | `react-ts-hono` | React y Hono en un solo paquete |
| Full-stack | `nextjs-ts-t3` | Next.js, TypeScript, Tailwind CSS |
| Monorepo | `monorepo-pnpm` | `apps/web` (React) y `apps/api` (Hono) |
| Desktop | `electron-vite-react-sqlite` | Electron, React, SQLite |

## Primeros pasos según el proyecto

Los comandos usan `npm`; con `pnpm`, sustituye `npm run` por `pnpm`.

**Web y API**

```bash
cd mi-app
npm run dev
```

**Backend con base de datos**

```bash
cp .env.example .env
npm run db:up
npm run db:generate    # solo PostgreSQL
npm run db:migrate     # solo PostgreSQL
npm run dev
```

**Escritorio (Electron)**

```bash
npm run rebuild        # compila SQLite para Electron
npm run dev
```

## Solución de problemas

Si los menús no responden en Git Bash:

```bash
winpty zinode.cmd mi-app
```

## Documentación

La [guía completa](https://github.com/zizicode/zinode/blob/HEAD/docs/GUIA.md) describe la arquitectura, cómo crear presets y cómo mantener el proyecto.

## Contribuir

1. Abre un *issue* para proponer el cambio.
2. Crea una rama y añade tu preset o mejora.
3. Prueba con `pnpm` y con `npm`.
4. Envía un *pull request*.

Para trabajar en local:

```bash
git clone https://github.com/zizicode/zinode.git
cd zinode
npm install
npm link
```

## Licencia

Consulta el archivo [LICENSE](https://github.com/zizicode/zinode/blob/HEAD/LICENSE).