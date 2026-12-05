// --- Initialization ----------------------------------------------------------

const params = new URLSearchParams(window.location.search);
const npoint = `https://api.npoint.io/${params.get('data')}`

// Helper for boolean flags
const getBool = (key, truthy = "1") => params.get(key) === truthy;

// Helper for persisted boolean settings with a fallback
const getStoredBool = (key, fallback) => {
    const storedValue = typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
    if (storedValue === "1") return true;
    if (storedValue === "0") return false;
    return fallback;
};

// Helper for numbers with fallback
const getNum = (key, fallback) => {
    const v = parseInt(params.get(key), 10);
    return Number.isFinite(v) ? v : fallback;
};
const requestedTypeChart = getNum('types', 3);

function getPhysSpecSplitUrlOverride() {
    var value = params.get("psSplit");
    return value === "1" ? true : value === "0" ? false : null;
}

// --- Settings ---------------------------------------------------------------

const settings = {
    devMode: getBool('dev'),
    gen: getNum('gen', 8),
    damageGen: getNum('dmgGen', 3),
    typeChart: requestedTypeChart,
    type_chart: requestedTypeChart,
    defaultTypeChart: requestedTypeChart,
    switchIn: getNum('switchIn', 3),
    noSwitch: getBool('noSwitch'),
    hasEvs: getStoredBool('calcHasEvs', !getBool('evs', '0')),
    customPoks: !getBool('customPoks', '0'),
    challengeMode: params.get('challengeMode') == 'true' || false,
    critGen: getNum('critGen', 5),
    physSpecSplit: getPhysSpecSplitUrlOverride() ?? false,
    invertTypes: false,
    showDex: false
};

const BLANK_DEV_TITLE = "Blank Slate Dev Calc";
const isSharedCalc = params.has("share");
const isBlankDevMode = settings.devMode && !params.get('data') && !isSharedCalc;
settings.blankDevMode = isBlankDevMode;
const forceBlankConfig = getBool('forceBlankConfig');
const SWITCH_PREVIEW_STORAGE_PREFIX = "calcSwitchPreview:";
const SWITCH_AI_INFO_STORAGE_PREFIX = "calcSwitchAiInfo:";
const PHYS_SPEC_SPLIT_STORAGE_PREFIX = "calcPhysSpecSplit:";
const INVERT_TYPES_STORAGE_PREFIX = "calcInvertTypes:";
const CHALLENGE_MODE_STORAGE_PREFIX = "calcChallengeMode:";
const BACKUP_DATA_TYPE_CHART = 13;
const CHALLENGE_MODE_LEVEL_POPUP = "There is a bug in BW2 Challenge mode where the stats of a pokemon do not match it's displayed level. The calc will adjust the level to show it's true stats. However, the damage formula in this game uses Pokemon level as one of the inputs and this formula uses the incorrect displayed level. So the true power level of a pokemon is somewhere between the bugged displayed level, and the non challenge mode level. The challenge mode version of this calc takes into account this bug and adjusts the calculations accordingly.";
const CHALLENGE_MODE_LEVEL_DIFF_KEYS = [
    "challengeLevelAdjustment",
    "challengeLevelDelta",
    "challengeModeLevelAdjustment",
    "challengeModeLevelDelta",
    "levelAdjustment",
    "levelDelta",
    "diff"
];
const BACKUP_TYPE_CHART_FINAL_TYPES = [
    "Normal",
    "Fire",
    "Water",
    "Electric",
    "Grass",
    "Ice",
    "Fighting",
    "Poison",
    "Ground",
    "Flying",
    "Psychic",
    "Bug",
    "Rock",
    "Ghost",
    "Dragon",
    "Dark",
    "Steel",
    "Fairy",
    "None"
];

function getRuntimeTitle(fallback = BLANK_DEV_TITLE) {
    return TITLE;
}

function getChallengeModeLevelDiff(setData) {
    if (!setData || setData["noCh"] === true || setData["noCh"] === "true") {
        return 0;
    }

    for (var i = 0; i < CHALLENGE_MODE_LEVEL_DIFF_KEYS.length; i++) {
        var diff = Number(setData[CHALLENGE_MODE_LEVEL_DIFF_KEYS[i]]);
        if (Number.isFinite(diff)) {
            return diff;
        }
    }

    return 0;
}

function formatChallengeModeLevelDiff(diff) {
    var numericDiff = Number(diff);
    if (!Number.isFinite(numericDiff)) {
        numericDiff = 0;
    }

    var diffText = String(numericDiff);
    if (numericDiff >= 0) {
        diffText = "+" + diffText;
    }

    return "(" + diffText + ")";
}

function refreshChallengeModeLevelBadge(setData) {
    var badge = $('#redux-lvl');
    if (!badge.length) {
        return;
    }

    if (!(settings && settings.challengeMode)) {
        badge.hide();
        return;
    }

    badge.text(formatChallengeModeLevelDiff(getChallengeModeLevelDiff(setData)));
    badge.css('display', 'inline-block');
}

function setupChallengeModeLevelBadge() {
    $('#redux-lvl')
        .off('click.challengeModeLevel')
        .on('click.challengeModeLevel', function() {
            alert(CHALLENGE_MODE_LEVEL_POPUP);
        });

    refreshChallengeModeLevelBadge(typeof get_current_in === "function" ? get_current_in(false) : null);
}

function getTitleScopedStorageKey(prefix, title) {
    var resolvedTitle = typeof title === "string" && title ? title : BLANK_DEV_TITLE;
    return `${prefix}${resolvedTitle}`;
}

function getTitleScopedStoredBool(prefix, title, fallback) {
    if (typeof localStorage === "undefined") {
        return fallback;
    }

    var storedValue = localStorage.getItem(getTitleScopedStorageKey(prefix, title));
    if (storedValue === "1") return true;
    if (storedValue === "0") return false;
    return fallback;
}

function setTitleScopedStoredBool(prefix, title, enabled) {
    if (typeof localStorage === "undefined") {
        return;
    }

    localStorage.setItem(getTitleScopedStorageKey(prefix, title), enabled ? "1" : "0");
}

function getDefaultSwitchPreviewEnabled(title) {
    return true;
}

function getDefaultMoveCategoryForName(moveName) {
    if (typeof MOVES_BY_ID === "undefined" || !MOVES_BY_ID) {
        return null;
    }

    var moveId = cleanString(moveName);
    var defaultCategoryGenerations = [9, 8, 7, 6, 5, 4];
    for (var i = 0; i < defaultCategoryGenerations.length; i++) {
        var categoryGen = defaultCategoryGenerations[i];
        var defaultMoveData = MOVES_BY_ID[categoryGen] && MOVES_BY_ID[categoryGen][moveId];
        if (defaultMoveData && defaultMoveData.category) {
            return defaultMoveData.category;
        }
    }

    return null;
}

