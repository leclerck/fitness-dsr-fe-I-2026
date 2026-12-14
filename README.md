# Entrenamientos (fitness-dsr-fe-I-2026)

App de entrenamiento en React: listado y creación por REST, detalle de ejercicios por GraphQL. En desarrollo y en pruebas, la API se simula con **MSW** (sin backend real).

## Stack

- React 19 + Vite + Tailwind
- React Router
- Apollo Client (GraphQL)
- MSW (REST + GraphQL mockeados)

## Requisitos

- Node.js 18+
- npm

## Cómo ejecutar

```bash
npm install
npm run dev
```

Abre la URL que muestra Vite (por defecto `http://localhost:5173`). Al iniciar, MSW registra el service worker (`public/mockServiceWorker.js`) y responde a `/api/*` y `/graphql`.

| Script | Qué hace |
|--------|----------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run preview` | Previsualiza el build |
| `npm run lint` | ESLint |

## Testing

Hay dos capas: **unitarias/integración con Jest** (MSW en Node) y **E2E con Cypress** (MSW en el navegador, igual que al usar `npm run dev`).

### Jest + Testing Library + MSW (`setupServer`)

Los tests de componentes, páginas y cliente API usan `fetch` real interceptado por MSW en Node (`src/mocks/server.js`), con los **mismos handlers** que el worker del navegador (`src/mocks/handlers.js`).

#### Infraestructura

| Pieza | Rol |
|-------|-----|
| `src/tests/jest.polyfills.js` | Polyfills de `fetch` / streams para el entorno jsdom |
| `src/tests/setupTests.js` | `server.listen` / `resetHandlers` / `close` en cada suite |
| `src/tests/test-utils.jsx` | `renderWithRouter` y `renderWithProviders` (Router + Apollo con `no-cache`) |
| `jest.config.cjs` | jsdom, babel-jest, umbral de cobertura, exclusiones |

En test, `LATENCY_MS` en los handlers es **0** (`NODE_ENV === 'test'`); en el navegador se simula ~1 s para ver estados de carga. Peticiones no manejadas fallan (`onUnhandledRequest: 'error'`).

#### Lógica de las pruebas unitarias

La suite cubre la app **por capas**, siempre con MSW cuando hay red:

1. **Mocks / datos** (`mocks/data.test.js`, `mocks/handlers.test.js`) — catálogo, CRUD in-memory, validaciones, handlers REST/GraphQL y overrides con `server.use`.
2. **API** (`api/entrenamientos.test.js`, `api/queries.test.js`) — `fetch` real vía MSW: éxito, errores con `message`, mensaje genérico y cuerpo no JSON; documento GraphQL `GetEntrenamiento`.
3. **Componentes** (`EntrenamientoCard`, `EjercicioCard`, `Layout`) — render de props, enlaces, estilos fallback de categoría.
4. **Páginas** — estados de UI con Testing Library:
   - `EntrenamientosPage`: loading → grilla, vacío, error, cleanup al desmontar.
   - `EntrenamientoDetailPage`: loading → detalle vía GraphQL, no encontrado, error Apollo, categoría desconocida.
   - `NuevoEntrenamientoPage`: catálogo, formulario (agregar/quitar ejercicios), submit OK / error, navegación mockeada.
5. **App / routing** (`App.test.jsx`) — `/`, `/entrenamientos/nuevo`, redirect de ruta desconocida y detalle con Apollo + GraphQL MSW.
6. **Apollo** (`apollo/client.test.js`) — instancia del cliente.

Patrones habituales:

- `server.use(http.get|post|graphql.query(...))` para forzar errores o respuestas alternativas sin tocar el store por defecto.
- `findBy*` / `waitFor` para aserciones asíncronas tras MSW.
- `userEvent` en flujos de formulario; `jest.mock('react-router')` solo donde hace falta espíar `navigate`.

#### Cobertura

Umbral global en `jest.config.cjs` (la suite **falla** si no se cumple): **90%** en statements, branches, lines y functions.

Se mide sobre `src/**/*.{js,jsx}`, excluyendo `main.jsx`, `mocks/browser.js`, `mocks/server.js`, utilidades de test, archivos `*.test.*` y `assets/`.

Último reporte (`npm run test:coverage`):

| Métrica | Cubierto | Total | % |
|---------|----------|-------|---|
| Statements | 159 | 159 | **100%** |
| Branches | 79 | 81 | **~97.5%** |
| Functions | 61 | 61 | **100%** |
| Lines | 159 | 159 | **100%** |

Los 2 branches sin cubrir corresponden sobre todo al camino “no test” de latencia en `handlers.js` (delay de browser) y a un condicional residual en el formulario de creación. El HTML detallado queda en `coverage/lcov-report/`.

```bash
npm test                 # suite Jest
npm run test:coverage    # Jest + reporte de cobertura
```

### Cypress (E2E)

Los E2E abren la app en un browser real contra Vite. MSW corre como en desarrollo (`worker.start` en `src/main.jsx`).

Specs: `cypress/e2e/entrenamientos.cy.js` (listado, detalle, crear, ruta desconocida).

Config relevante en `cypress.config.js`:

- `baseUrl`: `http://127.0.0.1:5173`
- `defaultCommandTimeout`: 10000 ms
- `screenshotOnRunFailure`: `true`
- `video`: `false`

```bash
npm run test:e2e    # levanta Vite en 127.0.0.1:5173 y corre Cypress headless
npm run cy:open     # UI interactiva (con la app ya corriendo, p. ej. npm run dev:e2e)
npm run cy:run      # solo Cypress headless (requiere servidor activo)
```

`test:e2e` usa `dev:e2e` (`vite --host 127.0.0.1`) para que el wait del script encuentre el puerto en Windows.

Capturas y videos de Cypress están en `.gitignore` (`cypress/screenshots`, `cypress/videos`).

## Estructura útil

```
src/
  api/           # fetch REST + query GraphQL
  apollo/        # cliente Apollo
  components/
  pages/
  mocks/         # data, handlers, browser worker, server Jest
  tests/         # setup Jest, polyfills, utilidades de render
coverage/
  lcov-report/   # reporte lcov
  src/           # reporte resumen src
cypress/
  e2e/           # specs E2E
  support/       # archivo de soporte Cypress
public/          # estáticos + mockServiceWorker.js
```

## Nota sobre `mockServiceWorker.js`

Ese archivo en `public/` es el service worker de MSW para el navegador. Conviene versionarlo junto al resto del proyecto (y regenerarlo con `npx msw init public/` si se actualiza la versión de `msw`).
