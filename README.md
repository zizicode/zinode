# zinode

CLI en Node.js para crear proyectos desde presets declarativos, con `pnpm` o `npm`.

## Contenido

1. [Instalación](#1-instalación)
2. [Uso](#2-uso)
3. [Cómo funciona](#3-cómo-funciona)
4. [Estructura](#4-estructura)
5. [Presets](#5-presets)
6. [Templates](#6-templates)
7. [Cómo agregar cosas](#7-cómo-agregar-cosas)
8. [Reglas de arquitectura](#8-reglas-de-arquitectura)
9. [Mantenimiento](#9-mantenimiento)
10. [Problemas comunes](#10-problemas-comunes)
11. [Estado y pendientes](#11-estado-y-pendientes)

## 1. Instalación

Requisitos: Node.js 20.12 o superior, Git y el gestor que vayas a usar (`pnpm` o `npm`). Las plantillas usan Vite y pnpm recientes, que pueden pedir una versión de Node más nueva que el propio CLI.

```bash
cd zinode        # carpeta del código
npm install
npm link         # registra el comando "zinode" en el sistema
zinode --version
```

Para quitarlo: `npm uninstall -g zinode`.

## 2. Uso

```bash
zinode                      # pregunta todo
zinode mi-app               # ya con nombre
zinode mi-app --preset react-ts-hono --pm pnpm --yes
zinode --list
```

| Opción | Efecto |
| :--- | :--- |
| `--preset <id>` | Elige el preset |
| `--pm <pnpm\|npm>` | Elige el gestor |
| `-y`, `--yes` | Sin preguntas. Requiere nombre y `--preset` |
| `--install-exts` | Instala las extensiones con el comando `code` |
| `--skip-install` | Crea los archivos sin instalar dependencias |
| `-l`, `--list` | Lista los presets |
| `-v`, `--version` | Muestra la versión |
| `-h`, `--help` | Muestra la ayuda |

El nombre del proyecto empieza por una minúscula o un número y admite además `.`, `_` y `-`.

En los menús: flechas para moverte, espacio para marcar, Enter para confirmar y Ctrl+C para salir.

Con `--skip-install` las librerías **no quedan anotadas** en `package.json`, porque se agregan durante la instalación.

### Lo que se genera

| Tipo | Preset | Genera |
| :--- | :--- | :--- |
| Frontend | `react-ts` | Web React con Vite y Sass |
| API | `hono-api` | API Hono |
| Full-stack | `react-ts-hono` | Web y API en un solo paquete |
| Monorepo | `monorepo-pnpm` | `apps/web` y `apps/api` (con pnpm o npm) |

La web usa el puerto 5173 y la API el 3000 (ruta `/api/health`). En Full-stack y Monorepo, la web redirige `/api` a la API.

```bash
cd mi-app
pnpm dev         # o: npm run dev
pnpm build       # o: npm run build
```

Supabase y Zustand quedan solo instalados: no se genera cliente ni store. Para Supabase, copia `.env.example` a `.env` y completa los valores (en el monorepo está en `apps/web`). La API no carga `.env` por sí sola.

## 3. Cómo funciona

El motor (`src/`) no sabe nada de React ni de Hono. Lee **presets** (qué instalar) y copia **templates** (qué archivos crear).

```text
argumentos → preguntas → validaciones → copia de templates
  → extensiones de VS Code → instalación → postInstall → siguientes pasos
```

1. `cli.mjs` interpreta los argumentos y carga los presets.
2. `prompts.mjs` pregunta lo que no vino por argumentos.
3. Se comprueba que la carpeta no exista y que el gestor esté en el `PATH`.
4. `template.mjs` copia `templates/_shared/` y luego `templates/<template>/`. Si dos archivos coinciden, gana el del template.
5. `vscode.mjs` escribe `.vscode/extensions.json`.
6. `installer.mjs` ejecuta `install` y después un `add` por cada combinación de tipo (`prod` o `dev`) y `target`.
7. Se ejecutan los comandos `postInstall`. Si uno falla, solo muestra un aviso.

## 4. Estructura

```text
zinode/
├── bin/zinode.mjs       # Punto de entrada: llama a main() y muestra errores
├── src/
│   ├── cli.mjs          # Argumentos y orden del flujo
│   ├── prompts.mjs      # Menús y validación de entradas
│   ├── presets.mjs      # Carga y valida presets/*.json
│   ├── template.mjs     # Copia archivos y reemplaza variables
│   ├── installer.mjs    # Traduce a comandos pnpm / npm
│   ├── vscode.mjs       # Extensiones
│   └── updater.mjs      # zinode update
├── presets/             # Un JSON por preset
├── templates/
│   ├── _shared/         # Archivos comunes a todos
│   ├── react-ts/
│   ├── hono-api/
│   ├── react-ts-hono/
│   └── monorepo-pnpm/
├── package.json
└── README.md
```

Dependencias del CLI: `@clack/prompts` (menús) y `cross-spawn` (ejecuta `npm.cmd` y `pnpm.cmd` en Windows).

## 5. Presets

| Campo | Obligatorio | Descripción |
| :--- | :---: | :--- |
| `id` | Sí | Valor de `--preset` |
| `label` | Sí | Texto del menú |
| `category` | Sí | Tipo de proyecto. El menú agrupa por este texto, así que escríbelo igual en todos los del mismo tipo |
| `template` | Sí | Carpeta dentro de `templates/` |
| `packages` | Sí | Objeto con listas `prod` y `dev` |
| `defaultPm` | No | `pnpm` (por defecto) o `npm` |
| `vscodeExtensions` | No | IDs de extensiones, marcadas por defecto |
| `postInstall` | No | Comandos separados por espacios, sin comillas, `&&` ni tuberías |
| `workspaces` | Monorepos | Rutas para el campo `workspaces` de npm |
| `npmScripts` | Monorepos | Reemplaza `scripts` de la raíz cuando se usa npm |

Cada paquete admite:

| Campo | Descripción |
| :--- | :--- |
| `name` | Nombre en npm. Puede fijar versión: `sass-embedded@1` |
| `required` | Se instala siempre y no aparece en el menú |
| `selected` | Aparece marcado. Con `--yes` se instala |
| `alias` | Nombre que muestra el menú |
| `target` | Carpeta del monorepo, por ejemplo `apps/web` |
| `root` | `true` para instalar en la raíz de un monorepo (pnpm usa `-w`) |

Un paquete sin `required` ni `selected` aparece desmarcado.

## 6. Templates

Son archivos normales. Se reemplazan estas variables:

| Variable | Valor |
| :--- | :--- |
| `{{PROJECT_NAME}}` | Nombre del proyecto |
| `{{PACKAGE_MANAGER}}` | `pnpm` o `npm` |
| `{{WORKSPACE_VERSION}}` | `workspace:*` en pnpm, `*` en npm |

- El reemplazo aplica a JSON, JS/TS, HTML, CSS/SCSS, Markdown, YAML, `.example` y archivos que empiezan por punto. Para otro tipo, amplía `TEXT` en `src/template.mjs`.
- Guarda `.gitignore` como `_gitignore`: npm excluye los `.gitignore` al publicar.
- No escribas las librerías en el `package.json` del template. Van en el preset.
- `pnpm-workspace.yaml` se elimina al usar npm.
- pnpm bloquea los scripts de instalación de las dependencias. Autoriza en `allowBuilds` los que necesites.

## 7. Cómo agregar cosas

### Una librería

Añádela a `prod` o `dev` del preset. Por ejemplo, en `prod`:

```json
{ "name": "zod", "selected": true }
```

### Una extensión de VS Code

Añade su ID a `vscodeExtensions`.

### Un archivo para todos los proyectos

Ponlo en `templates/_shared/`.

### Un preset nuevo

Ejemplo completo: un script de Node con TypeScript, en un tipo nuevo llamado `Script`.

`presets/node-ts.json`

```json
{
  "id": "node-ts",
  "label": "Script Node + TS",
  "category": "Script",
  "template": "node-ts",
  "packages": {
    "prod": [],
    "dev": [
      { "name": "typescript", "required": true },
      { "name": "tsx", "required": true },
      { "name": "@types/node", "required": true }
    ]
  },
  "postInstall": ["git init"]
}
```

`templates/node-ts/package.json`

```json
{
  "name": "{{PROJECT_NAME}}",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc"
  }
}
```

`templates/node-ts/tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "types": ["node"]
  },
  "include": ["src"]
}
```

`templates/node-ts/src/index.ts`

```ts
console.log('{{PROJECT_NAME}}');
```

`templates/node-ts/pnpm-workspace.yaml`

```yaml
allowBuilds:
  esbuild: true
```

No hay que tocar `src/`: el preset y su tipo aparecen solos en el menú y en `--list`.

Para partir de un preset existente, copia su JSON y su carpeta de template, y cambia `id`, `label`, `category` y `template`.

### Una opción o función del CLI

1. Declara la opción en `parseArgs` y en `HELP`, dentro de `src/cli.mjs`.
2. Pon la lógica en el módulo que corresponda, o en uno nuevo en `src/`.
3. Llámala desde `main()`.

Para soportar otro gestor (Yarn, Bun) hay que cambiar `PMS` en `prompts.mjs`, `addArgs` en `installer.mjs`, y revisar en `template.mjs` y `cli.mjs` las partes que distinguen `pnpm` de `npm`.

## 8. Reglas de arquitectura

1. Lo específico de una tecnología va en `presets/` y `templates/`, no en `src/`.
2. Cada módulo de `src/` tiene una sola responsabilidad.
3. Todo comando externo pasa por `run()` de `installer.mjs`. La excepción es leer la salida de un comando, como hace `updater.mjs`.
4. Todo debe funcionar en Windows: usa `path.join` y evita comandos exclusivos de Bash.
5. Cada preset se prueba con `pnpm` y con `npm`.

## 9. Mantenimiento

### Probar antes de publicar

Desde una carpeta temporal, fuera del repositorio:

```bash
zinode prueba-pnpm --preset node-ts --pm pnpm --yes
zinode prueba-npm  --preset node-ts --pm npm --yes
```

En cada una ejecuta `build` y `dev`. Repite con los presets afectados.

### Subir a Git (una sola vez)

```bash
git init
git add .
git commit -m "Versión inicial"
git branch -M main
git remote add origin https://github.com/<usuario>/zinode.git
git push -u origin main
```

En otros equipos, clona el repositorio y ejecuta `npm install` y `npm link`. Así `zinode update` funciona: hace `git pull --ff-only` y, si hubo cambios, `npm install`. Si editaste archivos localmente y el pull falla, guarda o confirma esos cambios primero.

### Versiones

Con los cambios ya confirmados:

```bash
npm version patch     # correcciones
npm version minor     # presets o funciones nuevas
npm version major     # cambios incompatibles
git push --follow-tags
```

### Dependencias

- Las librerías de los proyectos se instalan en su última versión, salvo que el preset fije otra. Una versión mayor nueva puede romper un template, así que prueba de vez en cuando.
- Las del CLI: `npm outdated` y `npm update`. Las versiones mayores revísalas una a una; `cross-spawn` está en la 7 porque la 8 cambia cómo se importa.

### Publicar en npm (opcional)

```bash
npm login
npm publish
```

Con esa instalación se actualiza con `npm update -g zinode`.

## 10. Problemas comunes

| Síntoma | Solución |
| :--- | :--- |
| Los menús no responden en Git Bash | `winpty zinode.cmd mi-app` |
| `zinode: command not found` | Repite `npm link` y abre otra terminal |
| `La carpeta "x" ya existe` | Usa otro nombre o bórrala |
| Falla la instalación | Revisa el error, borra la carpeta creada y vuelve a ejecutar |
| pnpm indica scripts ignorados | Añade el paquete a `allowBuilds` del template |
| `No existe el preset` | Revisa el `id` con `zinode --list` |

## 11. Estado y pendientes

Probado en Linux: los cuatro presets, creación y build con ambos gestores. En Windows con Git Bash se ha comprobado la creación de `react-ts-hono` con pnpm. **Sin probar:** `zinode update`.

Pendiente:

- Presets `expo-native` y `electron-desktop`.
- Aviso de versión nueva y publicación automática con GitHub Actions.
- Hooks en `scripts/` (Python o Bash).
- Pruebas automatizadas.
- Arranque de producción para la API.