import { NextResponse } from 'next/server';
import { getMachineGameBySlug } from '@/lib/reference-games';
import { getMoveBySlug, getMoveLearners } from '@/services/referenceData';

export const runtime = 'nodejs';

interface MoveLearnersRouteProps {
  params: Promise<{ slug: string }>;
}

export async function GET(
  request: Request,
  { params }: MoveLearnersRouteProps
) {
  const { slug } = await params;
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: 'Movimiento inválido' }, { status: 400 });
  }
  const move = getMoveBySlug(slug);
  if (!move) {
    return NextResponse.json(
      { error: 'Movimiento no encontrado' },
      { status: 404 }
    );
  }

  const gameSlug = new URL(request.url).searchParams.get('juego');
  if (!gameSlug) {
    return NextResponse.json({ error: 'Falta el juego' }, { status: 400 });
  }
  const game = getMachineGameBySlug(gameSlug);
  if (!game) {
    return NextResponse.json({ error: 'Juego inválido' }, { status: 404 });
  }

  const data = getMoveLearners(move.slug, game);
  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'public, s-maxage=604800, stale-while-revalidate=2592000',
    },
  });
}
