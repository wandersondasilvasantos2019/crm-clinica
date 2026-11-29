import { Check, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import type { ChecklistItemDef } from '@/lib/tutorialChecklist'

interface ChecklistItemProps {
  item: ChecklistItemDef
  concluido: boolean
  carregando: boolean
  onToggleManual: () => void
}

export default function ChecklistItem({ item, concluido, carregando, onToggleManual }: ChecklistItemProps) {
  const indicadorClasses = clsx(
    'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition',
    concluido ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-gray-300 text-transparent'
  )

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-white p-4 sm:flex-row sm:items-start">
      {item.manual ? (
        <button
          type="button"
          onClick={onToggleManual}
          aria-pressed={concluido}
          aria-label={concluido ? 'Marcar como pendente' : 'Marcar como concluído'}
          className={clsx(indicadorClasses, 'hover:border-brand-primary')}
        >
          <Check className="h-4 w-4" />
        </button>
      ) : (
        <div aria-hidden="true" className={indicadorClasses}>
          {carregando ? <Loader2 className="h-3.5 w-3.5 animate-spin text-gray-400" /> : <Check className="h-4 w-4" />}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-gray-900">{item.titulo}</p>
        <p className="mt-0.5 text-sm text-gray-500">{item.descricao}</p>
      </div>

      <Link to={item.rota} className="btn-secondary shrink-0 self-start text-xs">
        Ir
      </Link>
    </div>
  )
}
