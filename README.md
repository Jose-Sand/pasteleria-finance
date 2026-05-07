# 🎂 Pastelería Finanzas

Aplicación web de gestión financiera para pastelerías. Registra ventas y gastos, visualiza métricas por período y analiza tendencias con gráficos semanales.

## Stack

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS 4**
- **Supabase** (PostgreSQL)

---

## 1. Configurar Supabase

1. Ve a [supabase.com](https://supabase.com) y crea una cuenta / proyecto.
2. En el panel del proyecto, ve a **SQL Editor** y ejecuta:

```sql
CREATE TABLE transacciones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tipo TEXT NOT NULL CHECK (tipo IN ('venta', 'gasto')),
  monto NUMERIC(12,2) NOT NULL,
  descripcion TEXT NOT NULL,
  categoria TEXT,
  fecha DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_transacciones_fecha ON transacciones(fecha);
CREATE INDEX idx_transacciones_tipo ON transacciones(tipo);
```

3. En **Project Settings → API**, copia:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 2. Variables de entorno

Crea el archivo `.env.local` en la raíz del proyecto (ya existe una plantilla):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 3. Correr localmente

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

---

## Estructura del proyecto

```
app/
  page.tsx              # Dashboard principal (Server Component)
  layout.tsx            # Layout con fuentes Google
  actions.ts            # Server Actions (crear / eliminar)
  globals.css           # Tema Tailwind + fuentes
  api/
    transacciones/
      route.ts          # GET (listar) · POST (crear)
      [id]/route.ts     # DELETE (eliminar)
components/
  MetricCard.tsx        # Tarjeta de métrica con ícono
  TransactionForm.tsx   # Formulario venta / gasto
  TransactionList.tsx   # Historial con paginación y eliminación
  WeeklyChart.tsx       # Gráfico barras últimos 7 días (solo CSS)
  PeriodTabs.tsx        # Selector Hoy / Esta semana / Este mes
lib/
  supabase.ts           # Cliente Supabase (server + client)
  queries.ts            # Funciones de consulta reutilizables
  utils.ts              # Formato COP, fechas, helpers
types/
  index.ts              # Tipos: Transaccion, Periodo, Categoria
```

---

## API REST

| Método   | Ruta                          | Descripción                         |
|----------|-------------------------------|-------------------------------------|
| `GET`    | `/api/transacciones?period=day\|week\|month` | Listar transacciones |
| `POST`   | `/api/transacciones`          | Crear transacción                   |
| `DELETE` | `/api/transacciones/:id`      | Eliminar transacción                |

### Ejemplo POST

```json
{
  "tipo": "venta",
  "monto": 25000,
  "descripcion": "Torta de chocolate",
  "fecha": "2026-05-03"
}
```

---

## Deploy en Vercel

1. Conecta el repositorio en [vercel.com](https://vercel.com).
2. Agrega las variables de entorno en **Settings → Environment Variables**.
3. Deploy automático en cada push a `main`.
