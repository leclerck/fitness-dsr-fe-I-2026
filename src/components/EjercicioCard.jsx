export default function EjercicioCard({ ejercicio }) {
  const { nombre, repeticiones, caloriasPorRep, calorias } = ejercicio

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4">
      <h3 className="mb-3 text-base font-semibold text-slate-900">{nombre}</h3>
      <dl className="space-y-1 text-sm text-slate-600">
        <div className="flex justify-between gap-3">
          <dt>Repeticiones</dt>
          <dd className="font-medium text-slate-800">{repeticiones}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Calorías por rep.</dt>
          <dd className="font-medium text-slate-800">{caloriasPorRep} kcal</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-slate-100 pt-2">
          <dt>Calorías</dt>
          <dd className="font-semibold text-emerald-700">{calorias} kcal</dd>
        </div>
      </dl>
    </article>
  )
}
