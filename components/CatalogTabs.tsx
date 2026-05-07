'use client'

import { useState } from 'react'
import { ProductForm } from '@/components/ProductForm'
import { ProductList } from '@/components/ProductList'
import { ModificacionForm } from '@/components/ModificacionForm'
import { ModificacionList } from '@/components/ModificacionList'
import type { ProductoConMargen, Modificacion } from '@/types'

interface Props {
  productos: ProductoConMargen[]
  modificaciones: Modificacion[]
}

export function CatalogTabs({ productos, modificaciones }: Props) {
  const [tab, setTab] = useState<'productos' | 'modificaciones'>('productos')

  return (
    <div className="space-y-6">
      {/* Tab bar */}
      <div className="flex gap-1 bg-cream p-1 rounded-xl w-fit">
        <button
          onClick={() => setTab('productos')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all focus:outline-none ${
            tab === 'productos' ? 'bg-marron text-white shadow-sm' : 'text-marron hover:bg-[#F0E8DF]'
          }`}
        >
          🍰 Productos ({productos.length})
        </button>
        <button
          onClick={() => setTab('modificaciones')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all focus:outline-none ${
            tab === 'modificaciones' ? 'bg-marron text-white shadow-sm' : 'text-marron hover:bg-[#F0E8DF]'
          }`}
        >
          ✨ Modificaciones ({modificaciones.length})
        </button>
      </div>

      {/* Productos tab */}
      {tab === 'productos' && (
        <div className="grid md:grid-cols-[320px_1fr] gap-6 items-start">
          <div className="md:sticky md:top-6">
            <ProductForm />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <ProductList productos={productos} />
          </div>
        </div>
      )}

      {/* Modificaciones tab */}
      {tab === 'modificaciones' && (
        <div className="grid md:grid-cols-[320px_1fr] gap-6 items-start">
          <div className="md:sticky md:top-6">
            <ModificacionForm />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <ModificacionList modificaciones={modificaciones} />
          </div>
        </div>
      )}
    </div>
  )
}
