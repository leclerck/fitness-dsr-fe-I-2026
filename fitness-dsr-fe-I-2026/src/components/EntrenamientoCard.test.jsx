import { screen } from '@testing-library/react'
import { renderWithRouter } from '../tests/test-utils.jsx'
import EntrenamientoCard from './EntrenamientoCard.jsx'

/**
 * Pruebas del componente EntrenamientoCard.
 * Verifica que se muestre los datos del entrenamiento y el enlace al detalle.
 */
describe('EntrenamientoCard', () => {
  test('renderiza datos y enlace al detalle', () => {
    renderWithRouter(
      <EntrenamientoCard
        entrenamiento={{
          id: 'en-1',
          titulo: 'Cardio matutino',
          duracion: 25,
          categoria: 'Cardio',
          caloriasQuemadas: 430,
        }}
      />,
    )

    expect(
      screen.getByRole('heading', { name: 'Cardio matutino' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Cardio')).toBeInTheDocument()
    expect(screen.getByText('25 min')).toBeInTheDocument()
    expect(screen.getByText('430 kcal')).toBeInTheDocument()
    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      '/entrenamientos/en-1',
    )
  })

  test('usa estilo fallback para categoría desconocida', () => {
    renderWithRouter(
      <EntrenamientoCard
        entrenamiento={{
          id: 'en-x',
          titulo: 'Otro',
          duracion: 10,
          categoria: 'Extra',
          caloriasQuemadas: 1,
        }}
      />,
    )
    expect(screen.getByText('Extra')).toBeInTheDocument()
  })
})
