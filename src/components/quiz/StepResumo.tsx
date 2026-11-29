import PrimaryButton from '@/components/public/PrimaryButton'

interface Props {
  nome: string
  empresa: string
  whatsappMasked: string
  email: string
  onConfirm: () => void
  onCorrigir: () => void
}

export default function StepResumo({ nome, empresa, whatsappMasked, email, onConfirm, onCorrigir }: Props) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-brand-dark">Confira seus dados</h2>

      <div className="space-y-2.5 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-700">
          <span className="text-gray-500">Nome: </span>
          {nome}
        </p>
        <p className="text-sm text-gray-700">
          <span className="text-gray-500">Empresa: </span>
          {empresa}
        </p>
        <p className="text-base font-semibold text-brand-dark">WhatsApp: {whatsappMasked}</p>
        <p className="break-all text-base font-semibold text-brand-dark">E-mail: {email}</p>
      </div>

      <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
        O acesso ao sistema vai para este e-mail e este WhatsApp. Confira com atenção.
      </p>

      <div className="flex gap-2 pt-1">
        <button type="button" className="btn-secondary flex-1" onClick={onCorrigir}>
          Corrigir
        </button>
        <PrimaryButton type="button" className="flex-1" onClick={onConfirm}>
          Está certo
        </PrimaryButton>
      </div>
    </div>
  )
}
