jest.mock('msw/http', () => {
  globalThis.__mswResolvers = globalThis.__mswResolvers || []
  return {
    http: {
      get: (path, resolver) => {
        const handler = { kind: 'http-get', path, resolver }
        globalThis.__mswResolvers.push(handler)
        return handler
      },
      post: (path, resolver) => {
        const handler = { kind: 'http-post', path, resolver }
        globalThis.__mswResolvers.push(handler)
        return handler
      },
    },
    HttpResponse: {
      json: (body, init = {}) => ({
        body,
        status: init.status ?? 200,
        async json() {
          return body
        },
      }),
    },
  }
})

jest.mock('msw/graphql', () => {
  globalThis.__mswResolvers = globalThis.__mswResolvers || []
  return {
    graphql: {
      link: () => ({
        query: (name, resolver) => {
          const handler = { kind: 'graphql-query', name, resolver }
          globalThis.__mswResolvers.push(handler)
          return handler
        },
      }),
    },
  }
})

describe('mocks/handlers', () => {
  let handlers
  let resolvers

  beforeAll(async () => {
    ;({ handlers } = await import('./handlers.js'))
    resolvers = globalThis.__mswResolvers
  })

  test('registra handlers REST y GraphQL', () => {
    expect(handlers).toHaveLength(4)
    expect(resolvers.map((h) => h.kind)).toEqual([
      'http-get',
      'http-get',
      'http-post',
      'graphql-query',
    ])
  })

  test('GET entrenamientos lista resúmenes', async () => {
    const listHandler = resolvers.find((h) => h.path === '/api/entrenamientos')
    const response = await listHandler.resolver()
    expect(response.status).toBe(200)
    expect(Array.isArray(response.body)).toBe(true)
    expect(response.body[0]).toHaveProperty('titulo')
  })

  test('GET ejercicios lista catálogo', async () => {
    const listHandler = resolvers.find((h) => h.path === '/api/ejercicios')
    const response = await listHandler.resolver()
    expect(response.status).toBe(200)
    expect(response.body[0]).toHaveProperty('caloriasPorRep')
  })

  test('POST entrenamientos crea con 201', async () => {
    const createHandler = resolvers.find((h) => h.kind === 'http-post')
    const response = await createHandler.resolver({
      request: {
        json: async () => ({
          titulo: 'Desde handler',
          duracion: 15,
          categoria: 'Movilidad',
          ejercicios: [{ ejercicioId: 'ej-8', repeticiones: 5 }],
        }),
      },
    })
    expect(response.status).toBe(201)
    expect(response.body.titulo).toBe('Desde handler')
    expect(response.body.caloriasQuemadas).toBe(5)
  })

  test('POST entrenamientos retorna 400 si es inválido', async () => {
    const createHandler = resolvers.find((h) => h.kind === 'http-post')
    const response = await createHandler.resolver({
      request: {
        json: async () => ({
          titulo: '',
          duracion: 10,
          categoria: 'Cardio',
          ejercicios: [{ ejercicioId: 'ej-1', repeticiones: 1 }],
        }),
      },
    })
    expect(response.status).toBe(400)
    expect(response.body.message).toMatch(/título/i)
  })

  test('GraphQL GetEntrenamiento retorna detalle', async () => {
    const gqlHandler = resolvers.find((h) => h.kind === 'graphql-query')
    const response = await gqlHandler.resolver({ variables: { id: 'en-1' } })
    expect(response.body.data.entrenamiento.id).toBe('en-1')
    expect(response.body.data.entrenamiento.ejercicios.length).toBeGreaterThan(0)
  })

  test('GraphQL GetEntrenamiento retorna error si no existe', async () => {
    const gqlHandler = resolvers.find((h) => h.kind === 'graphql-query')
    const response = await gqlHandler.resolver({
      variables: { id: 'en-missing' },
    })
    expect(response.body.data.entrenamiento).toBeNull()
    expect(response.body.errors[0].message).toMatch(/no encontrado/i)
  })
})
