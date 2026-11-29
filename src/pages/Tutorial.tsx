import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useInstance } from '@/context/InstanceContext'
import { CHECKLIST_AGENDAMENTO, CHECKLIST_PEDIDOS } from '@/lib/tutorialChecklist'
import { SUPORTE_WHATSAPP_LINK, TUTORIAL_VIDEO_URLS, checklistStorageKey } from '@/lib/onboarding'
import ChecklistPrimeirosPassos from '@/components/tutorial/ChecklistPrimeirosPassos'
import type { TipoNegocio } from '@/types/database'

const PASSO_A_PASSO: Record<TipoNegocio, string[]> = {
  agendamento: [
    'Configure seus serviços e profissionais em Configurações.',
    'Conecte o WhatsApp do seu negócio em Configurações.',
    'A secretária passa a conversar com seus clientes e agendar horários automaticamente.',
    'Os contatos aparecem em Contatos e os horários marcados em Agendamentos.',
    'Acompanhe as conversas em tempo real em Atendimentos.',
  ],
  pedidos: [
    'Monte seu cardápio em Cardápio.',
    'Configure entrega, pagamento e horário de funcionamento em Configurações.',
    'Conecte o WhatsApp do seu negócio em Configurações.',
    'A secretária conversa com seus clientes e fecha os pedidos automaticamente.',
    'Acompanhe os pedidos em Pedidos e as conversas em Atendimentos.',
  ],
}

export default function Tutorial() {
  const { instances, instanceId } = useInstance()
  const config = instances.find((i) => i.instance_id === instanceId) ?? null
  const tipoNegocio = config?.tipo_negocio

  const [manualChecked, setManualChecked] = useState<Record<string, boolean>>({})
  const [autoChecked, setAutoChecked] = useState<Record<string, boolean>>({})
  const [carregandoAutomaticos, setCarregandoAutomaticos] = useState(true)

  useEffect(() => {
    if (!instanceId) return
    try {
      const raw = localStorage.getItem(checklistStorageKey(instanceId))
      setManualChecked(raw ? JSON.parse(raw) : {})
    } catch {
      setManualChecked({})
    }
  }, [instanceId])

  useEffect(() => {
    if (!instanceId || !tipoNegocio) return
    const currentInstanceId = instanceId
    let cancelled = false
    setCarregandoAutomaticos(true)

    async function run() {
      const itens = tipoNegocio === 'pedidos' ? CHECKLIST_PEDIDOS : CHECKLIST_AGENDAMENTO
      const resultados: Record<string, boolean> = {}
      await Promise.all(
        itens
          .filter((item) => item.verificar)
          .map(async (item) => {
            resultados[item.id] = await item.verificar!({ instanceId: currentInstanceId, config })
          })
      )
      if (!cancelled) {
        setAutoChecked(resultados)
        setCarregandoAutomaticos(false)
      }
    }

    run()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instanceId, tipoNegocio])

  function handleToggleManual(id: string) {
    if (!instanceId) return
    setManualChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      try {
        localStorage.setItem(checklistStorageKey(instanceId), JSON.stringify(next))
      } catch {
        // localStorage indisponível — a página continua funcionando só em memória
      }
      return next
    })
  }

  if (!instanceId || !tipoNegocio) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-brand-primary" />
      </div>
    )
  }

  const checklist = tipoNegocio === 'pedidos' ? CHECKLIST_PEDIDOS : CHECKLIST_AGENDAMENTO
  const concluidosPorId: Record<string, boolean> = {}
  checklist.forEach((item) => {
    concluidosPorId[item.id] = item.manual ? !!manualChecked[item.id] : !!autoChecked[item.id]
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Como começar</h1>
        <p className="text-sm text-brand-gray">
          Veja o vídeo e siga os primeiros passos para deixar sua secretária pronta para atender.
        </p>
      </div>

      <section className="card">
        <video
          controls
          playsInline
          preload="metadata"
          className="aspect-video w-full max-w-3xl rounded-xl bg-black"
          src={TUTORIAL_VIDEO_URLS[tipoNegocio]}
        />
      </section>

      <ChecklistPrimeirosPassos
        itens={checklist}
        concluidosPorId={concluidosPorId}
        carregandoAutomaticos={carregandoAutomaticos}
        onToggleManual={handleToggleManual}
      />

      <section className="card">
        <h2 className="mb-4 text-base font-semibold text-gray-900">Passo a passo</h2>
        <ol className="space-y-2.5 text-sm text-gray-600">
          {PASSO_A_PASSO[tipoNegocio].map((texto, i) => (
            <li key={texto} className="flex gap-2">
              <span className="font-semibold text-brand-primary">{i + 1}.</span>
              {texto}
            </li>
          ))}
        </ol>
      </section>

      <section className="card text-center">
        <h2 className="text-base font-semibold text-gray-900">Precisa de ajuda?</h2>
        <p className="mt-1 text-sm text-brand-gray">Fale com a nossa equipe de suporte pelo WhatsApp.</p>
        <a
          href={SUPORTE_WHATSAPP_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary mt-4 inline-flex"
        >
          Falar com o suporte
        </a>
      </section>
    </div>
  )
}
