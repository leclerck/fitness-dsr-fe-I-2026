import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { fetchEntrenamientos } from '../api/entrenamientos.js'
import EntrenamientoCard from '../components/EntrenamientoCard.jsx'

export default function EntrenamientosPage() {
  const [entrenamientos, setEntrenamientos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchEntrenamientos()
        if (!cancelled) setEntrenamientos(data)
      } catch (err) {
        if (!cancelled) setError(err.message || 'No se pudieron cargar los entrenamientos')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return <p className="text-slate-600">Cargando entrenamientos…</p>
  }

  if (error) {
    return (
      <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-red-700">
        {error}
      </p>
    )
  }

  if (entrenamientos.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="mb-4 text-slate-600">Aún no hay entrenamientos.</p>
        <Link
          to="/entrenamientos/nuevo"
          className="inline-flex rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Crear el primero
        </Link>
      </div>
    )
  }

  return (
    <section>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Mis entrenamientos</h1>
        <p className="mt-1 text-slate-600">Elige una rutina para ver el detalle.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entrenamientos.map((entrenamiento) => (
          <EntrenamientoCard key={entrenamiento.id} entrenamiento={entrenamiento} />
        ))}
      </div>
    </section>
  )
}
