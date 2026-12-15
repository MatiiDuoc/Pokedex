import { NextResponse } from 'next/server';
import { getItemGameBySlug } from '@/lib/reference-games';
import { getPokemonLearnset } from '@/services/referenceData';

export const runtime = 'nodejs';

interface LearnsetRouteProps {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: LearnsetRouteProps) {
  const { id: rawId } = await params;
  if (!/^\d+$/.test(rawId)) {
    return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
  }
  const id = Number.parseInt(rawId, 10);
  if (id < 1 || id > 1025) {
    return NextResponse.json(
      { error: 'Pokémon no encontrado' },
      { status: 404 }
    );
  }

  const gameSlug = new URL(request.url).searchParams.get('juego');
  if (!gameSlug) {
    return NextResponse.json({ error: 'Falta el juego' }, { status: 400 });
  }
  const game = getItemGameBySlug(gameSlug);
  if (!game) {
    return NextResponse.json({ error: 'Juego inválido' }, { status: 404 });
  }

  const data = getPokemonLearnset(id, game);
  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'public, s-maxage=604800, stale-while-revalidate=2592000',
    },
  });
}
