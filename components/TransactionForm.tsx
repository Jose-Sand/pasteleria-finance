'use client'

import { useRef, useState } from 'react'
import { crearTransaccion } from '@/app/actions'
import { formatCOP } from '@/lib/utils'
import { CATEGORIAS } from '@/types'
import type { ProductoConMargen, Modificacion } from '@/types'

interface Props {
  productos?: ProductoConMargen[]
  modificaciones?: Modificacion[]
}

export function TransactionForm({ productos = [], modificaciones = [] }: Props) {
  const [tipo, setTipo] = useState<'venta' | 'gasto'>('venta')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // venta selectors
  const [selectedProductId, setSelectedProductId] = useState<string>('')
  const [selectedModIds, setSelectedModIds] = useState<Set<string>>(new Set())
  const [montoOverride, setMontoOverride] = useState<string>('')

  const formRef = useRef<HTMLFormElement>(null)

  // derived values
  const selectedProduct = productos.find((p) => p.id === selectedProductId) ?? null
  const selectedMods = modificaciones.filter((m) => selectedModIds.has(m.id))

  const basePrecio = selectedProduct?.precio ?? 0
  const baseCosto = selectedProduct?.costo ?? 0
  const modsPrecio = selectedMods.reduce((s, m) => s + m.precio_adicional, 0)
  const modsCosto = selectedMods.reduce((s, m) => s + m.costo_adicional, 0)
  const totalPrecio = basePrecio + modsPrecio
  const totalCosto = baseCosto + modsCosto
  const totalGanancia = totalPrecio - totalCosto
  const margen = totalPrecio > 0 ? Math.round((totalGanancia / totalPrecio) * 100) : 0

  function handleProductChange(id: string) {
    setSelectedProductId(id)
    setSelectedModIds(new Set())
    // auto-fill monto with base price; user can override
    const p = productos.find((p) => p.id === id)
    setMontoOverride(p ? String(p.precio) : '')
  }

  function toggleMod(id: string) {
    setSelectedModIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    // update monto to reflect new total
    setTimeout(() => {
      setMontoOverride((prev) => {
        const newMods = new Set(selectedModIds)
        // toggle the mod
        if (newMods.has(id)) newMods.delete(id)
        else newMods.add(id)
        const mp = modificaciones.filter((m) => newMods.has(m.id)).reduce((s, m) => s + m.precio_adicional, 0)
        return String(basePrecio + mp)
      })
    }, 0)
  }

  // Keep montoOverride in sync when mods change
  const computedMonto = String(totalPrecio)

  function handleTipoChange(t: 'venta' | 'gasto') {
    setTipo(t)
    setSelectedProductId('')
    setSelectedModIds(new Set())
    setMontoOverride('')
  }

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    setSuccess(false)
    formData.set('tipo', tipo)

    // use computed total when a product is selected, otherwise use the manual monto
    if (tipo === 'venta' && selectedProduct && !montoOverride) {
      formData.set('monto', computedMonto)
    }

    // auto-generate description if not filled
    if (tipo === 'venta' && selectedProduct) {
      const descField = formData.get('descripcion') as string
      if (!descField?.trim()) {
        const parts = [selectedProduct.nombre, ...selectedMods.map((m) => m.nombre)]
        formData.set('descripcion', parts.join(' + '))
      }
    }

    try {
      await crearTransaccion(formData)
      setSuccess(true)
      formRef.current?.reset()
      setSelectedProductId('')
      setSelectedModIds(new Set())
      setMontoOverride('')
      setTimeout(() => setSuccess(false), 3000)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al guardar')
    } finally {
      setLoading(false)
    }
  }

  const hasProductCatalog = productos.length > 0

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-[#F0E8DF]">
      <h2 className="text-base font-semibold text-marron mb-4">Nueva transacción</h2>

      {/* tipo toggle */}
      <div className="flex gap-2 mb-5">
        <button
          type="button"
          onClick={() => handleTipoChange('venta')}
          className={`flex-1 py-2.5 rounded-lg text-sm font-medium border-2 transition-all focus:outline-none ${
            tipo === 'venta'
              ? 'bg-green-50 text-green-700 border-green-300'
              : 'text-gray-400 border-transparent bg-gray-50 hover:bg-gray-100'
          }`}
        >
          💰 Venta
        </button>
        <button
          type="button"
          onClick={() => handleTipoChange('gasto')}
          className={`flex-1 py-2.5 rounded-lg text-sm font-medium border-2 transition-all focus:outline-none ${
            tipo === 'gasto'
              ? 'bg-red-50 text-red-600 border-red-300'
              : 'text-gray-400 border-transparent bg-gray-50 hover:bg-gray-100'
          }`}
        >
          🛒 Gasto
        </button>
      </div>

      <form ref={formRef} action={handleSubmit} className="space-y-4">
        {/* ── VENTA: product + mods selector ── */}
        {tipo === 'venta' && hasProductCatalog && (
          <>
            {/* Product selector */}
            <div>
              <label htmlFor="producto" className="block text-xs font-medium text-gray-600 mb-1">
                Producto base <span className="text-gray-400 font-normal">(opcional)</span>
              </label>
              <select
                id="producto"
                value={selectedProductId}
                onChange={(e) => handleProductChange(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-marron focus:border-transparent"
              >
                <option value="">— Sin producto base —</option>
                {productos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} ({formatCOP(p.precio)})
                  </option>
                ))}
              </select>
            </div>

            {/* Modifications */}
            {modificaciones.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-600 mb-2">
                  Modificaciones del cliente{' '}
                  <span className="text-gray-400 font-normal">(opcional)</span>
                </p>
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {modificaciones.map((m) => {
                    const checked = selectedModIds.has(m.id)
                    return (
                      <label
                        key={m.id}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border cursor-pointer transition-all ${
                          checked
                            ? 'border-marron bg-cream'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMod(m.id)}
                          className="accent-marron w-4 h-4 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-700 truncate">{m.nombre}</p>
                          <p className="text-[10px] text-gray-400">
                            +{formatCOP(m.precio_adicional)} precio · +{formatCOP(m.costo_adicional)} costo
                          </p>
                        </div>
                        <span className="text-xs text-green-600 font-semibold tabular-nums shrink-0">
                          +{formatCOP(m.precio_adicional)}
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Price / Cost breakdown — shown when product is selected */}
            {selectedProduct && (
              <div className="rounded-lg border border-[#E8D9CF] bg-cream px-4 py-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Precio base</span>
                  <span className="tabular-nums">{formatCOP(basePrecio)}</span>
                </div>
                {selectedMods.map((m) => (
                  <div key={m.id} className="flex justify-between text-gray-500">
                    <span className="truncate mr-2">+ {m.nombre}</span>
                    <span className="tabular-nums shrink-0">+{formatCOP(m.precio_adicional)}</span>
                  </div>
                ))}
                <div className="h-px bg-[#E8D9CF]" />
                <div className="flex justify-between font-semibold text-marron">
                  <span>Total venta</span>
                  <span className="tabular-nums">{formatCOP(totalPrecio)}</span>
                </div>
                <div className="h-px bg-[#E8D9CF]" />
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Costo total</span>
                  <span className="tabular-nums">{formatCOP(totalCosto)}</span>
                </div>
                <div className="flex justify-between text-xs font-medium text-green-600">
                  <span>Ganancia</span>
                  <span className="tabular-nums">
                    {formatCOP(totalGanancia)} ({margen}%)
                  </span>
                </div>
              </div>
            )}
          </>
        )}

        {/* Monto */}
        <div>
          <label htmlFor="monto" className="block text-xs font-medium text-gray-600 mb-1">
            Monto (COP)
            {tipo === 'venta' && selectedProduct && (
              <span className="ml-1 text-gray-400 font-normal">· auto-calculado, editable</span>
            )}
          </label>
          <input
            id="monto"
            name="monto"
            type="number"
            min="1"
            step="1"
            required
            value={
              tipo === 'venta' && selectedProduct
                ? montoOverride || computedMonto
                : montoOverride
            }
            onChange={(e) => setMontoOverride(e.target.value)}
            placeholder="25000"
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-marron focus:border-transparent transition-shadow"
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="descripcion" className="block text-xs font-medium text-gray-600 mb-1">
            Descripción
            {tipo === 'venta' && selectedProduct && (
              <span className="ml-1 text-gray-400 font-normal">· se auto-completa</span>
            )}
          </label>
          <input
            id="descripcion"
            name="descripcion"
            type="text"
            maxLength={120}
            placeholder={
              tipo === 'venta' && selectedProduct
                ? [selectedProduct.nombre, ...selectedMods.map((m) => m.nombre)].join(' + ')
                : tipo === 'venta'
                  ? 'Ej: Torta de chocolate'
                  : 'Ej: Harina x 5 kg'
            }
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-marron focus:border-transparent transition-shadow"
          />
        </div>

        {/* Categoria (gastos) */}
        {tipo === 'gasto' && (
          <div>
            <label htmlFor="categoria" className="block text-xs font-medium text-gray-600 mb-1">
              Categoría
            </label>
            <select
              id="categoria"
              name="categoria"
              required
              defaultValue=""
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-marron focus:border-transparent transition-shadow"
            >
              <option value="" disabled>Seleccionar categoría</option>
              {CATEGORIAS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        )}

        {error && (
          <div role="alert" className="bg-red-50 border border-red-100 text-red-600 text-xs px-3 py-2.5 rounded-lg">
            ⚠️ {error}
          </div>
        )}
        {success && (
          <div role="status" className="bg-green-50 border border-green-100 text-green-700 text-xs px-3 py-2.5 rounded-lg">
            ✅ ¡Transacción guardada exitosamente!
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-marron text-white py-2.5 rounded-lg text-sm font-medium hover:bg-[#6A4E3E] disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-marron focus:ring-offset-2"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Guardando...
            </span>
          ) : (
            'Guardar transacción'
          )}
        </button>
      </form>
    </div>
  )
}
