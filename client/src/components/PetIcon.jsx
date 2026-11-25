import { Bird, Cat, Dog, PawPrint, Rabbit } from 'lucide-react'

const icons = { dog: Dog, cat: Cat, bird: Bird, rabbit: Rabbit }

export default function PetIcon({ type, size = 28 }) {
  const Icon = icons[type] || PawPrint
  return <Icon size={size} />
}