import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { renderWithProviders } from './test-utils.jsx'
import { server } from '../mocks/server.js'
import App from '../App.jsx'

describe('App (MSW)', () => {
  test('ruta / muestra el listado', async () => {
    renderWithProviders(<App />, { route: '/' })
    expect(
      await screen.findByRole('heading', { name: 'Mis entrenamientos' }),
    ).toBeInTheDocument()
  })

  test('ruta /entrenamientos/nuevo muestra el formulario', async () => {
    renderWithProviders(<App />, { route: '/entrenamientos/nuevo' })
    expect(
      await screen.findByRole('heading', { name: 'Nuevo entrenamiento' }),
    ).toBeInTheDocument()
  })

  test('ruta desconocida redirige al listado', async () => {
    server.use(http.get('/api/entrenamientos', () => HttpResponse.json([])))

    renderWithProviders(<App />, { route: '/ruta-rara' })
    expect(
      await screen.findByText(/Aún no hay entrenamientos/i),
    ).toBeInTheDocument()
  })

  test('ruta de detalle usa Apollo + GraphQL MSW', async () => {
    renderWithProviders(<App />, {
      route: '/entrenamientos/en-1',
    })

    expect(
      await screen.findByRole('heading', { name: 'Cardio matutino' }),
    ).toBeInTheDocument()
  })
})
