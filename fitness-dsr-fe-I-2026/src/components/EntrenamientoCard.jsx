import { Link } from 'react-router'

const categoriaStyles = {
  Cardio: 'bg-sky-100 text-sky-800',
  Fuerza: 'bg-amber-100 text-amber-900',
  Movilidad: 'bg-violet-100 text-violet-800',
}

export default function EntrenamientoCard({ entrenamiento }) {
  const { id, titulo, duracion, categoria, caloriasQuemadas } = entrenamiento

  return (
    <Link
      to={`/entrenamientos/${id}`}
      className="block rounded-lg border border-slate-200 bg-white p-5 transition hover:border-emerald-400 hover:shadow-sm"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">{titulo}</h2>
        <span
          className={`shrink-0 rounded px-2 py-1 text-xs font-medium ${categoriaStyles[categoria] || 'bg-slate-100 text-slate-700'}`}
        >
          {categoria}
        </span>
      </div>
      <dl className="space-y-1 text-sm text-slate-600">
        <div className="flex justify-between gap-4">
          <dt>Duración</dt>
          <dd className="font-medium text-slate-800">{duracion} min</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>Calorías quemadas</dt>
          <dd className="font-medium text-slate-800">{caloriasQuemadas} kcal</dd>
        </div>
      </dl>
    </Link>
  )
}
