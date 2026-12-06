// Opposing trainer's AI flags (FireRed's AI script flags, read from the ROM by build_calc.py into each set's "ai" bitmask),
// shown as badges above Pokémon 2. Bit order matches pokefirered's AI_SCRIPT_* flags.
const GEN3_AI_FLAGS = ['Check Bad Move', 'Try To Faint', 'Check Viability', 'Setup First Turn', 'Risky',
    'Prefer Strongest Move', 'Prefer Baton Pass', 'Double Battle', 'HP Aware']
const AI_FLAGS_DOC = 'https://docs.google.com/spreadsheets/d/1uslBZd7GCl4I2BCYr3JrvngLNZPNI2YCL2T8ZCM7HBU/edit?gid=464494144#gid=464494144'

$(document).on('click', '#ai-tags .ai-flag', function() {
    window.open(AI_FLAGS_DOC, '_blank', 'noopener')
})

function syncTrainerAiTagAvailability() {
    let hasAiData = typeof setdex !== "undefined" && setdex && Object.keys(setdex).some(function(speciesName) {
        return Object.values(setdex[speciesName] || {}).some(function(set) {
            return set && Number.isInteger(set.ai)
        })
    })
    $('#ai-tags').prop('hidden', !hasAiData)
}

function syncConfiguredTrainerAi(ai) {
    let mask = Number.isInteger(ai) ? ai : 0
    $('#ai-tags').html(GEN3_AI_FLAGS.filter((flag, bit) => mask & (1 << bit))
        .map((name) => `<div class="ai-flag" title="${name} AI">${name}</div>`).join(''))
}
