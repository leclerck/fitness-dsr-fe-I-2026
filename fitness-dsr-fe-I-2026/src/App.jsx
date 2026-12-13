import { Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import EntrenamientosPage from './pages/EntrenamientosPage.jsx'
import EntrenamientoDetailPage from './pages/EntrenamientoDetailPage.jsx'
import NuevoEntrenamientoPage from './pages/NuevoEntrenamientoPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<EntrenamientosPage />} />
        <Route path="entrenamientos/nuevo" element={<NuevoEntrenamientoPage />} />
        <Route path="entrenamientos/:id" element={<EntrenamientoDetailPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
