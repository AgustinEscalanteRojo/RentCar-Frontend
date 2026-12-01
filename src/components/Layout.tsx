import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { useAuth } from '../auth/AuthContext'
import { ThemeToggle } from './ThemeToggle'

// Mantiene la página anterior mientras hace la animación de salida
function FrozenOutlet() {
  const outlet = useOutlet()
  const [frozen] = useState(outlet)
  return frozen
}

export function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const isSeller = user?.rol === 'seller' || user?.rol === 'admin'
  const isCustomer = user?.rol === 'customer'
  const isHome = location.pathname === '/'

  return (
    <div className={`shell ${isHome ? 'shell--home' : ''}`}>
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
            <NavLink to="/vehiculos" end>
              Vehículos
            </NavLink>
            {user ? (
              <>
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
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main id="main" className="main">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onAnimationStart={() => window.scrollTo({ top: 0 })}
          >
            <FrozenOutlet />
          </motion.div>
        </AnimatePresence>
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
