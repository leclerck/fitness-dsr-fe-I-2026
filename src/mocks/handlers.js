import { http, HttpResponse, graphql } from 'msw'
import * as store from './data.js'

/** Latencia de red: 0 en Jest, ~1s en el navegador. */
export function resolveLatencyMs(nodeEnv = process.env.NODE_ENV) {
  return nodeEnv === 'test' ? 0 : 1000
}

const LATENCY_MS = resolveLatencyMs()

export function delay(ms = LATENCY_MS) {
  if (ms <= 0) return Promise.resolve()
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Handlers REST + GraphQL compartidos entre browser worker y Jest setupServer.
 * En test la latencia es 0; en el navegador se simula ~1s para ver loading.
 */
export const handlers = [
  http.get('/api/entrenamientos', async () => {
    await delay()
    return HttpResponse.json(store.listEntrenamientos())
  }),

  http.get('/api/ejercicios', async () => {
    await delay()
    return HttpResponse.json(store.listEjercicios())
  }),

  http.post('/api/entrenamientos', async ({ request }) => {
    try {
      const body = await request.json()
      const created = store.createEntrenamiento(body)
      return HttpResponse.json(created, { status: 201 })
    } catch (error) {
      return HttpResponse.json(
        { message: error.message || 'No se pudo crear el entrenamiento' },
        { status: 400 },
      )
    }
  }),

  graphql.query('GetEntrenamiento', ({ variables }) => {
    const entrenamiento = store.getEntrenamientoById(variables?.id)
    if (!entrenamiento) {
      // No se incluye 'errors' para que Apollo Client no interprete
      // la respuesta vacía (válida) como fallo de red.
      return HttpResponse.json({
        data: { entrenamiento: null },
      })
    }

    return HttpResponse.json({
      data: {
        entrenamiento: {
          id: entrenamiento.id,
          titulo: entrenamiento.titulo,
          duracion: entrenamiento.duracion,
          categoria: entrenamiento.categoria,
          caloriasQuemadas: entrenamiento.caloriasQuemadas,
          ejercicios: entrenamiento.ejercicios,
        },
      },
    })
  }),
]
