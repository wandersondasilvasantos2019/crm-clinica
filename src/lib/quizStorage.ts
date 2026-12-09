import type { QuizAnswers } from '@/types/quiz'

const STORAGE_KEY = 'quiz_funil_respostas'

export type QuizStep = 1 | 2 | 3 | 'resumo' | 'oferta'

const STEPS_VALIDOS: QuizStep[] = [1, 2, 3, 'resumo', 'oferta']

interface StoredQuiz {
  step: QuizStep
  answers: QuizAnswers
}

export function loadQuizState(): StoredQuiz | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredQuiz
    if (!parsed || !parsed.answers) return null
    // Estado salvo antes da remoção da etapa "tipo de negócio" (tinha passo 4): recomeça.
    if (!STEPS_VALIDOS.includes(parsed.step) || 'tipoNegocio' in parsed.answers) return null
    return parsed
  } catch {
    return null
  }
}

export function saveQuizState(state: StoredQuiz) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // sessionStorage indisponível (modo privado, etc.) — segue sem persistir
  }
}

export function clearQuizState() {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignora
  }
}
