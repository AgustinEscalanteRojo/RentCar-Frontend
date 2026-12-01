import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/endpoints'
import type { PostFilters, WeekDay } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { VehicleCard } from '../components/VehicleCard'
import { WeekStrip } from '../components/WeekStrip'
import { EmptyState, Loading, Notice, PageHeader } from '../components/ui'
import { FUEL_TYPES, GEARBOX_TYPES, STYLES, VEHICLE_TYPES } from '../lib/labels'
import { useAsync } from '../lib/useAsync'

const EMPTY_FILTERS: PostFilters = {}

export default function Catalog() {
  const { user } = useAuth()
  const [filters, setFilters] = useState<PostFilters>(EMPTY_FILTERS)
  const [days, setDays] = useState<WeekDay[]>([])
  const [search, setSearch] = useState('')

  // Espera a que se deje de escribir para buscar por nombre
  useEffect(() => {
    const timer = setTimeout(() => setFilters((f) => ({ ...f, name: search.trim() })), 300)
    return () => clearTimeout(timer)
  }, [search])

  const query = { ...filters, time: days.join(',') }
  const { data: posts, error, loading } = useAsync(() => api.getPosts(query), [JSON.stringify(query)])

  const visible = (posts ?? []).filter(
    (post) => post.status !== 'oculto' || post.sellerId === user?._id || user?.rol === 'admin'
  )

  const setFilter = (key: keyof PostFilters, value: string) =>
    setFilters((current) => ({ ...current, [key]: value }))

  const toggleDay = (day: WeekDay) =>
    setDays((current) => (current.includes(day) ? current.filter((d) => d !== day) : [...current, day]))

  const hasFilters = Boolean(
    search || days.length || filters.type || filters.fuelType || filters.gearBoxType || filters.style
  )

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS)
    setDays([])
    setSearch('')
  }

  return (
    <>
      <PageHeader title="Vehículos">
        {(user?.rol === 'seller' || user?.rol === 'admin') && (
          <Link to="/mis-vehiculos/nuevo" className="btn btn--small">
            Publicar vehículo
          </Link>
        )}
      </PageHeader>

      <div className="catalog">
        <aside className="filters" aria-label="Filtros">
          <label className="field">
            <span className="field__label">Buscar por nombre</span>
            <input
              type="search"
              placeholder="Ibiza, Transit, Vespa…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <FilterSelect
            label="Tipo"
            value={filters.type}
            options={VEHICLE_TYPES}
            onChange={(v) => setFilter('type', v)}
          />
          <FilterSelect
            label="Combustible"
            value={filters.fuelType}
            options={FUEL_TYPES}
            onChange={(v) => setFilter('fuelType', v)}
          />
          <FilterSelect
            label="Cambio"
            value={filters.gearBoxType}
            options={GEARBOX_TYPES}
            onChange={(v) => setFilter('gearBoxType', v)}
          />
          <FilterSelect
            label="Estilo"
            value={filters.style}
            options={STYLES}
            onChange={(v) => setFilter('style', v)}
          />

          <div className="field">
            <span className="field__label" id="days-label">
              Libre algún día de estos
            </span>
            <WeekStrip
              available={['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']}
              selected={days}
              onToggle={toggleDay}
              label="Filtrar por día"
            />
          </div>

          {hasFilters && (
            <button type="button" className="btn btn--ghost btn--small" onClick={clearFilters}>
              Quitar filtros
            </button>
          )}
        </aside>

        <section aria-live="polite" aria-busy={loading}>
          {error && <Notice>{error}</Notice>}
          {loading && !posts && <Loading label="Buscando vehículos…" />}
          {posts && visible.length === 0 && (
            <EmptyState title={hasFilters ? 'Ningún vehículo coincide con los filtros' : 'Todavía no hay vehículos publicados'}>
              {hasFilters ? (
                <button type="button" className="btn btn--ghost" onClick={clearFilters}>
                  Quitar filtros
                </button>
              ) : (
                user?.rol === 'seller' && (
                  <Link to="/mis-vehiculos/nuevo" className="btn">
                    Publicar el primero
                  </Link>
                )
              )}
            </EmptyState>
          )}
          {visible.length > 0 && (
            <>
              <p className="result-count">
                {visible.length} {visible.length === 1 ? 'vehículo' : 'vehículos'}
              </p>
              <div className="grid">
                {visible.map((post) => (
                  <VehicleCard key={post._id} post={post} isFav={user?.favPosts.includes(post._id)} />
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </>
  )
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value?: string
  options: Record<string, string>
  onChange: (value: string) => void
}) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        <option value="">Todos</option>
        {Object.entries(options).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
}
