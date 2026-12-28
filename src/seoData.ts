import type { LangCode } from './i18n';
import type { StudioCategory } from './games/realCatalog';

export type SeoCategoryId = 'popular' | StudioCategory;

export interface CategorySeoInfo {
  id: SeoCategoryId;
  titleEn: string;
  titleTr: string;
  titleDe?: string;
  titleEs?: string;
  titlePt?: string;
  titleFr?: string;
  descEn: string;
  descTr: string;
  descDe?: string;
  descEs?: string;
  descPt?: string;
  descFr?: string;
  headingEn: string;
  headingTr: string;
  headingDe?: string;
  headingEs?: string;
  headingPt?: string;
  headingFr?: string;
  introEn: string;
  introTr: string;
  introDe?: string;
  introEs?: string;
  introPt?: string;
  introFr?: string;
}

export const CATEGORY_SEO: Record<SeoCategoryId, CategorySeoInfo> = {
  popular: {
    id: 'popular',
    titleEn: 'Popular Free Online Games — Play Top 3D & HTML5 Games on Jupki',
    titleTr: 'Popüler Ücretsiz Online Oyunlar — En Çok Oynanan Oyunlar | Jupki',
    titleDe: 'Beliebte Kostenlose Online-Spiele — 3D & HTML5 Spiele | Jupki',
    titleEs: 'Juegos Online Gratis Populares — Mejores Juegos 3D y HTML5 | Jupki',
    titlePt: 'Jogos Online Grátis Populares — Melhores Jogos 3D e HTML5 | Jupki',
    titleFr: 'Jeux en Ligne Gratuits Populaires — Meilleurs Jeux 3D & HTML5 | Jupki',
    descEn: 'Play the most popular free online 3D and HTML5 games instantly on Jupki.com — racing, FPS shooters, survival, sports and .io games with zero downloads.',
    descTr: 'Jupki.com üzerinde en popüler ücretsiz 3D ve HTML5 online oyunları indirmeden hemen oyna — yarış, FPS nişancı, aksiyon, spor ve .io oyunları.',
    descDe: 'Spiele die beliebtesten kostenlosen 3D- und HTML5-Online-Spiele sofort im Browser auf Jupki.com — Rennspiele, FPS-Shooter, Action, Sport & .io ohne Download.',
    descEs: 'Juega a los juegos online gratis en 3D y HTML5 más populares al instante en Jupki.com — carreras, FPS, acción, deportes y juegos .io sin descargas.',
    descPt: 'Jogue os jogos online grátis em 3D e HTML5 mais populares no Jupki.com — corrida, tiro FPS, ação, esportes e jogos .io sem baixar nada.',
    descFr: 'Jouez gratuitement aux meilleurs jeux en ligne 3D et HTML5 sur Jupki.com — course, tir FPS, action, sport et jeux .io sans téléchargement.',
    headingEn: 'Popular Free Online Games',
    headingTr: 'En Popüler Ücretsiz Online Oyunlar',
    headingDe: 'Beliebte Kostenlose Online-Spiele',
    headingEs: 'Juegos Online Gratis Más Populares',
    headingPt: 'Jogos Online Grátis Mais Populares',
    headingFr: 'Jeux en Ligne Gratuits les Plus Populaires',
    introEn: 'Explore Jupki’s most played 3D WebGL and HTML5 browser hits. Every game launches instantly on desktop, tablet, and mobile with zero downloads.',
    introTr: 'Jupki’de en çok oynanan 3D ve HTML5 tarayıcı oyunlarını keşfet. Tüm oyunlar bilgisayar, tablet ve telefonda indirme gerektirmeden anında açılır.',
    introDe: 'Entdecke die meistgespielten 3D-WebGL- und HTML5-Browserspiele auf Jupki. Jedes Spiel startet sofort auf PC, Tablet und Handy ohne Download.',
    introEs: 'Descubre los juegos 3D WebGL y HTML5 más jugados de Jupki. Todos cargan al instante en PC, tablet y móvil sin descargar nada.',
    introPt: 'Descubra os jogos 3D WebGL e HTML5 mais jogados do Jupki. Todos abrem na hora no PC, tablet e celular sem precisar baixar nada.',
    introFr: 'Découvrez les jeux 3D WebGL et HTML5 les plus joués sur Jupki. Chaque jeu se lance instantanément sur PC, tablette et mobile sans téléchargement.',
  },
  racing: {
    id: 'racing',
    titleEn: 'Free Racing & Car Drift Games Online — Play 3D Driving Games | Jupki',
    titleTr: 'Araba Yarışı & Drift Oyunları — Ücretsiz 3D Yarış Oyunları Oyna | Jupki',
    titleDe: 'Kostenlose Rennspiele & Auto Drift Spiele Online — 3D Fahren | Jupki',
    titleEs: 'Juegos de Carreras y Drift 3D Gratis Online — Conducción | Jupki',
    titlePt: 'Jogos de Corrida e Drift 3D Grátis Online — Carros e Motos | Jupki',
    titleFr: 'Jeux de Course et Drift 3D Gratuits en Ligne — Voitures | Jupki',
    descEn: 'Play free 3D car racing, drift, rally, motorcycle stunt, bus and truck simulator games directly in your browser on Jupki.com — no downloads needed.',
    descTr: 'Ücretsiz 3D araba yarışı, drift, ralli, motosiklet akrobasi, otobüs ve kamyon simülatörü oyunlarını tarayıcıda indirmeden hemen oyna.',
    descDe: 'Spiele kostenlose 3D-Autorennen, Drift-, Rallye-, Motorrad-Stunt-, Bus- und LKW-Simulatoren direkt im Browser auf Jupki.com.',
    descEs: 'Juega gratis a juegos 3D de carreras de autos, drift, rally, motos, autobuses y camiones directamente en tu navegador en Jupki.com.',
    descPt: 'Jogue grátis jogos 3D de corrida de carros, drift, rali, motos, ônibus e caminhões direto no navegador no Jupki.com sem baixar.',
    descFr: 'Jouez gratuitement à des jeux de course 3D, drift, rallye, moto et simulateurs de conduite directement dans votre navigateur sur Jupki.com.',
    headingEn: 'Free Racing, Drift & Driving Games',
    headingTr: 'Ücretsiz Araba Yarışı, Drift ve Sürüş Oyunları',
    headingDe: 'Kostenlose Renn-, Drift- und Fahrspiele',
    headingEs: 'Juegos Gratis de Carreras, Drift y Autos',
    headingPt: 'Jogos Grátis de Corrida, Drift e Carros 3D',
    headingFr: 'Jeux Gratuits de Course, Drift et Conduite 3D',
    introEn: 'Burn rubber across asphalt, ice, mountain cliffs and neon highways! Master drifting, nitro boosts, rally stages, stunt bikes and heavy cargo truck deliveries.',
    introTr: 'Asfalt, buz, dağ yolları ve otoyollarda hızını göster! Drift, nitro, ralli etapları, motosiklet rampaları ve kamyon sürüş oyunlarını ücretsiz oyna.',
    introDe: 'Gib Vollgas auf Asphalt, Eis, Bergpässen und Autobahnen! Meistere Drifts, Nitro-Boosts, Rallye-Etappen, Stunt-Bikes und LKW-Transporte.',
    introEs: 'Acelera a fondo por asfalto, hielo, montañas y autopistas. Domina el drift, el nitro, el rally, las motos acrobáticas y los camiones 3D.',
    introPt: 'Acelere no asfalto, no gelo, nas montanhas e nas rodovias! Domine o drift, nitro, rali, motos acrobáticas e caminhões 3D grátis.',
    introFr: 'Foncez sur l’asphalte, la glace, les routes de montagne et les autoroutes ! Maîtrisez le drift, le nitro, le rallye et les cascades à moto.',
  },
  shooter: {
    id: 'shooter',
    titleEn: 'Free 3D FPS & Shooter Games Online — Play Browser Shooters | Jupki',
    titleTr: 'Silah & FPS Nişancı Oyunları — Ücretsiz 3D Çatışma Oyunları | Jupki',
    titleDe: 'Kostenlose 3D FPS & Shooter Spiele Online — Browser Shooter | Jupki',
    titleEs: 'Juegos de Disparos y FPS 3D Gratis Online — Sin Descargas | Jupki',
    titlePt: 'Jogos de Tiro e FPS 3D Grátis Online — Jogue Sem Baixar | Jupki',
    titleFr: 'Jeux de Tir et FPS 3D Gratuits en Ligne — Sans Téléchargement | Jupki',
    descEn: 'Play free 5v5 tactical FPS, zombie survival shooters, arena deathmatch and 3D action gun games online on Jupki.com — instant WebGL gameplay.',
    descTr: 'Ücretsiz 5v5 taktiksel FPS, zombi hayatta kalma, arena ölüm maçı ve 3D silah oyunlarını Jupki.com üzerinde indirmeden anında oyna.',
    descDe: 'Spiele kostenlose 5v5-Taktik-FPS, Zombie-Shooter, Arena-Deathmatch und 3D-Scharfschützenspiele sofort im Browser auf Jupki.com.',
    descEs: 'Juega gratis a shooters FPS 5v5, supervivencia zombi, francotiradores 3D y combates de arena al instante en Jupki.com.',
    descPt: 'Jogue grátis jogos de tiro FPS 5v5, sobrevivência zumbi, sniper 3D e batalhas de arena instantâneas no navegador no Jupki.com.',
    descFr: 'Jouez gratuitement aux jeux de tir FPS 5v5, survie zombie, sniper 3D et arènes tactiques instantanément sur Jupki.com.',
    headingEn: 'Free 3D FPS, Tactical & Zombie Shooter Games',
    headingTr: 'Ücretsiz 3D FPS, Taktiksel ve Zombi Nişancı Oyunları',
    headingDe: 'Kostenlose 3D FPS-, Taktik- & Zombie-Shooter',
    headingEs: 'Juegos Gratis de Disparos, FPS 3D y Zombis',
    headingPt: 'Jogos Grátis de Tiro, FPS 3D e Zumbis',
    headingFr: 'Jeux Gratuits de Tir, FPS 3D et Zombies',
    introEn: 'Lock and load in fast-paced 5v5 street FPS matches, third-person tactical war zones, time-loop boss arenas and endless 3D zombie survival waves.',
    introTr: '5v5 sokak çatışmaları, üçüncü şahıs taktiksel savaş alanları, zaman döngülü boss arenaları ve zombi dalgalarına karşı 3D nişancı oyunlarına hemen katıl.',
    introDe: 'Stürze dich in rasante 5v5-FPS-Matches, taktische Kriegsgebiete, Scharfschützen-Missionen und endlose 3D-Zombie-Wellen.',
    introEs: 'Entra en combates FPS 5v5, misiones de francotirador en el desierto, guerras tácticas y oleadas infinitas de zombis 3D.',
    introPt: 'Entre em combates FPS 5v5, missões de sniper, zonas de guerra táticas e ondas infinitas de zumbis em 3D direto no navegador.',
    introFr: 'Plongez dans des matchs FPS 5v5 rapides, des missions de sniper, des zones de guerre tactiques et des vagues infinies de zombies 3D.',
  },
  action: {
    id: 'action',
    titleEn: 'Free 3D Action, Parkour & Survival Games Online | Jupki',
    titleTr: 'Aksiyon, Obby Parkur & Hayatta Kalma Oyunları — Ücretsiz Oyna | Jupki',
    titleDe: 'Kostenlose 3D Action-, Obby-Parkour- & Survival-Spiele | Jupki',
    titleEs: 'Juegos de Acción 3D, Obby Parkour y Supervivencia Gratis | Jupki',
    titlePt: 'Jogos de Ação 3D, Obby Parkour e Sobrevivência Grátis | Jupki',
    titleFr: 'Jeux d’Action 3D, Parkour Obby et Survie Gratuits | Jupki',
    descEn: 'Play free 3D action, obby parkour, open-world chases, stickman fighting, horror escape and sandbox destruction games instantly on Jupki.com.',
    descTr: 'Ücretsiz 3D aksiyon, obby parkur, açık dünya kovalamaca, çöp adam dövüş, korku kaçış ve yıkım simülatörü oyunlarını hemen oyna.',
    descDe: 'Spiele kostenlose 3D-Action, Obby-Parkour, Stickman-Kämpfe, Horror-Escape und Open-World-Abenteuer direkt auf Jupki.com.',
    descEs: 'Juega gratis a acción 3D, parkour obby, peleas stickman, escape de terror y aventuras de mundo abierto al instante en Jupki.com.',
    descPt: 'Jogue grátis jogos de ação 3D, obby parkour, lutas stickman, fuga de terror e aventuras de mundo aberto no Jupki.com.',
    descFr: 'Jouez gratuitement à des jeux d’action 3D, parkour obby, combats stickman, évasion d’horreur et aventures en monde ouvert sur Jupki.com.',
    headingEn: 'Free Action, Obby Parkour & Adventure Games',
    headingTr: 'Ücretsiz Aksiyon, Obby Parkur ve Macera Oyunları',
    headingDe: 'Kostenlose Action-, Obby-Parkour- & Abenteuerspiele',
    headingEs: 'Juegos Gratis de Acción, Obby Parkour y Aventura',
    headingPt: 'Jogos Grátis de Ação, Obby Parkour e Aventura',
    headingFr: 'Jeux Gratuits d’Action, Parkour Obby et Aventure',
    introEn: 'Jump into open-world heists, 50-door hotel horror escapes, floating obby obstacle courses, stickman martial arts clashes and physics destruction sandboxes.',
    introTr: 'Açık dünya kovalamacaları, 50 kapılı korku oteli, uçan obby parkurları, çöp adam savaşları ve fizik tabanlı yıkım oyunlarında maceraya atıl.',
    introDe: 'Erlebe Open-World-Verfolgungen, 50-Türen-Horror-Escape, Obby-Hindernisparcours, Stickman-Arenen und spannende Abenteuer.',
    introEs: 'Vive huidas de terror, circuitos de obby parkour, batallas stickman 3D y aventuras llenas de adrenalina sin descargas.',
    introPt: 'Encare fugas de terror, pistas de obby parkour, batalhas stickman em 3D e missões cheias de adrenalina sem baixar nada.',
    introFr: 'Relevez des défis de parkour obby, des évasions d’horreur, des combats stickman 3D et des aventures intenses sans téléchargement.',
  },
  sports: {
    id: 'sports',
    titleEn: 'Free Sports Games Online — Soccer, Basketball & Volleyball | Jupki',
    titleTr: 'Spor Oyunları — Ücretsiz Futbol, Basketbol & Voleybol Oyna | Jupki',
    titleDe: 'Kostenlose Sportspiele Online — Fußball, Basketball & Boxen | Jupki',
    titleEs: 'Juegos de Deportes Gratis Online — Fútbol, Baloncesto y Boxeo | Jupki',
    titlePt: 'Jogos de Esportes Grátis Online — Futebol, Basquete e Boxe | Jupki',
    titleFr: 'Jeux de Sport Gratuits en Ligne — Football, Basket et Boxe | Jupki',
    descEn: 'Play free online penalty shootout soccer, rooftop basketball shootout, 3D boxing and arcade volleyball games instantly on Jupki.com.',
    descTr: 'Ücretsiz penaltı futbol, çatı basketbolu, 3D boks ve 6v6 voleybol oyunlarını indirmeden telefon ve bilgisayarda hemen oyna.',
    descDe: 'Spiele kostenloses Online-Elfmeterschießen, Basketball, 3D-Boxen und Volleyball direkt im Browser auf Jupki.com.',
    descEs: 'Juega gratis a penaltis de fútbol 3D, baloncesto, boxeo 3D y voleibol directamente en tu navegador en Jupki.com.',
    descPt: 'Jogue grátis pênaltis de futebol 3D, basquete, boxe 3D e vôlei online direto no navegador no Jupki.com sem baixar.',
    descFr: 'Jouez gratuitement aux tirs au but de football 3D, basket, boxe 3D et volley directement dans votre navigateur sur Jupki.com.',
    headingEn: 'Free Online Soccer, Basketball & Sports Games',
    headingTr: 'Ücretsiz Online Futbol, Basketbol ve Spor Oyunları',
    headingDe: 'Kostenlose Online-Fußball-, Basketball- & Sportspiele',
    headingEs: 'Juegos Online Gratis de Fútbol, Baloncesto y Deportes',
    headingPt: 'Jogos Online Grátis de Futebol, Basquete e Esportes',
    headingFr: 'Jeux Gratuits de Football, Basket et Sports en Ligne',
    introEn: 'Bend game-winning penalty kicks, drain rooftop basketball swishes, step into the 3D boxing ring and dominate 6v6 volleyball tournaments.',
    introTr: 'Kavisli penaltı golleri at, çatı basketbolunda seri yakala, 3D boks ringine çık ve 6v6 voleybol turnuvalarında kupayı kaldır.',
    introDe: 'Verwandle spektakuläre Elfmeter, wirf Dreier beim Basketball, steige in den 3D-Boxring und gewinne Volleyball-Turniere.',
    introEs: 'Marca penaltis decisivos, encesta triples en la azotea, sube al ring de boxeo 3D y domina torneos de voleibol.',
    introPt: 'Faça gols decisivos nos pênaltis, acerte cestas de basquete, suba no ringue de boxe 3D e vença torneios de vôlei grátis.',
    introFr: 'Marquez des pénaltys décisifs, enchaînez les paniers de basket, montez sur le ring de boxe 3D et gagnez des tournois de volley.',
  },
  io: {
    id: 'io',
    titleEn: 'Free .IO & Arena Games Online — Play Instant Multiplayer Hits | Jupki',
    titleTr: '.IO Oyunları — Ücretsiz Arena & Yılan Oyunları Oyna | Jupki',
    titleDe: 'Kostenlose .IO-Spiele Online — Sofortige Multiplayer-Arenen | Jupki',
    titleEs: 'Juegos .IO Gratis Online — Arenas Multijugador al Instante | Jupki',
    titlePt: 'Jogos .IO Grátis Online — Arenas Multiplayer no Navegador | Jupki',
    titleFr: 'Jeux .IO Gratuits en Ligne — Arènes Multijoueurs Instantanées | Jupki',
    descEn: 'Play fast-paced free .io snake, tornado, animal and snowball arena battles on Jupki.com with zero downloads on desktop and mobile.',
    descTr: 'Hızlı tempolu ücretsiz .io yılan, hortum, kar topu ve arena savaşlarını Jupki.com’da indirmeden anında oyna.',
    descDe: 'Spiele rasante kostenlose .IO-Spiele wie Tornado.io, Animal.io 3D, SnowFight.io und Schlangen-Arenen auf Jupki.com.',
    descEs: 'Juega gratis a rápidos juegos .io de serpientes, tornados, animales y batallas de bolas de nieve al instante en Jupki.com.',
    descPt: 'Jogue grátis jogos .io frenéticos de cobrinha 3D, tornado, animais e batalhas de arena no PC e celular no Jupki.com.',
    descFr: 'Jouez gratuitement aux meilleurs jeux .io de serpent 3D, tornade, animaux et arènes compétitives sur PC et mobile sur Jupki.com.',
    headingEn: 'Free .IO & Competitive Arena Games',
    headingTr: 'Ücretsiz .IO ve Rekabetçi Arena Oyunları',
    headingDe: 'Kostenlose .IO- & Arena-Spiele',
    headingEs: 'Juegos .IO Gratis y Arenas Competitivas',
    headingPt: 'Jogos .IO Grátis e Arenas Competitivas',
    headingFr: 'Jeux .IO Gratuits et Arènes Compétitives',
    introEn: 'Grow your 3D snake, unleash a massive tornado, win snowball wars and climb to the top in quick-session .io games built for desktop and mobile.',
    introTr: '3D yılanını büyüt, dev hortumla şehri yut, kar topu savaşlarını kazan ve masaüstü ile mobilde anında oynanan .io oyunlarında zirveye çık.',
    introDe: 'Wachse in 3D-Schlangen-Arenen, entfessle riesige Tornados und besiege Gegner in schnellen .IO-Browserspielen.',
    introEs: 'Haz crecer tu serpiente 3D, desata tornados gigantes y domina arenas multijugador .io en PC y móvil.',
    introPt: 'Faça sua cobra 3D crescer, libere tornados gigantes e domine arenas multiplayer .io rápidas no PC e no celular.',
    introFr: 'Faites grandir votre serpent 3D, déclenchez des tornades géantes et dominez les arènes multijoueurs .io sur PC et mobile.',
  },
  puzzle: {
    id: 'puzzle',
    titleEn: 'Free Puzzle & Brain Games Online — 2048, Match 3 & Logic | Jupki',
    titleTr: 'Bulmaca & Zeka Oyunları — Ücretsiz 2048, Eşleştirme & Mantık | Jupki',
    titleDe: 'Kostenlose Puzzle- & Denkspiele Online — 2048, Match-3 & Logik | Jupki',
    titleEs: 'Juegos de Puzle y Lógica Gratis Online — 2048 y Match-3 | Jupki',
    titlePt: 'Jogos de Quebra-Cabeça e Lógica Grátis — 2048 e Match-3 | Jupki',
    titleFr: 'Jeux de Puzzle et Réflexion Gratuits — 2048, Match-3 & Logique | Jupki',
    descEn: 'Play free online 3D Cube 2048, Match-3 candy puzzles, sudoku logic and spot-the-difference brain teasers instantly on Jupki.com.',
    descTr: 'Ücretsiz 3D Küp 2048, 3’lü eşleştirme, sudoku mantık ve fark bulma zeka oyunlarını Jupki.com’da indirmeden hemen oyna.',
    descDe: 'Spiele kostenlose 3D-2048-Würfel, Match-3-Rätsel, Logik-Sudoku und Finde-den-Unterschied-Spiele sofort auf Jupki.com.',
    descEs: 'Juega gratis a 2048 3D, puzles Match-3, lógica estilo sudoku y encuentra las diferencias al instante en Jupki.com.',
    descPt: 'Jogue grátis 2048 3D, quebra-cabeças Match-3, lógica estilo sudoku e desafios mentais direto no navegador no Jupki.com.',
    descFr: 'Jouez gratuitement à 2048 3D, des puzzles Match-3, des casse-têtes de logique et des jeux de réflexion instantanément sur Jupki.com.',
    headingEn: 'Free Puzzle, 2048 & Brain Games',
    headingTr: 'Ücretsiz Bulmaca, 2048 ve Zeka Oyunları',
    headingDe: 'Kostenlose Puzzle-, 2048- & Logikspiele',
    headingEs: 'Juegos Gratis de Puzle, 2048 e Ingenio',
    headingPt: 'Jogos Grátis de Puzzle, 2048 e Raciocínio',
    headingFr: 'Jeux Gratuits de Puzzle, 2048 et Logique',
    introEn: 'Sharpen your mind with physics 2048 cube merging, 100-level Match-3 combos, color mixing and clever logic puzzles playable anywhere.',
    introTr: 'Fizik motorlu 2048 küp birleştirme, 100 bölümlü 3’lü eşleştirme komboları, renk karıştırma ve zekâ bulmacalarıyla zihnini çalıştır.',
    introDe: 'Trainiere dein Gehirn mit 3D-2048, 100-Level-Match-3-Kombos, Farbrätseln und entspannenden Logik-Puzzles.',
    introEs: 'Ejercita tu mente con cubos 2048 en 3D, combos Match-3 de 100 niveles y puzles de lógica relajantes.',
    introPt: 'Treine seu raciocínio com cubos 2048 em 3D, combos Match-3 de 100 fases e quebra-cabeças de lógica relaxantes.',
    introFr: 'Stimulez votre esprit avec 2048 en 3D, des combos Match-3 à 100 niveaux et des casse-têtes de logique accessibles partout.',
  },
  arcade: {
    id: 'arcade',
    titleEn: 'Free Arcade & Endless Games Online — Instant Browser Fun | Jupki',
    titleTr: 'Arcade Oyunları — Ücretsiz Hızlı Tarayıcı Oyunları Oyna | Jupki',
    titleDe: 'Kostenlose Arcade- & Endlosspiele Online — Sofort Spielen | Jupki',
    titleEs: 'Juegos Arcade Gratis Online — Diversión Instantánea | Jupki',
    titlePt: 'Jogos Arcade Grátis Online — Diversão Instantânea HTML5 | Jupki',
    titleFr: 'Jeux d’Arcade Gratuits en Ligne — Plaisir Instantané HTML5 | Jupki',
    descEn: 'Play free online arcade, endless runners, space shooters, mining sims and quick-reflex HTML5 classics on Jupki.com.',
    descTr: 'Ücretsiz online arcade, sonsuz koşu, uzay savunma, maden ve refleks HTML5 oyunlarını Jupki.com’da anında oyna.',
    descDe: 'Spiele kostenlose Online-Arcade-Spiele, Endless-Runner, Weltraum-Shooter und Reaktionsspiele sofort auf Jupki.com.',
    descEs: 'Juega gratis a juegos arcade, corredores infinitos, naves espaciales y retos de reflejos HTML5 en Jupki.com.',
    descPt: 'Jogue grátis jogos arcade, corrida infinita, naves espaciais e desafios rápidos de reflexo em HTML5 no Jupki.com.',
    descFr: 'Jouez gratuitement à des jeux d’arcade, coureurs infinis, tirs spatiaux et défis de réflexes HTML5 sur Jupki.com.',
    headingEn: 'Free Arcade & Endless Browser Games',
    headingTr: 'Ücretsiz Arcade ve Refleks Oyunları',
    headingDe: 'Kostenlose Arcade- & Reaktionsspiele',
    headingEs: 'Juegos Arcade y de Reflejos Gratis',
    headingPt: 'Jogos Arcade e de Reflexo Grátis',
    headingFr: 'Jeux d’Arcade et de Réflexes Gratuits',
    introEn: 'Jump straight into instant arcade action — dodge obstacles above the clouds, defend orbital stations and chase high scores on any screen.',
    introTr: 'Anında arcade eğlencesine dal — bulutların üzerinde engelleri aş, uzay üssünü savun ve her ekranda yeni rekorlar kır.',
    introDe: 'Stürze dich sofort in klassische Arcade-Action, weiche Hindernissen aus, verteidige Raumstationen und knacke Highscores.',
    introEs: 'Sumérgete en la acción arcade instantánea, esquiva obstáculos, defiende estaciones espaciales y supera tu récord.',
    introPt: 'Mergulhe na ação arcade instantânea, desvie de obstáculos, defenda estações espaciais e bata recordes em qualquer tela.',
    introFr: 'Plongez dans l’action arcade instantanée, évitez les obstacles, défendez des stations spatiales et battez vos records.',
  },
  'two-player': {
    id: 'two-player',
    titleEn: 'Free 2 Player & Multiplayer Games Online — Play With Friends | Jupki',
    titleTr: '2 Kişilik Oyunlar — Arkadaşınla Ücretsiz Online Oyun Oyna | Jupki',
    titleDe: 'Kostenlose 2 Spieler & Multiplayer Spiele Online | Jupki',
    titleEs: 'Juegos de 2 Jugadores y Multijugador Gratis Online | Jupki',
    titlePt: 'Jogos de 2 Jogadores e Multiplayer Grátis Online | Jupki',
    titleFr: 'Jeux à 2 Joueurs et Multijoueurs Gratuits en Ligne | Jupki',
    descEn: 'Play free 2 player, local co-op, 3D Backgammon, 1v1 duels and online multiplayer browser games with friends on Jupki.com — zero downloads.',
    descTr: 'Arkadaşınla aynı klavyeden veya online oynayabileceğin ücretsiz 2 kişilik yarış, Tavla 3D, dövüş, FPS ve çok oyunculu oyunları Jupki.com’da oyna.',
    descDe: 'Spiele kostenlose 2-Spieler-Spiele, 3D-Backgammon, 1v1-Duelle und Online-Multiplayer-Hits mit Freunden auf Jupki.com.',
    descEs: 'Juega gratis a juegos de 2 jugadores, Backgammon 3D, duelos 1v1 y batallas multijugador con amigos en Jupki.com.',
    descPt: 'Jogue grátis jogos de 2 jogadores, Gamão 3D, duelos 1v1 e batalhas multiplayer com amigos no Jupki.com sem baixar.',
    descFr: 'Jouez gratuitement à des jeux à 2 joueurs, Backgammon 3D, duels 1v1 et combats multijoueurs entre amis sur Jupki.com.',
    headingEn: 'Free 2 Player & Multiplayer Games',
    headingTr: 'Ücretsiz 2 Kişilik ve Çok Oyunculu Oyunlar',
    headingDe: 'Kostenlose 2-Spieler- & Multiplayer-Spiele',
    headingEs: 'Juegos Gratis de 2 Jugadores y Multijugador',
    headingPt: 'Jogos Grátis de 2 Jogadores e Multiplayer',
    headingFr: 'Jeux Gratuits à 2 Joueurs et Multijoueurs',
    introEn: 'Challenge your friends in 1v1 duels, 3D Backgammon, 6v6 team shooters, Obby races and online multiplayer arenas — instant play with zero downloads.',
    introTr: 'Arkadaşınla 1v1 düellolar, 3D Tavla, takım FPS çatışmaları, Obby yarışları ve çok oyunculu arenalarda hemen kapış — indirme gerektirmez.',
    introDe: 'Fordere Freunde zu 1v1-Duellen, 3D-Backgammon, 6v6-Shootern, Obby-Rennen und Multiplayer-Arenen heraus — ohne Download.',
    introEs: 'Desafía a tus amigos en duelos 1v1, Backgammon 3D, combates por equipos, carreras Obby y arenas multijugador sin descargas.',
    introPt: 'Desafie seus amigos em duelos 1v1, Gamão 3D, tiros em equipe, corridas Obby e arenas multiplayer instantâneas sem baixar.',
    introFr: 'Défiez vos amis dans des duels 1v1, Backgammon 3D, matchs en équipe, courses Obby et arènes multijoueurs sans téléchargement.',
  },
};

