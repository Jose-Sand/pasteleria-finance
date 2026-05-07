export type Periodo = 'day' | 'week' | 'month'

export type TipoTransaccion = 'venta' | 'gasto'

export type Categoria =
  | 'Ingredientes'
  | 'Empaques'
  | 'Servicios'
  | 'Personal'
  | 'Equipos'
  | 'Otro'

export type EstadoTransaccion = 'pagado' | 'pendiente'

export interface Transaccion {
  id: string
  tipo: TipoTransaccion
  monto: number
  costo: number
  estado: EstadoTransaccion
  descripcion: string
  categoria: string | null
  fecha: string
  created_at: string
}

export interface Metricas {
  ventas: number
  gastos: number
  costoVentas: number
  neta: number
  porCobrar: number
  count: number
}

export interface DayStats {
  fecha: string
  ventas: number
  gastos: number
}

export const CATEGORIAS: Categoria[] = [
  'Ingredientes',
  'Empaques',
  'Servicios',
  'Personal',
  'Equipos',
  'Otro',
]

export interface Producto {
  id: string
  nombre: string
  costo: number
  precio: number
  created_at: string
}

export interface ProductoConMargen extends Producto {
  ganancia: number
  margen: number // porcentaje
}

export interface Modificacion {
  id: string
  nombre: string
  costo_adicional: number
  precio_adicional: number
  created_at: string
}
