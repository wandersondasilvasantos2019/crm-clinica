export default function QuizProgressBar({ step }: { step: 1 | 2 | 3 | 4 }) {
  return (
    <div className="mb-6 flex gap-1.5" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={4}>
      {[1, 2, 3, 4].map((n) => (
        <div
          key={n}
          className={`h-1.5 flex-1 rounded-full transition ${n <= step ? 'bg-brand-primary' : 'bg-gray-100'}`}
        />
      ))}
    </div>
  )
}
