import type { Metadata } from 'next';
import Link from 'next/link';
import MoveExplorer from '@/components/MoveExplorer';
import { getMoveSummaries } from '@/services/referenceData';

export const revalidate = 604800;

export const metadata: Metadata = {
  title: 'Movimientos Pokémon: qué hace cada movimiento',
  description:
    'Listado completo de movimientos Pokémon con su tipo, categoría, potencia, precisión, PP, efecto y los Pokémon que lo aprenden en cada juego.',
  alternates: { canonical: '/movimientos' },
};

interface MovesPageProps {
  searchParams: Promise<{ q?: string | string[] }>;
}

export default async function MovesPage({ searchParams }: MovesPageProps) {
  const [{ q }, moves] = await Promise.all([
    searchParams,
    Promise.resolve(getMoveSummaries()),
  ]);
  const rawQuery = Array.isArray(q) ? q[0] : q;
  const initialQuery = (rawQuery ?? '').slice(0, 80);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-orange-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-red-600">
              Referencia
            </p>
            <h1 className="mt-2 text-4xl font-black text-gray-900">
              Movimientos Pokémon
            </h1>
            <p className="mt-2 max-w-3xl text-gray-600">
              Consulta qué hace cada movimiento, su tipo, potencia, precisión y
              PP, y en qué juegos lo aprenden los Pokémon.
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
              href="/mt"
              className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-gray-700 shadow-sm transition hover:bg-gray-50"
            >
              MT y MO
            </Link>
            <Link
              href="/objetos"
              className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-gray-700 shadow-sm transition hover:bg-gray-50"
            >
              Objetos
            </Link>
          </div>
        </div>

        <MoveExplorer moves={moves} initialQuery={initialQuery} />
      </div>
    </div>
  );
}
