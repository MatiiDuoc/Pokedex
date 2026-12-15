import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import MachineExplorer, {
  type MachineGameOption,
} from '@/components/MachineExplorer';
import MoveShopExplorer from '@/components/MoveShopExplorer';
import { getGameBySlug } from '@/data/games';
import {
  MACHINE_GAMES,
  getMachineGameBySlug,
} from '@/lib/reference-games';
import {
  getLegendsArceusMoveShopMoves,
  getMachineGameSummaries,
  getMachinesForGame,
  getMachinesForGameSlim,
} from '@/services/referenceData';

export const revalidate = 604800;

interface MachineGamePageProps {
  params: Promise<{ juego: string }>;
}

export function generateStaticParams() {
  return MACHINE_GAMES.map((game) => ({ juego: game.slug }));
}

export async function generateMetadata({
  params,
}: MachineGamePageProps): Promise<Metadata> {
  const { juego } = await params;
  const game = getMachineGameBySlug(juego);
  if (!game) return { title: 'Juego no encontrado' };

  if (game.slug === 'legends-arceus') {
    return {
      title: 'Leyendas: Arceus — Move Shop y movimientos por tutor (sin MT)',
      description:
        'Leyendas: Arceus no tiene MT ni MO: los movimientos se aprenden en el Move Shop del Training Grounds. Consulta los movimientos disponibles y los Pokémon compatibles.',
      alternates: { canonical: `/mt/${game.slug}` },
    };
  }

  const title = `${game.shortTitle}: MT, MO y DT y Pokémon compatibles`;
  return {
    title,
    description: `Listado de MT, MO y DT de ${game.title}: movimiento que enseña cada máquina, dónde se consigue, efecto, potencia, precisión y Pokémon compatibles.`,
    alternates: { canonical: `/mt/${game.slug}` },
  };
}

export default async function MachineGamePage({
  params,
}: MachineGamePageProps) {
  const { juego } = await params;
  const game = getMachineGameBySlug(juego);
  if (!game) notFound();

  const machineCount = getMachinesForGame(game).length;
  const machines = getMachinesForGameSlim(game);
  const isMoveShop = game.slug === 'legends-arceus';
  const moveShopMoves = isMoveShop ? getLegendsArceusMoveShopMoves() : [];
  const gameOptions: MachineGameOption[] = getMachineGameSummaries().map(
    (summary) => ({
      slug: summary.game.slug,
      label: summary.game.shortTitle,
      generation: summary.game.generation,
      machineCount: summary.machineCount,
    })
  );
  const guide = getGameBySlug(game.slug);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <nav aria-label="Migas de pan" className="mb-4 text-sm text-gray-500">
          <Link href="/mt" className="font-semibold hover:text-red-600">
            MT, MO y DT
          </Link>
          <span className="mx-2 text-gray-300">/</span>
          <span className="font-semibold text-gray-800">{game.shortTitle}</span>
        </nav>

        <header
          className={`relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br ${
            guide?.accent ?? 'from-red-600 to-orange-500'
          } p-6 text-white shadow-xl sm:p-8`}
        >
          <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-white/15 blur-2xl" />
          <div className="relative">
            <p className="text-xs font-black uppercase tracking-widest text-white/80">
              Gen {game.generation} · {game.region}
            </p>
            <h1 className="mt-1 text-3xl font-black sm:text-4xl">
              {isMoveShop
                ? `Move Shop de ${game.shortTitle}`
                : `MT, MO y DT de ${game.shortTitle}`}
            </h1>
            <p className="mt-1 text-sm font-semibold text-white/80">
              {game.title}
            </p>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/90">
              {isMoveShop
                ? `Leyendas: Arceus no tiene MT ni MO. Los movimientos se enseñan en el Move Shop del Training Grounds (Zisu), en la Aldea Jubileo, a cambio de dinero. Aquí tienes los ${moveShopMoves.length} movimientos disponibles y todos los Pokémon compatibles.`
                : game.slug === 'cobbleverse'
                  ? `Consulta las ${machineCount} MT de Cobblemon 1.8.4 (Cobbleverse), su receta en la Máquina de MT, cómo se desbloquean y todos los Pokémon compatibles. Las recetas pueden variar con addons del modpack.`
                  : machineCount > 0
                    ? `Consulta las ${machineCount} máquinas de este juego, dónde se consiguen, el movimiento que enseña cada una y todos los Pokémon compatibles. Escribe el nombre de un Pokémon para ver qué MT puede aprender.`
                    : 'Este juego no tiene máquinas registradas en la base de datos de PokeAPI.'}
            </p>
          </div>
        </header>

        {isMoveShop ? (
          <>
            <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
              <strong>¿Y las MT?</strong> Leyendas: Arceus es el único juego
              principal sin Máquinas Técnicas ni Máquinas Ocultas. En su lugar,
              Zisu atiende el <strong>Move Shop</strong> en el Training Grounds
              (Cuartel de la Galaxia, Aldea Jubileo): ahí puedes enseñar estos
              movimientos a tus Pokémon a cambio de dinero. Algunos movimientos
              requieren progresar en la historia o disponer de una Semilla de
              Maestría para desbloquear sus estilos Ágil y Fuerte.
            </div>
            <MoveShopExplorer moves={moveShopMoves} />
          </>
        ) : (
          <MachineExplorer game={game} games={gameOptions} machines={machines} />
        )}
      </div>
    </div>
  );
}
