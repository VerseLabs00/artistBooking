// import ChatPanel, { type ChatRole } from './ChatPanel'
//
// interface ChatModalProps {
//   bookingId: string
//   otherName: string
//   otherAvatar?: string | null
//   role?: ChatRole
//   onClose: () => void
// }
//
// /**
//  * Wrapper around ChatPanel for opening a single conversation.
//  *
//  * `role` selects which token/identity is used for the API calls. It defaults to
//  * "customer", but the artist side MUST pass role="artist"; otherwise the panel
//  * would authenticate with the customer token, messages would be stored under the
//  * wrong sender_id and every bubble would collapse onto one side.
//  */
// export default function ChatModal({ bookingId, otherName, otherAvatar, role = 'customer', onClose }: ChatModalProps) {
//   return (
//     <ChatPanel
//       bookingId={bookingId}
//       otherName={otherName}
//       otherAvatar={otherAvatar}
//       role={role}
//       onClose={onClose}
//     />
//   )
// }

import ChatPanel, { type ChatRole } from './ChatPanel'

interface ChatModalProps {
  bookingId: string
  otherName: string
  otherAvatar?: string | null
  role?: ChatRole
  onClose: () => void
}

export default function ChatModal({ bookingId, otherName, otherAvatar, role = 'customer', onClose }: ChatModalProps) {
  return (
      <ChatPanel
          bookingId={bookingId}
          otherName={otherName}
          otherAvatar={otherAvatar}
          role={role}
          onClose={onClose}
      />
  )
}