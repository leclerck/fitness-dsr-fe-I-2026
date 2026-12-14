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

- Arranque / reset / cierre del server: `src/tests/setupTests.js`
- En test, los handlers no aplican el delay de ~1 s (sí lo hacen en el browser para ver estados de carga)
- Cobertura mínima global: **90%** (statements, branches, lines, functions)

```bash
npm test                 # suite Jest
npm run test:coverage    # Jest + reporte de cobertura
```

Los tests de red usan `server.use(...)` para forzar errores o respuestas alternativas. El store mock (`src/mocks/data.js`) se prueba también de forma unitaria.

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
cypress/
  e2e/           # specs E2E
  support/       # archivo de soporte Cypress
public/          # estáticos + mockServiceWorker.js
```

## Nota sobre `mockServiceWorker.js`

Ese archivo en `public/` es el service worker de MSW para el navegador. Conviene versionarlo junto al resto del proyecto (y regenerarlo con `npx msw init public/` si se actualiza la versión de `msw`).
