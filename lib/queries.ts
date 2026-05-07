import { supabaseServer } from './supabase'
import { todayISO } from './utils'
import type { Transaccion, Metricas, DayStats, Periodo, Producto, ProductoConMargen, Modificacion } from '@/types'

function getDateRange(period: Periodo): { from: string; to: string } {
  const to = todayISO()

  if (period === 'day') return { from: to, to }

  if (period === 'week') {
    const now = new Date()
    const from = new Date(now)
    from.setDate(now.getDate() - 6)
    const y = from.getFullYear()
    const m = String(from.getMonth() + 1).padStart(2, '0')
    const d = String(from.getDate()).padStart(2, '0')
    return { from: `${y}-${m}-${d}`, to }
  }

  // month
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  return { from: `${y}-${m}-01`, to }
}

export async function getTransaccionesByPeriod(period: Periodo): Promise<Transaccion[]> {
  const { from, to } = getDateRange(period)

  const { data, error } = await supabaseServer
    .from('transacciones')
    .select('*')
    .gte('fecha', from)
    .lte('fecha', to)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as Transaccion[]
}

export async function getMetricasByPeriod(period: Periodo): Promise<Metricas> {
  const transacciones = await getTransaccionesByPeriod(period)

  const ventasPagadas   = transacciones.filter((t) => t.tipo === 'venta'  && t.estado === 'pagado')
  const ventasPendientes = transacciones.filter((t) => t.tipo === 'venta' && t.estado === 'pendiente')
  const gastosItems     = transacciones.filter((t) => t.tipo === 'gasto')

  const ventas     = ventasPagadas.reduce((s, t) => s + Number(t.monto), 0)
  const costoVentas = ventasPagadas.reduce((s, t) => s + Number(t.costo ?? 0), 0)
  const gastos     = gastosItems.reduce((s, t) => s + Number(t.monto), 0)
  const porCobrar  = ventasPendientes.reduce((s, t) => s + Number(t.monto), 0)

  return { ventas, costoVentas, gastos, neta: ventas - costoVentas - gastos, porCobrar, count: transacciones.length }
}

export async function getUltimos7Dias(): Promise<DayStats[]> {
  const days: DayStats[] = []
  const now = new Date()

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(now.getDate() - i)
    const y = d.getFullYear()
    const mo = String(d.getMonth() + 1).padStart(2, '0')
    const da = String(d.getDate()).padStart(2, '0')
    days.push({ fecha: `${y}-${mo}-${da}`, ventas: 0, gastos: 0 })
  }

  const { data, error } = await supabaseServer
    .from('transacciones')
    .select('tipo, monto, fecha')
    .gte('fecha', days[0].fecha)
    .lte('fecha', days[days.length - 1].fecha)

  if (error) throw new Error(error.message)

  for (const t of data ?? []) {
    const day = days.find((d) => d.fecha === t.fecha)
    if (!day) continue
    if (t.tipo === 'venta') day.ventas += Number(t.monto)
    else day.gastos += Number(t.monto)
  }

  return days
}

export async function createTransaccion(data: {
  tipo: 'venta' | 'gasto'
  monto: number
  costo?: number
  estado?: 'pagado' | 'pendiente'
  descripcion: string
  categoria?: string | null
  fecha: string
}): Promise<Transaccion> {
  const { data: created, error } = await supabaseServer
    .from('transacciones')
    .insert(data)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return created as Transaccion
}

export async function marcarTransaccionPagada(id: string): Promise<void> {
  const { error } = await supabaseServer
    .from('transacciones')
    .update({ estado: 'pagado' })
    .eq('id', id)

  if (error) throw new Error(error.message)
}

export async function deleteTransaccion(id: string): Promise<void> {
  const { error } = await supabaseServer
    .from('transacciones')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
}

// ── Productos ─────────────────────────────────────────────────────────────────

export async function getProductos(): Promise<ProductoConMargen[]> {
  const { data, error } = await supabaseServer
    .from('productos')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)

  return (data ?? []).map((p: Producto) => ({
    ...p,
    costo: Number(p.costo),
    precio: Number(p.precio),
    ganancia: Number(p.precio) - Number(p.costo),
    margen:
      Number(p.precio) > 0
        ? Math.round(((Number(p.precio) - Number(p.costo)) / Number(p.precio)) * 100)
        : 0,
  }))
}

export async function createProducto(data: {
  nombre: string
  costo: number
  precio: number
}): Promise<Producto> {
  const { data: created, error } = await supabaseServer
    .from('productos')
    .insert(data)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return created as Producto
}

export async function updateProducto(
  id: string,
  data: { nombre?: string; costo?: number; precio?: number },
): Promise<Producto> {
  const { data: updated, error } = await supabaseServer
    .from('productos')
    .update(data)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return updated as Producto
}

export async function deleteProducto(id: string): Promise<void> {
  const { error } = await supabaseServer
    .from('productos')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
}

// ── Modificaciones ────────────────────────────────────────────────────────────

export async function getModificaciones(): Promise<Modificacion[]> {
  const { data, error } = await supabaseServer
    .from('modificaciones')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []).map((m: Modificacion) => ({
    ...m,
    costo_adicional: Number(m.costo_adicional),
    precio_adicional: Number(m.precio_adicional),
  }))
}

export async function createModificacion(data: {
  nombre: string
  costo_adicional: number
  precio_adicional: number
}): Promise<Modificacion> {
  const { data: created, error } = await supabaseServer
    .from('modificaciones')
    .insert(data)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return created as Modificacion
}

export async function updateModificacion(
  id: string,
  data: { nombre?: string; costo_adicional?: number; precio_adicional?: number },
): Promise<Modificacion> {
  const { data: updated, error } = await supabaseServer
    .from('modificaciones')
    .update(data)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return updated as Modificacion
}

export async function deleteModificacion(id: string): Promise<void> {
  const { error } = await supabaseServer
    .from('modificaciones')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
}
