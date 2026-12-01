import { request } from './client'
import type {
  BookingRequest,
  Post,
  PostDetail,
  PostFilters,
  PostInput,
  RequestStatus,
  SignupInput,
  User,
  WeekDay,
} from './types'

const toQuery = (filters: PostFilters) => {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value)
  })
  const query = params.toString()
  return query ? `?${query}` : ''
}

export const api = {
  // Autenticación
  login: (email: string, password: string) =>
    request<string>('POST', '/auth/login', { email, password }),
  signup: (data: SignupInput) => request<string>('POST', '/auth/signup', data),
  me: () => request<User>('GET', '/user/me'),

  // Vehículos
  getPosts: async (filters: PostFilters = {}) =>
    (await request<{ posts: Post[] }>('GET', `/posts${toQuery(filters)}`)).posts,
  getPost: async (id: string) => (await request<{ post: PostDetail }>('GET', `/posts/${id}`)).post,
  createPost: async (data: PostInput) =>
    (await request<{ post: Post }>('POST', '/posts', data)).post,
  updatePost: (id: string, data: Partial<PostInput>) => request<Post>('PUT', `/posts/${id}`, data),
  deletePost: (id: string) => request<{ removed: boolean }>('DELETE', `/posts/${id}`),

  // Interacción
  toggleFav: (id: string) => request<boolean>('POST', `/posts/${id}/favs`),
  addComment: (id: string, comment: string) =>
    request<boolean>('POST', `/posts/${id}/comments`, { comment }),
  deleteComment: (commentId: string) => request<boolean>('DELETE', `/posts/comments/${commentId}`),
  rate: (id: string, rate: number) => request<boolean>('POST', `/posts/valorations/${id}`, { rate }),

  // Reservas
  book: (id: string, weekDay: WeekDay) =>
    request<boolean>('POST', `/posts/${id}/request`, { weekDay }),
  updateBooking: (requestId: string, status: RequestStatus) =>
    request<boolean>('PUT', `/posts/${requestId}/request`, { status }),
  myBookings: () => request<BookingRequest[]>('GET', '/user/me/request'),
}
