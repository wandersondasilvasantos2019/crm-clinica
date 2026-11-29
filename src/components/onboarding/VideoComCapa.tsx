import { useState } from 'react'
import { Play } from 'lucide-react'
import LogoWsantos from '@/components/LogoWsantos'

interface VideoComCapaProps {
  src: string
  titulo?: string
}

export default function VideoComCapa({ src, titulo = 'Veja como começar' }: VideoComCapaProps) {
  const [tocando, setTocando] = useState(false)
  const [erro, setErro] = useState(false)

  if (erro) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-2xl bg-gray-50 p-6 text-center">
        <p className="text-sm text-gray-600">
          Não foi possível carregar o vídeo agora. Tente novamente em instantes.
        </p>
        <button type="button" className="btn-secondary" onClick={() => setErro(false)}>
          Tentar de novo
        </button>
      </div>
    )
  }

  if (tocando) {
    return (
      <video
        src={src}
        controls
        autoPlay
        playsInline
        className="aspect-video w-full rounded-2xl bg-black"
        onError={() => setErro(true)}
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setTocando(true)}
      aria-label="Assistir ao vídeo"
      className="group relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-brand-dark to-[#003F3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-primary/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-brand-primary/15 blur-3xl"
      />

      <div className="absolute left-4 top-4 sm:left-5 sm:top-5">
        <LogoWsantos size="sm" onDarkBackground />
      </div>

      <div className="relative flex flex-col items-center gap-3 px-4">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-primary shadow-lg transition-transform duration-200 group-hover:scale-110 sm:h-20 sm:w-20">
          <Play className="h-7 w-7 text-white sm:h-8 sm:w-8" fill="currentColor" />
        </span>
        <div className="text-center">
          <p className="text-base font-bold text-white sm:text-lg">{titulo}</p>
          <p className="mt-1 text-sm text-white/70">Leva poucos minutos</p>
        </div>
      </div>
    </button>
  )
}
