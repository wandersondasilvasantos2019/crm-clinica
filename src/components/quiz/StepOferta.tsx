import PrimaryButton from '@/components/public/PrimaryButton'
import { OFERTA_TITULOS, WHATSAPP_ATENDENTE_LINK } from '@/lib/quiz'
import type { DorKey } from '@/types/quiz'

interface Props {
  dor: DorKey
  gerando: boolean
  onGerarPix: () => void
}

export default function StepOferta({ dor, gerando, onGerarPix }: Props) {
  return (
    <div className="space-y-5 text-center">
      <h2 className="text-xl font-bold text-brand-dark">{OFERTA_TITULOS[dor]}</h2>

      <div className="space-y-3 rounded-2xl border border-gray-100 bg-white p-5 text-left shadow-sm">
        <p className="text-base font-semibold text-brand-dark">Agente de IA + CRM para WhatsApp</p>
        <p className="text-3xl font-bold text-brand-primary">R$ 39,90</p>
        <ul className="space-y-1.5 text-sm text-gray-600">
          <li>Pagamento único via Pix</li>
          <li>Liberação imediata</li>
          <li>Garantia de 7 dias</li>
        </ul>
      </div>

      <div className="space-y-2.5">
        <PrimaryButton className="w-full" onClick={onGerarPix} loading={gerando} disabled={gerando}>
          Gerar Pix agora
        </PrimaryButton>
        <a
          href={WHATSAPP_ATENDENTE_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary w-full"
        >
          Falar com a atendente
        </a>
      </div>
    </div>
  )
}
