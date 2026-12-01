import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import type { SignupInput } from '../api/types'
import { Notice } from '../components/ui'

const EMPTY: SignupInput = {
  email: '',
  password: '',
  rol: 'customer',
  firstName: '',
  lastName: '',
  phone: '',
}

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState<SignupInput>(EMPTY)
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  const update = <K extends keyof SignupInput>(key: K, value: SignupInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)

    if (form.password.length < 4) {
      setError('La contraseña necesita al menos 4 caracteres.')
      return
    }

    setSending(true)
    try {
      // No se envían los campos opcionales vacíos
      const data = Object.fromEntries(
        Object.entries(form).filter(([, value]) => value !== '')
      ) as unknown as SignupInput
      const user = await signup(data)
      navigate(user.rol === 'seller' ? '/mis-vehiculos' : '/vehiculos', { replace: true })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se ha podido crear la cuenta.')
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="auth">
      <h1 className="auth__title">Crear cuenta</h1>
      <form className="form" onSubmit={handleSubmit} noValidate>
        {error && <Notice>{error}</Notice>}

        <fieldset className="choice">
          <legend className="field__label">Quiero</legend>
          <label className={`choice__option ${form.rol === 'customer' ? 'is-active' : ''}`}>
            <input
              type="radio"
              name="rol"
              value="customer"
              checked={form.rol === 'customer'}
              onChange={() => update('rol', 'customer')}
            />
            <span className="choice__title">Alquilar vehículos</span>
            <span className="choice__hint">Reserva, valora y guarda favoritos</span>
          </label>
          <label className={`choice__option ${form.rol === 'seller' ? 'is-active' : ''}`}>
            <input
              type="radio"
              name="rol"
              value="seller"
              checked={form.rol === 'seller'}
              onChange={() => update('rol', 'seller')}
            />
            <span className="choice__title">Publicar mis vehículos</span>
            <span className="choice__hint">Decide qué días los alquilas y aprueba reservas</span>
          </label>
        </fieldset>

        <div className="form__row">
          <label className="field">
            <span className="field__label">Nombre (opcional)</span>
            <input
              autoComplete="given-name"
              value={form.firstName}
              onChange={(e) => update('firstName', e.target.value)}
            />
          </label>
          <label className="field">
            <span className="field__label">Apellido (opcional)</span>
            <input
              autoComplete="family-name"
              value={form.lastName}
              onChange={(e) => update('lastName', e.target.value)}
            />
          </label>
        </div>

        <label className="field">
          <span className="field__label">Email</span>
          <input
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
          />
        </label>

        <label className="field">
          <span className="field__label">Contraseña</span>
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={4}
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
          />
          <span className="field__hint">Mínimo 4 caracteres.</span>
        </label>

        <label className="field">
          <span className="field__label">Teléfono (opcional)</span>
          <input
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => update('phone', e.target.value.replace(/\D/g, ''))}
          />
        </label>

        <button
          type="submit"
          className="btn btn--block"
          disabled={sending || !form.email || !form.password}
        >
          {sending ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
      </form>
      <p className="auth__alt">
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </section>
  )
}
