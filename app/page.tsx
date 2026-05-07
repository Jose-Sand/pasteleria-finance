import { Suspense } from 'react'
import { getMetricasByPeriod, getTransaccionesByPeriod, getUltimos7Dias } from '@/lib/queries'
import { formatCOP } from '@/lib/utils'
import { MetricCard } from '@/components/MetricCard'
import { TransactionList } from '@/components/TransactionList'
import { WeeklyChart } from '@/components/WeeklyChart'
import { PeriodTabs } from '@/components/PeriodTabs'
import type { Periodo } from '@/types'

interface PageProps {
  searchParams: Promise<{ period?: string }>
}

function MetricSkeleton() {
  return <div className="bg-white rounded-xl h-24 animate-pulse border border-[#F0E8DF]" />
}

export default async function Dashboard({ searchParams }: PageProps) {
  const { period = 'day' } = await searchParams
  const validPeriod = (['day', 'week', 'month'].includes(period) ? period : 'day') as Periodo

  const [metricas, transacciones, weeklyData] = await Promise.all([
    getMetricasByPeriod(validPeriod),
    getTransaccionesByPeriod(validPeriod),
    getUltimos7Dias(),
  ])

  const periodLabel =
    validPeriod === 'day' ? 'hoy' : validPeriod === 'week' ? 'esta semana' : 'este mes'

  return (
    <main className="min-h-screen bg-fondo py-6 px-4 md:px-8">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-marron leading-tight">
              🎂 Pastelería Finanzas
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Resumen de <span className="text-marron font-medium">{periodLabel}</span>
            </p>
          </div>
          <Suspense fallback={<div className="h-11 w-64 bg-cream rounded-xl animate-pulse" />}>
            <PeriodTabs />
          </Suspense>
        </div>

        {/* Metrics */}
        <Suspense
          fallback={
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => <MetricSkeleton key={i} />)}
            </div>
          }
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
            <MetricCard
              title="Total ventas"
              value={formatCOP(metricas.ventas)}
              icon="💰"
              trend="positive"
            />
            <MetricCard
              title="Costo inventario"
              value={formatCOP(metricas.costoVentas)}
              icon="📦"
              trend="negative"
              subtitle="Reinversión estimada"
            />
            <MetricCard
              title="Gastos operativos"
              value={formatCOP(metricas.gastos)}
              icon="🛒"
              trend="negative"
            />
            <MetricCard
              title="Ganancia neta"
              value={formatCOP(metricas.neta)}
              icon="📊"
              trend={metricas.neta >= 0 ? 'positive' : 'negative'}
              subtitle={metricas.neta >= 0 ? 'En positivo ✓' : 'En negativo ✗'}
            />
            <MetricCard
              title="Por cobrar"
              value={formatCOP(metricas.porCobrar)}
              icon="⏳"
              trend={metricas.porCobrar > 0 ? 'negative' : 'neutral'}
              subtitle={metricas.porCobrar > 0 ? 'Pedidos pendientes' : 'Sin pendientes'}
            />
            <MetricCard
              title="Transacciones"
              value={String(metricas.count)}
              icon="📝"
              trend="neutral"
            />
          </div>
        </Suspense>

        {/* Chart */}
        <WeeklyChart data={weeklyData} />

        {/* History */}
        <TransactionList transacciones={transacciones} />
      </div>
    </main>
  )
}
