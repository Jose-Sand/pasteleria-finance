'use client'

import { useRouter, useSearchParams } from 'next/navigation'

const PERIODS = [
  { value: 'day', label: 'Hoy' },
  { value: 'week', label: 'Esta semana' },
  { value: 'month', label: 'Este mes' },
] as const

export function PeriodTabs() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const current = searchParams.get('period') || 'day'

  return (
    <div className="flex gap-1 bg-cream p-1 rounded-xl w-full sm:w-auto">
      {PERIODS.map((p) => (
        <button
          key={p.value}
          onClick={() => router.push(`/?period=${p.value}`)}
          className={`flex-1 sm:flex-none py-2 px-4 rounded-lg text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-marron focus:ring-offset-1 ${
            current === p.value
              ? 'bg-marron text-white shadow-sm'
              : 'text-marron hover:bg-[#F0E8DF]'
          }`}
        >
          {p.label}
        </button>
      ))}
    </div>
  )
}
