'use client'

import { useState, useTransition } from 'react'
import { eliminarModificacion } from '@/app/productos/actions'
import { ModificacionForm } from '@/components/ModificacionForm'
import { formatCOP } from '@/lib/utils'
import type { Modificacion } from '@/types'

interface Props {
  modificaciones: Modificacion[]
}

function ModCard({
  mod,
  onEdit,
}: {
  mod: Modificacion
  onEdit: (m: Modificacion) => void
}) {
  const [isPending, startTransition] = useTransition()
  const ganancia = mod.precio_adicional - mod.costo_adicional

  function handleDelete() {
    if (!window.confirm(`¿Eliminar "${mod.nombre}"?`)) return
    startTransition(() => eliminarModificacion(mod.id))
  }

  return (
    <div
      className={`bg-white rounded-xl p-4 border border-[#F0E8DF] shadow-sm hover:shadow-md transition-all ${isPending ? 'opacity-50 pointer-events-none' : ''}`}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="font-semibold text-gray-800 text-sm leading-snug">{mod.nombre}</h3>
        <div className="flex gap-1 shrink-0">
          <button
            onClick={() => onEdit(mod)}
            aria-label={`Editar ${mod.nombre}`}
            className="p-1.5 text-gray-300 hover:text-marron rounded hover:bg-cream transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={handleDelete}
            aria-label={`Eliminar ${mod.nombre}`}
            className="p-1.5 text-gray-300 hover:text-red-400 rounded hover:bg-red-50 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      <div className="space-y-1.5 text-xs">
        <div className="flex justify-between text-gray-400">
          <span>Costo adicional</span>
          <span className="font-medium text-gray-600 tabular-nums">+{formatCOP(mod.costo_adicional)}</span>
        </div>
        <div className="flex justify-between text-gray-400">
          <span>Precio adicional</span>
          <span className="font-medium text-gray-600 tabular-nums">+{formatCOP(mod.precio_adicional)}</span>
        </div>
        <div className="flex justify-between pt-1.5 border-t border-gray-100">
          <span className="text-gray-500 font-medium">Ganancia adicional</span>
          <span className={`font-bold tabular-nums ${ganancia >= 0 ? 'text-green-600' : 'text-red-500'}`}>
            {ganancia >= 0 ? '+' : ''}{formatCOP(ganancia)}
          </span>
        </div>
      </div>
    </div>
  )
}

export function ModificacionList({ modificaciones }: Props) {
  const [editing, setEditing] = useState<Modificacion | null>(null)

  if (modificaciones.length === 0) {
    return (
      <div className="bg-white rounded-xl p-8 shadow-sm border border-[#F0E8DF] text-center col-span-full">
        <p className="text-2xl mb-2">✨</p>
        <p className="text-gray-400 text-sm">Aún no hay modificaciones. ¡Agrega la primera!</p>
      </div>
    )
  }

  return (
    <>
      {editing && (
        <div className="col-span-full">
          <ModificacionForm editing={editing} onCancel={() => setEditing(null)} />
        </div>
      )}
      {modificaciones.map((m) => (
        <ModCard key={m.id} mod={m} onEdit={setEditing} />
      ))}
    </>
  )
}
