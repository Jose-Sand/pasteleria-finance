'use client'

import { useState, useTransition } from 'react'
import { eliminarTransaccion, marcarPagado } from '@/app/actions'
import { formatCOP, formatDate, formatTime } from '@/lib/utils'
import type { Transaccion } from '@/types'

interface Props {
  transacciones: Transaccion[]
}

const PAGE_SIZE = 10

export function TransactionList({ transacciones }: Props) {
  const [page, setPage] = useState(1)
  const [isPending, startTransition] = useTransition()

  const visible = transacciones.slice(0, page * PAGE_SIZE)
  const hasMore = transacciones.length > visible.length

  function handleDelete(id: string, descripcion: string) {
    if (!window.confirm(`¿Eliminar la transacción "${descripcion}"?`)) return
    startTransition(() => eliminarTransaccion(id))
  }

  function handleMarcarPagado(id: string) {
    startTransition(() => marcarPagado(id))
  }

  if (transacciones.length === 0) {
    return (
      <div className="bg-white rounded-xl p-10 shadow-sm border border-[#F0E8DF] text-center">
        <p className="text-3xl mb-2">📭</p>
        <p className="text-gray-400 text-sm">No hay transacciones en este período</p>
      </div>
    )
  }

  return (
    <div className={`bg-white rounded-xl shadow-sm border border-[#F0E8DF] overflow-hidden transition-opacity ${isPending ? 'opacity-60 pointer-events-none' : ''}`}>
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <h2 className="text-base font-semibold text-marron">Historial</h2>
        <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-full">
          {transacciones.length} transacciones
        </span>
      </div>

      <ul className="divide-y divide-gray-50">
        {visible.map((t) => (
          <li
            key={t.id}
            className="flex items-start gap-3 px-4 sm:px-6 py-3.5 hover:bg-[#FDFAF7] transition-colors group"
          >
            <span className="text-lg shrink-0 mt-0.5" aria-hidden>
              {t.tipo === 'venta' ? '💰' : '🛒'}
            </span>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 break-words">{t.descripcion}</p>
              <div className="flex flex-wrap gap-1.5 items-center mt-0.5">
                {t.estado === 'pendiente' && (
                  <span className="text-[10px] bg-yellow-50 text-yellow-700 border border-yellow-200 px-1.5 py-0.5 rounded-full font-medium">
                    ⏳ Pendiente
                  </span>
                )}
                {t.categoria && (
                  <span className="text-[10px] bg-cream text-marron px-1.5 py-0.5 rounded-full font-medium">
                    {t.categoria}
                  </span>
                )}
                <span className="text-[10px] text-gray-400">
                  {formatDate(t.fecha)} · {formatTime(t.created_at)}
                </span>
              </div>
            </div>

            <div className="text-right shrink-0 mt-0.5">
              <p
                className={`text-sm font-semibold tabular-nums ${
                  t.tipo === 'venta' && t.estado === 'pendiente'
                    ? 'text-yellow-600'
                    : t.tipo === 'venta'
                    ? 'text-green-600'
                    : 'text-red-500'
                }`}
              >
                {t.tipo === 'venta' ? '+' : '-'}
                {formatCOP(t.monto)}
              </p>
            </div>

            {t.tipo === 'venta' && t.estado === 'pendiente' && (
              <button
                onClick={() => handleMarcarPagado(t.id)}
                aria-label={`Marcar como pagado: ${t.descripcion}`}
                title="Marcar como cobrado"
                className="text-yellow-500 hover:text-green-500 transition-colors p-1 rounded sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 focus:outline-none shrink-0"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </button>
            )}

            <button
              onClick={() => handleDelete(t.id, t.descripcion)}
              aria-label={`Eliminar ${t.descripcion}`}
              className="text-gray-300 hover:text-red-400 transition-colors p-1 rounded sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 focus:outline-none shrink-0"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </li>
        ))}
      </ul>

      {hasMore && (
        <div className="px-6 py-4 border-t border-gray-100 text-center">
          <button
            onClick={() => setPage((p) => p + 1)}
            className="text-sm text-marron hover:underline font-medium focus:outline-none"
          >
            Ver más ({transacciones.length - visible.length} restantes)
          </button>
        </div>
      )}
    </div>
  )
}
