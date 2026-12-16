export function PageHeader({ eyebrow, title, body }: { eyebrow: string; title: string; body?: string }) {
  return (
    <header className="mx-auto max-w-6xl px-5 pb-8 pt-14">
      <p className="text-xs uppercase tracking-[0.22em] text-copper">{eyebrow}</p>
      <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight text-ink sm:text-5xl md:text-6xl">{title}</h1>
      {body ? <p className="mt-4 max-w-2xl text-lg text-muted">{body}</p> : null}
    </header>
  )
}
