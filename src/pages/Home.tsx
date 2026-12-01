import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Plate } from '../components/Plate'
import { WeekStrip } from '../components/WeekStrip'

export default function Home() {
  const { user } = useAuth()

  return (
    <>
      <section className="hero">
        <div className="hero__text">
          <h1 className="hero__title">
            El coche del vecino,
            <br />
            el día que lo necesitas.
          </h1>
          <p className="hero__lead">
            Particulares que publican su coche, moto o furgoneta y marcan qué días de la semana
            está libre. Tú eliges el día, envías la reserva y el propietario la aprueba.
          </p>
          <div className="hero__cta">
            {user ? (
              <Link to="/vehiculos" className="btn">
                Ver vehículos
              </Link>
            ) : (
              <>
                <Link to="/registro" className="btn">
                  Crear cuenta
                </Link>
                <Link to="/login" className="btn btn--ghost">
                  Iniciar sesión
                </Link>
              </>
            )}
          </div>
        </div>

        <figure className="hero__sample" aria-label="Ejemplo de vehículo publicado">
          <Plate value="4821 KLM" size="lg" />
          <figcaption className="hero__sample-caption">
            <span className="hero__sample-name">Furgoneta Citroën Jumpy</span>
            <span className="hero__sample-meta">Libre lunes, miércoles y sábados</span>
          </figcaption>
          <WeekStrip available={['Monday', 'Wednesday', 'Saturday']} />
        </figure>
      </section>

      <div className="lane" aria-hidden="true" />

      <section className="steps" aria-labelledby="steps-title">
        <h2 id="steps-title" className="section-title">
          Cómo funciona una reserva
        </h2>
        <ol className="steps__list">
          <li>
            <h3>El propietario publica</h3>
            <p>Añade su vehículo con la matrícula, los datos básicos y los días que lo deja libre.</p>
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
