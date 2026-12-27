import type { LangCode } from './i18n';
import type { StudioCategory } from './games/realCatalog';

export type SeoCategoryId = 'popular' | StudioCategory;

export interface CategorySeoInfo {
  id: SeoCategoryId;
  titleEn: string;
  titleTr: string;
  descEn: string;
  descTr: string;
  headingEn: string;
  headingTr: string;
  introEn: string;
  introTr: string;
}

export const CATEGORY_SEO: Record<SeoCategoryId, CategorySeoInfo> = {
  popular: {
    id: 'popular',
    titleEn: 'Popular Free Online Games — Play Top 3D & HTML5 Games on Jupki',
    titleTr: 'Popüler Ücretsiz Online Oyunlar — En Çok Oynanan Oyunlar | Jupki',
    descEn: 'Play the most popular free online 3D and HTML5 games instantly on Jupki.com — racing, FPS shooters, survival, sports and .io games with zero downloads.',
    descTr: 'Jupki.com üzerinde en popüler ücretsiz 3D ve HTML5 online oyunları indirmeden hemen oyna — yarış, FPS nişancı, aksiyon, spor ve .io oyunları.',
    headingEn: 'Popular Free Online Games',
    headingTr: 'En Popüler Ücretsiz Online Oyunlar',
    introEn: 'Explore Jupki’s most played 3D WebGL and HTML5 browser hits. Every game launches instantly on desktop, tablet, and mobile with zero downloads.',
    introTr: 'Jupki’de en çok oynanan 3D ve HTML5 tarayıcı oyunlarını keşfet. Tüm oyunlar bilgisayar, tablet ve telefonda indirme gerektirmeden anında açılır.',
  },
  racing: {
    id: 'racing',
    titleEn: 'Free Racing & Car Drift Games Online — Play 3D Driving Games | Jupki',
    titleTr: 'Araba Yarışı & Drift Oyunları — Ücretsiz 3D Yarış Oyunları Oyna | Jupki',
    descEn: 'Play free 3D car racing, drift, rally, motorcycle stunt, bus and truck simulator games directly in your browser on Jupki.com — no downloads needed.',
    descTr: 'Ücretsiz 3D araba yarışı, drift, ralli, motosiklet akrobasi, otobüs ve kamyon simülatörü oyunlarını tarayıcıda indirmeden hemen oyna.',
    headingEn: 'Free Racing, Drift & Driving Games',
    headingTr: 'Ücretsiz Araba Yarışı, Drift ve Sürüş Oyunları',
    introEn: 'Burn rubber across asphalt, ice, mountain cliffs and neon highways! Master drifting, nitro boosts, rally stages, stunt bikes and heavy cargo truck deliveries.',
    introTr: 'Asfalt, buz, dağ yolları ve otoyollarda hızını göster! Drift, nitro, ralli etapları, motosiklet rampaları ve kamyon sürüş oyunlarını ücretsiz oyna.',
  },
  shooter: {
    id: 'shooter',
    titleEn: 'Free 3D FPS & Shooter Games Online — Play Browser Shooters | Jupki',
    titleTr: 'Silah & FPS Nişancı Oyunları — Ücretsiz 3D Çatışma Oyunları | Jupki',
    descEn: 'Play free 5v5 tactical FPS, zombie survival shooters, arena deathmatch and 3D action gun games online on Jupki.com — instant WebGL gameplay.',
    descTr: 'Ücretsiz 5v5 taktiksel FPS, zombi hayatta kalma, arena ölüm maçı ve 3D silah oyunlarını Jupki.com üzerinde indirmeden anında oyna.',
    headingEn: 'Free 3D FPS, Tactical & Zombie Shooter Games',
    headingTr: 'Ücretsiz 3D FPS, Taktiksel ve Zombi Nişancı Oyunları',
    introEn: 'Lock and load in fast-paced 5v5 street FPS matches, third-person tactical war zones, time-loop boss arenas and endless 3D zombie survival waves.',
    introTr: '5v5 sokak çatışmaları, üçüncü şahıs taktiksel savaş alanları, zaman döngülü boss arenaları ve zombi dalgalarına karşı 3D nişancı oyunlarına hemen katıl.',
  },
  action: {
    id: 'action',
    titleEn: 'Free 3D Action, Parkour & Survival Games Online | Jupki',
    titleTr: 'Aksiyon, Obby Parkur & Hayatta Kalma Oyunları — Ücretsiz Oyna | Jupki',
    descEn: 'Play free 3D action, obby parkour, open-world chases, stickman fighting, horror escape and sandbox destruction games instantly on Jupki.com.',
    descTr: 'Ücretsiz 3D aksiyon, obby parkur, açık dünya kovalamaca, çöp adam dövüş, korku kaçış ve yıkım simülatörü oyunlarını hemen oyna.',
    headingEn: 'Free Action, Obby Parkour & Adventure Games',
    headingTr: 'Ücretsiz Aksiyon, Obby Parkur ve Macera Oyunları',
    introEn: 'Jump into open-world heists, 50-door hotel horror escapes, floating obby obstacle courses, stickman martial arts clashes and physics destruction sandboxes.',
    introTr: 'Açık dünya kovalamacaları, 50 kapılı korku oteli, uçan obby parkurları, çöp adam savaşları ve fizik tabanlı yıkım oyunlarında maceraya atıl.',
  },
  sports: {
    id: 'sports',
    titleEn: 'Free Sports Games Online — Soccer, Basketball & Volleyball | Jupki',
    titleTr: 'Spor Oyunları — Ücretsiz Futbol, Basketbol & Voleybol Oyna | Jupki',
    descEn: 'Play free online penalty shootout soccer, rooftop basketball shootout and 6v6 arcade volleyball games instantly in your browser on Jupki.com.',
    descTr: 'Ücretsiz penaltı futbol, çatı basketbolu ve 6v6 voleybol oyunlarını indirmeden telefon ve bilgisayarda hemen oyna.',
    headingEn: 'Free Online Soccer, Basketball & Volleyball Games',
    headingTr: 'Ücretsiz Online Futbol, Basketbol ve Voleybol Oyunları',
    introEn: 'Bend game-winning penalty kicks, drain rooftop basketball swishes against crosswinds and dominate 6v6 national team volleyball tournaments.',
    introTr: 'Kavisli penaltı golleri at, rüzgâra karşı çatı basketbolunda seri yakala ve 6v6 milli takım voleybol turnuvalarında kupayı kaldır.',
  },
  io: {
    id: 'io',
    titleEn: 'Free .IO & Arena Games Online — Play Instant Multiplayer Hits | Jupki',
    titleTr: '.IO Oyunları — Ücretsiz Arena & Yılan Oyunları Oyna | Jupki',
    descEn: 'Play fast-paced free .io snake battles, arena fighters and competitive browser games on Jupki.com with zero downloads on desktop and mobile.',
    descTr: 'Hızlı tempolu ücretsiz .io yılan savaşları, arena kapışmaları ve rekabetçi tarayıcı oyunlarını Jupki.com’da anında oyna.',
    headingEn: 'Free .IO & Competitive Arena Games',
    headingTr: 'Ücretsiz .IO ve Rekabetçi Arena Oyunları',
    introEn: 'Grow your 3D snake, outsmart rivals in fast arena skirmishes and climb to the top in quick-session .io games built for desktop and touch screens.',
    introTr: '3D yılanını büyüt, hızlı arena savaşlarında rakiplerini alt et ve masaüstü ile mobilde anında oynanan .io oyunlarında zirveye çık.',
  },
  puzzle: {
    id: 'puzzle',
    titleEn: 'Free Puzzle & Brain Games Online — 2048, Match 3 & Physics | Jupki',
    titleTr: 'Bulmaca & Zeka Oyunları — Ücretsiz 2048 ve Eşleştirme Oyna | Jupki',
    descEn: 'Play free online 3D Cube 2048, Match-3 candy puzzles and physics bankshot brain teasers instantly on Jupki.com — relaxing and sharp fun.',
    descTr: 'Ücretsiz 3D Küp 2048, 3’lü eşleştirme bulmacaları ve fizik tabanlı zeka oyunlarını Jupki.com’da indirmeden hemen oyna.',
    headingEn: 'Free Puzzle, 2048 & Match-3 Brain Games',
    headingTr: 'Ücretsiz Bulmaca, 2048 ve Zeka Oyunları',
    introEn: 'Sharpen your mind with physics 2048 cube merging, 100-level Match-3 combos and clever ricochet bankshot puzzles playable anywhere.',
    introTr: 'Fizik motorlu 2048 küp birleştirme, 100 bölümlü 3’lü eşleştirme komboları ve akıllı sektirme bulmacalarıyla zihnini çalıştır.',
  },
  arcade: {
    id: 'arcade',
    titleEn: 'Free Arcade & Endless Games Online — Instant Browser Fun | Jupki',
    titleTr: 'Arcade Oyunları — Ücretsiz Hızlı Tarayıcı Oyunları Oyna | Jupki',
    descEn: 'Play free online arcade, endless runners, tank wave shooters, sandbox games and quick-reflex HTML5 classics on Jupki.com.',
    descTr: 'Ücretsiz online arcade, sonsuz koşu, tank savunma, yıkım ve refleks HTML5 oyunlarını Jupki.com’da anında oyna.',
    headingEn: 'Free Arcade & Endless Browser Games',
    headingTr: 'Ücretsiz Arcade ve Refleks Oyunları',
    introEn: 'Jump straight into instant arcade action — dodge obstacles above the clouds, defend cities from robot swarms and chase high scores on any screen.',
    introTr: 'Anında arcade eğlencesine dal — bulutların üzerinde engelleri aş, şehri mekanik sürülerden koru ve her ekranda yeni rekorlar kır.',
  },
  'two-player': {
    id: 'two-player',
    titleEn: 'Free 2 Player & Multiplayer Games Online — Play With Friends | Jupki',
    titleTr: '2 Kişilik Oyunlar — Arkadaşınla Ücretsiz Online Oyun Oyna | Jupki',
    descEn: 'Play free 2 player, local co-op, 1v1 duels and online multiplayer browser games with friends on Jupki.com — zero downloads on PC and mobile.',
    descTr: 'Arkadaşınla aynı klavyeden veya online oynayabileceğin ücretsiz 2 kişilik yarış, dövüş, futbol ve çok oyunculu oyunları Jupki.com’da hemen oyna.',
    headingEn: 'Free 2 Player & Multiplayer Games',
    headingTr: 'Ücretsiz 2 Kişilik ve Çok Oyunculu Oyunlar',
    introEn: 'Challenge your friends in 1v1 duels, split-screen racing, soccer shootouts, stickman battles and online multiplayer arenas — instant play with zero downloads.',
    introTr: 'Arkadaşınla 1v1 düellolar, araba yarışları, futbol maçları, çöp adam savaşları ve çok oyunculu arenalarda hemen kapış — indirme gerektirmez.',
  },
};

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
