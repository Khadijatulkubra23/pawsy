import { useEffect, useState } from 'react'
import { photos } from '../utils/assets'
import './Pages.css'
import { Camera } from 'lucide-react'
import EmptyState from '../components/EmptyState'
const CATS = [
  { key: 'all', label: 'All' },
  { key: 'dog', label: 'Dogs' },
  { key: 'cat', label: 'Cats' },
  { key: 'grooming', label: 'Grooming' },
  { key: 'daycare', label: 'Daycare' },
  { key: 'happy', label: 'Happy Customers' },
]

const gallery = photos
  .filter((p) => CATS.some((c) => c.key !== 'all' && c.key === p.category))
  .sort((a, b) => a.num - b.num || a.name.localeCompare(b.name))

function Lightbox({ items, index, onClose, onIndex }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onIndex((index + 1) % items.length)
      if (e.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [index, items.length, onClose, onIndex])

  return (
    <div className="lightbox" onClick={onClose} role="dialog" aria-modal="true" aria-label="Photo viewer">
      <button className="lb-btn lb-close" onClick={onClose} aria-label="Close">✕</button>
      {items.length > 1 && (
        <>
          <button className="lb-btn lb-prev" onClick={(e) => { e.stopPropagation(); onIndex((index - 1 + items.length) % items.length) }} aria-label="Previous photo">←</button>
          <button className="lb-btn lb-next" onClick={(e) => { e.stopPropagation(); onIndex((index + 1) % items.length) }} aria-label="Next photo">→</button>
        </>
      )}
      <img src={items[index].url} alt="Pawsy gallery" onClick={(e) => e.stopPropagation()} />
      <span className="lightbox-count">{index + 1} / {items.length}</span>
    </div>
  )
}

export default function Gallery() {
  const [cat, setCat] = useState('all')
  const [open, setOpen] = useState(null)

  const visible = cat === 'all' ? gallery : gallery.filter((p) => p.category === cat)
  const available = CATS.filter((c) => c.key === 'all' || gallery.some((p) => p.category === c.key))

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="hand">say cheese 📸</span>
          <h1>Happy Tails Gallery</h1>
          <p>Little moments from the pets and people who make Pawsy special.</p>
        </div>
      </section>

      <section className="container section" style={{ paddingTop: '1rem' }}>
        {gallery.length === 0 ? (
          <EmptyState icon={Camera} title="Photos coming soon" text="Add pictures to the photos folder and they'll appear here." />
        ) : (
          <>
            <div className="pills gallery-pills">
              {available.map((c) => (
                <button key={c.key} className={`pill ${cat === c.key ? 'active' : ''}`} onClick={() => setCat(c.key)}>
                  {c.label}
                </button>
              ))}
            </div>

            <div className="masonry">
              {visible.map((p, i) => (
                <button key={p.name} className="masonry-item" onClick={() => setOpen(i)} aria-label="View larger photo">
                  <img src={p.url} alt="Pet gallery photo" loading="lazy" />
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      {open !== null && <Lightbox items={visible} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />}
    </>
  )
}