import OptionButton from './OptionButton'
import { DOR_OPTIONS } from '@/lib/quiz'
import type { DorKey } from '@/types/quiz'

interface Props {
  onSelect: (dor: DorKey) => void
}

export default function StepDor({ onSelect }: Props) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-brand-dark">O que mais acontece no seu dia a dia?</h2>
      <div className="space-y-2.5">
        {DOR_OPTIONS.map((opt) => (
          <OptionButton key={opt.key} label={opt.label} onClick={() => onSelect(opt.key)} />
        ))}
      </div>
    </div>
  )
}
