export type GameStatus = 'visible' | 'unrevealed';

export interface Screenshot {
	src: string;
}

export interface EmulatorSupport {
	pc: GameLink[];
	ios: GameLink[];
	android: GameLink[];
}

export interface Patch {
	file: string;
	description: string;
	outputName: string;
	inputCrc32?: string;
}

export interface GameLink {
	label: string;
	url: string;
	download?: boolean;
}

export interface Feature {
	heading?: string;
	body?: string[];
	groups?: { intro: string; list: string[] }[];
	list?: string[];
	ordered?: boolean;
}

export interface Game {
	id: string;
	title: string;
	status: GameStatus;
	tagline?: string;
	description?: string[];
	features?: Feature[];
	faq?: Feature[];
	credits?: Feature[];
	links?: GameLink[];
	tags?: string[];
	baseRom?: string;
	version?: string;
	logo?: string;
	mascot?: string;
	cover?: string;
	comingSoon?: boolean;
	releaseAt?: string;
	accent?: string;
	effect?: 'bubbles' | 'shooting-star';
	trailer?: string;
	screenshots?: Screenshot[];
	emulators?: EmulatorSupport;
	patch?: Patch;
}

const GBA_EMULATORS: EmulatorSupport = {
	pc: [
		{ label: 'mGBA', url: 'https://mgba.io/' },
		{ label: 'RetroArch', url: 'https://www.retroarch.com/platforms.html' },
		{ label: 'NanoBoyAdvance', url: 'https://codeberg.org/nba-emu/NanoBoyAdvance/releases' },
		{ label: 'VBA', url: 'https://visualboyadvance.org/' },
	],
	ios: [
		{ label: 'Manic EMU', url: 'https://apps.apple.com/us/app/manic-emu-game-emulator/id6743335790' },
		{ label: 'SkyEmu', url: 'https://web.skyemu.app/' },
		{ label: 'RetroArch', url: 'https://apps.apple.com/us/app/retroarch/id6499539433' },
		{ label: 'Delta', url: 'https://apps.apple.com/us/app/delta-game-emulator/id1048524688' },
	],
	android: [
		{ label: 'Pizza Boy', url: 'https://play.google.com/store/apps/details?id=it.dbtecno.pizzaboygba&hl=en_US' },
		{ label: 'RetroArch', url: 'https://play.google.com/store/apps/details?id=com.retroarch&hl=en_US' },
		{ label: 'My Boy!', url: 'https://play.google.com/store/apps/details?id=com.fastemulator.gba&hl=en_US' },
		{ label: 'John GBA', url: 'https://play.google.com/store/apps/details?id=com.johnemulators.johngbalite&hl=en_US' },
	],
};

