'use client'

import { useState, useTransition } from 'react'
import { eliminarProducto } from '@/app/productos/actions'
import { ProductForm } from '@/components/ProductForm'
import { formatCOP } from '@/lib/utils'
import type { ProductoConMargen } from '@/types'

interface Props {
  productos: ProductoConMargen[]
}

function MargenBadge({ margen }: { margen: number }) {
  const style =
    margen >= 40
      ? 'bg-green-100 text-green-700'
      : margen >= 20
        ? 'bg-yellow-100 text-yellow-700'
        : 'bg-red-100 text-red-600'

  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${style}`}>
      {margen}% margen
    </span>
  )
}

function ProductCard({
  producto,
  onEdit,
}: {
  producto: ProductoConMargen
  onEdit: (p: ProductoConMargen) => void
}) {
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    if (!window.confirm(`¿Eliminar "${producto.nombre}"?`)) return
    startTransition(() => eliminarProducto(producto.id))
  }

  return (
    <div
      className={`bg-white rounded-xl p-5 border border-[#F0E8DF] shadow-sm hover:shadow-md transition-all ${isPending ? 'opacity-50 pointer-events-none' : ''}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-800 leading-snug break-words">{producto.nombre}</h3>
          <div className="mt-1">
            <MargenBadge margen={producto.margen} />
          </div>
        </div>
        <div className="flex gap-1 shrink-0">
          <button
            onClick={() => onEdit(producto)}
            aria-label={`Editar ${producto.nombre}`}
            className="p-1.5 text-gray-300 hover:text-marron rounded-lg hover:bg-cream transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={handleDelete}
            aria-label={`Eliminar ${producto.nombre}`}
            className="p-1.5 text-gray-300 hover:text-red-400 rounded-lg hover:bg-red-50 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Cost / Price / Profit */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-400">Costo</span>
          <span className="font-medium text-gray-700 tabular-nums">{formatCOP(producto.costo)}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-400">Precio de venta</span>
          <span className="font-medium text-grayron tabular-nums">{formatCOP(producto.precio)}</span>
        </div>
        <div className="h-px bg-gray-100 my-1" />
        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-500 font-medium">Ganancia / unidad</span>
          <span
            className={`font-bold tabular-nums ${producto.ganancia >= 0 ? 'text-green-600' : 'text-red-500'}`}
          >
            {producto.ganancia >= 0 ? '+' : ''}{formatCOP(producto.ganancia)}
          </span>
        </div>
      </div>

      {/* Margin bar */}
      <div className="mt-4">
        <div className="flex justify-between text-[10px] text-gray-400 mb-1">
          <span>Rentabilidad</span>
          <span>{producto.margen}%</span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              producto.margen >= 40
                ? 'bg-green-400'
                : producto.margen >= 20
                  ? 'bg-yellow-400'
                  : 'bg-red-400'
            }`}
            style={{ width: `${Math.min(producto.margen, 100)}%` }}
          />
        </div>
      </div>
    </div>
  )
}

export function ProductList({ productos }: Props) {
  const [editing, setEditing] = useState<ProductoConMargen | null>(null)

  if (productos.length === 0) {
    return (
      <div className="bg-white rounded-xl p-10 shadow-sm border border-[#F0E8DF] text-center col-span-full">
        <p className="text-3xl mb-2">🍰</p>
        <p className="text-gray-400 text-sm">Aún no hay productos. ¡Agrega el primero!</p>
      </div>
    )
  }

  return (
    <>
      {editing && (
        <div className="col-span-full">
          <ProductForm editing={editing} onCancel={() => setEditing(null)} />
        </div>
      )}
      {productos.map((p) => (
        <ProductCard key={p.id} producto={p} onEdit={setEditing} />
      ))}
    </>
  )
}
