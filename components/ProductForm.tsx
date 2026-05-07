'use client'

import { useRef, useState, useEffect } from 'react'
import { crearProducto, editarProducto } from '@/app/productos/actions'
import { formatCOP } from '@/lib/utils'
import type { ProductoConMargen } from '@/types'

interface Props {
  editing?: ProductoConMargen | null
  onCancel?: () => void
}

export function ProductForm({ editing, onCancel }: Props) {
  const [costo, setCosto] = useState(editing ? String(editing.costo) : '')
  const [precio, setPrecio] = useState(editing ? String(editing.precio) : '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (editing) {
      setCosto(String(editing.costo))
      setPrecio(String(editing.precio))
    }
  }, [editing])

  const costoNum = parseFloat(costo) || 0
  const precioNum = parseFloat(precio) || 0
  const ganancia = precioNum - costoNum
  const margen = precioNum > 0 ? Math.round((ganancia / precioNum) * 100) : 0

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      if (editing) {
        await editarProducto(editing.id, formData)
        onCancel?.()
      } else {
        await crearProducto(formData)
        formRef.current?.reset()
        setCosto('')
        setPrecio('')
        setSuccess(true)
        setTimeout(() => setSuccess(false), 3000)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al guardar')
    } finally {
      setLoading(false)
    }
  }

  const margenColor =
    margen >= 40
      ? 'text-green-600 bg-green-50 border-green-200'
      : margen >= 20
        ? 'text-yellow-600 bg-yellow-50 border-yellow-200'
        : 'text-red-500 bg-red-50 border-red-200'

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-[#F0E8DF]">
      <h2 className="text-base font-semibold text-marron mb-4">
        {editing ? '✏️ Editar producto' : '➕ Nuevo producto'}
      </h2>

      <form ref={formRef} action={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="nombre" className="block text-xs font-medium text-gray-600 mb-1">
            Nombre del producto
          </label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            required
            maxLength={80}
            defaultValue={editing?.nombre}
            placeholder="Ej: Torta de chocolate"
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-marron focus:border-transparent"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="costo" className="block text-xs font-medium text-gray-600 mb-1">
              Costo (COP)
            </label>
            <input
              id="costo"
              name="costo"
              type="number"
              min="0"
              step="1"
              required
              value={costo}
              onChange={(e) => setCosto(e.target.value)}
              placeholder="15000"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-marron focus:border-transparent"
            />
          </div>
          <div>
            <label htmlFor="precio" className="block text-xs font-medium text-gray-600 mb-1">
              Precio de venta (COP)
            </label>
            <input
              id="precio"
              name="precio"
              type="number"
              min="0"
              step="1"
              required
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              placeholder="35000"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-marron focus:border-transparent"
            />
          </div>
        </div>

        {/* Live margin preview */}
        {(costoNum > 0 || precioNum > 0) && (
          <div className={`rounded-lg border px-4 py-3 text-sm ${margenColor}`}>
            <div className="flex items-center justify-between">
              <span className="font-medium">Ganancia por unidad</span>
              <span className="font-bold tabular-nums">
                {ganancia >= 0 ? '+' : ''}{formatCOP(ganancia)}
              </span>
            </div>
            <div className="flex items-center justify-between mt-1 opacity-80 text-xs">
              <span>Margen</span>
              <span className="font-semibold">{margen}%</span>
            </div>
          </div>
        )}

        {error && (
          <div role="alert" className="bg-red-50 border border-red-100 text-red-600 text-xs px-3 py-2.5 rounded-lg">
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div role="status" className="bg-green-50 border border-green-100 text-green-700 text-xs px-3 py-2.5 rounded-lg">
            ✅ ¡Producto guardado exitosamente!
          </div>
        )}

        <div className="flex gap-2">
          {editing && (
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 border border-gray-200 text-gray-500 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-marron text-white py-2.5 rounded-lg text-sm font-medium hover:bg-[#6A4E3E] disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-marron focus:ring-offset-2"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Guardando...
              </span>
            ) : editing ? (
              'Guardar cambios'
            ) : (
              'Agregar producto'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
