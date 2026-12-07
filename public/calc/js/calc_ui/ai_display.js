// Opposing trainer's AI flags (FireRed's AI script flags, read from the ROM by build_calc.py into each set's "ai" bitmask),
// shown as badges above Pokémon 2. Bits are pokefirered's AI_SCRIPT_* flags.
// Badges are [name, bits, tooltip], named and ordered as in Gongas's AI flag sheet (tooltips from it too). A badge shows
// when the trainer has all of its bits: "Expert" is Check Bad Move + Try To Faint + Check Viability (bits 0-2).
const GEN3_AI_FLAGS = [
    ['Expert', 0x07, 'CheckBadMove - Gives the Type Chart knowledge to the AI.\nCheckViability - Has some sense of strategy with status moves.\n' +
        'TryToKO - If the AI sees a kill with a move, it will go for it.'],
    ['Double Battle', 0x80, 'In FRLG, double battle opponents flip a coin when choosing who to target. After deciding who to look at between your two slots, ' +
        'they will then calculate their damage and which attack to use as if it was a single battle. This way, you cannot "bait kills" into one slot, ' +
        'as they can simply flip a coin and choose the other slot, meaning they\'ll completely ignore your "bait".'],
    ['Risky', 0x10, '50% of the time, the AI will prioritize risky attacks, such as high-crit moves, Explosion, Self-Destruct, and omni-boost moves.'],
    ['Baton Pass', 0x40, 'If the trainer has Baton Pass, it will have a 92% chance to get a +3 incentive to use any status move, period. ' +
        'If the trainer does NOT have Baton Pass, it will have a 63% chance to get a +3 incentive to use any status move, period.'],
    ['Status', 0x08, 'On the very first turn of the fight, the AI will have a 90% chance to get a +10 incentive (over kills) to use status moves with the following effects:\n' +
        '- Status moves that raise your own stats\n- Status moves that lower target\'s stats\n- Reflect & Light Screen\n- Conversion\n' +
        '- Status moves that inflict a status condition\n- Yawn\n- Leech Seed\n- Substitute\n- Curse\n- Torment\n- Ingrain\n- Imprison\n- Spikes'],
    ['Damage Prio', 0x20, 'The AI will have a 60% chance to get a +2 incentive to use moves with the following effects:\n' +
        '- Moves that need recharging\n- Explosion\n- Selfdestruct\n- Dream Eater\n- Solarbeam\n- Focus Punch\n- Superpower\n- Overheat\n- Leaf Storm'],
    ['HP Aware', 0x100, 'Picks moves based on its own and the target\'s remaining HP.'],
]

function syncTrainerAiTagAvailability() {
    let hasAiData = typeof setdex !== "undefined" && setdex && Object.keys(setdex).some(function(speciesName) {
        return Object.values(setdex[speciesName] || {}).some(function(set) {
            return set && Number.isInteger(set.ai)
        })
    })
    $('#ai-tags').prop('hidden', !hasAiData)
}

// Clicking a badge opens its description in a box under the row; clicking it again (or another trainer without it) closes it.
let openAiFlag = null

function showAiFlagInfo() {
    let flag = GEN3_AI_FLAGS.find(([name]) => name === openAiFlag)
    $('#ai-tags .ai-flag').each(function() { $(this).toggleClass('active', $(this).text() === openAiFlag) })
    $('#ai-flag-info').prop('hidden', !flag).empty()
    if (flag) $('#ai-flag-info').append($('<b>').text(flag[0] + ' AI'), $('<div>').text(flag[2]))
    // The sprite and the nature/ability/item selectors are absolutely placed: push them down by the box's height too.
    $('#p2').css('--ai-info-h', flag && $('#ai-flag-info').is(':visible') ? $('#ai-flag-info').outerHeight(true) + 'px' : '')
    if (typeof placePanelItemIcon === 'function') placePanelItemIcon($('#p2'))
}

$(document).on('click', '#ai-tags .ai-flag', function() {
    openAiFlag = openAiFlag === $(this).text() ? null : $(this).text()
    showAiFlagInfo()
})

function syncConfiguredTrainerAi(ai) {
    let mask = Number.isInteger(ai) ? ai : 0
    let flags = GEN3_AI_FLAGS.filter(([name, bits]) => (mask & bits) === bits)
    $('#ai-tags').html(flags.map(([name, bits, tip]) => `<div class="ai-flag" title="${tip.replace(/"/g, '&quot;')}">${name}</div>`).join(''))
    if (!flags.some(([name]) => name === openAiFlag)) openAiFlag = null
    showAiFlagInfo()
}
