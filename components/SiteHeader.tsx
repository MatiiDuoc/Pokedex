'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Disc3, Menu, Package, Search, Sparkles, X, Zap } from 'lucide-react';
import { useAccount } from '@/components/AccountProvider';
import GlobalSearchAutocomplete from '@/components/GlobalSearchAutocomplete';
import ThemeToggle from '@/components/ThemeToggle';

const links = [
  { href: '/', label: 'Inicio' },
  { href: '/pokedex', label: 'Pokédex' },
  { href: '/guias', label: 'Guías' },
  { href: '/equipo', label: 'Equipo' },
  { href: '/shiny', label: 'Shiny' },
  { href: '/habilidades', label: 'Habilidades' },
  { href: '/movimientos', label: 'Movimientos' },
  { href: '/mt', label: 'MT/MO' },
  { href: '/objetos', label: 'Objetos' },
  { href: '/buscar', label: 'Buscar' },
  { href: '/cuenta', label: 'Cuenta' },
];

const mobileSections = [
  {
    title: 'Principal',
    links: [
      { href: '/', label: 'Inicio' },
      { href: '/pokedex', label: 'Pokédex' },
      { href: '/guias', label: 'Guías' },
      { href: '/equipo', label: 'Equipo' },
      { href: '/shiny', label: 'Shiny' },
      { href: '/comparar', label: 'Comparar Pokémon' },
      { href: '/pokedex/3d', label: 'Galería 3D' },
      { href: '/buscar', label: 'Buscar' },
      { href: '/cuenta', label: 'Cuenta' },
    ],
  },
];

const mobileReferenceLinks = [
  {
    href: '/habilidades',
    label: 'Habilidades',
    description: 'Qué hace cada habilidad y qué Pokémon la tienen',
    icon: Sparkles,
    color: 'bg-purple-100 text-purple-700',
  },
  {
    href: '/movimientos',
    label: 'Movimientos',
    description: 'Qué hace cada movimiento y quién lo aprende',
    icon: Zap,
    color: 'bg-orange-100 text-orange-700',
  },
  {
    href: '/mt',
    label: 'MT, MO y DT',
    description: 'Movimientos y Pokémon compatibles por juego',
    icon: Disc3,
    color: 'bg-red-100 text-red-700',
  },
  {
    href: '/objetos',
    label: 'Objetos',
    description: 'Efectos, precios y disponibilidad por juego',
    icon: Package,
    color: 'bg-amber-100 text-amber-700',
  },
];

function isLinkActive(pathname: string, href: string): boolean {
  return href === '/'
    ? pathname === '/'
    : pathname === href || pathname.startsWith(`${href}/`);
}

