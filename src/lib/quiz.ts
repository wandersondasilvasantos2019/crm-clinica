import type { DorKey, QuemAtendeKey, RamoKey, VolumeKey } from '@/types/quiz'

export interface Opcao<K extends string> {
  key: K
  label: string
}

export const RAMO_OPTIONS: Opcao<RamoKey>[] = [
  { key: 'clinica_consultorio', label: 'Clínica ou consultório' },
  { key: 'estetica_beleza', label: 'Estética ou beleza' },
  { key: 'salao_barbearia', label: 'Salão ou barbearia' },
  { key: 'pilates_estudio', label: 'Pilates, estúdio ou personal' },
  { key: 'outro', label: 'Outro serviço com horário marcado' },
]

export const VOLUME_OPTIONS: Opcao<VolumeKey>[] = [
  { key: 'ate_20', label: 'Até 20' },
  { key: '21_50', label: 'De 21 a 50' },
  { key: '51_100', label: 'De 51 a 100' },
  { key: 'mais_100', label: 'Mais de 100' },
]

export const QUEM_ATENDE_OPTIONS: Opcao<QuemAtendeKey>[] = [
  { key: 'eu_mesmo', label: 'Eu mesmo, entre um atendimento e outro' },
  { key: 'recepcao', label: 'Uma recepcionista ou secretária' },
  { key: 'ninguem_fixo', label: 'Ninguém fixo, responde quem estiver livre' },
]

export const DOR_OPTIONS: Opcao<DorKey>[] = [
  { key: 'demora_resposta', label: 'O cliente chama e demora para ter resposta' },
  { key: 'perde_fora_horario', label: 'Perco agendamento de quem chama à noite ou no fim de semana' },
  { key: 'faltas', label: 'Clientes faltam ou esquecem o horário' },
  { key: 'preso_celular', label: 'Passo o dia no celular marcando e remarcando horário' },
]

export const OFERTA_TITULOS: Record<DorKey, string> = {
  demora_resposta: 'Responda todo cliente na hora, mesmo no meio de um atendimento',
  perde_fora_horario: 'Sua agenda continua enchendo à noite e no fim de semana',
  faltas: 'Menos faltas com lembrete automático pelo WhatsApp',
  preso_celular: 'Pare de marcar horário na mão pelo celular',
}

/** Frase de diagnóstico mostrada na oferta, a partir do volume, de quem atende e da dor. */
export function diagnostico(volume: VolumeKey, quemAtende: QuemAtendeKey, dor: DorKey): string {
  const volumeTxt: Record<VolumeKey, string> = {
    ate_20: 'até 20 atendimentos por semana',
    '21_50': '21 a 50 atendimentos por semana',
    '51_100': '51 a 100 atendimentos por semana',
    mais_100: 'mais de 100 atendimentos por semana',
  }
  const quemTxt: Record<QuemAtendeKey, string> = {
    eu_mesmo: 'você mesmo respondendo o WhatsApp',
    recepcao: 'a recepção dividindo o tempo entre balcão, telefone e WhatsApp',
    ninguem_fixo: 'ninguém fixo no WhatsApp',
  }
  const dorTxt: Record<DorKey, string> = {
    demora_resposta: 'cada mensagem que espera resposta é um cliente que pode marcar com outro.',
    perde_fora_horario: 'quem chama à noite ou no fim de semana costuma marcar com quem responde primeiro.',
    faltas: 'cada falta sem aviso é um horário que poderia ter sido preenchido.',
    preso_celular: 'marcar e remarcar pelo celular toma horas que poderiam ir para os atendimentos.',
  }
  return `Com ${volumeTxt[volume]} e ${quemTxt[quemAtende]}, ${dorTxt[dor]} A secretária virtual responde na hora, agenda sozinha e manda lembrete antes do horário.`
}

export const WHATSAPP_ATENDENTE_LINK = `https://wa.me/5567992234078?text=${encodeURIComponent(
  'Oi! Vi a oferta de R$ 39,90 e quero tirar uma dúvida.'
)}`

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}
