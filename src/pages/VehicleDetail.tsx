import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { api } from '../api/endpoints'
import type { RequestStatus, WeekDay } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { Gallery } from '../components/Gallery'
import { Plate } from '../components/Plate'
import { DetailSkeleton } from '../components/Skeleton'
import { useToast } from '../components/Toast'
import { WeekStrip } from '../components/WeekStrip'
import { EmptyState, Stars, StatusTag } from '../components/ui'
import {
  FUEL_TYPES,
  GEARBOX_TYPES,
  STYLES,
  VEHICLE_TYPES,
  dayName,
  formatDate,
  formatKm,
} from '../lib/labels'
import { useAsync } from '../lib/useAsync'

export default function VehicleDetail() {
  const { id = '' } = useParams()
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const { data: post, error, loading, reload } = useAsync(() => api.getPost(id), [id])

  const [day, setDay] = useState<WeekDay | null>(null)
  const [rate, setRate] = useState(0)
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)

  if (loading && !post) return <DetailSkeleton />
  if (error || !post) {
    return (
      <EmptyState title={error || 'Este vehículo ya no existe.'}>
        <Link to="/vehiculos" className="btn">
          Ver todos los vehículos
        </Link>
      </EmptyState>
    )
  }

  const isCustomer = user?.rol === 'customer'
  const isOwner = user?._id === post.sellerId
  const canManage = isOwner || user?.rol === 'admin'
  const isFav = user?.favPosts.includes(post._id) ?? false
  const myBookings = post.requests.filter((r) => r.customerId === user?._id)

  // Ejecuta una acción, muestra el resultado en un aviso y recarga los datos
  const act = async (action: () => Promise<unknown>, success: string, after?: () => void) => {
    setBusy(true)
    try {
      await action()
      toast(success)
      after?.()
      await reload()
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Ha ocurrido un error', 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleBook = () =>
    day &&
    act(
      () => api.book(post._id, day),
      `Reserva enviada para el ${dayName(day).toLowerCase()}. El propietario la revisará.`,
      () => setDay(null)
    )

  const handleFav = () =>
    act(
      async () => {
        await api.toggleFav(post._id)
        await refreshUser()
      },
      isFav ? 'Quitado de favoritos.' : 'Guardado en favoritos.'
    )

  const handleRate = () =>
    rate > 0 && act(() => api.rate(post._id, rate), 'Valoración guardada.', () => setRate(0))

  const handleComment = (event: FormEvent) => {
    event.preventDefault()
    if (!comment.trim()) return
    act(() => api.addComment(post._id, comment.trim()), 'Comentario publicado.', () => setComment(''))
  }

  const handleDelete = async () => {
    if (!window.confirm(`¿Borrar "${post.name}"? Se borrarán también sus reservas y comentarios.`)) return
    setBusy(true)
    try {
      await api.deletePost(post._id)
      toast('Vehículo borrado.')
      navigate('/mis-vehiculos', { replace: true })
    } catch (e) {
      toast(e instanceof Error ? e.message : 'No se ha podido borrar.', 'error')
      setBusy(false)
    }
  }

  const setBookingStatus = (requestId: string, status: RequestStatus, text: string) =>
    act(() => api.updateBooking(requestId, status), text)

  const specs: [string, string | null | undefined][] = [
    ['Tipo', VEHICLE_TYPES[post.type]],
    ['Modelo', post.model],
    ['Combustible', post.fuelType && FUEL_TYPES[post.fuelType]],
    ['Cambio', post.gearBoxType && GEARBOX_TYPES[post.gearBoxType]],
    ['Estilo', post.style && STYLES[post.style]],
    ['Plazas', post.carSeats ? String(post.carSeats) : null],
    ['Kilómetros', formatKm(post.km)],
  ]

  return (
    <article className="detail">
      <Link to="/vehiculos" className="back">
        Volver a vehículos
      </Link>

      <div className="detail__body">
        <div className="detail__main">
          <div className="detail__media">
            <Gallery images={post.images ?? []} name={post.name} type={post.type} />
            <div className="detail__plate">
              <Plate value={post.plateNumber} size="md" />
            </div>
          </div>

          <header className="detail__title">
            <p className="detail__kicker">
              {VEHICLE_TYPES[post.type]}
              {post.status === 'oculto' && <span className="tag tag--muted">Oculto</span>}
            </p>
            <h1>{post.name}</h1>
            <div className="detail__rating">
              {post.rating > 0 ? (
                <>
                  <Stars value={post.rating} /> <span>{post.rating.toFixed(1)}</span>
                </>
              ) : (
                <span className="muted">Sin valoraciones</span>
              )}
            </div>
          </header>

          {post.description && <p className="detail__desc">{post.description}</p>}

          <dl className="specs">
            {specs
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} className="specs__row">
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
          </dl>

          <section className="block" aria-labelledby="comments-title">
            <h2 id="comments-title" className="section-title">
              Comentarios
            </h2>
            {post.comments.length === 0 && <p className="muted">Nadie ha comentado todavía.</p>}
            <ul className="comments">
              <AnimatePresence initial={false}>
                {post.comments.map((c) => (
                  <motion.li
                    key={c._id}
                    className="comment"
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, marginTop: 0, paddingTop: 0, paddingBottom: 0 }}
                  >
                    <p>{c.comment}</p>
                    <div className="comment__meta">
                      <span>
                        {c.customerId === user?._id ? 'Tú' : 'Cliente'} · {formatDate(c.createdAt)}
                      </span>
                      {(c.customerId === user?._id || user?.rol === 'admin') && (
                        <button
                          type="button"
                          className="link-btn"
                          disabled={busy}
                          onClick={() => act(() => api.deleteComment(c._id), 'Comentario borrado.')}
                        >
                          Borrar
                        </button>
                      )}
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {isCustomer && (
              <form className="form form--inline" onSubmit={handleComment}>
                <label className="field">
                  <span className="field__label">Tu comentario</span>
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </label>
                <button type="submit" className="btn btn--small" disabled={busy || !comment.trim()}>
                  Publicar comentario
                </button>
              </form>
            )}
          </section>
        </div>

        <aside className="detail__side">
          {isCustomer && (
            <section className="panel panel--book" aria-labelledby="book-title">
              <h2 id="book-title" className="panel__title">
                Reservar un día
              </h2>
              {post.availableTimes.length === 0 ? (
                <p className="muted">El propietario no ha marcado días libres.</p>
              ) : (
                <>
                  <p className="panel__hint">Elige uno de los días en amarillo.</p>
                  <WeekStrip
                    available={post.availableTimes}
                    selected={day ? [day] : []}
                    onToggle={(d) => setDay(day === d ? null : d)}
                    selectableOnlyAvailable
                    label="Elegir día de reserva"
                  />
                  <button type="button" className="btn btn--block" disabled={!day || busy} onClick={handleBook}>
                    {day ? `Reservar el ${dayName(day).toLowerCase()}` : 'Elige un día'}
                  </button>
                </>
              )}

              {myBookings.length > 0 && (
                <ul className="mini-list">
                  {myBookings.map((b) => (
                    <li key={b._id}>
                      <span>Tu reserva del {dayName(b.weekDay).toLowerCase()}</span>
                      <StatusTag status={b.status} />
                    </li>
                  ))}
                </ul>
              )}

              <button
                type="button"
                className={`btn btn--ghost btn--block fav-btn ${isFav ? 'is-on' : ''}`}
                disabled={busy}
                onClick={handleFav}
                aria-pressed={isFav}
              >
                <motion.span
                  key={String(isFav)}
                  initial={{ scale: 0.4, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                  aria-hidden="true"
                >
                  {isFav ? '★' : '☆'}
                </motion.span>
                {isFav ? 'En tus favoritos' : 'Guardar en favoritos'}
              </button>
            </section>
          )}

          {isCustomer && (
            <section className="panel" aria-labelledby="rate-title">
              <h2 id="rate-title" className="panel__title">
                Valorar
              </h2>
              <div className="rate" role="radiogroup" aria-label="Puntuación">
                {[1, 2, 3, 4, 5].map((n) => (
                  <motion.button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={rate === n}
                    aria-label={`${n} de 5`}
                    className={n <= rate ? 'rate__star is-on' : 'rate__star'}
                    whileTap={{ scale: 0.8 }}
                    onClick={() => setRate(n)}
                  >
                    ★
                  </motion.button>
                ))}
              </div>
              <button type="button" className="btn btn--small" disabled={!rate || busy} onClick={handleRate}>
                Enviar valoración
              </button>
            </section>
          )}

          {!isCustomer && (
            <section className="panel">
              <h2 className="panel__title">Disponibilidad</h2>
              <WeekStrip available={post.availableTimes} />
            </section>
          )}

          {canManage && (
            <section className="panel" aria-labelledby="manage-title">
              <h2 id="manage-title" className="panel__title">
                Reservas recibidas
              </h2>
              {post.requests.length === 0 && <p className="muted">Aún no hay reservas.</p>}
              <ul className="requests">
                {post.requests.map((r) => (
                  <li key={r._id} className="request">
                    <div className="request__info">
                      <strong>{dayName(r.weekDay)}</strong>
                      <span className="muted">Pedida el {formatDate(r.createdAt)}</span>
                    </div>
                    <StatusTag status={r.status} />
                    {r.status === 'pending' && (
                      <div className="request__actions">
                        <button
                          type="button"
                          className="btn btn--small"
                          disabled={busy}
                          onClick={() => setBookingStatus(r._id, 'approved', 'Reserva aprobada.')}
                        >
                          Aprobar
                        </button>
                        <button
                          type="button"
                          className="btn btn--small btn--ghost"
                          disabled={busy}
                          onClick={() => setBookingStatus(r._id, 'rejected', 'Reserva rechazada.')}
                        >
                          Rechazar
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              <div className="panel__actions">
                <Link to={`/mis-vehiculos/${post._id}/editar`} className="btn btn--small btn--ghost">
                  Editar vehículo
                </Link>
                <button type="button" className="btn btn--small btn--danger" disabled={busy} onClick={handleDelete}>
                  Borrar vehículo
                </button>
              </div>
            </section>
          )}
        </aside>
      </div>
    </article>
  )
}
