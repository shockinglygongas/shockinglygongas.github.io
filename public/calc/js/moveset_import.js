// Filled from the calc data's move/ability/item_replacements (initialize.js).
moveChanges = {}
abilityChanges = {}
itemChanges = {}

if(typeof CHANGES === 'undefined') {

} else {
	moveChanges["NONE"] = CHANGES
}

function resolveTitleChangeMap(changeMap, title) {
	if (!changeMap) {
		return null
	}
	return changeMap[title] || null
}

function getMoveChangesForTitle(title) {
	return resolveTitleChangeMap(moveChanges, title || TITLE) || {}
}

var pendingShowdownImportOptions = null;

function looksLikeSaveReaderShowdownText(showdownText) {
	var text = String(showdownText || "");
	return /^Met:\s*/mi.test(text) || /^Egg:\s*Yes\s*$/mi.test(text) || /^Ability Slot:\s*/mi.test(text);
}

function getShowdownImportOptions(showdownText, explicitOptions) {
	var options = {};
	if (pendingShowdownImportOptions && typeof pendingShowdownImportOptions === "object") {
		options = Object.assign(options, pendingShowdownImportOptions);
		pendingShowdownImportOptions = null;
	}
	if (explicitOptions && typeof explicitOptions === "object") {
		options = Object.assign(options, explicitOptions);
	}
	if (typeof options.applyRomReplacements === "undefined") {
		options.applyRomReplacements = looksLikeSaveReaderShowdownText(showdownText) || hasLoadedMoveReplacements();
	}
	return options;
}

function hasLoadedMoveReplacements() {
	if (typeof backup_data === "undefined" || !backup_data || !backup_data.move_replacements) {
		return false;
	}

	return Object.keys(backup_data.move_replacements).length > 0;
}

function shouldApplyImportRomReplacements(importOptions) {
	if (typeof importOptions === "undefined" || importOptions === null) {
		return true;
	}
	return !!importOptions.applyRomReplacements;
}

function getNamedReplacement(replacements, name) {
	if (!replacements || typeof replacements !== "object" || !name) {
		return null
	}

	if (Object.prototype.hasOwnProperty.call(replacements, name)) {
		return replacements[name]
	}

	var nameId = cleanString(name)
	if (Object.prototype.hasOwnProperty.call(replacements, nameId)) {
		return replacements[nameId]
	}

	for (var replacementKey in replacements) {
		if (cleanString(replacementKey) === nameId) {
			return replacements[replacementKey]
		}
	}

	return null
}

function canonicalizeImportedMoveReplacement(move) {
	if (!move) {
		return move
	}

	var moveName = String(move).trim()
	var resolvedMoveName = resolveImportedMoveNameFromDex(moveName)

	if (resolvedMoveName) {
		return resolvedMoveName
	}

	return moveName
}

function resolveImportedMoveNameFromDex(move) {
	if (!move) {
		return null
	}

	var moveName = String(move).trim()
	if (!moveName) {
		return null
	}

	var genMovesById = (typeof MOVES_BY_ID !== "undefined" && MOVES_BY_ID && MOVES_BY_ID[gen]) ? MOVES_BY_ID[gen] : null
	if (!genMovesById) {
		return moveName
	}

	if (genMovesById[moveName] && genMovesById[moveName].name) {
		return genMovesById[moveName].name
	}

	var moveId = cleanString(moveName)
	if (moveId && genMovesById[moveId] && genMovesById[moveId].name) {
		return genMovesById[moveId].name
	}

	return null
}

function normalizeImportedMoveName(move, importOptions) {
	if (shouldApplyImportRomReplacements(importOptions)) {
		var titleMoveChanges = getMoveChangesForTitle(TITLE)
		var titleReplacement = getNamedReplacement(titleMoveChanges, move)
		if (titleReplacement) {
			move = canonicalizeImportedMoveReplacement(titleReplacement)
		}

		if (typeof backup_data !== "undefined" && backup_data && backup_data["move_replacements"]) {
			let backupReplacement = getNamedReplacement(backup_data["move_replacements"], move)
			if (backupReplacement) {
				move = canonicalizeImportedMoveReplacement(backupReplacement)
			}
		}
	}

	move = move.replace("HP ", "Hidden Power")

	// "Vice Grip" is a common misspelling of the canonical move name.
	if (cleanString(move) === "vicegrip") {
		move = "Vise Grip"
	}

	return resolveImportedMoveNameFromDex(move);
}

function placeBsBtn() {
	var importBtn = "<button id='import' class='bs-btn bs-btn-default'>Import</button>";
	$("#import-1_wrapper").append(importBtn);
	if (window.customOpponentTeams && window.customOpponentTeams.isEnabled()) {
		$("#import-1_wrapper").append("<button type='button' id='import-right' class='bs-btn bs-btn-default'>Import Right Side</button>");
	}

	$("#import.bs-btn").click(function () {
		var pokes = document.getElementsByClassName("import-team-text")[0].value;
		var name = document.getElementsByClassName("import-name-text")[0].value.trim() === "" ? "Custom Set" : document.getElementsByClassName("import-name-text")[0].value;
		addSets(pokes, name, getShowdownImportOptions(pokes));
	});
}

function ExportPokemon(pokeInfo, exportOptions) {
	exportOptions = exportOptions || {};
	var pokemon = createPokemon(pokeInfo);
	var canonicalStatus = typeof normalizeStoredStatus === "function" ? normalizeStoredStatus(pokeInfo.find(".status").val()) : "Healthy";
	var shouldIncludeStatus = exportOptions.includeStatus !== false;
	var EV_counter = 0;
	var finalText = "";
	finalText = pokemon.name + (pokemon.item ? " @ " + pokemon.item : "") + "\n";
	finalText += "Level: " + pokemon.level + "\n";
	finalText += pokemon.nature && gen > 2 ? pokemon.nature + " Nature" + "\n" : "";
	finalText += pokemon.ability ? "Ability: " + pokemon.ability + "\n" : "";
	if (gen > 2) {
		var EVs_Array = [];
		for (var stat in pokemon.evs) {
			var ev = pokemon.evs[stat] ? pokemon.evs[stat] : 0;
			if (ev > 0) {
				EVs_Array.push(ev + " " + calc.Stats.displayStat(stat));
			}
			EV_counter += ev;
			if (EV_counter > 510) break;
		}
		if (EVs_Array.length > 0) {
			finalText += "EVs: ";
			finalText += serialize(EVs_Array, " / ");
			finalText += "\n";
		}
	}

	var IVs_Array = [];
	for (var stat in pokemon.ivs) {
		var iv = pokemon.ivs[stat] ? pokemon.ivs[stat] : 0;
		if (iv < 31) {
			IVs_Array.push(iv + " " + calc.Stats.displayStat(stat));
		}
	}
	if (IVs_Array.length > 0) {
		finalText += "IVs: ";
		finalText += serialize(IVs_Array, " / ");
		finalText += "\n";
	}
	if (shouldIncludeStatus && canonicalStatus !== "Healthy") {
		finalText += "Status: " + canonicalStatus + "\n";
	}

	for (var i = 0; i < 4; i++) {
		var moveName = pokemon.moves[i].name;
		if (moveName !== "(No Move)") {
			finalText += "- " + moveName + "\n";
		}
	}
	finalText = finalText.trim();
	$("textarea.import-team-text").val(finalText);
}

function getExportStatValue(valuesByStat, statKeys, fallbackValue) {
	if (!valuesByStat || typeof valuesByStat !== "object") {
		return fallbackValue;
	}

	for (var keyIndex = 0; keyIndex < statKeys.length; keyIndex++) {
		var rawValue = valuesByStat[statKeys[keyIndex]];
		if (rawValue === undefined || rawValue === null || rawValue === "") {
			continue;
		}

		var numericValue = Number(rawValue);
		return Number.isFinite(numericValue) ? numericValue : fallbackValue;
	}

	return fallbackValue;
}

