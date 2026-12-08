import { useEffect, useRef, useState } from 'react'
import { X, Send, Loader2, MessageCircle, ArrowLeft } from 'lucide-react'
import {
  getMessages,
  sendMessage,
  markConversationRead,
  notifyUnreadChanged,
  getCurrentUserId,
  isMine,
  type ChatMessage,
} from '../../../services/chatService'

export type ChatRole = 'customer' | 'artist'

interface ChatPanelProps {
  bookingId: string
  otherName: string
  otherAvatar?: string | null
  role?: ChatRole
  onClose: () => void
  onBack?: () => void
}

/**
 * WhatsApp-style conversation view.
 *
 * Both sides of a conversation use the same layout (mine on the right, theirs on
 * the left). Each side has its own colour: my messages use my role's colour and
 * the other person's replies use the other role's colour, so a customer and an
 * artist can tell at a glance who sent what.
 */
export default function ChatPanel({
                                    bookingId,
                                    otherName,
                                    otherAvatar,
                                    role = 'customer',
                                    onClose,
                                    onBack,
                                  }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const currentUserId = getCurrentUserId(role)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  // Auto-scroll only when the user is already at the bottom, or right after
  // sending. The conversation is polled every few seconds; without this the
  // scroll-to-bottom effect would yank the user down while they read history.
  const atBottomRef = useRef(true)
  const forceScrollRef = useRef(true)
  // Number of messages seen on the last load, used to detect new arrivals so
  // they can be marked read and the navbar badge refreshed.
  const lastCountRef = useRef(0)

  const load = () => {
    getMessages(bookingId, role)
        .then(msgs => {
          const grew = msgs.length > lastCountRef.current
          lastCountRef.current = msgs.length
          setMessages(msgs)
          if (grew) {
            // New messages appeared while this chat is open — mark them read and
            // refresh the navbar badge so it stops counting messages being read.
            markConversationRead(bookingId, role).then(notifyUnreadChanged).catch(() => {})
          }
        })
        .catch(() => setError('Could not load this conversation.'))
        .finally(() => setLoading(false))
  }

  useEffect(() => {
    lastCountRef.current = 0
    load()
    const interval = setInterval(load, 4000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingId])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    if (forceScrollRef.current || atBottomRef.current) {
      el.scrollTop = el.scrollHeight
    }
    forceScrollRef.current = false
  }, [messages])

  const handleScroll = () => {
    const el = scrollRef.current
    if (!el) return
    // "At bottom" when within ~80px of the end of the list.
    atBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    const body = input.trim()
    if (!body || sending) return
    setSending(true)
    setError('')
    try {
      const message = await sendMessage(bookingId, body, role)
      forceScrollRef.current = true
      setMessages(prev => [...prev, message])
      setInput('')
      markConversationRead(bookingId, role).then(notifyUnreadChanged).catch(() => {})
      inputRef.current?.focus()
    } catch {
      setError('Failed to send. Please try again.')
    } finally {
      setSending(false)
    }
  }

  // Role-specific accent colours.
  const accent = role === 'artist' ? '#E8194B' : '#7C3AED'
  const accentSoft = role === 'artist' ? 'rgba(232,25,75,0.10)' : 'rgba(124,58,237,0.10)'

  // The other person's colour (used for their replies on the left).
  const otherAccent = role === 'artist' ? '#7C3AED' : '#E8194B'

  return (
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm">
        <div className="bg-white w-full sm:max-w-lg rounded-none sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col h-full sm:h-[620px] sm:max-h-[85vh]">
          {/* Header */}
          <div
              className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-gray-100"
              style={{ backgroundColor: accentSoft }}
          >
            {onBack && (
                <button
                    onClick={onBack}
                    className="p-1 -ml-1 rounded-full hover:bg-black/5 transition-colors sm:hidden"
                    aria-label="Back to conversations"
                >
                  <ArrowLeft size={20} className="text-gray-500" />
                </button>
            )}
            {otherAvatar ? (
                <img src={otherAvatar} className="w-10 h-10 rounded-full object-cover" alt="" />
            ) : (
                <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white"
                    style={{ backgroundColor: otherAccent }}
                >
                  <MessageCircle size={18} />
                </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate">{otherName}</p>
              <p className="text-[11px] text-gray-500">Booking conversation</p>
            </div>
            <button
                onClick={onClose}
                className="p-1.5 hover:bg-black/5 rounded-full transition-colors"
                aria-label="Close chat"
            >
              <X size={20} className="text-gray-400" />
            </button>
          </div>

          {/* Messages — WhatsApp style wallpaper */}
          <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto px-3 sm:px-4 py-4 space-y-2"
              style={{
                backgroundColor: '#ECE5DD',
                backgroundImage:
                    "radial-gradient(circle at 20% 30%, rgba(0,0,0,0.025) 0 1px, transparent 1px), radial-gradient(circle at 70% 60%, rgba(0,0,0,0.02) 0 1px, transparent 1px)",
                backgroundSize: '28px 28px, 34px 34px',
              }}
          >
            {loading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="animate-spin text-gray-400" size={28} />
                </div>
            ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <MessageCircle size={36} className="text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">No messages yet. Say hello!</p>
                </div>
            ) : (
                messages.map(m => {
                  // Right side = my message, left side = the other person's reply.
                  const mine = isMine(m, currentUserId)
                  return (
                      <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        <div
                            className={`max-w-[78%] px-3.5 py-2 rounded-xl text-sm leading-relaxed shadow-sm text-white ${
                                mine ? 'rounded-br-sm' : 'rounded-bl-sm'
                            }`}
                            style={{ backgroundColor: mine ? accent : otherAccent }}
                        >
                          <p className="whitespace-pre-wrap break-words">{m.body}</p>
                          <p className="text-[10px] mt-0.5 text-right text-white/75">
                            {m.time || (m.created_at ? new Date(m.created_at).toLocaleString() : '')}
                          </p>
                        </div>
                      </div>
                  )
                })
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="border-t border-gray-200 bg-[#F0F2F5] p-2.5 sm:p-3">
            {error && <p className="text-xs text-red-500 mb-2 px-1">{error}</p>}
            <div className="flex items-center gap-2">
              <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="Type a message…"
                  className="flex-1 border border-gray-200 rounded-full px-4 py-2.5 text-sm outline-none focus:border-gray-400 transition-colors bg-white"
              />
              <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="w-10 h-10 rounded-full text-white flex items-center justify-center disabled:opacity-50 transition-opacity shrink-0"
                  style={{ backgroundColor: accent }}
                  aria-label="Send message"
              >
                {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
              </button>
            </div>
          </form>
        </div>
      </div>
  )
}