// Evergreen uses Gen 3 damage: no switch-AI info (Gen 4 feature) and no physical/special split by default.
function canUseSwitchAiInfoForTitle(title) {
    return false;
}

function getDefaultSwitchAiInfoEnabled(title) {
    return false;
}

function getDefaultPhysSpecSplitEnabled(title) {
    return false;
}

function canUseInvertTypesSetting() {
    return Boolean(settings && settings.damageGen >= 3 && settings.damageGen <= 8);
}

function canUseChallengeModeSetting(title) {
    return false;   // BW2 Challenge Mode only
}

function getSwitchPreviewEnabled(title, options) {
    var resolvedTitle = typeof title === "string" ? title : getRuntimeTitle();
    var respectUrlNoSwitch = !options || options.respectUrlNoSwitch !== false;
    if (respectUrlNoSwitch && params.get("noSwitch") === "1") {
        return false;
    }

    return getTitleScopedStoredBool(
        SWITCH_PREVIEW_STORAGE_PREFIX,
        resolvedTitle,
        getDefaultSwitchPreviewEnabled(resolvedTitle)
    );
}

function getSwitchAiInfoEnabled(title) {
    var resolvedTitle = typeof title === "string" ? title : getRuntimeTitle();
    return getTitleScopedStoredBool(
        SWITCH_AI_INFO_STORAGE_PREFIX,
        resolvedTitle,
        getDefaultSwitchAiInfoEnabled(resolvedTitle)
    );
}

function getPhysSpecSplitEnabled(title) {
    var urlOverride = getPhysSpecSplitUrlOverride();
    if (urlOverride !== null) {
        return urlOverride;
    }
    var resolvedTitle = typeof title === "string" ? title : getRuntimeTitle();
    return getTitleScopedStoredBool(
        PHYS_SPEC_SPLIT_STORAGE_PREFIX,
        resolvedTitle,
        getDefaultPhysSpecSplitEnabled(resolvedTitle)
    );
}

function getInvertTypesEnabled(title) {
    var resolvedTitle = typeof title === "string" ? title : getRuntimeTitle();
    return getTitleScopedStoredBool(
        INVERT_TYPES_STORAGE_PREFIX,
        resolvedTitle,
        false
    );
}

function syncSwitchPreviewUrlParam(enabled) {
    var nextUrl = new URL(window.location.href);
    if (enabled) {
        nextUrl.searchParams.delete("noSwitch");
    } else {
        nextUrl.searchParams.set("noSwitch", "1");
    }
    window.history.replaceState({}, "", nextUrl.toString());
}

function syncGameScopedSwitchSettings(title, options) {
    var resolvedTitle = typeof title === "string" ? title : getRuntimeTitle();
    var switchPreviewEnabled = getSwitchPreviewEnabled(resolvedTitle, options);
    var switchAiInfoEnabled = getSwitchAiInfoEnabled(resolvedTitle);

    if (typeof localStorage !== "undefined") {
        localStorage.switchPreview = switchPreviewEnabled ? "1" : "0";
        localStorage.switchAiInfo = switchAiInfoEnabled ? "1" : "0";
    }

    settings.noSwitch = !switchPreviewEnabled;
    syncSwitchPreviewUrlParam(switchPreviewEnabled);
}

function syncGameScopedPhysSpecSplitSettings(title) {
    var resolvedTitle = typeof title === "string" ? title : getRuntimeTitle();
    var physSpecSplitEnabled = getPhysSpecSplitEnabled(resolvedTitle);

    if (typeof localStorage !== "undefined") {
        localStorage.physSpecSplit = physSpecSplitEnabled ? "1" : "0";
    }

    settings.physSpecSplit = physSpecSplitEnabled;
}

function syncGameScopedInvertTypesSettings(title) {
    var resolvedTitle = typeof title === "string" ? title : getRuntimeTitle();
    var invertTypesEnabled = canUseInvertTypesSetting() && getInvertTypesEnabled(resolvedTitle);

    if (typeof localStorage !== "undefined") {
        localStorage.invertTypes = invertTypesEnabled ? "1" : "0";
    }

    settings.invertTypes = invertTypesEnabled;
}

function setSwitchPreviewEnabled(enabled, title) {
    var resolvedTitle = typeof title === "string" ? title : getRuntimeTitle();
    setTitleScopedStoredBool(SWITCH_PREVIEW_STORAGE_PREFIX, resolvedTitle, enabled);
    syncGameScopedSwitchSettings(resolvedTitle, { respectUrlNoSwitch: false });
}

function setSwitchAiInfoEnabled(enabled, title) {
    var resolvedTitle = typeof title === "string" ? title : getRuntimeTitle();
    setTitleScopedStoredBool(SWITCH_AI_INFO_STORAGE_PREFIX, resolvedTitle, enabled);
    if (typeof localStorage !== "undefined") {
        localStorage.switchAiInfo = enabled ? "1" : "0";
    }
}

function setPhysSpecSplitEnabled(enabled, title) {
    var resolvedTitle = typeof title === "string" ? title : getRuntimeTitle();
    setTitleScopedStoredBool(PHYS_SPEC_SPLIT_STORAGE_PREFIX, resolvedTitle, enabled);
    params.set("psSplit", enabled ? "1" : "0");
    var nextUrl = new URL(window.location.href);
    nextUrl.searchParams.set("psSplit", enabled ? "1" : "0");
    window.history.replaceState({}, "", nextUrl.toString());
    syncGameScopedPhysSpecSplitSettings(resolvedTitle);
}

function applyPhysSpecSplitMoveCategories() {
    if (settings.physSpecSplit && getPhysSpecSplitUrlOverride() !== true) {
        return;
    }

    function syncMoveTable(table) {
        if (!table) return;
        for (var moveName in table) {
            var moveData = table[moveName];
            if (!moveData) continue;
            if (settings.physSpecSplit) {
                if (!moveData.category) {
                    var defaultCategory = getDefaultMoveCategoryForName(moveData.name || moveName);
                    if (defaultCategory) moveData.category = defaultCategory;
                }
            } else {
                var moveId = cleanString(moveData.name || moveName);
                var defaultMoveData = MOVES_BY_ID[settings.gen] && MOVES_BY_ID[settings.gen][moveId];
                var moveType = moveData.type || (defaultMoveData && defaultMoveData.type);
                if (moveType) {
                    var categoryData = moveData.category ? moveData : defaultMoveData || moveData;
                    moveData.category = getMoveCategory({ num: settings.gen }, categoryData, moveType);
                }
            }
        }
    }

    calc.MOVES.forEach(syncMoveTable);
    MOVES_BY_ID.forEach(syncMoveTable);
    syncMoveTable(moves);
    syncMoveTable(jsonMoves);
    syncMoveTable(customMoves);
}

