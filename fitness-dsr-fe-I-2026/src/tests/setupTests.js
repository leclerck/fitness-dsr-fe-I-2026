import '@testing-library/jest-dom'
import { server } from '../mocks/server.js'

/**
 * MSW Node server para tests de Jest que intercepta fetch/GraphQL como el worker del navegador.
 */
beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' })
})

afterEach(() => {
  server.resetHandlers()
})

afterAll(() => {
  server.close()
})
