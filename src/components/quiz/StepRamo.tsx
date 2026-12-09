import OptionButton from './OptionButton'
import { RAMO_OPTIONS } from '@/lib/quiz'
import type { RamoKey } from '@/types/quiz'

interface Props {
  onSelect: (ramo: RamoKey) => void
}

export default function StepRamo({ onSelect }: Props) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-brand-dark">Qual é o seu ramo?</h2>
      <div className="space-y-2.5">
        {RAMO_OPTIONS.map((opt) => (
          <OptionButton key={opt.key} label={opt.label} onClick={() => onSelect(opt.key)} />
        ))}
      </div>
    </div>
  )
}
