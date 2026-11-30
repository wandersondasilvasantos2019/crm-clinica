import type { TipoNegocio } from '@/types/database'

export const TUTORIAL_VIDEO_URLS: Record<TipoNegocio, string> = {
  agendamento:
    'https://ojdcadlezkzusrblhnau.supabase.co/storage/v1/object/public/Videos-Tutorial/tutorial-agendamento.mp4',
  pedidos: 'https://ojdcadlezkzusrblhnau.supabase.co/storage/v1/object/public/Videos-Tutorial/tutorial-pedidos.mp4',
}

export const SUPORTE_WHATSAPP_LINK = `https://wa.me/5567992234078?text=${encodeURIComponent(
  'Oi! Preciso de ajuda com o meu painel.'
)}`

export function checklistStorageKey(instanceId: string): string {
  return `crm.checklist.${instanceId}`
}
