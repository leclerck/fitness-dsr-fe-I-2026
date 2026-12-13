import { http, HttpResponse } from 'msw/http'
import { graphql } from 'msw/graphql'
import {
  listEntrenamientos,
  listEjercicios,
  getEntrenamientoById,
  createEntrenamiento,
} from './data.js'

const apiGraphql = graphql.link('/graphql')

export const handlers = [
  http.get('/api/entrenamientos', () => {
    return HttpResponse.json(listEntrenamientos())
  }),

  http.get('/api/ejercicios', () => {
    return HttpResponse.json(listEjercicios())
  }),

  http.post('/api/entrenamientos', async ({ request }) => {
    try {
      const body = await request.json()
      const created = createEntrenamiento(body)
      return HttpResponse.json(created, { status: 201 })
    } catch (error) {
      return HttpResponse.json(
        { message: error.message || 'No se pudo crear el entrenamiento' },
        { status: 400 },
      )
    }
  }),

  apiGraphql.query('GetEntrenamiento', ({ variables }) => {
    const entrenamiento = getEntrenamientoById(variables?.id)
    if (!entrenamiento) {
      return HttpResponse.json({
        data: { entrenamiento: null },
        errors: [
          {
            message: `Entrenamiento no encontrado: ${variables?.id}`,
          },
        ],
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