function buildShowdownExportText(speciesName, setData) {
	if (!setData || typeof setData !== "object") {
		return "";
	}

	var canonicalStatus = typeof normalizeStoredStatus === "function" ? normalizeStoredStatus(setData.status) : "Healthy";
	var nickname = String(setData.nn || "").trim();
	var gender = String(setData.gender || "").trim().toUpperCase();
	var item = String(setData.item || "").trim();
	var header = nickname && nickname !== speciesName ? nickname + " (" + speciesName + ")" : speciesName;
	var lines = [];
	var evParts = [];
	var ivParts = [];
	var statConfig = [
		{ keys: ["hp"], label: "HP" },
		{ keys: ["atk", "at"], label: "Atk" },
		{ keys: ["def", "df"], label: "Def" },
		{ keys: ["spa", "sa"], label: "SpA" },
		{ keys: ["spd", "sd"], label: "SpD" },
		{ keys: ["spe", "sp"], label: "Spe" }
	];

	if (gender === "M" || gender === "F") {
		header += " (" + gender + ")";
	}
	if (item) {
		header += " @ " + item;
	}
	lines.push(header);
	lines.push("Level: " + getExportStatValue({ level: setData.level }, ["level"], 100));

	if (setData.nature) {
		lines.push(String(setData.nature).trim() + " Nature");
	}
	if (setData.ability) {
		lines.push("Ability: " + String(setData.ability).trim());
	}

	for (var statIndex = 0; statIndex < statConfig.length; statIndex++) {
		var statInfo = statConfig[statIndex];
		var evValue = getExportStatValue(setData.evs, statInfo.keys, 0);
		var ivValue = getExportStatValue(setData.ivs, statInfo.keys, 31);
		if (evValue > 0) {
			evParts.push(evValue + " " + statInfo.label);
		}
		if (ivValue < 31) {
			ivParts.push(ivValue + " " + statInfo.label);
		}
	}

	if (evParts.length) {
		lines.push("EVs: " + serialize(evParts, " / "));
	}
	if (ivParts.length) {
		lines.push("IVs: " + serialize(ivParts, " / "));
	}
	if (canonicalStatus !== "Healthy") {
		lines.push("Status: " + canonicalStatus);
	}

	var moves = Array.isArray(setData.moves) ? setData.moves : [];
	for (var moveIndex = 0; moveIndex < moves.length; moveIndex++) {
		var moveName = String(moves[moveIndex] || "").trim();
		if (!moveName || moveName === "(No Move)") {
			continue;
		}
		lines.push("- " + moveName);
	}

	if (setData.met) {
		lines.push("Met: " + String(setData.met).trim());
	}

	return lines.join("\n").trim();
}

function exportAllCustomSets() {
	var customsets = getStoredCustomSets();
	var speciesNames = Object.keys(customsets || {}).sort();
	var exportedSets = [];

	for (var speciesIndex = 0; speciesIndex < speciesNames.length; speciesIndex++) {
		var speciesName = speciesNames[speciesIndex];
		var myBoxSet = customsets[speciesName] && customsets[speciesName]["My Box"];
		var exportedText = buildShowdownExportText(speciesName, myBoxSet);
		if (!exportedText) {
			continue;
		}
		exportedSets.push(exportedText);
	}

	$("textarea.import-team-text").val(exportedSets.join("\n\n"));
}

$("#exportAllL").click(function () {
	exportAllCustomSets();
});

$("#exportL").click(function () {
	ExportPokemon($("#p1"));
});

$('#save-pok').click(function () {
	var updatedWritableSave = false;
	if (typeof hasWritableDsSaveForCurrentSelection === "function" && hasWritableDsSaveForCurrentSelection()) {
		updatedWritableSave = updatePartyPKMN() === true;
	}

	ExportPokemon($("#p1"), { includeStatus: typeof rememberHpStatusEnabled === "function" ? rememberHpStatusEnabled() : true });
	$('#import').click()
	$(this).text("Saved!")

	if (updatedWritableSave && typeof addSaveBtn === "function") {
		addSaveBtn()
	}

	$('.import-team-text').val("")
	displayParty()
	
	setTimeout(function() {
		$('#save-pok').text("Save")
	}, 500)
})

$("#exportR").click(function () {
	ExportPokemon($("#p2"));
});

function serialize(array, separator) {
	var text = "";
	for (var i = 0; i < array.length; i++) {
		if (i < array.length - 1) {
			text += array[i] + separator;
		} else {
			text += array[i];
		}
	}
	return text;
}

function getAbility(row, species=false) {
	var ability = row[1] ? row[1].trim() : '';
	if (calc.ABILITIES[8].indexOf(ability) !== -1) {

		if (abilityChanges[TITLE] && abilityChanges[TITLE][ability]) {
			console.log(abilityChanges[TITLE][ability])
			return abilityChanges[TITLE][ability] || ABILITIES_BY_ID[gen][abilityChanges[TITLE][ability]].name
		}
		return ability;
	} 
}

function statToLegacyStat(stat) {
	switch (stat) {
	case 'hp':
		return "hp";
	case 'atk':
		return "at";
	case 'def':
		return "df";
	case 'spa':
		if (settings.damageGen == 1) {
			return "sl";
		}
		return "sa";
	case 'spd':
		return "sd";
	case 'spe':
		return "sp";
	}
}

function getStats(currentPoke, rows, offset, importOptions) {
	currentPoke.nature = "Serious";
	currentPoke.status = "Healthy";
	currentPoke.isEgg = false;
	var currentEV;
	var currentIV;
	var currentAbility;
	var currentNature;
	var natureIsSet = false
	currentPoke.level = 100;
	for (var x = offset; x < offset + 8; x++) {
		if (isImportedSetBoundaryLine(rows, x, offset, importOptions)) {
			break;
		}
		var currentRow = rows[x] ? rows[x].split(/[/:]/) : '';
		var evs = {};
		var ivs = {};
		var ev;
		var j;

		switch (currentRow[0]) {
		case 'Level':
			var levelValue = currentRow[1] ? currentRow[1].trim() : "";
			var expMatch = levelValue.match(/^(\d+)\s+EXP$/);
			if (expMatch) {
				var expValue = parseInt(expMatch[1], 10);
				var resolvedLevel = resolveSavLevelFromExperience(currentPoke.name, expValue);
				if (Number.isFinite(resolvedLevel)) {
					currentPoke.level = resolvedLevel;
				} else {
					console.warn("Failed to resolve EXP-based level for species:", currentPoke.name, "EXP:", expValue);
					currentPoke.level = 1;
				}
				break;
			}
			currentPoke.level = parseInt(levelValue);
			break;
		case 'Ability Slot':
			currentPoke.abilitySlotId = parseInt(currentRow[1]);
			break;
		case 'Egg':
			currentPoke.isEgg = String(currentRow[1] || "").trim().toLowerCase() === "yes";
			break;
		case 'EVs':
			for (j = 1; j < currentRow.length; j++) {
				currentEV = currentRow[j].trim().split(" ");
				currentEV[1] = statToLegacyStat(currentEV[1].toLowerCase());
				evs[currentEV[1]] = parseInt(currentEV[0]);
			}
			currentPoke.evs = evs;
			break;
		case 'IVs':
			for (j = 1; j < currentRow.length; j++) {
				currentIV = currentRow[j].trim().split(" ");
				currentIV[1] = statToLegacyStat(currentIV[1].toLowerCase());
				ivs[currentIV[1]] = parseInt(currentIV[0]);
			}
			currentPoke.ivs = ivs;
			break;
		case 'Status':
			currentPoke.status = typeof normalizeStoredStatus === "function" ? normalizeStoredStatus(currentRow[1]) : "Healthy";
			break;

		}
		currentAbility = rows[x] ? rows[x].trim().split(":") : '';
		if (currentAbility[0] == "Ability") {
			currentPoke.ability = currentAbility[1].trim();
			
			if (abilityChanges[TITLE] && (abilityChanges[TITLE][cleanString(currentPoke.ability)] || abilityChanges[TITLE][currentPoke.ability])) {
				currentPoke.ability = abilityChanges[TITLE][currentPoke.ability] || ABILITIES_BY_ID[gen][abilityChanges[TITLE][cleanString(currentPoke.ability)]].name
			}
		}

		currentNature = rows[x] ? rows[x].trim().split(" ") : '';
		if (currentNature[1] == "Nature" && !natureIsSet) {
			currentPoke.nature = currentNature[0];
			natureIsSet = true
		}
	}
	return currentPoke;
}

function isInt(value) {
  return !isNaN(value) && 
         parseInt(Number(value)) == value && 
         !isNaN(parseInt(value, 10));
}

function getItem(currentRow, j) {
	for (;j < currentRow.length; j++) {
		var item = currentRow[j].trim();
		let itemId = cleanString(item);

		item = item.replace("’", "'");
		if (calc.ITEMS[8].indexOf(item) != -1 || (typeof EVERGREEN_EXTRA_ITEMS !== "undefined" && EVERGREEN_EXTRA_ITEMS.indexOf(item) != -1)) {
			if (itemChanges[TITLE] && itemChanges[TITLE][itemId]) {
				return ITEMS_BY_ID[gen][itemChanges[TITLE][itemId]].name
			}
			return item;
		}
	}
}

function extractGenderFromImportHeader(headerLine) {
	var result = {
		header: headerLine,
		gender: undefined,
	};
	if (!headerLine) {
		return result;
	}

	result.header = headerLine.replace(/[\s\u00A0]+\(([MFN])\)(?=[\s\u00A0]*(?:@|$))/i, function(match, gender) {
		result.gender = String(gender || "").toUpperCase();
		return "";
	});
	return result;
}

