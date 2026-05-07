'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [
  { href: '/', label: 'Dashboard', icon: '📊' },
  { href: '/ventas', label: 'Ventas', icon: '💰' },
  { href: '/productos', label: 'Catálogo', icon: '🍰' },
]

export function Nav() {
  const pathname = usePathname()

  return (
    <nav className="bg-white border-b border-[#F0E8DF] px-4 md:px-8">
      <div className="max-w-5xl mx-auto flex items-center gap-1 h-14">
        <span className="text-marron font-bold text-lg mr-4 hidden sm:block">🎂</span>
        {LINKS.map((link) => {
          const active = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-cream text-marron'
                  : 'text-gray-500 hover:text-marron hover:bg-cream'
              }`}
            >
              <span aria-hidden>{link.icon}</span>
              {link.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
