const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '')

const TOKEN_KEY = 'rentcar_token'

export const tokenStorage = {
  get: (): string | null => {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  set: (token: string) => {
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      /* almacenamiento no disponible */
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      /* almacenamiento no disponible */
    }
  },
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

// Se llama cuando el servidor responde 401 (sesión caducada o token inválido)
let onUnauthorized: (() => void) | null = null
export const setUnauthorizedHandler = (handler: () => void) => {
  onUnauthorized = handler
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'

export async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const token = tokenStorage.get()
  let response: Response

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(
      0,
      'No se puede conectar con el servidor. Si acaba de despertar, espera unos segundos y vuelve a intentarlo.'
    )
  }

  const text = await response.text()
  let data: unknown = text
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    /* respuesta no JSON */
  }

  if (!response.ok) {
    if (response.status === 401 && token) onUnauthorized?.()
    const message =
      typeof data === 'string'
        ? data
        : (data as { message?: string } | null)?.message || 'Ha ocurrido un error'
    throw new ApiError(response.status, translateError(message))
  }

  return data as T
}

// Traducción de los mensajes del backend a textos claros para la persona usuaria
const ERROR_MESSAGES: Record<string, string> = {
  'Invalid email or password': 'El email o la contraseña no son correctos.',
  'Email is used': 'Ya hay una cuenta con ese email. Inicia sesión.',
  'Miss some fields': 'Rellena todos los campos obligatorios.',
  'Missing some fields': 'Rellena todos los campos obligatorios.',
  'Missing required fields': 'Rellena todos los campos obligatorios.',
  'Password must be 4 characters or longer': 'La contraseña necesita al menos 4 caracteres.',
  'First name must be 3 characters or longer': 'El nombre necesita al menos 3 letras.',
  'Last name must be 3 characters or longer': 'El apellido necesita al menos 3 letras.',
  'Phone must only contain numbers': 'El teléfono solo puede tener números.',
  'This post already exist!': 'Ya tienes publicado un vehículo con ese nombre y tipo.',
  'You already rate this post!': 'Ya has valorado este vehículo.',
  'The date is already booked': 'Ese día ya está reservado. Elige otro.',
  'Post not found': 'Este vehículo ya no existe.',
  'Invalid id': 'Este vehículo ya no existe.',
  'You are not authenticated': 'Inicia sesión para continuar.',
  'Wrong token': 'Tu sesión ha caducado. Inicia sesión de nuevo.',
}

const translateError = (message: string) => ERROR_MESSAGES[message] || message
