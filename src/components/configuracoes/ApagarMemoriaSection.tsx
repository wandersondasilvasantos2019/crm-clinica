import { useState, type FormEvent } from 'react'
import { BrainCircuit, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useInstance } from '@/context/InstanceContext'
import { isValidPhoneInput, maskPhoneInput } from '@/lib/phone'

const APAGAR_MEMORIA_URL = 'https://n8n.wsantos.online/webhook/apagar-memoria'

/**
 * Apaga a memória da secretária (histórico que a IA usa para lembrar do
 * contato) para um número. O n8n valida o token do painel e só apaga dentro
 * do instance_id do usuário. As conversas exibidas no painel não são apagadas.
 */
export default function ApagarMemoriaSection() {
  const { instanceId } = useInstance()
  const [telefone, setTelefone] = useState('')
  const [confirmando, setConfirmando] = useState(false)
  const [loading, setLoading] = useState(false)
  const [resultado, setResultado] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (!instanceId) return null

  async function apagar() {
    setLoading(true)
    setError(null)
    setResultado(null)
    try {
      const { data } = await supabase.auth.getSession()
      const token = data.session?.access_token
      const res = await fetch(APAGAR_MEMORIA_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ instance_id: instanceId, telefone }),
      })
      const body = await res.json().catch(() => null)
      if (!res.ok || !body?.ok) {
        throw new Error(body?.erro || 'Não foi possível apagar a memória. Tente novamente.')
      }
      setResultado(body.mensagem)
      setTelefone('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível apagar a memória.')
    } finally {
      setLoading(false)
      setConfirmando(false)
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setResultado(null)
    if (!isValidPhoneInput(telefone)) {
      setError('Digite o DDD + número, ex.: (67) 99999-9999.')
      return
    }
    setConfirmando(true)
  }

  return (
    <section className="card">
      <h2 className="mb-1 text-base font-semibold text-gray-900">Apagar memória de um contato</h2>
      <p className="mb-4 text-sm text-gray-400">
        A secretária esquece a conversa com esse número e passa a tratá-lo como um contato novo.
        Útil para refazer testes com o mesmo WhatsApp. O histórico em Atendimentos continua salvo.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="sm:w-64">
          <label className="label" htmlFor="telefone_memoria">
            WhatsApp do contato
          </label>
          <input
            id="telefone_memoria"
            type="tel"
            inputMode="numeric"
            className="input"
            placeholder="(67) 99999-9999"
            value={telefone}
            onChange={(e) => {
              setTelefone(maskPhoneInput(e.target.value))
              setConfirmando(false)
            }}
            disabled={loading}
          />
        </div>

        {!confirmando ? (
          <button type="submit" className="btn-secondary" disabled={loading || !telefone}>
            <BrainCircuit className="h-4 w-4" />
            Apagar memória
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button type="button" className="btn-danger" onClick={apagar} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <BrainCircuit className="h-4 w-4" />}
              Confirmar
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setConfirmando(false)}
              disabled={loading}
            >
              Cancelar
            </button>
          </div>
        )}
      </form>

      {confirmando && !loading && (
        <p className="mt-3 text-sm text-brand-gray">
          Apagar a memória de {telefone}? Isso não pode ser desfeito.
        </p>
      )}
      {resultado && <p className="mt-3 text-sm text-brand-primary">{resultado}</p>}
      {error && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
      )}
    </section>
  )
}
