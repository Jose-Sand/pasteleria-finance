import { getProductos, getModificaciones, getTransaccionesByPeriod } from '@/lib/queries'
import { VentaForm } from '@/components/VentaForm'
import { TransactionList } from '@/components/TransactionList'

export const metadata = {
  title: 'Ventas | Pastelería Finanzas',
}

export default async function VentasPage() {
  const [productos, modificaciones, todasHoy] = await Promise.all([
    getProductos(),
    getModificaciones(),
    getTransaccionesByPeriod('day'),
  ])

  const ventasHoy = todasHoy.filter((t) => t.tipo === 'venta')

  return (
    <main className="min-h-screen bg-fondo py-6 px-4 md:px-8">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-marron leading-tight">💰 Registrar venta</h1>
          <p className="text-gray-400 text-sm mt-1">
            Selecciona el producto y las modificaciones del cliente
          </p>
        </div>

        {/* Main layout: form left, recent sales right */}
        <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">

          {/* Form */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-[#F0E8DF]">
            <VentaForm productos={productos} modificaciones={modificaciones} />
          </div>

          {/* Today's sales */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                Ventas de hoy
              </h2>
              <span className="text-xs text-gray-400 bg-white border border-[#F0E8DF] px-2 py-1 rounded-full">
                {ventasHoy.length} registradas
              </span>
            </div>

            <TransactionList transacciones={ventasHoy} />
          </div>
        </div>
      </div>
    </main>
  )
}
