# Pokédex + Guías

Aplicación web para consultar el Pokédex Nacional y seguir guías de los juegos
principales y spin-offs de Pokémon. Incluye cuentas, progreso sincronizado,
checklists por juego, guías paso a paso y visor 3D.

## Características

- **Inicio renovado** con hero, búsqueda global de Pokémon y guías,
  “Continúa tu aventura”, Pokémon del día, Pokémon destacados, selector de
  juego, legendarios destacados y resumen del equipo.
- **Pokédex Nacional** con las 1025 especies, búsqueda por nombre/número,
  filtros por generación, tipo, categoría especial (legendario, mítico,
  ultraente), habilidad (todas las habilidades en español, con enlace a su
  ficha) y estadística mínima, y **modo shiny** para ver la versión shiny de
  todos los Pokémon.
- **Página de detalle por Pokémon** (`/pokedex/[id]`) con artwork shiny,
  estadísticas, habilidades, entrada de la Pokédex, cadena de evolución,
  debilidades/resistencias, zonas de encuentro por versión, visor 3D, captura y
  SEO propio.
- **Team Builder** (`/equipo`) con los 6 huecos del equipo, arrastrar y soltar
  para reordenar, cobertura ofensiva, debilidades compartidas y sugerencias
  automáticas de Pokémon que cubren los huecos del equipo (pool ampliado a 65
  especies).
- **Equipo por juego** dentro de cada guía: equipo independiente por juego,
  búsqueda limitada al Pokédex regional, análisis de debilidades, amenazas
  concretas del juego, sugerencias de contras, preparación contra cada gimnasio
  y miembro del Alto Mando (puntuación, ventajas, riesgos y Pokémon
  recomendados) y exportación como imagen PNG.
- **Movimientos por versión** con nombres traducidos al español, tipo,
  categoría, potencia, precisión, STAB, ataques recomendados, MT/MO, tutor y
  huevo.
- **Habilidades explicadas**: la ficha de cada Pokémon muestra el nombre en
  español y qué hace cada habilidad (incluida la oculta), con enlace a
  `/habilidades`. El listado permite buscar por nombre o efecto y filtrar por
  generación; cada habilidad tiene su ficha con descripción por juego y todos
  los Pokémon que pueden tenerla.
- **MT, MO y DT por juego** (`/mt` y `/mt/[juego]`): listado completo de
  máquinas de cada juego con el movimiento que enseña cada una, tipo,
  potencia, precisión, PP, efecto, **dónde se consigue en el juego** (zonas,
  tiendas, premios o incursiones) y todos los Pokémon compatibles. Permite
  buscar por número, movimiento o nombre de Pokémon (por ejemplo, escribir
  «Pikachu» muestra las MT que puede aprender) y filtrar por tipo o clase.
  La lista de compatibles se carga bajo demanda y las máquinas se paginan para
  aligerar la página. Incluye Colosseum, XD y **Cobbleverse** (334 MT de
  Cobblemon 1.8.4 con receta y método de desbloqueo). **Leyendas: Arceus** no
  tiene MT/MO: su página muestra el **Move Shop** del Training Grounds con los
  61 movimientos por tutor y sus Pokémon compatibles.
- **Objetos del juego** (`/objetos` y `/objetos/[slug]`): catálogo con efecto,
  categoría, bolsa, precio, potencia de lanzamiento, generaciones disponibles,
  descripción por juego y juegos en los que aparece. Cada objeto incluye un
  apartado **Dónde encontrarlo** por juego (zonas del mundo, tiendas, regalos,
  bayas, incursiones, etc.), Pokémon salvajes que lo llevan con su
  probabilidad y zonas de encuentro, y las evoluciones o cambios de forma que
  permite. Los nombres de zona aparecen en español y el detalle ampliado en
  inglés de PokeDB queda plegado bajo demanda. Incluye los objetos de
  **Cobbleverse** (recetas, drops de Pokémon y evoluciones de Cobblemon 1.8.4).
  Se puede filtrar por juego, categoría o texto, y las páginas de guía enlazan
  a las MT/MO y a los objetos de ese juego.
