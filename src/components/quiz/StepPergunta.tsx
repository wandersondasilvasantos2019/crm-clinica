import OptionButton from './OptionButton'
import type { Opcao } from '@/lib/quiz'

interface Props<K extends string> {
  titulo: string
  subtitulo?: string
  opcoes: Opcao<K>[]
  onSelect: (key: K) => void
}

/** Pergunta de múltipla escolha do quiz: um toque já avança. */
export default function StepPergunta<K extends string>({ titulo, subtitulo, opcoes, onSelect }: Props<K>) {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-brand-dark">{titulo}</h2>
        {subtitulo && <p className="text-sm text-brand-gray">{subtitulo}</p>}
      </div>
      <div className="space-y-2.5">
        {opcoes.map((opt) => (
          <OptionButton key={opt.key} label={opt.label} onClick={() => onSelect(opt.key)} />
        ))}
      </div>
    </div>
  )
}
