import ChatPanel from './ChatPanel'

interface ChatModalProps {
  bookingId: string
  otherName: string
  otherAvatar?: string | null
  onClose: () => void
}

/** Backwards-compatible wrapper — the customer side uses the purple accent. */
export default function ChatModal({ bookingId, otherName, otherAvatar, onClose }: ChatModalProps) {
  return (
    <ChatPanel
      bookingId={bookingId}
      otherName={otherName}
      otherAvatar={otherAvatar}
      role="customer"
      onClose={onClose}
    />
  )
}