import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { createEntrenamiento, fetchEjercicios } from '../api/entrenamientos.js'

const CATEGORIAS = ['Cardio', 'Fuerza', 'Movilidad']
const emptyRow = () => ({ ejercicioId: '', repeticiones: 10 })


export default function NuevoEntrenamientoPage() {
  const navigate = useNavigate()
  const [catalogo, setCatalogo] = useState([])
  const [loadingCatalogo, setLoadingCatalogo] = useState(true)
  const [catalogoError, setCatalogoError] = useState(null)

  const [titulo, setTitulo] = useState('')
  const [duracion, setDuracion] = useState(30)
  const [categoria, setCategoria] = useState('Cardio')
  const [filas, setFilas] = useState([emptyRow()])
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoadingCatalogo(true)
      setCatalogoError(null)
      try {
        const data = await fetchEjercicios()
        if (!cancelled) {
          setCatalogo(data)
          setFilas([{ ejercicioId: data[0]?.id || '', repeticiones: 10 }])
        }
      } catch (err) {
        if (!cancelled) {
          setCatalogoError(err.message || 'No se pudo cargar el catálogo de ejercicios')
        }
      } finally {
        if (!cancelled) setLoadingCatalogo(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const totalCalorias = useMemo(() => {
    return filas.reduce((sum, fila) => {
      const ejercicio = catalogo.find((e) => e.id === fila.ejercicioId)
      if (!ejercicio) return sum
      const reps = Number(fila.repeticiones) || 0
      return sum + reps * ejercicio.caloriasPorRep
    }, 0)
  }, [filas, catalogo])

  function updateFila(index, patch) {
    setFilas((prev) => prev.map((fila, i) => (i === index ? { ...fila, ...patch } : fila)))
  }

  function addFila() {
    setFilas((prev) => [
      ...prev,
      { ejercicioId: catalogo[0]?.id || '', repeticiones: 10 },
    ])
  }

  function removeFila(index) {
    setFilas((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError(null)
    setSubmitting(true)

    try {
      const created = await createEntrenamiento({
        titulo,
        duracion: Number(duracion),
        categoria,
        ejercicios: filas.map((fila) => ({
          ejercicioId: fila.ejercicioId,
          repeticiones: Number(fila.repeticiones),
        })),
      })
      navigate(`/entrenamientos/${created.id}`)
    } catch (err) {
      setFormError(err.message || 'No se pudo crear el entrenamiento')
    } finally {
      setSubmitting(false)
    }
  }

  if (loadingCatalogo) {
    return <p className="text-slate-600">Cargando catálogo…</p>
  }

  if (catalogoError) {
    return (
      <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-red-700">
        {catalogoError}
      </p>
    )
  }

  return (
    <section className="max-w-2xl">
      <Link to="/" className="mb-4 inline-block text-sm font-medium text-emerald-700 hover:underline">
        ← Volver
      </Link>
      <h1 className="mb-2 text-2xl font-semibold text-slate-900">Nuevo entrenamiento</h1>
      <p className="mb-6 text-slate-600">
        Completa los datos y elige ejercicios del catálogo.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-lg border border-slate-200 bg-white p-6">
        <div>
          <label htmlFor="titulo" className="mb-1 block text-sm font-medium text-slate-700">
            Título
          </label>
          <input
            id="titulo"
            type="text"
            required
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            placeholder="Ej: Cardio de tarde"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="duracion" className="mb-1 block text-sm font-medium text-slate-700">
              Duración (min)
            </label>
            <input
              id="duracion"
              type="number"
              min="1"
              required
              value={duracion}
              onChange={(e) => setDuracion(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label htmlFor="categoria" className="mb-1 block text-sm font-medium text-slate-700">
              Categoría
            </label>
            <select
              id="categoria"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            >
              {CATEGORIAS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900">Ejercicios</h2>
            <button
              type="button"
              onClick={addFila}
              className="text-sm font-medium text-emerald-700 hover:underline"
            >
              + Agregar ejercicio
            </button>
          </div>

          <div className="space-y-3">
            {filas.map((fila, index) => (
              <div
                key={index}
                className="grid gap-3 rounded-md border border-slate-200 p-3 sm:grid-cols-[1fr_7rem_auto]"
              >
                <div>
                  <label
                    htmlFor={`ejercicio-${index}`}
                    className="mb-1 block text-xs font-medium text-slate-600"
                  >
                    Ejercicio
                  </label>
                  <select
                    id={`ejercicio-${index}`}
                    required
                    value={fila.ejercicioId}
                    onChange={(e) => updateFila(index, { ejercicioId: e.target.value })}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                  >
                    {catalogo.map((ejercicio) => (
                      <option key={ejercicio.id} value={ejercicio.id}>
                        {ejercicio.nombre} ({ejercicio.caloriasPorRep} kcal/rep)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor={`repeticiones-${index}`}
                    className="mb-1 block text-xs font-medium text-slate-600"
                  >
                    Repeticiones
                  </label>
                  <input
                    id={`repeticiones-${index}`}
                    type="number"
                    min="1"
                    required
                    value={fila.repeticiones}
                    onChange={(e) => updateFila(index, { repeticiones: e.target.value })}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => removeFila(index)}
                    disabled={filas.length === 1}
                    className="rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Quitar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-md bg-slate-50 px-4 py-3">
          <span className="text-sm text-slate-600">Calorías quemadas (estimado)</span>
          <span className="text-lg font-semibold text-emerald-700">{totalCalorias} kcal</span>
        </div>

        {formError && (
          <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {submitting ? 'Guardando…' : 'Crear entrenamiento'}
        </button>
      </form>
    </section>
  )
}