function isRadicalRedImportContext(importOptions) {
	if (/radical\s*red/i.test(String(TITLE))) {
		return true;
	}
	if (importOptions && /radical\s*red/i.test(String(importOptions.title || importOptions.gameTitle || importOptions.romTitle || ""))) {
		return true;
	}
	return false;
}

function resolveRadicalRedGenderedSpeciesName(speciesName, gender, importOptions) {
	if (!isRadicalRedImportContext(importOptions)) {
		return speciesName;
	}

	if (
		speciesName === "Jellicent" &&
		String(gender || "").toUpperCase() === "F" &&
		typeof calc !== "undefined" &&
		calc.SPECIES &&
		calc.SPECIES[8] &&
		calc.SPECIES[8]["Jellicent-F"] !== undefined
	) {
		return "Jellicent-F";
	}

	return speciesName;
}

function getImportedSpeciesMatchesFromHeader(headerLine, importOptions) {
	var headerInfo = extractGenderFromImportHeader(headerLine);
	var currentRow = headerInfo.header.split(/[()@]/);
	var speciesParts = headerInfo.header.split("@")[0].split(/[()]/);
	var matches = [];
	var importSpecies = settings.blankDevMode ? pokedex : calc.SPECIES[8];

	for (var i = 0; i < speciesParts.length; i++) {
		var rawCandidate = speciesParts[i].trim();
		if (!rawCandidate) {
			continue;
		}
		if (i > 0 && /^[MFN]$/i.test(rawCandidate)) {
			continue;
		}
		var candidate = checkExeptions(rawCandidate, importOptions);
		candidate = resolveRadicalRedGenderedSpeciesName(candidate, headerInfo.gender, importOptions);
		if (importSpecies[candidate] !== undefined) {
			matches.push({
				index: i,
				speciesName: candidate,
				rawName: rawCandidate
			});
		}
	}

	return {
		headerInfo: headerInfo,
		parts: currentRow,
		matches: matches
	};
}

function findImportedSpeciesMatchFromHeader(headerLine, importOptions) {
	var parsedHeader = getImportedSpeciesMatchesFromHeader(headerLine, importOptions);
	var eggCandidate = null;
	var firstNonEggCandidate = null;
	var lastParenthesizedNonEggCandidate = null;

	for (var i = 0; i < parsedHeader.matches.length; i++) {
		var match = parsedHeader.matches[i];
		if (match.speciesName === "Egg" || match.speciesName === "Bad Egg") {
			if (!eggCandidate) {
				eggCandidate = match;
			}
			continue;
		}
		if (!firstNonEggCandidate) {
			firstNonEggCandidate = match;
		}
		if (match.index > 0) {
			lastParenthesizedNonEggCandidate = match;
		}
	}

	return {
		headerInfo: parsedHeader.headerInfo,
		parts: parsedHeader.parts,
		match: lastParenthesizedNonEggCandidate || firstNonEggCandidate || eggCandidate
	};
}

function findImportedSpeciesNameFromHeader(headerLine, importOptions) {
	var speciesMatch = findImportedSpeciesMatchFromHeader(headerLine, importOptions);
	return speciesMatch.match ? speciesMatch.match.speciesName : null;
}

function isImportedSetBoundaryLine(rows, rowIndex, firstDataRowIndex, importOptions) {
	if (!Array.isArray(rows) || rowIndex <= firstDataRowIndex || !rows[rowIndex]) {
		return false;
	}

	var trimmed = String(rows[rowIndex] || "").trim();
	if (!trimmed) {
		return false;
	}

	if (
		trimmed[0] == "-" ||
		trimmed.indexOf("Level:") === 0 ||
		trimmed.indexOf("Ability:") === 0 ||
		trimmed.indexOf("Ability Slot:") === 0 ||
		trimmed.indexOf("EVs:") === 0 ||
		trimmed.indexOf("IVs:") === 0 ||
		trimmed.indexOf("Status:") === 0 ||
		trimmed.indexOf("Met:") === 0 ||
		trimmed.indexOf("TID:") === 0 ||
		trimmed.indexOf("Egg:") === 0 ||
		/\sNature$/i.test(trimmed)
	) {
		return false;
	}

	return Boolean(findImportedSpeciesNameFromHeader(trimmed, importOptions));
}

function getMoves(currentPoke, rows, offset, importOptions) {
	var movesFound = false;
	var moves = [];
	for (var x = offset; x < offset + 12; x++) {
		if (rows[x]) {
			if (rows[x][0] == "-") {
				movesFound = true;
					var move = rows[x].substr(2, rows[x].length - 2).replace("[", "").replace("]", "").replace("  ", "");

					if (move) {
						move = normalizeImportedMoveName(move, importOptions)

				}

				

				if (typeof rows[x + 1] != "undefined" && rows[x + 1][0] == "M") {
					currentPoke.met = rows[x + 1].substr(5, rows[x + 1].length)
				}

				if (move) {
					moves.push(move);
				}
			} else {
				if (movesFound == true) {
					break;
				}
			}
		}
	}
	currentPoke.moves = moves;
	return currentPoke;
}

function cloneImportedSetData(setData) {
	if (!setData || typeof setData !== "object") {
		return {};
	}

	if (typeof structuredClone === "function") {
		return structuredClone(setData);
	}

	return JSON.parse(JSON.stringify(setData));
}

function getStoredCustomSets() {
	if (!localStorage.customsets) {
		return {};
	}

	try {
		return JSON.parse(localStorage.customsets);
	} catch (_error) {
		return {};
	}
}

function createBoxImportBatchId() {
	return String(Date.now()) + "-" + Math.random().toString(36).slice(2, 8);
}

function rememberLatestBoxImportBatchId(batchId) {
	if (!batchId) {
		return;
	}
	localStorage.latestBoxImportBatchId = String(batchId);
}

function isMegaSpeciesName(speciesName) {
	return typeof speciesName === "string" && speciesName.includes("-Mega");
}

function getMegaBaseSpeciesName(speciesName) {
	if (!speciesName) {
		return speciesName;
	}

	var species = pokedex[speciesName];
	return species && species.baseSpecies ? species.baseSpecies : speciesName;
}

function getMegaCandidateFormes(baseSpeciesName) {
	var species = pokedex[baseSpeciesName];
	if (!species || !Array.isArray(species.otherFormes)) {
		return [];
	}

	return species.otherFormes.filter(function(formeName) {
		return isMegaSpeciesName(formeName) && pokedex[formeName];
	});
}

function getMegaStoneMap() {
	if (typeof calc !== "undefined" && calc && calc.MEGA_STONES) {
		return calc.MEGA_STONES;
	}
	if (typeof exports !== "undefined" && exports && exports.MEGA_STONES) {
		return exports.MEGA_STONES;
	}
	return {};
}

function getMegaItemSuffix(itemName) {
	if (typeof itemName !== "string") {
		return "";
	}

	var match = itemName.match(/(?:\s|-)(X|Y|O|D|Z)$/i);
	return match ? match[1].toUpperCase() : "";
}

function getItemMatchedMegaFormes(baseSpeciesName, heldItem) {
	var candidateFormes = getMegaCandidateFormes(baseSpeciesName);
	if (!heldItem || !candidateFormes.length) {
		return [];
	}

	var mappedSpecies = getMegaStoneMap()[heldItem];
	if (!mappedSpecies) {
		return [];
	}

	if (candidateFormes.includes(mappedSpecies)) {
		return [mappedSpecies];
	}

	if (candidateFormes.length === 1 && mappedSpecies === baseSpeciesName) {
		return [candidateFormes[0]];
	}

	if (mappedSpecies !== baseSpeciesName) {
		var directMatches = candidateFormes.filter(function(formeName) {
			return formeName.indexOf(mappedSpecies) === 0;
		});
		if (directMatches.length) {
			return directMatches;
		}
	}

	var suffix = getMegaItemSuffix(heldItem);
	if (!suffix) {
		return [];
	}

	return candidateFormes.filter(function(formeName) {
		return formeName.endsWith("-" + suffix);
	});
}

function hasBackupDataSpecies(speciesName) {
	if (typeof backup_data === "undefined" || !backup_data || !speciesName) {
		return false;
	}

	var speciesId = typeof cleanString === "function"
		? cleanString(speciesName)
		: String(speciesName).replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
	var speciesMaps = [backup_data.poks, backup_data.formatted_sets];

	for (var i = 0; i < speciesMaps.length; i++) {
		var speciesMap = speciesMaps[i];
		if (speciesMap && (speciesMap[speciesName] || speciesMap[speciesId])) {
			return true;
		}
	}

	return false;
}

