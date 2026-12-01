import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/endpoints'
import type { PostInput, WeekDay } from '../api/types'
import { Plate } from '../components/Plate'
import { ImagesField } from '../components/ImagesField'
import { useToast } from '../components/Toast'
import { WeekStrip } from '../components/WeekStrip'
import { Loading, Notice, PageHeader } from '../components/ui'
import { FUEL_TYPES, GEARBOX_TYPES, STYLES, VEHICLE_TYPES, WEEK_DAYS } from '../lib/labels'

const ALL_DAYS = WEEK_DAYS.map((d) => d.value)

const EMPTY: PostInput = {
  name: '',
  type: 'car',
  model: '',
  plateNumber: '',
  km: undefined,
  carSeats: undefined,
  fuelType: undefined,
  gearBoxType: undefined,
  description: '',
  style: undefined,
  status: 'activo',
  availableTimes: [],
  images: [],
}

export default function VehicleForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const toast = useToast()

  const [form, setForm] = useState<PostInput>(EMPTY)
  const [loading, setLoading] = useState(isEdit)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    api
      .getPost(id)
      .then((post) => {
        setForm({
          name: post.name,
          type: post.type,
          model: post.model ?? '',
          plateNumber: post.plateNumber,
          km: post.km,
          carSeats: post.carSeats,
          fuelType: post.fuelType,
          gearBoxType: post.gearBoxType,
          description: post.description ?? '',
          style: post.style,
          status: post.status ?? 'activo',
          availableTimes: post.availableTimes,
          images: post.images ?? [],
        })
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'No se ha podido cargar el vehículo.'))
      .finally(() => setLoading(false))
  }, [id])

  const update = <K extends keyof PostInput>(key: K, value: PostInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const toggleDay = (day: WeekDay) =>
    update(
      'availableTimes',
      form.availableTimes.includes(day)
        ? form.availableTimes.filter((d) => d !== day)
        : ALL_DAYS.filter((d) => d === day || form.availableTimes.includes(d))
    )

  const numberOrUndefined = (value: string) => (value === '' ? undefined : Math.max(0, Number(value)))

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)

    if (!form.name.trim() || !form.plateNumber.trim()) {
      setError('El nombre y la matrícula son obligatorios.')
      return
    }

    // No se envían los campos opcionales vacíos
    const data = Object.fromEntries(
      Object.entries({
        ...form,
        name: form.name.trim(),
        plateNumber: form.plateNumber.trim().toUpperCase(),
      }).filter(([, value]) => value !== undefined && value !== '')
    ) as PostInput

    setSaving(true)
    try {
      if (id) {
        await api.updatePost(id, data)
        toast('Cambios guardados.')
        navigate(`/vehiculos/${id}`)
      } else {
        const created = await api.createPost(data)
        toast('Vehículo publicado.')
        navigate(`/vehiculos/${created._id}`)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se ha podido guardar.')
      setSaving(false)
    }
  }

  if (loading) return <Loading />

  return (
    <>
      <Link to={id ? `/vehiculos/${id}` : '/mis-vehiculos'} className="back">
        {id ? 'Volver al vehículo' : 'Volver a mis vehículos'}
      </Link>
      <PageHeader title={isEdit ? 'Editar vehículo' : 'Publicar vehículo'} />

      <form className="form form--wide" onSubmit={handleSubmit} noValidate>
        {error && <Notice>{error}</Notice>}

        <div className="form__row">
          <label className="field">
            <span className="field__label">Nombre del anuncio</span>
            <input
              required
              placeholder="Seat Ibiza 2019"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
            />
          </label>
          <label className="field">
            <span className="field__label">Matrícula</span>
            <input
              required
              placeholder="1234 ABC"
              maxLength={10}
              value={form.plateNumber}
              onChange={(e) => update('plateNumber', e.target.value.toUpperCase())}
            />
          </label>
        </div>

        {form.plateNumber.trim() && (
          <div className="plate-preview" aria-hidden="true">
            <Plate value={form.plateNumber.trim()} size="md" />
          </div>
        )}

        <div className="form__row form__row--3">
          <SelectField
            label="Tipo"
            value={form.type}
            options={VEHICLE_TYPES}
            required
            onChange={(v) => update('type', v as PostInput['type'])}
          />
          <label className="field">
            <span className="field__label">Modelo (opcional)</span>
            <input value={form.model} onChange={(e) => update('model', e.target.value)} />
          </label>
          <SelectField
            label="Estilo (opcional)"
            value={form.style}
            options={STYLES}
            onChange={(v) => update('style', (v || undefined) as PostInput['style'])}
          />
        </div>

        <div className="form__row form__row--4">
          <SelectField
            label="Combustible"
            value={form.fuelType}
            options={FUEL_TYPES}
            onChange={(v) => update('fuelType', (v || undefined) as PostInput['fuelType'])}
          />
          <SelectField
            label="Cambio"
            value={form.gearBoxType}
            options={GEARBOX_TYPES}
            onChange={(v) => update('gearBoxType', (v || undefined) as PostInput['gearBoxType'])}
          />
          <label className="field">
            <span className="field__label">Plazas</span>
            <input
              type="number"
              min={1}
              max={9}
              value={form.carSeats ?? ''}
              onChange={(e) => update('carSeats', numberOrUndefined(e.target.value))}
            />
          </label>
          <label className="field">
            <span className="field__label">Kilómetros</span>
            <input
              type="number"
              min={0}
              step={1000}
              value={form.km ?? ''}
              onChange={(e) => update('km', numberOrUndefined(e.target.value))}
            />
          </label>
        </div>

        <ImagesField
          images={form.images ?? []}
          type={form.type}
          onChange={(images) => update('images', images)}
        />

        <label className="field">
          <span className="field__label">Descripción (opcional)</span>
          <textarea
            rows={4}
            maxLength={1000}
            placeholder="Estado del vehículo, dónde se recoge, normas…"
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
          />
        </label>

        <div className="field">
          <span className="field__label">Días que lo dejas libre</span>
          <WeekStrip
            available={ALL_DAYS}
            selected={form.availableTimes}
            onToggle={toggleDay}
            label="Días disponibles"
          />
          <span className="field__hint">Los clientes solo podrán reservar los días marcados.</span>
        </div>

        <label className="check">
          <input
            type="checkbox"
            checked={form.status === 'oculto'}
            onChange={(e) => update('status', e.target.checked ? 'oculto' : 'activo')}
          />
          <span>Ocultar el anuncio (no aparecerá en el listado de clientes)</span>
        </label>

        <div className="form__actions">
          <button type="submit" className="btn" disabled={saving}>
            {saving ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Publicar vehículo'}
          </button>
          <Link to={id ? `/vehiculos/${id}` : '/mis-vehiculos'} className="btn btn--ghost">
            Cancelar
          </Link>
        </div>
      </form>
    </>
  )
}

function SelectField({
  label,
  value,
  options,
  onChange,
  required,
}: {
  label: string
  value?: string
  options: Record<string, string>
  onChange: (value: string) => void
  required?: boolean
}) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <select value={value ?? ''} required={required} onChange={(e) => onChange(e.target.value)}>
        {!required && <option value="">Sin indicar</option>}
        {Object.entries(options).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
}
