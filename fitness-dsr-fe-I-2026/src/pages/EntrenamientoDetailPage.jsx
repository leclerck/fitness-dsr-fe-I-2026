import { Link, useParams } from 'react-router'
import { useQuery } from '@apollo/client/react'
import { ENTRENAMIENTO_QUERY } from '../api/queries.js'
import EjercicioCard from '../components/EjercicioCard.jsx'

const categoriaStyles = {
  Cardio: 'bg-sky-100 text-sky-800',
  Fuerza: 'bg-amber-100 text-amber-900',
  Movilidad: 'bg-violet-100 text-violet-800',
}

export default function EntrenamientoDetailPage() {
  const { id } = useParams()
  const { data, loading, error } = useQuery(ENTRENAMIENTO_QUERY, {
    variables: { id },
  })

  if (loading) {
    return <p className="text-slate-600">Cargando detalle…</p>
  }

  if (error) {
    return (
      <div className="space-y-4">
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          No se pudo cargar el entrenamiento.
        </p>
        <Link to="/" className="text-sm font-medium text-emerald-700 hover:underline">
          Volver al listado
        </Link>
      </div>
    )
  }

  const entrenamiento = data?.entrenamiento

  if (!entrenamiento) {
    return (
      <div className="space-y-4">
        <p className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800">
          Entrenamiento no encontrado.
        </p>
        <Link to="/" className="text-sm font-medium text-emerald-700 hover:underline">
          Volver al listado
        </Link>
      </div>
    )
  }

  return (
    <section>
      <Link to="/" className="mb-4 inline-block text-sm font-medium text-emerald-700 hover:underline">
        ← Volver
      </Link>

      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold text-slate-900">{entrenamiento.titulo}</h1>
            <span
              className={`rounded px-2 py-1 text-xs font-medium ${categoriaStyles[entrenamiento.categoria] || 'bg-slate-100 text-slate-700'}`}
            >
              {entrenamiento.categoria}
            </span>
          </div>
          <p className="text-slate-600">Duración: {entrenamiento.duracion} min</p>
        </div>
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-right">
          <p className="text-xs uppercase tracking-wide text-emerald-700">Calorías quemadas</p>
          <p className="text-2xl font-semibold text-emerald-800">
            {entrenamiento.caloriasQuemadas} kcal
          </p>
        </div>
      </div>

      <h2 className="mb-4 text-lg font-semibold text-slate-900">Ejercicios</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entrenamiento.ejercicios.map((ejercicio) => (
          <EjercicioCard key={`${ejercicio.id}-${ejercicio.repeticiones}`} ejercicio={ejercicio} />
        ))}
      </div>
    </section>
  )
}
