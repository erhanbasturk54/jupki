// Official GamePix Publisher SID — replace '1' with your free GamePix Publisher SID from partners.gamepix.com to earn ad revenue share automatically
export const GAMEPIX_SID = '1';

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
  coverUrl: string;
  bannerUrl?: string;
  embedUrl: string;
  orientation: 'landscape' | 'portrait' | 'all' | string;
  provider: string;
  kind: 'studio';
}

/* Mathematically balanced Bento order:
   20 × (2x2) + 20 × (1x1) = 100 cells = exact 10×10 on desktop & 4×25 on mobile with ZERO gaps! */
export const FEATURED_STUDIO_GAMES: StudioGame[] = [
  {
    "id": "gp-moto-x3m-spooky-land",
    "slug": "moto-x3m-spooky-land",
    "title": "Moto X3M: Spooky Land",
    "categories": [
      "popular",
      "racing",
      "action"
    ],
    "size": "tile-2x2",
    "description": "Dive into the eerie thrills of Moto X3M: Spooky Land, where every turn is a challenge against the supernatural. Master gravity-defying stunts on spooky tracks, dodge bone-rattling obstacles, and ride like the wind to unlock creepy new gear. Can you handle the ",
    "coverUrl": "https://img.gamepix.com/games/moto-x3m-spooky-land/icon/moto-x3m-spooky-land.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/moto-x3m-spooky-land/cover/moto-x3m-spooky-land.png?w=512",
    "embedUrl": "https://play.gamepix.com/moto-x3m-spooky-land/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio",
    "badge": "HOT",
    "badgeColor": "#ef4444"
  },
  {
    "id": "gp-funny-shooter-2",
    "slug": "funny-shooter-2",
    "title": "Funny Shooter 2",
    "categories": [
      "popular",
      "action",
      "shooter"
    ],
    "size": "tile-2x2",
    "description": "Dive into the zany chaos of Funny Shooter 2, where every battle is a laugh-filled thrill ride. Face off against quirky enemies, upgrade your arsenal with endless customization options, and explore a whimsical world bursting with personality. This action-packed",
    "coverUrl": "https://img.gamepix.com/games/funny-shooter-2/icon/funny-shooter-2.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/funny-shooter-2/cover/funny-shooter-2.png?w=512",
    "embedUrl": "https://play.gamepix.com/funny-shooter-2/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio",
    "badge": "HOT",
    "badgeColor": "#ff385c"
  },
  {
    "id": "gp-subway-princess-run-1",
    "slug": "subway-princess-run-1",
    "title": "Subway Princess Run",
    "categories": [
      "popular",
      "arcade",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Join the thrilling world of Subway Princess Run, where quick reflexes and precise timing are key. Navigate through vibrant railway tracks, jump hurdles, and dodge obstacles. Master your skills in unique parkour challenges, and immerse yourself in a fast-paced,",
    "coverUrl": "https://img.gamepix.com/games/subway-princess-run-1/icon/subway-princess-run-1.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/subway-princess-run-1/cover/subway-princess-run-1.png?w=512",
    "embedUrl": "https://play.gamepix.com/subway-princess-run-1/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio",
    "badge": "HOT",
    "badgeColor": "#0ea5e9"
  },
  {
    "id": "gp-curve-kick",
    "slug": "curve-kick",
    "title": "Curve Kick",
    "categories": [
      "popular",
      "sports",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "",
    "coverUrl": "https://img.gamepix.com/games/curve-kick/icon/curve-kick.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/curve-kick/cover/curve-kick.png?w=512",
    "embedUrl": "https://play.gamepix.com/curve-kick/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio",
    "badge": "NEW",
    "badgeColor": "#16a34a"
  },
  {
    "id": "gp-worm-hunt-snake-game-io-zone",
    "slug": "worm-hunt-snake-game-io-zone",
    "title": "Worm Hunt - Snake game iO zone",
    "categories": [
      "popular",
      "io",
      "arcade"
    ],
    "size": "tile-2x2",
    "description": "Dive into \"Worm Hunt\" and relive the retro snake experience with a modern twist. Navigate massive fields, outwit opponents, and become the ultimate worm by consuming food and evolving with strategic power-ups. Engage in thrilling real-time battles to climb the",
    "coverUrl": "https://img.gamepix.com/games/worm-hunt-snake-game-io-zone/icon/worm-hunt-snake-game-io-zone.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/worm-hunt-snake-game-io-zone/cover/worm-hunt-snake-game-io-zone.png?w=512",
    "embedUrl": "https://play.gamepix.com/worm-hunt-snake-game-io-zone/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio",
    "badge": "HOT",
    "badgeColor": "#8b5cf6"
  },
  {
    "id": "gp-jump-rally",
    "slug": "jump-rally",
    "title": "Jump Rally",
    "categories": [
      "popular",
      "racing",
      "arcade"
    ],
    "size": "tile-2x2",
    "description": "",
    "coverUrl": "https://img.gamepix.com/games/jump-rally/icon/jump-rally.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/jump-rally/cover/jump-rally.png?w=512",
    "embedUrl": "https://play.gamepix.com/jump-rally/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio",
    "badge": "NEW",
    "badgeColor": "#f97316"
  },
  {
    "id": "gp-prism-match-3d",
    "slug": "prism-match-3d",
    "title": "Prism Match 3D",
    "categories": [
      "popular",
      "puzzle"
    ],
    "size": "tile-1x1",
    "description": "Dive into a mesmerizing 3D cube universe where vibrant prisms challenge your logic and timing. Rotate and explore intricately designed levels while relaxing your mind. Perfect your skills to conquer endless creative stages, offering a refreshing blend of relax",
    "coverUrl": "https://img.gamepix.com/games/prism-match-3d/icon/prism-match-3d.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/prism-match-3d/cover/prism-match-3d.png?w=512",
    "embedUrl": "https://play.gamepix.com/prism-match-3d/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-drop-planets",
    "slug": "drop-planets",
    "title": "Drop Planets",
    "categories": [
      "popular",
      "puzzle",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "",
    "coverUrl": "https://img.gamepix.com/games/drop-planets/icon/drop-planets.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/drop-planets/cover/drop-planets.png?w=512",
    "embedUrl": "https://play.gamepix.com/drop-planets/embed?sid=1",
    "orientation": "portrait",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-hoop-world",
    "slug": "hoop-world",
    "title": "Hoop World",
    "categories": [
      "sports",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "In Hoop World, become a master of aerial acrobatics with precision mouse clicks. Soar through the air, nail flipping dunks, and outshine with style. Simple controls meet spectacular moves, making each perfect dunk a thrilling achievement in this dynamic 3D bas",
    "coverUrl": "https://img.gamepix.com/games/hoop-world/icon/hoop-world.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/hoop-world/cover/hoop-world.png?w=512",
    "embedUrl": "https://play.gamepix.com/hoop-world/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-skater-kitty",
    "slug": "skater-kitty",
    "title": "Skater Kitty",
    "categories": [
      "arcade",
      "action"
    ],
    "size": "tile-1x1",
    "description": "",
    "coverUrl": "https://img.gamepix.com/games/skater-kitty/icon/skater-kitty.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/skater-kitty/cover/skater-kitty.png?w=512",
    "embedUrl": "https://play.gamepix.com/skater-kitty/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-bomber-friends",
    "slug": "bomber-friends",
    "title": "Bomber Friends",
    "categories": [
      "popular",
      "action",
      "arcade"
    ],
    "size": "tile-2x2",
    "description": "Navigate explosive mazes in Bomber Friends, a dynamic blend of puzzle, action, and strategy. Unleash your inner tactician as you outwit foes, placing bombs to blast through barriers. Customize characters, power up, and aim for victory, but beware—misstep, and ",
    "coverUrl": "https://img.gamepix.com/games/bomber-friends/icon/bomber-friends.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/bomber-friends/cover/bomber-friends.png?w=512",
    "embedUrl": "https://play.gamepix.com/bomber-friends/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio",
    "badge": "HOT",
    "badgeColor": "#ff385c"
  },
  {
    "id": "gp-demolition-derby-life",
    "slug": "demolition-derby-life",
    "title": "Demolition Derby Life",
    "categories": [
      "popular",
      "racing",
      "action"
    ],
    "size": "tile-2x2",
    "description": "Plunge into the chaotic thrill of Demolition Derby Life, a high-octane derby simulator. Strategically smash your way to victory, upgrading your car while trying to outlast the competition. Experience the adrenaline rush of tactical destruction and exhilarating",
    "coverUrl": "https://img.gamepix.com/games/demolition-derby-life/icon/demolition-derby-life.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/demolition-derby-life/cover/demolition-derby-life.png?w=512",
    "embedUrl": "https://play.gamepix.com/demolition-derby-life/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-ancient-armies-vs-modern-weapons",
    "slug": "ancient-armies-vs-modern-weapons",
    "title": "Ancient Armies vs Modern Weapons",
    "categories": [
      "popular",
      "action",
      "shooter"
    ],
    "size": "tile-2x2",
    "description": "",
    "coverUrl": "https://img.gamepix.com/games/ancient-armies-vs-modern-weapons/icon/ancient-armies-vs-modern-weapons.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/ancient-armies-vs-modern-weapons/cover/ancient-armies-vs-modern-weapons.png?w=512",
    "embedUrl": "https://play.gamepix.com/ancient-armies-vs-modern-weapons/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-stickman-warriors-1",
    "slug": "stickman-warriors-1",
    "title": "Stickman Warriors",
    "categories": [
      "popular",
      "action"
    ],
    "size": "tile-2x2",
    "description": "Unleash your inner stickman hero in Stickman Warriors, a thrilling fighting RPG. Ascend the ranks by mastering combat against powerful Saints. Maximize your strategy with daily rewards and diverse stickman attributes. Battle your way to the ultimate S rank and",
    "coverUrl": "https://img.gamepix.com/games/stickman-warriors-1/icon/stickman-warriors-1.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/stickman-warriors-1/cover/stickman-warriors-1.png?w=512",
    "embedUrl": "https://play.gamepix.com/stickman-warriors-1/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-turbo-dismounting",
    "slug": "turbo-dismounting",
    "title": "Turbo Crash Test",
    "categories": [
      "action",
      "racing"
    ],
    "size": "tile-1x1",
    "description": "Turbo Dismounting is a thrilling physics-based adventure where players create epic crashes. Propel your stickman through chaotic obstacles, earning rewards to unlock diverse vehicles and challenging levels. Revel in the havoc with unique replays, testing your ",
    "coverUrl": "https://img.gamepix.com/games/turbo-dismounting/icon/turbo-dismounting.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/turbo-dismounting/cover/turbo-dismounting.png?w=512",
    "embedUrl": "https://play.gamepix.com/turbo-dismounting/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-head-soccer-2022-1",
    "slug": "head-soccer-2022-1",
    "title": "Head Soccer 2022",
    "categories": [
      "sports",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Experience the dynamic excitement of Head Soccer 2022, where arcade-style football comes alive. Challenge friends or AI in fast-paced matches across three stunning arenas. Master simple controls, anticipate opponents, and refine your strategies to score epic g",
    "coverUrl": "https://img.gamepix.com/games/head-soccer-2022-1/icon/head-soccer-2022-1.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/head-soccer-2022-1/cover/head-soccer-2022-1.png?w=512",
    "embedUrl": "https://play.gamepix.com/head-soccer-2022-1/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-moto-maniac-2",
    "slug": "moto-maniac-2",
    "title": "Moto Maniac 2",
    "categories": [
      "racing",
      "action"
    ],
    "size": "tile-2x2",
    "description": "Race through a perilous, under-construction bridge at night in Moto Maniac 2. Test your skills by navigating tricky obstacles with just your bike and a trusty drone to light the way. Balance, speed, and adaptability are your best allies in making it safely to ",
    "coverUrl": "https://img.gamepix.com/games/moto-maniac-2/icon/moto-maniac-2.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/moto-maniac-2/cover/moto-maniac-2.png?w=512",
    "embedUrl": "https://play.gamepix.com/moto-maniac-2/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-combat-landing",
    "slug": "combat-landing",
    "title": "Combat Landing",
    "categories": [
      "action",
      "shooter"
    ],
    "size": "tile-2x2",
    "description": "",
    "coverUrl": "https://img.gamepix.com/games/combat-landing/icon/combat-landing.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/combat-landing/cover/combat-landing.png?w=512",
    "embedUrl": "https://play.gamepix.com/combat-landing/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-quarantine-zombies",
    "slug": "quarantine-zombies",
    "title": "Quarantine Zombies",
    "categories": [
      "action",
      "shooter"
    ],
    "size": "tile-2x2",
    "description": "",
    "coverUrl": "https://img.gamepix.com/games/quarantine-zombies/icon/quarantine-zombies.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/quarantine-zombies/cover/quarantine-zombies.png?w=512",
    "embedUrl": "https://play.gamepix.com/quarantine-zombies/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-trap-the-convoy",
    "slug": "trap-the-convoy",
    "title": "Trap the Convoy",
    "categories": [
      "action",
      "shooter"
    ],
    "size": "tile-2x2",
    "description": "",
    "coverUrl": "https://img.gamepix.com/games/trap-the-convoy/icon/trap-the-convoy.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/trap-the-convoy/cover/trap-the-convoy.png?w=512",
    "embedUrl": "https://play.gamepix.com/trap-the-convoy/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-penalty-challenge",
    "slug": "penalty-challenge",
    "title": "Penalty Challenge",
    "categories": [
      "sports",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Experience the adrenaline of penalty shootouts in Penalty Challenge! Shift between the roles of an expert shooter and a vigilant goalkeeper as you compete to outscore opponents. Master swift swipes and sharp clicks to dominate this thrilling, first-to-five foo",
    "coverUrl": "https://img.gamepix.com/games/penalty-challenge/icon/penalty-challenge.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/penalty-challenge/cover/penalty-challenge.png?w=512",
    "embedUrl": "https://play.gamepix.com/penalty-challenge/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-sumo-shove",
    "slug": "sumo-shove",
    "title": "Sumo Shove",
    "categories": [
      "action",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "",
    "coverUrl": "https://img.gamepix.com/games/sumo-shove/icon/sumo-shove.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/sumo-shove/cover/sumo-shove.png?w=512",
    "embedUrl": "https://play.gamepix.com/sumo-shove/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-billiards-on-ice",
    "slug": "billiards-on-ice",
    "title": "Billiards on Ice",
    "categories": [
      "sports",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "",
    "coverUrl": "https://img.gamepix.com/games/billiards-on-ice/icon/billiards-on-ice.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/billiards-on-ice/cover/billiards-on-ice.png?w=512",
    "embedUrl": "https://play.gamepix.com/billiards-on-ice/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-merge-royal",
    "slug": "merge-royal",
    "title": "Merge Royal",
    "categories": [
      "puzzle"
    ],
    "size": "tile-1x1",
    "description": "Dive into Merge Royal, where Solitaire strategy meets 2048 thrill. Effortlessly merge matching cards, aiming for higher numbers while unlocking dazzling visuals. Perfect for relaxing yet challenging gameplay that tests your logic and speed. Can you master the ",
    "coverUrl": "https://img.gamepix.com/games/merge-royal/icon/merge-royal.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/merge-royal/cover/merge-royal.png?w=512",
    "embedUrl": "https://play.gamepix.com/merge-royal/embed?sid=1",
    "orientation": "portrait",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-drunken-boxing-2",
    "slug": "drunken-boxing-2",
    "title": "Drunken Boxing 2",
    "categories": [
      "action",
      "sports"
    ],
    "size": "tile-1x1",
    "description": "Step into chaos with Drunken Boxing 2, where intoxicated stickmen clash in strategic bouts of reflex and endurance. With glistening 3D visuals, vibrant animations, and adrenaline-pumping action, battle solo or with friends for a uniquely boozy arcade experienc",
    "coverUrl": "https://img.gamepix.com/games/drunken-boxing-2/icon/drunken-boxing-2.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/drunken-boxing-2/cover/drunken-boxing-2.png?w=512",
    "embedUrl": "https://play.gamepix.com/drunken-boxing-2/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-snake-2048-io",
    "slug": "snake-2048-io",
    "title": "Snake 2048.io",
    "categories": [
      "io",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Chomp your way to greatness in Snake 2048.io, where strategy meets math in a thrilling cube feast. Merge numbered cubes, grow your snake, and outsmart rivals in a vibrant 3D arena. Patience and cunning will lead you to the top as you aim for the legendary 2048",
    "coverUrl": "https://img.gamepix.com/games/snake-2048-io/icon/snake-2048-io.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/snake-2048-io/cover/snake-2048-io.png?w=512",
    "embedUrl": "https://play.gamepix.com/snake-2048-io/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-warfare-1942-online-shooter",
    "slug": "warfare-1942-online-shooter",
    "title": "Warfare 1942 - Online Shooter",
    "categories": [
      "action",
      "shooter"
    ],
    "size": "tile-2x2",
    "description": "Dive into the chaos of WWII with Warfare 1942 - Online Shooter. Engage in intense, fast-paced battles, balancing strategy and reflexes. Customize your soldier, conquer key locations, and achieve victory across multiple modes. Survive against odds with tactical",
    "coverUrl": "https://img.gamepix.com/games/warfare-1942-online-shooter/icon/warfare-1942-online-shooter.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/warfare-1942-online-shooter/cover/warfare-1942-online-shooter.png?w=512",
    "embedUrl": "https://play.gamepix.com/warfare-1942-online-shooter/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-ninja-parkour-multiplayer",
    "slug": "ninja-parkour-multiplayer",
    "title": "Ninja Parkour Multiplayer",
    "categories": [
      "action",
      "arcade"
    ],
    "size": "tile-2x2",
    "description": "Conquer ever-changing obstacle courses as a nimble ninja in this fast-paced, multiplayer parkour challenge. With adaptive agility and precise jumps, outrun your opponents in an exhilarating race of speed and skill. Test your reflexes against the dynamic landsc",
    "coverUrl": "https://img.gamepix.com/games/ninja-parkour-multiplayer/icon/ninja-parkour-multiplayer.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/ninja-parkour-multiplayer/cover/ninja-parkour-multiplayer.png?w=512",
    "embedUrl": "https://play.gamepix.com/ninja-parkour-multiplayer/embed?sid=1",
    "orientation": "all",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-dta-6",
    "slug": "dta-6",
    "title": "DTA 6",
    "categories": [
      "action",
      "racing"
    ],
    "size": "tile-2x2",
    "description": "Dive into the chaotic sandbox of DTA 6, a browser-based adventure where your only limits are your imagination and limb control. Explore a surreal world filled with meme-talking ragdolls, gather an arsenal of weapons, and let loose in a city that's yours for th",
    "coverUrl": "https://img.gamepix.com/games/dta-6/icon/dta-6.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/dta-6/cover/dta-6.png?w=512",
    "embedUrl": "https://play.gamepix.com/dta-6/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-fractal-combat-x",
    "slug": "fractal-combat-x",
    "title": "Fractal Combat X",
    "categories": [
      "action",
      "shooter"
    ],
    "size": "tile-2x2",
    "description": "Pilot advanced jets in Fractal Combat X, where speed and strategy define your aerial combat missions on foreign planets. Upgrade your aircraft, master evasive maneuvers, and engage in thrilling battles to unlock new jets and skills in immersive 3D. Can you dom",
    "coverUrl": "https://img.gamepix.com/games/fractal-combat-x/icon/fractal-combat-x.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/fractal-combat-x/cover/fractal-combat-x.png?w=512",
    "embedUrl": "https://play.gamepix.com/fractal-combat-x/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-russian-car-drift-3d",
    "slug": "russian-car-drift-3d",
    "title": "Russian Car Drift 3D",
    "categories": [
      "racing"
    ],
    "size": "tile-1x1",
    "description": "Master drifting in Russian Car Drift 3D, an exhilarating isometric driving challenge. Navigate slick tracks with seamless tap controls, collect valuable items, and unlock diverse cars. Conquer obstacles with skill and finesse in this accessible, casual experie",
    "coverUrl": "https://img.gamepix.com/games/russian-car-drift-3d/icon/russian-car-drift-3d.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/russian-car-drift-3d/cover/russian-car-drift-3d.png?w=512",
    "embedUrl": "https://play.gamepix.com/russian-car-drift-3d/embed?sid=1",
    "orientation": "portrait",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-parkour-obby-jump-to-victory",
    "slug": "parkour-obby-jump-to-victory",
    "title": "Parkour Obby Jump to Victory",
    "categories": [
      "arcade",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Leap through thrilling obstacles, navigating paths with precision. Avoid traps and make quick decisions in a race against time. Master each daring course to achieve legendary status. Can you conquer the ultimate parkour challenge?",
    "coverUrl": "https://img.gamepix.com/games/parkour-obby-jump-to-victory/icon/parkour-obby-jump-to-victory.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/parkour-obby-jump-to-victory/cover/parkour-obby-jump-to-victory.png?w=512",
    "embedUrl": "https://play.gamepix.com/parkour-obby-jump-to-victory/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-world-of-wartanks",
    "slug": "world-of-wartanks",
    "title": "World of WarTanks",
    "categories": [
      "action",
      "shooter"
    ],
    "size": "tile-2x2",
    "description": "Command powerful war machines and dominate the battlefield in World of WarTanks. Engage in high-octane battles, completing diverse missions to earn stars and upgrade your tanks. Master strategic movement and aim for enemy weak spots to ensure victory in exhila",
    "coverUrl": "https://img.gamepix.com/games/world-of-wartanks/icon/world-of-wartanks.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/world-of-wartanks/cover/world-of-wartanks.png?w=512",
    "embedUrl": "https://play.gamepix.com/world-of-wartanks/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-car-crash-test",
    "slug": "car-crash-test",
    "title": "Car Crash Test",
    "categories": [
      "racing",
      "arcade"
    ],
    "size": "tile-2x2",
    "description": "Unleash chaos in Car Crash Test, where the thrill of spectacular automotive destruction meets real-time physics and stunning 3D graphics. Earn coins through strategic demolition, unlock new cars, and explore challenging tracks. Master time dilation and unleash",
    "coverUrl": "https://img.gamepix.com/games/car-crash-test/icon/car-crash-test.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/car-crash-test/cover/car-crash-test.png?w=512",
    "embedUrl": "https://play.gamepix.com/car-crash-test/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-defend-the-castle",
    "slug": "defend-the-castle",
    "title": "Defend the Castle",
    "categories": [
      "action",
      "puzzle"
    ],
    "size": "tile-2x2",
    "description": "Fortify your kingdom in Defend the Castle! Strategically build and upgrade defenses with gold and wood to resist relentless enemy waves. Deploy cunning tactics with cannons and archers. Can you protect the King and let your stronghold stand the test of time?",
    "coverUrl": "https://img.gamepix.com/games/defend-the-castle/icon/defend-the-castle.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/defend-the-castle/cover/defend-the-castle.png?w=512",
    "embedUrl": "https://play.gamepix.com/defend-the-castle/embed?sid=1",
    "orientation": "portrait",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-stickman-street-fighting",
    "slug": "stickman-street-fighting",
    "title": "Stickman Street Fighting 3D",
    "categories": [
      "action"
    ],
    "size": "tile-2x2",
    "description": "Get ready to dominate the streets as a fearless stickman in Stickman Street Fighting 3D! This intense brawler challenges you to crush foes with strategic blows and quick reflexes. Break objects for unexpected power-ups, wield weapons for added punch, and prove",
    "coverUrl": "https://img.gamepix.com/games/stickman-street-fighting/icon/stickman-street-fighting.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/stickman-street-fighting/cover/stickman-street-fighting.png?w=512",
    "embedUrl": "https://play.gamepix.com/stickman-street-fighting/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-courageous-sniper",
    "slug": "courageous-sniper",
    "title": "Courageous Sniper",
    "categories": [
      "shooter",
      "action"
    ],
    "size": "tile-1x1",
    "description": "Embrace the thrill of precision in Courageous Sniper, where every shot tests your strategic skills. Engage in intense missions, eliminating threats with a sniper rifle while ensuring civilian safety. Navigate captivating scenarios, honing your aim, and staying",
    "coverUrl": "https://img.gamepix.com/games/courageous-sniper/icon/courageous-sniper.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/courageous-sniper/cover/courageous-sniper.png?w=512",
    "embedUrl": "https://play.gamepix.com/courageous-sniper/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-truck-simulator-stunt-extreme",
    "slug": "truck-simulator-stunt-extreme",
    "title": "Truck Simulator Stunt Extreme",
    "categories": [
      "racing"
    ],
    "size": "tile-1x1",
    "description": "Experience the thrill of mastering gravity-defying stunts with powerful custom trucks on daring, impossible courses. Leap over obstacles, perform daring spirals, and conquer sky-high loops. Each track tests your courage and precision, promising an adrenaline-f",
    "coverUrl": "https://img.gamepix.com/games/truck-simulator-stunt-extreme/icon/truck-simulator-stunt-extreme.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/truck-simulator-stunt-extreme/cover/truck-simulator-stunt-extreme.png?w=512",
    "embedUrl": "https://play.gamepix.com/truck-simulator-stunt-extreme/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-bubble-shooter-pop",
    "slug": "bubble-shooter-pop",
    "title": "Bubble Shooter POP",
    "categories": [
      "puzzle",
      "arcade"
    ],
    "size": "tile-1x1",
    "description": "Pop vibrant bubbles by strategically aiming and shooting in Bubble Shooter POP, a dynamic 2D puzzle game. Harness your skill to clear the colorful cascade before it overwhelms the screen. Score big with multipliers and carefully placed bombs, creating satisfyi",
    "coverUrl": "https://img.gamepix.com/games/bubble-shooter-pop/icon/bubble-shooter-pop.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/bubble-shooter-pop/cover/bubble-shooter-pop.png?w=512",
    "embedUrl": "https://play.gamepix.com/bubble-shooter-pop/embed?sid=1",
    "orientation": "portrait",
    "provider": "GamePix",
    "kind": "studio"
  },
  {
    "id": "gp-yenemy-io",
    "slug": "yenemy-io",
    "title": "Yenemy",
    "categories": [
      "io",
      "action"
    ],
    "size": "tile-1x1",
    "description": "",
    "coverUrl": "https://img.gamepix.com/games/yenemy-io/icon/yenemy-io.png?w=320",
    "bannerUrl": "https://img.gamepix.com/games/yenemy-io/cover/yenemy-io.png?w=512",
    "embedUrl": "https://play.gamepix.com/yenemy-io/embed?sid=1",
    "orientation": "landscape",
    "provider": "GamePix",
    "kind": "studio"
  }
];

interface GamePixFeedItem {
  id: string;
  title: string;
  namespace: string;
  description?: string;
  category?: string;
  orientation?: string;
  quality_score?: number;
  image?: string;
  banner_image?: string;
  url?: string;
}

const CATEGORY_MAP: Record<string, StudioCategory> = {
  racing: 'racing', car: 'racing', driving: 'racing', drifting: 'racing', bike: 'racing', truck: 'racing', offroad: 'racing', 'dirt-bike': 'racing', parking: 'racing',
  shooter: 'shooter', sniper: 'shooter', tanks: 'shooter', war: 'shooter', zombie: 'shooter', gun: 'shooter', 'first-person-shooter': 'shooter', 'battle-royale': 'shooter',
  soccer: 'sports', basketball: 'sports', sports: 'sports', football: 'sports', pool: 'sports', golf: 'sports', boxing: 'sports', baseball: 'sports', hockey: 'sports',
  io: 'io', multiplayer: 'io', 'two-player': 'io',
  puzzle: 'puzzle', 'match-3': 'puzzle', '2048': 'puzzle', 'bubble-shooter': 'puzzle', memory: 'puzzle', brain: 'puzzle', board: 'puzzle', chess: 'puzzle', card: 'puzzle', solitaire: 'puzzle', word: 'puzzle', trivia: 'puzzle', mahjong: 'puzzle',
  action: 'action', fighting: 'action', stickman: 'action', battle: 'action', ninja: 'action', survival: 'action', adventure: 'action', strategy: 'action',
};

const GAMEPIX_CAT_QUERY: Partial<Record<StudioCategory, string>> = {
  racing: 'racing',
  shooter: 'shooter',
  sports: 'sports',
  io: 'io',
  puzzle: 'puzzle',
  action: 'action',
  arcade: 'arcade',
};

export function mapRawCategory(raw?: string): StudioCategory {
  if (!raw) return 'arcade';
  const key = raw.toLowerCase().trim();
  return CATEGORY_MAP[key] || 'arcade';
}

/**
 * Fetches additional verified real HTML5 / 3D WebGL studio games live from GamePix's public JSON API.
 */
export async function fetchMoreStudioGames(
  page: number,
  category?: StudioCategory | 'all' | 'popular'
): Promise<{ games: StudioGame[]; hasMore: boolean }> {
  const gpCat = category && category !== 'all' && category !== 'popular' ? GAMEPIX_CAT_QUERY[category] : undefined;
  const params = new URLSearchParams({
    sid: GAMEPIX_SID,
    pagination: '48',
    page: String(page),
    order: 'quality',
  });
  if (gpCat) params.set('category', gpCat);

  const res = await fetch(`https://feeds.gamepix.com/v2/json?${params.toString()}`);
  if (!res.ok) throw new Error(`Feed HTTP ${res.status}`);
  const data = (await res.json()) as { items?: GamePixFeedItem[]; next_url?: string };
  const items = Array.isArray(data.items) ? data.items : [];

  const games: StudioGame[] = items
    .filter((it) => it && it.namespace && it.title && it.image)
    .map((it) => {
      const cat = mapRawCategory(it.category);
      const baseImg = (it.image || '').split('?')[0];
      const baseBanner = (it.banner_image || '').split('?')[0];
      return {
        id: `gp-${it.namespace}`,
        slug: it.namespace,
        title: it.title.trim(),
        categories: (it.quality_score || 0) >= 0.9 ? ['popular', cat] : [cat],
        size: 'tile-1x1',
        description: (it.description || '').trim().slice(0, 260),
        coverUrl: `${baseImg}?w=320`,
        bannerUrl: baseBanner ? `${baseBanner}?w=512` : undefined,
        embedUrl: `https://play.gamepix.com/${it.namespace}/embed?sid=${GAMEPIX_SID}`,
        orientation: it.orientation || 'all',
        provider: 'GamePix',
        kind: 'studio',
      };
    });

  return { games, hasMore: Boolean(data.next_url) && items.length > 0 };
}
