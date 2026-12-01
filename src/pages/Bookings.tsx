import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/endpoints'
import type { BookingRequest, Post, RequestStatus } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { Plate } from '../components/Plate'
import { EmptyState, Loading, Notice, PageHeader, StatusTag } from '../components/ui'
import { useToast } from '../components/Toast'
import { motion } from 'motion/react'
import { dayName, formatDate } from '../lib/labels'
import { useAsync } from '../lib/useAsync'

interface Row extends BookingRequest {
  post?: Post
}

export default function Bookings() {
  const { user } = useAuth()
  const isCustomer = user?.rol === 'customer'
  const toast = useToast()
  const [busyId, setBusyId] = useState<string | null>(null)

  const { data, error, loading, reload } = useAsync(async () => {
    const [bookings, posts] = await Promise.all([api.myBookings(), api.getPosts()])
    const byId = new Map(posts.map((p) => [p._id, p]))
    return bookings
      .map<Row>((b) => ({ ...b, post: byId.get(b.postId) }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [])

  const change = async (row: Row, status: RequestStatus, text: string) => {
    setBusyId(row._id)
    try {
      await api.updateBooking(row._id, status)
      toast(text)
      await reload()
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Ha ocurrido un error', 'error')
    } finally {
      setBusyId(null)
    }
  }

  const pending = (data ?? []).filter((r) => r.status === 'pending').length

  return (
    <>
      <PageHeader title={isCustomer ? 'Mis reservas' : 'Reservas de mis vehículos'}>
        {pending > 0 && (
          <span className="tag tag--pending">
            {pending} {pending === 1 ? 'pendiente' : 'pendientes'}
          </span>
        )}
      </PageHeader>

      {error && <Notice>{error}</Notice>}
      {loading && !data && <Loading />}

      {data && data.length === 0 && (
        <EmptyState title={isCustomer ? 'Aún no has hecho ninguna reserva' : 'Aún no has recibido reservas'}>
          {isCustomer ? (
            <Link to="/vehiculos" className="btn">
              Buscar un vehículo
            </Link>
          ) : (
            <p>Cuando alguien pida uno de tus vehículos, aparecerá aquí para que lo apruebes.</p>
          )}
        </EmptyState>
      )}

      {data && data.length > 0 && (
        <ul className="booking-list">
          {data.map((row) => (
            <motion.li key={row._id} layout className={`booking booking--${row.status}`}>
              <div className="booking__day">
                <span className="booking__weekday">{dayName(row.weekDay)}</span>
                <span className="muted">Pedida el {formatDate(row.createdAt)}</span>
              </div>

              <div className="booking__vehicle">
                {row.post ? (
                  <>
                    <Link to={`/vehiculos/${row.postId}`}>{row.post.name}</Link>
                    <Plate value={row.post.plateNumber} size="sm" />
                  </>
                ) : (
                  <span className="muted">Vehículo eliminado</span>
                )}
              </div>

              <StatusTag status={row.status} />

              <div className="booking__actions">
                {isCustomer && (row.status === 'pending' || row.status === 'approved') && (
                  <button
                    type="button"
                    className="btn btn--small btn--ghost"
                    disabled={busyId === row._id}
                    onClick={() => change(row, 'canceled', 'Reserva cancelada.')}
                  >
                    Cancelar reserva
                  </button>
                )}
                {!isCustomer && row.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      className="btn btn--small"
                      disabled={busyId === row._id}
                      onClick={() => change(row, 'approved', 'Reserva aprobada.')}
                    >
                      Aprobar
                    </button>
                    <button
                      type="button"
                      className="btn btn--small btn--ghost"
                      disabled={busyId === row._id}
                      onClick={() => change(row, 'rejected', 'Reserva rechazada.')}
                    >
                      Rechazar
                    </button>
                  </>
                )}
              </div>
            </motion.li>
          ))}
        </ul>
      )}
    </>
  )
}
