import type { Metadata } from 'next';
import Link from 'next/link';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import SiteHeader from '@/components/SiteHeader';
import MobileNav from '@/components/MobileNav';
import PokemonTeam from '@/components/PokemonTeam';
import { AccountProvider } from '@/components/AccountProvider';
import ServiceWorkerRegistration from '@/components/ServiceWorkerRegistration';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { getSiteUrl } from '@/lib/site';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: 'Pokédex + Guías | Completa todos los juegos Pokémon',
    template: '%s | Pokédex + Guías',
  },
  description:
    'Pokédex completa y guías paso a paso para completar todos los juegos principales de Pokémon: gimnasios, ligas, legendarios y checklist de cada región.',
  keywords: [
    'Pokédex',
    'guías Pokémon',
    'completar Pokémon',
    'legendarios',
    'gimnasios',
    'Pokédex Nacional',
  ],
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    siteName: 'Pokédex + Guías',
    title: 'Pokédex + Guías | Completa todos los juegos Pokémon',
    description:
      'Guías paso a paso, checklist de Pokédex y consejos para todos los juegos principales de Pokémon.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('pokedex:theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light';}catch(e){}})();`,
          }}
        />
        <AccountProvider>
          <SiteHeader />
          <main className="pb-20 lg:pb-0">{children}</main>
          <footer className="border-t border-gray-200 bg-white px-4 pb-24 pt-8 text-center text-sm text-gray-500 lg:pb-8">
            <p>
              Proyecto fan sin afiliación con Nintendo, Game Freak o The Pokémon
              Company.
            </p>
            <p className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-bold">
              <Link href="/habilidades" className="text-gray-600 hover:text-red-600">
                Habilidades
              </Link>
              <span className="text-gray-300">·</span>
              <Link href="/movimientos" className="text-gray-600 hover:text-red-600">
                Movimientos
              </Link>
              <span className="text-gray-300">·</span>
              <Link href="/mt" className="text-gray-600 hover:text-red-600">
                MT, MO y DT
              </Link>
              <span className="text-gray-300">·</span>
              <Link href="/objetos" className="text-gray-600 hover:text-red-600">
                Objetos
              </Link>
              <span className="text-gray-300">·</span>
              <Link href="/buscar" className="text-gray-600 hover:text-red-600">
                Búsqueda global
              </Link>
            </p>
            <p className="mt-1">
              Datos de Pokémon: PokeAPI. Ubicaciones de objetos: PokeDB.
              Ubicaciones de MT/MO/DT: Bulbapedia (CC BY-NC-SA 2.5). Datos de
              Cobbleverse (spawns, MT y objetos): Cobblemon 1.8.4 (MPL-2.0).
              Insignias de Cobbleverse: LUMYVERSE (CC BY-NC-ND 4.0). Guías
              elaboradas a partir de la información pública de los juegos.
            </p>
          </footer>
          <PokemonTeam />
          <MobileNav />
          <ServiceWorkerRegistration />
          <Analytics />
          <SpeedInsights />
        </AccountProvider>
      </body>
    </html>
  );
}
