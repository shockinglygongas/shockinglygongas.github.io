window.GAMES = {
	'evergreen': {
		id: 'evergreen',
		title: 'Evergreen',
		sourceId: '19280cb763bc08ba5050',
		calcData: './data/evergreen_calc.json?v=17',
		dexData: './data/evergreen_dex.json?v=19',
		mapData: './data/evergreen_map.json?v=17',
		learnable: './js/data/evergreen_learnable.js?eg2',
		saveConstants: './js/savereaders/save_constants/evergreen.js?eg6',
		sprites: './img/evergreen_sprites',
		items: './img/evergreen_items',
		badges: [['./img/evergreen_badges/boulder.png', 'Boulder Badge (Brock)'], ['./img/evergreen_badges/thunder.png', 'Thunder Badge (Lt. Surge)'],
			['./img/evergreen_badges/soul.png', 'Soul Badge (Koga)'], ['./img/evergreen_badges/marsh.png', 'Marsh Badge (Sabrina)']],
		saveFlags: 0xEE0, badgeFlag: 0x820,
		spreadThreeQuarters: true,   // doubles spread moves do 75% (vanilla Gen 3: 50%)
		playerHiddenPower60: true,
		extraItems: ['Gold Razz', 'Silver Pinap', 'Amulet Coin', 'Cleanse Tag', 'Smoke Ball', 'Everstone', 'Lucky Egg', 'Stick'],
		flatHealBerries: { 'Oran Berry': 10, 'Berry Juice': 20, 'Razz Berry': 20, 'Pinap Berry': 25, 'Sitrus Berry': 30, 'Silver Pinap': 40, 'Gold Razz': 50 },
		credits: 'Custom Evergreen sprites by idilio, goliathgastropod, StarGazaar, weterpete, justalavender. Evergreen fork by 7decibel.'
	},
	'royal-sapphire': {
		id: 'royal-sapphire',
		title: 'Royal Sapphire',
		sourceId: 'royal-sapphire',
		calcData: './data/royal_sapphire_calc.json?v=1',
		dexData: './data/royal_sapphire_dex.json?v=1',
		mapData: './data/royal_sapphire_map.json?v=3',
		learnable: './js/data/royal_sapphire_learnable.js?v=1',
		saveConstants: './js/savereaders/save_constants/royal_sapphire.js?v=1',
		sprites: './img/royal_sapphire_sprites',
		items: './img/evergreen_items',
		badges: [[null, 'Stone Badge (Roxanne)'], [null, 'Dynamo Badge (Wattson)'], [null, 'Balance Badge (Norman)'], [null, 'Mind Badge (Tate and Liza)']],
		saveFlags: 0x1220, badgeFlag: 0x807,
		spreadThreeQuarters: false,
		playerHiddenPower60: false,
		extraItems: ['Amulet Coin', 'Cleanse Tag', 'Smoke Ball', 'Everstone', 'Lucky Egg', 'Stick'],
		flatHealBerries: { 'Oran Berry': 10, 'Berry Juice': 20, 'Sitrus Berry': 30 },
		credits: 'Royal Sapphire by Gongas. Sprites from the Royal Sapphire ROM (StarGazaar, weterpete, bonzosbunker, thedarkdragon11).'
	}
};
window.GAMES['evergreen-event'] = Object.assign({}, window.GAMES['evergreen'], {
	id: 'evergreen-event',
	title: 'Evergreen Bounty Hunt',
	sourceId: 'evergreen-event',
	calcData: './data/evergreen_event_calc.json?v=4',
	dexData: './data/evergreen_event_dex.json?v=7',
	mapData: './data/evergreen_event_map.json?v=5',
	learnable: './js/data/evergreen_event_learnable.js?v=1'
});
window.DEFAULT_GAME = 'evergreen-event';
window.GAME = window.GAMES[new URLSearchParams(window.location.search).get('game')] || window.GAMES[window.DEFAULT_GAME];
TITLE = window.GAME.title;
window.CALC_SOURCE_ID = window.GAME.sourceId;
document.title = window.GAME.title + ' Calculator';
document.documentElement.dataset.game = window.GAME.id;
window.gameUrl = function (path) {
	var url = new URL(path || window.location.href, window.location.href);
	if (window.GAME.id === window.DEFAULT_GAME) url.searchParams.delete('game');
	else url.searchParams.set('game', window.GAME.id);
	return url.toString();
};

document.addEventListener('DOMContentLoaded', function () {
	var g = window.GAME;
	['AtkL', 'SpeL', 'DefL', 'SpecL'].forEach(function (id, i) {
		var label = document.querySelector('label[for="' + id + '"]');
		var img = label && label.querySelector('.badge-icon');
		if (!img) return;
		var badge = g.badges[i];
		if (badge[0]) img.src = badge[0]; else img.remove();
		label.title = badge[1];
		if (badge[0]) { img.alt = badge[1]; img.title = badge[1]; }
		var row = label.closest('[title]');
		if (row) row.title = 'Has this Pokémon been boosted by the ' + badge[1] + '?';
	});
	document.querySelectorAll('.poke-sprite').forEach(function (img) {
		img.src = img.getAttribute('src').replace('./img/evergreen_sprites', g.sprites);
	});
	var credits = document.querySelector('.game-credits');
	if (credits) credits.textContent = g.credits;
});
