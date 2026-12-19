// Evergreen Pokédex: an in-page dex (Pokémon, Moves, Items, Locations) that replaces the external dex iframe.
// Data comes from ./data/evergreen_dex.json (built from the ROM, Gongas's move sheet and the vanilla diff) and
// ./data/evergreen_map.json (region maps, locations and wild encounters from the ROM; also used by evergreen_map.js).
(function () {
	const ROOT_ID = 'evergreen-dex-root';
	const STAT_KEYS = [['hp', 'HP'], ['at', 'Attack'], ['df', 'Defense'], ['sa', 'Sp. Atk'], ['sd', 'Sp. Def'], ['sp', 'Speed']];
	const state = { data: null, loading: null, tab: 'pokemon', query: '', species: 'Bulbasaur', move: null, moveFilter: 'all', item: null, itemFilter: 'all', learnTab: 'learnset', preEvo: false, location: null, areaIdx: 0 };
	const METHODS = [['grass', 'Grass / Cave'], ['surf', 'Surfing'], ['rock', 'Rock Smash'], ['fish', 'Fishing']];

	const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
	const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
	// Type icons from Evergreen's ROM art (img/evergreen_types/<type>.png; "???" uses unknown.png).
	const TYPE_ICONS = new Set(['bug', 'dark', 'dragon', 'electric', 'fighting', 'fire', 'flying', 'ghost', 'grass', 'ground', 'ice', 'normal',
		'poison', 'psychic', 'rock', 'steel', 'water']);
	const typePill = (t) => {
		const id = TYPE_ICONS.has(norm(t)) ? norm(t) : 'unknown';
		return `<img class="egdex-type-icon" src="./img/evergreen_types/${id}.png" alt="${esc(t)}" title="${esc(t)}">`;
	};
	// No Physical/Special/Status badge: in Gen 3 the category comes from the move's type, not the move.
	const dash = (v) => (v === null || v === undefined || v === 0 ? '—' : v);

	function loadData() {
		if (state.data) return Promise.resolve(state.data);
		if (!state.loading) {
			state.loading = Promise.all([
				fetch('./data/evergreen_dex.json?v=10').then((r) => r.json()),
				fetch('./data/evergreen_map.json?v=12').then((r) => r.json())
			])
				.then(([d, mapData]) => {
					d.maps = mapData.maps;
					d.locations = mapData.locations;
					// Locations in map order (Kanto first), then by name; foundAt[species] lists every encounter of it.
					const mapOrder = Object.fromEntries(d.maps.map((m, i) => [m.id, i]));
					// A location split into parts (Safari Zone -> its zones) is listed by its parts only. No-map areas go last.
					const order = (id) => mapOrder[d.locations[id].map] ?? d.maps.length;
					d.locationList = Object.keys(d.locations).filter((id) => !(d.locations[id].children || []).length).sort((a, b) =>
						order(a) - order(b) || d.locations[a].name.localeCompare(d.locations[b].name));
					d.foundAt = {};
					for (const id of d.locationList) {
						d.locations[id].areas.forEach((area, areaIdx) => {
							for (const [method] of METHODS) {
								for (const [sp, min, max, rate] of area.encounters[method] || []) {
									(d.foundAt[sp] = d.foundAt[sp] || []).push({ id, areaIdx, area: area.name, method, min, max, rate });
								}
							}
							for (const x of area.special || []) (d.foundAt[x.sp] = d.foundAt[x.sp] || []).push({ id, areaIdx, area: area.name, special: x });
						});
						for (const x of d.locations[id].special || []) {
							(d.foundAt[x.sp] = d.foundAt[x.sp] || []).push({ id, areaIdx: 0, special: x });
						}
					}
					// Items: where each is found (map item balls, hidden items, NPCs) and which wild Pokémon hold it.
					d.itemList = Object.keys(d.items).sort((a, b) => a.localeCompare(b));
					d.itemFoundAt = {};
					d.heldBy = {};
					for (const id of d.locationList) {
						const loc = d.locations[id];
						for (const x of loc.items || []) (d.itemFoundAt[x.item] = d.itemFoundAt[x.item] || []).push({ id, areaIdx: 0, how: x.how, x: x.x });
						loc.areas.forEach((area, areaIdx) => {
							for (const x of area.items || []) (d.itemFoundAt[x.item] = d.itemFoundAt[x.item] || []).push({ id, areaIdx, area: area.name, how: x.how, x: x.x });
						});
					}
					for (const [sp, s] of Object.entries(d.species)) for (const [item, pct] of s.items) (d.heldBy[item] = d.heldBy[item] || []).push([sp, pct]);
					d.speciesList = Object.keys(d.species).sort((a, b) => d.species[a].num - d.species[b].num || a.localeCompare(b));
					d.moveList = Object.keys(d.moves).sort((a, b) => a.localeCompare(b));
					d.prevo = {};
					d.learnedBy = {};
					for (const name of d.speciesList) {
						const s = d.species[name];
						for (const e of s.evos) if (!d.prevo[e.to]) d.prevo[e.to] = { from: name, how: e.how };
						for (const [lvl, mv] of s.levelup) (d.learnedBy[mv] = d.learnedBy[mv] || []).push([name, 'Lv. ' + lvl]);
						for (const [tm, mv] of s.tms) (d.learnedBy[mv] = d.learnedBy[mv] || []).push([name, tm]);
						for (const mv of s.tutor || []) (d.learnedBy[mv] = d.learnedBy[mv] || []).push([name, 'Tutor']);
						for (const mv of s.egg || []) (d.learnedBy[mv] = d.learnedBy[mv] || []).push([name, 'Egg']);
					}
					state.data = d;
					return d;
				});
		}
		return state.loading;
	}

	function root() {
		let el = document.getElementById(ROOT_ID);
		if (!el) {
			const view = document.getElementById('dex-view');
			if (!view) return null;
			el = document.createElement('div');
			el.id = ROOT_ID;
			view.appendChild(el);
			el.addEventListener('click', onClick);
			el.addEventListener('input', onInput);
			el.addEventListener('change', onInput);
			el.addEventListener('focusin', (e) => { if (e.target.matches('.egdex-search') && isPhone()) setListOpen(true); });
			document.addEventListener('click', (e) => { if (!e.target.closest('.egdex-side')) setListOpen(false); });
			document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setListOpen(false); });
		}
		return el;
	}

	// Gen 3 sprites and menu icons extracted from Evergreen's ROM (img/evergreen_sprites/{front,icons}/<norm name>.png).
	// Every species in the dex has an Evergreen ROM sprite (img/evergreen_sprites).
	function spriteImg(name, cls) {
		return `<img class="${cls}" alt="" loading="lazy" src="./img/evergreen_sprites/front/${norm(name)}.png">`;
	}

	function iconImg(name, cls) {
		return `<img${cls ? ` class="${cls}"` : ''} alt="" loading="lazy" src="./img/evergreen_sprites/icons/${norm(name)}.png">`;
	}

	// ---------- rendering ----------
	function render() {
		const el = root();
		if (!el) return;
		if (!state.data) {
			el.innerHTML = '<div class="egdex-loading">Loading Pokédex…</div>';
			return;
		}
		// Keep the list where it was (same section): rebuilding it would reset it to the top and then jump to the pick.
		const oldList = el.querySelector('.egdex-list');
		const keepScroll = oldList && el.dataset.listTab === state.tab ? oldList.scrollTop : null;
		el.dataset.listTab = state.tab;
		el.innerHTML = `
			<div class="egdex">
				<aside class="egdex-side">
					<div class="egdex-tabs" role="tablist">
						<button type="button" class="egdex-tab${state.tab === 'pokemon' ? ' active' : ''}" data-tab="pokemon">Pokémon</button>
						<button type="button" class="egdex-tab${state.tab === 'moves' ? ' active' : ''}" data-tab="moves">Moves</button>
						<button type="button" class="egdex-tab${state.tab === 'items' ? ' active' : ''}" data-tab="items">Items</button>
						<button type="button" class="egdex-tab${state.tab === 'locations' ? ' active' : ''}" data-tab="locations">Locations</button>
					</div>
					<input type="search" class="egdex-search" placeholder="${{ pokemon: 'Search Pokémon, type or ability', moves: 'Search moves or type', items: 'Search items', locations: 'Search locations or Pokémon' }[state.tab]}" value="${esc(state.query)}" autocomplete="off">
					${state.tab === 'moves' || state.tab === 'items' ? filterHtml(state.tab === 'moves' ? 'move' : 'item') : ''}
					<div class="egdex-list">${listHtml()}</div>
				</aside>
				<section class="egdex-main">${{ pokemon: speciesHtml, moves: moveHtml, items: itemHtml, locations: locationPageHtml }[state.tab]()}</section>
			</div>`;
		const list = el.querySelector('.egdex-list');
		const active = el.querySelector('.egdex-row.active');
		if (list && keepScroll !== null) list.scrollTop = keepScroll;
		// Only scroll the list (never the page) when the pick is out of view, e.g. opened from the Map: centre it.
		if (list && active) {
			const top = active.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop, view = list.clientHeight;
			if (top < list.scrollTop || top + active.offsetHeight > list.scrollTop + view) list.scrollTop = top - (view - active.offsetHeight) / 2;
		}
	}

	// All / Changed / New, for the Moves and Items lists.
	function filterHtml(kind) {
		const cur = state[kind + 'Filter'];
		return `<div class="egdex-filter" role="group" aria-label="Filter ${kind}s">${[['all', 'All'], ['changed', 'Changed'], ['new', 'New']].map(([k, label]) =>
			`<button type="button" class="egdex-filter-btn${cur === k ? ' active' : ''}" data-${kind}-filter="${k}" aria-pressed="${cur === k}">${label}</button>`).join('')}</div>`;
	}
	const statusTag = (status) => status === 'new' ? '<span class="egdex-tag egdex-tag-new">New</span>' : status === 'changed' ? '<span class="egdex-tag egdex-tag-changed">Changed</span>' : '';

	function speciesMatches(name, q) {
		if (!q) return true;
		const s = state.data.species[name];
		return norm(name).includes(q) || s.types.some((t) => norm(t) === q) || s.abilities.some((a) => norm(a).includes(q)) || String(s.num) === q;
	}

	function speciesListHtml() {
		const q = norm(state.query);
		const rows = state.data.speciesList.filter((n) => speciesMatches(n, q)).map((n) => {
			const s = state.data.species[n];
			return `<button type="button" class="egdex-row${n === state.species ? ' active' : ''}" data-species="${esc(n)}">
				${iconImg(n, 'egdex-icon')}
				<span class="egdex-row-name">${esc(n)}</span>
				<span class="egdex-row-types">${s.types.map(typePill).join('')}</span>
			</button>`;
		});
		return rows.join('') || '<div class="egdex-empty">No Pokémon found.</div>';
	}

	function listHtml() {
		return { pokemon: speciesListHtml, moves: moveListHtml, items: itemListHtml, locations: locationListHtml }[state.tab]();
	}

	// ---------- locations ----------
	function locationListHtml() {
		const d = state.data;
		const q = norm(state.query);
		const mapName = Object.fromEntries(d.maps.map((m) => [m.id, m.name]));
		const rows = d.locationList.filter((id) => {
			const loc = d.locations[id];
			if (!q) return true;
			// Match the location name or any Pokémon or item found there.
			return norm(loc.name).includes(q) || loc.areas.some((a) => Object.values(a.encounters).some((rows) => rows.some(([sp]) => norm(sp).includes(q))))
				|| [loc, ...loc.areas].some((a) => (a.special || []).some((x) => norm(x.sp).includes(q)) || (a.items || []).some((x) => norm(x.item).includes(q)));
		}).map((id) => {
			const loc = d.locations[id];
			return `<button type="button" class="egdex-row${id === state.location ? ' active' : ''}${loc.areas.length || loc.special || loc.items ? '' : ' egdex-row-dim'}" data-location="${esc(id)}">
				<span class="egdex-row-name">${esc(loc.name)}</span>
				<span class="egdex-row-meta">${esc(mapName[loc.map] || loc.region || '')}</span>
			</button>`;
		});
		return rows.join('') || '<div class="egdex-empty">No locations found.</div>';
	}

	function locationPageHtml() {
		if (!state.location || !state.data.locations[state.location]) return '<div class="egdex-placeholder">Pick a location on the left, or click one on the Map.</div>';
		return locationHtml(state.location, state.areaIdx, { mapButton: true });
	}

	// One location's encounters: area tabs (if several), then one table per method. Shared with the Map tab.
	function locationHtml(id, areaIdx, options) {
		const d = state.data;
		const loc = d.locations[id];
		const opts = options || {};
		const mapName = (d.maps.find((m) => m.id === loc.map) || {}).name || loc.region || '';
		const idx = Math.min(areaIdx || 0, Math.max(0, loc.areas.length - 1));
		const area = loc.areas[idx];
		const head = `
			<div class="egdex-loc-head">
				<div><h2>${esc(loc.name)}</h2><div class="egdex-muted">${esc(mapName)}</div></div>
				${opts.mapButton && loc.map ? `<button type="button" class="egdex-link-btn" data-show-on-map="${esc(id)}">View on map</button>` : ''}
				${opts.dexButton ? `<button type="button" class="egdex-link-btn" data-open-dex-location="${esc(id)}">Open in Pokédex</button>` : ''}
			</div>`;
		const special = specialHtml(loc.special) + itemsHtml(loc.items);
		if (!area) return head + (special || '<p class="egdex-muted">No wild Pokémon here.</p>');
		const tabs = loc.areas.length > 1
			? `<div class="egdex-filter egdex-area-tabs">${loc.areas.map((a, i) => `<button type="button" class="egdex-filter-btn${i === idx ? ' active' : ''}" data-area="${i}">${esc(a.name)}</button>`).join('')}</div>`
			: '';
		// Gifts etc. of the whole location show on every tab; a section's tab (Silver Sanctuary, Silph Co.) has only its own.
		// The tab's own items and the location's in one list (a shop can show up in both: same item once).
		const items = [];
		for (const x of [...(area.items || []), ...(area.section ? [] : loc.items || [])]) {
			const row = items.find((y) => y.item === x.item && y.how === x.how);
			if (!row) items.push({ ...x });
			else if (x.how !== 'shop') row.x += x.x;
		}
		const own = specialHtml(area.special) + (area.section ? '' : specialHtml(loc.special)) + itemsHtml(items);
		const shared = '';
		const tables = METHODS.filter(([m]) => area.encounters[m]).map(([m, label]) => `
			<h4>${label}</h4>
			<div class="egdex-enc">${area.encounters[m].map(([sp, min, max, rate]) => `
				<button type="button" class="egdex-enc-row" data-species="${esc(sp)}">
					${iconImg(sp)}<span class="egdex-enc-name">${esc(sp)}</span>
					<span class="egdex-enc-lv">Lv. ${min === max ? min : `${min}–${max}`}</span>
					<span class="egdex-enc-rate">${rate}%</span>
				</button>`).join('')}</div>`).join('');
		return head + tabs + tables + own + shared;
	}

	// Starters, gifts, Game Corner prizes, static encounters and in-game trades (from the map scripts), below the wild tables.
	const SPECIAL_LABELS = { Starter: 'Starters', Gift: 'Gifts', 'Game Corner': 'Game Corner', Static: 'Static encounters', Trade: 'Trades' };
	function specialHow(x) {
		return x.give ? `for ${esc(x.give)}` : `${x.egg ? 'Egg · ' : ''}Lv. ${x.lv.join(' / ')}`;
	}
	function specialHtml(list) {
		if (!list || !list.length) return '';
		return Object.keys(SPECIAL_LABELS).filter((k) => list.some((x) => x.kind === k)).map((k) => `
			<h4>${SPECIAL_LABELS[k]}</h4>
			<div class="egdex-enc">${list.filter((x) => x.kind === k).map((x) => `
				<button type="button" class="egdex-enc-row egdex-enc-special" data-species="${esc(x.sp)}">
					${iconImg(x.sp)}<span class="egdex-enc-name">${esc(x.sp)}</span>
					<span class="egdex-enc-lv">${specialHow(x)}</span>
				</button>`).join('')}</div>`).join('');
	}

	// Items on the location / tab: item balls, hidden items and items people give you (from the map scripts and events),
	// then what its shops sell (pokemart lists).
	const ITEM_HOW = { ball: '', hidden: 'Hidden', npc: 'NPC', shop: '' };   // item balls: no tag
	function itemIcon(name) {
		const file = (/^[TH]M\d/.test(name) ? name.split(' ')[0] : name).toLowerCase().replace(/[^a-z0-9]/g, '');
		return `<img src="./img/evergreen_items/${file}.png" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`;
	}
	function itemsHtml(list) {
		if (!list || !list.length) return '';
		const rows = (xs) => `<div class="egdex-enc">${xs.map((x) => `
			<button type="button" class="egdex-enc-row egdex-enc-special egdex-enc-item" data-goto-item="${esc(x.item)}">
				${itemIcon(x.item)}<span class="egdex-enc-name">${esc(x.item)}${x.x > 1 ? ` ×${x.x}` : ''}</span>
				<span class="egdex-enc-lv">${ITEM_HOW[x.how]}</span>
			</button>`).join('')}</div>`;
		const found = list.filter((x) => x.how !== 'shop'), shop = list.filter((x) => x.how === 'shop');
		return (found.length ? `<h4>Items</h4>${rows(found)}` : '') + (shop.length ? `<h4>Shop</h4>${rows(shop)}` : '');
	}

	// Species page: every place it can be found, grouped by location.
	function foundAtHtml(name) {
		const d = state.data;
		const list = d.foundAt[name] || [];
		if (!list.length) return '<h4>Location</h4><p class="egdex-muted">Not found in the wild, as a gift or in a trade.</p>';
		const methodLabel = Object.fromEntries(METHODS);
		const byLoc = new Map();
		for (const e of list) {
			if (!byLoc.has(e.id)) byLoc.set(e.id, []);
			byLoc.get(e.id).push(e);
		}
		return `<h4>Location</h4><div class="egdex-found">${[...byLoc].map(([id, rows]) => `
			<button type="button" class="egdex-found-row" data-location="${esc(id)}" data-area-idx="${rows[0].areaIdx}">
				<span class="egdex-found-loc">${esc(d.locations[id].name)}</span>
				<span class="egdex-found-how">${rows.map((e) => e.special ? `${e.area ? esc(e.area) + ' · ' : ''}${e.special.kind} · ${specialHow(e.special)}` : `${e.area ? esc(e.area) + ' · ' : ''}${methodLabel[e.method]} · Lv. ${e.min === e.max ? e.min : `${e.min}–${e.max}`} · ${e.rate}%`).join('<br>')}</span>
			</button>`).join('')}</div>`;
	}

	// A move is "new" if it isn't in vanilla FireRed (or replaced a vanilla move), "changed" if a vanilla move's stats differ.
	function moveStatus(m) {
		const o = m.old;
		if (!o) return '';
		if (o.new || o.name) return 'new';
		return o.type !== m.type || o.bp !== m.bp || o.acc !== m.acc || o.pp !== m.pp || o.priority !== m.priority || o.effect !== m.effect ? 'changed' : '';
	}

	function moveListHtml() {
		const q = norm(state.query);
		const rows = state.data.moveList.filter((n) => {
			const m = state.data.moves[n];
			if (state.moveFilter !== 'all' && moveStatus(m) !== state.moveFilter) return false;
			return !q || norm(n).includes(q) || norm(m.type) === q || (m.old && m.old.name && norm(m.old.name).includes(q));
		}).map((n) => {
			const m = state.data.moves[n];
			const status = moveStatus(m);
			return `<button type="button" class="egdex-row${n === state.move ? ' active' : ''}" data-move="${esc(n)}">
				<span class="egdex-row-name">${esc(n)} ${statusTag(status)}</span>
				<span class="egdex-row-types">${typePill(m.type)}</span>
			</button>`;
		});
		return rows.join('') || '<div class="egdex-empty">No moves found.</div>';
	}

	function statColor(v) {
		if (v < 50) return '#f34444';
		if (v < 70) return '#ff7f0f';
		if (v < 90) return '#ffdd57';
		if (v < 110) return '#a0e515';
		if (v < 130) return '#23cd5e';
		return '#00c2b8';
	}

	function evoChainHtml(name) {
		const d = state.data;
		let rootName = name;
		while (d.prevo[rootName]) rootName = d.prevo[rootName].from;
		const stages = [];
		let level = [rootName];
		while (level.length) {
			stages.push(level);
			level = level.flatMap((n) => (d.species[n] ? d.species[n].evos.map((e) => e.to) : [])).filter((n, i, a) => d.species[n] && a.indexOf(n) === i);
		}
		if (stages.length < 2) return '<p class="egdex-muted">Does not evolve.</p>';
		const chain = stages.map((stage) => `<span class="egdex-evo-stage">${stage.map((n) =>
			`<button type="button" class="egdex-evo${n === name ? ' current' : ''}" data-species="${esc(n)}">${iconImg(n)}${esc(n)}</button>`).join('')}</span>`).join('<span class="egdex-arrow">→</span>');
		const s = d.species[name];
		const lines = [];
		if (d.prevo[name]) lines.push(`Evolves from ${esc(d.prevo[name].from)}: ${esc(d.prevo[name].how)}`);
		for (const e of s.evos) if (d.species[e.to]) lines.push(`Evolves into ${esc(e.to)}: ${esc(e.how)}`);
		return `<div class="egdex-evo-chain">${chain}</div>${lines.map((l) => `<p class="egdex-evo-note">${l}</p>`).join('')}`;
	}

	function moveRowHtml(label, moveName) {
		const m = state.data.moves[moveName] || {};
		return `<button type="button" class="egdex-move-row" data-goto-move="${esc(moveName)}">
			<span class="egdex-mr-lvl">${esc(label)}</span>
			<span class="egdex-mr-name">${esc(moveName)}</span>
			<span class="egdex-mr-type">${m.type ? typePill(m.type) : ''}</span>
			<span class="egdex-mr-num" title="Power">${dash(m.bp)}</span>
			<span class="egdex-mr-num" title="Accuracy">${m.acc ? m.acc + '%' : '—'}</span>
			<span class="egdex-mr-pp" title="PP">${m.pp != null ? m.pp + ' PP' : ''}</span>
		</button>`;
	}

	// Level-up moves, plus (toggle) moves only its pre-evolutions learn, or learn earlier
	// (Raichu: Volt Tackle if Pikachu reaches Lv. 60 before evolving).
	function levelupHtml(name, none) {
		const d = state.data;
		const s = d.species[name];
		const prevos = [];
		for (let p = d.prevo[name]; p && !prevos.includes(p.from); p = d.prevo[p.from]) prevos.push(p.from);
		const toggle = prevos.length
			? `<button type="button" class="egdex-link-btn egdex-preevo-btn${state.preEvo ? ' active' : ''}" data-pre-evo="1">Pre-evo moves: ${state.preEvo ? 'On' : 'Off'}</button>`
			: '';
		const own = s.levelup.map(([l, m]) => moveRowHtml('Lv. ' + l, m)).join('') || none;
		const sections = [];      // [title, rows], earliest pre-evolution first, this species last
		if (state.preEvo) {
			const known = {};     // lowest level each move is learned at by this species or a later pre-evo
			for (const [l, m] of s.levelup) known[m] = Math.min(known[m] ?? Infinity, l);
			for (const p of prevos) {
				const rows = d.species[p].levelup.filter(([l, m]) => !(known[m] <= l));
				for (const [l, m] of d.species[p].levelup) known[m] = Math.min(known[m] ?? Infinity, l);
				sections.unshift([`As ${esc(p)}`, rows.map(([l, m]) => moveRowHtml('Lv. ' + l, m)).join('') || '<p class="egdex-muted">Nothing extra.</p>']);
			}
		}
		sections.push([state.preEvo ? `As ${esc(name)}` : 'Level-up', own]);
		// The toggle stays on the first heading.
		return sections.map(([title, rows], i) => `<h4${i ? '' : ' class="egdex-h4-btn"'}>${title}${i ? '' : toggle}</h4>${rows}`).join('');
	}

	function speciesHtml() {
		const d = state.data;
		const name = d.species[state.species] ? state.species : d.speciesList[0];
		const s = d.species[name];
		const bst = STAT_KEYS.reduce((t, [k]) => t + s.bs[k], 0);
		const facts = [
			['Abilities', s.abilities.join(', ')],
			['Gender', s.gender],
			['Experience Group', s.growth],
			['Catch Rate', s.catchRate],
			['Base Exp.', s.expYield],
			['Egg Groups', s.eggGroups.join(', ')],
			s.items.length ? ['Held Items (wild)', s.items.map(([item, pct]) => `${item} (${pct}%)`).join(', ')] : null
		].filter(Boolean);
		const none = '<p class="egdex-muted">None</p>';
		// Egg moves are stored on the base form only, as in the games.
		const learn = {
			learnset: levelupHtml(name, none),
			tms: `<h4>TM / HM</h4>${s.tms.map(([t, m]) => moveRowHtml(t, m)).join('') || none}`,
			tutor: `<h4>Move Tutor</h4>${(s.tutor || []).map((m) => moveRowHtml('Tutor', m)).join('') || none}`,
			egg: `<h4>Egg Moves</h4>${(s.egg || []).map((m) => moveRowHtml('Egg', m)).join('') || none}`
		}[state.learnTab] || '';
		return `
			<div class="egdex-detail">
				<div class="egdex-info">
					<div class="egdex-head">
						<div>
							<h2>${esc(name)} <span class="egdex-num">#${String(s.num).padStart(3, '0')}</span></h2>
							<div class="egdex-types">${s.types.map(typePill).join('')}</div>
						</div>
						${spriteImg(name, 'egdex-sprite')}
					</div>
					<dl class="egdex-facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
					${evoChainHtml(name)}
					<h4>Base stats</h4>
					<table class="egdex-stats">
						${STAT_KEYS.map(([k, label]) => `<tr><th>${label}</th><td class="egdex-stat-num">${s.bs[k]}</td><td class="egdex-stat-bar"><span style="width:${Math.min(100, s.bs[k] / 1.8)}%;background:${statColor(s.bs[k])}"></span></td></tr>`).join('')}
						<tr class="egdex-bst"><th>BST</th><td class="egdex-stat-num">${bst}</td><td></td></tr>
					</table>
					${foundAtHtml(name)}
					${s.changes.length ? `<div class="egdex-changes"><h4>Changes from vanilla</h4><ul>${s.changes.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>` : ''}
				</div>
				<div class="egdex-learn">
					<div class="egdex-tabs egdex-subtabs">
						<button type="button" class="egdex-tab${state.learnTab === 'learnset' ? ' active' : ''}" data-learn="learnset">Level-up</button>
						<button type="button" class="egdex-tab${state.learnTab === 'tms' ? ' active' : ''}" data-learn="tms">TM / HM</button>
						<button type="button" class="egdex-tab${state.learnTab === 'tutor' ? ' active' : ''}" data-learn="tutor">Tutor</button>
						<button type="button" class="egdex-tab${state.learnTab === 'egg' ? ' active' : ''}" data-learn="egg">Egg</button>
					</div>
					<div class="egdex-learn-list">${learn}</div>
				</div>
			</div>`;
	}

	function moveHtml() {
		const d = state.data;
		const name = state.move && d.moves[state.move] ? state.move : null;
		if (!name) return '<div class="egdex-placeholder">Pick a move on the left to see what changed.</div>';
		const m = d.moves[name];
		const o = m.old || {};
		const fmtAcc = (v) => (v ? v + '%' : '—');
		const fmtPri = (v) => (v > 0 ? '+' + v : String(v || 0));
		const rows = [
			['Type', typePill(m.type), o.type ? typePill(o.type) : '', o.type && o.type !== m.type],
			['Power', dash(m.bp), dash(o.bp), o.bp !== undefined && o.bp !== m.bp],
			['Accuracy', fmtAcc(m.acc), o.acc !== undefined ? fmtAcc(o.acc) : '', o.acc !== undefined && o.acc !== m.acc],
			['PP', m.pp, o.pp != null ? o.pp : '', o.pp != null && o.pp !== m.pp],
			['Priority', fmtPri(m.priority), o.priority != null ? fmtPri(o.priority) : '', o.priority != null && o.priority !== m.priority],
			['Effect', esc(m.effect || '—'), esc(o.effect || ''), o.effect !== undefined && o.effect !== m.effect]
		];
		// One column for a new move or one identical to vanilla; Evergreen vs Vanilla only when something changed.
		const same = !o.new && moveStatus(m) !== 'changed' && !o.name;
		const single = o.new || same;
		const note = o.name ? `<p class="egdex-note">Replaces <strong>${esc(o.name)}</strong>. The "Vanilla" column shows ${esc(o.name)}.</p>` : '';
		const learners = (d.learnedBy[name] || []);
		return `
			<div class="egdex-move-detail">
				<h2>${esc(name)}</h2>
				${note}
				<table class="egdex-cmp">
					${single ? '' : '<thead><tr><th></th><th>Evergreen</th><th>Vanilla</th></tr></thead>'}
					<tbody>${rows.map(([k, now, was, changed]) => `<tr class="${changed && !single ? 'changed' : ''}"><th>${k}</th><td>${now}</td>${single ? '' : `<td>${was}</td>`}</tr>`).join('')}</tbody>
				</table>
				${learnedByHtml(learners)}
			</div>`;
	}

	// "Learned by": one section per method; a species learning the move at several levels gets one entry ("Lv. 1, 25").
	function learnedByHtml(learners) {
		const groups = [['Level-up', []], ['TM / HM', []], ['Tutor', []], ['Egg', []]];
		const levelUp = new Map();
		for (const [sp, how] of learners) {
			if (how.startsWith('Lv. ')) {
				if (!levelUp.has(sp)) levelUp.set(sp, []);
				levelUp.get(sp).push(Number(how.slice(4)));
			} else if (how === 'Tutor') groups[2][1].push([sp, '']);
			else if (how === 'Egg') groups[3][1].push([sp, '']);
			else groups[1][1].push([sp, how]);
		}
		groups[0][1] = [...levelUp].sort((a, b) => Math.min(...a[1]) - Math.min(...b[1])).map(([sp, lv]) => [sp, 'Lv. ' + lv.join(', ')]);
		const sections = groups.filter(([, list]) => list.length).map(([title, list]) => `
			<h4>${title} <span class="egdex-count">${list.length}</span></h4>
			<div class="egdex-learners">${list.map(([sp, note]) => `<button type="button" class="egdex-learner" data-species="${esc(sp)}">${iconImg(sp)}<span class="egdex-learner-name">${esc(sp)}</span>${note ? `<span class="egdex-learner-note">${esc(note)}</span>` : ''}</button>`).join('')}</div>`);
		return sections.join('') || '<h4>Learned by</h4><p class="egdex-muted">No Pokémon learn this move.</p>';
	}

	// ---------- items ----------
	// "new": slot unused in vanilla or replaces a vanilla item; "changed": description, hold effect or TM move differs.
	function itemStatus(it) {
		const o = it.old;
		if (!o) return '';
		return o.new || o.name ? 'new' : 'changed';
	}

	function itemListHtml() {
		const q = norm(state.query);
		const rows = state.data.itemList.filter((n) => {
			const it = state.data.items[n];
			if (state.itemFilter !== 'all' && itemStatus(it) !== state.itemFilter) return false;
			return !q || norm(n).includes(q) || (it.old && it.old.name && norm(it.old.name).includes(q));
		}).map((n) => `<button type="button" class="egdex-row egdex-item-row${n === state.item ? ' active' : ''}" data-item="${esc(n)}">
				${itemIcon(n)}<span class="egdex-row-name">${esc(n)} ${statusTag(itemStatus(state.data.items[n]))}</span>
			</button>`);
		return rows.join('') || '<div class="egdex-empty">No items found.</div>';
	}

	function itemHtml() {
		const d = state.data;
		const name = state.item && d.items[state.item] ? state.item : null;
		if (!name) return '<div class="egdex-placeholder">Pick an item on the left to see what changed and where to find it.</div>';
		const it = d.items[name];
		const o = it.old || {};
		const rows = [
			['Description', esc(it.desc || '—'), esc(o.desc || ''), o.desc !== undefined]
		];
		if (it.move) rows.unshift(['Move', esc(it.move), esc(o.move || ''), o.move !== undefined]);
		if (o.hold) rows.push(['Hold effect value', dash(it.hold[1]), dash(o.hold[1]), true]);
		// Unchanged columns show the same value under Vanilla.
		for (const r of rows) if (!r[3]) r[2] = r[1];
		const single = itemStatus(it) !== 'changed';
		const note = o.name ? `<p class="egdex-note">Replaces <strong>${esc(o.name)}</strong> from vanilla.</p>` : '';
		const held = d.heldBy[name] || [];
		const heldHtml = held.length
			? `<h4>Held by wild Pokémon <span class="egdex-count">${held.length}</span></h4>
				<div class="egdex-learners">${held.map(([sp, pct]) => `<button type="button" class="egdex-learner" data-species="${esc(sp)}">${iconImg(sp)}<span class="egdex-learner-name">${esc(sp)}</span><span class="egdex-learner-note">${pct}%</span></button>`).join('')}</div>`
			: '';
		return `
			<div class="egdex-move-detail egdex-item-detail">
				<h2>${itemIcon(name)}${esc(name)}</h2>
				${note}
				<table class="egdex-cmp">
					${single ? '' : '<thead><tr><th></th><th>Evergreen</th><th>Vanilla</th></tr></thead>'}
					<tbody>${rows.map(([k, now, was, changed]) => `<tr class="${changed && !single ? 'changed' : ''}"><th>${k}</th><td>${now}</td>${single ? '' : `<td>${was}</td>`}</tr>`).join('')}</tbody>
				</table>
				<h4>Found at</h4>
				${itemFoundHtml(name)}
				${heldHtml}
			</div>`;
	}

	function itemFoundHtml(name) {
		const d = state.data;
		const byLoc = new Map();
		for (const e of d.itemFoundAt[name] || []) {
			if (!byLoc.has(e.id)) byLoc.set(e.id, []);
			byLoc.get(e.id).push(e);
		}
		const how = (e) => [e.area, { ball: 'Item ball', hidden: 'Hidden', npc: 'NPC', shop: 'Shop' }[e.how] + (e.x > 1 ? ` ×${e.x}` : '')].filter(Boolean).map(esc).join(' · ');
		const foundHtml = byLoc.size
			? `<div class="egdex-found">${[...byLoc].map(([id, list]) => `
				<button type="button" class="egdex-found-row" data-location="${esc(id)}" data-area-idx="${list[0].areaIdx}">
					<span class="egdex-found-loc">${esc(d.locations[id].name)}</span>
					<span class="egdex-found-how">${list.map(how).join('<br>')}</span>
				</button>`).join('')}</div>`
			: '<p class="egdex-muted">Not found on the map or in a shop.</p>';
		return foundHtml;
	}

	// ---------- events ----------
	function onClick(e) {
		const t = e.target.closest('button');
		if (!t) return;
		if (t.dataset.tab) {
			state.tab = t.dataset.tab;
			state.query = '';
		} else if (t.dataset.learn) {
			state.learnTab = t.dataset.learn;
		} else if (t.dataset.preEvo) {
			state.preEvo = !state.preEvo;
		} else if (t.dataset.species) {
			state.tab = 'pokemon';
			state.species = t.dataset.species;
		} else if (t.dataset.location) {
			state.tab = 'locations';
			state.location = t.dataset.location;
			state.areaIdx = Number(t.dataset.areaIdx || 0);
		} else if (t.dataset.area) {
			state.areaIdx = Number(t.dataset.area);
		} else if (t.dataset.showOnMap) {
			if (typeof window.openEvergreenMap === 'function') window.openEvergreenMap(t.dataset.showOnMap);
			return;
		} else if (t.dataset.moveFilter) {
			state.moveFilter = t.dataset.moveFilter;
		} else if (t.dataset.itemFilter) {
			state.itemFilter = t.dataset.itemFilter;
		} else if (t.dataset.item) {
			state.item = t.dataset.item;
		} else if (t.dataset.gotoItem) {
			if (!state.data.items[t.dataset.gotoItem]) return;
			state.tab = 'items';
			state.query = '';
			state.item = t.dataset.gotoItem;
			if (state.itemFilter !== 'all' && itemStatus(state.data.items[state.item]) !== state.itemFilter) state.itemFilter = 'all';
		} else if (t.dataset.move) {
			state.move = t.dataset.move;
		} else if (t.dataset.gotoMove) {
			state.tab = 'moves';
			state.query = '';
			state.move = t.dataset.gotoMove;
			if (state.moveFilter !== 'all' && moveStatus(state.data.moves[state.move]) !== state.moveFilter) state.moveFilter = 'all';
		} else {
			return;
		}
		render();
		const main = root().querySelector('.egdex-main');
		if (main) main.scrollTop = 0;
		// Phones: switching section (or the moves filter) opens the search dropdown; picking something leaves it closed (render() rebuilt it).
		if ((t.dataset.tab || t.dataset.moveFilter || t.dataset.itemFilter) && isPhone()) setListOpen(true);
	}

	// Phones: the search results are a dropdown under the search bar (CSS: .egdex-side.open).
	const isPhone = () => window.matchMedia('(max-width: 960px)').matches;
	function setListOpen(open) {
		const side = root().querySelector('.egdex-side');
		if (side) side.classList.toggle('open', open);
	}

	function onInput(e) {
		if (e.target.matches('.egdex-search')) {
			state.query = e.target.value;
			const list = root().querySelector('.egdex-list');
			list.innerHTML = listHtml();
		}
	}

	// ---------- open: the calc's Dex tab (js/calc_ui/main_nav.js) calls ensureDexViewLoaded ----------
	function openEvergreenDex(speciesName, options) {
		if (speciesName && state.data && state.data.species[speciesName]) {
			state.tab = 'pokemon';
			state.species = speciesName;
		} else if (speciesName) {
			state.pendingSpecies = speciesName;
		}
		render();
		loadData().then(() => {
			if (state.pendingSpecies) {
				const match = state.data.speciesList.find((n) => norm(n) === norm(state.pendingSpecies));
				if (match) { state.tab = 'pokemon'; state.species = match; }
				state.pendingSpecies = null;
			}
			render();
		});
		if (!(options && options.activateTab === false) && typeof window.setMainPageView === 'function') {
			window.setMainPageView('dex');
		}
	}

	window.openEvergreenDex = openEvergreenDex;
	// Used by js/calc_ui/evergreen_map.js: shared data, the encounter view, and opening a location or item in the dex.
	window.evergreenDexApi = {
		loadData,
		locationHtml: (id, areaIdx, options) => locationHtml(id, areaIdx, options),
		foundAtHtml: (name) => foundAtHtml(name),
		itemFoundHtml: (name) => itemFoundHtml(name),
		iconImg: (name) => iconImg(name),
		itemIcon: (name) => itemIcon(name),
		openLocation(id, areaIdx) {
			state.tab = 'locations';
			state.location = id;
			state.areaIdx = areaIdx || 0;
			state.query = '';
			openEvergreenDex(null);
		},
		openItem(name) {
			state.tab = 'items';
			state.item = name;
			state.itemFilter = 'all';
			state.query = '';
			openEvergreenDex(null);
		}
	};
	window.ensureDexViewLoaded = () => openEvergreenDex(null, { activateTab: false });
})();
