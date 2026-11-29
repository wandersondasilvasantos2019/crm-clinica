import { useState } from 'react'
import { AlertTriangle, Check, CheckCircle2, Copy, Loader2 } from 'lucide-react'
import { WHATSAPP_ATENDENTE_LINK } from '@/lib/quiz'

interface Props {
  loading: boolean
  erro: boolean
  qrCodeBase64: string | null
  copiaECola: string | null
  aprovado: boolean
}

export default function StepPix({ loading, erro, qrCodeBase64, copiaECola, aprovado }: Props) {
  const [copiado, setCopiado] = useState(false)

  async function handleCopiar() {
    if (!copiaECola) return
    try {
      await navigator.clipboard.writeText(copiaECola)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      // clipboard indisponível — a pessoa ainda pode selecionar e copiar manualmente
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand-primary" />
        <p className="text-sm text-gray-500">Gerando seu Pix…</p>
      </div>
    )
  }

  if (erro) {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
          <AlertTriangle className="h-7 w-7 text-red-500" />
        </div>
        <h2 className="text-base font-semibold text-gray-900">Não conseguimos gerar o Pix agora</h2>
        <p className="text-sm text-gray-500">Tente novamente em alguns instantes ou fale com a atendente.</p>
        <a
          href={WHATSAPP_ATENDENTE_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary mt-2"
        >
          Falar com a atendente
        </a>
      </div>
    )
  }

  if (aprovado) {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
          <CheckCircle2 className="h-7 w-7 text-emerald-600" />
        </div>
        <h2 className="text-base font-semibold text-gray-900">Pagamento confirmado!</h2>
        <p className="text-sm text-gray-600">Enviamos o seu acesso por WhatsApp e e-mail.</p>
        <p className="text-xs text-gray-500">
          Se não chegar em alguns minutos,{' '}
          <a
            href={WHATSAPP_ATENDENTE_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand-primary underline"
          >
            fale com a atendente
          </a>
          .
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4 text-center">
      <h2 className="text-lg font-semibold text-brand-dark">Pague com Pix</h2>

      {qrCodeBase64 && (
        <img
          src={`data:image/png;base64,${qrCodeBase64}`}
          alt="QR Code do Pix"
          className="mx-auto h-56 w-56 rounded-xl border border-gray-100 bg-white p-2 shadow-sm"
        />
      )}

      <div className="space-y-1.5 text-left">
        <label className="label">Código copia e cola</label>
        <div className="flex gap-2">
          <input className="input" value={copiaECola ?? ''} readOnly />
          <button type="button" onClick={handleCopiar} className="btn-secondary shrink-0">
            {copiado ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copiado ? 'Copiado' : 'Copiar'}
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-500">Abra o app do seu banco, escolha Pix e escaneie ou cole o código.</p>

      <div className="flex items-center justify-center gap-2 pt-2 text-xs text-gray-400">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Aguardando confirmação do pagamento…
      </div>
    </div>
  )
}
