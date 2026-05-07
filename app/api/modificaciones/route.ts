import { NextRequest, NextResponse } from 'next/server'
import { getModificaciones, createModificacion } from '@/lib/queries'

export async function GET() {
  try {
    const data = await getModificaciones()
    return NextResponse.json(data)
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Error interno' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { nombre, costo_adicional, precio_adicional } = await req.json()
    if (!nombre) return NextResponse.json({ error: 'nombre es requerido' }, { status: 400 })

    const data = await createModificacion({
      nombre,
      costo_adicional: Number(costo_adicional ?? 0),
      precio_adicional: Number(precio_adicional ?? 0),
    })
    return NextResponse.json(data, { status: 201 })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Error interno' }, { status: 500 })
  }
}
