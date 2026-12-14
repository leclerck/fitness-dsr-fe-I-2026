import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { renderWithRouter } from '../tests/test-utils.jsx'
import { server } from '../mocks/server.js'
import NuevoEntrenamientoPage from './NuevoEntrenamientoPage.jsx'

const mockNavigate = jest.fn()

jest.mock('react-router', () => {
  const actual = jest.requireActual('react-router')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe('NuevoEntrenamientoPage (MSW)', () => {
  beforeEach(() => {
    mockNavigate.mockClear()
  })

  test('muestra loading y luego el formulario', async () => {
    renderWithRouter(<NuevoEntrenamientoPage />)
    expect(screen.getByText(/Cargando catálogo/i)).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { name: 'Nuevo entrenamiento' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/80 kcal/)).toBeInTheDocument()
  })

  test('muestra error de catálogo', async () => {
    server.use(
      http.get('/api/ejercicios', () =>
        HttpResponse.json({ message: 'Sin catálogo' }, { status: 500 }),
      ),
    )

    renderWithRouter(<NuevoEntrenamientoPage />)
    expect(await screen.findByText('Sin catálogo')).toBeInTheDocument()
  })

  test('muestra mensaje genérico si falla sin message', async () => {
    server.use(
      http.get('/api/ejercicios', () => HttpResponse.json({}, { status: 500 })),
    )

    renderWithRouter(<NuevoEntrenamientoPage />)
    expect(
      await screen.findByText('Ocurrió un error en la solicitud'),
    ).toBeInTheDocument()
  })

  test('permite agregar/quitar filas, cambiar campos y crear', async () => {
    const user = userEvent.setup()

    renderWithRouter(<NuevoEntrenamientoPage />)
    await screen.findByRole('heading', { name: 'Nuevo entrenamiento' })

    await user.type(screen.getByLabelText('Título'), 'Mi rutina')
    await user.clear(screen.getByLabelText('Duración (min)'))
    await user.type(screen.getByLabelText('Duración (min)'), '40')
    await user.selectOptions(screen.getByLabelText('Categoría'), 'Fuerza')

    await user.click(screen.getByRole('button', { name: /\+ Agregar ejercicio/i }))
    expect(screen.getAllByLabelText('Ejercicio')).toHaveLength(2)

    const quitarButtons = screen.getAllByRole('button', { name: 'Quitar' })
    await user.click(quitarButtons[1])
    expect(screen.getAllByLabelText('Ejercicio')).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Crear entrenamiento' }))

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        expect.stringMatching(/^\/entrenamientos\/en-/),
      )
    })
  })

  test('muestra error de submit', async () => {
    const user = userEvent.setup()
    server.use(
      http.post('/api/entrenamientos', () =>
        HttpResponse.json({ message: 'No se pudo' }, { status: 400 }),
      ),
    )

    renderWithRouter(<NuevoEntrenamientoPage />)
    await screen.findByRole('heading', { name: 'Nuevo entrenamiento' })
    await user.type(screen.getByLabelText('Título'), 'Fallido')
    await user.click(screen.getByRole('button', { name: 'Crear entrenamiento' }))

    expect(await screen.findByText('No se pudo')).toBeInTheDocument()
  })

  test('muestra mensaje genérico si submit falla sin message', async () => {
    const user = userEvent.setup()
    server.use(
      http.post('/api/entrenamientos', () =>
        HttpResponse.json({}, { status: 400 }),
      ),
    )

    renderWithRouter(<NuevoEntrenamientoPage />)
    await screen.findByRole('heading', { name: 'Nuevo entrenamiento' })
    await user.type(screen.getByLabelText('Título'), 'Fallido')
    await user.click(screen.getByRole('button', { name: 'Crear entrenamiento' }))

    expect(
      await screen.findByText('Ocurrió un error en la solicitud'),
    ).toBeInTheDocument()
  })

  test('actualiza ejercicio y repeticiones y recalcula calorías', async () => {
    const user = userEvent.setup()

    renderWithRouter(<NuevoEntrenamientoPage />)
    await screen.findByRole('heading', { name: 'Nuevo entrenamiento' })

    await user.selectOptions(screen.getByLabelText('Ejercicio'), 'ej-2')
    const reps = screen.getByDisplayValue('10')
    await user.clear(reps)
    await user.type(reps, '3')

    expect(screen.getByText('15 kcal')).toBeInTheDocument()
  })

  test('cancela setState si se desmonta durante carga del catálogo', async () => {
    server.use(
      http.get('/api/ejercicios', async () => {
        await new Promise((resolve) => setTimeout(resolve, 80))
        return HttpResponse.json([
          { id: 'ej-1', nombre: 'Burpees', caloriasPorRep: 8 },
        ])
      }),
    )

    const { unmount } = renderWithRouter(<NuevoEntrenamientoPage />)
    unmount()
    await new Promise((resolve) => setTimeout(resolve, 120))
  })

  test('cancela setState si se desmonta durante error de catálogo', async () => {
    server.use(
      http.get('/api/ejercicios', async () => {
        await new Promise((resolve) => setTimeout(resolve, 80))
        return HttpResponse.json({}, { status: 500 })
      }),
    )

    const { unmount } = renderWithRouter(<NuevoEntrenamientoPage />)
    unmount()
    await new Promise((resolve) => setTimeout(resolve, 120))
  })

  test('catálogo vacío: calorías 0, quitar no-op y agregar fila', async () => {
    const user = userEvent.setup()
    server.use(http.get('/api/ejercicios', () => HttpResponse.json([])))

    renderWithRouter(<NuevoEntrenamientoPage />)
    await screen.findByRole('heading', { name: 'Nuevo entrenamiento' })

    expect(screen.getByText('0 kcal')).toBeInTheDocument()
    expect(screen.getAllByLabelText('Ejercicio')).toHaveLength(1)

    fireEvent.click(screen.getByRole('button', { name: 'Quitar' }))
    expect(screen.getAllByLabelText('Ejercicio')).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: /\+ Agregar ejercicio/i }))
    expect(screen.getAllByLabelText('Ejercicio')).toHaveLength(2)
  })

  test('reps vacías cuentan como 0 en el estimado', async () => {
    const user = userEvent.setup()

    renderWithRouter(<NuevoEntrenamientoPage />)
    await screen.findByRole('heading', { name: 'Nuevo entrenamiento' })

    const reps = screen.getByLabelText('Repeticiones')
    await user.clear(reps)
    expect(screen.getByText('0 kcal')).toBeInTheDocument()
  })
})