function shouldAutoImportMegaForme(megaSpeciesName) {
	if (!megaSpeciesName) {
		return false;
	}

	if (typeof backup_data !== "undefined" && backup_data && (backup_data.poks || backup_data.formatted_sets)) {
		return hasBackupDataSpecies(megaSpeciesName);
	}

	if (typeof ZA_PATCH !== "undefined" && ZA_PATCH && ZA_PATCH[megaSpeciesName]) {
		return false;
	}

	return true;
}

function getAutoImportMegaFormes(baseSpeciesName) {
	return getMegaCandidateFormes(baseSpeciesName).filter(function(formeName) {
		return shouldAutoImportMegaForme(formeName);
	});
}

function getMegaPrimaryAbility(megaSpeciesName, fallbackAbility) {
	var megaSpecies = pokedex[megaSpeciesName];
	if (!megaSpecies || !megaSpecies.abilities) {
		return fallbackAbility;
	}

	return megaSpecies.abilities[0] ||
		megaSpecies.abilities["0"] ||
		Object.values(megaSpecies.abilities)[0] ||
		fallbackAbility;
}

function getDerivedMegaAbility(baseSetData, megaSpeciesName, baseSpeciesName) {
	return getMegaPrimaryAbility(megaSpeciesName, baseSetData && baseSetData.ability);
}

function buildDerivedMegaSet(baseSetData, megaSpeciesName, baseSpeciesName) {
	var megaSet = cloneImportedSetData(baseSetData);
	megaSet.ability = getDerivedMegaAbility(baseSetData, megaSpeciesName, baseSpeciesName);
	megaSet.megaImportMode = "auto";
	megaSet.megaBaseSpecies = baseSpeciesName;
	return megaSet;
}

function removeAutoImportedMega(customsets, megaSpeciesName, force) {
	if (!customsets[megaSpeciesName] || !customsets[megaSpeciesName]["My Box"]) {
		return;
	}

	if (!force && customsets[megaSpeciesName]["My Box"].megaImportMode !== "auto") {
		return;
	}

	delete customsets[megaSpeciesName]["My Box"];
	if (Object.keys(customsets[megaSpeciesName]).length === 0) {
		delete customsets[megaSpeciesName];
	}
}

function reconcileMegaImports(importedRows, customsets) {
	if (!Array.isArray(importedRows) || !importedRows.length || !customsets) {
		return customsets;
	}

	var touchedBaseSpecies = [];
	var shouldDeriveMegas = Boolean(settings && settings.damageGen >= 6);
	var autoImportAllMegas = shouldDeriveMegas && localStorage.autoImportMegas == "1";

	for (var i = 0; i < importedRows.length; i++) {
		var importedRow = importedRows[i];
		if (!importedRow || !importedRow.speciesName) {
			continue;
		}

		if (isMegaSpeciesName(importedRow.speciesName)) {
			var explicitMegaSet = customsets[importedRow.speciesName] && customsets[importedRow.speciesName]["My Box"];
			if (explicitMegaSet) {
				explicitMegaSet.megaImportMode = "explicit";
				explicitMegaSet.megaBaseSpecies = getMegaBaseSpeciesName(importedRow.speciesName);
			}
			continue;
		}

		if (!touchedBaseSpecies.includes(importedRow.speciesName)) {
			touchedBaseSpecies.push(importedRow.speciesName);
		}
	}

	for (var baseIndex = 0; baseIndex < touchedBaseSpecies.length; baseIndex++) {
		var baseSpeciesName = touchedBaseSpecies[baseIndex];
		var baseSet = customsets[baseSpeciesName] && customsets[baseSpeciesName]["My Box"];
		var eligibleMegas = [];
		var baseFamilyMarkedDead = typeof window.isSpeciesFamilyMarkedDead === "function"
			? window.isSpeciesFamilyMarkedDead(baseSpeciesName)
			: false;

		if (shouldDeriveMegas && baseSet && !baseFamilyMarkedDead) {
			eligibleMegas = autoImportAllMegas
				? getAutoImportMegaFormes(baseSpeciesName)
				: getItemMatchedMegaFormes(baseSpeciesName, baseSet.item);
		}

		var eligibleMegaMap = {};
		for (var megaIdx = 0; megaIdx < eligibleMegas.length; megaIdx++) {
			eligibleMegaMap[eligibleMegas[megaIdx]] = true;
		}

		var megaCandidates = getMegaCandidateFormes(baseSpeciesName);
		for (var candidateIdx = 0; candidateIdx < megaCandidates.length; candidateIdx++) {
			var megaSpeciesName = megaCandidates[candidateIdx];
			var existingMegaSet = customsets[megaSpeciesName] && customsets[megaSpeciesName]["My Box"];

			if (!eligibleMegaMap[megaSpeciesName]) {
				if (
					existingMegaSet &&
					existingMegaSet.megaImportMode === "auto" && existingMegaSet.megaBaseSpecies === baseSpeciesName
				) {
					removeAutoImportedMega(customsets, megaSpeciesName, false);
				}
				continue;
			}

			if (existingMegaSet && existingMegaSet.megaImportMode === "explicit") {
				continue;
			}

			if (!customsets[megaSpeciesName]) {
				customsets[megaSpeciesName] = {};
			}
			customsets[megaSpeciesName]["My Box"] = buildDerivedMegaSet(baseSet, megaSpeciesName, baseSpeciesName);
		}
	}

	return customsets;
}

function buildDexObject(poke, importOptions) {
	var dexObject = {};
	var speciesName = poke.name;

	if (shouldApplyImportRomReplacements(importOptions) && typeof npoint_data.poks_replacements != "undefined") {
		if (typeof pokChanges === "undefined") {
			pokChanges = {};
		}

		pokChanges[TITLE] = npoint_data.poks_replacements;

		if (pokChanges[TITLE] && pokChanges[TITLE][speciesName]) {
			speciesName = pokChanges[TITLE][speciesName];
		}
	}

	if (poke.ability !== undefined) {
		dexObject.ability = poke.ability;
	}
	if (poke.gender !== undefined) {
		dexObject.gender = poke.gender;
	}

	if (isInt(poke.ability)) {
		
	}

	dexObject.level = poke.level;
	dexObject.evs = poke.evs;
	dexObject.ivs = poke.ivs;
	dexObject.moves = poke.moves;
	dexObject.nature = poke.nature;
	dexObject.item = poke.item;
	dexObject.nn = poke.nn;
	dexObject.status = typeof normalizeStoredStatus === "function" ? normalizeStoredStatus(poke.status) : "Healthy";
	dexObject.isCustomSet = poke.isCustomSet;

	if (typeof poke["met"] != "undefined") {
		dexObject.met = poke["met"];
	}

	if (poke.boxImportBatchId) {
		dexObject.boxImportBatchId = String(poke.boxImportBatchId);
	}

	if (poke.isEgg) {
		dexObject.isEgg = true;
	}

	if (Number.isInteger(poke.abilitySlotId)) {
		dexObject.abilitySlotId = poke.abilitySlotId;
	}
	if (Number.isInteger(poke.abilityIndex)) {
		dexObject.abilityIndex = poke.abilityIndex;
	}
	if (Number.isFinite(Number(poke.trainerIdSecret))) {
		dexObject.trainerIdSecret = Number(poke.trainerIdSecret);
	}

	return {
		speciesName: speciesName,
		dexObject: dexObject
	};
}

function upsertImportedSet(customsets, poke, importOptions) {
	var importedSet = buildDexObject(poke, importOptions);
	if (poke && poke.isEgg) {
		console.log("[egg-debug][import] upserting egg set", {
			inputSpeciesName: poke.name,
			storedSpeciesName: importedSet.speciesName,
			nickname: poke.nn,
			level: poke.level,
			ability: poke.ability,
			abilitySlotId: poke.abilitySlotId,
			isEgg: poke.isEgg,
			met: poke.met,
		});
	}
	if (!customsets[importedSet.speciesName]) {
		customsets[importedSet.speciesName] = {};
	}

	customsets[importedSet.speciesName]["My Box"] = importedSet.dexObject;
	if (importedSet.dexObject && importedSet.dexObject.isEgg) {
		console.log("[egg-debug][import] stored egg set", {
			speciesName: importedSet.speciesName,
			setData: importedSet.dexObject,
		});
	}

	if (importedSet.speciesName === "Aegislash-Blade") {
		if (!customsets["Aegislash-Shield"]) {
			customsets["Aegislash-Shield"] = {};
		}
		customsets["Aegislash-Shield"][poke.nameProp] = cloneImportedSetData(importedSet.dexObject);
	}

	return importedSet;
}

