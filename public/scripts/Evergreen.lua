---@diagnostic disable: lowercase-global

local CONFIG = {
	hackName = "Evergreen",
	expectedGameCode = "BPRE",

	party = 0x02024284,
	partyCount = 0x02024029,
	pokemonStoragePtr = 0x03005010,

	speciesNames = nil,
	moveNames = nil,
	baseStats = nil,
	abilityNames = nil,
	items = nil,
	battleMoves = nil,

	speciesNameLength = 11,
	moveNameLength = 13,
	abilityNameLength = 13,
	itemNameLength = 14,
	baseStatsSize = 28,
	battleMoveSize = 12,
	itemSize = 44,

	boxCount = 14,
}

local HEADER_POINTERS = {
	speciesNames = 0x08000144,
	moveNames = 0x08000148,
	baseStats = 0x080001BC,
	abilityNames = 0x080001C0,
	items = 0x080001C8,
	battleMoves = 0x080001CC,
}

local PARTY_MON_SIZE = 100
local BOX_MON_SIZE = 80
local MON_NAME_LENGTH = 10
local BOX_SIZE = 30

local STATUS = { sleep = 1, poison = 8, burn = 16, freeze = 32, paralysis = 64, toxic = 128 }

local NATURES = {
	"Hardy", "Lonely", "Brave", "Adamant", "Naughty",
	"Bold", "Docile", "Relaxed", "Impish", "Lax",
	"Timid", "Hasty", "Serious", "Jolly", "Naive",
	"Modest", "Mild", "Quiet", "Bashful", "Rash",
	"Calm", "Gentle", "Sassy", "Careful", "Quirky",
}

local NAME_FIXES = {
	["GOUGINFIRE"] = "Gouging Fire",
	["WALKINWAKE"] = "Walking Wake",
	["RAGINGBOLT"] = "Raging Bolt",

	["FAINT ATTACK"] = "Feint Attack",
	["HI JUMP KICK"] = "High Jump Kick",
	["HIHORSEPOWER"] = "High Horsepower",
	["CHILL WATER"] = "Chilling Water",
	["2X-IRONBASH"] = "Double Iron Bash",
	["DUALWINGBEAT"] = "Dual Wingbeat",
	["DOUBLESLAP"] = "Double Slap",
	["THUNDERPUNCH"] = "Thunder Punch",
	["SAND-ATTACK"] = "Sand Attack",
	["SONICBOOM"] = "Sonic Boom",
	["BUBBLEBEAM"] = "Bubble Beam",
	["SOLARBEAM"] = "Solar Beam",
	["POISONPOWDER"] = "Poison Powder",
	["THUNDERSHOCK"] = "Thunder Shock",
	["SELFDESTRUCT"] = "Self-Destruct",
	["SOFTBOILED"] = "Soft-Boiled",
	["DYNAMICPUNCH"] = "Dynamic Punch",
	["DRAGONBREATH"] = "Dragon Breath",
	["EXTREMESPEED"] = "Extreme Speed",
	["ANCIENTPOWER"] = "Ancient Power",
	["FEATHERDANCE"] = "Feather Dance",
	["GRASSWHISTLE"] = "Grass Whistle",

	["COMPOUNDEYES"] = "Compound Eyes",
	["LIGHTNINGROD"] = "Lightning Rod",

	["ENERGYPOWDER"] = "Energy Powder",
	["THUNDERSTONE"] = "Thunder Stone",
	["TINYMUSHROOM"] = "Tiny Mushroom",
	["BRIGHTPOWDER"] = "Bright Powder",
	["SILVERPOWDER"] = "Silver Powder",
	["DEEPSEATOOTH"] = "Deep Sea Tooth",
	["DEEPSEASCALE"] = "Deep Sea Scale",
	["BLACKGLASSES"] = "Black Glasses",
	["NEVERMELTICE"] = "Never-Melt Ice",
	["TWISTEDSPOON"] = "Twisted Spoon",
}

