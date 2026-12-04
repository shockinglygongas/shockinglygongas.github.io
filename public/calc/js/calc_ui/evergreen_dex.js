// Evergreen Pokédex: an in-page dex (Pokémon + Moves) that replaces the external dex iframe.
// Data comes from ./data/evergreen_dex.json (built from the ROM, Gongas's move sheet and the vanilla diff).
(function () {
	const ROOT_ID = 'evergreen-dex-root';
	const STAT_KEYS = [['hp', 'HP'], ['at', 'Attack'], ['df', 'Defense'], ['sa', 'Sp. Atk'], ['sd', 'Sp. Def'], ['sp', 'Speed']];
	const state = { data: null, loading: null, tab: 'pokemon', query: '', species: 'Bulbasaur', move: null, moveFilter: 'all', learnTab: 'learnset' };

	const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
	const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
	const spriteName = (name) => (typeof getLeftPokeSpriteName === 'function' ? getLeftPokeSpriteName(name) : String(name).toLowerCase().replace(/[ .’]/g, ''));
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
			state.loading = fetch('./data/evergreen_dex.json?v=2')
				.then((r) => r.json())
				.then((d) => {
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
		}
		return el;
	}

	// Gen 3 sprites and menu icons extracted from Evergreen's ROM (img/evergreen_sprites/{front,icons}/<norm name>.png).
	// Species without one fall back to the calc's other sprite sets.
	function spriteImg(name, cls) {
		const s = spriteName(name);
		return `<img class="${cls}" alt="" loading="lazy" src="./img/evergreen_sprites/front/${norm(name)}.png" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='./img/newhd/${s}.png'}else{this.onerror=null;this.src='./img/pokesprite/${s}.png'}">`;
	}

	function iconImg(name, cls) {
		return `<img${cls ? ` class="${cls}"` : ''} alt="" loading="lazy" src="./img/evergreen_sprites/icons/${norm(name)}.png" onerror="this.onerror=null;this.src='./img/pokesprite/${spriteName(name)}.png'">`;
	}

	// ---------- rendering ----------
	function render() {
		const el = root();
		if (!el) return;
		if (!state.data) {
			el.innerHTML = '<div class="egdex-loading">Loading Pokédex…</div>';
			return;
		}
		el.innerHTML = `
			<div class="egdex">
				<aside class="egdex-side">
					<div class="egdex-tabs" role="tablist">
						<button type="button" class="egdex-tab${state.tab === 'pokemon' ? ' active' : ''}" data-tab="pokemon">Pokémon</button>
						<button type="button" class="egdex-tab${state.tab === 'moves' ? ' active' : ''}" data-tab="moves">Moves</button>
					</div>
					<input type="search" class="egdex-search" placeholder="${state.tab === 'pokemon' ? 'Search Pokémon, type or ability' : 'Search moves or type'}" value="${esc(state.query)}" autocomplete="off">
					${state.tab === 'moves' ? `<div class="egdex-filter" role="group" aria-label="Filter moves">${[['all', 'All'], ['changed', 'Changed'], ['new', 'New']].map(([k, label]) =>
						`<button type="button" class="egdex-filter-btn${state.moveFilter === k ? ' active' : ''}" data-move-filter="${k}" aria-pressed="${state.moveFilter === k}">${label}</button>`).join('')}</div>` : ''}
					<div class="egdex-list">${state.tab === 'pokemon' ? speciesListHtml() : moveListHtml()}</div>
				</aside>
				<section class="egdex-main">${state.tab === 'pokemon' ? speciesHtml() : moveHtml()}</section>
			</div>`;
		const active = el.querySelector('.egdex-row.active');
		if (active) active.scrollIntoView({ block: 'nearest' });
	}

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
			const tag = status === 'new' ? '<span class="egdex-tag egdex-tag-new">New</span>' : status === 'changed' ? '<span class="egdex-tag egdex-tag-changed">Changed</span>' : '';
			return `<button type="button" class="egdex-row${n === state.move ? ' active' : ''}" data-move="${esc(n)}">
				<span class="egdex-row-name">${esc(n)} ${tag}</span>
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
			s.items.length ? ['Held Items', s.items.join(', ')] : null
		].filter(Boolean);
		const none = '<p class="egdex-muted">None</p>';
		// Egg moves are stored on the base form only, as in the games.
		const learn = {
			learnset: `<h4>Level-up</h4>${s.levelup.map(([l, m]) => moveRowHtml('Lv. ' + l, m)).join('') || none}`,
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
					<div class="egdex-changes"><h4>Changes from vanilla</h4>${s.changes.length ? `<ul>${s.changes.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : '<p class="egdex-muted">No stat, type or ability changes.</p>'}</div>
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
		const note = o.new ? '<p class="egdex-note">New move in Evergreen.</p>'
			: o.name ? `<p class="egdex-note">Replaces <strong>${esc(o.name)}</strong>. The "Vanilla" column shows ${esc(o.name)}.</p>` : '';
		const learners = (d.learnedBy[name] || []);
		return `
			<div class="egdex-move-detail">
				<h2>${esc(name)}</h2>
				${note}
				<table class="egdex-cmp">
					<thead><tr><th></th><th>Evergreen</th>${o.new ? '' : '<th>Vanilla</th>'}</tr></thead>
					<tbody>${rows.map(([k, now, was, changed]) => `<tr class="${changed ? 'changed' : ''}"><th>${k}</th><td>${now}</td>${o.new ? '' : `<td>${was}</td>`}</tr>`).join('')}</tbody>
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

	// ---------- events ----------
	function onClick(e) {
		const t = e.target.closest('button');
		if (!t) return;
		if (t.dataset.tab) {
			state.tab = t.dataset.tab;
			state.query = '';
		} else if (t.dataset.learn) {
			state.learnTab = t.dataset.learn;
		} else if (t.dataset.species) {
			state.tab = 'pokemon';
			state.species = t.dataset.species;
		} else if (t.dataset.moveFilter) {
			state.moveFilter = t.dataset.moveFilter;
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
	}

	function onInput(e) {
		if (e.target.matches('.egdex-search')) {
			state.query = e.target.value;
			const list = root().querySelector('.egdex-list');
			list.innerHTML = state.tab === 'pokemon' ? speciesListHtml() : moveListHtml();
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
	window.ensureDexViewLoaded = () => openEvergreenDex(null, { activateTab: false });
})();
