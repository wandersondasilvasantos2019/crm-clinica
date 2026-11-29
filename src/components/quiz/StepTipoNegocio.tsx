import OptionButton from './OptionButton'
import type { TipoNegocioQuiz } from '@/types/quiz'

interface Props {
  onSelect: (tipo: TipoNegocioQuiz) => void
}

export default function StepTipoNegocio({ onSelect }: Props) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-brand-dark">Seu negócio trabalha mais com…</h2>
      <div className="space-y-2.5">
        <OptionButton
          label="Agendamento de horários (clínica, salão, consultório, estúdio)"
          onClick={() => onSelect('agendamento')}
        />
        <OptionButton
          label="Pedidos e delivery (restaurante, lanchonete, loja)"
          onClick={() => onSelect('pedidos')}
        />
      </div>
    </div>
  )
}
