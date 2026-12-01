import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const isSeller = user?.rol === 'seller' || user?.rol === 'admin'
  const isCustomer = user?.rol === 'customer'

  return (
    <div className="shell">
      <a href="#main" className="skip-link">
        Saltar al contenido
      </a>
      <header className="topbar">
        <div className="topbar__inner">
          <Link to="/" className="brand" aria-label="RentCar, inicio">
            <span className="brand__band" aria-hidden="true" />
            <span className="brand__text">RentCar</span>
          </Link>

          <nav className="nav" aria-label="Principal">
            {user ? (
              <>
                <NavLink to="/vehiculos" end>
                  Vehículos
                </NavLink>
                {isCustomer && <NavLink to="/favoritos">Favoritos</NavLink>}
                {isSeller && <NavLink to="/mis-vehiculos">Mis vehículos</NavLink>}
                <NavLink to="/reservas">Reservas</NavLink>
                <button type="button" className="nav__logout" onClick={handleLogout}>
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login">Iniciar sesión</NavLink>
                <Link to="/registro" className="btn btn--small">
                  Crear cuenta
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main id="main" className="main">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="footer__inner">
          <span>RentCar · proyecto de portfolio</span>
          <span>React + TypeScript · Node.js + Express + MongoDB</span>
        </div>
      </footer>
    </div>
  )
}
