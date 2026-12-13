import { useState } from 'react'
import { Check, Copy, ExternalLink, MessageCircle } from 'lucide-react'
import { useInstance } from '@/context/InstanceContext'

// Mostra ao dono do negócio o link público da página /agendar/:slug, para ele
// divulgar (bio do Instagram, WhatsApp, Google). A página busca o negócio pelo
// slug, por isso o link usa config_cliente.slug, não o instance_id.
export default function LinkAgendamentoSection() {
  const { instanceId, instances } = useInstance()
  const [copiado, setCopiado] = useState(false)

  const atual = instances.find((i) => i.instance_id === instanceId)
  const slug = atual?.slug?.trim()
  if (!instanceId || !slug) return null

  const link = `${window.location.origin}/agendar/${slug}`
  const textoWhatsapp = `Agende seu horário por aqui: ${link}`

  async function copiar() {
    try {
      await navigator.clipboard.writeText(link)
    } catch {
      // Sem acesso à área de transferência (ex.: http sem TLS): o link continua
      // visível no campo para cópia manual.
      return
    }
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  return (
    <section className="card">
      <h2 className="mb-1 text-base font-semibold text-gray-900">Seu link de agendamento</h2>
      <p className="mb-4 text-sm text-gray-400">
        Coloque na bio do Instagram ou mande para seus clientes. Eles escolhem o serviço, o dia e
        o horário sozinhos, e o agendamento aparece na sua agenda.
      </p>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          className="input flex-1 font-mono text-sm"
          value={link}
          readOnly
          onFocus={(e) => e.currentTarget.select()}
          aria-label="Link de agendamento"
        />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={copiar}>
            {copiado ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copiado ? 'Copiado!' : 'Copiar'}
          </button>
          <a className="btn-secondary" href={link} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-4 w-4" />
            Abrir
          </a>
          <a
            className="btn-secondary"
            href={`https://wa.me/?text=${encodeURIComponent(textoWhatsapp)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="h-4 w-4" />
            Enviar no WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}
