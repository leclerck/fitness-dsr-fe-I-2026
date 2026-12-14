import { Route, Routes } from 'react-router'
import { screen } from '@testing-library/react'
import { HttpResponse, graphql } from 'msw'
import { renderWithProviders } from '../tests/test-utils.jsx'
import { server } from '../mocks/server.js'
import EntrenamientoDetailPage from './EntrenamientoDetailPage.jsx'

const apiGraphql = graphql.link('/graphql')

function renderDetail(route = '/entrenamientos/en-1') {
  return renderWithProviders(
    <Routes>
      <Route path="/entrenamientos/:id" element={<EntrenamientoDetailPage />} />
    </Routes>,
    { route },
  )
}

describe('EntrenamientoDetailPage (MSW GraphQL)', () => {
  test('muestra loading y luego el detalle', async () => {
    renderDetail()
    expect(screen.getByText(/Cargando detalle/i)).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { name: 'Cardio matutino' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Duración: 25 min')).toBeInTheDocument()
    expect(screen.getByText('Burpees')).toBeInTheDocument()
  })

  test('muestra error de red/GraphQL', async () => {
    server.use(
      apiGraphql.query('GetEntrenamiento', () =>
        HttpResponse.json({
          errors: [{ message: 'boom' }],
        }),
      ),
    )

    renderDetail()
    expect(
      await screen.findByText(/No se pudo cargar el entrenamiento/i),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Volver al listado/i }),
    ).toBeInTheDocument()
  })

  test('muestra no encontrado cuando entrenamiento es null', async () => {
    renderDetail('/entrenamientos/en-missing')
    expect(
      await screen.findByText(/Entrenamiento no encontrado/i),
    ).toBeInTheDocument()
  })

  test('usa estilo fallback para categoría desconocida', async () => {
    server.use(
      apiGraphql.query('GetEntrenamiento', () =>
        HttpResponse.json({
          data: {
            entrenamiento: {
              id: 'en-1',
              titulo: 'Cardio matutino',
              duracion: 25,
              categoria: 'Extra',
              caloriasQuemadas: 100,
              ejercicios: [
                {
                  id: 'ej-1',
                  nombre: 'Burpees',
                  caloriasPorRep: 8,
                  repeticiones: 10,
                  calorias: 80,
                },
              ],
            },
          },
        }),
      ),
    )

    renderDetail()
    expect(await screen.findByText('Extra')).toBeInTheDocument()
  })
})
