import { NextRequest, NextResponse } from 'next/server'
import { getTransaccionesByPeriod, createTransaccion } from '@/lib/queries'
import { todayISO } from '@/lib/utils'
import type { Periodo } from '@/types'

const VALID_PERIODS: Periodo[] = ['day', 'week', 'month']

export async function GET(req: NextRequest) {
  const period = req.nextUrl.searchParams.get('period') as Periodo
  const safePeriod: Periodo = VALID_PERIODS.includes(period) ? period : 'day'

  try {
    const data = await getTransaccionesByPeriod(safePeriod)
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
    const { tipo, monto, descripcion, categoria, fecha } = body

    if (!tipo || !monto || !descripcion) {
      return NextResponse.json({ error: 'tipo, monto y descripcion son requeridos' }, { status: 400 })
    }

    if (!['venta', 'gasto'].includes(tipo)) {
      return NextResponse.json({ error: 'tipo debe ser "venta" o "gasto"' }, { status: 400 })
    }

    const data = await createTransaccion({
      tipo,
      monto: Number(monto),
      descripcion,
      categoria: categoria || null,
      fecha: fecha || todayISO(),
    })

    return NextResponse.json(data, { status: 201 })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Error interno' },
      { status: 500 },
    )
  }
}
