import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Notice } from '../components/ui'

// Cuentas públicas de demostración (las crea `yarn seed` en el backend)
const DEMO_PASSWORD = 'demo1234'
const DEMO_ACCOUNTS = [
  {
    email: 'cliente@rentcar.demo',
    title: 'Entrar como cliente',
    text: 'Busca vehículos, reserva un día, valora y guarda favoritos.',
    home: '/vehiculos',
  },
  {
    email: 'propietaria@rentcar.demo',
    title: 'Entrar como propietaria',
    text: 'Publica vehículos y aprueba o rechaza las reservas que recibes.',
    home: '/mis-vehiculos',
  },
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [sendingEmail, setSendingEmail] = useState<string | null>(null)

  const enter = async (userEmail: string, userPassword: string, home = '/vehiculos') => {
    setError(null)
    setSending(true)
    setSendingEmail(userEmail)
    try {
      await login(userEmail, userPassword)
      navigate(from || home, { replace: true })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se ha podido iniciar sesión.')
    } finally {
      setSending(false)
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    enter(email, password)
  }

  return (
    <section className="auth">
      <h1 className="auth__title">Iniciar sesión</h1>
      <form className="form" onSubmit={handleSubmit} noValidate>
        {error && <Notice>{error}</Notice>}
        <label className="field">
          <span className="field__label">Email</span>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="field">
          <span className="field__label">Contraseña</span>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button type="submit" className="btn btn--block" disabled={sending || !email || !password}>
          {sending ? 'Entrando…' : 'Iniciar sesión'}
        </button>
      </form>

      <section className="demo" aria-labelledby="demo-title">
        <h2 id="demo-title" className="demo__title">
          ¿Solo quieres echar un vistazo?
        </h2>
        <p className="demo__lead">Entra con una cuenta de prueba, sin registrarte.</p>
        <div className="demo__options">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              className="demo__option"
              disabled={sending}
              onClick={() => enter(account.email, DEMO_PASSWORD, account.home)}
            >
              <strong>{sendingEmail === account.email && sending ? 'Entrando…' : account.title}</strong>
              <span>
                {sendingEmail === account.email && sending
                  ? 'La primera vez puede tardar hasta un minuto mientras el servidor se despierta.'
                  : account.text}
              </span>
            </button>
          ))}
        </div>
      </section>

      <p className="auth__alt">
        ¿Aún no tienes cuenta? <Link to="/registro">Crea una</Link>
      </p>
    </section>
  )
}
