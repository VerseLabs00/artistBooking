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

/** Which side of the platform is using the chat. */
export type ChatAuthRole = 'customer' | 'artist'

/**
 * Both apps share one origin, so localStorage can hold BOTH logins at once:
 *   artist app   -> "access_token" + "user"
 *   customer app -> "auth_token"   + "auth_user"
 * When the role is known we use that role's own token. Without a role we fall
 * back to the old behaviour (artist token first).
 */
function getToken(role?: ChatAuthRole): string | null {
  if (role === 'artist') return localStorage.getItem('access_token')
  if (role === 'customer') return localStorage.getItem('auth_token')
  return localStorage.getItem('access_token') || localStorage.getItem('auth_token')
}

function authHeaders(role?: ChatAuthRole): Record<string, string> {
  const token = getToken(role)
  return token ? { Authorization: `Bearer ${token}` } : {}
}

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

export const getConversations = (role?: ChatAuthRole): Promise<Conversation[]> =>
    chatApi
        .get('/chat/conversations', { headers: authHeaders(role) })
        .then(r => r.data.data ?? [])

export const getMessages = (bookingId: string, role?: ChatAuthRole): Promise<ChatMessage[]> =>
    chatApi
        .get(`/chat/${encodeURIComponent(bookingId)}/messages`, { headers: authHeaders(role) })
        .then(r => r.data.data ?? [])

export const sendMessage = (
    bookingId: string,
    body: string,
    role?: ChatAuthRole,
): Promise<ChatMessage> =>
    chatApi
        .post(`/chat/${encodeURIComponent(bookingId)}/messages`, { body }, { headers: authHeaders(role) })
        .then(r => r.data.message)

export const markConversationRead = (bookingId: string, role?: ChatAuthRole): Promise<void> =>
    chatApi
        .put(`/chat/${encodeURIComponent(bookingId)}/read`, undefined, { headers: authHeaders(role) })
        .then(() => {})

/** Total unread messages across every conversation (for the navbar badge). */
export async function getUnreadCount(role?: ChatAuthRole): Promise<number> {
  try {
    const list = await getConversations(role)
    return list.reduce((sum, c) => sum + (c.unread_count || 0), 0)
  } catch {
    return 0
  }
}

/** Event fired when the unread total may have changed (a chat was read or a message sent). */
export const CHAT_UNREAD_EVENT = 'chat-unread-changed'

/** Tell every navbar badge to re-fetch the unread total immediately. */
export function notifyUnreadChanged(): void {
  window.dispatchEvent(new Event(CHAT_UNREAD_EVENT))
}

// Returns the id of the signed-in user for the given role (artist or customer).
export function getCurrentUserId(role?: ChatAuthRole): string | null {
  const keys =
      role === 'artist' ? ['user'] : role === 'customer' ? ['auth_user'] : ['user', 'auth_user']
  try {
    for (const key of keys) {
      const raw = localStorage.getItem(key)
      if (raw) {
        const id = JSON.parse(raw).id
        if (id != null) return String(id)
      }
    }
  } catch {
    /* ignore */
  }
  return null
}

/**
 * Whether a message belongs to the signed-in user.
 *
 * Prefer the API's `mine` flag: the server knows who is authenticated.
 */
export function isMine(message: ChatMessage, currentUserId: string | null): boolean {
  if (typeof message.mine === 'boolean') return message.mine
  return !!currentUserId && String(message.sender_id) === String(currentUserId)
}