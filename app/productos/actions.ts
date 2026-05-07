'use server'

import { revalidatePath } from 'next/cache'
import {
  createProducto, updateProducto, deleteProducto,
  createModificacion, updateModificacion, deleteModificacion,
} from '@/lib/queries'

export async function crearProducto(formData: FormData) {
  const nombre = (formData.get('nombre') as string)?.trim()
  const costo = parseFloat(formData.get('costo') as string)
  const precio = parseFloat(formData.get('precio') as string)

  if (!nombre) throw new Error('El nombre es requerido')
  if (isNaN(costo) || costo < 0) throw new Error('Costo inválido')
  if (isNaN(precio) || precio <= 0) throw new Error('Precio inválido')
  if (precio < costo) throw new Error('El precio no puede ser menor al costo')

  await createProducto({ nombre, costo, precio })
  revalidatePath('/productos')
}

export async function editarProducto(id: string, formData: FormData) {
  const nombre = (formData.get('nombre') as string)?.trim()
  const costo = parseFloat(formData.get('costo') as string)
  const precio = parseFloat(formData.get('precio') as string)

  if (!nombre) throw new Error('El nombre es requerido')
  if (isNaN(costo) || costo < 0) throw new Error('Costo inválido')
  if (isNaN(precio) || precio <= 0) throw new Error('Precio inválido')
  if (precio < costo) throw new Error('El precio no puede ser menor al costo')

  await updateProducto(id, { nombre, costo, precio })
  revalidatePath('/productos')
}

export async function eliminarProducto(id: string) {
  if (!id) throw new Error('ID requerido')
  await deleteProducto(id)
  revalidatePath('/productos')
}

// ── Modificaciones ────────────────────────────────────────────────────────────

export async function crearModificacion(formData: FormData) {
  const nombre = (formData.get('nombre') as string)?.trim()
  const costo_adicional = parseFloat(formData.get('costo_adicional') as string)
  const precio_adicional = parseFloat(formData.get('precio_adicional') as string)

  if (!nombre) throw new Error('El nombre es requerido')
  if (isNaN(costo_adicional) || costo_adicional < 0) throw new Error('Costo adicional inválido')
  if (isNaN(precio_adicional) || precio_adicional < 0) throw new Error('Precio adicional inválido')

  await createModificacion({ nombre, costo_adicional, precio_adicional })
  revalidatePath('/productos')
}

export async function editarModificacion(id: string, formData: FormData) {
  const nombre = (formData.get('nombre') as string)?.trim()
  const costo_adicional = parseFloat(formData.get('costo_adicional') as string)
  const precio_adicional = parseFloat(formData.get('precio_adicional') as string)

  if (!nombre) throw new Error('El nombre es requerido')
  if (isNaN(costo_adicional) || costo_adicional < 0) throw new Error('Costo adicional inválido')
  if (isNaN(precio_adicional) || precio_adicional < 0) throw new Error('Precio adicional inválido')

  await updateModificacion(id, { nombre, costo_adicional, precio_adicional })
  revalidatePath('/productos')
}

export async function eliminarModificacion(id: string) {
  if (!id) throw new Error('ID requerido')
  await deleteModificacion(id)
  revalidatePath('/productos')
}
