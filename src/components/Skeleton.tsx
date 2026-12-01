// Siluetas grises mientras llegan los datos
export function CardSkeletons({ count = 6 }: { count?: number }) {
  return (
    <div className="grid" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="vehicle vehicle--skeleton">
          <div className="skeleton skeleton--media" />
          <div className="vehicle__body">
            <div className="skeleton skeleton--line" style={{ width: '40%' }} />
            <div className="skeleton skeleton--title" />
            <div className="skeleton skeleton--line" style={{ width: '75%' }} />
            <div className="skeleton skeleton--line" style={{ width: '60%', height: 28 }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export function DetailSkeleton() {
  return (
    <div className="detail" aria-hidden="true">
      <div className="skeleton skeleton--line" style={{ width: 120, marginBottom: 20 }} />
      <div className="detail__body">
        <div className="detail__main">
          <div className="skeleton skeleton--gallery" />
          <div className="skeleton skeleton--title" style={{ width: '50%', height: 40 }} />
          <div className="skeleton skeleton--line" style={{ width: '80%' }} />
          <div className="skeleton skeleton--line" style={{ width: '65%' }} />
        </div>
        <div className="detail__side">
          <div className="skeleton" style={{ height: 220, borderRadius: 'var(--radius-lg)' }} />
        </div>
      </div>
    </div>
  )
}
