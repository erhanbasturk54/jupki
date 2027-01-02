export type StudioCategory = 'racing' | 'action' | 'shooter' | 'sports' | 'arcade' | 'puzzle' | 'io' | 'two-player';

export interface StudioGame {
  id: string;
  slug: string;
  title: string;
  categories: (StudioCategory | 'popular')[];
  size: 'tile-2x2' | 'tile-1x1';
  badge?: string;
  badgeColor?: string;
  description: string;
  descriptionTr?: string;
  instructions?: string;
  instructionsTr?: string;
  coverUrl: string;
  bannerUrl?: string;
  embedUrl: string;
  orientation: 'landscape' | 'portrait' | 'all' | string;
  provider: string;
  kind: 'studio';
}

/* Mathematically balanced Bento order (100% GameMonetize):
   20 × (2x2) + 20 × (1x1) = 100 cells = exact 10×10 on desktop & 4×25 on mobile with ZERO gaps! */
export const FEATURED_STUDIO_GAMES: StudioGame[] = [
  {
    "id": "gm-101476",
    "slug": "car-drift-3-mod-101476",
    "title": "Car Drift 3 Mod",
    "categories": [
      "popular",
      "racing"
    ],
    "size": "tile-2x2",
    "description": "Car Drift 3 Mod is a 3D arcade racing game with two modes. Race 4 rivals over 3 laps, or switch to Drift mode and slide through corners for big combo scores. Pick asphalt, ice or mud and feel the grip change. Choose from 8 cars, paint them, swap rims and buy exhausts and neon underglow in the Workshop. Win races to earn coins and unlock better cars. Desktop and mobile, English and Turkish.",
    "instructions": "Desktop WASD Arrow keys drive and steer Space handbrake drift R reset to track P pause C camera Mobile steer on the left GAS BRAKE DRIFT buttons on the right",
    "coverUrl": "https://img.gamemonetize.com/9w5u2qwr5910n0mufl2z9ros0hmmzvwu/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/9w5u2qwr5910n0mufl2z9ros0hmmzvwu/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/9w5u2qwr5910n0mufl2z9ros0hmmzvwu/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "badge": "HOT",
    "badgeColor": "#ef4444",
    "descriptionTr": "Car Drift 3 Mod, iki farklı moda sahip hızlı bir 3D arcade yarış oyunudur. 3 tur boyunca 4 rakibe karşı yarış veya Drift moduna geçerek virajlardan kayıp yüksek kombo puanları topla. Asfalt, buz ya da çamur zeminleri seçip yol tutuş farkını hisset. 8 farklı arabadan dilediğini seç, boyasını ve jantlarını değiştir, egzoz ve neon alt aydınlatma tak.",
    "instructionsTr": "Bilgisayar: WASD veya Ok tuşları ile sür, Boşluk ile el freni/drift, R ile piste dön, P ile duraklat, C ile kamera değiştir. Mobil: Soldan yönlendir, sağdaki GAZ, FREN ve DRIFT butonlarını kullan."
  },
  {
    "id": "gm-98753",
    "slug": "rota-5v5-tactical-street-fps-98753",
    "title": "ROTA 5v5: Tactical Street FPS",
    "categories": [
      "popular",
      "shooter",
      "action"
    ],
    "size": "tile-2x2",
    "description": "ROTA 5x5 Street Syndicate is a fast-paced 5v5 tactical 3D first-person shooter! Choose between Street Syndicate or SWAT SpecOps across 12 4K operator skins with matching first-person gloves, Molotovs, Akimbo pistols, ballistic shields, E34 drive-by breaches and 4K FPV drones.",
    "instructions": "PC WASD - Move Shift - Sprint Space - Jump C - Slide LMB - Shoot RMB - Aim R - Reload E - Use Pickup 1-3 Q - Switch Gun F - Inspect & Karambit G - Grenade H - Medkit Mobile Full Touch HUD & AutoAim",
    "coverUrl": "https://img.gamemonetize.com/spjibigzd8xsqj56zetfv1c61phdirkl/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/spjibigzd8xsqj56zetfv1c61phdirkl/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/spjibigzd8xsqj56zetfv1c61phdirkl/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "badge": "HOT",
    "badgeColor": "#ff385c",
    "descriptionTr": "ROTA 5v5: Tactical Street FPS, yüksek tempolu 5'e 5 taktiksel 3D nişancı oyunudur! Street Syndicate veya SWAT SpecOps ekibini seç; 12 farklı 4K operatör kostümü, Molotof kokteyli, çift tabanca, balistik kalkan, araçlı baskınlar ve FPV dronlarla sokak çatışmalarında takımını zafere taşı.",
    "instructionsTr": "Bilgisayar: WASD hareket, Shift koşu, Boşluk zıplama, C kayma, Sol Tık ateş, Sağ Tık nişan, R şarjör, E etkileşim, 1-3/Q silah değiştir, G el bombası, H ilk yardım. Mobil: Tam dokunmatik kontroller ve otomatik nişan."
  },
  {
    "id": "gm-96132",
    "slug": "snake-rush-3d-96132",
    "title": "Snake Rush 3D",
    "categories": [
      "popular",
      "io",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Snake Rush 3D is a 3D snake battle game where eating is the whole point: swallow food to stretch longer, hunt any rival smaller than you, and dodge everyone bigger. You start tiny, so play it safe at first — steer with a tap or a swipe, vacuum up the food scattered around the arena, and let your body grow.",
    "instructions": "On PC and Mobile Click and drag to play",
    "coverUrl": "https://img.gamemonetize.com/c5y7cjjyewu7776vafzjav6jfvlbkga5/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/c5y7cjjyewu7776vafzjav6jfvlbkga5/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/c5y7cjjyewu7776vafzjav6jfvlbkga5/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "badge": "HOT",
    "badgeColor": "#06b6d4",
    "descriptionTr": "Snake Rush 3D, arenadaki yemleri toplayarak büyüdüğün eğlenceli bir 3D yılan kapışması oyunudur. Küçük başla, etraftaki yemleri toplayıp uzadıkça kendinden küçük rakipleri avla ve daha büyük yılanlardan ustaca kaçarak liderliğe yüksel.",
    "instructionsTr": "Bilgisayar ve Mobil: Oynamak ve yılanı yönlendirmek için ekrana tıklayıp/dokunup sürükle."
  },
  {
    "id": "gm-101852",
    "slug": "cube-2048-101852",
    "title": "Cube 2048",
    "categories": [
      "popular",
      "puzzle"
    ],
    "size": "tile-1x1",
    "description": "Cube 2048 is a number merging game with real physics. Aim down the lane, shoot your cube and match pairs to build bigger numbers. How to play: - Drag to aim and release to shoot - Two cubes with the same number merge into one with double the value - Quick merges in a row build a chain and multiply your points - The run ends when cubes settle across the front line Goal: - Reach the 2048 cube, then keep going for a...",
    "instructions": "Mouse Touch drag left and right to aim then release to shoot the cube",
    "coverUrl": "https://img.gamemonetize.com/d9835z6ozcwf839886y2tcklpxu3cvvc/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/d9835z6ozcwf839886y2tcklpxu3cvvc/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/d9835z6ozcwf839886y2tcklpxu3cvvc/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "badge": "NEW",
    "badgeColor": "#8b5cf6",
    "descriptionTr": "Cube 2048, gerçekçi fizik motoruna sahip sürükleyici bir sayı birleştirme bulmacasıdır. Parkur boyunca nişan alıp küpünü fırlat, aynı sayıdaki küpleri çarpıştırarak iki katına çıkar. Üst üste hızlı birleştirmelerle kombo puanı kazan ve 2048 küpüne ulaş!",
    "instructionsTr": "Bilgisayar ve Mobil: Nişan almak için sola/sağa sürükle, küpü fırlatmak için bırak."
  },
  {
    "id": "gm-92388",
    "slug": "rampvortex-x-mega-bike-stunts-92388",
    "title": "RampVortex X: Mega Bike Stunts",
    "categories": [
      "popular",
      "racing",
      "action"
    ],
    "size": "tile-2x2",
    "description": "RampVortex X: Mega Bike Stunts is an exciting 3D motorcycle stunt game where you ride powerful bikes across massive ramps and challenging tracks. Perform incredible jumps, maintain your balance, and complete thrilling stunt missions. Test your riding skills, conquer dangerous obstacles, and become the ultimate bike stunt master!",
    "instructions": "W Up Arrow Accelerate S Down Arrow Brake Reverse A Left Arrow Steer Left D Right Arrow Steer Right",
    "coverUrl": "https://img.gamemonetize.com/1s6t1t0vmqrf57sabyh9l4qhc9vq9x2w/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/1s6t1t0vmqrf57sabyh9l4qhc9vq9x2w/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/1s6t1t0vmqrf57sabyh9l4qhc9vq9x2w/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "badge": "HOT",
    "badgeColor": "#f97316",
    "descriptionTr": "RampVortex X: Mega Bike Stunts, devasa rampalarda ve zorlu parkurlarda güçlü motosikletlerle akrobasi yaptığın heyecan verici bir 3D motor oyunudur. İnanılmaz sıçrayışlar gerçekleştir, havada dengeni koru, tehlikeli engelleri aş ve akrobasi ustası ol!",
    "instructionsTr": "W / Yukarı Ok: Gaz · S / Aşağı Ok: Fren ve Geri · A / Sol Ok: Sola Dön · D / Sağ Ok: Sağa Dön."
  },
  {
    "id": "gm-101716",
    "slug": "door-blox-50-doors-hotel-horror-101716",
    "title": "DOOR BLOX 50 Doors Hotel Horror",
    "categories": [
      "popular",
      "action",
      "io"
    ],
    "size": "tile-2x2",
    "description": "Escape the haunted hotel through 50 doors! Play solo, with a bot buddy, or online with up to 4 friends. Hide in closets when the lights flicker, find keys, collect coins, unlock funny skins like Banana Bua and Toilet Head, and survive the monsters behind every door. How far can you get?",
    "instructions": "Mouse click or tap to play PC WASD Arrow keys to move mouse to look click Mobile touch controls on-screen joystick",
    "coverUrl": "https://img.gamemonetize.com/opxam2anay47gssnt7qcz6pm2t4gsby6/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/opxam2anay47gssnt7qcz6pm2t4gsby6/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/opxam2anay47gssnt7qcz6pm2t4gsby6/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "badge": "NEW",
    "badgeColor": "#ef4444",
    "descriptionTr": "DOOR BLOX 50 Doors Hotel Horror oyununda perili otelden 50 kapıyı geçerek kaç! Tek başına, bot arkadaşınla veya 4 kişiye kadar çevrimiçi oyna. Işıklar titrediğinde dolaplara saklan, anahtarları bul, altın topla, eğlenceli kostümler aç ve her kapının ardındaki canavarlardan sağ kurtul.",
    "instructionsTr": "Bilgisayar: WASD veya Ok tuşları ile hareket et, fare ile etrafa bak ve tıkla. Mobil: Ekrandaki dokunmatik joystick ve aksiyon butonlarını kullan."
  },
  {
    "id": "gm-99887",
    "slug": "penalty-blitz-soccer-cup-99887",
    "title": "Penalty Blitz: Soccer Cup",
    "categories": [
      "popular",
      "sports"
    ],
    "size": "tile-1x1",
    "description": "Take the decisive kick and make the save in Penalty Blitz: Soccer Cup. Swipe a curve past a diving keeper, then tap the incoming shot to defend your goal. Win three knockout matches under the stadium lights to lift the cup. Each penalty shootout starts with three kicks per side and a tie goes to sudden death. In Daily 8, aim for moving targets and chase a new high score in eight shots.",
    "instructions": "Swipe from the ball to the goal to shoot Bend your swipe to add curve or tap a spot for a straight shot As keeper tap the flashing target before the ball arrives Use the arrow keys to aim Space to shoot or dive and Esc to pause",
    "coverUrl": "https://img.gamemonetize.com/oeq629zkjc0j67ct12hrfp64wg0g1wvp/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/oeq629zkjc0j67ct12hrfp64wg0g1wvp/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/oeq629zkjc0j67ct12hrfp64wg0g1wvp/",
    "orientation": "portrait",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Penalty Blitz: Soccer Cup'ta kritik penaltıyı gole çevir ve kalede devleş! Kaleciyi ters köşeye yatırmak için kavisli şutlar çek, ardından rakip şutlara zamanında dokunarak kurtarış yap. Üç eleme turunu kazanıp kupayı kaldır veya Günlük 8 modunda hareketli hedefleri vur.",
    "instructionsTr": "Şut çekmek için toptan kaleye doğru kaydır (kavis için yay çiz). Kaleciyken parlayan hedefe zamanında dokun. Bilgisayarda Ok tuşları + Boşluk, duraklatmak için Esc."
  },
  {
    "id": "gm-95815",
    "slug": "zippy-obby-stage-sprint-95815",
    "title": "Zippy Obby Stage Sprint",
    "categories": [
      "popular",
      "arcade",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Zippy Obby: Stage Sprint is a bright 3D obby with 64 stages in eight worlds above a lava sea. Run and jump across floating islands, dodge spinning bars, swinging hammers and sliding walls, collect star coins, hatch pets and climb the endless Sky Tower. Three hearts and checkpoints keep it fair, and upgrades are never required.",
    "instructions": "WASD Arrow keys move Space jump again in the air to double jump Shift dash after the upgrade Q E or mouse turn camera P pause Mobile left stick to move JUMP and DASH buttons",
    "coverUrl": "https://img.gamemonetize.com/b3vfzl7dfuss4gwo4t1ky1tklel2uaju/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/b3vfzl7dfuss4gwo4t1ky1tklel2uaju/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/b3vfzl7dfuss4gwo4t1ky1tklel2uaju/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Zippy Obby: Stage Sprint, lav denizinin üzerinde 8 farklı dünya ve 64 bölümden oluşan renkli bir 3D parkur (obby) oyunudur. Uçan adalardan atla, dönen çubuklar ve sallanan çekiçlerden kaç, yıldız topla, evcil hayvan çıkar ve sonsuz Gökyüzü Kulesi'ne tırman.",
    "instructionsTr": "Bilgisayar: WASD / Ok tuşları hareket, Boşluk zıplama (havada çift zıplama), Shift atılma, Q/E veya fare kamera, P duraklat. Mobil: Sol joystick ile yürü, ZIPLA ve ATIL butonlarını kullan."
  },
  {
    "id": "gm-99913",
    "slug": "rooftop-hoops-basketball-shootout-99913",
    "title": "Rooftop Hoops: Basketball Shootout",
    "categories": [
      "sports",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Shoot hoops above the city in this free basketball game. Drag to line up your shot and release to score. Hit clean swishes, bounce shots off the backboard and build a hot streak. Beat 36 challenges with moving hoops and crosswinds, try the Daily 10 or see how far you can go with three lives in Survival. Earn stars to unlock new basketballs and share your best score. Play in portrait on mobile or desktop.",
    "instructions": "Tap the hoop or hold and drag to preview the shot Release to shoot Aim ahead of moving rims and against the wind On desktop use the mouse or arrow keys to aim Space to shoot and Esc to pause",
    "coverUrl": "https://img.gamemonetize.com/3tuut7si7yrkuirc2za9ns2nwihfhqqq/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/3tuut7si7yrkuirc2za9ns2nwihfhqqq/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/3tuut7si7yrkuirc2za9ns2nwihfhqqq/",
    "orientation": "portrait",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Rooftop Hoops, şehrin çatılarında oynanan keyifli bir basketbol atış oyunudur. Nişan almak için sürükleyip bırak, panyadan sektir veya deliksiz basketlerle seri yakala. Hareketli potalar ve rüzgârla dolu 36 görevi tamamla, Günlük 10 veya Hayatta Kalma modunda rekor kır.",
    "instructionsTr": "Atışı ayarlamak için ekrana basılı tutup sürükle ve bırak. Hareketli potalarda ve rüzgârda ön alarak nişan al. Bilgisayarda fare veya Ok tuşları + Boşluk, duraklatmak için Esc."
  },
  {
    "id": "gm-101212",
    "slug": "stickman-conquest-101212",
    "title": "Stickman Conquest",
    "categories": [
      "action"
    ],
    "size": "tile-1x1",
    "description": "Build your stickman army and conquer Anatolia! Mine gold and crystal, train swordsmen, archers, spearmen, shieldbearers, healers and battering rams, then march on the enemy castle across a long scrolling battlefield. Every unit type wears its own costume. Capture the watchtower, use Arrow Rain and War Cry, or take control of any soldier and fight yourself.",
    "instructions": "Desktop click unit buttons to train use Retreat Defend Attack to command your army drag to scroll Click a soldier to control him A D walk Space attack Esc release Mobile tap buttons swipe to scroll tap a soldier and use the on-screen contro",
    "coverUrl": "https://img.gamemonetize.com/6oc43yrowcvraoyd6a690xvh5gbuxko0/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/6oc43yrowcvraoyd6a690xvh5gbuxko0/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/6oc43yrowcvraoyd6a690xvh5gbuxko0/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Stickman Conquest'te çöp adam ordunu kur ve kaleleri fethet! Altın ve kristal çıkar; kılıçlı, okçu, mızraklı, kalkanlı, şifacı ve koçbaşı birlikleri eğitip düşman kalesine yürü. Ok Yağmuru ve Savaş Çığlığı yeteneklerini kullan veya dilediğin askerin kontrolünü doğrudan eline al!",
    "instructionsTr": "Bilgisayar: Birlik butonlarıyla asker eğit; Geri Çekil, Savun, Saldır komutlarını ver. Bir askere tıklayarak A/D ile yürüt, Boşluk ile saldır, Esc ile bırak. Mobil: Dokunmatik butonlar ve kaydırma."
  },
  {
    "id": "gm-100776",
    "slug": "zombie-frontier-3d-last-survivor-100776",
    "title": "Zombie Frontier 3D: Last Survivor",
    "categories": [
      "popular",
      "shooter",
      "action"
    ],
    "size": "tile-2x2",
    "description": "Survive endless waves of mutant zombies in Zombie Frontier 3D! Choose from 6 elite special forces operatives, dodge between exploding cars, capture parachute supply drops, and build unstoppable roguelike perk synergies like Chain Lightning, Orbital Sawblades, Cryo Rounds, and Laser Combat Drones.",
    "instructions": "PC WASD Arrows - Move Space - Roll G - Grenade T - Turret 1-8 Q E - Switch Guns C - 3D Camera LMB Auto-Aim - Shoot Mobile Touch anywhere for virtual joystick tap skill buttons on the right",
    "coverUrl": "https://img.gamemonetize.com/sjimppzg35ofvl02q36c6cvpavi2334c/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/sjimppzg35ofvl02q36c6cvpavi2334c/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/sjimppzg35ofvl02q36c6cvpavi2334c/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "badge": "HOT",
    "badgeColor": "#ff385c",
    "descriptionTr": "Zombie Frontier 3D'de bitmeyen mutant zombi dalgalarına karşı hayatta kal! 6 elit özel kuvvet askerinden birini seç, patlayan araçların arasından sıyrıl, paraşütle inen ikmal kutularını kap ve Zincirleme Yıldırım, Dönen Testere, Buz Mermisi ve Lazer Dron gibi güçlü yetenek kombinasyonları kur.",
    "instructionsTr": "Bilgisayar: WASD / Ok tuşları hareket, Boşluk takla, G bomba, T taret, 1-8 / Q / E silah değiştir, C kamera, Sol Tık ateş. Mobil: Sanal joystick ve sağdaki yetenek butonları."
  },
  {
    "id": "gm-100485",
    "slug": "apex-rush-3d-100485",
    "title": "APEX RUSH 3D",
    "categories": [
      "popular",
      "racing"
    ],
    "size": "tile-2x2",
    "description": "APEX RUSH is a fast 3D sunset-highway racer for phone, tablet and computer. Dodge traffic, graze cars to build combos and charge nitro, grab coins and chase your best score. Close passes make you FASTER! Unlock 21 original cars, including a Premium Collection of hypercars. Customize paint, wheels, aero parts, stripes, glow and your own text — preview everything free first.",
    "instructions": "Touch left right buttons or swipe to steer hold NITRO to boost BRAKE to slow down Steering-wheel mode drag the wheel and tap the pedals Tilt mode tilt your phone to steer Keyboard A D or arrow keys steer W Up or Space nitro S Down brake E",
    "coverUrl": "https://img.gamemonetize.com/t6gi99jid6uc995x9tzicwh1sjpyuuip/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/t6gi99jid6uc995x9tzicwh1sjpyuuip/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/t6gi99jid6uc995x9tzicwh1sjpyuuip/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "APEX RUSH 3D, telefon, tablet ve bilgisayar için yüksek hızlı bir otoyol yarış oyunudur. Trafikten makas atarak geç, araçlara yakın geçip kombo ve nitro doldur, altın topla ve rekorunu geliştir. 21 özgün arabayı açıp boyasını, jantlarını ve neonlarını özelleştir.",
    "instructionsTr": "Mobil: Sol/sağ butonları, kaydırma, direksiyon veya telefonu eğerek yönlendir; NITRO ile hızlan, FREN ile yavaşla. Bilgisayar: A/D veya Ok tuşları yön, W/Yukarı/Boşluk nitro, S/Aşağı fren."
  },
  {
    "id": "gm-95509",
    "slug": "special-strike-js-95509",
    "title": "Special Strike JS",
    "categories": [
      "popular",
      "shooter",
      "io"
    ],
    "size": "tile-2x2",
    "description": "Special Strike JS is a fast-paced 3D first-person shooter featuring 4v4 Team Deathmatch battles against intelligent bots. Choose your team, customize your soldier, and select from six weapons. Explore 10 unique maps, including urban streets, desert markets, industrial complexes, a luxury mansion, and an airport terminal. Each round lasts three minutes, and the team with the most kills wins.",
    "instructions": "WASD move · Mouse aim · Click fire · R reload · 1 – 6 weapons · Space jump · C toggle crouch · Shift walk · RMB scope light · Tab scores · Esc menu · M sound",
    "coverUrl": "https://img.gamemonetize.com/shfn30uwvq4esv60j8hijegxiubj6rzn/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/shfn30uwvq4esv60j8hijegxiubj6rzn/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/shfn30uwvq4esv60j8hijegxiubj6rzn/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "badge": "HOT",
    "badgeColor": "#0ea5e9",
    "descriptionTr": "Special Strike JS, akıllı botlara karşı 4v4 Takım Ölüm Maçı oynanan hızlı bir 3D FPS oyunudur. Takımını seç, askerini özelleştir ve 6 farklı silahla şehir sokaklarından çöl pazarına, lüks malikâneden havalimanı terminaline kadar 10 benzersiz haritada 3 dakikalık turları kazan.",
    "instructionsTr": "WASD hareket · Fare nişan · Sol Tık ateş · R şarjör · 1-6 silahlar · Boşluk zıplama · C çömelme · Shift yürüme · Sağ Tık dürbün · Tab skor · Esc menü · M ses."
  },
  {
    "id": "gm-101096",
    "slug": "wheels-and-wanted-101096",
    "title": "Wheels And Wanted",
    "categories": [
      "popular",
      "racing",
      "action"
    ],
    "size": "tile-2x2",
    "description": "Wheels & Wanted is a 3D open-world action game set in Saltmere, a sunny harbor city with a crooked side. Nico comes home to find his fathers garage stolen by the Aurex corporation. With his crew, he sets out to take it back. Two modes: a story with 20 missions full of car chases, bridge jumps and heists, or free roam with the whole city open.",
    "instructions": "WASD - move drive Mouse - look Shift - sprint Space - jump handbrake F - enter or leave a vehicle E - interact Right click - aim Left click - fire or punch C - crouch dive Q - cover Tab - weapon wheel K - switch character B - heal M - map T - phon",
    "coverUrl": "https://img.gamemonetize.com/y6ylb7hogxmh8vuplmgsqjjhkly3twhb/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/y6ylb7hogxmh8vuplmgsqjjhkly3twhb/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/y6ylb7hogxmh8vuplmgsqjjhkly3twhb/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Wheels & Wanted, liman şehri Saltmere'de geçen 3D açık dünya aksiyon oyunudur. Nico'nun çalınan garajını geri almak için ekibinle araba kovalamacaları, köprü atlayışları ve soygunlarla dolu 20 hikâye görevini tamamla veya serbest sürüş modunda tüm şehri keşfet.",
    "instructionsTr": "WASD yürü/sür · Fare bak · Shift koş · Boşluk zıpla/el freni · F araca bin/in · E etkileşim · Sağ Tık nişan · Sol Tık ateş/yumruk · C çömel · Q siper · Tab silah seç · B iyileş · M harita."
  },
  {
    "id": "gm-100836",
    "slug": "volley-blitz-100836",
    "title": "Volley Blitz",
    "categories": [
      "sports",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Volley Blitz is a fast-paced 6v6 arcade volleyball game built for instant browser play! Pick from 6 national teams (IND, BRA, JPN, USA, ITA, POL) and battle through Best-of-3 sets with authentic 3-touch plays (Pass, Set, Spike), clockwise rotation on side-out, monster blocks, and automatic court swaps between sets.",
    "instructions": "Desktop • WASD Arrow Keys – Move player & aim serves spikes • Space J or Left Click – Hold & release to Serve Pass Set in rally • K Shift or Right Click – 1-Tap Jump & Spike Net Block • E",
    "coverUrl": "https://img.gamemonetize.com/g8lktiek8rqv3ltk4ocd1ii5f1y4a4e2/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/g8lktiek8rqv3ltk4ocd1ii5f1y4a4e2/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/g8lktiek8rqv3ltk4ocd1ii5f1y4a4e2/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Volley Blitz, tarayıcıda anında oynanan yüksek tempolu bir 6v6 arcade voleybol oyunudur! 6 milli takımdan (Brezilya, Japonya, ABD, İtalya, Polonya, Hindistan) birini seç; gerçekçi 3 pas kuralı (Karşılama, Pas, Smaç), bloklar ve 3 setlik maçlarla şampiyonluğa ulaş.",
    "instructionsTr": "Bilgisayar: WASD / Ok tuşları hareket ve nişan · Boşluk / J / Sol Tık basılı tutup bırakarak servis/pas · K / Shift / Sağ Tık zıplama, smaç ve blok."
  },
  {
    "id": "gm-101703",
    "slug": "puffer-bankshot-101703",
    "title": "Puffer Bankshot",
    "categories": [
      "puzzle",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "One well-timed puff can rescue three octopuses and set up your next shot. Aim a little pufferfish across 15 reefs, follow the dotted path and bounce off striped drums to reach bubbles around corners. Tap again in mid-shot to puff up, pop nearby bubbles and stop. Gold rings only break after a bounce, and paired whirlpools carry your shot across the pool without changing its angle.",
    "instructions": "Mouse or touch Aim at the water and release to launch Tap or click again in motion to puff and stop Keyboard Arrow keys to aim Space to launch or puff P to pause R to restart M to toggle sound",
    "coverUrl": "https://img.gamemonetize.com/38way62h4ifysn6fyand4e1ztdv0m0a7/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/38way62h4ifysn6fyand4e1ztdv0m0a7/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/38way62h4ifysn6fyand4e1ztdv0m0a7/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Puffer Bankshot'ta iyi zamanlanmış tek bir şişme hamlesiyle üç ahtapotu kurtarabilirsin! 15 mercan resifinde balon balığını nişan al, çizgili tamburlardan sektir ve köşelerdeki baloncuklara ulaş. Havadayken tekrar dokunarak şişip etrafındaki baloncukları patlat.",
    "instructionsTr": "Fare / Dokunmatik: Suya doğru nişan alıp fırlatmak için bırak; hareket halindeyken şişip durmak için tekrar tıkla/dokun. Klavye: Ok tuşları nişan, Boşluk fırlat/şiş, P duraklat, R yeniden başlat."
  },
  {
    "id": "gm-100803",
    "slug": "truck-rush-city-offroad-100803",
    "title": "Truck Rush: City & Offroad",
    "categories": [
      "racing",
      "action"
    ],
    "size": "tile-2x2",
    "description": "Truck Rush: City & Offroad is a 3D truck driving game about hauling heavy cargo through busy city streets and rough mountain roads. Walk to your truck, climb into the cab, hitch the trailer and deliver the load before time runs out.2 maps: City and Offroad - 40 levels, 20 on each map - 6 trucks to unlock and 4 drivers to choose from - Trailer hitching and cargo delivery jobs - City traffic, toll plazas and police...",
    "instructions": "W Up Arrow - Accelerate S Down Arrow - Brake Reverse A D Left Right Arrows - Steer Space - Handbrake F - Attach trailer E - Get in out of the truck C - Change camera H - Horn Z X - Left right indicator V - Hazard lights R - Reset truck P -",
    "coverUrl": "https://img.gamemonetize.com/9eradns227ngnqey4e15g0netgg5ia4h/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/9eradns227ngnqey4e15g0netgg5ia4h/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/9eradns227ngnqey4e15g0netgg5ia4h/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Truck Rush: City & Offroad, yoğun şehir trafiğinde ve zorlu dağ yollarında ağır yük taşıdığın 3D kamyon sürme oyunudur. Kamyonuna bin, dorseyi bağla ve süre dolmadan yükü teslim et. Şehir ve Offroad olmak üzere 2 haritada 40 bölüm, 6 kamyon ve 4 sürücü seni bekliyor.",
    "instructionsTr": "W / Yukarı Ok gaz · S / Aşağı Ok fren ve geri · A/D veya Ok tuşları direksiyon · Boşluk el freni · F dorse bağla · E kamyona bin/in · C kamera · H korna · Z/X sinyal · V dörtlüler · R sıfırla."
  },
  {
    "id": "gm-101591",
    "slug": "echo-squad-101591",
    "title": "Echo Squad",
    "categories": [
      "shooter",
      "action"
    ],
    "size": "tile-2x2",
    "description": "Your only teammates are your own past selves. Echo Squad is a 3D third-person boss shooter with a time loop. You get about 15 seconds against a boss you cannot beat alone. When the time runs out, everything rewinds and your last attempt fights again beside you as an echo. Repeat it and build a full squad out of one player.",
    "instructions": "Desktop WASD to move mouse to aim hold the mouse button to shoot SPACE jumps E or right click uses your skill Keys 1 to 5 pick a class P pauses Touch left thumb moves right thumb aims and shoots by itself JUMP and SKILL buttons on the right",
    "coverUrl": "https://img.gamemonetize.com/3qsjy9lcyhksc6mt6f60rm5wtx9mpxxh/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/3qsjy9lcyhksc6mt6f60rm5wtx9mpxxh/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/3qsjy9lcyhksc6mt6f60rm5wtx9mpxxh/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Echo Squad, zaman döngüsüne sahip benzersiz bir 3D boss savaş oyunudur! Tek başına yenemeyeceğin dev boss'a karşı 15 saniyen var. Süre dolduğunda zaman başa sarılır ve önceki denemelerin senin yanında 'yankı' olarak savaşmaya devam eder. Tek başına tam bir takım kur!",
    "instructionsTr": "Bilgisayar: WASD hareket, fare nişan, sol tık basılı tut ateş, Boşluk zıpla, E veya sağ tık özel yetenek, 1-5 sınıf seç, P duraklat. Mobil: Sol başparmak hareket, sağ başparmak nişan ve otomatik ateş."
  },
  {
    "id": "gm-99125",
    "slug": "real-rally-3d-99125",
    "title": "REAL RALLY 3D",
    "categories": [
      "racing"
    ],
    "size": "tile-2x2",
    "description": "The clock keeps running when you slide off the road. Get a white turbo hatchback through three forest stages, dodge the trees and keep both headlights working for Midnight Pass. Try the cockpit view to see the driver reach for the gear lever, or switch to chase view to watch the back end slide. Each stage has two split times and a gold time to beat.",
    "instructions": "Desktop WASD or arrows Drive Space Handbrake C Camera E Q Shift up down in manual R Recover P Pause Mobile Arrows Steer GAS BRAKE Pedals HAND BRAKE Handbrake CAM Camera - Shift in manual RESET Recover Pause Pause",
    "coverUrl": "https://img.gamemonetize.com/rwl3ndcbkzx4kwgegwllhprjh2uxaabi/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/rwl3ndcbkzx4kwgegwllhprjh2uxaabi/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/rwl3ndcbkzx4kwgegwllhprjh2uxaabi/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "REAL RALLY 3D'de yoldan çıksan bile kronometre işlemeye devam eder! Turbo hatchback ralli aracınla üç orman etabında ağaçlardan sıyrıl, gece etabında farlarını sağlam tut ve altın süreyi geç. İster kokpit kamerasından ister takip kamerasından virajları yanlayarak dön.",
    "instructionsTr": "Bilgisayar: WASD veya Ok tuşları sürüş, Boşluk el freni, C kamera, E/Q manuel vites, R yola dön, P duraklat. Mobil: Oklarla yönlendir, GAZ, FREN ve EL FRENİ pedallarını kullan."
  },
  {
    "id": "gm-92091",
    "slug": "tnt-boom-nuke-bomb-sandbox-92091",
    "title": "TNT Boom: Nuke & Bomb Sandbox",
    "categories": [
      "action",
      "arcade"
    ],
    "size": "tile-2x2",
    "description": "TNT Boom is a blocky destruction simulator where every building can be blown apart. Plant TNT, C4 and nukes, hit the detonator and watch towers topple and break into thousands of physics blocks. Explosives for every kind of chaos: TNT and C4 for precise demolition, napalm, cluster bombs, a nuke with a mushroom cloud, the giant Tsar Bomba and a black hole bomb that swallows the debris.",
    "instructions": "WASD walk Mouse look Left click fire place charge Right click second action Mouse wheel hotbar Space jump Ctrl run T detonate E Tab inventory F fly Q slow motion V replay R restart Esc pause Mobile stick swipe to look on-screen button",
    "coverUrl": "https://img.gamemonetize.com/fjvzho7j240k9b9fhza2lr0kjv4a4ln0/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/fjvzho7j240k9b9fhza2lr0kjv4a4ln0/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/fjvzho7j240k9b9fhza2lr0kjv4a4ln0/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "TNT Boom: Nuke & Bomb Sandbox, tüm binaları parçalayabileceğin blok tarzı bir yıkım simülatörüdür. TNT, C4, napalm, misket bombası, nükleer bomba, dev Çar Bombası ve enkazı yutan kara delik bombası yerleştir; fünyeye bas ve kulelerin binlerce fizik bloğuna dağılışını izle!",
    "instructionsTr": "WASD yürü · Fare bak · Sol Tık yerleştir/ateş · Sağ Tık ikincil aksiyon · Boşluk zıpla · Ctrl koş · T patlat · E/Tab envanter · F uç · Q ağır çekim · V tekrar izle · R sıfırla. Mobil: Dokunmatik joystick ve butonlar."
  },
  {
    "id": "gm-101847",
    "slug": "rooftop-rivals-101847",
    "title": "Rooftop Rivals",
    "categories": [
      "action",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Battle across rooftop stages in this 2D arcade fighter! Choose a fighter, face CPU opponents in solo mode, or challenge a friend in 2-player mode. Win fights, earn coins, unlock fighters and upgrades, and progress through stages. Play with keyboard or mobile touch controls.",
    "instructions": "Player 1 Use the on-screen instructions for keyboard controls Player 2 Use the second-player keyboard controls Mobile Use the on-screen touch controls Defeat your opponent to win each fight",
    "coverUrl": "https://img.gamemonetize.com/hkpmlgftx3dz3332huum19bvjd95j6ye/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/hkpmlgftx3dz3332huum19bvjd95j6ye/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/hkpmlgftx3dz3332huum19bvjd95j6ye/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Rooftop Rivals'ta çatı arenalarında nefes kesen 2D arcade dövüşlere katıl! Dövüşçünü seç, tek oyunculu modda yapay zekâya karşı savaş veya 2 oyunculu modda aynı cihazda arkadaşına meydan oku. Maçları kazan, altın topla, yeni dövüşçüler ve geliştirmeler aç.",
    "instructionsTr": "1. Oyuncu ve 2. Oyuncu: Ekranda gösterilen klavye tuşlarını kullan. Mobil: Ekrandaki dokunmatik dövüş kontrolleriyle rakibini yen."
  },
  {
    "id": "gm-99530",
    "slug": "obby-swing-for-egg-99530",
    "title": "Obby Swing for Egg",
    "categories": [
      "arcade",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Swing on webs between floating islands, reach the nest at the end of each biome, grab an egg and swing home with a flying guardian right behind you. Hatch the egg on your farm, earn coins from your animals, then rebirth to get more swings and reach the next biome. Each biome asks for one more swing in a row than the last, so every rebirth takes you further across the sky.",
    "instructions": "Move with WASD look with the mouse jump with Space Hold the left mouse button or F to shoot a web at the highlighted hook release to fly forward Islands refill your swings E grabs an egg or uses a shop R opens Rebirth I your eggs H your farm P s",
    "coverUrl": "https://img.gamemonetize.com/ugfu739wcw45ubufklzj091y6e97bfwx/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/ugfu739wcw45ubufklzj091y6e97bfwx/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/ugfu739wcw45ubufklzj091y6e97bfwx/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Obby Swing for Egg'de uçan adalar arasında ağ atarak sallan, her biyomun sonundaki yuvadan yumurtayı kap ve peşindeki uçan muhafızdan kaçarak çiftliğine dön! Yumurtaları çatlatıp altın kazan, yeniden doğuş (Rebirth) yaparak daha fazla ağ hakkı aç ve yeni gökyüzü adalarına ulaş.",
    "instructionsTr": "WASD hareket · Fare bak · Boşluk zıpla · Sol Tık veya F basılı tutup ağ fırlat, bırakarak uç · E yumurta al/mağaza · R Rebirth · I yumurtalar · H çiftlik."
  },
  {
    "id": "gm-101662",
    "slug": "duststamp-rally-101662",
    "title": "Duststamp Rally",
    "categories": [
      "racing",
      "sports"
    ],
    "size": "tile-1x1",
    "description": "Chase your distance record across 15 off-road locations, from Sunrise Mesa to Twilight Gorge. Keep the car upright on steep hills, chain flips for stunt coins, and grab fuel before the tank runs out. Spend your earnings on eight vehicles, four upgrade paths per vehicle, and new locations. Try a timed route if you want a shorter challenge.",
    "instructions": "Keyboard Hold D W or Up to drive and A S or Down to brake In the air use Drive and Brake to control the car ' s pitch Press Esc or P to pause Touch Hold the on-screen Drive or Brake pedal Use the pedals to adjust your landing and tap Pause",
    "coverUrl": "https://img.gamemonetize.com/p3v5xts00qn5e6eb5q5zz6cjuif23wtv/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/p3v5xts00qn5e6eb5q5zz6cjuif23wtv/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/p3v5xts00qn5e6eb5q5zz6cjuif23wtv/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Duststamp Rally'de 15 zorlu off-road parkurunda mesafe rekorunun peşine düş! Dik tepelerde aracını devirmeden ilerle, havada taklalar atarak akrobasi altını kazan ve yakıtın bitmeden bidonları topla. Kazandıklarınla 8 araç, 4 geliştirme yolu ve yeni haritalar aç.",
    "instructionsTr": "Klavye: D / W / Yukarı Ok gaz, A / S / Aşağı Ok fren; havadayken aracın açısını dengelemek için gaz ve freni kullan, Esc/P duraklat. Mobil: Ekrandaki Gaz ve Fren pedallarına basılı tut."
  },
  {
    "id": "gm-101447",
    "slug": "sugar-fiesta-match-3-101447",
    "title": "Sugar Fiesta Match 3",
    "categories": [
      "puzzle"
    ],
    "size": "tile-1x1",
    "description": "Sugar Fiesta is a colorful match-3 puzzle with 100 handcrafted levels. Swap candies to make rows of three or more, create striped, wrapped and rainbow specials, and combine them for huge chain reactions. Clear jelly, break cream, stop spreading chocolate and bring the hearts down before you run out of moves. Earn up to 3 stars per level, use boosters and travel across 5 sweet lands.",
    "instructions": "Desktop click and drag or click two neighbouring candies to swap them Mobile swipe a candy toward its neighbour Match 3 or more of the same candy to clear them and complete the level goal before moves run out",
    "coverUrl": "https://img.gamemonetize.com/zgal5pzn9w2z81e08ss0d4nq12dkci6u/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/zgal5pzn9w2z81e08ss0d4nq12dkci6u/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/zgal5pzn9w2z81e08ss0d4nq12dkci6u/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Sugar Fiesta Match 3, el yapımı 100 bölümden oluşan renkli bir 3'lü eşleştirme bulmacasıdır. Şekerleri değiştirerek çizgili, paketli ve gökkuşağı bombaları oluştur, dev zincirleme patlamalar yap. Hamlelerin bitmeden jöleleri temizle, çikolataları durdur ve 5 tatlı diyarda 3 yıldız topla.",
    "instructionsTr": "Bilgisayar: İki komşu şekere tıkla veya sürükleyerek yer değiştir. Mobil: Şekeri yanındakine doğru kaydır. En az 3 aynı şekeri eşleştirerek bölüm hedefini tamamla."
  },
  {
    "id": "gm-99363",
    "slug": "stick-legends-saiya-clash-99363",
    "title": "Stick Legends: Saiya Clash",
    "categories": [
      "action"
    ],
    "size": "tile-1x1",
    "description": "Unleash your inner warrior in Stick Legends: Saiya Clash, an action-packed fighting game! Command fierce stickman heroes, master explosive energy blasts, and conquer epic martial arts tournaments. Experience lightning-fast combat, transform into legendary fighters, and battle your way to ultimate supremacy in this thrilling adventure.",
    "instructions": "WASD or Arrow Keys to move M to dash N to kamehameha T to taunt U to block I to punch and O to shoot energy blasts",
    "coverUrl": "https://img.gamemonetize.com/ne2l5d556o67a9f4gebz5g2ocsaeoq35/512x384.jpg",
    "bannerUrl": "https://img.gamemonetize.com/ne2l5d556o67a9f4gebz5g2ocsaeoq35/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/ne2l5d556o67a9f4gebz5g2ocsaeoq35/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Stick Legends: Saiya Clash'te içindeki savaşçıyı uyandır! Güçlü çöp adam kahramanları yönet, yıkıcı enerji patlamaları yap ve destansı dövüş turnuvalarını kazan. Yıldırım hızında kombolar yap, efsanevi formlara dönüş ve arenanın tek hakimi ol.",
    "instructionsTr": "WASD / Ok tuşları hareket · M atılma · N enerji dalgası (Kamehameha) · T kışkırtma · U blok · I yumruk · O enerji atışı."
  },
  {
    "id": "gm-100395",
    "slug": "pirate-arena-100395",
    "title": "Pirate Arena",
    "categories": [
      "action",
      "io"
    ],
    "size": "tile-1x1",
    "description": "Set sail for fast-paced 3D pirate island arena combat in Pirate Arena! Start with 3 iconic champions and unlock 17 unique pirate heroes with 68 passive abilities across a Level 1-5 Damage and Health talent tree.",
    "instructions": "Keyboard & Mouse WASD Arrows move Left Click fire F auto-fire Space Q Super Shift Dodge 2P Co-op 2 Gamepads or P2 IJKL Mobile Touch joysticks",
    "coverUrl": "https://img.gamemonetize.com/ggcmlj4zjzirzo7e2nb1j8mby1zw19ev/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/ggcmlj4zjzirzo7e2nb1j8mby1zw19ev/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/ggcmlj4zjzirzo7e2nb1j8mby1zw19ev/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Pirate Arena'da hızlı tempolu 3D korsan adası savaşlarına yelken aç! 3 ikonik şampiyonla başla, 17 benzersiz korsan kahramanı ve 68 pasif yeteneği aç. Hasar ve can yetenek ağacını geliştirerek arenadaki tüm rakipleri alt et.",
    "instructionsTr": "Klavye & Fare: WASD / Ok tuşları hareket, Sol Tık ateş, F otomatik ateş, Boşluk / Q süper yetenek, Shift kaçınma. 2 Oyuncu: Gamepad veya IJKL. Mobil: Dokunmatik joystickler."
  },
  {
    "id": "gm-85506",
    "slug": "city-coach-bus-simulator-modern-bus-driver-85506",
    "title": "City Coach Bus Simulator Modern Bus Driver",
    "categories": [
      "racing"
    ],
    "size": "tile-2x2",
    "description": "Drive a modern city coach through busy streets, collect passengers, follow checkpoints, and complete challenging transport missions. Master realistic bus handling, obey routes, avoid traffic, and park accurately at every stop. Explore a vivid urban world, unlock buses, improve your skills, and become the city’s most reliable professional driver today.",
    "instructions": "Drive with W Up Brake or reverse with S Down Steer with A D or Left Right Use Space for handbrake Left Shift for nitro and C to change camera Follow route markers stop for passengers and park in highlighted zones",
    "coverUrl": "https://img.gamemonetize.com/7sehvk61r4boo69yh6i61aad5i6rxezw/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/7sehvk61r4boo69yh6i61aad5i6rxezw/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/7sehvk61r4boo69yh6i61aad5i6rxezw/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "City Coach Bus Simulator'da modern şehir içi otobüsünün direksiyonuna geç! Kalabalık caddelerde yolcuları duraklardan al, güzergâh noktalarını takip et, trafiğe dikkat et ve her durağa kusursuz park et. Yeni otobüsler açarak şehrin en güvenilir şoförü ol.",
    "instructionsTr": "W / Yukarı Ok gaz · S / Aşağı Ok fren ve geri · A/D veya Ok tuşları direksiyon · Boşluk el freni · Sol Shift nitro · C kamera değiştir."
  },
  {
    "id": "gm-95054",
    "slug": "zombie-survival-3d-last-stand-shooter-95054",
    "title": "Zombie Survival 3D: Last Stand Shooter",
    "categories": [
      "shooter",
      "action"
    ],
    "size": "tile-2x2",
    "description": "Zombie Survival 3D: Last Stand Shooter is a cartoon-style 3D zombie shooter with a tilted camera. The city burns at sunset and you are the last line of defence. Move and aim independently, fire while running, roll away from danger and hold the street wave after wave. Between waves build barricades and pick one of three perk cards. The campaign has 4 regions and 48 missions, each played at sunset or at night.",
    "instructions": "Move WASD or arrow keys Aim mouse Fire hold left mouse button Sprint Shift Roll Space Reload R Melee F Grenade G or Q Swap weapon Tab or E Build barricade B Pause P On mobile left stick moves right stick aims and fires tap the on-",
    "coverUrl": "https://img.gamemonetize.com/lgpphobfc8f2tmaxn5odlyqjow73x3yj/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/lgpphobfc8f2tmaxn5odlyqjow73x3yj/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/lgpphobfc8f2tmaxn5odlyqjow73x3yj/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Zombie Survival 3D: Last Stand Shooter, gün batımında yanan bir şehirde geçen stilize 3D zombi nişancı oyunudur. Koşarken nişan al ve ateş et, tehlikeden takla atarak kaç, dalgalar arasında barikat kur ve üç yetenek kartından birini seç. 4 bölge ve 48 görev seni bekliyor.",
    "instructionsTr": "WASD / Ok tuşları hareket · Fare nişan · Sol Tık basılı tut ateş · Shift koş · Boşluk takla · R şarjör · F yakın dövüş · G/Q bomba · Tab/E silah değiştir · B barikat · P duraklat. Mobil: Çift joystick ve butonlar."
  },
  {
    "id": "gm-100857",
    "slug": "bridge-from-ads-3d-gate-shooter-999-100857",
    "title": "Bridge From Ads 3D: Gate Shooter +999",
    "categories": [
      "shooter",
      "arcade"
    ],
    "size": "tile-2x2",
    "description": "Play the real 3D bridge gate shooter from viral mobile trailers — zero fake base-building! Slide your special forces squad left and right across 6 sunny and neon 3D bridges, blast mutant zombie hordes, and shoot red negative gates into green +999 multipliers. Shatter glass weapon frames mid-run to equip Dual UZIs, Shotguns, Plasma Rifles, Rotary Miniguns, Gauss Railguns, and Rocket Launchers!",
    "instructions": "PC Move Mouse or press A D Left Right Arrow keys to slide left and right across the bridge auto-fire is active Press 1 2 3 to trigger Carpet Airstrike Fire Overdrive and Energy Shield press C to change 3D camera angle Mobile Touch and swi",
    "coverUrl": "https://img.gamemonetize.com/sy8agl1g3xt3rauon4mfcdjm31r4f6hn/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/sy8agl1g3xt3rauon4mfcdjm31r4f6hn/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/sy8agl1g3xt3rauon4mfcdjm31r4f6hn/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Bridge From Ads 3D: Gate Shooter +999, reklamlarda gördüğün gerçek 3D köprü kapısı nişancı oyunudur! Özel kuvvet mangasını 6 farklı 3D köprüde sağa sola kaydır, mutant zombi sürülerini vur ve kırmızı eksi kapıları vurarak yeşil +999 çarpanlara çevir. Cam silah çerçevelerini kırıp çift UZI, pompalı, plazma tüfeği, minigun ve roketatar kuşan!",
    "instructionsTr": "Bilgisayar: Fareyi hareket ettir veya A/D / Sol-Sağ Ok tuşlarıyla mangayı kaydır (otomatik ateş açık); 1-2-3 özel destekler, C kamera açısı. Mobil: Ekrana dokunup sola/sağa kaydır."
  },
  {
    "id": "gm-98641",
    "slug": "truck-simulator-storm-haul-98641",
    "title": "Truck Simulator: Storm Haul",
    "categories": [
      "racing"
    ],
    "size": "tile-2x2",
    "description": "Haul cargo across five cities through rain, fog and thunderstorms. Hitch your trailer, get loaded by crane or forklift and deliver before the clock runs out.",
    "instructions": "Keyboard W Up Arrow - Gas S Down Arrow - Brake hold to reverse A D or Left Right Arrows - Steer Space - Hand brake C - Change camera T - Hitch unhitch trailer L - Lights H - Horn R - Put the truck back on the road M - Sound on off Esc P -",
    "coverUrl": "https://img.gamemonetize.com/qpjvchspe1pw4vlhvj09fa6zustzn8z7/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/qpjvchspe1pw4vlhvj09fa6zustzn8z7/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/qpjvchspe1pw4vlhvj09fa6zustzn8z7/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Truck Simulator: Storm Haul'da yağmur, sis ve gök gürültülü fırtınalar eşliğinde beş şehir arasında kargo taşı! Dorseni bağla, vinç veya forkliftle yükünü al ve süre dolmadan teslimatı tamamla.",
    "instructionsTr": "W / Yukarı Ok gaz · S / Aşağı Ok fren/geri · A/D veya Ok tuşları direksiyon · Boşluk el freni · C kamera · T dorse bağla/çöz · L farlar · H korna · R yola dön · M ses · Esc/P duraklat."
  },
  {
    "id": "gm-100855",
    "slug": "cliffhaul-100855",
    "title": "Cliffhaul",
    "categories": [
      "racing"
    ],
    "size": "tile-1x1",
    "description": "Cliffhaul is a 3D mountain truck driving game. The road is one truck wide, and half of it fell into the valley last week. You have ten thousand eggs in the back, and a bus is coming the other way. Load up at the factory, squeeze past traffic, landslides and police checks, keep your brakes from burning out on the way down, then park properly to get paid.",
    "instructions": "Computer W or Up go S or Down brake and reverse A D or arrows steer E engine brake X handbrake Space horn C view L lights F repairs and papers R tow truck Esc pause Phone hold it sideways wheel on the left Go and Brake on the right",
    "coverUrl": "https://img.gamemonetize.com/an9qq2lzmlxtubufv94oyz72g2z4j497/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/an9qq2lzmlxtubufv94oyz72g2z4j497/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/an9qq2lzmlxtubufv94oyz72g2z4j497/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Cliffhaul, daracık dağ yollarında geçen gerilimli bir 3D kamyon oyunudur. Yol tek kamyon genişliğinde, kasada on bin yumurta var ve karşıdan otobüs geliyor! Fabrikadan yüklen, trafik, heyelan ve polis kontrollerinden geç, inişte frenleri yakmadan varış noktasına park et.",
    "instructionsTr": "Bilgisayar: W/Yukarı gaz, S/Aşağı fren/geri, A/D direksiyon, E motor freni, X el freni, Boşluk korna, C kamera, L far, F tamir, R çekici, Esc duraklat. Mobil: Yatay tut; solda direksiyon, sağda Gaz ve Fren."
  },
  {
    "id": "gm-101718",
    "slug": "tumblehorn-rush-101718",
    "title": "Tumblehorn Rush",
    "categories": [
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Some walls are worth running into. Guide a woolly ram along three lanes above the clouds and break enough gold walls to reach the next trail. Every third smash charges Blast. Spend it to get through a dangerous row of spikes, or save it for three gold walls side by side. Keep your streak going for more points.",
    "instructions": "Swipe or tap the arrows or use Left Right or A D to switch lanes Smash three gold walls then tap Blast or press Space to clear the next row Dodge X blocks P pauses or resumes R restarts and M toggles sound",
    "coverUrl": "https://img.gamemonetize.com/h6sn2d7scx7lj0lr9d6e4rysvmlu1ib6/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/h6sn2d7scx7lj0lr9d6e4rysvmlu1ib6/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/h6sn2d7scx7lj0lr9d6e4rysvmlu1ib6/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Tumblehorn Rush'ta bazı duvarlara çarpmak kazandırır! Bulutların üzerindeki üç şeritli parkurda koçu yönlendir ve sonraki etaba geçmek için altın duvarları kır. Her üç kırışta bir Patlama (Blast) dolar; bunu dikenli sıraları veya yan yana üç altın duvarı temizlemek için kullan.",
    "instructionsTr": "Şerit değiştirmek için kaydır, ok butonlarına dokun veya Sol/Sağ Ok / A-D tuşlarını kullan. Üç altın duvar kırdıktan sonra Blast'a dokun veya Boşluk'a bas. P duraklat, R yeniden başlat, M ses."
  },
  {
    "id": "gm-99531",
    "slug": "island-under-siege-3d-99531",
    "title": "Island Under Siege 3D",
    "categories": [
      "shooter",
      "action"
    ],
    "size": "tile-2x2",
    "description": "Fly your plane and defend a tropical airfield from enemy fighters, landing craft and aircraft carriers. Switch between chase and cockpit views, fly low to reclaim lost flags and call in reinforcements. Hold three outposts in Survival, or capture seven islands in Conquest, and spend your earnings on new aircraft and stronger defenses. If the island falls you can rebuild it once and carry on the fight.",
    "instructions": "Steer with the mouse or arrow keys bank with A and D throttle with W and S Left mouse or Space fires E or right mouse drops a bomb Shift boosts Q levels the plane C changes the camera U opens upgrades P pauses On phones use the left stick the t",
    "coverUrl": "https://img.gamemonetize.com/i2yhgkt5xmr8x6eyxiz33t480dso0w5l/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/i2yhgkt5xmr8x6eyxiz33t480dso0w5l/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/i2yhgkt5xmr8x6eyxiz33t480dso0w5l/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Island Under Siege 3D'de savaş uçağına atla ve tropik hava üssünü düşman uçaklarına, çıkarma gemilerine ve uçak gemilerine karşı savun! Kokpit ve takip kameraları arasında geçiş yap, alçak uçuşla bayrakları geri al, takviye çağır ve kazandığın puanlarla yeni uçaklar ve savunmalar al.",
    "instructionsTr": "Fare veya Ok tuşlarıyla yönlendir, A/D yatış, W/S gaz, Sol Tık/Boşluk ateş, E/Sağ Tık bomba, Shift turbo, Q dengele, C kamera, U geliştirmeler, P duraklat. Mobil: Dokunmatik kontrol çubuğu."
  },
  {
    "id": "gm-100892",
    "slug": "ultimate-velocity-series-100892",
    "title": "Ultimate Velocity Series",
    "categories": [
      "racing"
    ],
    "size": "tile-2x2",
    "description": "Experience the pinnacle of motorsport engineering and elite driving skill. The Ultimate Velocity Series pushes professional racers to their absolute limits across legendary tracks. Feel the intense competition, master high-speed cornering, and battle for ultimate championship glory where every fraction of a second decides victory.",
    "instructions": "WASD or Arrow keys to drive Space to brake C to change camera view Tap to interact",
    "coverUrl": "https://img.gamemonetize.com/p40tbr7jlearpcyjtnicxkxn1tf266ev/512x384.jpg",
    "bannerUrl": "https://img.gamemonetize.com/p40tbr7jlearpcyjtnicxkxn1tf266ev/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/p40tbr7jlearpcyjtnicxkxn1tf266ev/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Ultimate Velocity Series, motor sporlarının zirvesini ve yüksek hızlı sürüş keyfini efsanevi pistlere taşıyor. Virajları en doğru çizgide dön, rakiplerinle saniyenin onda biri için mücadele et ve şampiyonluk kupasını kazan.",
    "instructionsTr": "WASD veya Ok tuşları sürüş · Boşluk fren · C kamera görünümü değiştir · Etkileşim için tıkla/dokun."
  },
  {
    "id": "gm-101389",
    "slug": "shadow-strike-3d-101389",
    "title": "Shadow Strike 3D",
    "categories": [
      "shooter",
      "action"
    ],
    "size": "tile-2x2",
    "description": "Enter the ruined war zone in Shadow Strike 3D, a fast-paced third-person 3D tactical shooter! Fight intense waves of enemy soldiers across bombed houses, industrial workshops, shipping containers, and climbable rooftop terraces with full free 360-degree camera control. Hide behind sandbags and walls, collect rare hidden Diamonds inside buildings, and earn coins with every elimination and headshot.",
    "instructions": "-PC WASD Arrows Move Shift Run Mouse 360 Aim Left Click Fire Right Click Scope Q Crouch R Reload -Mobile D-Pad Move Swipe Aim FIRE SCOPE CROUCH RELOAD buttons",
    "coverUrl": "https://img.gamemonetize.com/b1dd1nn3rs8lmnoezfs3pohl8ugxv6ae/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/b1dd1nn3rs8lmnoezfs3pohl8ugxv6ae/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/b1dd1nn3rs8lmnoezfs3pohl8ugxv6ae/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Shadow Strike 3D'de yıkılmış savaş bölgesine gir! 360 derece serbest kameralı bu hızlı üçüncü şahıs taktik nişancı oyununda bombalanmış evler, atölyeler, konteynerler ve çatılarda düşman dalgalarına karşı savaş. Siper al, gizli elmasları topla ve her kafa vuruşunda ekstra altın kazan.",
    "instructionsTr": "Bilgisayar: WASD / Oklar hareket, Shift koşu, Fare 360° nişan, Sol Tık ateş, Sağ Tık dürbün, Q çömel, R şarjör. Mobil: D-Pad hareket, kaydırarak nişan al ve sağdaki ateş/dürbün butonlarını kullan."
  },
  {
    "id": "gm-101590",
    "slug": "sandmaw-101590",
    "title": "Sandmaw",
    "categories": [
      "action",
      "arcade"
    ],
    "size": "tile-2x2",
    "description": "Something huge lives under the dunes, and it is you. Sandmaw is a 3D survival game where you play a giant sand worm hunting across an endless desert. Dive under the sand to dodge fire, charge up, then burst out and swallow trucks, tanks, drones and helicopters in one bite. Every level lets you pick one of three mutations, such as Razor Teeth, Spine Volley or Static Storm, so each run plays differently.",
    "instructions": "Desktop move the mouse or use A D to steer Hold SPACE or the left mouse button to dive release to lunge P pauses Touch left thumb steers Hold DIVE release to lunge",
    "coverUrl": "https://img.gamemonetize.com/v20xhlgdbi3xg6lyshwb6k3yknlbavas/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/v20xhlgdbi3xg6lyshwb6k3yknlbavas/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/v20xhlgdbi3xg6lyshwb6k3yknlbavas/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Sandmaw'da kum tepelerinin altında dev bir canavar yaşıyor — o sensin! Sonsuz çölde dev bir kum solucanını yönet; ateşten kaçmak için kumun altına dal, güç topla ve aniden fırlayarak kamyonları, tankları, dronları ve helikopterleri tek lokmada yut. Her seviyede 3 mutasyondan birini seç!",
    "instructionsTr": "Bilgisayar: Fare veya A/D ile yönlendir; dalmak için Boşluk veya Sol Tık'a basılı tut, saldırmak için bırak, P duraklat. Mobil: Sol başparmak yön, DIVE butonuna basılı tutup bırakarak fırlat."
  },
  {
    "id": "gm-95446",
    "slug": "classic-arena-shooter-95446",
    "title": "Classic Arena Shooter",
    "categories": [
      "shooter"
    ],
    "size": "tile-1x1",
    "description": "A colorful first-person arena shooter against bots. Battle in a supermarket or cargo terminal and race to 30 eliminations. Earn coins, unlock character and weapon skins, and explore the hub obstacle course between matches. Play with keyboard and mouse or mobile touch controls. Progress is saved in your browser.",
    "instructions": "Desktop WASD move mouse look LMB fire RMB aim R reload Space jump Shift sprint Ctrl crouch 1-4 equipment P pause Tab scores Hold RMB to look in the hub Mobile left stick move swipe right to look tap action buttons First to 30 wins",
    "coverUrl": "https://img.gamemonetize.com/r4cpqvvf066jwbdjrswnqkopk5vwt0jf/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/r4cpqvvf066jwbdjrswnqkopk5vwt0jf/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/r4cpqvvf066jwbdjrswnqkopk5vwt0jf/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Classic Arena Shooter, botlara karşı oynanan renkli bir birinci şahıs arena nişancı oyunudur. Süpermarket veya kargo terminalinde 30 skora ilk ulaşan olmak için yarış, altın kazan, karakter ve silah kaplamaları aç. İlerlemen tarayıcında otomatik kaydedilir.",
    "instructionsTr": "Bilgisayar: WASD hareket, fare bakış, Sol Tık ateş, Sağ Tık nişan, R şarjör, Boşluk zıpla, Shift koş, Ctrl çömel, 1-4 ekipman, Tab skor, P duraklat. Mobil: Sol çubuk hareket, sağ kaydırma bakış."
  },
  {
    "id": "gm-99154",
    "slug": "steel-swarm-99154",
    "title": "Steel Swarm",
    "categories": [
      "shooter",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Take the wheel with Kip and protect the city from mechanical insects. Steer under falling green cases while dodging red shots. Catch the first case on the move to fire five bonus volleys. Choose your first weapon after wave three. Launch rockets, try a laser or leave mines for the next swarm. Build your tank through ten waves, fight the hive boss and spend your winnings in the Workshop.",
    "instructions": "Hold to shoot and drag to steer On desktop use the mouse or hold A D or an arrow key to drive and shoot F fires in place Use Space for your special and N for a bomb Choose a weapon with a tap a click or the number keys 1 to 3",
    "coverUrl": "https://img.gamemonetize.com/ew18z9rrcvqvqmtzazc843q6ihez0h5f/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/ew18z9rrcvqvqmtzazc843q6ihez0h5f/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/ew18z9rrcvqvqmtzazc843q6ihez0h5f/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Steel Swarm'da Kip ile direksiyona geç ve şehri mekanik böcek istilasından koru! Kırmızı mermilerden kaçarken düşen yeşil sandıkları yakala, roket, lazer veya mayın silahlarından birini seç. 10 dalga boyunca tankını güçlendirip kovan boss'unu yen ve Atölye'de geliştirmeler yap.",
    "instructionsTr": "Ateş etmek için basılı tut, yönlendirmek için sürükle. Bilgisayarda fare veya A/D / Ok tuşları, F sabit ateş, Boşluk özel yetenek, N bomba, 1-3 silah seçimi."
  },
  {
    "id": "gm-100852",
    "slug": "redline-port-azul-stories-100852",
    "title": "REDLINE Port Azul Stories",
    "categories": [
      "racing"
    ],
    "size": "tile-1x1",
    "description": "Experience the thrill of REDLINE - Port Azul Stories, an open-world driving adventure featuring 48 story missions, powerful sports cars, police pursuits and five exciting speed challenges. Explore a coastal city on foot or behind the wheel, complete deliveries, earn cash, repair vehicles and discover new opportunities. Master drifting, activate nitro and become the fastest driver in Port Azul.",
    "instructions": "WASD - Drive or walk Mouse - Look around F - Enter or exit cars Shift - Nitro or sprint Space - Drift or attack E - Interact T - Talk M - Map H - Phone C - Camera Esc - Pause",
    "coverUrl": "https://img.gamemonetize.com/prf3zo7qzg1y2gimwl13j1jbqo3tqwcx/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/prf3zo7qzg1y2gimwl13j1jbqo3tqwcx/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/prf3zo7qzg1y2gimwl13j1jbqo3tqwcx/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "REDLINE Port Azul Stories, 48 hikâye görevi, güçlü spor arabalar, polis kovalamacaları ve beş hız mücadelesiyle dolu açık dünya sürüş macerasıdır. Kıyı şehrini yaya veya direksiyon başında keşfet, teslimat yap, nakit kazan, nitro ve driftle Port Azul'un en hızlı sürücüsü ol.",
    "instructionsTr": "WASD sür/yürü · Fare etrafa bak · F araca bin/in · Shift nitro/koşu · Boşluk drift/saldırı · E etkileşim · T konuş · M harita · H telefon · C kamera · Esc duraklat."
  },
  {
    "id": "gm-101178",
    "slug": "rally-in-the-valley-101178",
    "title": "Rally in the Valley",
    "categories": [
      "racing"
    ],
    "size": "tile-1x1",
    "description": "A truck is coming around the bend. Casey is close enough to kick you off your bike. Do you brake, slip behind the truck or burn your nitro and try to pass? Rally in the Valley is a 3D motorcycle racer with 15 rivals who remember how you treated them. Race through traffic on ten routes across five valleys. A crash can send you running back to your bike while the pack gets away.",
    "instructions": "Auto-accelerate is on A D or arrows steer S or Down brakes Q E kick Space boosts or sprints C changes view P pauses On mobile use the pad and buttons Tap the speedometer to change view With auto off hold W Up or Gas",
    "coverUrl": "https://img.gamemonetize.com/2665kjx1771q8oj5rmijinf4xrs82shd/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/2665kjx1771q8oj5rmijinf4xrs82shd/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/2665kjx1771q8oj5rmijinf4xrs82shd/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Rally in the Valley, sana nasıl davrandığını unutmayan 15 rakibe karşı yarıştığın 3D motosiklet oyunudur! Beş vadi boyunca on farklı parkurda trafikten sıyrıl, virajlarda fren yap veya nitronu yakıp öne geç. Kaza yaparsan motoruna geri koşup rakipleri yakalaman gerekir!",
    "instructionsTr": "Otomatik gaz açık · A/D veya Ok tuşları yön · S/Aşağı fren · Q/E tekme · Boşluk nitro/koşu · C kamera · P duraklat. Mobil: Ekrandaki yön ve aksiyon butonları, kamera için hız göstergesine dokun."
  },
  {
    "id": "gm-101186",
    "slug": "relay-nine-101186",
    "title": "Relay Nine",
    "categories": [
      "two-player",
      "shooter"
    ],
    "size": "tile-1x1",
    "description": "Relay Nine is a fast 3D first person shooter you can play right in your browser. Jump into 6v6 team deathmatch against bots across five maps. First team to 25 kills wins! Unlock 29 guns, including assault rifles, SMGs, snipers, shotguns and pistols. Earn camos for every weapon, including animated ones, or hit Gold and put your own photos on your gun.",
    "instructions": "WASD - Move Shift - Sprint Mouse - Look Left Click - Fire Right Click - Aim Space - Jump Climb C - Crouch Slide R - Reload 1-2 or Mouse Wheel - Switch weapon G - Grenade V - Melee 3 4 5 - Killstreaks Tab - Scoreboard Esc - Pause Controller...",
    "coverUrl": "https://img.gamemonetize.com/m2mk32l2yz5be8j4rgt92jwkungu7afd/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/m2mk32l2yz5be8j4rgt92jwkungu7afd/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/m2mk32l2yz5be8j4rgt92jwkungu7afd/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Relay Nine, tarayıcında anında oynayabileceğin hızlı tempolu bir 3D birinci şahıs nişancı (FPS) oyunudur. Beş farklı haritada 6v6 takım ölüm maçına katıl ve 25 skora ulaşan ilk takım ol!",
    "instructionsTr": "WASD hareket · Shift koşu · Fare nişan · Sol Tık ateş · Sağ Tık dürbün · Boşluk zıpla · C çömel/kay · R şarjör."
  },
  {
    "id": "gm-101020",
    "slug": "spokes-wheelchair-derby-101020",
    "title": "Spokes: Wheelchair Derby",
    "categories": [
      "two-player",
      "sports"
    ],
    "size": "tile-1x1",
    "description": "Football where the wheels come off! Two teams of three charge around the arena in armored combat wheelchairs, ram each other apart and smash a giant ball into a glowing tire. Lost the whole chair? Launch yourself like a cannonball and score with your head. Online 3 on 3: quick match or a room with friends, bots take the empty seats.",
    "instructions": "WASD or arrow keys drive Shift boost Space jump press again in the air to launch the driver E special move P pause On a phone drag on the left side to drive boost jump and special buttons are on the right",
    "coverUrl": "https://img.gamemonetize.com/24b7z2jnce08tmqp4mjwtwrouappsg4s/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/24b7z2jnce08tmqp4mjwtwrouappsg4s/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/24b7z2jnce08tmqp4mjwtwrouappsg4s/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Spokes: Wheelchair Derby, zırhlı tekerlekli araçlarla 3v3 arenada kapıştığın çılgın bir futbol ve çarpışma oyunudur! Rakiplerini savur, dev topu parlayan kaleye gönder.",
    "instructionsTr": "WASD/Ok tuşları sürüş · Shift turbo · Boşluk zıpla (havada tekrar basarak fırlat) · E özel hareket · P duraklat."
  },
  {
    "id": "gm-38943",
    "slug": "backgammon-online-3d-38943",
    "title": "Backgammon Online 3D",
    "categories": [
      "two-player",
      "puzzle"
    ],
    "size": "tile-1x1",
    "description": "Play Backgammon Online 3D, a classic board game of dice, tactics and calculated risk. Roll the dice, move your checkers around the board and bring them home before your opponent. Plan your moves, protect vulnerable pieces and choose when to take a chance. Explore the available game modes and enjoy a traditional board with clear 3D pieces.",
    "instructions": "Click or tap the dice to roll Select a checker and a highlighted destination to move Bring all your checkers into your home board then bear them off to win",
    "coverUrl": "https://img.gamemonetize.com/kncahpyqgpfxy0wnjzo81c0jj9w8lbsp/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/kncahpyqgpfxy0wnjzo81c0jj9w8lbsp/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/kncahpyqgpfxy0wnjzo81c0jj9w8lbsp/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Backgammon Online 3D ile klasik 3D Tavla heyecanını tarayıcında yaşa! Zarları at, taşlarını stratejik biçimde topla ve rakibinden önce tüm pullarını eve getirerek oyunu kazan.",
    "instructionsTr": "Zar atmak için tıkla/dokun · Taşını seç ve vurgulanan hedef haneye tıklayarak hamleni yap."
  },
  {
    "id": "gm-38637",
    "slug": "gravepowder-38637",
    "title": "Gravepowder",
    "categories": [
      "two-player",
      "action"
    ],
    "size": "tile-1x1",
    "description": "GRAVEPOWDER is a dark-fantasy third-person action game. The dead have risen over a frozen parish, and you are the last Warden: an axe in one hand, a flintlock in the other. Strike, roll, parry when the ring burns gold, then finish the staggered foe with a Grave Rite. Campaign: cross the frozen parish act by act.",
    "instructions": "WASD move mouse look LMB strike RMB heavy Strike a gold ring to parry again for a Rite Space roll C dodge Shift run E shoot Q lock on R vial F use 1 2 Rites G Chaff H rest I gear P menu Phone on-screen stick buttons",
    "coverUrl": "https://img.gamemonetize.com/yeoakmgf535w9s17tjm4w9zfxdkn4wze/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/yeoakmgf535w9s17tjm4w9zfxdkn4wze/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/yeoakmgf535w9s17tjm4w9zfxdkn4wze/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Gravepowder, donmuş bir kasabada ölüler ordusuna karşı savaştığın karanlık fantezi 3D aksiyon oyunudur. Bir elinde balta diğer elinde çakmaklı tabancayla hayatta kal!",
    "instructionsTr": "WASD hareket · Fare bakış · Sol Tık saldırı · Sağ Tık ağır vuruş/karşı atak · Boşluk takla · C kaçış · Shift koşu."
  },
  {
    "id": "gm-38614",
    "slug": "night-nabbers-38614",
    "title": "Night Nabbers",
    "categories": [
      "two-player"
    ],
    "size": "tile-1x1",
    "description": "Night Nabbers is a free 3D heist game where you play a raccoon after dark. Sneak past dogs, guards and searchlights, steal eggs from nests, carry the loot home and hatch quirky buddies that earn coins while you are away. Raid rival dens with up to 16 players in the same street, lock your own lid, set traps, and try to be the last one the lights catch.",
    "instructions": "Move with WASD or the arrow keys touch the on-screen stick Sneak vault and nab with the on-screen prompts A short guided first heist shows you everything",
    "coverUrl": "https://img.gamemonetize.com/olpc9um17mbaz57gnzlwo21l61o0axi1/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/olpc9um17mbaz57gnzlwo21l61o0axi1/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/olpc9um17mbaz57gnzlwo21l61o0axi1/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Night Nabbers, gece karanlığında gizlice soygun yapan bir rakunu yönettiğin eğlenceli 3D gizlilik oyunudur. Bekçilerden ve projektörlerden kaç, yumurtaları çalıp üssüne taşı!",
    "instructionsTr": "WASD veya Ok tuşlarıyla hareket et (mobilde ekrandaki çubuk) · Ekrandaki komutlarla gizlen ve ganimet topla."
  },
  {
    "id": "gm-38604",
    "slug": "embermarch-38604",
    "title": "Embermarch",
    "categories": [
      "two-player",
      "shooter"
    ],
    "size": "tile-1x1",
    "description": "Embermarch is a first-person dark-fantasy action RPG. The winter that never ends has raised the dead: lift the last Ember Banner, lead your warband of pikes, bows and wardens north, light the old beacons and free the frozen villages. Parry and dodge on a sixth sense that warns you of every blow, and cleave through barrow-kings and frost beasts.",
    "instructions": "Click to take the mouse WASD move mouse look LEFT CLICK attack RIGHT CLICK parry SPACE SHIFT dodge hold Q mark release magic 1-4 skills H potion I bag C camp ESC pause Phone thumbs move look Co-op PLAY WITH FRIENDS gives a code",
    "coverUrl": "https://img.gamemonetize.com/e8kbs5rclw4car60x0fh2yzhhjambb94/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/e8kbs5rclw4car60x0fh2yzhhjambb94/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/e8kbs5rclw4car60x0fh2yzhhjambb94/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Embermarch, sonsuz kışta orduna liderlik ettiğin birinci şahıs karanlık fantezi aksiyon RPG oyunudur. Mızrakçı ve okçularınla ölüler ordusunu durdur!",
    "instructionsTr": "WASD hareket · Fare bakış · Sol Tık saldırı · Sağ Tık savunma · Boşluk/Shift kaçış · Q hedef işaretle."
  },
  {
    "id": "gm-38569",
    "slug": "obby-swim-for-egg-38569",
    "title": "Obby Swim for Egg",
    "categories": [
      "two-player",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Walk up the highway into the flooded aquarium and swim: every biome holds a boss guarding a nest of eggs. Steal an egg, carry it home past the boss and hatch it on your farm. Creatures earn money: buy upgrades and treadmills, swim deeper into rarer biomes, fill your Codex and play online with others.",
    "instructions": "Move with WASD and look with the mouse Space swims up and Shift swims down Press E to steal an egg use shops and place eggs on your farm Esc for the menu On phones use the left thumb to move the right thumb to look and the ACTION button...",
    "coverUrl": "https://img.gamemonetize.com/uj2dbz892pmiysv3l0pynv59jm3bw7bx/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/uj2dbz892pmiysv3l0pynv59jm3bw7bx/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/uj2dbz892pmiysv3l0pynv59jm3bw7bx/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Obby Swim for Egg oyununda su altındaki dev akvaryuma dal, her bölgedeki boss’u atlatıp nadir yumurtaları kap ve çiftliğine götürüp yeni evcil hayvanlar çıkar!",
    "instructionsTr": "WASD hareket · Fare bakış · Boşluk yukarı yüz · Shift aşağı dal · E yumurta çal ve etkileşime gir."
  },
  {
    "id": "gm-38510",
    "slug": "1-wings-keyboard-speed-38510",
    "title": "+1 Wings Keyboard Speed",
    "categories": [
      "two-player"
    ],
    "size": "tile-1x1",
    "description": "Run down the giant keyboard highway: every key you step on trains your Speed. Jump, flap your wings and glide as far as you can, then land on a trophy pad to win trophies. Pads further out over the water pay much more. Buy wings, auras and trails, rebirth and race other players online.",
    "instructions": "Move with WASD and look with the mouse Run along the keycap highway to train Speed Press Space to jump press it again in the air to flap your wings and hold it to glide Land on a trophy pad to win Press E at shops B to return to base On...",
    "coverUrl": "https://img.gamemonetize.com/dnogptr1qkafwhhcq3qltxve9oz0iwxs/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/dnogptr1qkafwhhcq3qltxve9oz0iwxs/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/dnogptr1qkafwhhcq3qltxve9oz0iwxs/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "+1 Wings Keyboard Speed’de dev klavye otoyolunda koşarak hızını katla! Kanatlarını açıp gökyüzünde olabildiğince uzağa süzül ve kupa platformlarına in.",
    "instructionsTr": "WASD hareket · Fare bakış · Klavye tuşlarında koşarak hız kas · Boşluk zıpla ve havada kanat çırp."
  },
  {
    "id": "gm-38506",
    "slug": "obby-sail-for-egg-38506",
    "title": "Obby Sail for Egg",
    "categories": [
      "two-player",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Sail your boat from the harbour to ten islands: the further out, the rarer the eggs. Steal an egg from each island nest, outrun the hunter ship on the way home and hatch it into a pet that earns money. Buy faster boats and upgrades, fill your Codex and sail with other captains online.",
    "instructions": "Walk with WASD and look with the mouse Press E at the harbour to board your boat then W S for throttle and A D to steer Grab an egg from an island nest sail it home and place it on your farm to hatch Tab frees the mouse On phones use the...",
    "coverUrl": "https://img.gamemonetize.com/qpe5ipzu617h0zb7cr6mytacz2ar0dvj/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/qpe5ipzu617h0zb7cr6mytacz2ar0dvj/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/qpe5ipzu617h0zb7cr6mytacz2ar0dvj/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Obby Sail for Egg’de limandan teknene atla ve on gizemli adaya yelken aç! Uzak adalardaki nadir yumurtaları çal, avcı gemisinden kaçarak limana sağ salim dön.",
    "instructionsTr": "WASD yürü · E ile tekneye bin · W/S gaz · A/D dümen · Fare kamera bakışı."
  },
  {
    "id": "gm-38493",
    "slug": "obby-snow-shoveling-38493",
    "title": "Obby Snow Shoveling",
    "categories": [
      "two-player",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Shovel snow to grow stronger and dig up treasures frozen in the drifts. Sell them for cash, buy better shovels and auras, and push into nine snowy biomes where the snow is tougher and the treasure rarer. Rebirth for bigger rewards and play online with other shovelers.",
    "instructions": "Move with WASD and look with the mouse Walk into the snow and click to shovel every scoop makes you stronger Hold E to grab a treasure then sell it at the shop Deeper biomes need more Strength On phones use the joystick and the on-screen...",
    "coverUrl": "https://img.gamemonetize.com/08oj8rboxptylyp86aze0cvgpp9cn4cg/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/08oj8rboxptylyp86aze0cvgpp9cn4cg/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/08oj8rboxptylyp86aze0cvgpp9cn4cg/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Obby Snow Shoveling’de karları küreyerek güçlen ve buzların altına gömülü hazineleri bul! Kazandığın parayla yeni kürekler al ve dokuz karlı bölgeyi keşfet.",
    "instructionsTr": "WASD hareket · Fare bakış · Kar yığınlarına tıklayarak küre · E etkileşim."
  },
  {
    "id": "gm-38492",
    "slug": "obby-1-roll-ice-cream-38492",
    "title": "Obby +1 Roll Ice Cream",
    "categories": [
      "two-player",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Push your scoop over the ice cream fields: every fresh tile rolls onto your giant ice cream roll. Run down the Sweet Road where each biome has a buyer who chases you down; the deeper they catch you, the more cash they pay for your roll. Buy better scoops, flavors and pets, rebirth and play online with others.",
    "instructions": "Move with WASD and look with the mouse Walk over the ice cream field to grow your roll then run north onto the Sweet Road When a buyer catches you press E to sell or watch a short video to decline and run deeper for a better price Press E...",
    "coverUrl": "https://img.gamemonetize.com/kixbn3kfldjpagkyfbmvsvzu9mk5b7qw/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/kixbn3kfldjpagkyfbmvsvzu9mk5b7qw/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/kixbn3kfldjpagkyfbmvsvzu9mk5b7qw/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Obby +1 Roll Ice Cream’de dondurma tarlalarında dev dondurma rulosu yuvarla, büyüt ve Tatlı Yol boyunca seni kovalayan alıcılara satıp yeni bölgeler aç!",
    "instructionsTr": "WASD hareket · Fare bakış · Dondurma karolarının üzerinden geçerek rulonu büyüt."
  },
  {
    "id": "gm-38450",
    "slug": "fps-block-strike-dust2-38450",
    "title": "FPS Block Strike Dust2",
    "categories": [
      "two-player",
      "io"
    ],
    "size": "tile-1x1",
    "description": "Experience a classic team-based FPS battle in a block-style world with FPS Block Strike Dust2! Choose your team and fight in intense battles between Terrorists and Counter-Terrorists. Equip your weapon, move quickly through the Dust2-themed arena, take the right positions, and work together with your teammates to defeat the opposing team.",
    "instructions": "Move using the WASD or Arrow Keys Use the mouse to aim and shoot Press B to open the market Press E to plant the bomb",
    "coverUrl": "https://img.gamemonetize.com/09injp4gn3ewindof0o3jf5jrx6apcij/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/09injp4gn3ewindof0o3jf5jrx6apcij/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/09injp4gn3ewindof0o3jf5jrx6apcij/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "FPS Block Strike Dust2, efsanevi Dust2 haritasını blok tarzı 3D dünyaya taşıyan takım tabanlı FPS çatışma oyunudur! Takımını seç, silahını al ve bombayı kur veya imha et.",
    "instructionsTr": "WASD/Ok tuşları hareket · Fare nişan ve ateş · B silah marketi · E bomba kur/imha et."
  },
  {
    "id": "gm-101913",
    "slug": "highway-toofan-101913",
    "title": "Highway Toofan",
    "categories": [
      "racing",
      "sports"
    ],
    "size": "tile-1x1",
    "description": "Highway Toofan is a fast 3D-style car racing game. Weave through heavy traffic at top speed and survive as long as you can. One crash and its over! Pass close to other cars to build combos, fire your nitro, collect coins and unlock faster cars. Complete missions and race through day, sunset and night.",
    "instructions": "MOBILE buttons change lane Drag on screen steer NITRO hold speed boost BRAKE hold slow down DESKTOP Left Right arrows steer Up arrow or Space nitro Down arrow brake Esc pause Enter play",
    "coverUrl": "https://img.gamemonetize.com/npvpttynailgpi3a2llwgnfasdz56rbr/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/npvpttynailgpi3a2llwgnfasdz56rbr/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/npvpttynailgpi3a2llwgnfasdz56rbr/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Highway Toofan, yoğun trafikte son hızla makas attığın adrenalin dolu bir 3D araba yarışı oyunudur. Araçların yanından sıyırarak puan ve nitro topla, kaza yapmadan rekor kır!",
    "instructionsTr": "Bilgisayar: Sol/Sağ Ok veya A/D şerit değiştir, Nitro ve Fren tuşları. Mobil: Ekrandaki yön, Nitro ve Fren butonları."
  },
  {
    "id": "gm-100840",
    "slug": "night-escape-100840",
    "title": "Night Escape",
    "categories": [
      "racing",
      "shooter"
    ],
    "size": "tile-1x1",
    "description": "By day the desert is almost calm: race around the dunes, collect screws and trade them for parts at the roadside shop. When the sun goes down, the shop closes and the horde wakes up. Keep moving, blind the zombies with your headlights and stay alive until dawn! Mount machine guns, saws, rockets, Tesla coils and flamethrowers on your car.",
    "instructions": "The car drives by itself you only steer Computer A D or Left Right to steer S or Down to brake and slide Space to jump press again in the air to slam E for the high beam that stuns zombies P to pause Phone the and buttons steer jumps an",
    "coverUrl": "https://img.gamemonetize.com/wld95fxxzd53hiq7a8lygsxgtaigg66d/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/wld95fxxzd53hiq7a8lygsxgtaigg66d/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/wld95fxxzd53hiq7a8lygsxgtaigg66d/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Night Escape’de gündüz çölde cıvata toplayıp aracını güçlendir, güneş batınca ise karanlıktan çıkan yaratıklardan kaçarak geceyi atlat!",
    "instructionsTr": "Araç otomatik gider: A/D veya Sol/Sağ Ok yön · S/Aşağı fren ve kayma · Boşluk zıpla."
  },
  {
    "id": "gm-85494",
    "slug": "city-coach-bus-passenger-driving-85494",
    "title": "City Coach Bus Passenger Driving",
    "categories": [
      "racing"
    ],
    "size": "tile-1x1",
    "description": "Experience City Coach Bus Passenger Driving, an engaging WebGL game designed for quick fun and satisfying challenges. Explore detailed environments, learn the controls, complete objectives, improve your skills, and enjoy smooth gameplay directly in your browser.",
    "instructions": "Use WASD or the Arrow keys to steer and drive Press Space for the handbrake Follow the on-screen objectives and use the game menus to select levels or restart",
    "coverUrl": "https://img.gamemonetize.com/uyt8vvbp53y7cedd0hy4qngw3ar1xq50/512x384.jpg",
    "bannerUrl": "https://img.gamemonetize.com/uyt8vvbp53y7cedd0hy4qngw3ar1xq50/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/uyt8vvbp53y7cedd0hy4qngw3ar1xq50/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "City Coach Bus Passenger Driving, şehir içi duraklardan yolcu alıp hedefe zamanında ulaştırdığın detaylı bir 3D otobüs sürüş simülatörüdür.",
    "instructionsTr": "WASD veya Ok tuşları sürüş · Boşluk el freni · Ekrandaki rota ve durak işaretlerini takip et."
  },
  {
    "id": "gm-101202",
    "slug": "belly-bolt-penguin-slide-101202",
    "title": "Belly Bolt: Penguin Slide",
    "categories": [
      "racing"
    ],
    "size": "tile-1x1",
    "description": "Slide a chubby penguin belly-first down snowy mountains, leap giant ramps over icy crevasses, rocket through ice tunnels and outrun a very grumpy yeti. Race 15 mountains as time trials with medals and a ghost of your best run, or enter battle mode where the last of eight penguins through each knockout gate is out.",
    "instructions": "Desktop A D or arrow keys steer hold Space to charge a jump and release to leap P or Esc pauses R retries Mobile drag to steer hold the JUMP button and release",
    "coverUrl": "https://img.gamemonetize.com/69ld2gs1h9jsioa3ef39pt1jk7ysj4jj/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/69ld2gs1h9jsioa3ef39pt1jk7ysj4jj/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/69ld2gs1h9jsioa3ef39pt1jk7ysj4jj/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Belly Bolt: Penguin Slide’da sevimli penguenle karlı dağlardan karnının üstünde kay, dev rampalardan uç, buz tünellerinden geç ve öfkeli yeti’den kaç!",
    "instructionsTr": "Bilgisayar: A/D veya Ok tuşları yön, Boşluk basılı tutup bırakarak zıpla, P duraklat, R tekrar. Mobil: Sürükle ve zıpla."
  },
  {
    "id": "gm-101011",
    "slug": "overcut-gp-101011",
    "title": "Overcut GP",
    "categories": [
      "racing"
    ],
    "size": "tile-1x1",
    "description": "Overcut GP is a 3D open-wheel racing simulator. Race a full grid of computer-controlled rivals in Grand Prix, take on a two-round championship, or set a personal best in Time Trial. Tune your car, choose tyres, plan pit stops and manage boost on the circuit.",
    "instructions": "WASD or arrow keys to steer accelerate and brake Space DRS Shift ERS boost Q E gears C camera P pit request T next tyre R reset Esc pause On-screen touch controls and gamepad support",
    "coverUrl": "https://img.gamemonetize.com/nby9qxvx06653x2zr1mdor3hhw1ne4oh/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/nby9qxvx06653x2zr1mdor3hhw1ne4oh/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/nby9qxvx06653x2zr1mdor3hhw1ne4oh/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Overcut GP, Formula tarzı açık tekerlekli yarış arabalarıyla Grand Prix ve şampiyonluk mücadelesi verdiğin gerçekçi bir 3D yarış simülatörüdür.",
    "instructionsTr": "WASD/Oklar sürüş · Boşluk DRS · Shift ERS turbo · Q/E vites · C kamera · P pit stop."
  },
  {
    "id": "gm-97825",
    "slug": "drive-sim-3d-97825",
    "title": "Drive Sim 3D",
    "categories": [
      "racing"
    ],
    "size": "tile-1x1",
    "description": "Drive Sim 3D is a realistic 3D open-world driving simulator. Choose a car, SUV, pickup, truck, bus or coach and drive through a busy city, forest roads and mountain passes. Fill up at petrol pumps, pick up passengers as a taxi driver, complete missions and earn money to unlock new vehicles.",
    "instructions": "Keyboard W Up accelerate S Down brake and reverse A D or arrows steer Space handbrake C change camera H horn Mobile on-screen wheel gas and brake pedals",
    "coverUrl": "https://img.gamemonetize.com/gty2i34d2pbzthpjrs217hwvo70c6m5l/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/gty2i34d2pbzthpjrs217hwvo70c6m5l/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/gty2i34d2pbzthpjrs217hwvo70c6m5l/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Drive Sim 3D, spor araba, SUV, kamyonet, tır veya otobüs seçip şehir, orman ve dağ yollarında özgürce sürdüğün gerçekçi açık dünya 3D sürüş simülatörüdür.",
    "instructionsTr": "W/Yukarı gaz · S/Aşağı fren/geri · A/D veya Oklar direksiyon · Boşluk el freni · C kamera · H korna."
  },
  {
    "id": "gm-85486",
    "slug": "city-car-wash-2-85486",
    "title": "City Car Wash 2",
    "categories": [
      "racing"
    ],
    "size": "tile-1x1",
    "description": "Drive through the city, choose your favorite car, and complete a full set of car-wash challenges. Follow each checkpoint, clean every dirty surface, finish the job before time runs out, and earn coins to unlock more vehicles and levels.",
    "instructions": "W or Up Arrow accelerate S or Down Arrow brake reverse A D or Left Right Arrows steer Space handbrake Left or Right Shift boost C change camera Mouse or touch menus and car-wash interactions",
    "coverUrl": "https://img.gamemonetize.com/zxanmjbm6u50akoud7zy7kz9wy77i9fy/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/zxanmjbm6u50akoud7zy7kz9wy77i9fy/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/zxanmjbm6u50akoud7zy7kz9wy77i9fy/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "City Car Wash 2’de favori arabanı seç, şehirde kontrol noktalarına sür ve süre dolmadan köpükleme, yıkama ve parlatma görevlerini tamamla!",
    "instructionsTr": "W/Yukarı gaz · S/Aşağı fren/geri · A/D veya Oklar yön · Boşluk el freni · Fare/dokunma ile yıkama."
  },
  {
    "id": "gm-85458",
    "slug": "city-coach-bus-2026-85458",
    "title": "City Coach Bus 2026",
    "categories": [
      "racing"
    ],
    "size": "tile-1x1",
    "description": "Experience city coach bus 2.0, an engaging WebGL game designed for quick fun and satisfying challenges. Explore detailed environments, learn the controls, complete objectives, improve your skills, and enjoy smooth gameplay directly in your browser. Every session offers new opportunities to progress, discover useful routes, and achieve a better result.",
    "instructions": "Use WASD or the Arrow keys to steer and drive Press Space for the handbrake Follow the on-screen objectives and use the game menus to select levels or restart",
    "coverUrl": "https://img.gamemonetize.com/wrubv4al8ks15fxqrwt1wdz4t66xkir9/512x384.jpg",
    "bannerUrl": "https://img.gamemonetize.com/wrubv4al8ks15fxqrwt1wdz4t66xkir9/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/wrubv4al8ks15fxqrwt1wdz4t66xkir9/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "City Coach Bus 2026 ile modern şehir otobüslerinin direksiyonuna geç! Gerçekçi trafikte yolcuları güvenle taşı, park et ve yeni otobüs hatlarının kilidini aç.",
    "instructionsTr": "WASD veya Ok tuşları sürüş · Boşluk el freni · Ekrandaki yönlendirmeleri takip et."
  },
  {
    "id": "gm-100570",
    "slug": "highway-rush-3d-by-shivam-100570",
    "title": "Highway Rush 3D by shivam",
    "categories": [
      "racing",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Highway Rush 3D is an exciting 3D arcade highway racing game. Drive through busy traffic, avoid collisions, collect coins, unlock new cars and upgrade your vehicles. Explore two environments: Day Highway and Night Neon City. Enjoy five different game modes, realistic driving mechanics, dynamic traffic and smooth racing gameplay.",
    "instructions": "Desktop - W Arrow Up Accelerate - S Arrow Down Brake - A Arrow Left Steer Left - D Arrow Right Steer Right - Space Nitro - C Change Camera - P Esc Pause or Resume Mobile - Use on-screen buttons to steer accelerate brake and activate N",
    "coverUrl": "https://img.gamemonetize.com/oft1r6mb15wodzrw37em9ic4wrj45c0r/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/oft1r6mb15wodzrw37em9ic4wrj45c0r/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/oft1r6mb15wodzrw37em9ic4wrj45c0r/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Highway Rush 3D, yoğun otoyol trafiğinde araçlardan sıyrılarak altın topladığın ve yeni hızlı arabalar açtığın akıcı bir 3D yarış oyunudur.",
    "instructionsTr": "W/Yukarı gaz · S/Aşağı fren · A/D veya Sol/Sağ Ok direksiyon · Boşluk nitro."
  },
  {
    "id": "gm-100795",
    "slug": "city-driving-exam-100795",
    "title": "City Driving Exam",
    "categories": [
      "racing"
    ],
    "size": "tile-1x1",
    "description": "City Driving Exam is a 3D driving school game. Earn your license by driving real city routes while an instructor grades every move: stop at red lights, signal before turns, keep to the speed limit and park in the marked box. 30 levels from the first lesson to reverse parking and highway merging, with coins, new cars and perks to unlock.",
    "instructions": "W or Up arrow drive S or Down arrow brake and reverse A D or Left Right arrows steer Space handbrake Q E turn signals B seatbelt L lights C camera F help P pause",
    "coverUrl": "https://img.gamemonetize.com/jp4vi0fe86fjolp7kmiyiknx9np7z8qs/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/jp4vi0fe86fjolp7kmiyiknx9np7z8qs/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/jp4vi0fe86fjolp7kmiyiknx9np7z8qs/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "City Driving Exam, gerçekçi bir 3D ehliyet sınavı oyunudur! Kırmızı ışıkta dur, dönmeden önce sinyal ver, kurallara uy ve sürücü belgeni al.",
    "instructionsTr": "W/Yukarı gaz · S/Aşağı fren · A/D yön · Boşluk el freni · Q/E sağ ve sol sinyal."
  },
  {
    "id": "gm-101974",
    "slug": "pet-sniper-hunt-101974",
    "title": "Pet Sniper Hunt",
    "categories": [
      "shooter"
    ],
    "size": "tile-1x1",
    "description": "Grab your sniper and start the hunt! Aim, shoot and hatch surprise eggs to collect cute and crazy 3D animals. Find rare Gold, Diamond and Rainbow pets, or even Giant ones.",
    "instructions": "WASD - move Space - jump 1 - aim mouse - aim and shoot mouse wheel - zoom E - train Mobile joystick to move drag to aim FIRE to shoot",
    "coverUrl": "https://img.gamemonetize.com/km3azf0o0ef7kwj2fmszv0uwov8vdiom/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/km3azf0o0ef7kwj2fmszv0uwov8vdiom/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/km3azf0o0ef7kwj2fmszv0uwov8vdiom/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Pet Sniper Hunt’ta keskin nişancı tüfeğinle hedefleri vur, sürpriz yumurtaları çatlat ve nadir Altın, Elmas ve Gökkuşağı 3D evcil hayvanları koleksiyonuna ekle!",
    "instructionsTr": "WASD hareket · Boşluk zıpla · Fare nişan ve ateş · Tekerlek yakınlaştır · E eğitim. Mobil: Dokunmatik kontroller."
  },
  {
    "id": "gm-101769",
    "slug": "bridge-runner-101769",
    "title": "Bridge Runner",
    "categories": [
      "shooter",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Lead your TV Head Spec Ops squad across the bridge and blast everything in your path! Weave through blue and golden multiplier gates to grow a massive army, dodge red traps, and shoot gates to pump their numbers even higher.",
    "instructions": "Mouse A amp D Arrow Keys Move left and right your squad runs and shoots automatically 1 Airstrike 2 Overdrive 3 Shield P or Esc Pause Mobile Drag left and right to steer tap buttons for support abilities Controller Left stick to move",
    "coverUrl": "https://img.gamemonetize.com/46qifzbqdrrcoqoru3pql61jkqykdqpa/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/46qifzbqdrrcoqoru3pql61jkqykdqpa/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/46qifzbqdrrcoqoru3pql61jkqykdqpa/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Bridge Runner’da özel timini köprü boyunca yönlendir, mavi ve altın çarpan kapılarından geçerek dev bir ordu kur ve kırmızı tuzakları aş!",
    "instructionsTr": "Fare veya A/D / Ok tuşlarıyla sağa-sola kay (ekip otomatik ateş eder) · 1 Hava Saldırısı · 2 Hız · 3 Kalkan."
  },
  {
    "id": "gm-99153",
    "slug": "fort-foe-99153",
    "title": "Fort & Foe",
    "categories": [
      "shooter",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Fort & Foe is a 3D real-time strategy game you can play in a few minutes. Build a hold, gather provisions, timber, stone and ore, train an army and overthrow your rival before the time runs out. Gather: send workers to berry bushes, forests, stone and ore.",
    "instructions": "Mouse left-click to select drag to box select right-click to give an order A attack-move Arrow keys or screen edge move the view Wheel zoom Touch tap to select tap the ground to give an order drag to move the view pinch to zoom",
    "coverUrl": "https://img.gamemonetize.com/s73r10ugha2rrxt3xbhzoljtx9eusuyq/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/s73r10ugha2rrxt3xbhzoljtx9eusuyq/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/s73r10ugha2rrxt3xbhzoljtx9eusuyq/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Fort & Foe, dakikalar içinde oynanabilen 3D gerçek zamanlı strateji (RTS) oyunudur. Kaleni kur, odun/taş/maden topla, ordunu eğit ve rakip kaleyi fethet!",
    "instructionsTr": "Sol Tık seç / sürükleyerek toplu seç · Sağ Tık hareket/saldırı emri · A saldırı yürüyüşü · Ok tuşları kamera."
  },
  {
    "id": "gm-94375",
    "slug": "sky-squadron-94375",
    "title": "Sky Squadron",
    "categories": [
      "shooter",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Sky Squadron is a big open-sky paint war. Pick a prop fighter, a wood-and-fabric biplane, a twin-engine heavy fighter or a modern jet, swoop low over farmland, harbours and rocky canyons, and splat the Red Teams tanks, jeeps and anti-air guns with blue paint until every red flag turns blue.",
    "instructions": "W S climb and dive A D bank and turn Space or click guns B or right click special weapon 1-9 or Q pick a weapon Shift boost F flares C camera P or Esc pause Phone drag the stick buttons to fire",
    "coverUrl": "https://img.gamemonetize.com/aabhfe703hg15mqslk3pm2uzdtfqv7uu/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/aabhfe703hg15mqslk3pm2uzdtfqv7uu/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/aabhfe703hg15mqslk3pm2uzdtfqv7uu/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Sky Squadron, pervanelli uçaklardan modern jetlere kadar farklı savaş uçaklarıyla gökyüzünde it dalaşı yaptığın renkli bir 3D uçuş ve nişancı oyunudur.",
    "instructionsTr": "W/S tırman/dal · A/D yatış/dönüş · Boşluk/Sol Tık makineli tüfek · B/Sağ Tık özel silah · 1-9 silah seçimi."
  },
  {
    "id": "gm-95900",
    "slug": "scrap-protocol-quota-zero-95900",
    "title": "Scrap Protocol: Quota Zero",
    "categories": [
      "shooter",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Deploy in full 3rd-Person Over-the-Shoulder POV into abandoned Sector 09! Scavenge valuable scrap & Golden Void Cores across 3 contract days, pulse your 3D Sonar Scanner to tag loot and threats, trigger Close-Call Near-Miss bonuses to ignite Overdrive Fever x2.5, stun stalking sentries with your Plasma Baton, and spend permanent Credits in the Rig Bay!",
    "instructions": "Desktop WASD Move Mouse Drag or Q Arrows Orbit 3rd-Person Camera E F Grab amp Deposit Scrap LMB Plasma Stun Baton RMB Space Sonar Scan Shift Sprint T Flashlight B Permanent Rig Bay M Mute Mobile Virtual Joystick Touch-Drag Camera and Grab S",
    "coverUrl": "https://img.gamemonetize.com/pki8sw0ymi0o8l9462j3a4pqo4ox531m/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/pki8sw0ymi0o8l9462j3a4pqo4ox531m/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/pki8sw0ymi0o8l9462j3a4pqo4ox531m/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Scrap Protocol: Quota Zero’da terk edilmiş Sektör 09’a in, 3D sonar tarayıcınla değerli hurdaları ve Altın Çekirdekleri topla, düşmanları şok copunla durdur!",
    "instructionsTr": "WASD hareket · Fare sürükle kamera · E/F hurda al/bırak · Sol Tık şok copu · R sonar tarama."
  },
  {
    "id": "gm-99419",
    "slug": "desert-sniper-strike-3d-99419",
    "title": "Desert Sniper Strike 3D",
    "categories": [
      "shooter"
    ],
    "size": "tile-1x1",
    "description": "Precision 3D sniper game in the desert. Scope in, steady your aim and complete missions. Take careful shots, clear every target and prove your sharpshooting skills!",
    "instructions": "Aim with mouse touch zoom with scope click tap to fire",
    "coverUrl": "https://img.gamemonetize.com/gv8jirbqbcrktjdplnrc72s54g1y81t8/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/gv8jirbqbcrktjdplnrc72s54g1y81t8/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/gv8jirbqbcrktjdplnrc72s54g1y81t8/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Desert Sniper Strike 3D, çöl görevlerinde keskin nişancı dürbününle nefesini tutup hedefleri tek atışta indirdiğin hassas bir 3D nişancı oyunudur.",
    "instructionsTr": "Fare veya dokunmatikle nişan al · Dürbünle yakınlaştır · Tıkla/dokunarak ateş et."
  },
  {
    "id": "gm-101963",
    "slug": "blackfern-101963",
    "title": "Blackfern",
    "categories": [
      "shooter",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Six of you were sent to find out why the island went quiet. You are the only one still walking, and everything out there is hunting you. Blackfern is a first-person survival game on an open island of dark jungle, snow and lava, with day and night, fog and storms. Raptors, a T.",
    "instructions": "Desktop WASD mouse move look Shift sprint C crouch Space jump Q E lean F take use hide T torch V breath G bandage L R mouse fire aim R reload 1-3 wheel weapon H J K followers M map U upgrades Esc pause Mobile left thumb move push up run",
    "coverUrl": "https://img.gamemonetize.com/0nppcs8amfszwfpzoba25ptral4pzm26/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/0nppcs8amfszwfpzoba25ptral4pzm26/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/0nppcs8amfszwfpzoba25ptral4pzm26/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Blackfern, sessizliğe gömülen gizemli adada hayatta kalan son kişi olarak karanlık tehditlerden kaçtığın gerilimli bir birinci şahıs 3D korku/hayatta kalma oyunudur.",
    "instructionsTr": "WASD hareket · Fare bakış · Shift koşu · C çömel · Boşluk zıpla · Q/E eğil · F etkileşim/saklan · T fener · G sargı."
  },
  {
    "id": "gm-101368",
    "slug": "smolossus-101368",
    "title": "Smolossus",
    "categories": [
      "shooter",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Lead a crowd of tiny toy soldiers and snap them together into one towering giant! Run through number gates to grow your army, split up to slip through gaps and under arches, then transform into the Smolossus to smash brick walls, kick away spinning pencils and falling dice, and knock out a huge boss at the end of every world.",
    "instructions": "Move the mouse or drag to steer Click tap the round button or press Space to switch between crowd and giant Keyboard A D or left and right arrows to steer",
    "coverUrl": "https://img.gamemonetize.com/rbbweq3h614du80pqb4676m4i1p4fhdz/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/rbbweq3h614du80pqb4676m4i1p4fhdz/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/rbbweq3h614du80pqb4676m4i1p4fhdz/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Smolossus’ta minik asker ordunu yönet ve tek tuşla onları dev bir golema dönüştür! Sayı kapılarından geçerek büyü, dar geçitlerde bölün ve engelleri aş.",
    "instructionsTr": "Fare veya parmakla sürükleyerek yönlendir · Boşluk veya ekrandaki butonla ordu/dev formu değiştir."
  },
  {
    "id": "gm-90707",
    "slug": "shoot-a-cube-90707",
    "title": "Shoot A Cube",
    "categories": [
      "shooter",
      "puzzle"
    ],
    "size": "tile-1x1",
    "description": "Shoot A Cube is a relaxing 3D color puzzle. A voxel figure made of colored cubes floats above your shooters, and your job is to blast it away cube by cube. HOW TO PLAY: tap a shooter at the bottom to send it to a free gun slot. It fires at every cube of its own color, and the number on it shows how many shots it has left.",
    "instructions": "Mouse left-click a shooter to send it to a gun slot click buttons and boosters Touch tap a shooter to send it to a gun slot tap buttons and boosters",
    "coverUrl": "https://img.gamemonetize.com/7tny16q7wakcas8xz2oigco8blozm5ou/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/7tny16q7wakcas8xz2oigco8blozm5ou/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/7tny16q7wakcas8xz2oigco8blozm5ou/",
    "orientation": "portrait",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Shoot A Cube, renkli küplerden oluşan 3D şekilleri doğru renkteki nişancılarla tek tek patlattığın rahatlatıcı ve zekâ dolu bir 3D bulmaca oyunudur.",
    "instructionsTr": "Nişancıyı silah yuvasına göndermek için tıkla veya dokun; güçlendiricileri akıllıca kullan."
  },
  {
    "id": "gm-100575",
    "slug": "flipper-fu-100575",
    "title": "Flipper Fu",
    "categories": [
      "action"
    ],
    "size": "tile-1x1",
    "description": "You are a kung fu stickman, and you are also the pinball! Flip yourself up an endless tower and kick ninjas out of the air. Every hit gives you another kick, so keep the combo alive. Blow up barrels, ring gongs, grab fire power and beat a boss every ten floors. A hungry dragon is climbing right behind you, and the tower has no top.",
    "instructions": "Left and right arrows or A and D swing the flippers when you are low kick to that side when you are in the air Mouse click the left or right half of the screen Phone tap the left or right side Esc pause Controllers LB and RB",
    "coverUrl": "https://img.gamemonetize.com/jwb4gr15hbs9avpm2f0vbmbzi5dkciyi/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/jwb4gr15hbs9avpm2f0vbmbzi5dkciyi/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/jwb4gr15hbs9avpm2f0vbmbzi5dkciyi/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Flipper Fu, kung fu ustası bir çöp adamın kendisinin langırt topu olduğu eşsiz bir aksiyon oyunudur! Sonsuz kulede zıplayıp ninjaları havada tekmele.",
    "instructionsTr": "A/D veya Sol/Sağ Ok tuşlarıyla paletleri salla ve havada tekme at · Mobil: Sol/sağ dokunuş."
  },
  {
    "id": "gm-99660",
    "slug": "stickman-battle-arena-3d-99660",
    "title": "Stickman Battle Arena 3D",
    "categories": [
      "action"
    ],
    "size": "tile-1x1",
    "description": "Step into the ultimate combat zone in Stickman Battle Arena 3D! Experience fast-paced, adrenaline-pumping stickman action brought to life in vibrant 3D graphics. Enter dynamic arenas filled with hazards, traps, and fierce opponents ready to test your fighting skills.",
    "instructions": "Use WASD or Arrow keys to move and mouse/on-screen buttons to punch, kick, and battle in the 3D arena.",
    "coverUrl": "https://img.gamemonetize.com/50ptyxa6sc5z4iljpgsar9jozbyc5zru/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/50ptyxa6sc5z4iljpgsar9jozbyc5zru/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/50ptyxa6sc5z4iljpgsar9jozbyc5zru/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Stickman Battle Arena 3D, canlı 3D grafiklerle donatılmış hızlı tempolu çöp adam dövüş arenasıdır! Rakiplerini kombolarla alt et ve arenanın şampiyonu ol.",
    "instructionsTr": "WASD veya Ok tuşları hareket · Fare veya ekrandaki saldırı butonlarıyla dövüş."
  },
  {
    "id": "gm-101748",
    "slug": "bunny-dash-101748",
    "title": "Bunny Dash",
    "categories": [
      "action",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Dash across bottle caps, dodge swinging hammers and face King Puffer in a colorful 3D river adventure. Guide a little rabbit over eight rivers of spinning bars, sinking mushrooms, icy platforms and spring-loaded flowers. Dash through violet hoops to recharge in midair, slam the cannons, earn 24 stars and unlock scarf colors.",
    "instructions": "WASD move Space jump dash X slam touch joystick",
    "coverUrl": "https://img.gamemonetize.com/lpieqwap1hy7nrasusnkla5lynir6xjm/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/lpieqwap1hy7nrasusnkla5lynir6xjm/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/lpieqwap1hy7nrasusnkla5lynir6xjm/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Bunny Dash, şişe kapaklarının üstünden atlayıp dönen çekiçlerden kaçtığın ve Kral Puffer ile yüzleştiğin rengârenk bir 3D platform macera oyunudur.",
    "instructionsTr": "WASD hareket · Boşluk zıpla ve atıl · X sert iniş · Mobil: Dokunmatik joystick."
  },
  {
    "id": "gm-100544",
    "slug": "noob-school-escape-5-days-3d-100544",
    "title": "Noob School Escape: 5 Days 3D",
    "categories": [
      "action"
    ],
    "size": "tile-1x1",
    "description": "Help Noob escape from school right during class across 5 unique school days (Monday to Friday)! Ask your classmate Bro to distract the teacher with a paper airplane, sneak through corridors, hide inside lockers and under desks, clog and flood the restroom sink to lure angry Principal Mrs.",
    "instructions": "WASD Joystick - Move Mouse Arrows Swipe - Look Space - Jump Shift - Sprint C - Crouch Z X - Peek E - Interact Hide Ask Pass Q - Drop Item G - Throw Decoy 1-8 Wheel - Hotbar Tab - Switch Route",
    "coverUrl": "https://img.gamemonetize.com/ukz4wulzbpp1df1o2eliivm63auvmxhg/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/ukz4wulzbpp1df1o2eliivm63auvmxhg/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/ukz4wulzbpp1df1o2eliivm63auvmxhg/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Noob School Escape: 5 Days 3D’de Pazartesi’den Cuma’ya 5 farklı okul gününde öğretmeni kâğıt uçakla oyalayıp gizlice okuldan kaçmaya çalış!",
    "instructionsTr": "WASD/Joystick hareket · Fare/kaydırma bakış · Boşluk zıpla · Shift koş · C çömel · E etkileşim/saklan."
  },
  {
    "id": "gm-99529",
    "slug": "obby-feed-the-giant-99529",
    "title": "Obby Feed the Giant",
    "categories": [
      "action",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Chop fruit trees, fill your basket and run the food home to a hungry little giant before the guardian catches you. Every meal helps your giant grow and opens new valleys with bigger trees. Hatch eggs, raise animals on your farm, buy better axes and ride your pets along the way. Floating signs give timed XP, coin and health boosts when you want an extra push.",
    "instructions": "Move with WASD look with the mouse Space jumps Press E or click to chop trees pick up food and place eggs Feed your giant to level up B opens the shops F your farm C the codex Q raises your shield R rides a pet Tab frees the mouse P opens...",
    "coverUrl": "https://img.gamemonetize.com/6zxyzhrglhradj2qaa5yiuj6y9qlrfr8/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/6zxyzhrglhradj2qaa5yiuj6y9qlrfr8/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/6zxyzhrglhradj2qaa5yiuj6y9qlrfr8/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Obby Feed the Giant’ta meyve ağaçlarını kes, sepetini doldur ve muhafıza yakalanmadan aç devini besleyerek yepyeni vadilerin kilidini aç!",
    "instructionsTr": "WASD hareket · Fare bakış · Boşluk zıpla · E veya Sol Tık ağaç kes, meyve topla ve besle."
  },
  {
    "id": "gm-101207",
    "slug": "humbug-havoc-smash-christmas-101207",
    "title": "Humbug Havoc: Smash Christmas",
    "categories": [
      "action",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Grumbo the yeti has had enough of Christmas. Swing a giant mallet, smash every tree, snowman, gift pile and gingerbread house, and survive the carol-singing army in a fast 5 to 8 minute one-hand survivors-like. 24 upgrades with evolutions, 11 maps, 9 bosses, 7 heroes, endless mode and daily runs. Beat Sir Jingle in his sleigh-mech to finish the run.",
    "instructions": "Move with WASD arrow keys mouse hold or the touch stick The yeti swings on his own Space or the SMASH button does the ground-pound X or P pauses",
    "coverUrl": "https://img.gamemonetize.com/gee14yqmym5ymtcyan9xz67dc2tw3lzf/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/gee14yqmym5ymtcyan9xz67dc2tw3lzf/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/gee14yqmym5ymtcyan9xz67dc2tw3lzf/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Humbug Havoc’ta öfkeli yeti Grumbo ile dev tokmağını salla, yılbaşı ağaçlarını ve hediye yığınlarını parçala, düşman dalgalarına karşı hayatta kal!",
    "instructionsTr": "WASD, Ok tuşları, fare veya dokunmatik çubukla hareket et · Boşluk veya SMASH ile yer sarsan darbe vur."
  },
  {
    "id": "gm-98887",
    "slug": "downhill-98887",
    "title": "DOWNHILL",
    "categories": [
      "action"
    ],
    "size": "tile-1x1",
    "description": "Carve down 10 thrilling alpine peaks in DOWNHILL, a fast-paced 3D arcade snowboarding game. Master responsive carving physics, chain aerial spins and grabs, dodge boulders and fallen logs, and conquer unique mountain hazards across every course.",
    "instructions": "W Up Arrow - Accelerate A D or Left Right Arrow - Carve Steer S Down Arrow - Brake Shift - Tuck Speed Boost Space - Jump or Skip Intro Q E In Air - Spin Left Right R In Air - Grab Trick M - Mute Unmute Audio Esc - Pause Resume",
    "coverUrl": "https://img.gamemonetize.com/vc5xrp35hkbzxkrc6qsbxvq2e0ugk430/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/vc5xrp35hkbzxkrc6qsbxvq2e0ugk430/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/vc5xrp35hkbzxkrc6qsbxvq2e0ugk430/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "DOWNHILL, 10 heyecanlı dağ zirvesinden aşağı hızla kaydığın 3D snowboard oyunudur! Havada akrobasi hareketleri yap, kayalardan kaç ve en iyi süreyi yakala.",
    "instructionsTr": "W/Yukarı hızlan · A/D veya Sol/Sağ yön · S/Aşağı fren · Shift eğil/turbo · Boşluk zıpla."
  },
  {
    "id": "gm-100942",
    "slug": "snapblade-100942",
    "title": "Snapblade",
    "categories": [
      "action",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "The whole world was built from one box of bricks, and someone is taking it apart. Play as Pip, grab a sword and snap it back together! Run, jump and fight through 70 levels in 7 worlds, from green hills and glowing caves to a sky that is not finished yet. Learn the double jump, the dash and magic, buy new swords and suits, and find hidden golden bricks.",
    "instructions": "Arrows or A and D walk Space jump J or X sword Shift dash K magic E change magic Esc pause Phone left thumb walks buttons on the right Controllers work too",
    "coverUrl": "https://img.gamemonetize.com/1lcqe6iet92fcp5eybx7vl21ds8moclv/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/1lcqe6iet92fcp5eybx7vl21ds8moclv/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/1lcqe6iet92fcp5eybx7vl21ds8moclv/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Snapblade’de bloklardan oluşan dünyayı kurtarmak için Pip ile kılıcını kuşan! 7 farklı dünyada 70 aksiyon dolu platform bölümünde koş, zıpla ve savaş.",
    "instructionsTr": "A/D veya Oklar yürü · Boşluk zıpla · J/X kılıç · Shift atıl · K büyü · E büyü değiştir · Esc duraklat."
  },
  {
    "id": "gm-97827",
    "slug": "rolling-balls-sky-run-97827",
    "title": "Rolling Balls Sky Run",
    "categories": [
      "action",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Guide your ball along twisting sky tracks in this fast 3D rolling game. Avoid gaps and obstacles, collect gems and reach the finish line. Easy to learn, hard to master. Play free on mobile and desktop.",
    "instructions": "Mouse or touch drag left and right to steer the ball",
    "coverUrl": "https://img.gamemonetize.com/4sope9fzppml95tyziz1k37us85spl3x/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/4sope9fzppml95tyziz1k37us85spl3x/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/4sope9fzppml95tyziz1k37us85spl3x/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Rolling Balls Sky Run, gökyüzündeki kıvrımlı 3D parkurlarda topunu düşürmeden mücevher topladığın hızlı bir refleks oyunudur.",
    "instructionsTr": "Fare veya parmakla sola-sağa sürükleyerek topu yönlendir."
  },
  {
    "id": "gm-99528",
    "slug": "football-merge-champions-99528",
    "title": "Football Merge Champions",
    "categories": [
      "sports",
      "puzzle"
    ],
    "size": "tile-1x1",
    "description": "Merge matching footballers into stronger players, then take your team onto the pitch and play the match yourself. Recruit strikers, midfielders, defenders and keepers, fuse two players of the same tier and position, climb the divisions, and enter knockout cups to win rare star players with their own skills.",
    "instructions": "Drag one player onto another with the same tier and position to merge them Press PLAY to start a match move with WASD or the arrow keys then pass shoot and use skills with the keys shown on screen On phones use the touch stick and buttons",
    "coverUrl": "https://img.gamemonetize.com/7ji59t0ru2m3304l0fyr1bg10hyvddt6/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/7ji59t0ru2m3304l0fyr1bg10hyvddt6/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/7ji59t0ru2m3304l0fyr1bg10hyvddt6/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Football Merge Champions’da aynı seviyedeki futbolcuları birleştirip yıldız kadro kur, ardından sahaya çıkıp maçı bizzat oyna ve kupayı kaldır!",
    "instructionsTr": "Aynı mevkideki oyuncuları sürükleyip birleştir · Maçta WASD veya dokunmatikle oyna."
  },
  {
    "id": "gm-95255",
    "slug": "bat-rush-95255",
    "title": "Bat Rush",
    "categories": [
      "sports"
    ],
    "size": "tile-1x1",
    "description": "Time your shots and win the chase in Bat Rush, a neon-night cricket arcade. Read the ball, pick your shot on the wheel, swing when the marker hits the green. Career, Gully Cricket, Daily Challenges and Famous Moments - quick chases or full tours, right in your browser.",
    "instructions": "Tap or pull the shot wheel to choose your shot then swing when the marker hits the green zone Hold LOFT to hit it aerial On desktop use the arrow keys to time your swing - the key you press is your shot In the bowling nets hold Space and...",
    "coverUrl": "https://img.gamemonetize.com/ph0fcvyfn2qvsu1env53g5gai2lvbpd0/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/ph0fcvyfn2qvsu1env53g5gai2lvbpd0/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/ph0fcvyfn2qvsu1env53g5gai2lvbpd0/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Bat Rush, neon ışıklı gece sahasında doğru zamanlamayla vuruş yaptığın hızlı bir kriket arcade oyunudur. Kariyer ve sokak modlarında seri yakala!",
    "instructionsTr": "Vuruş çarkından yönünü seç, ibre yeşil alana gelince tıkla/dokun; LOFT ile havadan vur."
  },
  {
    "id": "gm-99420",
    "slug": "boxing-fight-3d-99420",
    "title": "Boxing Fight 3D",
    "categories": [
      "sports",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Hard-hitting 3D boxing. Jab, hook and dodge your way to a knockout and earn coins. Step into the ring, time your combos and beat every opponent standing in your way!",
    "instructions": "On-screen buttons or keys to punch block dodge Time combos knock opponent down",
    "coverUrl": "https://img.gamemonetize.com/6hwc9b4unc6ta8ar35pbjprjueau6u71/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/6hwc9b4unc6ta8ar35pbjprjueau6u71/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/6hwc9b4unc6ta8ar35pbjprjueau6u71/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Boxing Fight 3D ile ringe çık! Kroşe, direk ve kaçış kombolarını doğru zamanda kullanarak rakiplerini nakavt et ve şampiyonluk kemerini kazan.",
    "instructionsTr": "Ekrandaki butonlar veya klavye tuşlarıyla yumruk at, blok yap ve rakip darbelerinden kaç."
  },
  {
    "id": "gm-99638",
    "slug": "penalty-kick-3d-game-99638",
    "title": "Penalty Kick 3D Game",
    "categories": [
      "sports"
    ],
    "size": "tile-1x1",
    "description": "Score past a smart diving goalkeeper in Penalty Kick 3D! Aim carefully, control your power, and score 6 of 10 penalties to win the trophy. AI disclosure: This game was created with AI assistance.",
    "instructions": "Drag to aim then release to shoot",
    "coverUrl": "https://img.gamemonetize.com/gbgmm93shhblg0l00zh620qaebmz9ejn/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/gbgmm93shhblg0l00zh620qaebmz9ejn/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/gbgmm93shhblg0l00zh620qaebmz9ejn/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Penalty Kick 3D’de çevik kaleciyi ters köşeye yatır! Nişanını ve şut gücünü ayarla, 10 penaltıdan en az 6’sını gole çevirip kupayı kazan.",
    "instructionsTr": "Nişan almak için sürükle, şut çekmek için bırak."
  },
  {
    "id": "gm-100085",
    "slug": "cannonball-crew-100085",
    "title": "Cannonball Crew",
    "categories": [
      "sports",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Cannonball Crew is a funny 3D cliff diving game. Hold to load your jump, tuck to spin, then open up at the right moment and slip into the water like a needle, or fill the meter and drop a giant Cannonball on everyone below! Dive through 40 events in 8 places, from a sunny cove and a pirate ship to city rooftops, a whale, a chocolate lake and the moon.",
    "instructions": "Desktop hold and release Space or left mouse to jump hold again to flip E or right mouse trick C or middle mouse Cannonball WASD or mouse steer Q change jump Esc pause Mobile left thumb steers buttons on the right Gamepads work",
    "coverUrl": "https://img.gamemonetize.com/5oi150700l7pshpa0r4f7wwi04okab8y/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/5oi150700l7pshpa0r4f7wwi04okab8y/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/5oi150700l7pshpa0r4f7wwi04okab8y/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Cannonball Crew, yüksek kayalıklardan taklalar atarak suya daldığın eğlenceli bir 3D atlama oyunudur! Kusursuz giriş yap veya dev sıçrama oluştur.",
    "instructionsTr": "Boşluk veya Sol Tık basılı tutup bırakarak zıpla; havada tekrar basarak takla at, E/Sağ Tık numara."
  },
  {
    "id": "gm-99535",
    "slug": "ducky-loop-rescue-99535",
    "title": "Ducky Loop Rescue",
    "categories": [
      "sports"
    ],
    "size": "tile-1x1",
    "description": "Can you rescue three ducklings with one loop? Draw a rope around the flock and lift to close it. Watch the dotted line before you let go. A purple pufferfish inside your loop cancels the catch and costs three seconds. Scoop up a sailor duck to freeze the clock and the current.",
    "instructions": "Drag with a finger or mouse to draw around the ducks Release to close the loop On a keyboard move with the arrow keys or WASD and press Space to start and finish each loop Press P to pause M to toggle sound and R to restart the cove",
    "coverUrl": "https://img.gamemonetize.com/t62ujt7phxl02621tk1oxgp0rpminxeu/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/t62ujt7phxl02621tk1oxgp0rpminxeu/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/t62ujt7phxl02621tk1oxgp0rpminxeu/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Ducky Loop Rescue’da ipi ördek yavrularının etrafından çevirip tek hamlede hepsini kurtar! Mor kirpi balığını çemberin içine almamaya dikkat et.",
    "instructionsTr": "Fare veya parmakla ördeklerin etrafından çizip bırak · Klavyede Ok tuşlarıyla yönlendir."
  },
  {
    "id": "gm-24112",
    "slug": "tornado-io-24112",
    "title": "Tornado.io",
    "categories": [
      "io"
    ],
    "size": "tile-1x1",
    "description": "A powerful tornado can destroy everything! Especially the water tornado formed from the sea. In Super Tornado.io this multiplayer online game, you will become the master of the world. You can control the city by the sea at will, blow away all the buildings and cars, and compete with other players.",
    "instructions": "Mouse or tap to play",
    "coverUrl": "https://img.gamemonetize.com/1smka6j97blcuektwham1dtdk7atuhzd/512x384.jpg",
    "bannerUrl": "https://img.gamemonetize.com/1smka6j97blcuektwham1dtdk7atuhzd/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/1smka6j97blcuektwham1dtdk7atuhzd/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Tornado.io, dev bir hortumu yönetip önüne çıkan her şeyi yutarak büyüdüğün ve rakiplerini haritadan sildiğin çok oyunculu bir .io oyunudur!",
    "instructionsTr": "Fareyi hareket ettirerek veya ekrana dokunup sürükleyerek hortumu yönlendir."
  },
  {
    "id": "gm-23539",
    "slug": "animal-io-3d-23539",
    "title": "Animal.io 3D",
    "categories": [
      "io"
    ],
    "size": "tile-1x1",
    "description": "Animal.io is an interesting multiplayer online game. Control your animal to push others off the platform by swinging your tail. Meat can increase your size and hamburger can add the length of the tail, the mushroom will become little size but faster. Kill your enemies and win the game! To unlock more adorable animals!",
    "instructions": "Mouse or tap to play",
    "coverUrl": "https://img.gamemonetize.com/01afiyuzovajt0olhhl3z6cr6cnjp2sp/512x384.jpg",
    "bannerUrl": "https://img.gamemonetize.com/01afiyuzovajt0olhhl3z6cr6cnjp2sp/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/01afiyuzovajt0olhhl3z6cr6cnjp2sp/",
    "orientation": "portrait",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Animal.io 3D’de sevimli hayvanını kontrol et, et ve burger yiyerek büyü, kuyruğunu savurup rakiplerini platformdan aşağı at!",
    "instructionsTr": "Fare veya dokunmatik sürüklemeyle hareket et ve rakiplerine çarp."
  },
  {
    "id": "gm-2619",
    "slug": "snowfight-io-2619",
    "title": "SnowFight.io",
    "categories": [
      "io",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Snowfight.io is a massive snow fight. Join the massive multiplayer snow fight! Increase the size of the snowball and hit them on the opponents to shake them off the playing field.",
    "instructions": "Use mouse to play the game",
    "coverUrl": "https://img.gamemonetize.com/q2ibbexftbhzlrxex57ka753iss1ub7l/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/q2ibbexftbhzlrxex57ka753iss1ub7l/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/q2ibbexftbhzlrxex57ka753iss1ub7l/",
    "orientation": "portrait",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "SnowFight.io’da dev kar topu savaşına katıl! Kar topunu yuvarlayarak büyüt ve rakiplerine fırlatıp onları buz arenasından dışarı gönder.",
    "instructionsTr": "Fareyi hareket ettirip basılı tutarak kar topu büyüt ve bırakarak fırlat."
  },
  {
    "id": "gm-35962",
    "slug": "dummy-speed-bridger-35962",
    "title": "Dummy Speed Bridger",
    "categories": [
      "io"
    ],
    "size": "tile-1x1",
    "description": "Dummy Speed Bridge is a fast-paced reflex game where timing is everything. Dash forward as bridges snap into place beneath your feet, then vanish just as quickly. One wrong step and it&rsquo;s a long fall down. Test your reaction speed, memory, and nerves as the pace ramps up with every level.",
    "instructions": "Mouse click or tap to play",
    "coverUrl": "https://img.gamemonetize.com/w7zjm9hffe0ylqkc4jj7w896mj8u66sf/512x384.jpg",
    "bannerUrl": "https://img.gamemonetize.com/w7zjm9hffe0ylqkc4jj7w896mj8u66sf/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/w7zjm9hffe0ylqkc4jj7w896mj8u66sf/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Dummy Speed Bridger, ayaklarının altında anlık açılıp kaybolan köprülerde kusursuz zamanlamayla koştuğun yüksek tempolu bir refleks oyunudur.",
    "instructionsTr": "Doğru anda zıplamak ve hızlanmak için tıkla veya ekrana dokun."
  },
  {
    "id": "gm-97837",
    "slug": "cube-puzzle-bashir-97837",
    "title": "Cube Puzzle Bashir",
    "categories": [
      "puzzle"
    ],
    "size": "tile-1x1",
    "description": "Rotate and slide the cube pieces to match the pattern and solve each level. Think ahead, plan your moves and unlock harder 3D puzzles. A relaxing brain teaser that is easy to start. Play free on mobile and desktop.",
    "instructions": "Mouse or touch drag to rotate and slide the pieces",
    "coverUrl": "https://img.gamemonetize.com/r5cut16fhlsr5io47khf1ahtbdq5bk6e/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/r5cut16fhlsr5io47khf1ahtbdq5bk6e/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/r5cut16fhlsr5io47khf1ahtbdq5bk6e/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Cube Puzzle Bashir, 3D küp parçalarını döndürüp kaydırarak hedef deseni eşleştirdiğin rahatlatıcı ve zekâ geliştirici bir bulmaca oyunudur.",
    "instructionsTr": "Küp parçalarını döndürmek ve kaydırmak için fare veya parmakla sürükle."
  },
  {
    "id": "gm-100924",
    "slug": "frankenstein-ward-1818-100924",
    "title": "Frankenstein: Ward 1818",
    "categories": [
      "puzzle",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Escape a storm-struck laboratory in Frankenstein: Ward 1818, a first-person 3D horror puzzle game inspired by the 1818 novel by Mary Shelley. Recover glowing fuses, avoid the creature and reach the exit. Every step changes the hunt. Use a galvanic pulse to slip past him and collect eight lost journal pages to uncover a second ending.",
    "instructions": "Tap the arrows or swipe to step and turn Walk onto fuses pages and the exit Use Pulse to stun the creature for four steps Tap the map to enlarge it Keyboard WASD or arrows Space for Pulse M for map and Esc to pause",
    "coverUrl": "https://img.gamemonetize.com/6z4rf2s0zso12x89flrgxren2cqica6n/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/6z4rf2s0zso12x89flrgxren2cqica6n/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/6z4rf2s0zso12x89flrgxren2cqica6n/",
    "orientation": "portrait",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Frankenstein: Ward 1818, fırtınalı laboratuvardan kaçmaya çalıştığın birinci şahıs 3D korku ve bulmaca oyunudur. Sigortaları topla ve yaratıktan kurtul!",
    "instructionsTr": "Ok butonlarına dokun veya kaydırarak ilerle · Pulse yeteneğiyle yaratığı 4 adım sersemlet."
  },
  {
    "id": "gm-83118",
    "slug": "color-mix-game-83118",
    "title": "Color Mix Game",
    "categories": [
      "puzzle",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Color Mix is a relaxing yet addictive color puzzle game that challenges your creativity and logic. Mix vibrant colors, solve exciting puzzles, and create the perfect combinations to complete each level. Swipe, match, and blend colors while overcoming unique challenges that become more difficult as you progress.",
    "instructions": "Mouse click or tap to play",
    "coverUrl": "https://img.gamemonetize.com/9xvy4cvev7rctwamxvlysd2vsgz3pshi/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/9xvy4cvev7rctwamxvlysd2vsgz3pshi/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/9xvy4cvev7rctwamxvlysd2vsgz3pshi/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Color Mix Game, canlı renkleri karıştırıp hedef tonu bulduğun yaratıcı, rahatlatıcı ve bağımlılık yapan bir renk bulmaca oyunudur.",
    "instructionsTr": "Renkleri karıştırmak ve bölmelere uygulamak için tıkla veya dokun."
  },
  {
    "id": "gm-90698",
    "slug": "dogdoku-90698",
    "title": "Dogdoku",
    "categories": [
      "puzzle"
    ],
    "size": "tile-1x1",
    "description": "Dogdoku is a relaxing sudoku-style logic puzzle with cute dogs. Place one dog in every row, every column and every colored pen, but no two dogs may touch, not even diagonally! LEVELS: 5,269 boards. A short tutorial teaches the rules, then the grids grow bigger and the colored pens get trickier as you progress.",
    "instructions": "Mouse click a cell to mark or unmark an X double-click a cell to place or remove a dog click and drag to mark several cells Touch tap a cell X double-tap dog swipe across cells mark several cells Buttons Back home Settings sound music",
    "coverUrl": "https://img.gamemonetize.com/eb2frnbnf1bz1cwsata2myma2u03guvj/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/eb2frnbnf1bz1cwsata2myma2u03guvj/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/eb2frnbnf1bz1cwsata2myma2u03guvj/",
    "orientation": "portrait",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Dogdoku, sevimli köpeklerle oynanan sudoku tarzı keyifli bir mantık bulmacasıdır! Her satır, sütun ve bölgeye bir köpek yerleştir; köpekler çapraz bile temas etmesin.",
    "instructionsTr": "Tek tık X işareti koyar · Çift tık köpek yerleştirir/kaldırır · Sürükleyerek birden fazla kare işaretle."
  },
  {
    "id": "gm-90719",
    "slug": "find-the-difference-spot-it-90719",
    "title": "Find The Difference: Spot It",
    "categories": [
      "puzzle"
    ],
    "size": "tile-1x1",
    "description": "Find The Difference is a relaxing observation puzzle. Two pictures look the same, but they are not: spot every difference between the top and bottom image to clear the level. HOW TO PLAY: each level hides 8 differences. Click or tap a difference in either picture to circle it in both. Wrong taps cost a heart, and you have 3 hearts per level. Stuck?",
    "instructions": "Mouse click a difference to mark it Scroll the mouse wheel over a picture to zoom then drag to look around Click the hint button to reveal a difference Touch tap a difference to mark it Pinch to zoom and drag to move the picture",
    "coverUrl": "https://img.gamemonetize.com/2c9nnuxpjjy5jtqkbn1s3zglymb5or18/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/2c9nnuxpjjy5jtqkbn1s3zglymb5or18/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/2c9nnuxpjjy5jtqkbn1s3zglymb5or18/",
    "orientation": "portrait",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Find The Difference: Spot It, neredeyse aynı görünen iki resim arasındaki tüm gizli farkları bulduğun rahatlatıcı bir dikkat ve gözlem oyunudur.",
    "instructionsTr": "Fark gördüğün yere tıkla/dokun · Yakınlaştırmak için fare tekerleğini kullan · İpucu butonundan yardım al."
  },
  {
    "id": "gm-101646",
    "slug": "eat-the-desert-101646",
    "title": "Eat the Desert",
    "categories": [
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "There is a giant toad in the desert and he is very hungry. Lucky for him, there is a lot of sand! Scoop it up, one grain at a time at first, fill your bag and pour it straight into his mouth. He pays you in coins, so buy a shovel, a bucket and even a super vacuum. Feed him 20% of the world to win a prize and open the next one.",
    "instructions": "WASD or arrow keys walk You can also hold the left mouse button and the hero walks to the pointer Picking things up is automatic Walk to the hungry one to feed him Keys 1 to 6 or a click buy upgrades Space buy the cheapest one M world map...",
    "coverUrl": "https://img.gamemonetize.com/tr5zv1s5wzuporiyw0hr57ocxo7uukj3/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/tr5zv1s5wzuporiyw0hr57ocxo7uukj3/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/tr5zv1s5wzuporiyw0hr57ocxo7uukj3/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Eat the Desert’ta çöldeki dev aç kurbağayı doyurmak için kumları kürekle topla, çantanı büyüt ve yeni çöl bölgelerinin kilidini aç!",
    "instructionsTr": "WASD/Ok tuşları veya sol tık basılı tutarak yürü · Toplama otomatik gerçekleşir."
  },
  {
    "id": "gm-95351",
    "slug": "1-tnt-ore-rush-95351",
    "title": "+1 TNT Ore Rush",
    "categories": [
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Grow a small TNT collection into a powerful ring of dynamite in this colorful 3D mining simulator. Your TNT breaks nearby ore blocks automatically. Collect the drops, sell your loot and buy stronger explosives. Upgrade movement, collecting and other skills, then rebirth for permanent bonuses.",
    "instructions": "WASD arrows move Right mouse drag look Wheel zoom E Collect pick up loot Sell ore at the green stand buy TNT and upgrades in shops Mobile joystick to move swipe to look pinch to zoom tap Collect",
    "coverUrl": "https://img.gamemonetize.com/x0rmegivt66qe3xm1bv3uzh57sc42776/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/x0rmegivt66qe3xm1bv3uzh57sc42776/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/x0rmegivt66qe3xm1bv3uzh57sc42776/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "+1 TNT Ore Rush’ta dinamit halkanı büyüterek maden bloklarını patlat, değerli cevherleri yeşil stantta sat ve daha güçlü TNT’ler al!",
    "instructionsTr": "WASD/Oklar hareket · Sağ tık sürükle kamera · E ganimet topla ve cevher sat."
  },
  {
    "id": "gm-95767",
    "slug": "star-defender-3d-orbit-siege-95767",
    "title": "Star Defender 3D: Orbit Siege",
    "categories": [
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Defend the Aegis Orbital Bastion in Star Defender 3D: Orbit Siege! Pilot an armored twin-wing interceptor with plasma autocannons and lock-on Swarm Missiles, pull off Near-Miss Barrel Rolls for huge Fever bonuses, hunt Golden Supply Drones, upgrade permanently in the Hangar, and destroy the Sector 3 Dreadnought Carrier Boss.",
    "instructions": "Desktop WASD Arrows Bank amp Strafe Mouse Aim Hold Left Click Space Plasma Cannons Right Click E Swarm Missiles Shift Barrel Roll Near-Miss Bonus B Hangar Upgrades M Mute Mobile Touch joystick Fire Swarm Roll buttons",
    "coverUrl": "https://img.gamemonetize.com/aug5tn8un8i2b3ind568vok5gzmlcjo7/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/aug5tn8un8i2b3ind568vok5gzmlcjo7/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/aug5tn8un8i2b3ind568vok5gzmlcjo7/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Star Defender 3D: Orbit Siege’de zırhlı uzay savaşçınla yörünge üssünü koru! Plazma topları ve güdümlü füzelerle uzay filolarını yok et.",
    "instructionsTr": "WASD/Oklar manevra · Fare nişan · Sol Tık/Boşluk plazma topu · Sağ Tık/E güdümlü füze · Shift takla."
  },
  {
    "id": "gm-83398",
    "slug": "santa-wood-cutter-3-83398",
    "title": "Santa Wood Cutter 3",
    "categories": [
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Help Santa chop wood and dodge the falling branches! Sounds easy, right? Think again! Easy to play but hard to master, Forest Man delivers simple, addictive gameplay and fast-paced old-school arcade action. Chop, dodge, react and beat your best score! Can you survive the forest rush? Play now and prove your skills!",
    "instructions": "Mouse click or tap to play",
    "coverUrl": "https://img.gamemonetize.com/df1osyz8x0kij9emdya4mdy2yodsx1s1/512x512.jpg",
    "bannerUrl": "https://img.gamemonetize.com/df1osyz8x0kij9emdya4mdy2yodsx1s1/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/df1osyz8x0kij9emdya4mdy2yodsx1s1/",
    "orientation": "portrait",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Santa Wood Cutter 3’te düşen dallara yakalanmadan en hızlı şekilde odun kes! Öğrenmesi saniyeler sürer, rekor kırması refleks ister.",
    "instructionsTr": "Sol veya sağ taraftan kesmek için tıkla, dokun veya Sol/Sağ Ok tuşlarını kullan."
  },
  {
    "id": "gm-101115",
    "slug": "gym-bros-plate-slam-101115",
    "title": "Gym Bros: Plate Slam",
    "categories": [
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Swole bros are charging. Hurl 10, 25 and 45 lb plates to drop them before they reach your bench. Hold the line wave after wave. Plays on phone and desktop.",
    "instructions": "Drag anywhere to aim Tap to throw a plate Mouse works the same on desktop",
    "coverUrl": "https://img.gamemonetize.com/8lua1vub8yp6bq6lfqkis85ipydirlve/512x384.jpg",
    "bannerUrl": "https://img.gamemonetize.com/8lua1vub8yp6bq6lfqkis85ipydirlve/512x384.jpg",
    "embedUrl": "https://html5.gamemonetize.co/8lua1vub8yp6bq6lfqkis85ipydirlve/",
    "orientation": "landscape",
    "provider": "GameMonetize",
    "kind": "studio",
    "descriptionTr": "Gym Bros: Plate Slam’de üzerine koşan sporcu dalgalarına 10, 25 ve 45’lik ağırlık plakaları fırlatıp hattını koru!",
    "instructionsTr": "Nişan almak için ekranda sürükle, ağırlık plakasını fırlatmak için dokun veya tıkla."
  }
];

interface GameMonetizeItem {
  id: string;
  title: string;
  description?: string;
  instructions?: string;
  url: string;
  category?: string;
  tags?: string;
  thumb: string;
  width?: string | number;
  height?: string | number;
}

const CATEGORY_MAP: Record<string, StudioCategory> = {
  racing: 'racing',
  shooting: 'shooter',
  sports: 'sports',
  soccer: 'sports',
  '.io': 'io',
  multiplayer: 'two-player',
  '2 player': 'two-player',
  puzzle: 'puzzle',
  bejeweled: 'puzzle',
  action: 'action',
  stickman: 'action',
  adventure: 'action',
  '3d': 'action',
  arcade: 'arcade',
  hypercasual: 'arcade',
  clicker: 'arcade',
  boys: 'arcade',
  girls: 'arcade',
};

function decodeEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function trimClean(str: string, maxLen: number): string {
  const s = decodeEntities(str);
  if (s.length <= maxLen) return s;
  const cut = s.slice(0, maxLen);
  const lastSentence = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  if (lastSentence >= Math.floor(maxLen * 0.45)) return cut.slice(0, lastSentence + 1).trim();
  const lastSpace = cut.lastIndexOf(' ');
  return lastSpace > 60 ? `${cut.slice(0, lastSpace).replace(/[\s,;:-]+$/, '')}...` : `${cut}...`;
}

function makeSlug(title: string, id: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56) || 'game';
  return `${base}-${id}`;
}

export function mapRawCategory(raw?: string, tags?: string): StudioCategory {
  const key = (raw || '').toLowerCase().trim();
  const tagLow = (tags || '').toLowerCase();
  if (tagLow.includes('2 player') || tagLow.includes('two player') || tagLow.includes('multiplayer')) return 'two-player';
  if (tagLow.includes('.io')) return 'io';
  if (tagLow.includes('soccer') || tagLow.includes('football') || tagLow.includes('basketball')) return 'sports';
  if (tagLow.includes('racing') || tagLow.includes('drifting') || tagLow.includes('truck')) return 'racing';
  if (tagLow.includes('fps') || tagLow.includes('sniper') || tagLow.includes('shooter')) return 'shooter';
  return CATEGORY_MAP[key] || 'arcade';
}

/**
 * Fetches additional verified real HTML5 / 3D WebGL games live from GameMonetize's official public JSON feed.
 * All games run under jupki.com's verified GameMonetize ads.txt for direct publisher revenue sharing.
 */
export async function fetchMoreStudioGames(
  page: number,
  _category?: StudioCategory | 'all' | 'popular'
): Promise<{ games: StudioGame[]; hasMore: boolean }> {
  const url = `https://gamemonetize.com/feed.php?format=0&num=40&page=${page}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Feed HTTP ${res.status}`);
  const data = (await res.json()) as GameMonetizeItem[];
  const items = Array.isArray(data) ? data : [];

  const games: StudioGame[] = items
    .filter((it) => {
      if (!it || !it.id || !it.title || !it.url || typeof it.thumb !== 'string') return false;
      const thumb = it.thumb.trim();
      return /^https?:\/\/.+\.(jpg|jpeg|png|webp)(\?.*)?$/i.test(thumb);
    })
    .map((it) => {
      const title = decodeEntities(it.title);
      const cat = mapRawCategory(it.category, it.tags);
      const w = Number(it.width) || 1280;
      const h = Number(it.height) || 720;
      const thumb = it.thumb.trim().replace(/^http:\/\//i, 'https://');
      const embedUrl = it.url.trim().replace(/^http:\/\//i, 'https://');
      return {
        id: `gm-${it.id}`,
        slug: makeSlug(title, it.id),
        title,
        categories: [cat],
        size: 'tile-1x1',
        description: trimClean(it.description || '', 420),
        instructions: trimClean(it.instructions || '', 260),
        // Use GameMonetize's official guaranteed thumb directly (many games have no 512x512.jpg variant)
        coverUrl: thumb,
        bannerUrl: thumb,
        embedUrl,
        orientation: h > w ? 'portrait' : 'landscape',
        provider: 'GameMonetize',
        kind: 'studio',
      };
    });

  return { games, hasMore: items.length >= 20 };
}
