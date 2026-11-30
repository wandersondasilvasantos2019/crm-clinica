import type { DorKey, RamoKey, TipoNegocioQuiz } from '@/types/quiz'

export const RAMO_OPTIONS: Record<TipoNegocioQuiz, { key: RamoKey; label: string }[]> = {
  agendamento: [
    { key: 'clinica_consultorio', label: 'Clínica ou consultório' },
    { key: 'salao_barbearia', label: 'Salão ou barbearia' },
    { key: 'estetica_estudio', label: 'Estética ou estúdio' },
    { key: 'outro', label: 'Outro' },
  ],
  pedidos: [
    { key: 'restaurante_lanchonete', label: 'Restaurante ou lanchonete' },
    { key: 'pizzaria_delivery', label: 'Pizzaria ou delivery' },
    { key: 'loja', label: 'Loja' },
    { key: 'outro', label: 'Outro' },
  ],
}

export const DOR_OPTIONS: { key: DorKey; label: string }[] = [
  { key: 'demora_resposta', label: 'Cliente manda mensagem e eu demoro para responder' },
  { key: 'perde_fora_horario', label: 'Perco cliente fora do horário' },
  { key: 'esquece_retorno', label: 'Esqueço de dar retorno' },
  { key: 'preso_celular', label: 'Fico o dia todo preso no celular' },
]

export const OFERTA_TITULOS: Record<DorKey, string> = {
  demora_resposta: 'Pare de perder clientes por demora na resposta',
  perde_fora_horario: 'Continue presente mesmo fora do horário de atendimento',
  esquece_retorno: 'Não esqueça mais de dar retorno para um cliente',
  preso_celular: 'Tenha mais tempo livre sem deixar o atendimento de lado',
}

export const WHATSAPP_ATENDENTE_LINK = `https://wa.me/5567992234078?text=${encodeURIComponent(
  'Oi! Vi a oferta de R$ 39,90 e quero tirar uma dúvida.'
)}`

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}
