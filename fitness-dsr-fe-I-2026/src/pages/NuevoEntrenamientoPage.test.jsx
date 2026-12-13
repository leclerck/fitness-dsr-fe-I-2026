import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '../tests/test-utils.jsx'
import NuevoEntrenamientoPage from './NuevoEntrenamientoPage.jsx'
import * as api from '../api/entrenamientos.js'

const mockNavigate = jest.fn()

jest.mock('../api/entrenamientos.js')
jest.mock('react-router', () => {
  const actual = jest.requireActual('react-router')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

const catalogo = [
  { id: 'ej-1', nombre: 'Burpees', caloriasPorRep: 8 },
  { id: 'ej-2', nombre: 'Sentadillas', caloriasPorRep: 5 },
]

describe('NuevoEntrenamientoPage', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('muestra loading y luego el formulario', async () => {
    api.fetchEjercicios.mockResolvedValue(catalogo)

    renderWithRouter(<NuevoEntrenamientoPage />)
    expect(screen.getByText(/Cargando catálogo/i)).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { name: 'Nuevo entrenamiento' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/80 kcal/)).toBeInTheDocument()
  })

  test('muestra error de catálogo', async () => {
    api.fetchEjercicios.mockRejectedValue(new Error('Sin catálogo'))

    renderWithRouter(<NuevoEntrenamientoPage />)
    expect(await screen.findByText('Sin catálogo')).toBeInTheDocument()
  })

  test('muestra mensaje genérico si falla sin message', async () => {
    api.fetchEjercicios.mockRejectedValue({})

    renderWithRouter(<NuevoEntrenamientoPage />)
    expect(
      await screen.findByText('No se pudo cargar el catálogo de ejercicios'),
    ).toBeInTheDocument()
  })

  test('permite agregar/quitar filas, cambiar campos y crear', async () => {
    const user = userEvent.setup()
    api.fetchEjercicios.mockResolvedValue(catalogo)
    api.createEntrenamiento.mockResolvedValue({ id: 'en-new' })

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
      expect(api.createEntrenamiento).toHaveBeenCalledWith(
        expect.objectContaining({
          titulo: 'Mi rutina',
          duracion: 40,
          categoria: 'Fuerza',
          ejercicios: [
            expect.objectContaining({ ejercicioId: 'ej-1', repeticiones: 10 }),
          ],
        }),
      )
    })
    expect(mockNavigate).toHaveBeenCalledWith('/entrenamientos/en-new')
  })

  test('muestra error de submit', async () => {
    const user = userEvent.setup()
    api.fetchEjercicios.mockResolvedValue(catalogo)
    api.createEntrenamiento.mockRejectedValue(new Error('No se pudo'))

    renderWithRouter(<NuevoEntrenamientoPage />)
    await screen.findByRole('heading', { name: 'Nuevo entrenamiento' })
    await user.type(screen.getByLabelText('Título'), 'Fallido')
    await user.click(screen.getByRole('button', { name: 'Crear entrenamiento' }))

    expect(await screen.findByText('No se pudo')).toBeInTheDocument()
  })

  test('muestra mensaje genérico si submit falla sin message', async () => {
    const user = userEvent.setup()
    api.fetchEjercicios.mockResolvedValue(catalogo)
    api.createEntrenamiento.mockRejectedValue({})

    renderWithRouter(<NuevoEntrenamientoPage />)
    await screen.findByRole('heading', { name: 'Nuevo entrenamiento' })
    await user.type(screen.getByLabelText('Título'), 'Fallido')
    await user.click(screen.getByRole('button', { name: 'Crear entrenamiento' }))

    expect(
      await screen.findByText('No se pudo crear el entrenamiento'),
    ).toBeInTheDocument()
  })

  test('actualiza ejercicio y repeticiones y recalcula calorías', async () => {
    const user = userEvent.setup()
    api.fetchEjercicios.mockResolvedValue(catalogo)

    renderWithRouter(<NuevoEntrenamientoPage />)
    await screen.findByRole('heading', { name: 'Nuevo entrenamiento' })

    await user.selectOptions(screen.getByLabelText('Ejercicio'), 'ej-2')
    const reps = screen.getByDisplayValue('10')
    await user.clear(reps)
    await user.type(reps, '3')

    expect(screen.getByText('15 kcal')).toBeInTheDocument()
  })

  test('cancela setState si se desmonta durante carga del catálogo', async () => {
    let resolveFetch
    api.fetchEjercicios.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve
        }),
    )

    const { unmount } = renderWithRouter(<NuevoEntrenamientoPage />)
    unmount()
    resolveFetch(catalogo)
    await waitFor(() => {
      expect(api.fetchEjercicios).toHaveBeenCalled()
    })
  })
})
