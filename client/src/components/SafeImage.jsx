import { useEffect, useState } from 'react'
import { PawPrint } from 'lucide-react'

export default function SafeImage({ src, alt, className = '', fallback }) {
  const [failed, setFailed] = useState(!src)

  useEffect(() => setFailed(!src), [src])

  if (failed) {
    return (
      <div className={`img-fallback ${className}`} role="img" aria-label={alt}>
        {fallback ?? <PawPrint size={40} strokeWidth={1.5} />}
      </div>
    )
  }
  return <img src={src} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} />
}