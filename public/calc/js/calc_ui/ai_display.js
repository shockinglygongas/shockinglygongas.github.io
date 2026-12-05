const GEN4_AI_FLAG_RENDER_ORDER = {
    ai1: { option: "basic", title: "BASIC AI" },
    ai2: { option: "strong", title: "EVALUATE ATKS AI" },
    ai3: { option: "expert", title: "EXPERT AI" },
    ai4: { option: "setupFirstTurn", title: "1ST TURN SETUP AI" },
    ai5: { option: "risky", title: "RISKY AI" },
    ai6: { option: "damagePriority", title: "PRIO DAMAGE AI" },
    ai7: { option: "batonPass", title: "BATON PASS AI" },
    ai9: { option: "checkHp", title: "CHECK HP AI" },
    ai10: { option: "weather", title: "WEATHER AI" },
    ai11: { option: "harrassment", title: "HARASS AI" }
}

const GEN4_DOUBLES_AI_RENDER_ORDER = [
    { option: "doubleEnemy", title: "DOUBLES ENEMY AI" },
    { option: "doubleAlly", title: "DOUBLES ALLY AI" }
]

function escapeAiHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")
}

function getVisibleGen4AiSections() {
    let visibleSections = []

    $('#ai-tags .ai-tag:visible').each(function() {
        let sectionConfig = GEN4_AI_FLAG_RENDER_ORDER[this.id]
        if (sectionConfig) {
            visibleSections.push(sectionConfig)
        }
    })

    return visibleSections
}

function shouldRenderGen4DoublesAi() {
    return $('#doubles-format').is(':checked') || $('#ai8:visible').length > 0
}

function renderAiBlocks(blocks) {
    let html = ""

    if (!Array.isArray(blocks)) {
        return html
    }

    for (let i = 0; i < blocks.length; i++) {
        let block = blocks[i]
        if (!block || !block.type) {
            continue
        }

        if (block.type === "spacer") {
            html += `<div class="ai-spacer"></div>`
            continue
        }

        if (block.type === "line") {
            let indent = Number.isFinite(block.indent) ? block.indent : 0
            let text = block.text ? block.text : ""
            html += `<div class="ai-line" style="--ai-indent:${indent};">${escapeAiHtml(text)}</div>`
            continue
        }

        if (block.type === "list") {
            let title = block.title ? `<div class="ai-list-title">${escapeAiHtml(block.title)}</div>` : ""
            let items = Array.isArray(block.items) ? block.items : []
            let itemHtml = items.map(item => `<li>${escapeAiHtml(item)}</li>`).join("")
            html += `<div class="ai-list-block">${title}<ul class="ai-list">${itemHtml}</ul></div>`
        }
    }

    return html
}

function getAiHeaderLinkHtml() {
    return ""
}

window.configuredTrainerAiMask = null

function syncTrainerAiTagAvailability() {
    let hasAiData = typeof setdex !== "undefined" && setdex && Object.keys(setdex).some(function(speciesName) {
        return Object.keys(setdex[speciesName] || {}).some(function(setName) {
            let set = setdex[speciesName][setName]
            if (!set) return false
            let ai = set.ai
            return (ai !== null && ai !== undefined && ai !== "" && Number.isInteger(Number(ai)) && Number(ai) >= 0) ||
                (Array.isArray(set.ai_tags) && set.ai_tags.length > 0)
        })
    })
    $('#ai-tags').prop('hidden', !hasAiData)
}

// Evergreen uses Gen 3 AI: no per-trainer AI flag badges.
function syncConfiguredTrainerAi(ai, generation) {
    window.configuredTrainerAiMask = null
    $('#ai-container').hide().empty()
    $('#ai5').text('Risky').removeAttr('title')
    $('#ai6').text('Dmg Prio').attr('title', 'Prioritize Damage AI')
}

$(document).on('click', '#ai-container .ai-close', function() {
    $('#ai-container').hide()
    $('#show-ai').trigger('focus')
})
$(document).on('keydown', function(event) {
    if (event.key === 'Escape') $('#ai-container').hide()
})
$(document).on('keydown', '#show-ai', function(event) {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); $(this).trigger('click') }
})

$(document).on('click', '#show-ai', function(event) {
        
        let selectedMoveBtn = $(".results-right .visually-hidden:checked + .btn")
        if (selectedMoveBtn.length === 0) {
            alert("Select an AI trainer move first to view its AI logic.")
            return
        }

        let move = selectedMoveBtn.text().trim()
        

        if (gameGen == 4) {
            $("#ai-container").toggle()
            if ($('#ai-container:visible').length === 0) {
                return
            }

            if (!move) {
                return
            }

            let moveData = moves[move]
            if (!moveData || moveData.e_id === undefined || moveData.e_id === null) {
                $("#ai-container").html(`<div class="ai-empty">No AI data found for ${escapeAiHtml(move)}.</div>`)
                return
            }

            let visibleSections = getVisibleGen4AiSections()
            let sectionsToRender = visibleSections.slice()
            let aiQueryOptions = {
                moveName: move,
                moveType: moveData.type
            }

            if (shouldRenderGen4DoublesAi()) {
                aiQueryOptions.double = true
                aiQueryOptions.doubleEnemy = true
                aiQueryOptions.doubleAlly = true
                sectionsToRender = sectionsToRender.concat(GEN4_DOUBLES_AI_RENDER_ORDER)
            }

            for (let i = 0; i < visibleSections.length; i++) {
                aiQueryOptions[visibleSections[i].option] = true
            }

            let aiInfo = getAiTextByEffectId(moveData.e_id, aiQueryOptions)
            let aiHtml = ""

            aiHtml += `<div class="ai-header"><h2>${escapeAiHtml(move)} AI: Effect ${escapeAiHtml(aiInfo.effectId)}</h2>${getAiHeaderLinkHtml()}</div>`

            let sectionsRendered = 0
            for (let i = 0; i < sectionsToRender.length; i++) {
                let sectionConfig = sectionsToRender[i]
                let section = aiInfo && aiInfo.ai ? aiInfo.ai[sectionConfig.option] : null
                if (!section) {
                    continue
                }

                aiHtml += `<div class="ai-section">`
                aiHtml += `<div class="ai-section-title">${escapeAiHtml(sectionConfig.title)}</div>`
                aiHtml += `<div class="ai-lines">${renderAiBlocks(section.blocks)}</div>`
                aiHtml += `</div>`
                sectionsRendered += 1
            }

            if (sectionsRendered === 0) {
                aiHtml += `<div class="ai-empty">No AI logic found for the flags visible on this trainer set.</div>`
            }

            $("#ai-container").html(aiHtml)
            return
        }    
   })
