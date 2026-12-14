import { render, screen } from '@testing-library/react'
import EjercicioCard from './EjercicioCard.jsx'

/**
 * Pruebas del componente EjercicioCard.
 * Verifica que se muestre el nombre, repeticiones y calorías.
 */
describe('EjercicioCard', () => {
  test('muestra nombre, reps y calorías', () => {
    render(
      <EjercicioCard
        ejercicio={{
          nombre: 'Burpees',
          repeticiones: 12,
          caloriasPorRep: 8,
          calorias: 96,
        }}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Burpees' })).toBeInTheDocument()
    expect(screen.getByText('12')).toBeInTheDocument()
    expect(screen.getByText('8 kcal')).toBeInTheDocument()
    expect(screen.getByText('96 kcal')).toBeInTheDocument()
  })
})