local SPECIES_NAME_OVERRIDES = {
	[19] = "Rattata-Alola",
	[20] = "Raticate-Alola",
	[26] = "Raichu-Alola",
	[27] = "Sandshrew-Alola",
	[28] = "Sandslash-Alola",
	[50] = "Diglett-Alola",
	[51] = "Dugtrio-Alola",
	[52] = "Meowth-Galar",
	[74] = "Geodude-Alola",
	[75] = "Graveler-Alola",
	[76] = "Golem-Alola",
	[88] = "Grimer-Alola",
	[89] = "Muk-Alola",
	[100] = "Voltorb-Hisui",
	[101] = "Electrode-Hisui",
	[105] = "Marowak-Alola",
	[144] = "Articuno-Galar",
	[145] = "Zapdos-Galar",
	[146] = "Moltres-Galar",
	[157] = "Typhlosion-Hisui",
	[194] = "Wooper-Paldea",
	[258] = "Golem-Alola",
}

local TYPE_NAMES = {
	[0] = "Normal", "Fighting", "Flying", "Poison", "Ground", "Rock", "Bug", "Ghost", "Steel",
	"???", "Fire", "Water", "Grass", "Electric", "Psychic", "Ice", "Dragon", "Dark",
}

local HIDDEN_POWER_TYPES = {
	"Fighting", "Flying", "Poison", "Ground", "Rock", "Bug", "Ghost", "Steel",
	"Fire", "Water", "Grass", "Electric", "Psychic", "Ice", "Dragon", "Dark",
}

local SUBSTRUCT_ORDER = {
	[ 0] = {0, 1, 2, 3}, [ 1] = {0, 1, 3, 2}, [ 2] = {0, 2, 1, 3}, [ 3] = {0, 3, 1, 2},
	[ 4] = {0, 2, 3, 1}, [ 5] = {0, 3, 2, 1}, [ 6] = {1, 0, 2, 3}, [ 7] = {1, 0, 3, 2},
	[ 8] = {2, 0, 1, 3}, [ 9] = {3, 0, 1, 2}, [10] = {2, 0, 3, 1}, [11] = {3, 0, 2, 1},
	[12] = {1, 2, 0, 3}, [13] = {1, 3, 0, 2}, [14] = {2, 1, 0, 3}, [15] = {3, 1, 0, 2},
	[16] = {2, 3, 0, 1}, [17] = {3, 2, 0, 1}, [18] = {1, 2, 3, 0}, [19] = {1, 3, 2, 0},
	[20] = {2, 1, 3, 0}, [21] = {3, 1, 2, 0}, [22] = {2, 3, 1, 0}, [23] = {3, 2, 1, 0},
}
local GROWTH, ATTACKS, EVS, MISC = 0, 1, 2, 3

local CHARMAP = { [0]=
	" ", "À", "Á", "Â", "Ç", "È", "É", "Ê", "Ë", "Ì", "こ", "Î", "Ï", "Ò", "Ó", "Ô",
	"Œ", "Ù", "Ú", "Û", "Ñ", "ß", "à", "á", "ね", "ç", "è", "é", "ê", "ë", "ì", "ま",
	"î", "ï", "ò", "ó", "ô", "œ", "ù", "ú", "û", "ñ", "º", "ª", "�", "&", "+", "あ",
	"ぃ", "ぅ", "ぇ", "ぉ", "v", "=", "ょ", "が", "ぎ", "ぐ", "げ", "ご", "ざ", "じ", "ず", "ぜ",
	"ぞ", "だ", "ぢ", "づ", "で", "ど", "ば", "び", "ぶ", "べ", "ぼ", "ぱ", "ぴ", "ぷ", "ぺ", "ぽ",
	"っ", "¿", "¡", "PK", "MN", "PO", "Ké", "�", "�", "�", "Í", "%", "(", ")", "セ", "ソ",
	"タ", "チ", "ツ", "テ", "ト", "ナ", "ニ", "ヌ", "â", "ノ", "ハ", "ヒ", "フ", "ヘ", "ホ", "í",
	"ミ", "ム", "メ", "モ", "ヤ", "ユ", "ヨ", "ラ", "リ", "⬆", "⬇", "⬅", "➡", "ヲ", "ン", "ァ",
	"ィ", "ゥ", "ェ", "ォ", "ャ", "ュ", "ョ", "ガ", "ギ", "グ", "ゲ", "ゴ", "ザ", "ジ", "ズ", "ゼ",
	"ゾ", "ダ", "ヂ", "ヅ", "デ", "ド", "バ", "ビ", "ブ", "ベ", "ボ", "パ", "ピ", "プ", "ペ", "ポ",
	"ッ", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "!", "?", ".", "-", "・",
	"…", "“", "”", "‘", "'", "♂", "♀", "$", ",", "×", "/", "A", "B", "C", "D", "E",
	"F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U",
	"V", "W", "X", "Y", "Z", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k",
	"l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v", "w", "x", "y", "z", "▶",
	":", "Ä", "Ö", "Ü", "ä", "ö", "ü", "⬆", "⬇", "⬅", "�", "�", "�", "�", "�", "",
}

