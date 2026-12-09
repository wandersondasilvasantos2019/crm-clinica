export const QUIZ_TOTAL_PASSOS = 5

export default function QuizProgressBar({ step }: { step: number }) {
  return (
    <div
      className="mb-6 flex gap-1.5"
      role="progressbar"
      aria-valuenow={step}
      aria-valuemin={1}
      aria-valuemax={QUIZ_TOTAL_PASSOS}
    >
      {Array.from({ length: QUIZ_TOTAL_PASSOS }, (_, i) => i + 1).map((n) => (
        <div
          key={n}
          className={`h-1.5 flex-1 rounded-full transition ${n <= step ? 'bg-brand-primary' : 'bg-gray-100'}`}
        />
      ))}
    </div>
  )
}