function getCustomSetBuckets() {
	return [SETDEX_SS, SETDEX_SM, SETDEX_XY, SETDEX_BW, SETDEX_DPP, SETDEX_ADV, SETDEX_GSC, SETDEX_RBY];
}

function removeDeletedCustomSets(previousCustomsets, nextCustomsets) {
	var buckets = getCustomSetBuckets();

	for (var previousPokemon in previousCustomsets) {
		var hadMyBox = previousCustomsets[previousPokemon] && previousCustomsets[previousPokemon]["My Box"];
		var stillHasMyBox = nextCustomsets[previousPokemon] && nextCustomsets[previousPokemon]["My Box"];
		if (!hadMyBox || stillHasMyBox) {
			continue;
		}

		for (var bucketIdx = 0; bucketIdx < buckets.length; bucketIdx++) {
			var bucket = buckets[bucketIdx];
			if (!bucket[previousPokemon]) {
				continue;
			}
			delete bucket[previousPokemon]["My Box"];
			if (Object.keys(bucket[previousPokemon]).length === 0) {
				delete bucket[previousPokemon];
			}
		}
	}
}

function updateDex(customsets) {
	var previousCustomsets = getStoredCustomSets();
	removeDeletedCustomSets(previousCustomsets, customsets);

	for (var pokemon in customsets) {
		for (var moveset in customsets[pokemon]) {
			if (!SETDEX_SS[pokemon]) SETDEX_SS[pokemon] = {};
			SETDEX_SS[pokemon][moveset] = customsets[pokemon][moveset];
			if (!SETDEX_SM[pokemon]) SETDEX_SM[pokemon] = {};
			SETDEX_SM[pokemon][moveset] = customsets[pokemon][moveset];
			if (!SETDEX_XY[pokemon]) SETDEX_XY[pokemon] = {};
			SETDEX_XY[pokemon][moveset] = customsets[pokemon][moveset];
			if (!SETDEX_BW[pokemon]) SETDEX_BW[pokemon] = {};
			SETDEX_BW[pokemon][moveset] = customsets[pokemon][moveset];
			if (!SETDEX_DPP[pokemon]) SETDEX_DPP[pokemon] = {};
			SETDEX_DPP[pokemon][moveset] = customsets[pokemon][moveset];
			if (!SETDEX_ADV[pokemon]) SETDEX_ADV[pokemon] = {};
			SETDEX_ADV[pokemon][moveset] = customsets[pokemon][moveset];
			if (!SETDEX_GSC[pokemon]) SETDEX_GSC[pokemon] = {};
			SETDEX_GSC[pokemon][moveset] = customsets[pokemon][moveset];
			if (!SETDEX_RBY[pokemon]) SETDEX_RBY[pokemon] = {};
			SETDEX_RBY[pokemon][moveset] = customsets[pokemon][moveset];
		}
	}
	localStorage.customsets = JSON.stringify(customsets);
}

function isValidJSON(str) {
    try {
        JSON.parse(str);
        return true;
    } catch (error) {
        return false;
    }
}

var DDEX_TEMP_OPPONENT_MARKER = "### DDEX_TEMP_OPPONENT v1";
var ddexTemporaryOpponentSetRef = null;

function isDdexTemporaryOpponentImportText(text) {
	return typeof text === "string" && text.indexOf(DDEX_TEMP_OPPONENT_MARKER) !== -1;
}

function getDdexTemporaryOpponentBlock(text) {
	var markerIndex = String(text || "").indexOf(DDEX_TEMP_OPPONENT_MARKER);
	if (markerIndex < 0) {
		return [];
	}

	var lines = String(text || "")
		.slice(markerIndex + DDEX_TEMP_OPPONENT_MARKER.length)
		.split(/\r?\n/);
	var block = [];
	var foundHeader = false;

	for (var i = 0; i < lines.length; i++) {
		var line = String(lines[i] || "").trim();
		if (line === DDEX_TEMP_OPPONENT_MARKER) {
			break;
		}
		if (!line) {
			if (foundHeader) break;
			continue;
		}

		foundHeader = true;
		block.push(line);
	}

	return block;
}

function parseDdexTemporaryOpponentImport(text) {
	var block = getDdexTemporaryOpponentBlock(text);
	if (!block.length) {
		return null;
	}

	var speciesName = findImportedSpeciesNameFromHeader(block[0]);
	if (!speciesName || !pokedex[speciesName]) {
		return null;
	}

	var parsed = {
		speciesName: speciesName,
		level: 100,
		ability: "",
		moves: [],
	};

	for (var i = 1; i < block.length; i++) {
		var line = block[i];
		var labelParts = line.split(":");
		var label = labelParts[0] ? labelParts[0].trim() : "";
		var value = labelParts.slice(1).join(":").trim();

		if (label === "Level") {
			var level = parseInt(value, 10);
			if (Number.isFinite(level) && level > 0) {
				parsed.level = level;
			}
			continue;
		}

		if (label === "Ability") {
			parsed.ability = value;
			if (abilityChanges[TITLE] && (abilityChanges[TITLE][cleanString(parsed.ability)] || abilityChanges[TITLE][parsed.ability])) {
				parsed.ability = abilityChanges[TITLE][parsed.ability] || ABILITIES_BY_ID[gen][abilityChanges[TITLE][cleanString(parsed.ability)]].name;
			}
			continue;
		}

		if (line[0] === "-" && parsed.moves.length < 4) {
			var move = line.substr(1).trim().replace("[", "").replace("]", "").replace("  ", " ");
			if (!move) continue;
			move = normalizeImportedMoveName(move, { applyRomReplacements: true });
			parsed.moves.push(move);
		}
	}

	return parsed;
}

function removeDdexTemporaryOpponentSet() {
	if (!ddexTemporaryOpponentSetRef || !setdex) {
		return;
	}

	var speciesName = ddexTemporaryOpponentSetRef.speciesName;
	var setName = ddexTemporaryOpponentSetRef.setName;
	if (setdex[speciesName] && setdex[speciesName][setName] && setdex[speciesName][setName].isTemporaryOpponentSet) {
		delete setdex[speciesName][setName];
		if (Object.keys(setdex[speciesName]).length === 0) {
			delete setdex[speciesName];
		}
	}

	ddexTemporaryOpponentSetRef = null;
}

function buildDdexTemporaryOpponentSet(parsed) {
	var zeroEvs = { hp: 0, at: 0, df: 0, sa: 0, sd: 0, sp: 0, sl: 0 };
	var perfectIvs = { hp: 31, at: 31, df: 31, sa: 31, sd: 31, sp: 31, sl: 31 };

	return {
		level: parsed.level,
		ability: parsed.ability || (pokedex[parsed.speciesName].abilities && pokedex[parsed.speciesName].abilities[0]) || "",
		moves: parsed.moves.slice(0, 4),
		nature: "Hardy",
		item: "",
		evs: zeroEvs,
		ivs: perfectIvs,
		status: "Healthy",
		isCustomSet: true,
		isTemporaryOpponentSet: true,
	};
}

function selectDdexTemporaryOpponent(speciesName, setName) {
	var fullSetName = speciesName + " (" + setName + ")";
	var selector = $("#p2 .set-selector");

	selector.val(fullSetName);
	if (typeof selector.select2 === "function") {
		selector.select2("data", {
			id: fullSetName,
			text: fullSetName,
			pokemon: speciesName,
			set: setName,
			isTemporaryOpponentSet: true,
		});
	}
	selector.change();
	$("#p2 .set-selector").prev(".select2-container").find(".select2-chosen").text(fullSetName);
}

function importDdexTemporaryOpponent(text) {
	var parsed = parseDdexTemporaryOpponentImport(text);
	if (!parsed) {
		alert("No temporary ddex opponent imported, please check your syntax and try again");
		return false;
	}

	var setName = "DDEX Wild Lv " + parsed.level;
	removeDdexTemporaryOpponentSet();
	if (!setdex[parsed.speciesName]) {
		setdex[parsed.speciesName] = {};
	}
	setdex[parsed.speciesName][setName] = buildDdexTemporaryOpponentSet(parsed);
	ddexTemporaryOpponentSetRef = {
		speciesName: parsed.speciesName,
		setName: setName,
	};

	selectDdexTemporaryOpponent(parsed.speciesName, setName);
	return true;
}

function importShowdownTextIntoImporter(showdownText, clearAfterImport, importOptions) {
	pendingShowdownImportOptions = importOptions && typeof importOptions === "object" ? importOptions : null;
	$('.import-team-text').val(showdownText);
	$('#import').click();
	if (clearAfterImport) {
		$('.import-team-text').val("");
	}
}