local tables = {}
local ready = false
buffer = nil

local function decode(address, maxLength)
	local raw = emu:readRange(address, maxLength)
	local out = {}
	for i = 1, #raw do
		local c = raw:byte(i)
		if c == 0xFF then break end
		out[#out + 1] = CHARMAP[c] or "?"
	end
	return table.concat(out)
end

local function prettyName(s)
	if NAME_FIXES[s] then return NAME_FIXES[s] end
	s = s:gsub("♀", "-F"):gsub("♂", "-M")
	s = s:lower():gsub("(%a)([%w']*)", function(first, rest) return first:upper() .. rest end)
	return s
end

local function prettySpeciesName(s)
	if s ~= "PORYGON2" then
		s = s:gsub("2$", "")
	end
	return prettyName(s)
end

local function speciesName(id)
	if SPECIES_NAME_OVERRIDES[id] then return SPECIES_NAME_OVERRIDES[id] end
	return prettySpeciesName(decode(tables.speciesNames + id * CONFIG.speciesNameLength, CONFIG.speciesNameLength))
end

local function moveName(id)
	return prettyName(decode(tables.moveNames + id * CONFIG.moveNameLength, CONFIG.moveNameLength))
end

local function movePP(id)
	return emu:read8(tables.battleMoves + id * CONFIG.battleMoveSize + 4)
end

local function moveType(id)
	return emu:read8(tables.battleMoves + id * CONFIG.battleMoveSize + 2)
end

local function hiddenPowerType(mon)
	local bits = (mon.hpIV & 1) | ((mon.attackIV & 1) << 1) | ((mon.defenseIV & 1) << 2)
		| ((mon.speedIV & 1) << 3) | ((mon.spAttackIV & 1) << 4) | ((mon.spDefenseIV & 1) << 5)
	return HIDDEN_POWER_TYPES[(bits * 15) // 63 + 1]
end

local function exportMoveName(mon, id)
	local name = moveName(id)
	if name == "Hidden Power" then
		local t = moveType(id)
		local typeName = t == 0 and hiddenPowerType(mon) or TYPE_NAMES[t] or "???"
		name = string.format("Hidden Power [%s]", typeName)
	end
	return name
end

local function itemName(id)
	return prettyName(decode(tables.items + id * CONFIG.itemSize, CONFIG.itemNameLength))
end

local function abilityName(id)
	return prettyName(decode(tables.abilityNames + id * CONFIG.abilityNameLength, CONFIG.abilityNameLength))
end

local function speciesAbility(species, altAbility)
	local base = tables.baseStats + species * CONFIG.baseStatsSize + 22
	local id = emu:read8(base + altAbility)
	if id == 0 and altAbility == 1 then
		id = emu:read8(base) -- species with only one ability
	end
	return id
end

local function growthRate(species)
	return emu:read8(tables.baseStats + species * CONFIG.baseStatsSize + 19)
end

local function cube(n) return n * n * n end

local EXP_CURVES = {
	[0] = function(n) return cube(n) end, -- Medium Fast
	[1] = function(n) -- Erratic
		if n <= 50 then return (100 - n) * cube(n) // 50 end
		if n <= 68 then return (150 - n) * cube(n) // 100 end
		if n <= 98 then return ((1911 - 10 * n) // 3) * cube(n) // 500 end
		return (160 - n) * cube(n) // 100
	end,
	[2] = function(n) -- Fluctuating
		if n <= 15 then return ((n + 1) // 3 + 24) * cube(n) // 50 end
		if n <= 36 then return (n + 14) * cube(n) // 50 end
		return (n // 2 + 32) * cube(n) // 50
	end,
	[3] = function(n) return (6 * cube(n)) // 5 - 15 * n * n + 100 * n - 140 end, -- Medium Slow
	[4] = function(n) return (4 * cube(n)) // 5 end, -- Fast
	[5] = function(n) return (5 * cube(n)) // 4 end, -- Slow
}

function expRequired(species, level)
	if level <= 1 then return 0 end
	local curve = EXP_CURVES[growthRate(species)] or EXP_CURVES[0]
	return math.max(0, curve(level))
end

function calcLevel(exp, species)
	local level = 1
	while level < 100 and exp >= expRequired(species, level + 1) do
		level = level + 1
	end
	return level
end

local function substructAddress(address, personality, which, word)
	return address + 32 + SUBSTRUCT_ORDER[personality % 24][which + 1] * 12 + word * 4
end

local function readSubstructs(address)
	local personality = emu:read32(address)
	local key = personality ~ emu:read32(address + 4)
	local ss = {}
	for s = 0, 3 do
		ss[s] = {}
		for w = 0, 2 do
			ss[s][w] = (emu:read32(substructAddress(address, personality, s, w)) ~ key) & 0xFFFFFFFF
		end
	end
	return ss
end

local function writeSubstructs(address, ss)
	local personality = emu:read32(address)
	local key = personality ~ emu:read32(address + 4)
	local checksum = 0
	for s = 0, 3 do
		for w = 0, 2 do
			local value = ss[s][w] & 0xFFFFFFFF
			checksum = checksum + (value & 0xFFFF) + (value >> 16)
			emu:write32(substructAddress(address, personality, s, w), (value ~ key) & 0xFFFFFFFF)
		end
	end
	emu:write16(address + 28, checksum & 0xFFFF)
end

local function readBoxMon(address)
	local mon = {}
	mon.personality = emu:read32(address)
	mon.otId = emu:read32(address + 4)
	mon.nickname = decode(address + 8, MON_NAME_LENGTH)
	local flags = emu:read8(address + 19)
	mon.isBadEgg = flags & 1
	mon.hasSpecies = (flags >> 1) & 1
	mon.isEgg = (flags >> 2) & 1

	local ss = readSubstructs(address)
	mon.species = ss[GROWTH][0] & 0xFFFF
	mon.heldItem = ss[GROWTH][0] >> 16
	mon.experience = ss[GROWTH][1]
	mon.ppBonuses = ss[GROWTH][2] & 0xFF
	mon.friendship = (ss[GROWTH][2] >> 8) & 0xFF

	mon.moves = {
		ss[ATTACKS][0] & 0xFFFF, ss[ATTACKS][0] >> 16,
		ss[ATTACKS][1] & 0xFFFF, ss[ATTACKS][1] >> 16,
	}
	mon.pp = {
		ss[ATTACKS][2] & 0xFF, (ss[ATTACKS][2] >> 8) & 0xFF,
		(ss[ATTACKS][2] >> 16) & 0xFF, ss[ATTACKS][2] >> 24,
	}

	mon.hpEV = ss[EVS][0] & 0xFF
	mon.attackEV = (ss[EVS][0] >> 8) & 0xFF
	mon.defenseEV = (ss[EVS][0] >> 16) & 0xFF
	mon.speedEV = ss[EVS][0] >> 24
	mon.spAttackEV = ss[EVS][1] & 0xFF
	mon.spDefenseEV = (ss[EVS][1] >> 8) & 0xFF

	local ivs = ss[MISC][1]
	mon.hpIV = ivs & 0x1F
	mon.attackIV = (ivs >> 5) & 0x1F
	mon.defenseIV = (ivs >> 10) & 0x1F
	mon.speedIV = (ivs >> 15) & 0x1F
	mon.spAttackIV = (ivs >> 20) & 0x1F
	mon.spDefenseIV = (ivs >> 25) & 0x1F
	mon.altAbility = (ivs >> 31) & 1
	return mon
end

local function readPartyMon(address)
	local mon = readBoxMon(address)
	mon.status = emu:read32(address + 80)
	mon.level = emu:read8(address + 84)
	mon.hp = emu:read16(address + 86)
	mon.maxHP = emu:read16(address + 88)
	return mon
end

local function partyCount()
	return emu:read8(CONFIG.partyCount)
end

local function partyAddress(slot)
	return CONFIG.party + (slot - 1) * PARTY_MON_SIZE
end

local function checkReady()
	if not ready then
		console:error("No game loaded (or the ROM data tables could not be found)")
	end
	return ready
end

local function checkSlot(slot)
	if not checkReady() then return false end
	local count = partyCount()
	if type(slot) ~= "number" or slot % 1 ~= 0 or slot < 1 or slot > count then
		console:log(string.format("Invalid slot %s: your party has %d Pokémon (use 1-%d)", tostring(slot), count, count))
		return false
	end
	return true
end

local function getParty()
	local party = {}
	for slot = 1, partyCount() do
		party[slot] = readPartyMon(partyAddress(slot))
	end
	return party
end

function statusSlot(slot, status)
	if not checkSlot(slot) then return end
	emu:write32(partyAddress(slot) + 80, status)
end

function sleep(slot) statusSlot(slot, STATUS.sleep) end
function poison(slot) statusSlot(slot, STATUS.poison) end
function burn(slot) statusSlot(slot, STATUS.burn) end
function freeze(slot) statusSlot(slot, STATUS.freeze) end
function paralyze(slot) statusSlot(slot, STATUS.paralysis) end

function bedtime()
	if not checkReady() then return end
	for slot = 1, partyCount() do
		statusSlot(slot, STATUS.sleep)
	end
end

function sethp(slot, hp)
	if not checkSlot(slot) then return end
	local address = partyAddress(slot)
	local maxHP = emu:read16(address + 88)
	if type(hp) ~= "number" or hp % 1 ~= 0 or hp < 1 or hp > maxHP then
		console:log(string.format("Invalid HP: slot %d accepts 1-%d", slot, maxHP))
		return
	end
	emu:write16(address + 86, hp)
end

function edge(slot, xpToLevelUp)
	if not checkSlot(slot) then return end
	xpToLevelUp = xpToLevelUp or 1
	local address = partyAddress(slot)
	local level = emu:read8(address + 84)
	if level >= 100 then
		console:log("That Pokémon is already level 100")
		return
	end
	local ss = readSubstructs(address)
	local species = ss[GROWTH][0] & 0xFFFF
	local nextLevelExp = expRequired(species, level + 1)
	local levelExp = expRequired(species, level)
	local valid = type(xpToLevelUp) == "number" and xpToLevelUp % 1 == 0 and xpToLevelUp >= 1
	local target = valid and (nextLevelExp - xpToLevelUp) or -1
	if target < levelExp then
		console:log(string.format("Invalid amount: slot %d accepts 1-%d", slot, nextLevelExp - levelExp))
		return
	end
	ss[GROWTH][1] = target
	writeSubstructs(address, ss)
end

function edgeparty()
	if not checkReady() then return end
	for slot = 1, partyCount() do
		edge(slot)
	end
end

function heal(slot)
	if not checkSlot(slot) then return end
	local address = partyAddress(slot)
	emu:write16(address + 86, emu:read16(address + 88))
	emu:write32(address + 80, 0)

	local ss = readSubstructs(address)
	local ppBonuses = ss[GROWTH][2] & 0xFF
	local moves = {
		ss[ATTACKS][0] & 0xFFFF, ss[ATTACKS][0] >> 16,
		ss[ATTACKS][1] & 0xFFFF, ss[ATTACKS][1] >> 16,
	}
	local pp = 0
	for i = 0, 3 do
		local moveId = moves[i + 1]
		if moveId ~= 0 then
			local basePP = movePP(moveId)
			local bonus = (ppBonuses >> (2 * i)) & 3
			pp = pp | ((basePP + (basePP * bonus) // 5) << (8 * i))
		end
	end
	ss[ATTACKS][2] = pp
	writeSubstructs(address, ss)
end

function nursejoy()
	if not checkReady() then return end
	for slot = 1, partyCount() do
		heal(slot)
	end
end

local function formatMon(mon)
	local species = speciesName(mon.species)
	local lines = {}

	local first = species
	local isDefaultName = prettySpeciesName(mon.nickname) == species
		or prettySpeciesName(mon.nickname) == prettySpeciesName(decode(tables.speciesNames + mon.species * CONFIG.speciesNameLength, CONFIG.speciesNameLength))
	if mon.nickname ~= "" and not isDefaultName then
		first = string.format("%s (%s)", mon.nickname, species)
	end
	if mon.heldItem ~= 0 then
		first = first .. " @ " .. itemName(mon.heldItem)
	end
	lines[#lines + 1] = first
	lines[#lines + 1] = "Ability: " .. abilityName(speciesAbility(mon.species, mon.altAbility))
	lines[#lines + 1] = string.format("Level: %d", calcLevel(mon.experience, mon.species))

	local evs = {}
	for _, ev in ipairs({
		{mon.hpEV, "HP"}, {mon.attackEV, "Atk"}, {mon.defenseEV, "Def"},
		{mon.spAttackEV, "SpA"}, {mon.spDefenseEV, "SpD"}, {mon.speedEV, "Spe"},
	}) do
		if ev[1] > 0 then evs[#evs + 1] = string.format("%d %s", ev[1], ev[2]) end
	end
	if #evs > 0 then
		lines[#lines + 1] = "EVs: " .. table.concat(evs, " / ")
	end

	lines[#lines + 1] = NATURES[(mon.personality % 25) + 1] .. " Nature"
	lines[#lines + 1] = string.format("IVs: %d HP / %d Atk / %d Def / %d SpA / %d SpD / %d Spe",
		mon.hpIV, mon.attackIV, mon.defenseIV, mon.spAttackIV, mon.spDefenseIV, mon.speedIV)
	for i = 1, 4 do
		if mon.moves[i] ~= 0 then
			lines[#lines + 1] = "- " .. exportMoveName(mon, mon.moves[i])
		end
	end
	return table.concat(lines, "\n") .. "\n\n"
end

local function isExportable(mon)
	return mon.hasSpecies == 1 and mon.isEgg == 0 and mon.isBadEgg == 0 and mon.species ~= 0
end

function exportparty()
	if not checkReady() then return end
	buffer:clear()
	for _, mon in ipairs(getParty()) do
		if isExportable(mon) then buffer:print(formatMon(mon)) end
	end
end

function export()
	if not checkReady() then return end
	exportparty()
	local storage = emu:read32(CONFIG.pokemonStoragePtr)
	if storage < 0x02000000 or storage >= 0x02040000 then
		console:error(string.format("PC storage pointer looks wrong (0x%08X); only the party was exported", storage))
		return
	end
	local boxes = storage + 4 -- skip currentBox byte + padding
	for i = 0, CONFIG.boxCount * BOX_SIZE - 1 do
		local mon = readBoxMon(boxes + i * BOX_MON_SIZE)
		if isExportable(mon) then buffer:print(formatMon(mon)) end
	end
end

function help()
	buffer:clear()
	buffer:print(CONFIG.hackName .. " Lua Script\n")
	buffer:print("Available commands:\n")
	buffer:print(" sleep(slot) - Pre-sleeps chosen slot in party\n")
	buffer:print(" poison(slot) - Poisons chosen slot in party\n")
	buffer:print(" paralyze(slot) - Paralyzes chosen slot in party\n")
	buffer:print(" burn(slot) - Burns chosen slot in party\n")
	buffer:print(" freeze(slot) - Freezes chosen slot in party\n")
	buffer:print(" bedtime() - Pre-sleeps entire party\n")
	buffer:print(" sethp(slot, hp) - Sets HP of slot to specified HP\n")
	buffer:print(" edge(slot) - Edges slot (1 EXP from leveling up)\n")
	buffer:print(" edge(slot, amt) - Edges slot to amt EXP from leveling up\n")
	buffer:print(" edgeparty() - Edges entire party\n")
	buffer:print(" heal(slot) - Heals slot (HP, status, PP)\n")
	buffer:print(" nursejoy() - Heals your entire party\n")
	buffer:print(" exportparty() - Exports party in Showdown format\n")
	buffer:print(" export() - Exports party + all PC boxes in Showdown format\n")
	buffer:print(" help() - Shows the list of commands\n")
end

local function resolveTables()
	for key, headerAddress in pairs(HEADER_POINTERS) do
		local address = CONFIG[key]
		local source = "CONFIG"
		if not address then
			address = emu:read32(headerAddress)
			source = "ROM header"
		end
		if address < 0x08000000 or address >= 0x0A000000 then
			console:error(string.format("%s: invalid table address 0x%08X (from %s). Set CONFIG.%s.",
				key, address, source, key))
			return false
		end
		tables[key] = address
	end
	return true
end

function detectGame()
	ready = false
	local code = emu:getGameCode():gsub("^AGB%-", "")
	if code ~= CONFIG.expectedGameCode then
		console:warn(string.format("Game code is %s, expected %s - is this the right ROM?", code, CONFIG.expectedGameCode))
	end
	if resolveTables() then
		ready = true
		console:log("Pokemon Evergreen by ShockinglyGongas ⚡")
		console:log("Lua by 7decibel ✨")
		console:log("Loaded " .. CONFIG.hackName .. " script (" .. code .. ")")
	end
end

buffer = console:createBuffer(CONFIG.hackName .. " Lua")
buffer:setSize(200, 5000)
help()

callbacks:add("start", detectGame)
if emu then
	detectGame()
end
