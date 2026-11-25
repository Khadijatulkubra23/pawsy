import { Bone, BedDouble, Footprints, PawPrint, Scissors, Sofa, Stethoscope } from 'lucide-react'

const icons = {
  grooming: Scissors,
  sitting: Sofa,
  walking: Footprints,
  boarding: BedDouble,
  veterinary: Stethoscope,
  daycare: Bone,
}

export default function CategoryIcon({ category, size = 18 }) {
  const Icon = icons[category] || PawPrint
  return <Icon size={size} strokeWidth={2} aria-hidden="true" />
}