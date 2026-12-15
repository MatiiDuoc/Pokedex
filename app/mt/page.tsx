import type { Metadata } from 'next';
import Link from 'next/link';
import { Disc3, Search } from 'lucide-react';
import { getGameBySlug } from '@/data/games';
import {
  MACHINE_KIND_DESCRIPTIONS,
  MACHINE_KIND_LABELS,
} from '@/lib/reference';
import {
  getLegendsArceusMoveShopMoves,
  getMachineGameSummaries,
} from '@/services/referenceData';

export const revalidate = 604800;

export const metadata: Metadata = {
  title: 'MT, MO y DT Pokémon: qué hace cada máquina y Pokémon compatibles',
  description:
    'Consulta las Máquinas Técnicas (MT), Máquinas Ocultas (MO) y Discos Técnicos (DT) de cada juego Pokémon: movimiento que enseñan, efecto, potencia y todos los Pokémon compatibles.',
  alternates: { canonical: '/mt' },
};

export default function MachinesIndexPage() {
  const summaries = getMachineGameSummaries();
  const moveShopCount = getLegendsArceusMoveShopMoves().length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-red-600">
              Referencia
            </p>
            <h1 className="mt-2 text-4xl font-black text-gray-900">
              MT, MO y DT
            </h1>
            <p className="mt-2 max-w-3xl text-gray-600">
              Elige un juego para consultar todas sus máquinas, el movimiento
              que enseña cada una, qué hace y los Pokémon compatibles. También
              puedes buscar directamente por número, movimiento o Pokémon.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/habilidades"
              className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-gray-700 shadow-sm transition hover:bg-gray-50"
            >
              Habilidades
            </Link>
            <Link
              href="/objetos"
              className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-gray-700 shadow-sm transition hover:bg-gray-50"
            >
              Objetos
            </Link>
          </div>
        </div>

        <div className="mb-8 grid gap-3 sm:grid-cols-3">
          {(['tm', 'hm', 'tr'] as const).map((kind) => (
            <div
              key={kind}
              className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <span className="inline-flex items-center gap-2 text-sm font-black text-gray-900">
                <Disc3 className="h-4 w-4 text-red-600" />
                {MACHINE_KIND_LABELS[kind]}
              </span>
              <p className="mt-1 text-xs leading-relaxed text-gray-600">
                {MACHINE_KIND_DESCRIPTIONS[kind]}
              </p>
            </div>
          ))}
        </div>

        <section>
          <h2 className="text-2xl font-black text-gray-900">
            Elige tu juego ({summaries.length})
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Cada juego tiene su propio listado de MT, MO y DT, con los
            movimientos y la compatibilidad que le corresponden.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {summaries.map(({ game, machineCount }) => {
              const guide = getGameBySlug(game.slug);
              return (
                <Link
                  key={game.slug}
                  href={`/mt/${game.slug}`}
                  className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-red-200 hover:shadow-md"
                >
                  <div
                    className={`h-1.5 bg-gradient-to-r ${
                      guide?.accent ?? 'from-red-500 to-orange-500'
                    }`}
                  />
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-black text-gray-900">
                        {game.shortTitle}
                      </h3>
                      <span className="flex-none rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-600">
                        Gen {game.generation}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {game.title}
                    </p>
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-red-600">
                      <Search className="h-3.5 w-3.5" />
                      {game.slug === 'legends-arceus'
                        ? `Sin MT · Move Shop (${moveShopCount} movimientos) →`
                        : machineCount > 0
                          ? `${machineCount} máquinas · ver compatibles →`
                          : 'Ver información del juego →'}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
