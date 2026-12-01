import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Notice } from '../components/ui'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from || '/vehiculos'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setSending(true)
    try {
      await login(email, password)
      navigate(from, { replace: true })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se ha podido iniciar sesión.')
    } finally {
      setSending(false)
    }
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
      <p className="auth__alt">
        ¿Aún no tienes cuenta? <Link to="/registro">Crea una</Link>
      </p>
    </section>
  )
}