function setInvertTypesEnabled(enabled, title) {
    var resolvedTitle = typeof title === "string" ? title : getRuntimeTitle();
    setTitleScopedStoredBool(INVERT_TYPES_STORAGE_PREFIX, resolvedTitle, enabled);
    syncGameScopedInvertTypesSettings(resolvedTitle);
}

function getChallengeModeEnabled(title) {
    var resolvedTitle = typeof title === "string" ? title : getRuntimeTitle();
    if (typeof localStorage !== "undefined") {
        var storedValue = localStorage.getItem(getTitleScopedStorageKey(CHALLENGE_MODE_STORAGE_PREFIX, resolvedTitle));
        if (storedValue === "1") return true;
        if (storedValue === "0") return false;
    }

    if (params.get("challengeMode") === "true") {
        return true;
    }
    if (params.get("challengeMode") === "false") {
        return false;
    }

    return !!(settings && settings.challengeMode);
}

function syncGameScopedChallengeModeSettings(title) {
    var resolvedTitle = typeof title === "string" ? title : getRuntimeTitle();
    settings.challengeMode = getChallengeModeEnabled(resolvedTitle);
}

function setChallengeModeEnabled(enabled, title) {
    var resolvedTitle = typeof title === "string" ? title : getRuntimeTitle();
    setTitleScopedStoredBool(CHALLENGE_MODE_STORAGE_PREFIX, resolvedTitle, enabled);
    syncGameScopedChallengeModeSettings(resolvedTitle);
}

function shouldShowSwitchAiInfo() {
    return Boolean(canUseSwitchAiInfoForTitle() && getSwitchAiInfoEnabled());
}

function normalizeBlankDevMechanics(value) {
    return "vanilla";
}

function normalizeBlankDevColdWeather(value) {
    return ["hail", "snow", "both"].includes(value) ? value : "auto";
}

function getBlankDevConfigDefaults() {
    return {
        gen: settings.gen,
        damageGen: settings.damageGen,
        coldWeather: normalizeBlankDevColdWeather(params.get('coldWeather')),
        typeChart: settings.typeChart,
        switchIn: settings.switchIn,
        gameSwitchIn: settings.switchIn,
        critGen: settings.critGen,
        sourceType: "full",
        hasEvs: settings.hasEvs,
        customPoks: settings.customPoks,
        challengeMode: settings.challengeMode,
        noSwitch: settings.noSwitch,
        physSpecSplit: settings.physSpecSplit,
        invertTypes: settings.invertTypes,
        readIncludes: getBool('readIncludes'),
        hasMastersheet: false,
        showDex: false,
        showAI: false,
        saveExpansion: getBool('saveExpansion'),
        mechanics: normalizeBlankDevMechanics(params.get('mechanics')),
        baseGame: String(params.get('baseGame') || ""),
        titleOverride: ""
    };
}

// --- Global State -----------------------------------------------------------

let DEFAULTS_LOADED = false;
let limitHits     = false;
let securityKey = 0;
gameGen = settings.damageGen


let movePPs = {};

let calcingForSwitchIns = false;
let p1Name              = "";
let changingSets        = false;
// Blank dev starts loading defaults and the stored dataset before initCalc runs.
var initializing        = isBlankDevMode;
let terminalStarted     = false;
let partnerName         = null;
let customLeads         = null;
let showDex = false;
let showAI = false;
let lastClickedWeather = null
let prevTrainerName = null

let bestDmgAgainstCurrent        = 0;
let bestPrioDmgAgainstCurrent    = 0;
let mechanics = "vanilla"

let bestMoveAgainstCurrent       = "";
let bestPrioMoveAgainstCurrent   = "";
let bestMoveAgainstCurrentIndex  = 0;
let currentAiMoves               = [];

let bestAiDmgAgainstCurrent      = 0;
let bestAiMoveAgainstCurrent     = "";
let currentTypeMatchup           = 2;

let dynamicTypeBugActive = true;
let activeBlankDevConfig = null;

function getDynamicCalcTitle(data) {
    return "Evergreen";
}

function getBackupDataTypeChart(data) {
    if (!data || typeof data !== "object") {
        return null;
    }

    const candidate =
        data.type_chart ||
        data.custom_type_chart ||
        data.typeChartData ||
        (data.typeChart && typeof data.typeChart === "object" ? data.typeChart : null);

    return normalizeBackupDataTypeChart(candidate);
}

function normalizeBackupDataTypeChart(candidate) {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
        return null;
    }

    const chart = {};
    for (const attackType in candidate) {
        const sourceRow = candidate[attackType];
        if (!sourceRow || typeof sourceRow !== "object" || Array.isArray(sourceRow)) {
            continue;
        }

        const row = {};
        for (const defendType in sourceRow) {
            const value = normalizeBackupTypeChartValue(sourceRow[defendType]);
            if (value !== null) {
                row[defendType] = value;
            }
        }

        if (Object.keys(row).length) {
            chart[attackType] = row;
        }
    }

    return Object.keys(chart).length ? completeBackupDataTypeChart(chart) : null;
}

function normalizeBackupTypeChartValue(value) {
    const numberValue = Number(value);
    if (numberValue === 0 || numberValue === 0.5 || numberValue === 1 || numberValue === 1.3 || numberValue === 2) {
        return numberValue;
    }
    return null;
}

function completeBackupDataTypeChart(chart) {
    const typeNames = [];
    const addTypeName = function(typeName) {
        if (typeNames.indexOf(typeName) < 0) {
            typeNames.push(typeName);
        }
    };

    for (const attackType in chart) {
        addTypeName(attackType);
        for (const defendType in chart[attackType]) {
            addTypeName(defendType);
        }
    }

    const completeChart = {};
    for (let i = 0; i < typeNames.length; i++) {
        const attackType = typeNames[i];
        const sourceRow = chart[attackType] || {};
        const row = {};
        for (let j = 0; j < typeNames.length; j++) {
            const defendType = typeNames[j];
            row[defendType] = typeof sourceRow[defendType] === "number" ? sourceRow[defendType] : 1;
        }
        completeChart[attackType] = row;
    }

    return completeChart;
}

function clearBackupDataTypeChartOverride(restoreBase) {
    if (restoreBase && settings.backupDataTypeChartActive && typeof settings.backupDataTypeChartBase === "number") {
        settings.typeChart = settings.backupDataTypeChartBase;
        settings.type_chart = settings.typeChart;
    }

    settings.backupDataTypeChartActive = false;
    settings.backupDataTypeChartBase = null;

    if (typeof globalThis !== "undefined" && typeof globalThis.final_type_chart !== "undefined") {
        delete globalThis.final_type_chart;
    }
}

