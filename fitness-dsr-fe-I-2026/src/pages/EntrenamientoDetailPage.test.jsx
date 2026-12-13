import { Route, Routes } from 'react-router'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '../tests/test-utils.jsx'
import { ENTRENAMIENTO_QUERY } from '../api/queries.js'
import EntrenamientoDetailPage from './EntrenamientoDetailPage.jsx'

const detalle = {
  id: 'en-1',
  titulo: 'Cardio matutino',
  duracion: 25,
  categoria: 'Cardio',
  caloriasQuemadas: 430,
  ejercicios: [
    {
      id: 'ej-1',
      nombre: 'Burpees',
      caloriasPorRep: 8,
      repeticiones: 15,
      calorias: 120,
    },
  ],
}

function renderDetail(mocks, route = '/entrenamientos/en-1') {
  return renderWithProviders(
    <Routes>
      <Route path="/entrenamientos/:id" element={<EntrenamientoDetailPage />} />
    </Routes>,
    { route, mocks },
  )
}

describe('EntrenamientoDetailPage', () => {
  test('muestra loading y luego el detalle', async () => {
    renderDetail([
      {
        request: {
          query: ENTRENAMIENTO_QUERY,
          variables: { id: 'en-1' },
        },
        result: { data: { entrenamiento: detalle } },
      },
    ])

    expect(screen.getByText(/Cargando detalle/i)).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { name: 'Cardio matutino' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Duración: 25 min')).toBeInTheDocument()
    expect(screen.getByText('430 kcal')).toBeInTheDocument()
    expect(screen.getByText('Burpees')).toBeInTheDocument()
  })

  test('muestra error de red/GraphQL', async () => {
    renderDetail([
      {
        request: {
          query: ENTRENAMIENTO_QUERY,
          variables: { id: 'en-1' },
        },
        error: new Error('boom'),
      },
    ])

    expect(
      await screen.findByText(/No se pudo cargar el entrenamiento/i),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Volver al listado/i }),
    ).toBeInTheDocument()
  })

  test('muestra no encontrado cuando entrenamiento es null', async () => {
    renderDetail([
      {
        request: {
          query: ENTRENAMIENTO_QUERY,
          variables: { id: 'en-1' },
        },
        result: { data: { entrenamiento: null } },
      },
    ])

    expect(
      await screen.findByText(/Entrenamiento no encontrado/i),
    ).toBeInTheDocument()
  })

  test('usa estilo fallback para categoría desconocida', async () => {
    renderDetail([
      {
        request: {
          query: ENTRENAMIENTO_QUERY,
          variables: { id: 'en-1' },
        },
        result: {
          data: {
            entrenamiento: {
              ...detalle,
              categoria: 'Extra',
            },
          },
        },
      },
    ])

    expect(await screen.findByText('Extra')).toBeInTheDocument()
  })
})
