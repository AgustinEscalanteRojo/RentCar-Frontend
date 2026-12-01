import { Link } from 'react-router-dom'
import { EmptyState } from '../components/ui'

export default function NotFound() {
  return (
    <EmptyState title="Esta página no existe">
      <p>Puede que el enlace esté mal escrito o que la página se haya movido.</p>
      <Link to="/" className="btn">
        Volver al inicio
      </Link>
    </EmptyState>
  )
}