export function getCategorySeoCopy(info: CategorySeoInfo, lang: LangCode) {
  if (lang === 'tr') return { title: info.titleTr, desc: info.descTr, heading: info.headingTr, intro: info.introTr };
  if (lang === 'de' && info.titleDe) return { title: info.titleDe, desc: info.descDe || info.descEn, heading: info.headingDe || info.headingEn, intro: info.introDe || info.introEn };
  if (lang === 'es' && info.titleEs) return { title: info.titleEs, desc: info.descEs || info.descEn, heading: info.headingEs || info.headingEn, intro: info.introEs || info.introEn };
  if (lang === 'pt' && info.titlePt) return { title: info.titlePt, desc: info.descPt || info.descEn, heading: info.headingPt || info.headingEn, intro: info.introPt || info.introEn };
  if (lang === 'fr' && info.titleFr) return { title: info.titleFr, desc: info.descFr || info.descEn, heading: info.headingFr || info.headingEn, intro: info.introFr || info.introEn };
  return { title: info.titleEn, desc: info.descEn, heading: info.headingEn, intro: info.introEn };
}

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQS_BY_LANG: Record<LangCode, { title: string; items: FaqItem[] }> = {
  tr: {
    title: 'Sık Sorulan Sorular',
    items: [
      {
        q: 'Jupki.com üzerindeki oyunlar tamamen ücretsiz mi?',
        a: 'Evet! Jupki.com’daki tüm 3D WebGL ve HTML5 oyunları tamamen ücretsizdir; herhangi bir üyelik ücreti veya abonelik gerekmez.',
      },
      {
        q: 'Oyunları oynamak için indirme veya kurulum gerekiyor mu?',
        a: 'Hayır, hiçbir dosya veya uygulama indirmen gerekmez. Tüm oyunlar doğrudan Chrome, Safari, Edge veya mobil tarayıcında saniyeler içinde açılır.',
      },
      {
        q: 'Jupki telefon ve tablette de çalışıyor mu?',
        a: 'Evet, tüm arayüz ve oyun ekranı iPhone, Android telefon, tablet ve masaüstü bilgisayarlara tam uyumludur; dokunmatik ve klavye/fare kontrollerini destekler.',
      },
      {
        q: 'Favori oyunlarımı nasıl kaydedebilirim?',
        a: 'Sağ üstten Google hesabınla ücretsiz giriş yapıp beğendiğin oyunlarda kalp (Favori) butonuna basarak tüm cihazlarında favori listeni eşitleyebilirsin.',
      },
    ],
  },
  en: {
    title: 'Frequently Asked Questions',
    items: [
      {
        q: 'Are all games on Jupki.com completely free to play?',
        a: 'Yes! Every 3D WebGL and HTML5 game on Jupki.com is 100% free to play with no subscriptions or hidden fees.',
      },
      {
        q: 'Do I need to download or install anything to play?',
        a: 'No downloads or plugins are needed. All games launch directly inside your desktop or mobile web browser in seconds.',
      },
      {
        q: 'Can I play Jupki games on my phone or tablet?',
        a: 'Yes, Jupki is optimized for iPhone, Android smartphones, tablets, and desktop computers with full touch and keyboard/mouse support.',
      },
      {
        q: 'How do I save my favorite games?',
        a: 'Sign in for free with Google and click the Favorite heart icon on any game to sync your favorite titles across all your devices.',
      },
    ],
  },
  es: {
    title: 'Preguntas Frecuentes',
    items: [
      {
        q: '¿Son gratis todos los juegos en Jupki.com?',
        a: 'Sí, todos los juegos 3D WebGL y HTML5 en Jupki.com son 100% gratuitos sin suscripciones.',
      },
      {
        q: '¿Necesito descargar algo para jugar?',
        a: 'No, todos los juegos se ejecutan al instante en tu navegador de PC, tablet o móvil sin descargas.',
      },
      {
        q: '¿Puedo guardar mis juegos favoritos?',
        a: 'Inicia sesión gratis con Google y pulsa el icono de Favorito para sincronizar tus juegos en todos tus dispositivos.',
      },
    ],
  },
  pt: {
    title: 'Perguntas Frequentes',
    items: [
      {
        q: 'Todos os jogos do Jupki.com são gratuitos?',
        a: 'Sim! Todos os jogos 3D WebGL e HTML5 no Jupki.com são 100% gratuitos.',
      },
      {
        q: 'Preciso baixar algum aplicativo para jogar?',
        a: 'Não, todos os jogos abrem diretamente no navegador do seu PC, celular ou tablet em segundos.',
      },
      {
        q: 'Como salvar meus jogos favoritos?',
        a: 'Entre gratuitamente com o Google e toque no ícone de coração para sincronizar seus favoritos.',
      },
    ],
  },
  de: {
    title: 'Häufig gestellte Fragen',
    items: [
      {
        q: 'Sind alle Spiele auf Jupki.com kostenlos?',
        a: 'Ja! Alle 3D-WebGL- und HTML5-Spiele auf Jupki.com sind komplett kostenlos spielbar.',
      },
      {
        q: 'Muss ich etwas herunterladen?',
        a: 'Nein, jedes Spiel startet direkt im Browser auf PC, Tablet oder Smartphone ohne Download.',
      },
      {
        q: 'Wie speichere ich meine Favoriten?',
        a: 'Melde dich kostenlos mit Google an und tippe bei jedem Spiel auf das Herz-Symbol.',
      },
    ],
  },
  fr: {
    title: 'Questions Fréquentes',
    items: [
      {
        q: 'Tous les jeux sur Jupki.com sont-ils gratuits ?',
        a: 'Oui, tous les jeux 3D WebGL et HTML5 sur Jupki.com sont 100 % gratuits.',
      },
      {
        q: 'Faut-il télécharger un logiciel pour jouer ?',
        a: 'Non, tous les jeux se lancent instantanément dans votre navigateur sur ordinateur, tablette ou mobile.',
      },
      {
        q: 'Comment sauvegarder mes jeux favoris ?',
        a: 'Connectez-vous gratuitement avec Google et cliquez sur le cœur pour synchroniser vos favoris.',
      },
    ],
  },
  it: {
    title: 'Domande Frequenti',
    items: [
      {
        q: 'Tutti i giochi su Jupki.com sono gratuiti?',
        a: 'Sì! Tutti i giochi 3D WebGL e HTML5 su Jupki.com sono gratuiti al 100%.',
      },
      {
        q: 'Devo scaricare qualcosa per giocare?',
        a: 'No, tutti i giochi si avviano subito nel browser su PC, tablet e smartphone senza download.',
      },
      {
        q: 'Come salvo i miei giochi preferiti?',
        a: 'Accedi gratis con Google e clicca sul cuore per sincronizzare i preferiti su tutti i dispositivi.',
      },
    ],
  },
  ru: {
    title: 'Частые вопросы',
    items: [
      {
        q: 'Все игры на Jupki.com бесплатные?',
        a: 'Да, все 3D WebGL и HTML5 игры на Jupki.com полностью бесплатны и не требуют подписок.',
      },
      {
        q: 'Нужно ли скачивать игры?',
        a: 'Нет, все игры запускаются мгновенно в браузере на ПК, планшете и телефоне без скачивания.',
      },
      {
        q: 'Как сохранить любимые игры?',
        a: 'Войдите через Google и нажмите на сердечко, чтобы синхронизировать избранное на всех устройствах.',
      },
    ],
  },
};
