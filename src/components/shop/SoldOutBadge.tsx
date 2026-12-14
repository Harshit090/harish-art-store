export function SoldOutBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block rounded-control bg-ink/90 px-2 py-0.5 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-bg ${className}`}
    >
      Sold out
    </span>
  )
}