import { ENTRENAMIENTO_QUERY } from './queries.js'

describe('api/queries', () => {
  test('ENTRENAMIENTO_QUERY es un documento GraphQL GetEntrenamiento', () => {
    expect(ENTRENAMIENTO_QUERY.definitions[0].name.value).toBe(
      'GetEntrenamiento',
    )
    expect(ENTRENAMIENTO_QUERY.loc.source.body).toContain('entrenamiento(id:')
    expect(ENTRENAMIENTO_QUERY.loc.source.body).toContain('ejercicios')
  })
})
