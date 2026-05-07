interface Props {
  title: string
  value: string
  icon: string
  trend?: 'positive' | 'negative' | 'neutral'
  subtitle?: string
}

export function MetricCard({ title, value, icon, trend = 'neutral', subtitle }: Props) {
  const valueColor =
    trend === 'positive'
      ? 'text-green-600'
      : trend === 'negative'
        ? 'text-red-500'
        : 'text-marron'

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-[#F0E8DF] hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] text-gray-500 font-medium uppercase tracking-wide leading-tight">
            {title}
          </p>
          <p className={`text-lg font-bold mt-1 leading-tight tabular-nums ${valueColor}`}>{value}</p>
          {subtitle && <p className="text-[11px] text-gray-400 mt-1 leading-tight">{subtitle}</p>}
        </div>
        <span className="text-xl shrink-0 mt-0.5" aria-hidden>
          {icon}
        </span>
      </div>
    </div>
  )
}
