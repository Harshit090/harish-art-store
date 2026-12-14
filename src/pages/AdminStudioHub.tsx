import { Link } from "react-router-dom"

export default function AdminStudioHub() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-12">
      <p className="text-xs uppercase tracking-[0.22em] text-copper">Studio</p>
      <h1 className="mt-3 font-serif text-4xl text-ink">Preview & edit</h1>
      <p className="mt-3 text-muted">
        Open the same pages visitors see. Hover an image area and choose Edit to replace section photos. Shop products are managed separately.
      </p>
      <ul className="mt-8 grid gap-3">
        <li>
          <Link to="/admin/studio/home" className="block rounded-card border border-ink/10 bg-band px-5 py-4 font-serif text-xl hover:border-emerald-500/40">
            Home page preview
          </Link>
        </li>
        <li>
          <Link to="/admin/studio/gallery" className="block rounded-card border border-ink/10 bg-band px-5 py-4 font-serif text-xl hover:border-emerald-500/40">
            Gallery preview
          </Link>
        </li>
        <li>
          <Link to="/admin/studio/products" className="block rounded-card border border-ink/10 bg-band px-5 py-4 font-serif text-xl hover:border-emerald-500/40">
            Product catalogue
          </Link>
        </li>
      </ul>
    </div>
  )
}