- **Enciclopedia de movimientos** (`/movimientos` y `/movimientos/[slug]`):
  buscador de más de 900 movimientos con filtros por tipo, categoría y
  generación. Cada ficha muestra potencia, precisión, PP, prioridad, efecto,
  descripción por juego, las MT/MO/DT que lo enseñan y todos los Pokémon que
  lo aprenden por nivel, MT/MO/DT, tutor o huevo según el juego.
- **Movimientos y MT compatibles en cada Pokémon**: la ficha de cada Pokémon
  incluye un panel con selector de juego para consultar sus movimientos por
  nivel, MT/MO/DT compatibles, tutor y huevo.
- **Nombres de Pokémon en español**: los nombres que cambian respecto al
  inglés (Mr. Mime, Colmilargo, Ferropaladín, etc.) se muestran traducidos y se
  pueden usar para buscar.
- **Búsqueda global ampliada**: el autocompletado de la cabecera y `/buscar`
  encuentran habilidades, movimientos, MT/MO/DT (con enlace directo a la
  máquina y su juego), objetos, Pokémon (también por habilidad o nombre en
  español) y guías.
- **Guías visuales** con mapas SVG ilustrativos de cada región, pines de ruta,
  insignias y un Pokémon representativo del tipo de cada gimnasio.
- **Sprites de entrenadores**: cada gimnasio, miembro del Alto Mando y campeón
  muestra la imagen del entrenador (incluidos los líderes compartidos por
  versión), guardada en local para que la guía funcione sin conexión.
- **Mapa interactivo 2D/3D** en cada guía: arrastrar, zoom con botones, rueda o
  pellizco, doble toque, pantalla completa, marcadores clicables y ficha del
  gimnasio o paso.
- **Posición actual y siguiente objetivo**: marcador azul de “Estás aquí”,
  siguiente paso en ámbar y línea guía entre ambos, con botón
  **“¿Dónde estoy?”** que centra el mapa.
- **Niveles diferenciados**: superficie, cuevas/relieves y rutas acuáticas, con
  placas 3D apiladas, separación ajustable y modo aislar nivel.
- **Buscador de destinos** para saltar directamente a un gimnasio o paso.
- **Coordenadas curadas por región** para colocar gimnasios en posiciones
  aproximadas a su geografía, con conmutador **Trazado Ruta/Geográfico**,
  texturas, curvas de nivel y ambiente holográfico. El trazado de ruta evita
  solapamientos y mantiene el orden de las paradas; el geográfico usa la
  posición aproximada de cada ciudad.
- **Ficha móvil tipo bottom sheet** al tocar un marcador en pantalla pequeña.
- **Modo aventura** en cada guía: tarjeta “Tu siguiente paso”, progreso de la
  ruta, selector para saltar a cualquier paso, botón “Hecho y seguir” que
  avanza automáticamente y enlaces profundos `?paso=N`.
- **Notas personales por paso**, guardadas en la cuenta, para recordar objetos,
  compras, guardados o tareas pendientes.
- **Seguimiento de gimnasios e insignias**: marca cada desafío como conseguido,
  consulta el progreso y ve la **caja de insignias** con la imagen de cada
  medalla. Las no conseguidas aparecen en gris y las obtenidas se colorean.
  Incluye insignias de Kanto a Paldea, cristales Z de Alola y visuales de
  respaldo para rangos y desafíos sin medalla oficial.
- **Capturas recomendadas para el próximo desafío**, calculadas con los tipos
  del siguiente gimnasio y el Pokédex regional del juego.
- **Continuar donde lo dejaste** desde el inicio y desde el listado de guías,
  con progreso por guía, acceso directo al siguiente paso pendiente y la última
  guía/pestaña guardada también en la cuenta para cambiar de dispositivo.
