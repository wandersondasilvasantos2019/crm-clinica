interface OptionButtonProps {
  label: string
  onClick: () => void
}

export default function OptionButton({ label, onClick }: OptionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-2xl border border-gray-100 bg-white p-4 text-left text-base font-medium text-gray-900 shadow-sm transition hover:border-brand-primary hover:shadow-md active:scale-[0.99]"
    >
      {label}
    </button>
  )
}
