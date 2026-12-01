import type { WeekDay } from '../api/types'
import { WEEK_DAYS } from '../lib/labels'

interface WeekStripProps {
  available: WeekDay[]
  // Modo selección: días que se pueden pulsar (reservar o editar disponibilidad)
  selected?: WeekDay[]
  onToggle?: (day: WeekDay) => void
  selectableOnlyAvailable?: boolean
  label?: string
}

export function WeekStrip({
  available,
  selected,
  onToggle,
  selectableOnlyAvailable = false,
  label = 'Días disponibles',
}: WeekStripProps) {
  const interactive = Boolean(onToggle)

  return (
    <div className="week" role={interactive ? 'group' : 'list'} aria-label={label}>
      {WEEK_DAYS.map((day) => {
        const isAvailable = available.includes(day.value)
        const isSelected = selected?.includes(day.value) ?? false
        const className = [
          'week__day',
          isAvailable && 'week__day--on',
          isSelected && 'week__day--selected',
        ]
          .filter(Boolean)
          .join(' ')

        if (!interactive) {
          return (
            <span
              key={day.value}
              role="listitem"
              className={className}
              title={`${day.long}: ${isAvailable ? 'disponible' : 'no disponible'}`}
            >
              <span aria-hidden="true">{day.short}</span>
              <span className="sr-only">
                {day.long} {isAvailable ? 'disponible' : 'no disponible'}
              </span>
            </span>
          )
        }

        const disabled = selectableOnlyAvailable && !isAvailable
        return (
          <button
            key={day.value}
            type="button"
            className={className}
            aria-pressed={isSelected}
            disabled={disabled}
            title={day.long}
            onClick={() => onToggle?.(day.value)}
          >
            <span aria-hidden="true">{day.short}</span>
            <span className="sr-only">{day.long}</span>
          </button>
        )
      })}
    </div>
  )
}
