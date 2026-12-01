import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { api } from '../api/endpoints'
import type { VehicleType, WeekDay } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { VehicleCard } from '../components/VehicleCard'
import { CardSkeletons } from '../components/Skeleton'
import { WeekStrip } from '../components/WeekStrip'
import { VEHICLE_TYPES, WEEK_DAYS } from '../lib/labels'
import { useAsync } from '../lib/useAsync'

const ALL_DAYS = WEEK_DAYS.map((d) => d.value)

// Animación de entrada de la portada: un único momento orquestado
const rise = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.15 + i * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  }),
}

export default function Home() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [type, setType] = useState<VehicleType | ''>('')
  const [days, setDays] = useState<WeekDay[]>([])

  const { data: posts, loading } = useAsync(() => api.getPosts(), [user?._id])
  // Primero los que tienen foto: lucen más en la portada
  const featured = [...(posts ?? [])]
    .sort((a, b) => Number(Boolean(b.images?.length)) - Number(Boolean(a.images?.length)))
    .slice(0, 3)

  const toggleDay = (day: WeekDay) =>
    setDays((current) =>
      current.includes(day) ? current.filter((d) => d !== day) : ALL_DAYS.filter((d) => d === day || current.includes(d))
    )

  const handleSearch = (event: FormEvent) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (type) params.set('type', type)
    if (days.length) params.set('time', days.join(','))
    navigate(`/vehiculos${params.toString() ? `?${params}` : ''}`)
  }

  const isSeller = user?.rol === 'seller' || user?.rol === 'admin'

  return (
    <>
      <section className="hero">
        <div className="road" aria-hidden="true">
          <div className="road__surface">
            <div className="road__lane" />
          </div>
        </div>

        <div className="hero__inner">
          <motion.h1 className="hero__title" variants={rise} initial="hidden" animate="show" custom={0}>
            ¿Necesitas un coche el&nbsp;sábado?
          </motion.h1>
          <motion.p className="hero__lead" variants={rise} initial="hidden" animate="show" custom={1}>
            Alquila coches, motos y furgonetas de particulares por días. Eliges el día, envías la
            reserva y el propietario te la confirma.
          </motion.p>

          <motion.form
            className="search"
            onSubmit={handleSearch}
            variants={rise}
            initial="hidden"
            animate="show"
            custom={2}
            aria-label="Buscar vehículos"
          >
            <div className="search__group">
              <span className="search__label" id="search-type">
                Qué buscas
              </span>
              <div className="segmented segmented--dark" role="group" aria-labelledby="search-type">
                <button type="button" aria-pressed={!type} onClick={() => setType('')}>
                  Todo
                </button>
                {(Object.keys(VEHICLE_TYPES) as VehicleType[]).map((key) => (
                  <button key={key} type="button" aria-pressed={type === key} onClick={() => setType(key)}>
                    {VEHICLE_TYPES[key]}
                  </button>
                ))}
              </div>
            </div>

            <div className="search__group">
              <span className="search__label">Qué día</span>
              <WeekStrip available={ALL_DAYS} selected={days} onToggle={toggleDay} label="Días que lo necesitas" />
            </div>

            <button type="submit" className="btn search__submit">
              Ver vehículos libres
            </button>
          </motion.form>
        </div>
      </section>

      <section className="featured" aria-labelledby="featured-title">
        <div className="section-head">
          <h2 id="featured-title" className="section-title">
            Libres esta semana
          </h2>
          <Link to="/vehiculos" className="section-head__link">
            Ver todos
          </Link>
        </div>
        {loading && !posts && <CardSkeletons count={3} />}
        {posts && featured.length === 0 && (
          <p className="muted">Aún no hay vehículos publicados. Sé el primero en publicar el tuyo.</p>
        )}
        {featured.length > 0 && (
          <div className="grid grid--featured">
            {featured.map((post) => (
              <VehicleCard key={post._id} post={post} isFav={user?.favPosts.includes(post._id)} />
            ))}
          </div>
        )}
      </section>

      <section className="owner" aria-labelledby="owner-title">
        <div className="owner__text">
          <h2 id="owner-title" className="owner__title">
            ¿Tu coche pasa la semana aparcado?
          </h2>
          <p>
            Publícalo gratis, marca los días que no lo usas y decide tú a quién se lo dejas. Cada
            reserva te llega para que la apruebes o la rechaces.
          </p>
          <Link
            to={isSeller ? '/mis-vehiculos/nuevo' : user ? '/vehiculos' : '/registro'}
            className="btn"
          >
            {isSeller ? 'Publicar un vehículo' : user ? 'Ver vehículos' : 'Publicar mi vehículo'}
          </Link>
        </div>
        <div className="owner__week" aria-hidden="true">
          {WEEK_DAYS.map((d, i) => (
            <div key={d.value} className={`owner__day ${[0, 2, 5, 6].includes(i) ? 'is-free' : ''}`}>
              <span>{d.long}</span>
              <strong>{[0, 2, 5, 6].includes(i) ? 'Libre' : 'Lo uso'}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="steps" aria-labelledby="steps-title">
        <h2 id="steps-title" className="section-title">
          Cómo funciona una reserva
        </h2>
        <ol className="steps__list">
          <li>
            <h3>El propietario publica</h3>
            <p>Añade fotos, la matrícula, los datos básicos y los días que deja libre el vehículo.</p>
          </li>
          <li>
            <h3>Tú pides un día</h3>
            <p>Filtra por tipo, combustible o día de la semana y envía la reserva del día que te viene bien.</p>
          </li>
          <li>
            <h3>El propietario confirma</h3>
            <p>Aprueba o rechaza la reserva. Al aprobar una, las demás de ese día se rechazan solas.</p>
          </li>
        </ol>
      </section>
    </>
  )
}