function importLuaJsonDumpForCurrentTitle(pokes) {
	const parsed = typeof pokes === "string" ? JSON.parse(pokes) : pokes;

	

	if (typeof loadPokeLuaGen3RawBoxDump !== "function") {
		throw new Error("Lua box dump importer is unavailable");
	}

	return loadPokeLuaGen3RawBoxDump(parsed);
}

function importPolledMasterBoxPayload(boxPayload) {
	return runWithImportPartyPreviewPolicy(function() {
		var result = importLuaJsonDumpForCurrentTitle(boxPayload);
		if (result && typeof window.applyImportedSnapshot === "function") {
			window.applyImportedSnapshot({
				showdownImport: result.showdownImport || "",
				deadMons: result.deadMons || [],
				source: result.source || "desmume",
				replaceDeadMons: true,
				trainerId: result.trainerId,
				secretId: result.secretId,
				trainerKey: result.trainerKey,
				trainerIdSecret: result.trainerIdSecret,
			});
		}
		return result;
	});
}

window.importPolledMasterBoxPayload = importPolledMasterBoxPayload;

function applyImportedBoxPreview(customsets) {
	updateDex(customsets);
	customSets = JSON.parse(localStorage.customsets);
	get_box();
	$('.player-poks, .player-megas').addClass('shake');
	setTimeout(function(){
		$('.player-poks, .player-megas').removeClass('shake');
	}, 500);
	$(allPokemon("#importedSetsOptions")).css("display", "inline");
	displayParty();
}

function refreshImportedBoxPreviewAfterEncounterSync() {
	if (typeof refreshBoxDisplaySafely === "function") {
		refreshBoxDisplaySafely();
		return;
	}

	if (typeof get_box === "function") {
		get_box();
	}
}

function syncImportedEncounterStateAfterBoxImport(customsets, deadMons) {
	if (typeof window.syncImportedEncounterState === "function") {
		window.syncImportedEncounterState(customsets, deadMons);
	} else {
		syncFragsheetFromImportedBox();
	}

	refreshImportedBoxPreviewAfterEncounterSync();
}

function syncFragsheetFromImportedBox() {
	if (typeof importEncounters !== "function") {
		return;
	}

	try {
		importEncounters();
	} catch (error) {
		console.error("Failed to sync imported box into fragsheet state", error);
	}

	if (splitData[TITLE]) {
		$('#fragsheet-howto').show();
	}
}

var pendingImportedSnapshotMeta = null;
var FRAGSHEET_RUN_TRAINER_KEY_STORAGE = "fragsheetRunTrainerKey";

function readTrainerIdentityFromShowdownText(showdownText) {
	var text = String(showdownText || "");
	var match = text.match(/^\s*TID:\s*(\d+):(\d+)\s*$/m);
	if (!match) {
		return null;
	}

	return {
		trainerId: parseInt(match[1], 10),
		secretId: parseInt(match[2], 10),
	};
}

function normalizeIncomingTrainerIdentity(payload) {
	var source = payload && typeof payload === "object" ? payload : {};
	var trainerKey = "";
	if (source.trainerKey !== undefined && source.trainerKey !== null) {
		trainerKey = String(source.trainerKey).trim();
	}

	var combinedTrainerKey = null;
	if (Number.isFinite(Number(source.trainerIdSecret))) {
		combinedTrainerKey = Number(source.trainerIdSecret) >>> 0;
	}

	var trainerId = Number(source.trainerId);
	if (!Number.isFinite(trainerId)) {
		trainerId = null;
	}

	var secretId = Number(source.secretId);
	if (!Number.isFinite(secretId)) {
		secretId = null;
	}

	if ((trainerId === null || secretId === null) && source.showdownImport) {
		var parsedFromText = readTrainerIdentityFromShowdownText(source.showdownImport);
		if (parsedFromText) {
			if (trainerId === null) {
				trainerId = parsedFromText.trainerId;
			}
			if (secretId === null) {
				secretId = parsedFromText.secretId;
			}
		}
	}

	if (combinedTrainerKey === null && trainerId !== null && secretId !== null) {
		combinedTrainerKey = ((trainerId & 0xFFFF) | ((secretId & 0xFFFF) << 16)) >>> 0;
	}

	var compareKey = "";
	if (combinedTrainerKey !== null) {
		compareKey = "combined:" + String(combinedTrainerKey);
	} else if (trainerKey) {
		compareKey = "trainer-key:" + trainerKey;
	} else if (trainerId !== null) {
		compareKey = "tid:" + String(trainerId);
	}

	if (!compareKey) {
		return null;
	}

	return {
		trainerId: trainerId,
		secretId: secretId,
		trainerKey: trainerKey,
		trainerIdSecret: combinedTrainerKey,
		compareKey: compareKey,
	};
}

function clearFragsheetEncounterStateForIncomingRun() {
	if (typeof localStorage !== "undefined") {
		localStorage.encounters = "";
	}

	window.encounters = {};
	if (typeof encounters !== "undefined") {
		encounters = {};
	}
}

function handleIncomingTrainerIdentityForFragsheet(payload) {
	if (typeof localStorage === "undefined") {
		return null;
	}

	var identity = normalizeIncomingTrainerIdentity(payload);
	if (!identity) {
		return null;
	}

	var previousKey = String(localStorage.getItem(FRAGSHEET_RUN_TRAINER_KEY_STORAGE) || "").trim();
	if (previousKey && previousKey !== identity.compareKey) {
		var shouldResetFragsheet = confirm("New run detected, would you like to reset the fragsheet before loading the new data?");
		if (shouldResetFragsheet) {
			clearFragsheetEncounterStateForIncomingRun();
		}
	}

	localStorage.setItem(FRAGSHEET_RUN_TRAINER_KEY_STORAGE, identity.compareKey);
	return identity;
}

function cloneDeadMonsList(deadMons) {
	if (!Array.isArray(deadMons)) {
		return [];
	}

	if (typeof structuredClone === "function") {
		return structuredClone(deadMons);
	}

	return JSON.parse(JSON.stringify(deadMons));
}

function cloneImportedMonsMetadata(importedMonsMetadata) {
	if (!Array.isArray(importedMonsMetadata)) {
		return [];
	}

	if (typeof structuredClone === "function") {
		return structuredClone(importedMonsMetadata);
	}

	return JSON.parse(JSON.stringify(importedMonsMetadata));
}

function getStoredDeadMons() {
	if (typeof localStorage === "undefined") {
		return [];
	}

	try {
		var parsed = JSON.parse(localStorage.deadMons || "[]");
		return Array.isArray(parsed) ? parsed : [];
	} catch (_error) {
		return [];
	}
}

function persistDeadMons(deadMons, replaceDeadMons) {
	if (typeof localStorage === "undefined") {
		return [];
	}

	var nextDeadMons = cloneDeadMonsList(deadMons);
	if (!replaceDeadMons) {
		nextDeadMons = getStoredDeadMons().concat(nextDeadMons);
	}

	localStorage.deadMons = JSON.stringify(nextDeadMons);
	return nextDeadMons;
}

function removeMyBoxEntries(customsets) {
	if (!customsets || typeof customsets !== "object") {
		return {};
	}

	var nextCustomsets = {};
	for (var speciesName in customsets) {
		if (!customsets[speciesName] || typeof customsets[speciesName] !== "object") {
			continue;
		}

		var nextSpeciesSets = {};
		for (var setName in customsets[speciesName]) {
			if (setName === "My Box") {
				continue;
			}
			nextSpeciesSets[setName] = cloneImportedSetData(customsets[speciesName][setName]);
		}

		if (Object.keys(nextSpeciesSets).length > 0) {
			nextCustomsets[speciesName] = nextSpeciesSets;
		}
	}

	return nextCustomsets;
}

function getNicknameFromImportHeader(headerLine, speciesName, importOptions) {
	var speciesMatch = findImportedSpeciesMatchFromHeader(headerLine, importOptions);
	if (!speciesMatch.match) {
		return "";
	}

	if (speciesName && speciesMatch.match.speciesName !== speciesName) {
		return "";
	}

	if (speciesMatch.match.index > 0 && speciesMatch.parts[0].trim()) {
		return speciesMatch.parts[0].trim();
	}

	return "";
}

