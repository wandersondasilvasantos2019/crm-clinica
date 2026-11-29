export default function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-4 text-sm font-medium text-gray-500 hover:text-gray-700"
    >
      ← Voltar
    </button>
  )
}
