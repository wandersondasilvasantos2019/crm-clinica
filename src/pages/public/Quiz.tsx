import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import LogoWsantos from '@/components/LogoWsantos'
import PublicShell from '@/components/public/PublicShell'
import BackButton from '@/components/quiz/BackButton'
import QuizProgressBar from '@/components/quiz/QuizProgressBar'
import StepTipoNegocio from '@/components/quiz/StepTipoNegocio'
import StepRamo from '@/components/quiz/StepRamo'
import StepDor from '@/components/quiz/StepDor'
import StepContato from '@/components/quiz/StepContato'
import StepResumo from '@/components/quiz/StepResumo'
import StepOferta from '@/components/quiz/StepOferta'
import StepPix from '@/components/quiz/StepPix'
import { normalizePhoneForStorage } from '@/lib/phone'
import { consultarStatusPix, gerarPix } from '@/lib/quizPix'
import { clearQuizState, loadQuizState, saveQuizState, type QuizStep } from '@/lib/quizStorage'
import type { DorKey, QuizAnswers, RamoKey, TipoNegocioQuiz } from '@/types/quiz'

const EMPTY_ANSWERS: QuizAnswers = {
  tipoNegocio: null,
  ramo: null,
  dor: null,
  nome: '',
  empresa: '',
  whatsappMasked: '',
  email: '',
}

type FullStep = QuizStep | 'pix'

const POLL_INTERVAL_MS = 4000

export default function Quiz() {
  const navigate = useNavigate()
  const [hydrated, setHydrated] = useState(false)
  const [step, setStep] = useState<FullStep>(1)
  const [answers, setAnswers] = useState<QuizAnswers>(EMPTY_ANSWERS)

  const [pixLoading, setPixLoading] = useState(false)
  const [pixErro, setPixErro] = useState(false)
  const [qrCodeBase64, setQrCodeBase64] = useState<string | null>(null)
  const [copiaECola, setCopiaECola] = useState<string | null>(null)
  const [aprovado, setAprovado] = useState(false)

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const pixRequestIdRef = useRef(0)

  useEffect(() => {
    const stored = loadQuizState()
    if (stored) {
      setAnswers(stored.answers)
      setStep(stored.step)
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated || step === 'pix') return
    saveQuizState({ step, answers })
  }, [hydrated, step, answers])

  function clearPoll() {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
  }

  useEffect(() => clearPoll, [])

  async function handleGerarPix() {
    const requestId = ++pixRequestIdRef.current
    clearPoll()
    setStep('pix')
    setPixLoading(true)
    setPixErro(false)
    setAprovado(false)

    const resposta = await gerarPix({
      nome: answers.nome,
      empresa: answers.empresa,
      whatsapp: normalizePhoneForStorage(answers.whatsappMasked),
      email: answers.email,
      tipo_negocio: answers.tipoNegocio as TipoNegocioQuiz,
      ramo: answers.ramo as RamoKey,
      dor: answers.dor as DorKey,
    })

    if (pixRequestIdRef.current !== requestId) return

    if (!resposta.ok) {
      setPixLoading(false)
      setPixErro(true)
      return
    }

    setQrCodeBase64(resposta.qr_code_base64)
    setCopiaECola(resposta.copia_e_cola)
    setPixLoading(false)

    pollRef.current = setInterval(async () => {
      const status = await consultarStatusPix(resposta.payment_id)
      if (pixRequestIdRef.current !== requestId) return
      if (status === 'approved') {
        setAprovado(true)
        clearPoll()
        clearQuizState()
      }
    }, POLL_INTERVAL_MS)
  }

  function handleBack() {
    if (step === 1) {
      navigate('/')
      return
    }
    if (step === 2) setStep(1)
    else if (step === 3) setStep(2)
    else if (step === 4) setStep(3)
    else if (step === 'resumo') setStep(4)
    else if (step === 'oferta') setStep('resumo')
    else if (step === 'pix') {
      pixRequestIdRef.current += 1
      clearPoll()
      setStep('oferta')
    }
  }

  if (!hydrated) return null

  const showBackButton = !(step === 'pix' && (pixLoading || aprovado))

  return (
    <PublicShell>
      <div className="mb-6 flex justify-center">
        <LogoWsantos size="sm" />
      </div>

      {typeof step === 'number' && <QuizProgressBar step={step} />}
      {showBackButton && <BackButton onClick={handleBack} />}

      {step === 1 && (
        <StepTipoNegocio
          onSelect={(tipo) => {
            setAnswers((a) => ({ ...a, tipoNegocio: tipo, ramo: null }))
            setStep(2)
          }}
        />
      )}

      {step === 2 && answers.tipoNegocio && (
        <StepRamo
          tipoNegocio={answers.tipoNegocio}
          onSelect={(ramo) => {
            setAnswers((a) => ({ ...a, ramo }))
            setStep(3)
          }}
        />
      )}

      {step === 3 && (
        <StepDor
          onSelect={(dor) => {
            setAnswers((a) => ({ ...a, dor }))
            setStep(4)
          }}
        />
      )}

      {step === 4 && (
        <StepContato
          nome={answers.nome}
          empresa={answers.empresa}
          whatsappMasked={answers.whatsappMasked}
          email={answers.email}
          onSubmit={(dados) => {
            setAnswers((a) => ({ ...a, ...dados }))
            setStep('resumo')
          }}
        />
      )}

      {step === 'resumo' && (
        <StepResumo
          nome={answers.nome}
          empresa={answers.empresa}
          whatsappMasked={answers.whatsappMasked}
          email={answers.email}
          onConfirm={() => setStep('oferta')}
          onCorrigir={() => setStep(4)}
        />
      )}

      {step === 'oferta' && answers.dor && (
        <StepOferta dor={answers.dor} gerando={pixLoading} onGerarPix={handleGerarPix} />
      )}

      {step === 'pix' && (
        <StepPix
          loading={pixLoading}
          erro={pixErro}
          qrCodeBase64={qrCodeBase64}
          copiaECola={copiaECola}
          aprovado={aprovado}
        />
      )}
    </PublicShell>
  )
}
