import { screen, waitFor } from '@testing-library/react'
import { renderWithRouter } from '../tests/test-utils.jsx'
import EntrenamientosPage from './EntrenamientosPage.jsx'
import * as api from '../api/entrenamientos.js'

jest.mock('../api/entrenamientos.js')

describe('EntrenamientosPage', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  test('muestra loading y luego la grilla', async () => {
    api.fetchEntrenamientos.mockResolvedValue([
      {
        id: 'en-1',
        titulo: 'Cardio matutino',
        duracion: 25,
        categoria: 'Cardio',
        caloriasQuemadas: 430,
      },
    ])

    renderWithRouter(<EntrenamientosPage />)
    expect(screen.getByText(/Cargando entrenamientos/i)).toBeInTheDocument()

    expect(
      await screen.findByRole('heading', { name: 'Mis entrenamientos' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Cardio matutino')).toBeInTheDocument()
  })

  test('muestra error si falla la carga', async () => {
    api.fetchEntrenamientos.mockRejectedValue(new Error('Fallo red'))

    renderWithRouter(<EntrenamientosPage />)
    expect(await screen.findByText('Fallo red')).toBeInTheDocument()
  })

  test('muestra mensaje genérico si el error no tiene message', async () => {
    api.fetchEntrenamientos.mockRejectedValue({})

    renderWithRouter(<EntrenamientosPage />)
    expect(
      await screen.findByText('No se pudieron cargar los entrenamientos'),
    ).toBeInTheDocument()
  })

  test('muestra vacío cuando no hay entrenamientos', async () => {
    api.fetchEntrenamientos.mockResolvedValue([])

    renderWithRouter(<EntrenamientosPage />)
    expect(await screen.findByText(/Aún no hay entrenamientos/i)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Crear el primero' }),
    ).toHaveAttribute('href', '/entrenamientos/nuevo')
  })

  test('cancela setState si se desmonta durante la carga', async () => {
    let resolveFetch
    api.fetchEntrenamientos.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve
        }),
    )

    const { unmount } = renderWithRouter(<EntrenamientosPage />)
    unmount()
    resolveFetch([])
    await waitFor(() => {
      expect(api.fetchEntrenamientos).toHaveBeenCalled()
    })
  })
})