- **Pestañas con URL propia** (`?tab=equipo`, `?tab=desafios`…), de modo que
  recargar o compartir una guía mantiene la sección abierta.
- **Captura contextual**: al abrir una ficha desde una guía, el botón añade el
  Pokémon al equipo de ese juego, no al equipo global.
- **Progreso de aventura separado** del porcentaje del Pokédex, con pasos,
  insignias y checklist agrupados.
- **Gimnasios conectados con la ruta**: cada desafío enlaza a su paso
  relacionado y permite marcar insignia y paso en una sola acción.
- **Estado de guardado visible** y cambio de contraseña desde la cuenta, que
  invalida las sesiones de otros dispositivos.
- **Modo oscuro** con toggle claro/oscuro, persistencia en localStorage,
  respeto a la preferencia del sistema y una capa de compatibilidad que adapta
  fondos, textos, bordes y degradados de toda la interfaz.
- **Visor 3D** con modelos normales y shiny, selector de animaciones, pantalla
  completa, rotación pausable, progreso de carga, precarga al pasar el ratón,
  caché de modelos en el Service Worker, ajuste de calidad en móvil y fallback
  a imagen.
- **Galería 3D** (`/pokedex/3d`) con una selección de modelos interactivos,
  filtros por generación, tipo y categoría, modo shiny y acceso a la ficha
  completa de cada Pokémon.
- **Comparador de Pokémon** (`/comparar`) para enfrentar estadísticas, tipos,
  habilidades, altura, peso y total de hasta tres especies.
- **Exportación del equipo** como imagen PNG desde el Team Builder global y
  desde el equipo de cada juego, con temas oscuro, claro y shiny.
- **Legendarios y míticos** identificados con badges y filtros, incluyendo
  ultraentes y las especies de todas las generaciones.
- **Navegación móvil** con barra inferior y **menú lateral** desplegable que
  incluye acceso directo a Habilidades, MT/MO/DT y Objetos, además de iconos
  Lucide, skeletons de carga, microinteracciones y respeto a
  `prefers-reduced-motion`. En escritorio las tres secciones de referencia
  están siempre visibles en la barra superior.
- **22 guías de juegos principales** desde la Generación I hasta la IX,
  incluyendo remakes y DLC.
- **15 guías de spin-offs**: Mystery Dungeon, Ranger, Colosseum, XD, Snap,
  New Snap, Pokkén, Conquest y Cobbleverse.
- **Pokédex regional exacta** por juego usando los `version-group` y `pokedex`
  oficiales de PokeAPI. Ejemplos: Galar + DLC (584 especies), Paldea + DLC
  (664), Lumiose + Hiperspacial (364).
- **Cuentas de usuario** con registro, login, logout y sesiones seguras.
- **Progreso por usuario** en Postgres: cada cuenta tiene sus propios Pokémon
  capturados, checklists y equipo de 6. Nadie más puede modificarlos.
- **Checklist interactiva** por guía con filtros, paginación y marcar páginas.
- **Equipo Pokémon** de 6 guardado en la cuenta.
- **Visor 3D** con Three.js y modelos GLB de Pokémon-3D-api, con fallback a la
  imagen oficial si el modelo no está disponible.
- **Búsqueda global** de Pokémon y guías, con filtros por tipo, generación y
  categoría.
- **Autocompletado global** en la cabecera, el inicio y `/buscar`: sugerencias
  desde el primer carácter, resultado destacado con artwork, navegación por
  teclado y acceso directo a la ficha y sus zonas de encuentro.
- **Buscador de la Pokédex con autocompletado**: al escribir aparecen
  sugerencias con imagen, nombre, número y generación; la primera coincide con
  una vista previa destacada. Se puede navegar con teclado.
- **Dónde encontrarlo por juego**: desde cada tarjeta de la Pokédex regional se
  consultan las zonas filtradas por la versión del juego, con métodos, niveles y
  probabilidad, además de una nota para la búsqueda shiny. Las zonas se muestran
  en español y, si PokeAPI no tiene datos (Leyendas: Arceus, Escarlata/Púrpura,
  Leyendas: Z-A…), se usa WikiDex como fuente alternativa.
