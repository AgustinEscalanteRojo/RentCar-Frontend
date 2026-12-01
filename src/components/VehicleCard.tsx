import { Link } from 'react-router-dom'
import type { Post } from '../api/types'
import { FUEL_TYPES, GEARBOX_TYPES, VEHICLE_TYPES, formatKm } from '../lib/labels'
import { Plate } from './Plate'
import { VehicleIcon } from './VehicleIcon'
import { WeekStrip } from './WeekStrip'

interface VehicleCardProps {
  post: Post
  isFav?: boolean
  actions?: React.ReactNode
}

export function VehicleCard({ post, isFav, actions }: VehicleCardProps) {
  const specs = [
    post.model,
    post.fuelType && FUEL_TYPES[post.fuelType],
    post.gearBoxType && GEARBOX_TYPES[post.gearBoxType],
    post.carSeats ? `${post.carSeats} plazas` : null,
    formatKm(post.km),
  ].filter(Boolean)

  return (
    <article className="vehicle">
      <div className="vehicle__head">
        <VehicleIcon type={post.type} className="vehicle__icon" />
        <Plate value={post.plateNumber} size="sm" />
      </div>
      <h3 className="vehicle__name">
        <Link to={`/vehiculos/${post._id}`} className="vehicle__link">
          {post.name}
        </Link>
        {isFav && (
          <span className="vehicle__fav" title="En tus favoritos">
            ★<span className="sr-only"> En tus favoritos</span>
          </span>
        )}
      </h3>
      <p className="vehicle__type">
        {VEHICLE_TYPES[post.type]}
        {post.status === 'oculto' && <span className="tag tag--muted">Oculto</span>}
      </p>
      {specs.length > 0 && (
        <ul className="vehicle__specs">
          {specs.map((spec) => (
            <li key={spec as string}>{spec}</li>
          ))}
        </ul>
      )}
      <WeekStrip available={post.availableTimes} />
      {actions && <div className="vehicle__actions">{actions}</div>}
    </article>
  )
}
