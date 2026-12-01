interface PlateProps {
  value: string
  size?: 'sm' | 'md' | 'lg'
}

// Matrícula con la banda azul europea: el elemento visual propio de la app
export function Plate({ value, size = 'md' }: PlateProps) {
  return (
    <span className={`plate plate--${size}`} aria-label={`Matrícula ${value}`}>
      <span className="plate__band" aria-hidden="true">
        <svg viewBox="0 0 20 20" className="plate__stars">
          {Array.from({ length: 12 }, (_, i) => {
            const angle = (i / 12) * Math.PI * 2
            return (
              <circle
                key={i}
                cx={10 + Math.cos(angle) * 6.5}
                cy={10 + Math.sin(angle) * 6.5}
                r="1"
              />
            )
          })}
        </svg>
        <span className="plate__country">E</span>
      </span>
      <span className="plate__text">{value}</span>
    </span>
  )
}