function buildBackupDataFinalTypeChart(chart) {
    const matrix = [];
    for (let i = 0; i < BACKUP_TYPE_CHART_FINAL_TYPES.length; i++) {
        const attackType = BACKUP_TYPE_CHART_FINAL_TYPES[i];
        const row = [];
        for (let j = 0; j < BACKUP_TYPE_CHART_FINAL_TYPES.length; j++) {
            const defendType = BACKUP_TYPE_CHART_FINAL_TYPES[j];
            const value = chart[attackType] && typeof chart[attackType][defendType] === "number"
                ? chart[attackType][defendType]
                : 1;
            row.push(value);
        }
        matrix.push(row);
    }
    return matrix;
}

function backupTypeChartId(typeName) {
    if (typeof cleanString === "function") {
        return cleanString(typeName);
    }
    return String(typeName || "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
}

function syncGlobalBackupTypesById(chartId, chart) {
    if (typeof TYPES_BY_ID === "undefined") {
        return;
    }

    const map = {};
    for (const typeName in chart) {
        map[backupTypeChartId(typeName)] = {
            kind: "Type",
            id: backupTypeChartId(typeName),
            name: typeName,
            effectiveness: { ...chart[typeName] }
        };
    }
    TYPES_BY_ID[chartId] = map;
}

function applyBackupDataTypeChart(data) {
    const customTypeChart = getBackupDataTypeChart(data);
    if (!customTypeChart) {
        clearBackupDataTypeChartOverride(true);
        return false;
    }

    if (!settings.backupDataTypeChartActive) {
        settings.backupDataTypeChartBase = settings.typeChart;
    }

    let chartId = BACKUP_DATA_TYPE_CHART;
    if (typeof calc !== "undefined" && calc && typeof calc.registerCustomTypeChart === "function") {
        chartId = calc.registerCustomTypeChart(customTypeChart, BACKUP_DATA_TYPE_CHART);
    } else if (typeof calc !== "undefined" && calc && calc.TYPE_CHART) {
        calc.TYPE_CHART[chartId] = customTypeChart;
    }
    syncGlobalBackupTypesById(chartId, customTypeChart);

    settings.typeChart = chartId;
    settings.type_chart = chartId;
    settings.backupDataTypeChartActive = true;

    if (typeof typeChart !== "undefined") {
        typeChart = customTypeChart;
    }
    if (typeof globalThis !== "undefined") {
        globalThis.typeChart = customTypeChart;
        globalThis.final_type_chart = buildBackupDataFinalTypeChart(customTypeChart);
    }
    if (typeof gen !== "undefined" && gen && gen.types) {
        gen.types.gen = chartId;
    }

    return true;
}

function isDsSaveReaderBaseGame(baseGameValue = window.baseGame) {
    const normalizedBaseGame = normalizeBaseGameValue(baseGameValue);
    return normalizedBaseGame == "Pt" || normalizedBaseGame == "HGSS" || normalizedBaseGame == "BW";
}

function syncSaveReaderControls() {
    const hasSaveReader = true;
    const saveInputId = isDsSaveReaderBaseGame() ? "save-upload-g45" : "save-upload";
    $('#read-save')
        .toggle(hasSaveReader)
        .attr('for', saveInputId);
}

function normalizeBaseGameValue(baseGameValue) {
    const normalizedValue = String(baseGameValue || "").trim();
    const baseGameAliases = {
        pt: "Pt",
        platinum: "Pt",
        hgss: "HGSS",
        bw: "BW",
        bw2: "BW",
        black2white2: "BW",
        blackwhite: "BW",
        blackwhite2: "BW",
        null: "null",
        imp: "imp",
        incem: "inc_em",
        inc_em: "inc_em",
        g3: "g3",
        gen3: "g3",
        leafgreen: "g3",
        leaf_green: "g3",
        lg: "g3",
        g6: "g6",
        gen6: "g6",
        g7: "g7",
        gen7: "g7",
        radred: "rad_red",
        rad_red: "rad_red",
        unbound: "unbound",
        heartandsoul: "heartandsoul"
    };
    const aliasKey = normalizedValue.toLowerCase().replace(/[^a-z0-9_]/g, "");
    return baseGameAliases[aliasKey] || normalizedValue;
}

const MOVE_NAME_ALIASES = {
    "Solar-Beam": "Solar Beam"
};

function registerMoveAliasesForTable(table) {
    if (!table) {
        return;
    }

    for (var alias in MOVE_NAME_ALIASES) {
        var canonicalName = MOVE_NAME_ALIASES[alias];
        if (table[canonicalName] && typeof table[alias] === "undefined") {
            table[alias] = table[canonicalName];
        }
    }
}

function updateHeaderShellState() {
  if (typeof window.updateMainPageHeaderState !== "function") {
    return;
  }

const currentTitle = TITLE;
  const battleLogEnabled = typeof window.isBattleLogEnabledForTitle !== "function" || window.isBattleLogEnabledForTitle();

  window.updateMainPageHeaderState({
    title: currentTitle,
    showDex,
    showFragsheet: true,
    showBattleLog: battleLogEnabled,
    showMainNav: true
  })
}

window.refreshMainPageHeaderState = updateHeaderShellState

function getBlankDevColdWeather() {
  if (settings.damageGen < 3) return "";
  if (settings.coldWeather === "hail") return "Hail";
  if (settings.coldWeather === "snow") return "Snow";
  return settings.damageGen >= 9 ? "Snow" : "Hail";
}

window.getCurrentDevBlankConfig = function() {
  return null;

  return {
    ...(activeBlankDevConfig || getBlankDevConfigDefaults())
  };
};

// --- Defaults ---------------------------------------------------------------

setSettingsDefaults();

// --- Gen Info ---------------------------------------------------------------

const genInfo = {
    num: 8,
    abilities: { gen: 8 },
    items:     { gen: 8 },
    moves:     { gen: 8 },
    species:   { gen: 8 },
    types:     { gen: 8 },
    natures:   {}
};

SOURCES = window.romhackSourceTitles || {}

function prepareDynamicCalcData(data, options = {}) {
    const skipGameSettings = options.skipGameSettings === true
    npoint_data = data
    backup_data = data
    TITLE = getDynamicCalcTitle(data)
    syncGameScopedSwitchSettings(TITLE);

    if (!skipGameSettings) {
        gameGen = settings.damageGen
        settings.gameSwitchIn = gameGen
        toggleGen3SwitchGuide();
        setGameSettings(TITLE)
        if (typeof applyAutoImportMegasVisibility === "function") {
            applyAutoImportMegasVisibility()
        }
        if (typeof applyHideCurrentAiMonVisibility === "function") {
            applyHideCurrentAiMonVisibility()
        }
        if (typeof setSettingsTogglesFromLocalStorage === "function") {
            setSettingsTogglesFromLocalStorage()
        }
    }
    applyBackupDataTypeChart(data)

    document.title = window.getCalcDisplayTitle(TITLE) + " Calculator"
    setBaseGame(TITLE)
    $('#rom-title').text(window.getCalcDisplayTitle(TITLE)).show()
}

function getCurrentBackupFileName() {
    const sourceId = params.get("data");
    const mappedTitle = sourceId && SOURCES[sourceId] ? SOURCES[sourceId] : "";

    if (mappedTitle && backupFiles[mappedTitle]) {
        return backupFiles[mappedTitle];
    }

    if (backupFiles[TITLE]) {
        return backupFiles[TITLE];
    }

    return null;
}

const backupFileCacheKeys = {};
const trainerOrderFileCacheKeys = {};

function getBackupScriptSrc(backupFileName) {
    const cacheKey = backupFileCacheKeys[backupFileName];
    return `./backups/${backupFileName}.js${cacheKey ? `?${cacheKey}` : ""}`;
}

function getTrainerOrderScriptSrc(backupFileName) {
    const cacheKey = trainerOrderFileCacheKeys[backupFileName];
    return `./backups/trainer_orders/${backupFileName}.js${cacheKey ? `?${cacheKey}` : ""}`;
}

function applyUploadedDataTitle(data) {
    TITLE = getDynamicCalcTitle(data);
    document.title = window.getCalcDisplayTitle(TITLE) + " Calculator";
    $('#rom-title').text(window.getCalcDisplayTitle(TITLE)).show();

    if (typeof window.updateMainPageTitle === "function") {
        window.updateMainPageTitle(TITLE);
    } else {
        updateHeaderShellState();
    }
}

async function loadTrainerOrderFallbackForCurrentTitle() {
    const backupFileName = getCurrentBackupFileName();
    if (!backupFileName || typeof backup_data.order !== "undefined") {
        return;
    }

    await checkAndLoadScript(getTrainerOrderScriptSrc(backupFileName), {
        onLoad: () => {
            if (typeof backup_data.order === "undefined") {
                backup_data.order = trainerOrders
                npoint_data = backup_data
                console.log("loaded harcoded trainer orders")
                // Cached save logs may have rendered before this async fallback.
                // Rebuild their splits now that the authoritative order is ready.
                if (typeof window.isSaveFileBattleLogActive === "function" && window.isSaveFileBattleLogActive()
                    && typeof window.renderBattleLogView === "function") {
                    window.renderBattleLogView(true)
                }
            } else {
                console.log("using preexisting trainer orders in calc data")
            }
        },
        onNotFound: (src) => console.log(`Not found: ${src}`)
    });
}

async function tryLoadStoredDevOverride() {
    if (!settings.devMode || !window.devDataOverrides || typeof window.devDataOverrides.getStoredOverrideRecord !== "function") {
        return false;
    }

    let overrideRecord = null;

    try {
        overrideRecord = await window.devDataOverrides.getStoredOverrideRecord();
    } catch (error) {
        console.error("[DevDataOverride] Failed to read stored override", error)
        return false;
    }

    if (!overrideRecord || !overrideRecord.text) {
        return false;
    }

    try {
        const overrideData = window.devDataOverrides.parseBackupDataScript(overrideRecord.text)
        const bridgeSnapshot = null
        if (!backupFiles[TITLE]) {
            prepareDynamicCalcData(overrideData, { skipGameSettings: isBlankDevMode })
        } else {
            npoint_data = overrideData
            backup_data = overrideData
            applyUploadedDataTitle(overrideData)
        }
        loadDataSource(overrideData)
        await loadTrainerOrderFallbackForCurrentTitle()
        if (bridgeSnapshot) {
            window.devDataOverrides.setActiveBridgeData(bridgeSnapshot, {
                gen: settings.gen, dmgGen: settings.damageGen, types: settings.typeChart,
                critGen: settings.critGen, switchIn: settings.gameSwitchIn,
                evs: settings.hasEvs ? 1 : 0, psSplit: settings.physSpecSplit ? 1 : 0,
                noSwitch: settings.noSwitch ? 1 : 0
            })
        }
        return true;
    } catch (error) {
        console.error("[DevDataOverride] Stored override was invalid, clearing it", error)
        try {
            await window.devDataOverrides.clearStoredOverrideRecord()
        } catch (clearError) {
            console.error("[DevDataOverride] Failed to clear invalid override", clearError)
        }
        if (typeof window.devDataOverrides.refreshControlState === "function") {
            window.devDataOverrides.refreshControlState()
        }
        return false;
    }
}

$(document).ready(async function() {
  $('.genSelection').hide()
  console.log(TITLE)
  if (isSharedCalc) {
    try {
      const { loadSharedCalc } = await import("./calc_ui/shared_calc.mjs");
      const data = await loadSharedCalc(params.get("share"));
      prepareDynamicCalcData(data);
      loadDataSource(data);
    } catch (error) {
      console.error("Could not load shared calc:", error);
      $("#mainResult").text("Could not load shared calc: " + error.message);
    }
    return;
  }
  
  if (await tryLoadStoredDevOverride()) {
    return
  }
  
  if (backupFiles[TITLE]) {
    // Load hardcoded calc data if present
    checkAndLoadScript(getBackupScriptSrc(backupFiles[TITLE]), {
            onLoad: (src) => {
                npoint_data = backup_data
                loadDataSource(npoint_data)

                // Load hardcoded trainer orders if present
                loadTrainerOrderFallbackForCurrentTitle();
            },
            onNotFound: (src) => console.log(`Not found: ${src}`)
    });    
  } else {
	    $.get(npoint, function(data){
	        prepareDynamicCalcData(data)
        loadDataSource(data)

        if (gameGen < 8) {
            $('label[for="snow"]').hide()
        }

        // setTimeout(function() {
        //     if (localStorage["left"]) {
        //         var set = localStorage["right"]
        //         $('.opposing').val(set)
        //         $('.opposing').change()
        //         $('.opposing .select2-chosen').text(set)
        //         if ($('.info-group.opp > * > .forme').is(':visible')) {
        //             $('.info-group.opp > * > .forme').change()
        //         }
        //     }

        //     if (localStorage["right"]) {
        //         $(`[data-id='${localStorage["left"]}']`).click()
        //     }             
        // }, 100)

    }).fail(function(jqXHR, textStatus, errorThrown) {
        console.error(`Failed to load calc data from ${npoint}: ${textStatus}`, errorThrown || jqXHR.status)
    })
  }
})

// Game specific configs and modifications
function setGameSettings(title) {
  clearBackupDataTypeChartOverride(true);
  $('label[for="fog"]').hide()
  settings.readIncludes = false
  settings.hasMastersheet = false
  mechanics = "vanilla"
  save_expansion = false
  showDex = false
  showAI = false
  $('#ms-link').hide()
  $('#redux-lvl').hide()
    $('.unbound-effects').hide()
  $('#terrain-bar').toggleClass('hide', false)
  $('#maxL').next().remove()
  $('#maxR').next().remove() 
  // Evergreen (FireRed base): Gen 3 damage and type chart, Gen 3 switch-ins, Gen 8 move/species data.
  gameGen = 3
  settings.gen = 8
  settings.gameSwitchIn = 3;
  settings.switchIn = 3
  settings.damageGen = 3;
  settings.typeChart = 3;
  settings.sourceType = "full"
  settings.critGen = 5;
  save_expansion = false
  settings.hasMastersheet = false;
  showDex = true
  showAI = false
  $('label[for="snow"]').hide()
  $('#open-dex, #main-nav-dex').toggle(showDex)
  $('#dex-show').hide()
  $('#show-ai').hide()

  updateHeaderShellState()

  toggleGen3SwitchGuide();
  syncGameScopedChallengeModeSettings(title);
  syncGameScopedPhysSpecSplitSettings(title);
  syncGameScopedInvertTypesSettings(title);
}

function toggleGen3SwitchGuide() {
  if (typeof settings === "undefined") return;
  if (settings.gameSwitchIn == 3) {
    $("#gen3-switch-guide").removeClass("hide");
  } else {
    $("#gen3-switch-guide").addClass("hide");
  }
}

INC_EM = false
// This fork is an Evergreen-only calc: the title is fixed, so game settings apply before the data loads.
TITLE = "Evergreen"
syncGameScopedSwitchSettings(TITLE);
setGameSettings(TITLE)

function setBaseGame(title) {
    // Evergreen is a FireRed hack: the Gen 3 save reader (js/savereaders/savereader_g3.js) handles uploads.
    window.baseGame = "g3"
    baseVersion = ""
    $('#rom-title').text(window.getCalcDisplayTitle(TITLE)).show()
    
    syncSaveReaderControls()

    if (typeof window.updateMainPageTitle === "function") {
      window.updateMainPageTitle(TITLE)
    }

    updateHeaderShellState()
}

function initCalc() {
  
  initializing = true
  setTimeout(function() {
    initializing = false
  }, 2000)

  var head= document.getElementsByTagName('head')[0];
  var script= document.createElement('script');
  // Runs shared_controls.js again once the data is loaded (as upstream does), reusing the page's versioned URL.
  var sharedControlsTag = document.querySelector('script[src*="shared_controls.js"]');
  script.src= sharedControlsTag ? sharedControlsTag.getAttribute('src') : './js/shared_controls.js';
  head.appendChild(script);

  memoizedCalc = deepMemoize(calculateAllMoves);
}

function toImportedBaseStats(bs) {
    if (!bs) {
        return {};
    }
    return {
        "atk": bs["at"],
        "def": bs["df"],
        "hp": bs["hp"],
        "spa": bs["sa"],
        "spd": bs["sd"],
        "spe": bs["sp"],
    };
}

function applyImportedSpeciesFormData(target, jsonPok) {
    if (!target || !jsonPok) {
        return;
    }
    if (jsonPok.hasOwnProperty("baseSpecies")) {
        target["baseSpecies"] = jsonPok["baseSpecies"];
    }
    if (Array.isArray(jsonPok["otherFormes"])) {
        target["otherFormes"] = jsonPok["otherFormes"].slice();
    }
    for (const field of ["weightkg", "heightm", "forme"]) {
        if (Object.prototype.hasOwnProperty.call(jsonPok, field)) {
            target[field] = jsonPok[field];
        }
    }
}

// Allows both explicit pokemon names "Rotom-Heat" or smogon ID style "rotomheat"
function loadPoksData() {
    console.log("patching changed mons...")
    

    for (pok in pokedex) {
        if (pok.includes("Glitched")) {
            continue
        }

        const pokId = cleanString(pok)
        const speciesEntry = SPECIES_BY_ID[gen] && SPECIES_BY_ID[gen][pokId]
        if (!speciesEntry) {
            continue
        }
        const pokName = speciesEntry.name

        // Allow import of Farfetch'd w/ unicode standard apostrophe
        if (pokName == "Farfetch’d" && !poksData["Farfetch’d"]) {
          jsonPok = poksData["Farfetch'd"] || poksData["farfetchd"] ;
        }
        else if (poksData[pokName] || poksData[pokId]) {
            jsonPok = poksData[pokId] || poksData[pokName] 
        } else {           
           continue //skip weird smogon pokemon and arceus forms
        }
        

        if (!jsonPok) {
            console.log(`${pokName} not found in data source`)
            continue
        }

        pokedex[pokName]["bs"] = jsonPok["bs"]
        pokedex[pokName]["baseStats"] = toImportedBaseStats(jsonPok["bs"])

        if (jsonPok["types"]) {
            pokedex[pokName]["types"] = jsonPok["types"]
        }
        applyImportedSpeciesFormData(pokedex[pokName], jsonPok)
        
        if (jsonPok.hasOwnProperty("abilities")) {
            pokedex[pok]["abilities"] = jsonPok["abilities"]
            
        }
        

        speciesEntry.types = jsonPok["types"]
        speciesEntry.baseStats = toImportedBaseStats(jsonPok["bs"])
        applyImportedSpeciesFormData(speciesEntry, jsonPok)
    }

    if (settings.customPoks == 1) {
        for (pok in poksData) {
            var pok_id = cleanString(pok)
            const importedName = pok

            if (typeof SPECIES_BY_ID[gen][pok_id] === "undefined" || SPECIES_BY_ID[gen][pok_id].name != importedName) {

                if (!poksData[pok]) {
                    console.log(pok)
                    continue
                } 

                console.log(`Creating custom pok: ${pok}`)

                poksData[pok]["baseStats"] = toImportedBaseStats(poksData[pok]["bs"])
                poksData[pok]["id"] = pok_id
                poksData[pok]["kind"] = "Species"
                poksData[pok]["name"] = importedName
                applyImportedSpeciesFormData(poksData[pok], poksData[pok])
                SPECIES_BY_ID[gen][pok_id] = poksData[pok]
                pokedex[importedName] = poksData[pok]
            }     
        }
    }

}

function applyExportedMoveData(target, source, moveName, moveId) {
  var targetMove = target || {}
  var existingFlags = targetMove.flags
  Object.assign(targetMove, source)

  // A ROM's effect code is authoritative for whether a move always crits.
  // This also clears stale vanilla metadata (for example, Gen 7 Zippy Zap)
  // when the ROM uses a newer non-critical effect for the same move.
  if (!Object.prototype.hasOwnProperty.call(source, "willCrit") &&
      Object.prototype.hasOwnProperty.call(source, "eff")) {
    targetMove.willCrit = source.eff === "ALWAYS"
  }

  var basePower = getLockedMoveBasePower(moveName)
  if (typeof basePower === "undefined") {
    basePower = typeof source.basePower === "undefined" ? source.bp : source.basePower
  }
  targetMove.name = moveName
  targetMove.id = moveId
  targetMove.bp = basePower
  targetMove.basePower = basePower
  targetMove.flags = Object.assign({}, existingFlags || {}, source.flags || {})
  return targetMove
}

function loadMovesData() {
  for (move in moves) {
    var moveId = cleanString(move)
    var moveName = moveId

    if (MOVES_BY_ID[gen][moveId]) {
        moveName = MOVES_BY_ID[gen][moveId].name

    } else {
        console.log(`${moveId} not found`)
        continue
    }

    if (jsonMoves[moveName]) {
        jsonMove = jsonMoves[moveName]
    } else if (jsonMoves[moveId]){
        jsonMove = jsonMoves[moveId]
    } else {
        continue //completely overite if custom move data found
    }

    if (moveName == '(No Move)') {
        continue
    }

    moves[moveName]["bp"] = jsonMove["basePower"] || jsonMove["bp"]

    MOVES_BY_ID[g][moveId].basePower = jsonMove["basePower"] || jsonMove["bp"]

    var special_case_power_overrides = {
      "Return": 102,
      "Magnitude": 70
    }

    

    if (moveName in special_case_power_overrides) {
      moves[moveName]["bp"] = special_case_power_overrides[moveName]
      MOVES_BY_ID[g][moveId].basePower = special_case_power_overrides[moveName]
    }
        
    var optional_move_params = ["type", "category", "e_id", "multihit", "target", "critRatio", "recoil", "drain", "heal", "overrideBP", "secondaries", "priority", "willCrit", "sf"]
    for (n in optional_move_params) {
        var param = optional_move_params[n]
        if (Object.prototype.hasOwnProperty.call(jsonMove, param)) {
          moves[moveName][param] = jsonMove[param]
          MOVES_BY_ID[g][moveId][param] = jsonMove[param]  

          // if (jsonMove[param] && param == "sf") {
          //   moves[moveName]["secondaries"] = true
          //   MOVES_BY_ID[g][moveId]["secondaries"] = true
          // }
        }
    }

    var optional_flag_params = ["makesContact", "isPunch", "isBite", "isBullet", "isSound", "isPulse", "isKick", "isSword", "isBone", "isWind", "isTail", "isDrill"]  
    var move_flag_aliases = {
      makesContact: "contact",
      isPunch: "punch",
      isBite: "bite",
      isBullet: "bullet",
      isSound: "sound",
      isPulse: "pulse",
      isKick: "kick",
      isSword: "sword",
      isBone: "bone",
      isWind: "wind",
      isTail: "tail",
      isDrill: "drill"
    }
    for (n in optional_flag_params) {
        var param = optional_flag_params[n]
        if (jsonMove[param]) {
          moves[moveName][param] = jsonMove[param]
          MOVES_BY_ID[g][moveId]["flags"][param] = jsonMove[param]
          if (move_flag_aliases[param]) {
            MOVES_BY_ID[g][moveId]["flags"][move_flag_aliases[param]] = jsonMove[param]
          }
        }
    }

    if (jsonMove['flags']) {
      if (jsonMove['flags']['punch']) {
          moves[moveName]['isPunch'] = true
          MOVES_BY_ID[g][moveId]["flags"]["punch"] = 1
      }
      if (jsonMove['flags']['sound']) {
          moves[moveName]['isSound'] = true
          MOVES_BY_ID[g][moveId]["flags"]["sound"] = 1
      }
    }

    if (moves[moveName]["multihit"] && moves[moveName]["multihit"][0] && moves[moveName]["multihit"][0] == moves[moveName]["multihit"][1] ) {
        MOVES_BY_ID[g][moveId].multihit  = moves[moveName]["multihit"][0]
        moves[moveName]["multihit"] =  moves[moveName]["multihit"][0]

    }

  }

  for (move in jsonMoves) {
    var moveId = cleanString(move)
    var moveName = moveId

    if (MOVES_BY_ID[gen][moveId]) {
        var moveName = MOVES_BY_ID[gen][moveId].name
    } else {
        console.log(`${moveId} not found`)

        if (moveId == move) {
            continue //skip this move if importing using normalized move names    
        }
        moveName = move
        
    }

    var exportedMove = jsonMoves[moveName] || jsonMoves[moveId] || jsonMoves[move]

    // Later-generation names can already exist in the Gen 9 UI table even when
    // they do not exist in the selected generation. Apply the ROM data instead
    // of mistaking those vanilla entries for already-loaded custom moves.
    if (moves[moveName]) {
        moves[moveName] = applyExportedMoveData(moves[moveName], exportedMove, moveName, moveId)
        MOVES_BY_ID[g][moveId] = applyExportedMoveData(
          MOVES_BY_ID[g][moveId] || Object.assign({}, MOVES_BY_ID[8][moveId] || {}),
          exportedMove,
          moveName,
          moveId
        )
        MOVES_BY_ID[8][moveId] = applyExportedMoveData(MOVES_BY_ID[8][moveId], exportedMove, moveName, moveId)
    } else {
        // custom move
        console.log(`Creating custom move ${moveName}`)
        exportedMove["flags"] = exportedMove["flags"] || {}
        exportedMove["name"] = move

        if (settings.damageGen == 3) {
            if (['Normal', 'Fighting', 'Flying', 'Ground', 'Rock', 'Bug', 'Ghost', 'Poison', 'Steel'].includes(exportedMove.type)) {
                exportedMove["category"] = "Physical"
            } else {
                exportedMove["category"] = "Special"
            }
        }

        moves[moveName] = applyExportedMoveData(null, exportedMove, moveName, moveId)
        MOVES_BY_ID[g][moveId] = applyExportedMoveData(
          Object.assign({}, MOVES_BY_ID[8][moveId] || {}),
          exportedMove,
          moveName,
          moveId
        )
        MOVES_BY_ID[8][moveId] = applyExportedMoveData(MOVES_BY_ID[8][moveId], exportedMove, moveName, moveId)
    }
  }

    registerMoveAliasesForTable(moves)
    registerMoveAliasesForTable(jsonMoves)
    registerMoveAliasesForTable(backup_moves)

    // Post move data loading, game specific adjustments
  
    

    

}

function loadDataSource(data) {
    applyBackupDataTypeChart(data)
    const isBlankSlateData = !!(data && data.__blankSlate)
    const blankTrainerData = isBlankSlateData ? (data.trainers || {}) : null

    SETDEX_BW = blankTrainerData || data
    setdex = blankTrainerData || data

    if (settings.sourceType == "full") {
        SETDEX_BW = data["formatted_sets"]
        setdex = data["formatted_sets"]

        hasPokReplacements = false
        pok_subs = {}

        if (data.poks_replacements) {
            hasPokReplacements = true
            pok_subs = data.poks_replacements
        }

        for (let pok in pok_subs) {
            if (data["formatted_sets"][pok] && typeof data["formatted_sets"][pok_subs[pok]]  == "undefined" ) {
                data["formatted_sets"][pok_subs[pok]] = data["formatted_sets"][pok]
                delete data["formatted_sets"][pok]
            }

            if (data.poks[pok]) {
                data.poks[pok_subs[pok]] = data.poks[pok]
            }
        }
    }

    TR_NAMES = get_trainer_names()
    if ('move_replacements' in data) {
        CHANGES = data['move_replacements']
        moveChanges[TITLE] = data['move_replacements']
    } else {
        CHANGES = {}
    }
    if ('ability_replacements' in data) {
        abilityChanges[TITLE] = data['ability_replacements']
    } 
    if ('item_replacements' in data) {
        itemChanges[TITLE] = data['item_replacements']
    } 

    
    jsonMoves = data["moves"]
    customMoves = data["custom_moves"]
    var jsonMove

    if (settings.sourceType == "full") {
      poksData = data["poks"]
      if (!isBlankSlateData) loadPoksData()
      

      moveData = data["moves"]
      backup_moves = data["moves"]
      if (!isBlankSlateData) loadMovesData()
    }

    if (settings.readIncludes) {
      const embeddedIncludes = data && data["includes"]
      const requiredIncludeKeys = ["poks", "moves", "items", "growths", "abilities"]
      const hasCompleteEmbeddedIncludes = embeddedIncludes && requiredIncludeKeys.every(function(key) {
        return Array.isArray(embeddedIncludes[key]) && embeddedIncludes[key].length > 0
      })
      const includeSource = hasCompleteEmbeddedIncludes ? embeddedIncludes : null

      if (includeSource) {
        // Save readers extend some tables in place, so never mutate shared defaults
        // or the backup payload supplied by Ddex.
        includes = {}
        requiredIncludeKeys.forEach(function(key) {
          includes[key] = includeSource[key].slice()
        })
        sav_pok_names = includes["poks"]
        sav_move_names = includes["moves"]
        sav_item_names = includes["items"]
        sav_pok_growths = includes["growths"]
        sav_abilities = includes["abilities"]
        if (typeof window.extendSavArraysToGen67 === "function") {
          window.extendSavArraysToGen67()
        }
      } else {
        console.warn("Save include tables were requested but are unavailable.")
      }
    }
    $('#save-pok').show()

    if (window.customOpponentTeams) {
        window.customOpponentTeams.loadStoredTeams()
    }
    applyPhysSpecSplitMoveCategories()
    initCalc() 

    if (localStorage.customsets) {
        console.log("loading box")
        customSets = JSON.parse(localStorage.customsets);
        updateDex(customSets)
    }

    if (!rememberHpStatusEnabled()) {
        resetAllPlayerCustomSetStatusesToHealthy({ syncActiveUi: true });
    }

    if (localStorage.customsets) {
        get_box()
        displayParty()
    }
    
    customLeads = get_custom_trainer_names()
    localStorage.customLeads = JSON.stringify(customLeads)

    moves['(No Move)'] = moves['-'] = {
        "bp": 0,
        "category": "Status",
        "type": "Normal"
    }  
}

// Initializes set selection list UI

function loadDefaultLists() {
  syncTrainerAiTagAvailability()
  $(".player.set-selector").select2({
    formatResult: function (object) {
      if ($("#randoms").prop("checked")) {
        return object.pokemon;
      } else {
        // return object.text;
        return object.set ? ("&nbsp;&nbsp;&nbsp;" + object.text) : ("<b>" + object.text + "</b>");
      }
    },
    query: function (query) {
      var pageSize = 30;
      var results = [];
      var options = getSetOptions();
      for (var i = 0; i < options.length; i++) {
        var option = options[i];
        if (option.isCustomOpponentTeam) continue;
        // var pokeName = option.pokemon.toUpperCase();
        var fullName = option.text.toUpperCase();
        if (!query.term || query.term.toUpperCase().split(" ").every(function (term) {
          // return pokeName.indexOf(term) === 0 || pokeName.indexOf("-" + term) >= 0;
          return fullName.indexOf(term) === 0 || fullName.indexOf("-" + term) >= 0 || fullName.indexOf(" " + term) >= 0 || fullName.indexOf("(" + term) >= 0;
          // return fullName.indexOf(term) === 0 || fullName.indexOf("-" + term) >= 0 || fullName.indexOf("(" + term) >= 0;
        })) {
          if ($("#randoms").prop("checked")) {
            if (option.id) results.push(option);
          } else {
            results.push(option);
          }
        }
      }
      query.callback({
        results: results.slice((query.page - 1) * pageSize, query.page * pageSize),
        more: results.length >= query.page * pageSize
      });
    }
  });
  $(".opposing.set-selector").select2({
    formatResult: function (object) {
      if ($("#randoms").prop("checked")) {
        return object.pokemon;
      } else {
        // return object.text;
        return object.set ? ("&nbsp;&nbsp;&nbsp;" + object.text) : ("<b>" + object.text + "</b>");
      }
    },
    query: function (query) {
      var pageSize = 30;
      var results = [];
      var options = getSetOptions();
      var customTeamsOnly = window.customOpponentTeams && window.customOpponentTeams.showCustomTeamsOnly();
      for (var i = 0; i < options.length; i++) {
        var option = options[i];
        if (customTeamsOnly && !option.isCustomOpponentTeam) continue;
        // var pokeName = option.pokemon.toUpperCase();
        var fullName = option.text.toUpperCase();
        if (!query.term || query.term.toUpperCase().split(" ").every(function (term) {
          // return pokeName.indexOf(term) === 0 || pokeName.indexOf("-" + term) >= 0;
          return fullName.indexOf(term) === 0 || fullName.indexOf("-" + term) >= 0 || fullName.indexOf(" " + term) >= 0 || fullName.indexOf("(" + term) >= 0;
          // return fullName.indexOf(term) === 0 || fullName.indexOf("-" + term) >= 0 || fullName.indexOf("(" + term) >= 0;
        })) {
          if ($("#randoms").prop("checked")) {
            if (option.id) results.push(option);
          } else {
            results.push(option);
          }
        }
      }
      query.callback({
        results: results.slice((query.page - 1) * pageSize, query.page * pageSize),
        more: results.length >= query.page * pageSize
      });
    }
  });
}
