import { useState, type FormEvent } from 'react'
import PrimaryButton from '@/components/public/PrimaryButton'
import { isValidPhoneInput, maskPhoneInput } from '@/lib/phone'
import { isValidEmail } from '@/lib/quiz'

interface ContatoData {
  nome: string
  empresa: string
  whatsappMasked: string
  email: string
}

interface Props extends ContatoData {
  onSubmit: (data: ContatoData) => void
}

export default function StepContato({
  nome: initialNome,
  empresa: initialEmpresa,
  whatsappMasked: initialWhatsapp,
  email: initialEmail,
  onSubmit,
}: Props) {
  const [nome, setNome] = useState(initialNome)
  const [empresa, setEmpresa] = useState(initialEmpresa)
  const [whatsapp, setWhatsapp] = useState(initialWhatsapp)
  const [email, setEmail] = useState(initialEmail)
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    if (!nome.trim()) {
      setError('Informe seu nome.')
      return
    }
    if (!empresa.trim()) {
      setError('Informe o nome da sua empresa.')
      return
    }
    if (!isValidPhoneInput(whatsapp)) {
      setError('Informe um WhatsApp válido com DDD.')
      return
    }
    if (!isValidEmail(email)) {
      setError('Informe um e-mail válido.')
      return
    }

    setError(null)
    onSubmit({ nome: nome.trim(), empresa: empresa.trim(), whatsappMasked: whatsapp, email: email.trim() })
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-brand-dark">Para onde enviamos o seu acesso?</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label" htmlFor="quiz-nome">
            Nome
          </label>
          <input
            id="quiz-nome"
            className="input"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Seu nome"
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="quiz-empresa">
            Nome da empresa
          </label>
          <input
            id="quiz-empresa"
            className="input"
            value={empresa}
            onChange={(e) => setEmpresa(e.target.value)}
            placeholder="Nome do seu negócio"
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="quiz-whatsapp">
            WhatsApp (com DDD)
          </label>
          <input
            id="quiz-whatsapp"
            className="input"
            value={whatsapp}
            onChange={(e) => setWhatsapp(maskPhoneInput(e.target.value))}
            placeholder="(11) 91234-5678"
            inputMode="numeric"
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="quiz-email">
            E-mail
          </label>
          <input
            id="quiz-email"
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            required
          />
        </div>

        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
          O acesso ao sistema vai para este e-mail e este WhatsApp. Confira com atenção.
        </p>

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <PrimaryButton type="submit" className="w-full">
          Continuar
        </PrimaryButton>
      </form>
    </div>
  )
}
