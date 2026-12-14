import { http, HttpResponse } from 'msw'
import { server } from './server.js'
import { handlers, delay, resolveLatencyMs } from './handlers.js'
import * as store from './data.js'

describe('mocks/handlers (MSW + fetch)', () => {
  test('registra handlers REST y GraphQL', () => {
    expect(handlers).toHaveLength(4)
  })

  test('resolveLatencyMs es 0 en test y 1000 fuera de test', () => {
    expect(resolveLatencyMs('test')).toBe(0)
    expect(resolveLatencyMs('development')).toBe(1000)
    expect(resolveLatencyMs()).toBe(0)
  })

  test('GET /api/entrenamientos lista resúmenes', async () => {
    const res = await fetch('/api/entrenamientos')
    const data = await res.json()
    expect(res.status).toBe(200)
    expect(Array.isArray(data)).toBe(true)
    expect(data[0]).toHaveProperty('titulo')
  })

  test('GET /api/ejercicios lista catálogo', async () => {
    const res = await fetch('/api/ejercicios')
    const data = await res.json()
    expect(res.status).toBe(200)
    expect(data[0]).toHaveProperty('caloriasPorRep')
  })

  test('POST /api/entrenamientos crea con 201', async () => {
    const res = await fetch('/api/entrenamientos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        titulo: 'Desde handler',
        duracion: 15,
        categoria: 'Movilidad',
        ejercicios: [{ ejercicioId: 'ej-8', repeticiones: 5 }],
      }),
    })
    const data = await res.json()
    expect(res.status).toBe(201)
    expect(data.titulo).toBe('Desde handler')
    expect(data.caloriasQuemadas).toBe(5)
  })

  test('POST /api/entrenamientos retorna 400 si es inválido', async () => {
    const res = await fetch('/api/entrenamientos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        titulo: '',
        duracion: 10,
        categoria: 'Cardio',
        ejercicios: [{ ejercicioId: 'ej-1', repeticiones: 1 }],
      }),
    })
    const data = await res.json()
    expect(res.status).toBe(400)
    expect(data.message).toMatch(/título/i)
  })

  test('GraphQL GetEntrenamiento retorna detalle', async () => {
    const res = await fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        operationName: 'GetEntrenamiento',
        query: `
          query GetEntrenamiento($id: ID!) {
            entrenamiento(id: $id) {
              id
              titulo
              ejercicios { id nombre }
            }
          }
        `,
        variables: { id: 'en-1' },
      }),
    })
    const body = await res.json()
    expect(body.data.entrenamiento.id).toBe('en-1')
    expect(body.data.entrenamiento.ejercicios.length).toBeGreaterThan(0)
  })

  test('GraphQL GetEntrenamiento retorna null si no existe', async () => {
    const res = await fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        operationName: 'GetEntrenamiento',
        query: `
          query GetEntrenamiento($id: ID!) {
            entrenamiento(id: $id) { id }
          }
        `,
        variables: { id: 'en-missing' },
      }),
    })
    const body = await res.json()
    expect(body.data.entrenamiento).toBeNull()
    expect(body.errors).toBeUndefined()
  })

  test('delay con ms > 0 espera y resuelve', async () => {
    const start = Date.now()
    await delay(5)
    expect(Date.now() - start).toBeGreaterThanOrEqual(4)
  })

  test('delay con ms <= 0 resuelve de inmediato', async () => {
    await expect(delay(0)).resolves.toBeUndefined()
  })

  test('POST usa mensaje por defecto si el error no tiene message', async () => {
    jest.spyOn(store, 'createEntrenamiento').mockImplementation(() => {
      throw new Error('')
    })

    const res = await fetch('/api/entrenamientos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        titulo: 'X',
        duracion: 10,
        categoria: 'Cardio',
        ejercicios: [{ ejercicioId: 'ej-1', repeticiones: 1 }],
      }),
    })
    const data = await res.json()
    expect(res.status).toBe(400)
    expect(data.message).toBe('No se pudo crear el entrenamiento')
  })

  test('server.use puede sobreescribir un handler', async () => {
    server.use(
      http.get('/api/entrenamientos', () =>
        HttpResponse.json([{ id: 'x', titulo: 'Override' }]),
      ),
    )
    const res = await fetch('/api/entrenamientos')
    const data = await res.json()
    expect(data).toEqual([{ id: 'x', titulo: 'Override' }])
  })
})
