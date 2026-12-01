import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { VehicleType } from '../api/types'
import { VehiclePhoto } from './VehiclePhoto'

interface GalleryProps {
  images: string[]
  name: string
  type: VehicleType
}

export function Gallery({ images, name, type }: GalleryProps) {
  const [index, setIndex] = useState(0)
  const current = images[index]

  return (
    <div className="gallery">
      <div className="gallery__main">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={current ?? 'empty'}
            className="gallery__frame"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <VehiclePhoto
              src={current}
              alt={images.length > 1 ? `${name}, foto ${index + 1} de ${images.length}` : name}
              type={type}
              eager
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {images.length > 1 && (
        <div className="gallery__thumbs" role="group" aria-label="Fotos del vehículo">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              className={`gallery__thumb ${i === index ? 'is-active' : ''}`}
              aria-label={`Ver foto ${i + 1}`}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              <VehiclePhoto src={src} alt="" type={type} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
