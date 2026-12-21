// Which game the calc is showing, from ?game= (default Evergreen). Everything game-specific lives here: data files,
// ROM sprite folders, badge boosts, save reader details and the few mechanics that differ between the hacks.
// Loaded first (index.html head), so TITLE / GAME are set before any other script runs.
window.GAMES = {
	'evergreen': {
		id: 'evergreen',
		title: 'Evergreen',
		// key remembered opponents/dev overrides are stored under (the old npoint bin id, so existing saves still load)
		sourceId: '19280cb763bc08ba5050',
		calcData: './data/evergreen_calc.json?v=10',
		dexData: './data/evergreen_dex.json?v=12',
		mapData: './data/evergreen_map.json?v=13',
		learnable: './js/data/evergreen_learnable.js?eg2',
		saveConstants: './js/savereaders/save_constants/evergreen.js?eg4',
		sprites: './img/evergreen_sprites',
		items: './img/evergreen_items',
		// Attack, Speed, Defense, Special boost badges: [image, name]
		badges: [['./img/evergreen_badges/boulder.png', 'Boulder Badge (Brock)'], ['./img/evergreen_badges/thunder.png', 'Thunder Badge (Lt. Surge)'],
			['./img/evergreen_badges/soul.png', 'Soul Badge (Koga)'], ['./img/evergreen_badges/marsh.png', 'Marsh Badge (Sabrina)']],
		// save file: event flags offset in SaveBlock1 and the first badge flag (FireRed)
		saveFlags: 0xEE0, badgeFlag: 0x820,
		spreadThreeQuarters: true,   // doubles spread moves do 75% (vanilla Gen 3: 50%)
		playerHiddenPower60: true,   // the player's Hidden Power is always 60 BP
		// held items the calc's item list lacks; flat-HP healing hold items (eaten at half HP)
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
		items: './img/evergreen_items',   // Ruby/Sapphire has no bag icons; the Gen 3 items are the same
		badges: [[null, 'Stone Badge (Roxanne)'], [null, 'Dynamo Badge (Wattson)'], [null, 'Balance Badge (Norman)'], [null, 'Mind Badge (Tate and Liza)']],
		saveFlags: 0x1220, badgeFlag: 0x807,
		spreadThreeQuarters: false,
		playerHiddenPower60: false,
		extraItems: ['Amulet Coin', 'Cleanse Tag', 'Smoke Ball', 'Everstone', 'Lucky Egg', 'Stick'],
		flatHealBerries: { 'Oran Berry': 10, 'Berry Juice': 20, 'Sitrus Berry': 30 },
		credits: 'Royal Sapphire by Gongas. Sprites from the Royal Sapphire ROM (StarGazaar, weterpete, bonzosbunker, thedarkdragon11).'
	}
};
window.GAME = window.GAMES[new URLSearchParams(window.location.search).get('game')] || window.GAMES['evergreen'];
TITLE = window.GAME.title;
window.CALC_SOURCE_ID = window.GAME.sourceId;
document.title = window.GAME.title + ' Calculator';
document.documentElement.dataset.game = window.GAME.id;   // per-game CSS, e.g. the header logo (css/evergreen_theme.css)
// Link to the same page for this game (keeps ?game= on internal links and reloads).
window.gameUrl = function (path) {
	var url = new URL(path || window.location.href, window.location.href);
	if (window.GAME.id === 'evergreen') url.searchParams.delete('game');
	else url.searchParams.set('game', window.GAME.id);
	return url.toString();
};

// Page bits that differ per game: badge boost buttons, default sprites, footer credits.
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
