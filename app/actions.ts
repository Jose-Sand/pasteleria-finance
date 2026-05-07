'use server'

import { revalidatePath } from 'next/cache'
import { createTransaccion, deleteTransaccion, marcarTransaccionPagada } from '@/lib/queries'
import { todayISO } from '@/lib/utils'

export async function crearTransaccion(formData: FormData) {
  const tipo = formData.get('tipo') as 'venta' | 'gasto'
  const montoRaw = formData.get('monto') as string
  const costoRaw = formData.get('costo') as string
  const descripcion = (formData.get('descripcion') as string)?.trim()
  const categoria = (formData.get('categoria') as string) || null
  const estadoRaw = formData.get('estado') as string | null

  if (!tipo || !descripcion) throw new Error('Faltan campos requeridos')

  const monto = parseFloat(montoRaw)
  if (isNaN(monto) || monto <= 0) throw new Error('Monto inválido')

  const costo = parseFloat(costoRaw) || 0
  const estado = estadoRaw === 'pendiente' ? 'pendiente' : 'pagado'

  await createTransaccion({
    tipo,
    monto,
    costo,
    estado,
    descripcion,
    categoria: categoria || null,
    fecha: todayISO(),
  })

  revalidatePath('/')
  revalidatePath('/ventas')
}

export async function eliminarTransaccion(id: string) {
  if (!id) throw new Error('ID requerido')
  await deleteTransaccion(id)
  revalidatePath('/')
  revalidatePath('/ventas')
}

export async function marcarPagado(id: string) {
  if (!id) throw new Error('ID requerido')
  await marcarTransaccionPagada(id)
  revalidatePath('/')
  revalidatePath('/ventas')
}
