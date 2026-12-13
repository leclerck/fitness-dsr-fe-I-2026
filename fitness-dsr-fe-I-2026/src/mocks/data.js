const CATEGORIAS = ['Cardio', 'Fuerza', 'Movilidad']

const ejerciciosCatalogo = [
  { id: 'ej-1', nombre: 'Burpees', caloriasPorRep: 8 },
  { id: 'ej-2', nombre: 'Sentadillas', caloriasPorRep: 5 },
  { id: 'ej-3', nombre: 'Flexiones', caloriasPorRep: 6 },
  { id: 'ej-4', nombre: 'Plancha (seg)', caloriasPorRep: 1 },
  { id: 'ej-5', nombre: 'Jumping jacks', caloriasPorRep: 4 },
  { id: 'ej-6', nombre: 'Peso muerto', caloriasPorRep: 7 },
  { id: 'ej-7', nombre: 'Press de banca', caloriasPorRep: 6 },
  { id: 'ej-8', nombre: 'Estiramiento de isquiotibiales', caloriasPorRep: 1 },
  { id: 'ej-9', nombre: 'Rotación de cadera', caloriasPorRep: 1 },
  { id: 'ej-10', nombre: 'Mountain climbers', caloriasPorRep: 5 },
]

function buildEjerciciosDetalle(items) {
  return items.map(({ ejercicioId, repeticiones }) => {
    const base = ejerciciosCatalogo.find((e) => e.id === ejercicioId)
    if (!base) {
      throw new Error(`Ejercicio no encontrado: ${ejercicioId}`)
    }
    const reps = Number(repeticiones)
    return {
      id: base.id,
      nombre: base.nombre,
      caloriasPorRep: base.caloriasPorRep,
      repeticiones: reps,
      calorias: reps * base.caloriasPorRep,
    }
  })
}

function calcCaloriasQuemadas(ejerciciosDetalle) {
  return ejerciciosDetalle.reduce((sum, e) => sum + e.calorias, 0)
}

function createEntrenamientoRecord({ id, titulo, duracion, categoria, ejercicios }) {
  const ejerciciosDetalle = buildEjerciciosDetalle(ejercicios)
  return {
    id: id ?? `en-${crypto.randomUUID()}`,
    titulo,
    duracion: Number(duracion),
    categoria,
    ejercicios: ejerciciosDetalle,
    caloriasQuemadas: calcCaloriasQuemadas(ejerciciosDetalle),
  }
}

let entrenamientos = [
  createEntrenamientoRecord({
    id: 'en-1',
    titulo: 'Cardio matutino',
    duracion: 25,
    categoria: 'Cardio',
    ejercicios: [
      { ejercicioId: 'ej-1', repeticiones: 15 },
      { ejercicioId: 'ej-5', repeticiones: 40 },
      { ejercicioId: 'ej-10', repeticiones: 30 },
    ],
  }),
  createEntrenamientoRecord({
    id: 'en-2',
    titulo: 'Fuerza de piernas',
    duracion: 40,
    categoria: 'Fuerza',
    ejercicios: [
      { ejercicioId: 'ej-2', repeticiones: 20 },
      { ejercicioId: 'ej-6', repeticiones: 12 },
    ],
  }),
  createEntrenamientoRecord({
    id: 'en-3',
    titulo: 'Día de brazos',
    duracion: 45,
    categoria: 'Fuerza',
    ejercicios: [
      { ejercicioId: 'ej-3', repeticiones: 15 },
      { ejercicioId: 'ej-7', repeticiones: 10 },
    ],
  }),
  createEntrenamientoRecord({
    id: 'en-4',
    titulo: 'Movilidad suave',
    duracion: 20,
    categoria: 'Movilidad',
    ejercicios: [
      { ejercicioId: 'ej-8', repeticiones: 12 },
      { ejercicioId: 'ej-9', repeticiones: 16 },
      { ejercicioId: 'ej-4', repeticiones: 45 },
    ],
  }),
  createEntrenamientoRecord({
    id: 'en-5',
    titulo: 'HIIT express',
    duracion: 15,
    categoria: 'Cardio',
    ejercicios: [
      { ejercicioId: 'ej-1', repeticiones: 12 },
      { ejercicioId: 'ej-10', repeticiones: 25 },
      { ejercicioId: 'ej-5', repeticiones: 30 },
    ],
  }),
]

function toSummary(entrenamiento) {
  return {
    id: entrenamiento.id,
    titulo: entrenamiento.titulo,
    duracion: entrenamiento.duracion,
    categoria: entrenamiento.categoria,
    caloriasQuemadas: entrenamiento.caloriasQuemadas,
  }
}

export function listEjercicios() {
  return [...ejerciciosCatalogo]
}

export function listEntrenamientos() {
  return entrenamientos.map(toSummary)
}

export function getEntrenamientoById(id) {
  return entrenamientos.find((e) => e.id === id) ?? null
}

export function createEntrenamiento(payload) {
  const { titulo, duracion, categoria, ejercicios } = payload

  if (!titulo?.trim()) {
    throw new Error('El título es obligatorio')
  }
  if (!duracion || Number(duracion) <= 0) {
    throw new Error('La duración debe ser mayor a 0')
  }
  if (!CATEGORIAS.includes(categoria)) {
    throw new Error('Categoría inválida')
  }
  if (!Array.isArray(ejercicios) || ejercicios.length === 0) {
    throw new Error('Debes agregar al menos un ejercicio')
  }

  const record = createEntrenamientoRecord({
    titulo: titulo.trim(),
    duracion,
    categoria,
    ejercicios,
  })
  entrenamientos = [record, ...entrenamientos]
  return toSummary(record)
}

export { CATEGORIAS }
