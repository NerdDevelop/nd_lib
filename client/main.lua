-- nd_lib
-- Copyright (c) Nerd Developer
-- NUI minigames library

local active = false
local activeCb = nil
local activeId = 0

local function focus(on)
    SetNuiFocus(on, on)
    -- keepInput = false so gameplay controls don't bleed through (punch / look around)
    SetNuiFocusKeepInput(false)
end

local function finish(success)
    if not active then return end
    active = false
    focus(false)
    SendNUIMessage({ action = 'close' })
    if activeCb then
        local cb = activeCb
        activeCb = nil
        cb(success == true)
    end
end

RegisterNUICallback('nd_lib_finish', function(data, cb)
    local ok = data and data.success == true
    finish(ok)
    cb('ok')
end)

RegisterNUICallback('nd_lib_cancel', function(_, cb)
    finish(false)
    cb('ok')
end)

AddEventHandler('onResourceStop', function(res)
    if res ~= GetCurrentResourceName() then return end
    finish(false)
end)

-- Hard block gameplay controls while minigame is open
CreateThread(function()
    while true do
        if active then
            DisableAllControlActions(0)
            DisableAllControlActions(1)
            DisableAllControlActions(2)
            DisablePlayerFiring(PlayerId(), true)
            -- allow ESC to still reach NUI cancel handling
            EnableControlAction(0, 322, true) -- ESC
            EnableControlAction(0, 200, true) -- P (pause)
            Wait(0)
        else
            Wait(200)
        end
    end
end)

---@param gameType string
---@param opts table
---@param cb fun(success:boolean)
local function StartMinigame(gameType, opts, cb)
    if active then
        if cb then cb(false) end
        return
    end
    active = true
    activeCb = cb
    activeId = activeId + 1

    focus(true)
    SendNUIMessage({
        action = 'open',
        payload = {
            id = activeId,
            type = tostring(gameType or 'timing'),
            opts = opts or {},
            locale = {
                global_title = _L('global_title'),
                global_cancel = _L('global_cancel'),
                key_space = _L('key_space'),
                timing_title = _L('timing_title'),
                timing_sub = _L('timing_sub'),
                sequence_title = _L('sequence_title'),
                sequence_sub = _L('sequence_sub'),
                watch = _L('watch'),
                your_turn = _L('your_turn'),
                typing_title = _L('typing_title'),
                typing_sub = _L('typing_sub'),
                pattern_title = _L('pattern_title'),
                pattern_sub = _L('pattern_sub'),
                dial_title = _L('dial_title'),
                dial_sub = _L('dial_sub'),
            },
        }
    })
end

exports('StartMinigame', StartMinigame)