- **Modo ruta**: cada guía principal incluye una pestaña “Rutas” con las
  localizaciones del juego, las especies capturables, método, niveles y
  probabilidad. Permite filtrar por versión y método, buscar, ocultar las ya
  capturadas y marcar visto/capturado sin salir de la ruta.
- **Cobbleverse**: guía del modpack de Minecraft basado en Cobblemon, con
  Pokédex Nacional de 1.025 especies, progreso visto/capturado, equipo por
  partida, spawns por bioma y la Liga completa de Kanto a Sinnoh (32
  gimnasios, Alto Mando y campeones).
- **Shiny Tracker**: página `/shiny` con cacerías por Pokémon y juego,
  contador de encuentros, método, Amuleto Shiny, probabilidad acumulada y
  notas. Se sincroniza con la cuenta y tiene acceso directo desde la ficha de
  cada Pokémon.
- **Team Builder 2.0**: sugerencias a partir de las 1025 especies (sin
  legendarios), análisis de cobertura y debilidades, y preparación contra el
  próximo gimnasio o desafío con capturas recomendadas.
- **Filtros avanzados de la Pokédex**: tipo, fuerte contra, débil contra,
  resiste a, especie (iniciales, fósiles, pseudo-legendarios, bebés, paradoja,
  legendarios, míticos y ultraentes), estadística mínima y total de
  estadísticas. Están disponibles tanto en la Pokédex nacional como en la de
  cada partida, y la Pokédex nacional los guarda en la URL.
- **Progreso por partida con vistos y capturados**: cada guía separa ambas
  listas, permite marcar Pokémon vistos, capturados o ambos, y muestra el
  progreso de cada categoría. Un Pokémon capturado cuenta automáticamente como
  visto. Incluye filtro de pendientes (vistos sin capturar), acciones masivas y
  paginación.
- **Filtros de la Pokédex en la URL** (`?q=`, `?type=`, `?gen=`, `?shiny=`…),
  compartibles y persistentes al recargar.
- **PWA offline**: las páginas visitadas se guardan en caché y hay una página
  `/offline`. Los cambios de progreso pendientes se guardan en una cola local y
  se sincronizan al recuperar la conexión, incluso tras recargar.
- **Seguridad**: scrypt para contraseñas, tokens de sesión hasheados, rotación
  de sesión al iniciar sesión, cookies httpOnly/SameSite, comprobación de
  origen y `Sec-Fetch-Site`, rate limiting en Postgres por cuenta e IP y
  cabeceras CSP/HSTS.
- **SEO**: metadatos, sitemap, robots, manifest y páginas estáticas.
- **Observabilidad**: Vercel Analytics y Speed Insights, más un reporter de
  errores propio (`/api/errors` y `instrumentation.ts`) que registra errores de
  cliente y servidor y, si defines `ERROR_REPORTING_WEBHOOK_URL`, los reenvía a
  un webhook o relay (compatible con Sentry u otro servicio).
- **Tests**: Vitest + Testing Library, Playwright para flujos críticos y CI en
  GitHub Actions con CodeQL, Dependabot y auditoría de dependencias.

