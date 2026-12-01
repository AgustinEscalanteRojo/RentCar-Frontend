import { Link } from 'react-router-dom'
import { api } from '../api/endpoints'
import { useAuth } from '../auth/AuthContext'
import { VehicleCard } from '../components/VehicleCard'
import { EmptyState, Loading, Notice, PageHeader } from '../components/ui'
import { useAsync } from '../lib/useAsync'

export default function MyVehicles() {
  const { user } = useAuth()
  const { data: posts, error, loading } = useAsync(() => api.getPosts(), [])
  const mine = (posts ?? []).filter((post) => post.sellerId === user?._id)

  return (
    <>
      <PageHeader title="Mis vehículos">
        <Link to="/mis-vehiculos/nuevo" className="btn btn--small">
          Publicar vehículo
        </Link>
      </PageHeader>

      {error && <Notice>{error}</Notice>}
      {loading && !posts && <Loading />}

      {posts && mine.length === 0 && (
        <EmptyState title="Aún no has publicado ningún vehículo">
          <p>Añade la matrícula, los datos básicos y los días que lo dejas libre.</p>
          <Link to="/mis-vehiculos/nuevo" className="btn">
            Publicar vehículo
          </Link>
        </EmptyState>
      )}

      {mine.length > 0 && (
        <div className="grid">
          {mine.map((post) => (
            <VehicleCard
              key={post._id}
              post={post}
              actions={
                <>
                  <Link to={`/vehiculos/${post._id}`} className="btn btn--small btn--ghost">
                    Ver reservas
                  </Link>
                  <Link to={`/mis-vehiculos/${post._id}/editar`} className="btn btn--small btn--ghost">
                    Editar
                  </Link>
                </>
              }
            />
          ))}
        </div>
      )}
    </>
  )
}
