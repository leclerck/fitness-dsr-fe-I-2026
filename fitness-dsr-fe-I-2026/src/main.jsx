import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { ApolloProvider } from '@apollo/client/react'
import { apolloClient } from './apollo/client.js'
import App from './App.jsx'
import './index.css'

async function enableMocking() {
  const { worker } = await import('./mocks/browser.js')
  return worker.start({
    onUnhandledRequest: 'bypass',
  })
}

enableMocking()
  .then(() => {
    createRoot(document.getElementById('root')).render(
      <StrictMode>
        <ApolloProvider client={apolloClient}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </ApolloProvider>
      </StrictMode>,
    )
  })
  .catch((error) => {
    console.error('No se pudo iniciar la app:', error)
  })
