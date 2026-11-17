import { useEffect, useState } from 'react'
import { X, MessageCircle, Loader2, Search } from 'lucide-react'
import { getConversations, type Conversation } from '../../../services/chatService'
import ChatPanel, { type ChatRole } from './ChatPanel'

interface ChatDrawerProps {
  open: boolean
  onClose: () => void
  role?: ChatRole
}

/**
 * Navbar chat entry point: a WhatsApp-style conversation list. Picking a
 * conversation opens ChatPanel for that booking.
 */
export default function ChatDrawer({ open, onClose, role = 'customer' }: ChatDrawerProps) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [active, setActive] = useState<Conversation | null>(null)

  useEffect(() => {
    if (!open) {
      // Reset so reopening the drawer always shows the conversation list
      // instead of the last conversation that was open.
      Promise.resolve().then(() => {
        setActive(null)
        setQuery('')
      })
      return
    }
    let cancelled = false

    Promise.resolve()
      .then(() => {
        if (!cancelled) setLoading(true)
        return getConversations(role)
      })
      .then(list => {
        if (cancelled) return
        setConversations(list)
        setError('')
      })
      .catch(() => {
        if (!cancelled) setError('Could not load your conversations.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [open, role])

  if (!open) return null

  const filtered = conversations.filter(c => {
    const name = c.other_user?.name?.toLowerCase() ?? ''
    return name.includes(query.toLowerCase())
  })

  const accent = role === 'artist' ? '#E8194B' : '#7C3AED'

  return (
    <div className="fixed inset-0 z-[110] flex justify-end bg-black/50 backdrop-blur-sm">
      <div className="w-full sm:max-w-md h-full bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: accent }}>
            <MessageCircle size={18} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-gray-900">Messages</p>
            <p className="text-[11px] text-gray-400">
              Chats unlock once an artist accepts a booking
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors" aria-label="Close">
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        {/* Search */}
        <div className="px-4 py-3 border-b border-gray-50">
          <div className="flex items-center gap-2 bg-gray-100 rounded-full px-3 py-2">
            <Search size={15} className="text-gray-400 shrink-0" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search conversations"
              className="bg-transparent text-sm outline-none w-full placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <Loader2 className="animate-spin text-gray-300" size={26} />
            </div>
          ) : error ? (
            <div className="p-6 text-center">
              <p className="text-sm text-gray-500">{error}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-56 text-center px-6">
              <MessageCircle size={36} className="text-gray-200 mb-2" />
              <p className="text-sm text-gray-500">
                {conversations.length === 0
                  ? 'No conversations yet. Book an artist and message them once they accept.'
                  : 'No conversations match your search.'}
              </p>
            </div>
          ) : (
            filtered.map(c => {
              const name = c.other_user?.name || 'Conversation'
              const last = c.last_message || ''
              const handleClick = () => {
                setActive(c)
                // Immediately clear unread count locally when opening the chat
                setConversations(prev =>
                  prev.map(conv =>
                    conv.booking_id === c.booking_id
                      ? { ...conv, unread_count: 0 }
                      : conv
                  )
                )
              }
              return (
                <button
                  key={c.booking_id}
                  onClick={handleClick}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-50"
                >
                  {c.other_user?.avatar_url ? (
                    <img src={c.other_user.avatar_url} className="w-11 h-11 rounded-full object-cover shrink-0" alt="" />
                  ) : (
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: accent }}
                    >
                      {name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-gray-900 truncate">{name}</p>
                      {c.last_message_at && (
                        <span className="text-[10px] text-gray-400 shrink-0">
                          {new Date(c.last_message_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-gray-500 truncate">{last || 'No messages yet'}</p>
                      {c.unread_count > 0 && (
                        <span
                          className="shrink-0 text-[10px] font-bold text-white min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: accent }}
                        >
                          {c.unread_count > 99 ? '99+' : c.unread_count}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>

      {active && (
        <ChatPanel
          bookingId={active.booking_id}
          otherName={active.other_user?.name || 'Conversation'}
          otherAvatar={active.other_user?.avatar_url}
          role={role}
          onClose={() => setActive(null)}
          onBack={() => setActive(null)}
        />
      )}
    </div>
  )
}