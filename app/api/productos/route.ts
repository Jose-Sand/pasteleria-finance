import { NextRequest, NextResponse } from 'next/server'
import { getProductos, createProducto } from '@/lib/queries'

export async function GET() {
  try {
    const data = await getProductos()
    return NextResponse.json(data)
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Error interno' },
      { status: 500 },
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { nombre, costo, precio } = body

    if (!nombre || costo == null || precio == null) {
      return NextResponse.json(
        { error: 'nombre, costo y precio son requeridos' },
        { status: 400 },
      )
    }

    const data = await createProducto({
      nombre,
      costo: Number(costo),
      precio: Number(precio),
    })
    return NextResponse.json(data, { status: 201 })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Error interno' },
      { status: 500 },
    )
  }
}
