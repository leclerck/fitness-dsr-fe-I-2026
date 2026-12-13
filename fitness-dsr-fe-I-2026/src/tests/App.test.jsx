import { screen } from '@testing-library/react'
import { renderWithProviders } from './test-utils.jsx'
import App from '../App.jsx'
import * as api from '../api/entrenamientos.js'
import { ENTRENAMIENTO_QUERY } from '../api/queries.js'

jest.mock('../api/entrenamientos.js')

describe('App', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  test('ruta / muestra el listado', async () => {
    api.fetchEntrenamientos.mockResolvedValue([
      {
        id: 'en-1',
        titulo: 'Cardio matutino',
        duracion: 25,
        categoria: 'Cardio',
        caloriasQuemadas: 100,
      },
    ])

    renderWithProviders(<App />, { route: '/' })
    expect(
      await screen.findByRole('heading', { name: 'Mis entrenamientos' }),
    ).toBeInTheDocument()
  })

  test('ruta /entrenamientos/nuevo muestra el formulario', async () => {
    api.fetchEjercicios.mockResolvedValue([
      { id: 'ej-1', nombre: 'Burpees', caloriasPorRep: 8 },
    ])

    renderWithProviders(<App />, { route: '/entrenamientos/nuevo' })
    expect(
      await screen.findByRole('heading', { name: 'Nuevo entrenamiento' }),
    ).toBeInTheDocument()
  })

  test('ruta desconocida redirige al listado', async () => {
    api.fetchEntrenamientos.mockResolvedValue([])

    renderWithProviders(<App />, { route: '/ruta-rara' })
    expect(
      await screen.findByText(/Aún no hay entrenamientos/i),
    ).toBeInTheDocument()
  })

  test('ruta de detalle usa Apollo', async () => {
    const mocks = [
      {
        request: {
          query: ENTRENAMIENTO_QUERY,
          variables: { id: 'en-1' },
        },
        result: {
          data: {
            entrenamiento: {
              id: 'en-1',
              titulo: 'Detalle App',
              duracion: 10,
              categoria: 'Fuerza',
              caloriasQuemadas: 50,
              ejercicios: [
                {
                  id: 'ej-1',
                  nombre: 'Flexiones',
                  caloriasPorRep: 5,
                  repeticiones: 10,
                  calorias: 50,
                },
              ],
            },
          },
        },
      },
    ]

    renderWithProviders(<App />, {
      route: '/entrenamientos/en-1',
      mocks,
    })

    expect(
      await screen.findByRole('heading', { name: 'Detalle App' }),
    ).toBeInTheDocument()
  })
})
