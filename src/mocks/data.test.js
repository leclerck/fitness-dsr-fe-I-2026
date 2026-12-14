import {
  listEjercicios,
  listEntrenamientos,
  getEntrenamientoById,
  createEntrenamiento,
  CATEGORIAS,
} from './data.js'

/**
 * Pruebas de los mocks de data.
 * Verifica que se exporten las categorías válidas.
 * Verifica que se obtengan los ejercicios y entrenamientos.
 * Verifica que se creen entrenamientos y ejercicios.
 * Verifica que se devuelvan errores si los datos son inválidos.
 * Verifica que se devuelvan errores si los datos no existen.
 */
describe('mocks/data', () => {
  test('exporta categorías válidas', () => {
    expect(CATEGORIAS).toEqual(['Cardio', 'Fuerza', 'Movilidad'])
  })

  test('listEjercicios retorna el catálogo', () => {
    const ejercicios = listEjercicios()
    expect(ejercicios.length).toBeGreaterThanOrEqual(8)
    expect(ejercicios[0]).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        nombre: expect.any(String),
        caloriasPorRep: expect.any(Number),
      }),
    )
  })

  test('listEntrenamientos retorna resúmenes', () => {
    const list = listEntrenamientos()
    expect(list.length).toBeGreaterThan(0)
    expect(list[0]).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        titulo: expect.any(String),
        duracion: expect.any(Number),
        categoria: expect.any(String),
        caloriasQuemadas: expect.any(Number),
      }),
    )
    expect(list[0]).not.toHaveProperty('ejercicios')
  })

  test('getEntrenamientoById encuentra y no encuentra', () => {
    const found = getEntrenamientoById('en-1')
    expect(found).toEqual(
      expect.objectContaining({
        id: 'en-1',
        ejercicios: expect.any(Array),
      }),
    )
    expect(getEntrenamientoById('no-existe')).toBeNull()
  })

  test('createEntrenamiento calcula calorías y agrega al listado', () => {
    const before = listEntrenamientos().length
    const created = createEntrenamiento({
      titulo: '  Rutina test  ',
      duracion: 20,
      categoria: 'Cardio',
      ejercicios: [
        { ejercicioId: 'ej-1', repeticiones: 10 },
        { ejercicioId: 'ej-2', repeticiones: 4 },
      ],
    })

    expect(created.titulo).toBe('Rutina test')
    expect(created.caloriasQuemadas).toBe(10 * 8 + 4 * 5)
    expect(listEntrenamientos().length).toBe(before + 1)
    expect(getEntrenamientoById(created.id)?.ejercicios).toHaveLength(2)
  })

  test('createEntrenamiento valida título', () => {
    expect(() =>
      createEntrenamiento({
        titulo: '   ',
        duracion: 10,
        categoria: 'Cardio',
        ejercicios: [{ ejercicioId: 'ej-1', repeticiones: 1 }],
      }),
    ).toThrow('El título es obligatorio')
  })

  test('createEntrenamiento valida duración', () => {
    expect(() =>
      createEntrenamiento({
        titulo: 'X',
        duracion: 0,
        categoria: 'Cardio',
        ejercicios: [{ ejercicioId: 'ej-1', repeticiones: 1 }],
      }),
    ).toThrow('La duración debe ser mayor a 0')
  })

  test('createEntrenamiento valida categoría', () => {
    expect(() =>
      createEntrenamiento({
        titulo: 'X',
        duracion: 10,
        categoria: 'Yoga',
        ejercicios: [{ ejercicioId: 'ej-1', repeticiones: 1 }],
      }),
    ).toThrow('Categoría inválida')
  })

  test('createEntrenamiento valida ejercicios', () => {
    expect(() =>
      createEntrenamiento({
        titulo: 'X',
        duracion: 10,
        categoria: 'Fuerza',
        ejercicios: [],
      }),
    ).toThrow('Debes agregar al menos un ejercicio')
  })

  test('createEntrenamiento falla si el ejercicio no existe', () => {
    expect(() =>
      createEntrenamiento({
        titulo: 'X',
        duracion: 10,
        categoria: 'Fuerza',
        ejercicios: [{ ejercicioId: 'ej-999', repeticiones: 1 }],
      }),
    ).toThrow('Ejercicio no encontrado')
  })
})
