// Replaces HZLA's catalog of supported hacks (the games this fork serves are in js/game_config.js).
window.romhackSourceTitles = {};
window.getCalcDisplayTitle = function (title) { return title || (window.GAME && GAME.title) || "Evergreen"; };
