import { useLocation } from "react-router-dom"
import { whatsappHref } from "../../lib/whatsapp.ts"

export function WhatsAppButton() {
  const { pathname } = useLocation()
  if (pathname === "/contact") return null
  return (
    <a
      href={whatsappHref("Hello Harish Collection,")}
      className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-30 grid h-14 w-14 place-items-center rounded-full bg-emerald-700 text-bg shadow-lg hover:bg-emerald-500"
      aria-label="Chat on WhatsApp"
    >
      <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="currentColor">
        <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3zm0 2a7 7 0 0 1 0 14 7 7 0 0 1-3.5-.9l-.3-.2-2.8.7.7-2.7-.2-.3A7 7 0 0 1 12 5z" />
      </svg>
    </a>
  )
}
