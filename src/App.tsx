import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { RequireAuth } from './components/RequireAuth'
import { useAuth } from './auth/AuthContext'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Catalog from './pages/Catalog'
import VehicleDetail from './pages/VehicleDetail'
import Favorites from './pages/Favorites'
import Bookings from './pages/Bookings'
import MyVehicles from './pages/MyVehicles'
import VehicleForm from './pages/VehicleForm'
import NotFound from './pages/NotFound'

export default function App() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="login" element={user ? <Navigate to="/vehiculos" replace /> : <Login />} />
        <Route path="registro" element={user ? <Navigate to="/vehiculos" replace /> : <Signup />} />

        <Route path="vehiculos" element={<RequireAuth><Catalog /></RequireAuth>} />
        <Route path="vehiculos/:id" element={<RequireAuth><VehicleDetail /></RequireAuth>} />
        <Route path="reservas" element={<RequireAuth><Bookings /></RequireAuth>} />
        <Route
          path="favoritos"
          element={<RequireAuth roles={['customer']}><Favorites /></RequireAuth>}
        />
        <Route
          path="mis-vehiculos"
          element={<RequireAuth roles={['seller', 'admin']}><MyVehicles /></RequireAuth>}
        />
        <Route
          path="mis-vehiculos/nuevo"
          element={<RequireAuth roles={['seller', 'admin']}><VehicleForm /></RequireAuth>}
        />
        <Route
          path="mis-vehiculos/:id/editar"
          element={<RequireAuth roles={['seller', 'admin']}><VehicleForm /></RequireAuth>}
        />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
