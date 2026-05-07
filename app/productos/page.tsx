import { getProductos, getModificaciones } from '@/lib/queries'
import { formatCOP } from '@/lib/utils'
import { CatalogTabs } from '@/components/CatalogTabs'

export const metadata = {
  title: 'Productos | Pastelería Finanzas',
}

export default async function ProductosPage() {
  const [productos, modificaciones] = await Promise.all([
    getProductos(),
    getModificaciones(),
  ])

  const totalProductos = productos.length
  const margenPromedio =
    totalProductos > 0
      ? Math.round(productos.reduce((sum, p) => sum + p.margen, 0) / totalProductos)
      : 0
  const masRentable = productos.reduce<(typeof productos)[0] | null>(
    (best, p) => (!best || p.margen > best.margen ? p : best),
    null,
  )

  return (
    <main className="min-h-screen bg-fondo py-6 px-4 md:px-8">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-marron leading-tight">🍰 Catálogo</h1>
          <p className="text-gray-400 text-sm mt-1">
            Gestiona productos y las modificaciones que ofrecen tus clientes
          </p>
        </div>

        {/* Summary cards */}
        {totalProductos > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl p-4 border border-[#F0E8DF] shadow-sm">
              <p className="text-xs text-gray-400 uppercase tracking-wide">Total productos</p>
              <p className="text-2xl font-bold text-marron mt-1">{totalProductos}</p>
            </div>
            <div className="bg-white rounded-xl p-4 border border-[#F0E8DF] shadow-sm">
              <p className="text-xs text-gray-400 uppercase tracking-wide">Margen promedio</p>
              <p
                className={`text-2xl font-bold mt-1 ${margenPromedio >= 30 ? 'text-green-600' : margenPromedio >= 15 ? 'text-yellow-600' : 'text-red-500'}`}
              >
                {margenPromedio}%
              </p>
            </div>
            {masRentable && (
              <div className="bg-white rounded-xl p-4 border border-[#F0E8DF] shadow-sm col-span-2 md:col-span-1">
                <p className="text-xs text-gray-400 uppercase tracking-wide">Más rentable</p>
                <p className="text-base font-bold text-marron mt-1 leading-snug break-words">{masRentable.nombre}</p>
                <p className="text-xs text-green-600 font-medium">
                  +{formatCOP(masRentable.ganancia)} / unidad
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tabs: Productos / Modificaciones */}
        <CatalogTabs productos={productos} modificaciones={modificaciones} />
      </div>
    </main>
  )
}
