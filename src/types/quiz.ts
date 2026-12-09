/** O quiz só vende a vertical de agendamento. */
export type TipoNegocioQuiz = 'agendamento'

export type RamoKey = 'clinica_consultorio' | 'estetica_beleza' | 'salao_barbearia' | 'pilates_estudio' | 'outro'

export type VolumeKey = 'ate_20' | '21_50' | '51_100' | 'mais_100'

export type QuemAtendeKey = 'eu_mesmo' | 'recepcao' | 'ninguem_fixo'

export type DorKey = 'demora_resposta' | 'perde_fora_horario' | 'faltas' | 'preso_celular'

export interface QuizAnswers {
  ramo: RamoKey | null
  volume: VolumeKey | null
  quemAtende: QuemAtendeKey | null
  dor: DorKey | null
  nome: string
  empresa: string
  whatsappMasked: string
  email: string
}

export interface GerarPixPayload {
  nome: string
  empresa: string
  whatsapp: string
  email: string
  tipo_negocio: TipoNegocioQuiz
  ramo: RamoKey
  volume_semanal: VolumeKey
  quem_atende: QuemAtendeKey
  dor: DorKey
}

export interface GerarPixSuccess {
  ok: true
  payment_id: string
  valor: number
  qr_code_base64: string
  copia_e_cola: string
}

export interface GerarPixFailure {
  ok: false
  erro?: string
}

export type GerarPixResponse = GerarPixSuccess | GerarPixFailure

export type PixStatus = 'pending' | 'approved' | string
