import { Link } from 'react-router-dom'
import { api } from '../api/endpoints'
import { useAuth } from '../auth/AuthContext'
import { VehicleCard } from '../components/VehicleCard'
import { EmptyState, Loading, Notice, PageHeader } from '../components/ui'
import { useAsync } from '../lib/useAsync'

export default function Favorites() {
  const { user } = useAuth()
  const { data: posts, error, loading } = useAsync(() => api.getPosts(), [])
  const favs = (posts ?? []).filter((post) => user?.favPosts.includes(post._id))

  return (
    <>
      <PageHeader title="Favoritos" />
      {error && <Notice>{error}</Notice>}
      {loading && !posts && <Loading />}
      {posts && favs.length === 0 && (
        <EmptyState title="No tienes favoritos">
          <p>Guarda un vehículo desde su ficha para tenerlo a mano aquí.</p>
          <Link to="/vehiculos" className="btn">
            Ver vehículos
          </Link>
        </EmptyState>
      )}
      {favs.length > 0 && (
        <div className="grid">
          {favs.map((post) => (
            <VehicleCard key={post._id} post={post} isFav />
          ))}
        </div>
      )}
    </>
  )
}
