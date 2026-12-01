import type {
  FuelType,
  GearBoxType,
  RequestStatus,
  VehicleStyle,
  VehicleType,
  WeekDay,
} from '../api/types'

export const WEEK_DAYS: { value: WeekDay; short: string; long: string }[] = [
  { value: 'Monday', short: 'L', long: 'Lunes' },
  { value: 'Tuesday', short: 'M', long: 'Martes' },
  { value: 'Wednesday', short: 'X', long: 'Miércoles' },
  { value: 'Thursday', short: 'J', long: 'Jueves' },
  { value: 'Friday', short: 'V', long: 'Viernes' },
  { value: 'Saturday', short: 'S', long: 'Sábado' },
  { value: 'Sunday', short: 'D', long: 'Domingo' },
]

export const dayName = (day: WeekDay) => WEEK_DAYS.find((d) => d.value === day)?.long ?? day

export const VEHICLE_TYPES: Record<VehicleType, string> = {
  car: 'Coche',
  motorcycle: 'Moto',
  van: 'Furgoneta',
}

export const FUEL_TYPES: Record<FuelType, string> = {
  gas: 'Combustión',
  electric: 'Eléctrico',
}

export const GEARBOX_TYPES: Record<GearBoxType, string> = {
  manual: 'Manual',
  automatic: 'Automático',
}

export const STYLES: Record<VehicleStyle, string> = {
  '4x4': '4x4',
  coupé: 'Coupé',
  sedan: 'Berlina',
  compact: 'Compacto',
}

export const REQUEST_STATUS: Record<RequestStatus, string> = {
  pending: 'Pendiente',
  approved: 'Aprobada',
  rejected: 'Rechazada',
  canceled: 'Cancelada',
}

export const formatKm = (km?: number) =>
  km === undefined || km === null ? null : `${km.toLocaleString('es-ES')} km`

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
