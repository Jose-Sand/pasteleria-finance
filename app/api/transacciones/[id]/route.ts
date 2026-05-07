import { NextRequest, NextResponse } from 'next/server'
import { deleteTransaccion } from '@/lib/queries'

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 })

    await deleteTransaccion(id)
    return new NextResponse(null, { status: 204 })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Error interno' },
      { status: 500 },
    )
  }
}