export const GAMES: Game[] = [
	{
		id: 'royal-sapphire',
		title: 'Royal Sapphire',
		status: 'visible',
		tags: ['map changes', 'story changes', 'nuzlocke & casual friendly', 'high difficulty', 'enhancement'],
		description: [
			'In a nutshell, I changed the Storyline of Sapphire, while keeping the same nostalgic feel of it by keeping the same Gen 3 Mechanics and General Dex, as well as the Story beats remaining in a similar path, but expanded upon to make you feel as if it was your first time going through Hoenn once again. All maps, encounters, trainers, learnsets, and the general story are changed.',
			'The specifics of what parts have been changed are all in the Features tab below!',
		],
		credits: [
			{
				heading: 'Lead Developer / Map Changes / Fight Design',
				list: ['Gongas'],
			},
			{
				heading: 'Rebuild / Playtesting / Balancing / Feedback Team',
				list: ['Drayano', 'Vylegon', 'Buggford', 'Dreamie', 'Bagon', 'Llamarizzi', 'Vik', 'Ordeaux26', 'Damnittom', 'E Man', 'Luducolo'],
			},
			{
				heading: 'Spritework & Assets',
				list: ['StarGazaar', 'weterpete', 'bonzosbunker', 'thedarkdragon11'],
			},
			{
				heading: 'Tools / Resources',
				list: ['haven', 'defa', 'YeahPotato', 'HZLA', 'IndigoNull'],
			},
		],
		faq: [
			{
				heading: 'Why No Physical Special Split',
				body: ['Great question! It boils down to 3 Factors in my explanation and reason:'],
				ordered: true,
				list: [
					"This is a Binary hack! It uses the tools gamefreak gave us, so adding the split would mean rebalancing the whole game around newer moves and mechanics that binary just can't handle.",
					'I wanted to keep the Generation 3 Ruby Sapphire feel intact. Same mechanics, basically the same game as base. I want to self myself from other rom hacks and most nowadays don\'t use these mechanics so I wanted to stay true to the source material!',
					'Adding the split would mean I\'d need to add SEVERAL moves to compensate for the lack of Physical or special moves for most types, and since this is binary, I cannot simply "Add" moves. Instead, I updated ALL learnsets to make More physical leaning mons learn Physical moves, and Special mons learn more special moves! + The game is all balanced around the old mechanics! So no worries there.',
				],
			},
			{
				heading: 'Is There a Hard Level Cap?',
				body: [
					'There is NOT a hard level cap. The reason behind this one is pretty simple:',
					"It's a binary hack, so I am limited and can't add it.",
					'Either way, there is no need for hard caps!',
					'The game is not hard enough for me to feel like people should be capped at a certain level, and since I want the game to be aimed at both casual play and challenge runners, I felt that option would be way better for the player to make.',
					"Finally, I will add that the game scales up, so the trainers won't be near the next gym leader's Level once you start a split. and you can play the game with that in mind without feeling the need to grind so much or candy your pokemon right away after beating a gym leader. Though its recommended you check the Documentation to know the trainer's levels! (Or don't, and have fun! <3)",
				],
			},
			{
				heading: 'Why No Infinite Candy/Repel?',
				body: [
					'Same reason yet again, Binary. I cannot add these key items. HOWEVER, I have played around this limitation by adding rare candies and repels to every single PokéMart for 1 PokéDollar! So this should never be something you have trouble withs you see in decomp hacks',
					"PS: You can also get infinite candies in the Player's home by talking to the GameCube",
				],
			},
			{
				heading: 'Where Can I Report A Bug?',
				body: [
					"Join [Gongas' discord](discord) and post your bug in the #✧rs-bug-reports✧ .",
					"MAKE SURE TO READ THE CHANNEL RULES in the Bug channel's pinned messages.",
				],
			},
			{
				heading: 'Are There Fairy Types?',
				body: [
					'Nope, full generation 3 mechanics and tools, and this includes No fairy type.',
					'I could in fact add this one, it\'s not a binary limitation, but it would also come with the same issues as the Physical special split; There\'s no fairy moves, and I can\'t just "add" moves.',
				],
			},
			{
				heading: 'Why Not Add Gen 4+ Pokémon?',
				body: [
					'It\'s binary! So I can\'t just "add" mons, i\'d need to replace some to add some.',
					"But since I started the project I already knew I didn't want post generation 3 pokemon in the game besides the regionals and one exception, but some exceptions people regularly ask are the Gen 4+ EVOS such as magnezone, farigiraf, gallade. The issue with these is the powercreep. They are not balanced for the generation 3 hoenn pokédex and the game's balance would not be great with them.",
				],
			},
			{
				heading: 'Are There Type Changes?',
				body: ['Nope, Not a single one. All types are the same as vanilla pokemon.'],
			},
			{
				heading: 'Are There Stat Changes?',
				body: [
					'Only the Royal Sapphire Starters (Slowbro Sneasler Qwilfish) And their evolution line had their stats changed to be more in line with each other and have an average instead of Overqwil having a way higher BST than Slowbro-Galar, for more information on these (7 Mons) that had their stats changed, just check the Pokemon Changes in the Documentation link at the top of the page.',
				],
			},
			{
				heading: 'Why Add Rare Candies?',
				body: [
					"Grinding should be optional! This is a rom hack, and I want everyone to have fun. Not only that but having them free for player use will also greatly help with challenge runs and less boredom. There's no EVs in the game, so you're not missing out on any kind of EV gaining by Not grinding! If you do grind though, there's infinite lucky eggs you can buy in rustboro and more exp shares in the map.",
				],
			},
			{
				heading: 'Where Can I Find Resources For X / Y?',
				body: [
					'The Documentation, Calc and Lua Script links at the top of the page have all the resources from the game. If you need anything else or are confused, join the [discord](discord) and ask in #✧rs-casual✧ or #✧rs-nuzlockes✧, people there will help you out.',
				],
			},
			{
				heading: 'Do I Gain EVs? What about the Trainers? (Effort Values)',
				body: [
					'There are NO EVs. The Enemy Trainers DO NOT use them, and I incentivize the players to use rare candies, so I felt like removing EVs was always correct. The game was also balanced around this decision!',
				],
			},
			{
				heading: 'Where Can I Find X or Y Pokémon?',
				body: [
					"Use the Encounters sheet in the Documentation link at the top of the page! If you can't find something and take too long and are unsure if there's a pokemon missing or a wrong typo in the document, please report it in the [Discord](discord) and send it in #✧rs-bug-reports✧!",
				],
			},
			{
				heading: 'Will You Keep Updating The Game?',
				body: [
					'I will update the game for bugs and for balance changes if those are needed. I do not plan on making a 2.0 one day, if anything this game will see a 1.1 and a 1.2 eventually if needed, but no major updates outside bugs and glitches that completely break the game.',
					'I do have plans to eventually revisit the game to make a "Challenge mode" and "Easy mode", but that is not something I want to think about for a while unless theres extremely high demand!',
				],
			},
			{
				heading: 'How Can I Support You?',
				body: [
					"Subscribe to my [Youtube](youtube), Follow my [Twitch](twitch), and join my [discord](discord)! You can keep up to date on all my projects and stay up to date on all things royal sapphire as well as my nuzlocke or runs through the game or any other games, as I love to create In the scene. If you don't want to, that's okay too, but I hope you enjoy the game! :)",
				],
			},
		],
		features: [
			{
				heading: 'Generation 3 Mechanics. (No Physical/Special Split, 1/16 2x Crits)',
				body: [
					"Royal Sapphire uses Full generation 3 mechanics, exact same as Ruby/Sapphire, so the AI is all Expert AI (same as a Gym Leader) For every trainer, Switch AI is the exact same, There's no Physical Special Split, No Fairy type, Critical Hits are 1/16 and 2x Damage. If you want to know why that is, check the FAQ tab.",
				],
			},
			{
				heading: 'New Starter Selection, Regional Forms, Added/Unavailable Mons',
				body: [
					'The starters are now Hisui Sneasel, Hisui Qwilfish, and Galar Slowpoke! Its a Poison trio with Fighting/Dark/Psychic.',
				],
				groups: [
					{
						intro: 'This upcoming list of pokemon have been changed to be their Regional Forms:',
						list: ['Voltorb, Electrode, Growlithe, Arcanine, Exeggutor, Sandshrew, Sandslash, Raichu, Slowpoke, Slowbro, Slowking, Sneasel, Qwilfish'],
					},
					{
						intro: 'This Upcoming list of pokemon have been added to the game:',
						list: ['Sneasler, Overqwil, Meltan, Melmetal'],
					},
					{
						intro: 'This Upcoming List of pokemon have been removed from the game:',
						list: ["Ditto, Farfetch'd, Smeargle, Chimecho"],
					},
				],
			},
			{
				heading: 'Every Map has been Changed!',
				body: [
					'The title is pretty clear, every single map in the game has been changed. The main goal was to create a feel of you going through the Hoenn Region for the first time as you once did years ago.',
					'The Story Beats remain basically the same, Gym leader order is the exact same, and you go through each location at the same time as you would in the Original Ruby/Sapphire, with a few new or changed areas that you go to for additional storyline purposes or Important item scavenger hunts such as key items and HMs.',
				],
			},
			{
				heading: 'Custom Tilesets',
				body: [
					'Several tiles have been custom-edited by me to really make the region feel more fresh, so while it ALWAYS uses the original nostalgic Ruby Sapphire tiles as base, they also got updated to look more new and for aesthetic reasons!',
				],
			},
			{
				heading: 'New Trainer Sprites',
				body: [
					'Overworld Sprites were updated for several trainers, including all gym leaders, the main characters, the evil teams, and most overworld trainers!',
				],
			},
			{
				heading: 'New Custom UI',
				body: [
					'Pokemon Ruby and Sapphire have a RED UI during fights. I decided to embody the full blue spirit of the game and updated the UI to use several variations of the color blue. Hopefully you like it!',
				],
			},
			{
				heading: 'Expanded Team Aqua Storyline',
				body: [
					'Pokemon Royal Sapphire focuses a lot more on the storyline of Team Aqua. They succeed during their plans and have a much bigger and important role in the story, especially Matt, Shelly and Archie, with their goals not just being to awaken the Hoenn legendary Kyogre, but the overlord of the sea Lugia as well, to expand the ocean with eternal rain and deep waves. Basically, you will fight them a lot more during the story.',
				],
			},
			{
				heading: 'Changed NPC Dialogues',
				body: [
					"Go through each town's NPCs because several of them have had their dialogues entirely rewritten! Even if you don't know what they say in the original ruby and sapphire, it would still mean a lot to me if you paid attention to what they say during your playthrough!",
				],
			},
			{
				heading: 'Revamped Trainer Battles',
				body: [
					"Every Single Trainer Battle in the game has had their team, moves and items all carefully hand-crafted by myself, with the intent to make the game way more challenging. Think of Renegade platinum as the reference for how hard fights are. So while normal trainers aren't the most important of each section of the game, they do have updated teams to make you think just a tiny bit more while playing!",
				],
			},
			{
				heading: 'Harder Boss Fights',
				body: [
					'Just like mentioned before, every single trainer battle in the game was changed. This includes all Boss fights, including several brand new ones! As an example: Roxanne in Vanilla has a Level 14 Geodude and a Level 15 Nosepass. In Royal Sapphire she has a Lv14 Nidoran, Lv14 Kabuto, Lv14 Geodude, Lv15 Nosepass, Lv13 Onix, Level 13 Growlithe-Hisui.',
					'There are NO Potions. The ai will never use any super, hyper or full restores. There are however, held items on several pokemon and better movesets.',
				],
			},
			{
				heading: "No Stat/Type Changes BUT There's Changed Abilities",
				body: [
					'The game does not change any Pokémon types, and the only Stat changes made in this game were the balance changes done to the 7 Starter Pokemon (Sneasel Line, Qwilfish Line, Slowpoke Line) To make them more on-par with regular starters; Think of what fire red omega did to Elekid/Smoochum/Magby.',
					'The big changes come in the form of Ability changes! So many Pokemon have had their abilities changed to make them better such as Sharpedo with speed boost, Slowbro with shell armor, Furret with thick fat, Etc!',
				],
			},
			{
				heading: 'Evolution Modifications',
				body: [
					"Several Pokemon have had their evolution levels changed, such as Slugma going from a Level 38 Evolution, to a level 20 Evolution! Friendship evolutions evolve at 10, and Trade evolutions depend on the pokemon's strength, but they're in the 40-42 range!",
				],
			},
			{
				heading: 'Move Modifications',
				body: [
					"90% Of moves have had their Accuracy changed to be 100%. Several moves have had their PP changed to either be lowered or increases due to balance changes (Such as setup being lowered so the AI can't spam it and neither can the player) A lot of moves have also been removed in place of others in the game, such as All OHKO Moves being removed in place of; Ex:. Horn Drill is now Drill Run; Sheer Cold is now Draco Meteor; Guillotine is now Bullet punch. There's many more balance changes such as Spit up being an instant heal like Recover, and Teleport acting like Baton pass but with -6 priority, as well as Waterfall and Surf having their base powers swapped due to when you get them and finally strength and cut getting their types changed. Use the Move Changes document to know more!",
				],
			},
			{
				heading: 'Item & Mart Modifications',
				body: [
					'All PokéMarts have had their contents changed to Include Rare Candies, Max Repels, Great Heals, and several other items at a MUCH lower price; For example rare candies are now 1 Poké Dollar.',
					'The game corner TMs are insanely cheap now and they each give away 5 TMs per Purchase.',
					"There's no Wild held item's and thief/covet aren't available. All items you get are in the overworld, or Mart NPCs.",
				],
			},
			{
				heading: 'Trade & Egg Modifications',
				body: ['All 3 in-game Trades and Lavaridge Egg have been changed!'],
				list: [
					'Rustboro City: Sentret -> Sandshrew Alola',
					'Fortree City: Pikachu -> Wynaut',
					'Pacifidlog Isle: Electrode Hisui -> Larvitar',
					'Lavaridge Gift Egg: Eevee!',
				],
			},
			{
				heading: 'Documentation',
				body: [
					"The game is fully documented in the Documentation, Calc and Lua Script links at the top of the page, with a calculator and lua script being included for easier playthroughs and actions such as Exporting to the Calculator, Pre-Status'ing a Pokemon, or Simply checking it's IVs. The documents include Trainers, Item locations, Learnsets, Encounters, Move Changes, Trick House, Post Game, Links to important Resources and Credits.",
				],
			},
			{
				heading: 'Full Completable Postgame',
				body: [
					"The Postgame in Vanilla Sapphire is pretty bland, with Emerald being the one to implement a bigger postgame; well, I decided to give my own twist to change Royal Sapphire's postgame so you can expect the following:",
				],
				list: [
					'Gym Leader Rematches in The SS. Tidal',
					'Elite Four Rematches in their respective areas around the map',
					'Several Catchable Legendaries',
					'Several Catchable Mythicals',
					'Battle Tower Secret Maxie Fight',
					'Secret Boss Fight with Gongas',
					'Final Postgame Trick House Level with a Final secret boss (Bring your masterballs)',
					'Fully Completable PokéDex',
				],
			},
			{
				heading: 'Increased Shiny Odds',
				body: [
					'Pretty clear what it is! Shiny odds were altered from 1/8192 to 1/2048!',
					'Some shinies have issues, so check Known Bugs/Known Issues to fix.',
				],
			},
			{
				heading: 'Quality Of Life Improvements',
				list: [
					"Rare Candies Added to the player's gamecube as well as every PokéMart for no grinding.",
					'Full Restores, Max Repels, Max Elixirs in Most or Every PokéMart.',
					'Berries are Found as soon as they become available to the player in PokéMarts.',
					'PokeCenters now have Sponsor Corners! On the top left, Tutors, Marts and Deleters will appear!',
					'Every Mart Item in the Game has had their price altered to be easily bought.',
					'You get several TMs of each, most of the time.',
					'Game Corner has new TMs, and they’re all 10 Coins each and give away 5 per purchase.',
					'All Pokemon have custom Learnsets to make Physical/Special split a NON-Issue.',
					'Pokemon have had their abilities changed as a way to buff them.',
					'Evolution methods or levels changed to buff certain pokemon.',
				],
			},
		],
		logo: '/img/royal-sapphire/logo-2.png',
		cover: '/img/royal-sapphire/cover.png',
		accent: '#181883',
		effect: 'bubbles',
		trailer: 'MXkiPGt3iRc',
		links: [
			{
				label: 'Documentation',
				url: 'https://docs.google.com/spreadsheets/d/1kKrmjVlqrbwfh41vCeJryowJ_oXxPfDevBLw7qhmS6U/edit?gid=220601042#gid=220601042',
			},
			{
				label: 'Calc',
				url: '/calc/index.html?game=royal-sapphire',
			},
			{ label: 'Lua Script', url: 'https://drive.google.com/drive/folders/1hZ0DyIBjwqOarwoLA6NqSvZcf3zpFXHc?usp=sharing' },
		],
		screenshots: [
			{ src: '/img/royal-sapphire/screenshot-01.png' },
			{ src: '/img/royal-sapphire/screenshot-02.png' },
			{ src: '/img/royal-sapphire/screenshot-03.png' },
			{ src: '/img/royal-sapphire/screenshot-04.png' },
			{ src: '/img/royal-sapphire/screenshot-05.png' },
			{ src: '/img/royal-sapphire/screenshot-06.png' },
			{ src: '/img/royal-sapphire/screenshot-07.png' },
			{ src: '/img/royal-sapphire/screenshot-08.png' },
			{ src: '/img/royal-sapphire/screenshot-09.png' },
		],
		emulators: GBA_EMULATORS,
		baseRom: "Pokémon Sapphire Version (U) (V 1.1)",
		patch: {
			file: "/patches/royal-sapphire-1.7.ups",
			description: "Released November 13 2025",
			outputName: "Royal Sapphire (Version 1.7)",
			inputCrc32: "bafedae5"
		},
	},
	{
		id: 'evergreen',
		title: 'Evergreen',
		status: 'visible',
		tags: [],
		logo: '/img/evergreen/logo.png',
		cover: '/img/evergreen/cover.png',
		comingSoon: true,
		releaseAt: '2027-01-09T05:00:00-08:00',
		baseRom: 'Pokémon FireRed Version (U) (Squirrels)',
		accent: '#1f6b3a',
		description: [
			'Pokemon EVERGREEN is my perfected version of Kanto. It is a Hyper Enhancement Difficulty Hack where every singular map has been remade from scratch, with an entire new story and player-progression path.',
			'This game stays true to the Generation 3 Mechanics, alongside having the 386 Pokedex with Regional-forms replacing some of the originals.',
			'The specifics of what parts have been changed are all in the Features tab below!',
		],
		features: [
			{
				heading: 'Generation 3 Mechanics. (No Physical/Special Split, 1/16 2x Crits)',
				body: [
					"Evergreen uses generation 3 mechanics, with the Trainer AI getting tweaked to be updated like Emerald's instead of Fire Red's.",
					"There's no Physical/Special Split, No Fairy type, Critical Hits are 1/16 and 2x Damage.",
					'If you want to know why that is, check the FAQ tab.',
				],
			},
			{
				heading: 'Extremely High, Competitive, Challenging Difficulty!',
				body: [
					"Evergreen has over 350 Custom hand-made fights to challenge the player. Over 270 Fights are MANDATORY, and the game's difficulty ramps up.",
					'Every Gym Leader will have a full party, and the game adds several mini-bosses alongside tough route fights to engage your brain constantly. Be patient and use the Documentation! Additionally, no trainers have Potions.',
					"The game's difficulty may be comparable to Black Black 2 Challenge Mode and the likes of Emerald Kaizo's difficulty in the lategame, however, the player gets a lot more tools.",
				],
			},
			{
				heading: 'Documentation',
				body: [
					"It is recommended you play with the Documentation open to plan for fights- And if that's not your style, that's fine too. It includes every singular fight in the game and many more details about the game.",
					'There also exists an Encounter Document, Move Changes Document, and a Learnset Document.',
				],
			},
			{
				heading: 'Calculator with PokeDex and Interactible Map!',
				body: [
					'The Evergreen Calculator includes a PokeDex with Encounter locations, Move Changes, Ability Changes, Learnset Changes, New-Gen Stat Updates, New Evolution Levels and methods.',
					"Additionally, there is an Interactible Map of EVERGREEN's Kanto Region!",
					'You can click in any place to see its encounters, gifts, items, and more information!',
				],
			},
			{
				heading: 'New Starter Selection, Regional Forms, Added/Unavailable Mons',
				body: [
					"The starters are now Munna, Riolu, and Noibat! It's a Role-trio with flashy types from generation 4-5-6!",
					'This trio was caught by Bill, and each one of them is sure to give you a vastly different playing experience. (Tsk, this is for more variety and replayability)',
				],
				groups: [
					{
						intro: 'This upcoming list of pokemon have been changed to be their Regional Forms (SPOILERS):',
						list: ['Rattata, Raticate, Voltorb, Electrode, Sandshrew, Sandslash, Raichu, Diglett, Dugtrio, Meowth, Persian, Wooper, Quagsire, Geodude, Graveler, Golem, Grimer, Muk, Marowak, Typhlosion, Articuno, Zapdos, Moltres, Raikou, Suicune, Entei.'],
					},
					{
						intro: 'This Upcoming list of pokemon have been added to the game:',
						list: ['Riolu, Lucario, Noibat, Noivern, Munna, Musharna.'],
					},
					{
						intro: 'This Upcoming List of pokemon have been removed from the game:',
						list: ["Farfetch'd, Chimecho, Sunkern, Sunflora, Dunsparce, Delibird."],
					},
				],
			},
			{
				heading: 'Every Map is entirely custom!',
				body: [
					'I remade every singular Map in Kanto from the ground up.',
					"They weren't tweaked, they were entirely deconstructed and reconstructed back from the ground up, all with new names and new looks to compliment the new story's path.",
				],
			},
			{
				heading: 'A Brand New Story!',
				body: [
					"There are over 130+ New Events, and this game's story is entirely custom.",
					'There are more relevant recurring characters as well as some new or returning faces. No spoilers! Have fun!',
				],
			},
			{
				heading: 'Several Quality of Life Additions!',
				list: [
					'The Tutorial with the Parcel has been removed.',
					'Pokemon no longer give you EVs nor do you receive any.',
					'Candy Bag and Infinite Healing Kit.',
					'Lowered Mart Prices.',
					'HMs can now be forgotten just like TMs.',
					'All Pokemon have custom Learnsets to make Physical/Special split a NON-Issue.',
					'Most moves have gotten buffs, especially in Accuracy.',
					'Evolution methods or levels changed to buff certain pokemon',
					'Pokemon have had their abilities changed as a way to buff them.',
					'Ability Slot ingame',
					'Nature color',
					'Gen 5 repels',
					'Spread moves do 75% in doubles instead of 50%',
					'Party EXP Lifting in-game',
					'Pre sleep in-game',
					'GB Sounds and Muffler Key Items',
					'Return all items to bag option',
					'Bag size increased from 50 slots to 128 Slots',
					'Emerald Doubles AI Logic imported',
					'Ability Storage Removal',
					'2 Guaranteed 31s on gift mons',
					'Poison overworld stops at 1hp like gen 4',
					'Candy bag stops working when you hit the level cap (You still get exp, but cant use candies)',
				],
			},
			{
				heading: 'Custom Music & Sprites',
				body: [
					'Several new songs for trainers & new sprites for several Pokemon!',
					'There are also new trainer sprites both in-battle and in the overworld.',
				],
			},
			{
				heading: 'No Stat/Type Changes',
				body: [
					"The game does not change any types, however every Pokemon that got their Stat's buffed in later generations (6/7) got their updated stats here. Additionally, all 3 Starters got buffed stat changes as well.",
				],
			},
			{
				heading: 'Ability-Learnsets-Evolution Changes and Buffs!',
				body: [
					'The big changes come in the form of Ability changes! Many Pokemon have had their abilities changed to make them better such as Sharpedo with Speed boost, Slowbro with shell armor, Nidoqueen with Battle Armor, Etc!',
				],
			},
			{
				heading: 'Several Move Buffs!',
				body: [
					'90% Of moves have had their Accuracy changed to be 100%.',
					"Several moves have had their PP changed to either be lowered or increased due to balance changes (Such as setup being lowered so the AI can't spam it and neither can the player)",
					'A lot of moves have also been removed in place of others in the game, such as All OHKO Moves being removed.',
					"There's many more balance changes such as Swallow being an instant heal like Recover, and Teleport acting like Baton pass but with -6 priority, as well as Waterfall and Surf having their base powers swapped due to when you get them. Finally, some moves like Strength and Cut getting their types changed.",
					'Use the Evergreen Calculator PokeDex or Documentation to know more!',
				],
			},
			{
				heading: 'PokéMart and Item Modifications!',
				body: [
					'All PokéMarts have received changes to include more items like different Pokeballs. Every item has had their prices lowered as well.',
					'In every town, you will find Berry Tents with cheap berries to buy!',
					'The game corner TMs have been changed to be cheaper.',
					"There's no Wild held item's and thief/covet aren't available. All items you get are in the overworld, or Mart NPCs.",
				],
			},
			{
				heading: 'Heart Scale Economy!',
				body: [
					"There is a heart scale shortage in Kanto and Luvdiscs no longer hold any! Make sure you use them wisely, as they are few and far between, and give you access to the Move Tutor in Every PokeCentre where you can obtain powerful moves that you didn't teach or never got the chance to see in your Pokemon's Learnset.",
				],
			},
			{
				heading: 'Catching Mechanics Modifications!',
				body: [
					'Every Pokemon has received buffed catch rates- besides Legendaries!',
					'This is NOT like Royal Sapphire Catching. Pokemon are NOT guaranteed catches even if their catch rates were severely increased!',
				],
			},
			{
				heading: 'Full POSTGAME with Rematches and new Events!',
				body: [
					"Every Sevii Island that wasn't accessible in the Main Game will be accessible, with a lot of the Post Game involving the new Seven Island: Sevii Nexus! A battle frontier-like spot for the very best trainers in Kanto!",
				],
			},
			{
				heading: 'Increased Shiny Odds',
				body: [
					'Shiny odds have been buffed from 1/8192 to 1/1024!',
				],
			},
		],
		effect: 'shooting-star',
		links: [
			{
				label: 'Documentation',
				url: 'https://docs.google.com/spreadsheets/d/1uslBZd7GCl4I2BCYr3JrvngLNZPNI2YCL2T8ZCM7HBU/edit?gid=1903853855#gid=1903853855',
			},
			{
				label: 'Calc',
				url: '/calc/index.html',
			},
			{ label: 'Lua Script', url: '/scripts/Evergreen.lua', download: true },
		],
		screenshots: [
			{ src: '/img/evergreen/screenshot-01.png' },
			{ src: '/img/evergreen/screenshot-02.png' },
			{ src: '/img/evergreen/screenshot-03.png' },
			{ src: '/img/evergreen/screenshot-04.png' },
			{ src: '/img/evergreen/screenshot-05.png' },
			{ src: '/img/evergreen/screenshot-06.png' },
			{ src: '/img/evergreen/screenshot-07.png' },
			{ src: '/img/evergreen/screenshot-08.png' },
			{ src: '/img/evergreen/screenshot-09.png' },
			{ src: '/img/evergreen/screenshot-10.png' },
		],
		emulators: GBA_EMULATORS,
		credits: [
			{
				heading: 'Lead Developer / Map Changes / Fight Design',
				list: ['Gongas'],
			},
			{
				heading: 'Playtesting / Balancing / Feedback Team',
				list: ['Drayano', 'Vylegon', 'Mal', 'Zemaille', 'Koga', 'Invoise', 'Buggford', 'Dreamie', 'Bagon', 'Max', 'Llamarizzi', 'Vik'],
			},
			{
				heading: 'Spritework & Assets',
				list: ['idilio', 'goliathgastropod', 'StarGazaar', 'weterpete', 'justalavender', 'LouLilie', 'Ninjacat26', 'SkidMarc25'],
			},
			{
				heading: 'Music & Arrangements',
				list: ['JoeyZeed', 'zg4north', 'PacoScarso', 'Ninjacat26'],
			},
			{
				heading: 'Tools / Resources',
				list: ['haven', 'defa', 'HZLA', '7decibel', 'shucaberry', 'TomFinn'],
			},
		],
	},
];

export const VISIBLE_GAMES = GAMES.filter((g) => g.status === 'visible');

export function getGame(id: string): Game | undefined {
	return GAMES.find((g) => g.id === id);
}
