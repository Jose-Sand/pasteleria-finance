'use client'

import { useState } from 'react'
import { crearTransaccion } from '@/app/actions'
import { formatCOP } from '@/lib/utils'
import type { ProductoConMargen, Modificacion } from '@/types'

interface Props {
  productos: ProductoConMargen[]
  modificaciones: Modificacion[]
}

interface CartItem {
  key: string
  producto: ProductoConMargen
  mods: Modificacion[]
  cantidad: number
  unitPrecio: number
  unitCosto: number
}

interface Extra {
  key: string
  nombre: string
  precio: number
}

let _k = 0
const uid = () => String(++_k)

export function VentaForm({ productos, modificaciones }: Props) {
  // ── selector ──
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [selectedModIds, setSelectedModIds] = useState<Set<string>>(new Set())
  const [cantidad, setCantidad] = useState(1)

  // ── cart ──
  const [cart, setCart] = useState<CartItem[]>([])

  // ── extras ad-hoc ──
  const [extras, setExtras] = useState<Extra[]>([])
  const [extraNombre, setExtraNombre] = useState('')
  const [extraPrecio, setExtraPrecio] = useState('')

  // ── confirm ──
  const [descripcion, setDescripcion] = useState('')
  const [montoOverride, setMontoOverride] = useState('')
  const [yaPagado, setYaPagado] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // ── derived: selector ──
  const producto = productos.find((p) => p.id === selectedId) ?? null
  const mods = modificaciones.filter((m) => selectedModIds.has(m.id))
  const unitPrecio = (producto?.precio ?? 0) + mods.reduce((s, m) => s + m.precio_adicional, 0)
  const unitCosto  = (producto?.costo  ?? 0) + mods.reduce((s, m) => s + m.costo_adicional,  0)

  // ── derived: totals ──
  const cartTotalPrecio  = cart.reduce((s, i) => s + i.unitPrecio * i.cantidad, 0)
  const cartTotalCosto   = cart.reduce((s, i) => s + i.unitCosto  * i.cantidad, 0)
  const extrasTotalPrecio = extras.reduce((s, e) => s + e.precio, 0)
  const grandTotal  = cartTotalPrecio + extrasTotalPrecio
  const grandCosto  = cartTotalCosto + extrasTotalPrecio // adicionales: precio = costo → ganancia $0
  const ganancia    = grandTotal - grandCosto
  const margen      = grandTotal > 0 ? Math.round((ganancia / grandTotal) * 100) : 0
  const montoFinal  = montoOverride !== '' ? Number(montoOverride) : grandTotal

  const hasItems = cart.length > 0 || extras.length > 0

  // ── helpers ──
  function buildDesc(c: CartItem[], ex: Extra[]) {
    const cartParts = c.map((item) => {
      const modPart = item.mods.length > 0 ? ` (${item.mods.map((m) => m.nombre).join(', ')})` : ''
      const name = `${item.producto.nombre}${modPart}`
      return item.cantidad > 1 ? `${name} x${item.cantidad}` : name
    })
    const extraParts = ex.map((e) => e.nombre)
    return [...cartParts, ...extraParts].join(' + ')
  }

  function selectProduct(id: string) {
    setSelectedId((prev) => (prev === id ? null : id))
    setSelectedModIds(new Set())
    setCantidad(1)
  }

  function toggleMod(id: string) {
    setSelectedModIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function addToCart() {
    if (!producto) return
    const newCart = [...cart, { key: uid(), producto, mods, cantidad, unitPrecio, unitCosto }]
    setCart(newCart)
    setDescripcion(buildDesc(newCart, extras))
    setMontoOverride('')
    setSelectedId(null)
    setSelectedModIds(new Set())
    setCantidad(1)
  }

  function removeFromCart(key: string) {
    const newCart = cart.filter((i) => i.key !== key)
    setCart(newCart)
    setDescripcion(buildDesc(newCart, extras))
    setMontoOverride('')
  }

  function addExtra() {
    const nombre = extraNombre.trim()
    const precio = parseFloat(extraPrecio)
    if (!nombre || isNaN(precio) || precio <= 0) return
    const newExtras = [...extras, { key: uid(), nombre, precio }]
    setExtras(newExtras)
    setDescripcion(buildDesc(cart, newExtras))
    setMontoOverride('')
    setExtraNombre('')
    setExtraPrecio('')
  }

  function removeExtra(key: string) {
    const newExtras = extras.filter((e) => e.key !== key)
    setExtras(newExtras)
    setDescripcion(buildDesc(cart, newExtras))
    setMontoOverride('')
  }

  function resetAll() {
    setCart([])
    setExtras([])
    setSelectedId(null)
    setSelectedModIds(new Set())
    setCantidad(1)
    setDescripcion('')
    setMontoOverride('')
    setYaPagado(true)
    setExtraNombre('')
    setExtraPrecio('')
    setError(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!hasItems)           { setError('Agrega al menos un producto o adicional'); return }
    if (!descripcion.trim()) { setError('La descripción es requerida'); return }
    if (montoFinal <= 0)     { setError('El monto debe ser mayor a 0'); return }

    setLoading(true)
    setError(null)
    setSuccess(null)

    const formData = new FormData()
    formData.set('tipo', 'venta')
    formData.set('monto', String(montoFinal))
    formData.set('costo', String(grandCosto))
    formData.set('descripcion', descripcion.trim())
    formData.set('estado', yaPagado ? 'pagado' : 'pendiente')

    try {
      await crearTransaccion(formData)
      const totalUnidades = cart.reduce((s, i) => s + i.cantidad, 0)
      const estadoLabel = yaPagado ? 'Venta registrada' : 'Pedido registrado como pendiente'
      const msg = totalUnidades > 0
        ? `✅ ${estadoLabel} · ${totalUnidades} und. · ${formatCOP(montoFinal)}`
        : `✅ ${estadoLabel} · ${formatCOP(montoFinal)}`
      setSuccess(msg)
      resetAll()
      setTimeout(() => setSuccess(null), 4000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* ── 1. Producto del catálogo ── */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          1 · Producto del catálogo
          <span className="ml-1 font-normal normal-case text-gray-400">(opcional)</span>
        </h2>

        {productos.length === 0 ? (
          <div className="bg-white rounded-xl p-5 border border-[#F0E8DF] text-center text-sm text-gray-400">
            No hay productos. <a href="/productos" className="text-marron underline">Agrégalos primero</a>.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {productos.map((p) => {
              const active = selectedId === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectProduct(p.id)}
                  className={`text-left rounded-xl p-4 border-2 transition-all focus:outline-none ${
                    active
                      ? 'border-marron bg-cream shadow-sm'
                      : 'border-[#F0E8DF] bg-white hover:border-[#D4B8A8] hover:shadow-sm'
                  }`}
                >
                  <p className={`text-sm font-semibold leading-snug ${active ? 'text-marron' : 'text-gray-700'}`}>
                    {p.nombre}
                  </p>
                  <p className={`text-xs mt-1 tabular-nums ${active ? 'text-marron/70' : 'text-gray-400'}`}>
                    {formatCOP(p.precio)}
                  </p>
                  {active && (
                    <span className="mt-2 inline-block text-[10px] bg-marron text-white px-1.5 py-0.5 rounded-full">
                      ✓ Seleccionado
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* ── 2. Modificaciones ── */}
      {producto && modificaciones.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            2 · Modificaciones
            <span className="ml-1 font-normal normal-case text-gray-400">(opcional)</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {modificaciones.map((m) => {
              const checked = selectedModIds.has(m.id)
              return (
                <label
                  key={m.id}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all ${
                    checked ? 'border-marron bg-cream' : 'border-[#F0E8DF] bg-white hover:border-[#D4B8A8]'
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
                      +{formatCOP(m.precio_adicional)} · +{formatCOP(m.costo_adicional)} costo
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

      {/* ── Cantidad + Agregar al carrito ── */}
      {producto && (
        <div className="bg-white rounded-xl border border-[#F0E8DF] p-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-sm font-medium text-gray-700">Cantidad</p>
              <p className="text-xs text-gray-400 mt-0.5">{formatCOP(unitPrecio)} / und.</p>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setCantidad((c) => Math.max(1, c - 1))} disabled={cantidad <= 1}
                className="w-9 h-9 rounded-lg border border-gray-200 text-lg font-bold flex items-center justify-center hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors focus:outline-none">−</button>
              <input type="number" min="1" step="1" value={cantidad}
                onChange={(e) => setCantidad(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-14 text-center border border-gray-200 rounded-lg py-2 text-sm font-bold text-marron focus:outline-none focus:ring-2 focus:ring-marron" />
              <button type="button" onClick={() => setCantidad((c) => c + 1)}
                className="w-9 h-9 rounded-lg border border-gray-200 text-lg font-bold flex items-center justify-center hover:bg-gray-50 transition-colors focus:outline-none">+</button>
            </div>
            <div className="flex items-center gap-3 ml-auto">
              <span className="text-sm font-semibold text-marron tabular-nums">{formatCOP(unitPrecio * cantidad)}</span>
              <button type="button" onClick={addToCart}
                className="bg-marron text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#6A4E3E] transition-colors focus:outline-none focus:ring-2 focus:ring-marron focus:ring-offset-1">
                + Agregar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Adicionales ad-hoc ── */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Adicionales
          <span className="ml-1 font-normal normal-case text-gray-400">
            · salsas, cucharas, empaques especiales…
          </span>
        </h2>

        {/* Input row */}
        <div className="flex gap-2">
          <input
            type="text"
            value={extraNombre}
            onChange={(e) => setExtraNombre(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addExtra())}
            placeholder="Ej: Salsa de caramelo"
            maxLength={60}
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-marron focus:border-transparent"
          />
          <input
            type="number"
            value={extraPrecio}
            onChange={(e) => setExtraPrecio(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addExtra())}
            placeholder="Valor"
            min="1"
            step="1"
            className="w-28 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-marron focus:border-transparent"
          />
          <button
            type="button"
            onClick={addExtra}
            disabled={!extraNombre.trim() || !extraPrecio || Number(extraPrecio) <= 0}
            className="px-4 py-2.5 bg-[#F0E8DF] text-marron rounded-lg text-sm font-semibold hover:bg-[#E8D9CF] disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus:outline-none"
          >
            + Añadir
          </button>
        </div>

        {/* Extras list */}
        {extras.length > 0 && (
          <ul className="mt-3 space-y-1.5">
            {extras.map((e) => (
              <li key={e.key} className="flex items-center gap-3 bg-white border border-[#F0E8DF] rounded-lg px-4 py-2.5">
                <span className="flex-1 text-sm text-gray-700 truncate">{e.nombre}</span>
                <span className="text-sm font-semibold tabular-nums text-marron shrink-0">
                  +{formatCOP(e.precio)}
                </span>
                <button
                  type="button"
                  onClick={() => removeExtra(e.key)}
                  aria-label={`Quitar ${e.nombre}`}
                  className="text-gray-300 hover:text-red-400 transition-colors p-0.5 focus:outline-none shrink-0"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* ── Pedido + Confirmar ── */}
      {hasItems && (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Resumen del pedido
          </h2>

          <div className="bg-white rounded-xl border border-[#F0E8DF] overflow-hidden">
            {/* Cart items */}
            {cart.length > 0 && (
              <ul className="divide-y divide-gray-50">
                {cart.map((item) => (
                  <li key={item.key} className="flex items-center gap-3 px-4 py-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {item.producto.nombre}
                        {item.mods.length > 0 && (
                          <span className="text-gray-400 font-normal">
                            {' '}({item.mods.map((m) => m.nombre).join(', ')})
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {formatCOP(item.unitPrecio)} × {item.cantidad}
                      </p>
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-marron shrink-0">
                      {formatCOP(item.unitPrecio * item.cantidad)}
                    </span>
                    <button type="button" onClick={() => removeFromCart(item.key)} aria-label="Quitar"
                      className="text-gray-300 hover:text-red-400 transition-colors p-1 focus:outline-none shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {/* Extras dentro del resumen */}
            {extras.length > 0 && (
              <ul className={`divide-y divide-gray-50 ${cart.length > 0 ? 'border-t border-dashed border-gray-200' : ''}`}>
                {extras.map((e) => (
                  <li key={e.key} className="flex items-center gap-3 px-4 py-2.5 bg-[#FDFAF7]">
                    <span className="text-xs text-gray-400 shrink-0">+</span>
                    <span className="flex-1 text-sm text-gray-600 truncate">{e.nombre}</span>
                    <span className="text-sm font-medium tabular-nums text-gray-700 shrink-0">
                      {formatCOP(e.precio)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {/* Totals */}
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 space-y-1.5">
              {extras.length > 0 && cartTotalPrecio > 0 && (
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Productos</span>
                  <span className="tabular-nums">{formatCOP(cartTotalPrecio)}</span>
                </div>
              )}
              {extras.length > 0 && (
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Adicionales</span>
                  <span className="tabular-nums">+{formatCOP(extrasTotalPrecio)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-marron">
                <span>Total</span>
                <span className="tabular-nums">{formatCOP(grandTotal)}</span>
              </div>
              {grandCosto > 0 && (
                <>
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Costo</span>
                    <span className="tabular-nums">{formatCOP(grandCosto)}</span>
                  </div>
                  <div className="flex justify-between text-xs font-medium text-green-600">
                    <span>Ganancia</span>
                    <span className="tabular-nums">{formatCOP(ganancia)} ({margen}%)</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="mt-4 mb-3">
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Descripción <span className="text-gray-400 font-normal">(editable)</span>
            </label>
            <input
              type="text"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              maxLength={180}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-marron focus:border-transparent"
            />
          </div>

          {/* Monto override */}
          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Precio final (COP)
              <span className="ml-1 text-gray-400 font-normal">· ajusta si hay descuento</span>
            </label>
            <div className="relative">
              <input
                type="number" min="1" step="1"
                value={montoOverride !== '' ? montoOverride : String(grandTotal)}
                onChange={(e) => setMontoOverride(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-marron focus:border-transparent"
              />
              {montoOverride !== '' && Number(montoOverride) !== grandTotal && (
                <button type="button" onClick={() => setMontoOverride('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-marron hover:underline">
                  Restablecer
                </button>
              )}
            </div>
          </div>

          {/* Estado de pago */}
          <div className="mb-4 flex gap-2">
            <button
              type="button"
              onClick={() => setYaPagado(true)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium border-2 transition-all focus:outline-none ${
                yaPagado
                  ? 'bg-green-50 text-green-700 border-green-300'
                  : 'text-gray-400 border-transparent bg-gray-50 hover:bg-gray-100'
              }`}
            >
              ✅ Ya pagado
            </button>
            <button
              type="button"
              onClick={() => setYaPagado(false)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium border-2 transition-all focus:outline-none ${
                !yaPagado
                  ? 'bg-yellow-50 text-yellow-700 border-yellow-300'
                  : 'text-gray-400 border-transparent bg-gray-50 hover:bg-gray-100'
              }`}
            >
              ⏳ Pendiente de pago
            </button>
          </div>

          {error && (
            <div role="alert" className="mb-3 bg-red-50 border border-red-100 text-red-600 text-xs px-3 py-2.5 rounded-lg">
              ⚠️ {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            className={`w-full py-3 rounded-xl text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
              yaPagado
                ? 'bg-marron text-white hover:bg-[#6A4E3E] focus:ring-marron'
                : 'bg-yellow-500 text-white hover:bg-yellow-600 focus:ring-yellow-500'
            }`}>
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Registrando...
              </span>
            ) : yaPagado ? (
              `Registrar venta · ${formatCOP(montoFinal)}`
            ) : (
              `Registrar pedido pendiente · ${formatCOP(montoFinal)}`
            )}
          </button>
        </div>
      )}

      {success && (
        <div role="status" className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl text-center font-medium">
          {success}
        </div>
      )}
    </form>
  )
}