function normalizeImportedDeadMon(deadMon, fallbackSource, importOptions) {
	if (!deadMon || typeof deadMon !== "object") {
		return null;
	}

	var speciesName = deadMon.speciesName || deadMon.species;
	if (!speciesName && deadMon.headerLine) {
		speciesName = findImportedSpeciesNameFromHeader(deadMon.headerLine, importOptions);
	}
	speciesName = checkExeptions(String(speciesName || "").trim(), importOptions);
	if (!speciesName) {
		return null;
	}

	var normalized = {
		speciesName: speciesName,
		nickname: String(deadMon.nickname || deadMon.nn || "").trim(),
		met: typeof deadMon.met === "undefined" ? undefined : String(deadMon.met).trim(),
		source: String(deadMon.source || fallbackSource || "import"),
	};

	if (typeof deadMon.speciesId !== "undefined" && deadMon.speciesId !== null && deadMon.speciesId !== "") {
		normalized.speciesId = Number(deadMon.speciesId);
	}
	if (typeof deadMon.metLocationId !== "undefined" && deadMon.metLocationId !== null && deadMon.metLocationId !== "") {
		normalized.metLocationId = Number(deadMon.metLocationId);
	}
	if (typeof deadMon.box !== "undefined" && deadMon.box !== null && deadMon.box !== "") {
		normalized.box = Number(deadMon.box);
	}
	if (typeof deadMon.slot !== "undefined" && deadMon.slot !== null && deadMon.slot !== "") {
		normalized.slot = Number(deadMon.slot);
	}

	return normalized;
}

function splitImportedShowdownText(showdownText, fallbackSource, importOptions) {
	var source = fallbackSource || "import";
	var text = String(showdownText || "").replace(/\r/g, "");
	var lines = text.split("\n");
	var tidLine = "";
	if (lines.length && /^TID:\s*\d+:\d+\s*$/i.test(String(lines[0] || "").trim())) {
		tidLine = String(lines.shift() || "").trim();
		text = lines.join("\n");
	}
	var blocks = text.split(/\n\s*\n/);
	var liveBlocks = [];
	var deadMons = [];

	if (tidLine) {
		liveBlocks.push(tidLine);
	}

	for (var i = 0; i < blocks.length; i++) {
		var block = String(blocks[i] || "").trim();
		if (!block) {
			continue;
		}

		var lines = block.split("\n");
		var headerLine = String(lines[0] || "").trim();
		if (!headerLine) {
			continue;
		}

		var isDeadBlock = lines.some(function (line) {
			return /^Dead:\s*Yes\s*$/i.test(String(line || "").trim());
		});
		if (!isDeadBlock) {
			liveBlocks.push(block);
			continue;
		}

		var speciesName = findImportedSpeciesNameFromHeader(headerLine, importOptions);
		if (!speciesName) {
			continue;
		}

		var met = "";
		for (var lineIndex = 1; lineIndex < lines.length; lineIndex++) {
			var trimmed = String(lines[lineIndex] || "").trim();
			if (/^Met:/i.test(trimmed)) {
				met = trimmed.slice(4).trim();
			}
		}

		var deadMon = normalizeImportedDeadMon({
			headerLine: headerLine,
			speciesName: speciesName,
			nickname: getNicknameFromImportHeader(headerLine, speciesName, importOptions),
			met: met,
			source: source,
		}, source, importOptions);
		if (deadMon) {
			deadMons.push(deadMon);
		}
	}

	return {
		liveText: liveBlocks.join("\n\n").trim(),
		deadMons: deadMons,
	};
}

function applyImportedSnapshot(snapshot) {
	return runWithImportPartyPreviewPolicy(function() {
		var payload = snapshot && typeof snapshot === "object" ? snapshot : {};
		var showdownImport = String(payload.showdownImport || "");
		var deadMons = cloneDeadMonsList(payload.deadMons);
		var importedMonsMetadata = cloneImportedMonsMetadata(payload.importedMonsMetadata);
		var source = String(payload.source || "import");
		var replaceDeadMons = payload.replaceDeadMons !== false;

		handleIncomingTrainerIdentityForFragsheet({
			trainerId: payload.trainerId,
			secretId: payload.secretId,
			trainerKey: payload.trainerKey,
			trainerIdSecret: payload.trainerIdSecret,
			showdownImport: showdownImport,
		});

		pendingImportedSnapshotMeta = {
			deadMons: deadMons,
			importedMonsMetadata: importedMonsMetadata,
			source: source,
			replaceDeadMons: replaceDeadMons,
		};

		if (showdownImport.trim()) {
			importShowdownTextIntoImporter(showdownImport, false, { applyRomReplacements: true });
			return;
		}

		var persistedDeadMons = persistDeadMons(deadMons, replaceDeadMons);
		var customsets = replaceDeadMons
			? removeMyBoxEntries(getStoredCustomSets())
			: getStoredCustomSets();
		applyImportedBoxPreview(customsets);
		syncImportedEncounterStateAfterBoxImport(customsets, persistedDeadMons);
		pendingImportedSnapshotMeta = null;
	});
}

window.applyImportedSnapshot = applyImportedSnapshot;

function persistTrainerIdFromImportedText(rows) {
	if (!rows || !rows.length) {
		return;
	}

	for (var i = 0; i < rows.length; i++) {
		var trimmed = String(rows[i] || "").trim();
		if (!trimmed) {
			continue;
		}

		var tidMatch = trimmed.match(/^TID:\s*(\d+):(\d+)\s*$/);
		if (!tidMatch) {
			return;
		}

		try {
			if (typeof localStorage !== "undefined") {
				var trainerId = parseInt(tidMatch[1], 10);
				var secretId = parseInt(tidMatch[2], 10);
				var combinedTrainerKey = ((trainerId & 0xFFFF) | ((secretId & 0xFFFF) << 16)) >>> 0;
				localStorage.lastTid = String(combinedTrainerKey);
			}
		} catch (_err) {
		}
		return;
	}
}

