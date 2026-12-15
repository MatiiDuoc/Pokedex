import { NextResponse } from 'next/server';
import { getMachineGameBySlug } from '@/lib/reference-games';
import {
  getMachineCompatibleForGame,
  searchMachineSlugsByPokemon,
} from '@/services/referenceData';

export const runtime = 'nodejs';

interface MachineApiProps {
  params: Promise<{ juego: string }>;
}

export async function GET(request: Request, { params }: MachineApiProps) {
  const { juego } = await params;
  const game = getMachineGameBySlug(juego);
  if (!game) {
    return NextResponse.json({ error: 'Juego no encontrado' }, { status: 404 });
  }

  const url = new URL(request.url);
  const machineSlug = url.searchParams.get('maquina');
  if (machineSlug) {
    if (!/^[a-z0-9-]+$/.test(machineSlug)) {
      return NextResponse.json({ error: 'Máquina inválida' }, { status: 400 });
    }
    const compatible = getMachineCompatibleForGame(game, machineSlug);
    if (!compatible) {
      return NextResponse.json(
        { error: 'Máquina no encontrada' },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { compatible },
      {
        headers: {
          'Cache-Control':
            'public, s-maxage=604800, stale-while-revalidate=2592000',
        },
      }
    );
  }

  const pokemonQuery = url.searchParams.get('pokemon');
  if (pokemonQuery) {
    const slugs = searchMachineSlugsByPokemon(
      game,
      pokemonQuery.slice(0, 40)
    );
    return NextResponse.json(
      { slugs },
      {
        headers: {
          'Cache-Control':
            'public, s-maxage=604800, stale-while-revalidate=2592000',
        },
      }
    );
  }

  return NextResponse.json(
    { error: 'Falta el parámetro maquina o pokemon' },
    { status: 400 }
  );
}