> Proyecto fan sin afiliación con Nintendo, Game Freak o The Pokémon Company.
> Datos de Pokémon: [PokeAPI](https://pokeapi.co/). Modelos 3D:
> [Pokémon-3D-api](https://github.com/Pokemon-3D-api/assets); los modelos son
> propiedad de Nintendo, Creatures Inc. y GAME FREAK.

## Stack

- Next.js 16 (App Router, Server Components, ISR)
- React 19
- TypeScript
- Tailwind CSS 4
- Neon Postgres + `@neondatabase/serverless`
- Three.js + `@react-three/fiber` + `@react-three/drei`
- PokeAPI
- Vitest + Testing Library
- Vercel

## Desarrollo local

Requisitos: Node.js 20.9+ y npm.

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

Comandos:

```bash
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm test           # Vitest
npm run test:e2e   # Playwright (requiere build o servidor en marcha)
npm run build      # Build de producción
npm run start      # Servir el build
npm run db:migrate # Crear/actualizar tablas en Postgres
```

### Base de datos local

1. Crea una base Postgres gratuita en [Neon](https://neon.tech) o conecta la
   integración de Neon en Vercel.
2. Copia `.env.example` a `.env.local` y rellena `DATABASE_URL`. Si usas Vercel:

   ```bash
   vercel link
   vercel env pull .env.local
   ```

3. Aplica el esquema:

   ```bash
   npm run db:migrate
   ```

Tablas creadas: `users`, `sessions`, `progress` y `rate_limits`.

## Autenticación y datos

- `POST /api/auth/register` — crea una cuenta.
- `POST /api/auth/login` — inicia sesión.
- `POST /api/auth/logout` — cierra la sesión.
- `GET /api/auth/me` — devuelve el usuario actual.
- `GET /api/search?q=...&limit=...` — búsqueda global de Pokémon, guías,
  habilidades, MT/MO/DT y objetos para el autocompletado y `/buscar`.
- `GET /api/pokemon/[id]` — datos básicos de un Pokémon para añadirlo al equipo.
- `GET /api/pokemon/[id]/moves?versionGroup=...` — movimientos aprendibles en
  un juego concreto.
- `GET /api/pokemon/[id]/encounters?versionGroup=...` — zonas de encuentro
  filtradas por las versiones de un juego.
- `/pokedex/[id]` — ficha completa de cada Pokémon (ISR de 7 días), con
  habilidades, movimientos y MT compatibles por juego.
- `/habilidades` y `/habilidades/[slug]` — listado y ficha de habilidades.
- `/movimientos` y `/movimientos/[slug]` — catálogo y ficha de movimientos.
- `/mt` y `/mt/[juego]` — MT, MO y DT por juego con ubicaciones y
  compatibilidades.
- `/objetos` y `/objetos/[slug]` — catálogo y ficha de objetos con ubicaciones
  y evoluciones.
- `GET /api/mt/[juego]?maquina=...` — Pokémon compatibles con una máquina.
- `GET /api/mt/[juego]?pokemon=...` — máquinas compatibles con un Pokémon.
- `GET /api/pokemon/[id]/learnset?juego=...` — movimientos de un Pokémon en un
  juego.
- `GET /api/moves/[slug]/learners?juego=...` — Pokémon que aprenden un
  movimiento en un juego.
- `/equipo` — Team Builder privado global con análisis de tipos.
- `GET /api/account` — devuelve todas las guías, el equipo, los equipos por
  juego y las cacerías shiny del usuario.
- `PUT /api/account` — guarda `{ slug, data }` (o `__team__`, `__team__:<juego>`
  y `__shiny__` para el equipo y el Shiny Tracker).
- `DELETE /api/account` — borra todo el progreso del usuario.

### Registro privado

Por defecto el registro público se abre **solo si todavía no existe ningún
usuario**. En cuanto se crea la primera cuenta, el registro se cierra
automáticamente. Así puedes crear tu cuenta inicial y dejar la aplicación
privada para el resto.

- `/registro` muestra “Registro cerrado” cuando ya hay usuarios.
- `/api/auth/register` rechaza nuevas cuentas con `403`.
- El botón “Crear cuenta” desaparece de la cabecera y de los paneles.
- Si necesitas abrirlo temporalmente, define `ALLOW_REGISTRATION=true` en
  Vercel y vuelve a desplegar. Para cerrarlo de nuevo, cámbialo a `false` o
  elimina la variable.

También puedes gestionar cuentas desde la terminal contra la base de datos:

```bash
npm run users:list
npm run users:create -- nuevo_usuario contraseña123
npm run users:password -- mi_usuario nueva_contraseña
npm run users:delete -- usuario_a_borrar --yes
```

Detalles de seguridad:

- Contraseñas con **scrypt** (N=16384, r=8, p=1) y salt aleatorio.
- Sesiones de 30 días; en la base de datos solo se guarda el hash SHA-256 del
  token. La cookie es `httpOnly`, `SameSite=Lax` y `Secure` en producción.
- Las mutaciones comprueban `Origin` para reducir CSRF.
- Rate limiting por IP/usuario en Postgres.
- Validación y saneamiento de todos los datos de progreso y equipo.
- El progreso se guarda por `user_id`; no hay estado global compartido.

## Guías y Pokédex

Toda la información de las guías vive en:

- `data/games.ts` — juegos principales.
- `data/spinOffs.ts` — spin-offs.
- `data/versionGroups.ts` — relación slug → `version-group` de PokeAPI.

La Pokédex de cada guía se obtiene de `services/gamePokedex.ts`, que consulta el
Pokédex regional oficial de PokeAPI (incluyendo DLC). Si PokeAPI falla, usa el
rango nacional de `dexRange` como respaldo. Cobbleverse es la excepción: no
tiene `version-group` de PokeAPI y usa el índice nacional completo (1-1025),
mientras que sus encuentros se leen de `public/cobbleverse/spawns.json`.

Para añadir una guía:

1. Copia una entrada existente en `data/games.ts` o `data/spinOffs.ts`.
2. Rellena el tipo `GameGuide` (`types/game.ts`).
3. Si es un juego principal, añade su `version-group` en
   `data/versionGroups.ts`. Para un juego sin `version-group` (como Cobbleverse)
   usa `pokedexMode: 'regional'`, un `dexRange` válido y, si tiene spawns
   propios, `encounterSource`.
4. Ejecuta `npm run typecheck`, `npm test` y `npm run build`.

## Filtros avanzados

`public/pokemon-filters.json` contiene tipos, estadísticas base y habilidades de
las 1025 especies. Se genera desde los CSV oficiales de PokeAPI con:

```bash
npm run data:filters
```

El cliente lo descarga solo cuando el usuario activa un filtro de tipo,
habilidad, estadística o efectividad, y luego lo reutiliza desde memoria.

## Encuentros por ruta

`public/encounters/<version-group>.json` contiene las localizaciones, especies,
métodos, niveles y probabilidad de cada juego cubierto por los CSV de PokeAPI.
Se carga bajo demanda al abrir la pestaña “Rutas” de una guía y queda disponible
para la PWA. Se regenera con:

```bash
npm run data:encounters
```

Los juegos sin encuentros en PokeAPI (Leyendas: Arceus, Escarlata/Púrpura y
Leyendas: Z-A) muestran un aviso y remiten a la Pokédex, que usa WikiDex como
fuente alternativa por Pokémon.

## Spawns de Cobbleverse

`public/cobbleverse/spawns.json` contiene los spawns naturales de Cobblemon
1.8.4 (905 especies implementadas, 5.176 entradas) que usa la Pokédex de
Cobbleverse, junto con `meta.json` (versión, commit, licencia y atribución). Se
regenera con:

```bash
npm run data:cobbleverse
```

El generador descarga el JAR oficial de Cobblemon 1.8.4, extrae las especies y
los spawns, y valida los conteos antes de escribir los archivos. Cobbleverse
puede ajustar biomas, niveles y añadir especies mediante sus addons, así que la
ficha muestra los datos base de Cobblemon como referencia.

## Insignias de Cobbleverse

La guía usa las **32 insignias y los 4 trofeos originales** de
[COBBLEVERSE: Badges & Trophies v1.3](https://modrinth.com/mod/cobbleverse-badges),
creados por LUMYVERSE. Las texturas están en `public/cobbleverse/badges/` sin
modificar y se distribuyen bajo **CC BY-NC-ND 4.0** para este proyecto fan no
comercial. Cada gimnasio queda asociado a su insignia mediante
`lib/cobbleverse-badges.ts`.

## Habilidades, MT/MO y objetos

Los datos de referencia se generan desde los CSV oficiales de PokeAPI y se
guardan en `data/reference/`:

```bash
npm run data:abilities       # data/reference/abilities.json + nombres
npm run data:items           # data/reference/items.json
npm run data:machines        # data/reference/machines.json
npm run data:reference-moves # data/reference/moves.json + move-learnsets.json
npm run data:locations       # ubicaciones de objetos y MT/MO/DT + versions.json
npm run data:reference-cobbleverse # Cobbleverse: MT, recetas, objetos y drops
npm run data:reference       # ejecuta todos los generadores anteriores
```

- `abilities.json` — 315 habilidades principales con nombre en español, efecto
  y descripción por versión (con respaldo en inglés si PokeAPI aún no tiene
  español) y los Pokémon que pueden tenerla (normales y ocultas).
- `items.json` — objetos del juego (sin MT/MO ni categorías internas sin uso)
  con categoría traducida, precio, efecto, descripciones agrupadas por juego,
  versiones y generaciones de disponibilidad. Para Generación I y II la
  disponibilidad se calcula con los índices de generación de PokeAPI.
- `machines.json` — MT, MO y DT por `version-group` con el movimiento que
  enseñan (nombre en español, tipo, clase de daño, potencia, precisión, PP y
  descripción) y la lista de Pokémon compatibles obtenida de `pokemon_moves`
  (método `machine`).
- `pokemon-names.json` y `pokemon-names-es.json` — slugs y nombres en español
  de las 1025 especies para sprites, listados y búsquedas.
- `moves.json` — más de 900 movimientos con nombre en español, tipo, categoría,
  potencia, precisión, PP, prioridad, efecto y descripción por versión.
- `move-learnsets.json` — aprendices por movimiento y `version-group` (nivel,
  tutor y huevo); las MT/MO/DT se cruzan con `machines.json`.
- `item-locations.json` — adquisiciones de objetos por juego (zona, tipo de
  obtención, detalles, precio, requisitos), Pokémon salvajes que los llevan con
  su probabilidad y zonas de encuentro, y evoluciones con objeto. Generado desde
  el export de [PokeDB](https://pokedb.org/) y los encuentros de PokeAPI.
- `machine-locations.json` — ubicaciones de MT/MO/DT por juego, extraídas de
  las listas de localizaciones de [Bulbapedia](https://bulbapedia.bulbagarden.net/)
  (CC BY-NC-SA 2.5) con respaldo de PokeDB.
- `versions.json` — nombres en español de las versiones para mostrar los
  Pokémon salvajes que llevan cada objeto.
- `cobbleverse.json` — datos extraídos del JAR oficial de Cobblemon 1.8.4
  (MPL-2.0): 334 MT con receta y desbloqueo, objetos nuevos, recetas de
  crafteo, drops de Pokémon y evoluciones. Se integra en `/mt/cobbleverse` y
  `/objetos?juego=cobbleverse`.
- `moves.json` y `move-learnsets.json` incluyen también los movimientos por
  tutor de Leyendas: Arceus, que alimentan el **Move Shop** de
  `/mt/legends-arceus`.

`services/referenceData.ts` carga estos JSON en el servidor y expone las
consultas de búsqueda, filtros por juego, fichas y aprendices. `lib/reference.ts`
contiene las utilidades puras (disponibilidad, descripciones por juego,
etiquetas de adquisición, búsqueda de máquinas) y `lib/reference-games.ts`
relaciona los slugs de las guías con sus `version-group`, familias de DLC y los
spin-offs con máquinas (Colosseum y XD).

## Traducciones de PokeAPI

PokeAPI devuelve los nombres de movimientos, versiones y zonas en inglés. El
proyecto genera mapas estáticos en español desde sus CSV oficiales y WikiDex:

```bash
npm run data:moves
npm run data:versions
npm run data:locations
```

- `lib/move-names-es.json` — 937 movimientos traducidos. Lo usan la API de
  movimientos y las evoluciones que requieren conocer un ataque.
- `lib/version-names-es.json` — versiones de los juegos para la sección
  “Dónde encontrarlo”.
- `lib/location-areas.json` — relación entre cada área de PokeAPI y su
  localización base (incluye pisos, cuevas y subzonas).
- `lib/location-names-es.json` — nombres de localizaciones en español tomados
  de la lista multilingüe de WikiDex, con variantes para rutas, ciudades y
  pueblos. `npm run data:locations` regenera ambos archivos.

## Modelos 3D

- Los modelos se cargan desde Pokémon-3D-api y usan compresión Draco.
- La CSP incluye `'wasm-unsafe-eval'` para permitir el decoder WebAssembly de
  Draco. Sin esa directiva el modelo se queda atascado en la carga.
- El Service Worker cachea los `.glb` en `pokedex-v3-models`: la primera carga
  va a la red y las siguientes salen de caché.
- Las tarjetas precargan el modelo al pasar el ratón o enfocar “Ver ficha”.
- En móvil se reduce el DPR y se desactivan sombras para mejorar el rendimiento.
- Si un modelo no está disponible o tarda demasiado, se puede usar la vista
  Imagen desde el propio visor.

## PWA offline

- `public/sw.js` cachea páginas visitadas, assets estáticos y una página
  `/offline`.
- El service worker solo se registra en producción.
- Las llamadas a `/api/*` nunca se cachean: login y progreso siempre van a la
  red.
- Los cambios que no se pueden guardar se conservan en
  `pokedex:pending:<usuario>` dentro de `localStorage` y se reintentan al
  recuperar la conexión o al volver a abrir la app.
- Al cambiar la versión de la app, actualiza `VERSION` en `public/sw.js`.

## Despliegue en Vercel

### Opción A: GitHub (recomendado)

1. Sube el proyecto a GitHub.
2. Importa el repositorio en [vercel.com/new](https://vercel.com/new).
3. Conecta Neon desde **Storage / Integrations** y asegúrate de que
   `DATABASE_URL` esté disponible en Production, Preview y Development.
4. Define `NEXT_PUBLIC_SITE_URL` con tu dominio final (opcional).
5. Despliega.

### Opción B: CLI

```bash
npm install -g vercel
vercel login
vercel link
vercel env pull .env.local
npm run db:migrate
vercel --prod
```

Después del despliegue:

- Comprueba `/sitemap.xml`, `/robots.txt` y `/manifest.webmanifest`.
- Verifica que el login funciona y que el progreso persiste al recargar.
- Revisa Vercel Analytics y Speed Insights en el dashboard.
- Si cambias de dominio, actualiza `NEXT_PUBLIC_SITE_URL`.

## Variables de entorno

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `DATABASE_URL` | Sí | Cadena de conexión Postgres (Neon). |
| `NEXT_PUBLIC_SITE_URL` | No | URL canónica del sitio. |
| `ALLOW_REGISTRATION` | No | `true` abre el registro público; `false` lo cierra. Sin definir, solo permite crear la primera cuenta. |
| `ERROR_REPORTING_WEBHOOK_URL` | No | URL HTTP que recibe los errores de cliente y servidor en JSON. Sin definir, solo se registran en los logs. |

En Vercel, Neon inyecta `DATABASE_URL` (y variables `POSTGRES_*`) al conectar
el recurso. El código acepta `DATABASE_URL` o `POSTGRES_URL`.

## Roadmap

- Sustituir el respaldo nacional por listas de obtenibilidad exactas con método
  (ruta, hierba, agua, intercambio, evento, DLC).
- Traducción completa de nombres de Pokémon al español.
- Mapas geográficos reales con rutas y modo 3D para las guías.
- Sentry u otro proveedor de errores además de Analytics.
- Internacionalización con `next-intl`.
- Más spin-offs: Pokémon GO, UNITE, Detective Pikachu, Rumble, etc.
