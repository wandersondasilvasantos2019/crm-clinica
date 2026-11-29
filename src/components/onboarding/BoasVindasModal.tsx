import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { TUTORIAL_VIDEO_URLS } from '@/lib/onboarding'
import type { TipoNegocio } from '@/types/database'

interface BoasVindasModalProps {
  tipoNegocio: TipoNegocio
}

export default function BoasVindasModal({ tipoNegocio }: BoasVindasModalProps) {
  const { marcarTutorialVisto } = useAuth()
  const navigate = useNavigate()
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') marcarTutorialVisto()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [marcarTutorialVisto])

  function handleVerPassoAPasso() {
    marcarTutorialVisto()
    navigate('/app/tutorial')
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={() => marcarTutorialVisto()} aria-hidden="true" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="boas-vindas-titulo"
        tabIndex={-1}
        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-xl outline-none"
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
          <h2 id="boas-vindas-titulo" className="text-base font-semibold text-gray-900">
            Bem-vindo(a)! Veja como começar
          </h2>
          <button
            onClick={() => marcarTutorialVisto()}
            className="rounded-md p-1 text-gray-500 hover:bg-gray-50 hover:text-gray-900"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <p className="text-sm text-gray-600">
            Em poucos minutos você deixa sua secretária pronta para atender.
          </p>

          <video
            controls
            playsInline
            preload="metadata"
            className="w-full rounded-xl bg-black"
            src={TUTORIAL_VIDEO_URLS[tipoNegocio]}
          />

          <div className="flex flex-col gap-2 sm:flex-row">
            <button type="button" className="btn-primary flex-1" onClick={() => marcarTutorialVisto()}>
              Começar agora
            </button>
            <button type="button" className="btn-secondary flex-1" onClick={handleVerPassoAPasso}>
              Ver passo a passo
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
