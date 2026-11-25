export default function CardSkeleton({ count = 3, height = 320 }) {
  return Array.from({ length: count }).map((_, i) => (
    <div key={i} className="skeleton" style={{ height }} />
  ))
}