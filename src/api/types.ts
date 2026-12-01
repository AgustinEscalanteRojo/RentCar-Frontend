export type Role = 'admin' | 'seller' | 'customer'
export type VehicleType = 'car' | 'motorcycle' | 'van'
export type FuelType = 'gas' | 'electric'
export type GearBoxType = 'manual' | 'automatic'
export type VehicleStyle = '4x4' | 'coupé' | 'sedan' | 'compact'
export type PostStatus = 'oculto' | 'activo'
export type WeekDay =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday'
export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'canceled'

export interface User {
  _id: string
  email: string
  rol: Role
  firstName?: string
  lastName?: string
  phone?: number
  document?: string
  dateOfBirth?: string
  favPosts: string[]
  createdAt: string
}

export interface Post {
  _id: string
  name: string
  type: VehicleType
  model?: string
  plateNumber: string
  km?: number
  carSeats?: number
  fuelType?: FuelType
  gearBoxType?: GearBoxType
  description?: string
  style?: VehicleStyle
  sellerId: string
  status?: PostStatus
  availableTimes: WeekDay[]
  images?: string[]
  createdAt: string
}

export interface Comment {
  _id: string
  customerId: string
  postId: string
  comment: string
  createdAt: string
}

export interface BookingRequest {
  _id: string
  customerId: string
  postId: string
  status: RequestStatus
  weekDay: WeekDay
  createdAt: string
}

export interface PostDetail extends Post {
  comments: Comment[]
  rating: number
  requests: BookingRequest[]
}

export type PostInput = Omit<Post, '_id' | 'sellerId' | 'createdAt'>

export interface PostFilters {
  name?: string
  type?: string
  fuelType?: string
  gearBoxType?: string
  style?: string
  time?: string
}

export interface SignupInput {
  email: string
  password: string
  rol: 'seller' | 'customer'
  firstName?: string
  lastName?: string
  phone?: string
}
