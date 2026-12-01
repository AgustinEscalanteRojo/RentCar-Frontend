import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import { api } from '../api/endpoints'
import type { PostFilters, WeekDay } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { VehicleCard } from '../components/VehicleCard'
import { WeekStrip } from '../components/WeekStrip'
import { CardSkeletons } from '../components/Skeleton'
import { EmptyState, Notice, PageHeader } from '../components/ui'
import { FUEL_TYPES, GEARBOX_TYPES, STYLES, VEHICLE_TYPES, WEEK_DAYS } from '../lib/labels'
import { useAsync } from '../lib/useAsync'

const ALL_DAYS = WEEK_DAYS.map((d) => d.value)
const FILTER_KEYS = ['type', 'fuelType', 'gearBoxType', 'style'] as const

export default function Catalog() {
  const { user } = useAuth()
  // Los filtros viven en la URL: se pueden compartir y llegan desde el buscador de la portada
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(params.get('name') ?? '')

  const filters: PostFilters = useMemo(
    () => ({
      name: params.get('name') ?? '',
      type: params.get('type') ?? '',
      fuelType: params.get('fuelType') ?? '',
      gearBoxType: params.get('gearBoxType') ?? '',
      style: params.get('style') ?? '',
      time: params.get('time') ?? '',
    }),
    [params]
  )
  const days = (filters.time ? filters.time.split(',') : []) as WeekDay[]

  const setParam = (key: string, value: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true }
    )

  // Espera a que se deje de escribir para buscar por nombre
  useEffect(() => {
    const timer = setTimeout(() => {
      if (search.trim() !== (params.get('name') ?? '')) setParam('name', search.trim())
    }, 300)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const { data: posts, error, loading } = useAsync(
    () => api.getPosts(filters),
    [JSON.stringify(filters), user?._id]
  )

  const toggleDay = (day: WeekDay) => {
    const next = days.includes(day) ? days.filter((d) => d !== day) : [...days, day]
    setParam('time', ALL_DAYS.filter((d) => next.includes(d)).join(','))
  }

  const hasFilters = Boolean(search || days.length || FILTER_KEYS.some((key) => filters[key]))

  const clearFilters = () => {
    setSearch('')
    setParams({}, { replace: true })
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

          <div className="field">
            <span className="field__label">Tipo</span>
            <div className="segmented" role="group" aria-label="Tipo de vehículo">
              <button
                type="button"
                aria-pressed={!filters.type}
                onClick={() => setParam('type', '')}
              >
                Todos
              </button>
              {Object.entries(VEHICLE_TYPES).map(([key, text]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filters.type === key}
                  onClick={() => setParam('type', key)}
                >
                  {text}
                </button>
              ))}
            </div>
          </div>

          <FilterSelect
            label="Combustible"
            value={filters.fuelType}
            options={FUEL_TYPES}
            onChange={(v) => setParam('fuelType', v)}
          />
          <FilterSelect
            label="Cambio"
            value={filters.gearBoxType}
            options={GEARBOX_TYPES}
            onChange={(v) => setParam('gearBoxType', v)}
          />
          <FilterSelect
            label="Estilo"
            value={filters.style}
            options={STYLES}
            onChange={(v) => setParam('style', v)}
          />

          <div className="field">
            <span className="field__label">Libre algún día de estos</span>
            <WeekStrip available={ALL_DAYS} selected={days} onToggle={toggleDay} label="Filtrar por día" />
          </div>

          {hasFilters && (
            <button type="button" className="btn btn--ghost btn--small" onClick={clearFilters}>
              Quitar filtros
            </button>
          )}
        </aside>

        <section aria-live="polite" aria-busy={loading}>
          {error && <Notice>{error}</Notice>}
          {loading && !posts && <CardSkeletons />}
          {posts && posts.length === 0 && (
            <EmptyState
              title={hasFilters ? 'Ningún vehículo coincide con los filtros' : 'Todavía no hay vehículos publicados'}
            >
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
          {posts && posts.length > 0 && (
            <>
              <p className="result-count">
                {posts.length} {posts.length === 1 ? 'vehículo' : 'vehículos'}
                {!user && (
                  <>
                    {' · '}
                    <Link to="/login">Inicia sesión</Link> para reservar
                  </>
                )}
              </p>
              <div className={`grid ${loading ? 'is-refreshing' : ''}`}>
                <AnimatePresence mode="popLayout">
                  {posts.map((post) => (
                    <VehicleCard key={post._id} post={post} isFav={user?.favPosts.includes(post._id)} />
                  ))}
                </AnimatePresence>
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