export default function SiteHeader() {
  const pathname = usePathname();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const {
    user,
    authLoading,
    logout,
    saving,
    syncError,
    registrationOpen,
  } = useAccount();

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              aria-label="Pokédex + Guías"
              className="flex min-w-0 flex-none items-center gap-2 text-lg font-black text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              <span
                className="relative flex h-9 w-9 flex-none items-center justify-center rounded-full bg-red-600"
                aria-hidden="true"
              >
                <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-gray-900" />
                <span className="relative h-4 w-4 rounded-full border-4 border-white bg-white">
                  <span className="absolute inset-0 m-auto h-1.5 w-1.5 rounded-full bg-gray-900" />
                </span>
              </span>
              <span className="hidden sm:inline">
                Pokédex<span className="text-red-600">+</span>Guías
              </span>
            </Link>

            <nav
              aria-label="Navegación principal"
              className="hidden min-w-0 items-center gap-0.5 lg:flex"
            >
              {links.map((link) => {
                const isActive = isLinkActive(pathname, link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={`whitespace-nowrap rounded-lg px-1.5 py-2 text-xs font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300 xl:px-2.5 xl:text-sm ${
                      isActive
                        ? 'bg-red-50 text-red-700'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex flex-none items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileSearchOpen((value) => !value)}
                aria-expanded={mobileSearchOpen}
                aria-label={
                  mobileSearchOpen ? 'Cerrar búsqueda' : 'Abrir búsqueda'
                }
                className="rounded-lg bg-gray-100 p-2 text-gray-600 transition hover:bg-gray-200 lg:hidden"
              >
                {mobileSearchOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-sidebar"
                aria-label="Abrir menú"
                className="rounded-lg bg-gray-100 p-2 text-gray-600 transition hover:bg-gray-200 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <ThemeToggle />
              {syncError && (
                <span
                  title={syncError}
                  aria-label={syncError}
                  className="hidden text-lg sm:inline"
                  role="status"
                >
                  ⚠️
                </span>
              )}
              {saving && !syncError && (
                <span
                  className="hidden items-center gap-1 text-[10px] font-bold text-amber-600 sm:inline-flex"
                  role="status"
                >
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
                  Guardando…
                </span>
              )}

              {authLoading ? (
                <span className="h-8 w-20 animate-pulse rounded-lg bg-gray-100" />
              ) : user ? (
                <>
                  <Link
                    href="/cuenta"
                    className="hidden max-w-[10rem] truncate text-sm font-bold text-gray-700 hover:text-red-600 sm:inline"
                  >
                    {user.displayName}
                  </Link>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-bold text-gray-700 transition hover:bg-gray-200"
                  >
                    Salir
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="rounded-lg bg-red-600 px-3 py-2 text-sm font-bold text-white transition hover:bg-red-700"
                  >
                    Entrar
                  </Link>
                  {registrationOpen && (
                    <Link
                      href="/registro"
                      className="hidden rounded-lg bg-gray-100 px-3 py-2 text-sm font-bold text-gray-700 transition hover:bg-gray-200 sm:inline"
                    >
                      Crear cuenta
                    </Link>
                  )}
                </>
              )}
            </div>
          </div>

          {mobileSearchOpen && (
            <div className="mt-2 lg:hidden">
              <GlobalSearchAutocomplete inputId="global-search-mobile" />
            </div>
          )}

          <div className="mt-2 hidden lg:block">
            <GlobalSearchAutocomplete />
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={closeMobileMenu}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          <aside
            id="mobile-sidebar"
            role="dialog"
            aria-modal="true"
            aria-label="Menú de navegación"
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
              <span className="text-base font-black text-gray-900">
                Pokédex<span className="text-red-600">+</span>Guías
              </span>
              <button
                type="button"
                onClick={closeMobileMenu}
                aria-label="Cerrar menú"
                className="rounded-lg bg-gray-100 p-2 text-gray-600 transition hover:bg-gray-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav
              aria-label="Menú lateral"
              className="flex-1 space-y-5 overflow-y-auto p-4"
            >
              <div>
                <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Referencia
                </p>
                <div className="space-y-1.5">
                  {mobileReferenceLinks.map((link) => {
                    const Icon = link.icon;
                    const isActive = isLinkActive(pathname, link.href);
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={closeMobileMenu}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${
                          isActive ? 'bg-red-50' : 'hover:bg-gray-50'
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 flex-none items-center justify-center rounded-lg ${link.color}`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <span
                            className={`block text-sm font-black ${
                              isActive ? 'text-red-700' : 'text-gray-900'
                            }`}
                          >
                            {link.label}
                          </span>
                          <span className="block text-[10px] leading-tight text-gray-500">
                            {link.description}
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {mobileSections.map((section) => (
                <div key={section.title}>
                  <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                    {section.title}
                  </p>
                  <div className="space-y-0.5">
                    {section.links.map((link) => {
                      const isActive = isLinkActive(pathname, link.href);
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={closeMobileMenu}
                          aria-current={isActive ? 'page' : undefined}
                          className={`block rounded-lg px-3 py-2 text-sm font-bold transition ${
                            isActive
                              ? 'bg-red-50 text-red-700'
                              : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                          }`}
                        >
                          {link.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
