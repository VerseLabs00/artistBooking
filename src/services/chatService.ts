import axios from 'axios'

// Works for both the artist app (VITE_API_BASE_URL) and the customer app (VITE_API_URL).
const baseURL =
  import.meta.env.VITE_API_URL ??
  import.meta.env.VITE_API_BASE_URL ??
  'http://localhost:8000/api'

const chatApi = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
})

chatApi.interceptors.request.use((config) => {
  // artist app stores "access_token", customer app stores "auth_token"
  const token = localStorage.getItem('access_token') || localStorage.getItem('auth_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export interface ChatUser {
  id: string
  name: string
  avatar_url?: string | null
  role?: string
}

export interface ChatMessage {
  id: string
  sender_id: string
  sender_name?: string
  body: string
  created_at: string
  time?: string
  /** True when the signed-in user sent this message (set by the API). */
  mine?: boolean
}

export interface Conversation {
  booking_id: string
  booking_status: string
  event_date?: string
  event_type?: string
  other_user: ChatUser | null
  last_message?: string
  last_message_at?: string
  unread_count: number
}

export const getConversations = (): Promise<Conversation[]> =>
  chatApi.get('/chat/conversations').then(r => r.data.data ?? [])

export const getMessages = (bookingId: string): Promise<ChatMessage[]> =>
  chatApi.get(`/chat/${encodeURIComponent(bookingId)}/messages`).then(r => r.data.data ?? [])

export const sendMessage = (bookingId: string, body: string): Promise<ChatMessage> =>
  chatApi.post(`/chat/${encodeURIComponent(bookingId)}/messages`, { body }).then(r => r.data.message)

export const markConversationRead = (bookingId: string): Promise<void> =>
  chatApi.put(`/chat/${encodeURIComponent(bookingId)}/read`).then(() => {})

/** Total unread messages across every conversation (for the navbar badge). */
export async function getUnreadCount(): Promise<number> {
  try {
    const list = await getConversations()
    return list.reduce((sum, c) => sum + (c.unread_count || 0), 0)
  } catch {
    return 0
  }
}

// Returns the id of whichever user is currently signed in (artist or customer).
export function getCurrentUserId(): string | null {
  try {
    const raw = localStorage.getItem('user') || localStorage.getItem('auth_user')
    if (raw) return JSON.parse(raw).id ?? null
  } catch {
    /* ignore */
  }
  return null
}

/**
 * Whether a message belongs to the signed-in user.
 *
 * Prefer the API's `mine` flag: both apps share one origin, so localStorage
 * holds both `user` (artist) and `auth_user` (customer) and guessing from it
 * puts every bubble on the wrong side.
 */
export function isMine(message: ChatMessage, currentUserId: string | null): boolean {
  if (typeof message.mine === 'boolean') return message.mine
  return !!currentUserId && String(message.sender_id) === String(currentUserId)
}