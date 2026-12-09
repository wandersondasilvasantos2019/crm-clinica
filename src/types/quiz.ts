/** O quiz só vende a vertical de agendamento. */
export type TipoNegocioQuiz = 'agendamento'

export type RamoKey =
  | 'clinica_consultorio'
  | 'salao_barbearia'
  | 'estetica_estudio'
  | 'outro'

export type DorKey = 'demora_resposta' | 'perde_fora_horario' | 'esquece_retorno' | 'preso_celular'

export interface QuizAnswers {
  ramo: RamoKey | null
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
