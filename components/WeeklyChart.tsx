import { getDayLabel, formatCOP } from '@/lib/utils'
import type { DayStats } from '@/types'

interface Props {
  data: DayStats[]
}

export function WeeklyChart({ data }: Props) {
  const maxValue = Math.max(...data.map((d) => Math.max(d.ventas, d.gastos)), 1)

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-[#F0E8DF]">
      <h2 className="text-base font-semibold text-marron mb-5">Últimos 7 días</h2>

      <div className="flex items-end gap-2 h-36">
        {data.map((day) => {
          const ventasPct = Math.round((day.ventas / maxValue) * 100)
          const gastosPct = Math.round((day.gastos / maxValue) * 100)

          return (
            <div key={day.fecha} className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full flex gap-0.5 items-end h-28">
                <div
                  className="flex-1 bg-blue-400 rounded-t cursor-default transition-opacity hover:opacity-75 min-h-[2px]"
                  style={{ height: `${Math.max(ventasPct, 1)}%` }}
                  title={`Ventas: ${formatCOP(day.ventas)}`}
                />
                <div
                  className="flex-1 bg-rose-400 rounded-t cursor-default transition-opacity hover:opacity-75 min-h-[2px]"
                  style={{ height: `${Math.max(gastosPct, 1)}%` }}
                  title={`Gastos: ${formatCOP(day.gastos)}`}
                />
              </div>
              <span className="text-[10px] text-gray-400 select-none">
                {getDayLabel(day.fecha)}
              </span>
            </div>
          )
        })}
      </div>

      <div className="flex gap-4 mt-4 pt-3 border-t border-gray-50">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 bg-blue-400 rounded-sm" />
          <span className="text-xs text-gray-500">Ventas</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 bg-rose-400 rounded-sm" />
          <span className="text-xs text-gray-500">Gastos</span>
        </div>
      </div>
    </div>
  )
}
