import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { renderWithRouter } from '../tests/test-utils.jsx'
import { server } from '../mocks/server.js'
import EntrenamientosPage from './EntrenamientosPage.jsx'

describe('EntrenamientosPage (MSW)', () => {
  test('muestra loading y luego la grilla', async () => {
    renderWithRouter(<EntrenamientosPage />)
    expect(screen.getByText(/Cargando entrenamientos/i)).toBeInTheDocument()

    expect(
      await screen.findByRole('heading', { name: 'Mis entrenamientos' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Cardio matutino')).toBeInTheDocument()
  })

  test('muestra error si falla la carga', async () => {
    server.use(
      http.get('/api/entrenamientos', () =>
        HttpResponse.json({ message: 'Fallo red' }, { status: 500 }),
      ),
    )

    renderWithRouter(<EntrenamientosPage />)
    expect(await screen.findByText('Fallo red')).toBeInTheDocument()
  })

  test('muestra mensaje genérico si el error no tiene message', async () => {
    server.use(
      http.get('/api/entrenamientos', () =>
        HttpResponse.json({}, { status: 500 }),
      ),
    )

    renderWithRouter(<EntrenamientosPage />)
    expect(
      await screen.findByText('Ocurrió un error en la solicitud'),
    ).toBeInTheDocument()
  })

  test('muestra vacío cuando no hay entrenamientos', async () => {
    server.use(http.get('/api/entrenamientos', () => HttpResponse.json([])))

    renderWithRouter(<EntrenamientosPage />)
    expect(
      await screen.findByText(/Aún no hay entrenamientos/i),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Crear el primero' }),
    ).toHaveAttribute('href', '/entrenamientos/nuevo')
  })

  test('cancela setState si se desmonta durante la carga', async () => {
    server.use(
      http.get('/api/entrenamientos', async () => {
        await new Promise((resolve) => setTimeout(resolve, 80))
        return HttpResponse.json([])
      }),
    )

    const { unmount } = renderWithRouter(<EntrenamientosPage />)
    unmount()
    await new Promise((resolve) => setTimeout(resolve, 120))
  })

  test('cancela setState si se desmonta durante error de carga', async () => {
    server.use(
      http.get('/api/entrenamientos', async () => {
        await new Promise((resolve) => setTimeout(resolve, 80))
        return HttpResponse.json({}, { status: 500 })
      }),
    )

    const { unmount } = renderWithRouter(<EntrenamientosPage />)
    unmount()
    await new Promise((resolve) => setTimeout(resolve, 120))
  })
})
