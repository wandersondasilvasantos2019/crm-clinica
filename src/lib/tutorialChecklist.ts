import { supabase } from '@/lib/supabase'
import type { ConfigCliente } from '@/types/database'

interface VerificarContexto {
  instanceId: string
  config: ConfigCliente | null
}

export interface ChecklistItemDef {
  id: string
  titulo: string
  descricao: string
  rota: string
  manual: boolean
  verificar?: (ctx: VerificarContexto) => Promise<boolean>
}

async function existeAlgumRegistro(tabela: 'servicos' | 'profissionais' | 'itens_cardapio', instanceId: string) {
  try {
    const { count, error } = await supabase
      .from(tabela)
      .select('id', { count: 'exact', head: true })
      .eq('instance_id', instanceId)
    if (error) return false
    return (count ?? 0) > 0
  } catch {
    return false
  }
}

export const CHECKLIST_AGENDAMENTO: ChecklistItemDef[] = [
  {
    id: 'whatsapp',
    titulo: 'Conectar o WhatsApp do seu negócio',
    descricao: 'Conecte o número do seu negócio para a secretária poder atender pelo WhatsApp.',
    rota: '/app/configuracoes',
    manual: true,
  },
  {
    id: 'servicos',
    titulo: 'Cadastrar seus serviços',
    descricao: 'Cadastre os serviços que seu negócio oferece, com duração e valor.',
    rota: '/app/configuracoes',
    manual: false,
    verificar: ({ instanceId }) => existeAlgumRegistro('servicos', instanceId),
  },
  {
    id: 'profissionais',
    titulo: 'Cadastrar seus profissionais',
    descricao: 'Cadastre quem vai atender os clientes do seu negócio.',
    rota: '/app/configuracoes',
    manual: false,
    verificar: ({ instanceId }) => existeAlgumRegistro('profissionais', instanceId),
  },
  {
    id: 'horario',
    titulo: 'Definir horário de funcionamento',
    descricao: 'Informe os horários em que seu negócio atende.',
    rota: '/app/configuracoes',
    manual: false,
    verificar: ({ config }) => Promise.resolve(!!config?.horario_funcionamento?.trim()),
  },
  {
    id: 'teste',
    titulo: 'Fazer um agendamento de teste',
    descricao: 'Mande uma mensagem para o WhatsApp do seu negócio, de outro celular, e peça um horário.',
    rota: '/app/agendamentos',
    manual: true,
  },
]

export const CHECKLIST_PEDIDOS: ChecklistItemDef[] = [
  {
    id: 'whatsapp',
    titulo: 'Conectar o WhatsApp do seu negócio',
    descricao: 'Conecte o número do seu negócio para a secretária poder atender pelo WhatsApp.',
    rota: '/app/configuracoes',
    manual: true,
  },
  {
    id: 'cardapio',
    titulo: 'Cadastrar seus produtos',
    descricao: 'Cadastre os itens que seu negócio vende, com preço e categoria.',
    rota: '/app/cardapio',
    manual: false,
    verificar: ({ instanceId }) => existeAlgumRegistro('itens_cardapio', instanceId),
  },
  {
    id: 'entrega_pagamento',
    titulo: 'Configurar entrega e pagamento',
    descricao: 'Defina como funciona a entrega e quais formas de pagamento você aceita.',
    rota: '/app/configuracoes',
    manual: false,
    verificar: ({ config }) => Promise.resolve(!!config?.formas_pagamento?.trim()),
  },
  {
    id: 'horario',
    titulo: 'Definir horário de funcionamento',
    descricao: 'Informe os horários em que seu negócio atende.',
    rota: '/app/configuracoes',
    manual: false,
    verificar: ({ config }) => Promise.resolve(!!config?.horario_funcionamento?.trim()),
  },
  {
    id: 'teste',
    titulo: 'Fazer um pedido de teste',
    descricao: 'Mande uma mensagem para o WhatsApp do seu negócio, de outro celular, e faça um pedido.',
    rota: '/app/pedidos',
    manual: true,
  },
]
