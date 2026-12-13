import {
  fetchEntrenamientos,
  fetchEjercicios,
  createEntrenamiento,
} from './entrenamientos.js'

describe('api/entrenamientos', () => {
  beforeEach(() => {
    global.fetch = jest.fn()
  })

  afterEach(() => {
    jest.resetAllMocks()
  })

  test('fetchEntrenamientos retorna JSON en éxito', async () => {
    const payload = [{ id: 'en-1', titulo: 'A' }]
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => payload,
    })

    await expect(fetchEntrenamientos()).resolves.toEqual(payload)
    expect(global.fetch).toHaveBeenCalledWith('/api/entrenamientos')
  })

  test('fetchEjercicios retorna JSON en éxito', async () => {
    const payload = [{ id: 'ej-1', nombre: 'Burpees' }]
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => payload,
    })

    await expect(fetchEjercicios()).resolves.toEqual(payload)
  })

  test('createEntrenamiento envía POST y retorna creado', async () => {
    const body = { titulo: 'Nuevo' }
    const created = { id: 'en-x', titulo: 'Nuevo' }
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => created,
    })

    await expect(createEntrenamiento(body)).resolves.toEqual(created)
    expect(global.fetch).toHaveBeenCalledWith('/api/entrenamientos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  })

  test('lanza mensaje del servidor cuando falla', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Error custom' }),
    })

    await expect(fetchEntrenamientos()).rejects.toThrow('Error custom')
  })

  test('lanza mensaje genérico si no hay message', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      json: async () => ({}),
    })

    await expect(fetchEjercicios()).rejects.toThrow(
      'Ocurrió un error en la solicitud',
    )
  })

  test('lanza mensaje genérico si json falla', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      json: async () => {
        throw new Error('bad json')
      },
    })

    await expect(createEntrenamiento({})).rejects.toThrow(
      'Ocurrió un error en la solicitud',
    )
  })
})
