import { useState } from 'react'
import type { VehicleType } from '../api/types'
import { VehicleIcon } from './VehicleIcon'

interface VehiclePhotoProps {
  src?: string
  alt: string
  type: VehicleType
  className?: string
  eager?: boolean
}

// Foto del vehículo; si no hay o no carga, muestra el pictograma del tipo
export function VehiclePhoto({ src, alt, type, className = '', eager = false }: VehiclePhotoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = Boolean(src) && failedSrc !== src

  return (
    <div className={`photo ${showImage ? '' : 'photo--empty'} ${className}`}>
      {showImage ? (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailedSrc(src ?? null)}
        />
      ) : (
        <VehicleIcon type={type} className="photo__icon" />
      )}
    </div>
  )
}
