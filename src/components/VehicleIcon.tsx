import type { VehicleType } from '../api/types'

// Pictogramas de trazo, en el estilo de las señales de tráfico
export function VehicleIcon({ type, className }: { type: VehicleType; className?: string }) {
  const common = {
    className,
    viewBox: '0 0 64 40',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 3,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  if (type === 'motorcycle') {
    return (
      <svg {...common}>
        <circle cx="13" cy="28" r="8" />
        <circle cx="51" cy="28" r="8" />
        <path d="M13 28 24 14h12l6 8h9M30 14l4-6h7M42 22l9 6M24 14l8 14h10" />
      </svg>
    )
  }

  if (type === 'van') {
    return (
      <svg {...common}>
        <path d="M4 30V8h36l10 10h8v12H4Z" />
        <path d="M40 8v10h10M18 8v22" />
        <circle cx="16" cy="31" r="5" fill="var(--surface)" />
        <circle cx="48" cy="31" r="5" fill="var(--surface)" />
      </svg>
    )
  }

  return (
    <svg {...common}>
      <path d="M4 29v-9l6-2 7-9h24l9 9 8 2v9H4Z" />
      <path d="M19 18h31M33 9v9" />
      <circle cx="17" cy="30" r="5" fill="var(--surface)" />
      <circle cx="47" cy="30" r="5" fill="var(--surface)" />
    </svg>
  )
}
