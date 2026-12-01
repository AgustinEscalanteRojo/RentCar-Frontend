import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import type { Post } from '../api/types'
import { FUEL_TYPES, GEARBOX_TYPES, VEHICLE_TYPES, formatKm } from '../lib/labels'
import { Plate } from './Plate'
import { VehiclePhoto } from './VehiclePhoto'
import { WeekStrip } from './WeekStrip'

interface VehicleCardProps {
  post: Post
  isFav?: boolean
  actions?: React.ReactNode
}

export function VehicleCard({ post, isFav, actions }: VehicleCardProps) {
  const specs = [
    post.fuelType && FUEL_TYPES[post.fuelType],
    post.gearBoxType && GEARBOX_TYPES[post.gearBoxType],
    post.carSeats ? `${post.carSeats} plazas` : null,
    formatKm(post.km),
  ].filter(Boolean)

  return (
    <motion.article
      className="vehicle"
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.2 }}
    >
      <div className="vehicle__media">
        <VehiclePhoto src={post.images?.[0]} alt={post.name} type={post.type} />
        <div className="vehicle__plate">
          <Plate value={post.plateNumber} size="sm" />
        </div>
        {isFav && (
          <span className="vehicle__fav" title="En tus favoritos">
            ★<span className="sr-only"> En tus favoritos</span>
          </span>
        )}
      </div>

      <div className="vehicle__body">
        <p className="vehicle__type">
          {VEHICLE_TYPES[post.type]}
          {post.model && <span> · {post.model}</span>}
          {post.status === 'oculto' && <span className="tag tag--muted">Oculto</span>}
        </p>
        <h3 className="vehicle__name">
          <Link to={`/vehiculos/${post._id}`} className="vehicle__link">
            {post.name}
          </Link>
        </h3>
        {specs.length > 0 && (
          <ul className="vehicle__specs">
            {specs.map((spec) => (
              <li key={spec as string}>{spec}</li>
            ))}
          </ul>
        )}
        <WeekStrip available={post.availableTimes} />
        {actions && <div className="vehicle__actions">{actions}</div>}
      </div>
    </motion.article>
  )
}
