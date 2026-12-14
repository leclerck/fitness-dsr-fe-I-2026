import { Route, Routes } from 'react-router'
import { screen } from '@testing-library/react'
import { renderWithRouter } from '../tests/test-utils.jsx'
import Layout from './Layout.jsx'

/**
 * Pruebas del componente Layout.
 * Verifica que se muestre la navegación y el contenido de los enlaces.
 */
describe('Layout', () => {
  test('muestra navegación y outlet', () => {
    renderWithRouter(
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<p>Contenido hijo</p>} />
        </Route>
      </Routes>,
    )

    expect(
      screen.getByRole('link', { name: 'Entrenamientos' }),
    ).toHaveAttribute('href', '/')
    expect(
      screen.getByRole('link', { name: 'Nuevo entrenamiento' }),
    ).toHaveAttribute('href', '/entrenamientos/nuevo')
    expect(screen.getByText('Contenido hijo')).toBeInTheDocument()
  })
})
