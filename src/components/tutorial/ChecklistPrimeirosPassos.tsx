import ChecklistItem from './ChecklistItem'
import type { ChecklistItemDef } from '@/lib/tutorialChecklist'

interface ChecklistPrimeirosPassosProps {
  itens: ChecklistItemDef[]
  concluidosPorId: Record<string, boolean>
  carregandoAutomaticos: boolean
  onToggleManual: (id: string) => void
}

export default function ChecklistPrimeirosPassos({
  itens,
  concluidosPorId,
  carregandoAutomaticos,
  onToggleManual,
}: ChecklistPrimeirosPassosProps) {
  const concluidos = itens.filter((item) => concluidosPorId[item.id]).length
  const total = itens.length
  const progresso = total > 0 ? Math.round((concluidos / total) * 100) : 0

  return (
    <section className="card">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-gray-900">Primeiros passos</h2>
        <span className="shrink-0 text-sm font-medium text-brand-gray">
          {concluidos} de {total} concluídos
        </span>
      </div>

      <div className="mb-5 h-2 w-full overflow-hidden rounded-full bg-gray-100">
        <div className="h-full rounded-full bg-brand-primary transition-all" style={{ width: `${progresso}%` }} />
      </div>

      <div className="space-y-3">
        {itens.map((item) => (
          <ChecklistItem
            key={item.id}
            item={item}
            concluido={!!concluidosPorId[item.id]}
            carregando={!item.manual && carregandoAutomaticos}
            onToggleManual={() => onToggleManual(item.id)}
          />
        ))}
      </div>
    </section>
  )
}
