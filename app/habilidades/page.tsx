import type { Metadata } from 'next';
import Link from 'next/link';
import AbilityExplorer from '@/components/AbilityExplorer';
import { getAbilitySummaries } from '@/services/referenceData';

export const revalidate = 604800;

export const metadata: Metadata = {
  title: 'Habilidades Pokémon: qué hace cada habilidad',
  description:
    'Listado completo de habilidades Pokémon con su nombre en español, qué efecto tienen, en qué generación aparecieron y qué Pokémon pueden tenerlas.',
  alternates: { canonical: '/habilidades' },
};

interface AbilitiesPageProps {
  searchParams: Promise<{ q?: string | string[] }>;
}

export default async function AbilitiesPage({ searchParams }: AbilitiesPageProps) {
  const [{ q }, abilities] = await Promise.all([
    searchParams,
    Promise.resolve(getAbilitySummaries()),
  ]);
  const rawQuery = Array.isArray(q) ? q[0] : q;
  const initialQuery = (rawQuery ?? '').slice(0, 80);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-red-600">
              Referencia
            </p>
            <h1 className="mt-2 text-4xl font-black text-gray-900">
              Habilidades Pokémon
            </h1>
            <p className="mt-2 max-w-2xl text-gray-600">
              Consulta qué hace cada habilidad, cómo se llama en español, en qué
              juegos se describe así y qué Pokémon pueden tenerla.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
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

        <AbilityExplorer
          abilities={abilities}
          initialQuery={initialQuery}
        />
      </div>
    </div>
  );
}
