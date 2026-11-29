import type { GerarPixPayload, GerarPixResponse, PixStatus } from '@/types/quiz'

const GERAR_PIX_URL = 'https://n8n.wsantos.online/webhook/quiz-pix'
const STATUS_PIX_URL = 'https://n8n.wsantos.online/webhook/quiz-pix-status'

export async function gerarPix(payload: GerarPixPayload): Promise<GerarPixResponse> {
  try {
    const res = await fetch(GERAR_PIX_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok || !data || data.ok !== true) {
      return { ok: false }
    }
    return data as GerarPixResponse
  } catch {
    return { ok: false }
  }
}

export async function consultarStatusPix(paymentId: string): Promise<PixStatus | null> {
  try {
    const res = await fetch(`${STATUS_PIX_URL}?payment_id=${encodeURIComponent(paymentId)}`)
    if (!res.ok) return null
    const data = await res.json()
    return data?.status ?? null
  } catch {
    return null
  }
}
