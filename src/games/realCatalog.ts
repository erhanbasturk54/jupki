export type StudioCategory = 'racing' | 'action' | 'shooter' | 'sports' | 'arcade' | 'puzzle' | 'io';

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
  multiplayer: 'io',
  '2 player': 'io',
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
      const thumb = it.thumb.trim();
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
        embedUrl: it.url,
        orientation: h > w ? 'portrait' : 'landscape',
        provider: 'GameMonetize',
        kind: 'studio',
      };
    });

  return { games, hasMore: items.length >= 20 };
}
