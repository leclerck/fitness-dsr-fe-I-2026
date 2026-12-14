import { http, HttpResponse } from 'msw'
import { server } from '../mocks/server.js'
import {
  fetchEntrenamientos,
  fetchEjercicios,
  createEntrenamiento,
} from './entrenamientos.js'

describe('api/entrenamientos (MSW + fetch)', () => {
  test('fetchEntrenamientos retorna JSON en éxito', async () => {
    const data = await fetchEntrenamientos()
    expect(Array.isArray(data)).toBe(true)
    expect(data[0]).toHaveProperty('titulo')
  })

  test('fetchEjercicios retorna JSON en éxito', async () => {
    const data = await fetchEjercicios()
    expect(Array.isArray(data)).toBe(true)
    expect(data[0]).toHaveProperty('caloriasPorRep')
  })

  test('createEntrenamiento envía POST y retorna creado', async () => {
    const created = await createEntrenamiento({
      titulo: 'Nuevo via API',
      duracion: 20,
      categoria: 'Cardio',
      ejercicios: [{ ejercicioId: 'ej-1', repeticiones: 2 }],
    })
    expect(created.titulo).toBe('Nuevo via API')
    expect(created.caloriasQuemadas).toBe(16)
    expect(created.id).toEqual(expect.any(String))
  })

  test('lanza mensaje del servidor cuando falla', async () => {
    server.use(
      http.get('/api/entrenamientos', () =>
        HttpResponse.json({ message: 'Error custom' }, { status: 500 }),
      ),
    )
    await expect(fetchEntrenamientos()).rejects.toThrow('Error custom')
  })

  test('lanza mensaje genérico si no hay message', async () => {
    server.use(
      http.get('/api/ejercicios', () => HttpResponse.json({}, { status: 500 })),
    )
    await expect(fetchEjercicios()).rejects.toThrow(
      'Ocurrió un error en la solicitud',
    )
  })

  test('lanza mensaje genérico si json falla', async () => {
    server.use(
      http.post('/api/entrenamientos', () =>
        new HttpResponse('not-json', {
          status: 500,
          headers: { 'Content-Type': 'text/plain' },
        }),
      ),
    )
    await expect(createEntrenamiento({})).rejects.toThrow(
      'Ocurrió un error en la solicitud',
    )
  })
})
