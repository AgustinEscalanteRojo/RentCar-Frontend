import type { ReactNode } from 'react'
import type { RequestStatus } from '../api/types'
import { REQUEST_STATUS } from '../lib/labels'

export function Notice({
  kind = 'error',
  children,
}: {
  kind?: 'error' | 'success' | 'info'
  children: ReactNode
}) {
  return (
    <div className={`notice notice--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}

export function Loading({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div className="loading" role="status">
      <span className="loading__lane" aria-hidden="true" />
      {label}
    </div>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <p className="empty__title">{title}</p>
      {children}
    </div>
  )
}

export function StatusTag({ status }: { status: RequestStatus }) {
  return <span className={`tag tag--${status}`}>{REQUEST_STATUS[status]}</span>
}

export function Stars({ value }: { value: number }) {
  const rounded = Math.round(value * 2) / 2
  return (
    <span className="stars" aria-label={`${value.toFixed(1)} de 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={i + 1 <= rounded ? 'stars__on' : i + 0.5 === rounded ? 'stars__half' : ''}
        >
          ★
        </span>
      ))}
    </span>
  )
}

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="page-head">
      <h1 className="page-head__title">{title}</h1>
      {children && <div className="page-head__extra">{children}</div>}
    </header>
  )
}
