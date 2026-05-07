import type { Metadata } from 'next'
import { Playfair_Display, Lato } from 'next/font/google'
import { Suspense } from 'react'
import { Nav } from '@/components/Nav'
import './globals.css'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

const lato = Lato({
  subsets: ['latin'],
  weight: ['300', '400', '700'],
  variable: '--font-lato',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Pastelería Finanzas',
  description: 'Control de ventas y gastos para tu pastelería',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${playfair.variable} ${lato.variable} antialiased`}>
      <body>
        <Suspense>
          <Nav />
          {children}
        </Suspense>
      </body>
    </html>
  )
}
