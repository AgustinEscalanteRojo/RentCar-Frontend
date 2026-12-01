import { useState } from 'react'
import { AnimatePresence, Reorder } from 'motion/react'
import { VehiclePhoto } from './VehiclePhoto'
import type { VehicleType } from '../api/types'

const MAX_IMAGES = 6

const isValidUrl = (value: string) => {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

interface ImagesFieldProps {
  images: string[]
  type: VehicleType
  onChange: (images: string[]) => void
}

// Lista de fotos por URL: añadir, quitar y reordenar arrastrando
export function ImagesField({ images, type, onChange }: ImagesFieldProps) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<string | null>(null)

  const add = () => {
    const url = draft.trim()
    if (!url) return
    if (!isValidUrl(url)) {
      setError('Pega la dirección completa de la imagen, empezando por https://')
      return
    }
    if (images.includes(url)) {
      setError('Esa foto ya está añadida.')
      return
    }
    onChange([...images, url])
    setDraft('')
    setError(null)
  }

  const remove = (url: string) => onChange(images.filter((img) => img !== url))

  return (
    <div className="field">
      <span className="field__label" id="images-label">
        Fotos ({images.length}/{MAX_IMAGES})
      </span>

      {images.length > 0 && (
        <Reorder.Group
          axis="x"
          values={images}
          onReorder={onChange}
          className="images-field__list"
          aria-labelledby="images-label"
        >
          <AnimatePresence initial={false}>
            {images.map((url, i) => (
              <Reorder.Item key={url} value={url} className="images-field__item">
                <VehiclePhoto src={url} alt={`Foto ${i + 1}`} type={type} />
                {i === 0 && <span className="images-field__cover">Portada</span>}
                <button
                  type="button"
                  className="images-field__remove"
                  aria-label={`Quitar foto ${i + 1}`}
                  onClick={() => remove(url)}
                >
                  ×
                </button>
              </Reorder.Item>
            ))}
          </AnimatePresence>
        </Reorder.Group>
      )}

      {images.length < MAX_IMAGES && (
        <div className="images-field__add">
          <input
            type="url"
            inputMode="url"
            placeholder="https://…/foto.jpg"
            value={draft}
            aria-label="Dirección de la foto"
            onChange={(e) => {
              setDraft(e.target.value)
              setError(null)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                add()
              }
            }}
          />
          <button type="button" className="btn btn--ghost btn--small" onClick={add} disabled={!draft.trim()}>
            Añadir foto
          </button>
        </div>
      )}
      {error ? (
        <span className="field__error" role="alert">
          {error}
        </span>
      ) : (
        <span className="field__hint">
          Pega la dirección de una imagen. La primera será la portada; arrástralas para cambiar el orden.
        </span>
      )}
    </div>
  )
}