function addSets(pokes, name, importOptions) {
	if (isDdexTemporaryOpponentImportText(pokes)) {
		importDdexTemporaryOpponent(pokes);
		return;
	}

	importOptions = getShowdownImportOptions(pokes, importOptions);

	var queuedDeadMons = [];
	var queuedSource = "import";
	var queuedReplaceDeadMons = false;

	if (isValidJSON(pokes)) {
		try {
			const luaDumpResult = runWithImportPartyPreviewPolicy(function() {
				return importLuaJsonDumpForCurrentTitle(pokes);
			});
			if (!luaDumpResult || typeof luaDumpResult.showdownImport !== "string") {
				throw new Error("Lua box dump import did not return showdown text");
			}
			handleIncomingTrainerIdentityForFragsheet({
				trainerId: luaDumpResult.trainerId,
				secretId: luaDumpResult.secretId,
				trainerKey: luaDumpResult.trainerKey,
				trainerIdSecret: luaDumpResult.trainerIdSecret,
				showdownImport: luaDumpResult.showdownImport,
			});
			queuedDeadMons = cloneDeadMonsList(luaDumpResult.deadMons);
			queuedSource = String(luaDumpResult.source || "desmume");
			queuedReplaceDeadMons = true;
			importOptions.applyRomReplacements = true;
			pokes = luaDumpResult.showdownImport;
		} catch (error) {
			console.error("Failed to import Lua box dump JSON", error);
			alert("Failed to import Lua box dump JSON. See console for details.");
			return;
		}
	}

	var pendingSnapshotMeta = pendingImportedSnapshotMeta;
	pendingImportedSnapshotMeta = null;

	var splitImport = splitImportedShowdownText(
		pokes,
		pendingSnapshotMeta ? pendingSnapshotMeta.source : queuedSource,
		importOptions
	);
	var parsedDeadMons = cloneDeadMonsList(splitImport.deadMons);
	if (pendingSnapshotMeta && Array.isArray(pendingSnapshotMeta.deadMons) && pendingSnapshotMeta.deadMons.length) {
		parsedDeadMons = parsedDeadMons.concat(cloneDeadMonsList(pendingSnapshotMeta.deadMons));
	}
	if (queuedDeadMons.length) {
		parsedDeadMons = parsedDeadMons.concat(queuedDeadMons);
	}

	var replaceDeadMons = false;
	if (pendingSnapshotMeta) {
		replaceDeadMons = pendingSnapshotMeta.replaceDeadMons !== false;
	} else if (queuedReplaceDeadMons || parsedDeadMons.length > 0) {
		replaceDeadMons = true;
	}

	persistTrainerIdFromImportedText(String(pokes || "").split("\n"));
	var rows = splitImport.liveText ? splitImport.liveText.split("\n") : [];
	var currentRow;
	var currentPoke;
	var addedpokes = 0;
	var importedRows = [];
	var importedMonsMetadata = pendingSnapshotMeta
		? cloneImportedMonsMetadata(pendingSnapshotMeta.importedMonsMetadata)
		: [];
	var importedMonsMetadataIndex = 0;
	var customsets = replaceDeadMons
		? removeMyBoxEntries(getStoredCustomSets())
		: getStoredCustomSets();
	var importBatchId = createBoxImportBatchId();
	// currentParty = []
	for (var i = 0; i < rows.length; i++) {
		var item = false
		// if (rows[i].split(" |Party")[1]) {
		// 	if (rows[i].includes("@")) {
		// 		item = rows[i].split("@")[1].trim()
		// 	}
		// 	rows[i] = rows[i].split(" |Party")[0]
		// 	currentParty.push(rows[i])
		// }

		var speciesMatch = findImportedSpeciesMatchFromHeader(rows[i], importOptions);
		var headerInfo = speciesMatch.headerInfo;
		var importedSpeciesName = speciesMatch.match ? speciesMatch.match.speciesName : null;
		var importedSpeciesIndex = speciesMatch.match ? speciesMatch.match.index : -1;
		var importedHeaderProcessed = false;
		currentRow = speciesMatch.parts;
		
		if (item) {
			currentRow.push(item)
		}
		
		
		for (var j = 0; j < currentRow.length; j++) {
			currentRow[j] = checkExeptions(currentRow[j].trim(), importOptions);
			var currentSpeciesCandidate = currentRow[j].trim();
			if (j === importedSpeciesIndex && importedSpeciesName) {
				currentSpeciesCandidate = importedSpeciesName;
			}
			

				var importSpecies = settings.blankDevMode ? pokedex : calc.SPECIES[8];
				if (importSpecies[currentSpeciesCandidate] !== undefined) {
					if (!importedSpeciesName || currentSpeciesCandidate !== importedSpeciesName || importedHeaderProcessed) {
						continue;
					}
					importedHeaderProcessed = true;

					currentPoke = importSpecies[currentSpeciesCandidate];
					currentPoke.name = currentSpeciesCandidate;
					currentPoke.boxImportBatchId = importBatchId;
					currentPoke.gender = headerInfo.gender;
					currentPoke.item = getItem(currentRow, j + 1);
				if (j === importedSpeciesIndex && j > 0 && currentRow[0].trim()) {
					currentPoke.nameProp = "My Box";
					currentPoke.nn = currentRow[0].trim()
				} else {
					currentPoke.nameProp = "My Box";
					currentPoke.nn = undefined;
				}
				currentPoke.isCustomSet = true;

				currentPoke.ability = getAbility(rows[i + 1].split(":"));
				
				currentPoke = getStats(currentPoke, rows, i + 1, importOptions);
				currentPoke = getMoves(currentPoke, rows, i, importOptions);
				var importedMonMetadata = null;
				if (importedMonsMetadataIndex < importedMonsMetadata.length) {
					importedMonMetadata = importedMonsMetadata[importedMonsMetadataIndex];
					if (importedMonMetadata && typeof importedMonMetadata === "object") {
						if (Number.isInteger(importedMonMetadata.abilityIndex)) {
							currentPoke.abilityIndex = importedMonMetadata.abilityIndex;
						}
						if (Number.isFinite(Number(importedMonMetadata.trainerIdSecret))) {
							currentPoke.trainerIdSecret = Number(importedMonMetadata.trainerIdSecret);
						}
					}
					importedMonsMetadataIndex++;
				}
				var importedSet = upsertImportedSet(customsets, currentPoke, importOptions);
				if (
					importedMonMetadata &&
					customsets[importedSet.speciesName] &&
					customsets[importedSet.speciesName]["My Box"]
				) {
					if (Number.isInteger(importedMonMetadata.abilityIndex)) {
						customsets[importedSet.speciesName]["My Box"].abilityIndex = importedMonMetadata.abilityIndex;
					}
					if (Number.isFinite(Number(importedMonMetadata.trainerIdSecret))) {
						customsets[importedSet.speciesName]["My Box"].trainerIdSecret = Number(importedMonMetadata.trainerIdSecret);
					}
				}
				importedRows.push({
					speciesName: importedSet.speciesName
				});
				addedpokes++;
			}
		}
	}
	var persistedDeadMons = null;
	if (replaceDeadMons || parsedDeadMons.length > 0) {
		persistedDeadMons = persistDeadMons(parsedDeadMons, replaceDeadMons);
	}

	if (addedpokes > 0) {
		reconcileMegaImports(importedRows, customsets);
		rememberLatestBoxImportBatchId(importBatchId);
		applyImportedBoxPreview(customsets);
		var eggSpeciesNames = Object.keys(customsets).filter(function(speciesName) {
			return customsets[speciesName] &&
				customsets[speciesName]["My Box"] &&
				customsets[speciesName]["My Box"].isEgg;
		});
		console.log("[egg-debug][import] import summary", {
			addedpokes: addedpokes,
			importedRows: importedRows.length,
			totalCustomSetSpecies: Object.keys(customsets).length,
			eggSpeciesCount: eggSpeciesNames.length,
			eggSpeciesNames: eggSpeciesNames.slice(0, 30),
		});
		syncImportedEncounterStateAfterBoxImport(customsets, persistedDeadMons || getStoredDeadMons());
	} else if (replaceDeadMons || parsedDeadMons.length > 0) {
		applyImportedBoxPreview(customsets);
		syncImportedEncounterStateAfterBoxImport(customsets, persistedDeadMons || getStoredDeadMons());
	} else {
		alert("No sets imported, please check your syntax and try again");
	}
	 $(".trainer-pok.left-side" ).attr("draggable", "true")
}

function checkExeptions(poke, importOptions) {
	switch (poke) {
	case 'Aegislash':
		poke = "Aegislash-Shield";
		break;
	case 'Basculin-Blue-Striped':
		poke = "Basculin";
		break;
	case 'Gastrodon-East':
		poke = "Gastrodon";
		break;
	case 'Mimikyu-Busted-Totem':
		poke = "Mimikyu-Totem";
		break;
	case 'Mimikyu-Busted':
		poke = "Mimikyu";
		break;
	case 'Pikachu-Belle':
	case 'Pikachu-Cosplay':
	case 'Pikachu-Libre':
	case 'Pikachu-Original':
	case 'Pikachu-Partner':
	case 'Pikachu-PhD':
	case 'Pikachu-Pop-Star':
	case 'Pikachu-Rock-Star':
		poke = "Pikachu";		
		break;
	case 'Vivillon-Fancy':
	case 'Vivillon-Pokeball':
		poke = "Vivillon";
		break;
	case 'Flabébé-White':
	case 'Flabébé-Blue':
	case 'Flabébé-Orange':
	case 'Flabébé-Yellow':
		poke = "Flabébé";
		break;
	case 'Floette-White':
	case 'Floette-Blue':
	case 'Floette-Orange':
	case 'Floette-Yellow':
		poke = "Floette";
		break;
	case 'Florges-White':
	case 'Florges-Blue':
	case 'Florges-Orange':
	case 'Florges-Yellow':
		poke = "Florges";
		break;
	}

	try {
		if (shouldApplyImportRomReplacements(importOptions) && poke != "" && backup_data["pok_replacements"] && backup_data["pok_replacements"][cleanString(poke)]) {
			poke = SPECIES_BY_ID[gen][backup_data["pok_replacements"][cleanString(poke)]].name
		}
	} catch {
		return poke
	}
	

	// try replacing spaces with dashes
	if (typeof pokedex[poke] == 'undefined' && pokedex[poke.replace(" ", "-")]) {
		poke = poke.replace(" ", "-")
		return poke
	}

	// try replacing dashes with spaces
	if (typeof pokedex[poke] == 'undefined' && pokedex[poke.replace("-", " ")]) {
		poke = poke.replace("-", " ")
		return poke
	}

	// try using only first part of name when separated by dashes
	if (typeof pokedex[poke] == 'undefined' && pokedex[poke.split("-")[0]]) {
		poke = poke.split("-")[0]
		return poke
	}

	return poke;

}

$("#clearSets").click(function () {
	updateDex({})
	customSets = {}
	$("#importedSetsOptions").hide();
	
	// Remove Icons
	$('.player-poks .box-sort-card, .player-megas .box-sort-card').remove()
	$('.player-megas').html("")
	$('.player-megas-wrapper').hide()
	hideBoxDamageTooltip()
	syncBoxSortControls()
	$('#clear-party').click()
	localStorage.legalTms = ''
	updateBoxAnim()
});

function delayMs(ms) {
	return new Promise(function (resolve) {
		setTimeout(resolve, ms);
	});
}

$("#importedSets").click(function () {
	var pokeID = "p1";
	var showCustomSets = $(this).prop("checked");
	if (showCustomSets) {
		loadCustomList(pokeID);
	} else {
		loadDefaultLists();
	}
});

$(document).ready(async function () {
	if (settings.blankDevMode) await window.blankDevDefaults.load();
	// customSets;
	placeBsBtn();
	if (localStorage.customsets) {
		customSets = JSON.parse(localStorage.customsets);

		// updateDex(customSets);
		$(allPokemon("#importedSetsOptions")).css("display", "inline");
	} else {
		loadDefaultLists();
	}
});
