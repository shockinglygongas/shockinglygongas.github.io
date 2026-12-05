// Evergreen region map: click a route, town or dungeon to see its wild encounters.
// Each map is a 24x18 grid of 8x8 cells (data/evergreen_map.json, built from the ROM's own region map layout). A cell
// belongs to one route/town ("grid") and optionally to a dungeon drawn on top of it ("dungeon"), like the game's cursor.
// The encounter panel is rendered by the Pokédex (js/calc_ui/evergreen_dex.js, window.evergreenDexApi).
(function () {
	const ROOT_ID = 'evergreen-map-root';
	const NATIVE_W = 192, NATIVE_H = 144, CELL = 8;
	const state = { data: null, mapId: 'kanto', hover: null, selected: null, choices: [], areaIdx: 0, scale: 4 };

	const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
	const api = () => window.evergreenDexApi;
	const currentMap = () => state.data.maps.find((m) => m.id === state.mapId) || state.data.maps[0];

	function root() {
		let el = document.getElementById(ROOT_ID);
		if (!el) {
			const view = document.getElementById('map-view');
			if (!view) return null;
			el = document.createElement('div');
			el.id = ROOT_ID;
			view.appendChild(el);
			el.addEventListener('click', onClick);
		}
		return el;
	}

	// Location ids at a cell: the route/town first, then a dungeon on the same cell (if any). A location split into
	// child locations stands for its children (none at the moment: multi-part places like Pokémon Tower and the Safari
	// Zone are one location with area tabs).
	function cellIds(x, y) {
		const m = currentMap();
		if (x < 0 || y < 0 || x >= m.w || y >= m.h) return [];
		return [m.grid[y][x], m.dungeon[y][x]].filter((id, i, a) => id && a.indexOf(id) === i);
	}
	function idsAt(x, y) {
		return cellIds(x, y).flatMap((id) => (state.data.locations[id].children || []).length ? state.data.locations[id].children : [id]);
	}
	// The map cells of a location are its own, or its parent's for a part.
	const cellOwner = (id) => (state.data.locations[id] && state.data.locations[id].parent) || id;

	function pickScale(el) {
		// Whole-number scale so pixels stay square: as big as fits beside the panel, 2x-4x.
		const avail = (el.clientWidth || 1100) - 400;
		return Math.max(2, Math.min(4, Math.floor(avail / NATIVE_W)));
	}

	function render() {
		const el = root();
		if (!el) return;
		if (!state.data) {
			el.innerHTML = '<div class="egmap-loading">Loading map…</div>';
			return;
		}
		state.scale = pickScale(el);
		const m = currentMap();
		const w = NATIVE_W * state.scale, h = NATIVE_H * state.scale;
		el.innerHTML = `
			<div class="egmap">
				<div class="egmap-left">
					<div class="egmap-tabs" role="tablist" aria-label="Region">
						${state.data.maps.map((mp) => `<button type="button" class="egmap-tab${mp.id === m.id ? ' active' : ''}" data-map="${esc(mp.id)}" role="tab" aria-selected="${mp.id === m.id}">${esc(mp.name)}</button>`).join('')}
					</div>
					<div class="egmap-stage" style="width:${w}px;height:${h}px">
						<img class="egmap-img" src="./${esc(m.image)}" alt="${esc(m.name)} region map" width="${w}" height="${h}" draggable="false">
						<canvas class="egmap-overlay" width="${w}" height="${h}"></canvas>
						<div class="egmap-tip" hidden></div>
					</div>
				</div>
				<aside class="egmap-panel" aria-live="polite">${panelHtml()}</aside>
			</div>`;
		bindStage();
		draw();
	}

	function panelHtml() {
		if (!state.selected || !state.data.locations[state.selected]) {
			return '<div class="egmap-placeholder">Click a location on the map to see its wild Pokémon.</div>';
		}
		// A cell with a dungeon on a route offers both, e.g. "Route 2" and "Viridian Forest".
		const choices = state.choices.length > 1
			? `<div class="egdex-filter egmap-choices">${state.choices.map((id) => `<button type="button" class="egdex-filter-btn${id === state.selected ? ' active' : ''}" data-choose="${esc(id)}">${esc(state.data.locations[id].name)}</button>`).join('')}</div>`
			: '';
		return choices + api().locationHtml(state.selected, state.areaIdx, { dexButton: true });
	}

	function renderPanel() {
		const panel = root().querySelector('.egmap-panel');
		if (panel) panel.innerHTML = panelHtml();
	}

	// ---------- drawing: shade every cell of the hovered and selected locations ----------
	function draw() {
		const canvas = root().querySelector('.egmap-overlay');
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		const m = currentMap();
		const s = state.scale * CELL;
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		const hoverIds = state.hover ? idsAt(state.hover.x, state.hover.y) : [];
		const shade = (ids, fill, stroke) => {
			ids = ids.map(cellOwner);
			if (!ids.length) return;
			ctx.fillStyle = fill;
			ctx.strokeStyle = stroke;
			ctx.lineWidth = 2;
			for (let y = 0; y < m.h; y++) {
				for (let x = 0; x < m.w; x++) {
					if (ids.includes(m.grid[y][x]) || ids.includes(m.dungeon[y][x])) {
						ctx.fillRect(x * s, y * s, s, s);
						ctx.strokeRect(x * s + 1, y * s + 1, s - 2, s - 2);
					}
				}
			}
		};
		if (state.selected) shade([state.selected], 'rgba(179, 140, 255, 0.45)', 'rgba(110, 60, 220, 0.9)');
		shade(hoverIds.filter((id) => cellOwner(id) !== cellOwner(state.selected)), 'rgba(255, 255, 255, 0.35)', 'rgba(255, 255, 255, 0.85)');
	}

	// Name label that follows the pointer.
	function showTip(cell, px, py) {
		const tip = root().querySelector('.egmap-tip');
		if (!tip) return;
		const ids = cell ? cellIds(cell.x, cell.y) : [];
		if (!ids.length) { tip.hidden = true; return; }
		tip.textContent = ids.map((id) => state.data.locations[id].name).join(' · ');
		tip.hidden = false;
		const stage = root().querySelector('.egmap-stage');
		const left = Math.min(px + 14, stage.clientWidth - tip.offsetWidth - 4);
		const top = py + 18 + tip.offsetHeight > stage.clientHeight ? py - tip.offsetHeight - 10 : py + 18;
		tip.style.left = `${Math.max(4, left)}px`;
		tip.style.top = `${Math.max(4, top)}px`;
	}

	// ---------- input ----------
	function cellFromEvent(e) {
		const img = root().querySelector('.egmap-img');
		const rect = img.getBoundingClientRect();
		const s = rect.width / NATIVE_W;
		const px = e.clientX - rect.left, py = e.clientY - rect.top;
		return { x: Math.floor(px / s / CELL), y: Math.floor(py / s / CELL), px, py };
	}

	function select(cell) {
		const ids = idsAt(cell.x, cell.y);
		if (!ids.length) return;
		state.choices = ids;
		state.selected = ids[0];
		state.areaIdx = 0;
		renderPanel();
		draw();
	}

	function bindStage() {
		const stage = root().querySelector('.egmap-stage');
		stage.addEventListener('pointermove', (e) => {
			const c = cellFromEvent(e);
			if (!state.hover || state.hover.x !== c.x || state.hover.y !== c.y) {
				state.hover = { x: c.x, y: c.y };
				draw();
			}
			showTip(c, c.px, c.py);
			stage.style.cursor = idsAt(c.x, c.y).length ? 'pointer' : 'default';
		});
		stage.addEventListener('pointerleave', () => {
			state.hover = null;
			showTip(null);
			draw();
		});
		stage.addEventListener('click', (e) => select(cellFromEvent(e)));
	}

	function onClick(e) {
		const t = e.target.closest('button');
		if (!t) return;
		if (t.dataset.map) {
			state.mapId = t.dataset.map;
			state.hover = null;
			render();
		} else if (t.dataset.choose) {
			state.selected = t.dataset.choose;
			state.areaIdx = 0;
			renderPanel();
			draw();
		} else if (t.dataset.area) {
			state.areaIdx = Number(t.dataset.area);
			renderPanel();
		} else if (t.dataset.species) {
			if (typeof window.openEvergreenDex === 'function') window.openEvergreenDex(t.dataset.species);
		} else if (t.dataset.openDexLocation) {
			api().openLocation(t.dataset.openDexLocation, state.areaIdx);
		}
	}

	function load() {
		return api().loadData().then((d) => { state.data = d; });
	}

	// main_nav.js calls this when the Map tab opens.
	window.ensureMapViewLoaded = function () {
		render();
		load().then(render);
	};

	// "View on map" from the Pokédex: switch to the location's map and select it.
	window.openEvergreenMap = function (locationId) {
		load().then(() => {
			const loc = state.data.locations[locationId];
			if (loc) {
				state.mapId = loc.map;
				state.selected = locationId;
				const parent = loc.parent && state.data.locations[loc.parent];
				state.choices = parent ? parent.children : [locationId];
				state.areaIdx = 0;
			}
			if (typeof window.setMainPageView === 'function') window.setMainPageView('map');
			else render();
		});
	};

	let resizeTimer = null;
	window.addEventListener('resize', () => {
		clearTimeout(resizeTimer);
		resizeTimer = setTimeout(() => {
			const el = document.getElementById(ROOT_ID);
			if (el && state.data && el.offsetParent !== null && pickScale(el) !== state.scale) render();
		}, 150);
	});
})();
