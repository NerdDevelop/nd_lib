-- nd_lib locales loader
-- Copyright (c) Nerd Developer

Locales = Locales or {}

local function safeLoad(code)
    local ok, err = pcall(function()
        load(code)()
    end)
    if not ok then
        print(('[nd_lib] Locale load error: %s'):format(err))
    end
end

local res = GetCurrentResourceName()
for _, lang in ipairs({ 'ar', 'en', 'tr', 'fr', 'es' }) do
    local raw = LoadResourceFile(res, ('locales/%s.lua'):format(lang))
    if raw and raw ~= '' then
        safeLoad(raw)
    end
end

---@param key string
---@param vars table?
function _L(key, vars)
    local locale = (Config and Config.Locale) or 'en'
    local dict = (Locales and Locales[locale]) or Locales.en or {}
    local str = dict[key] or (Locales.en and Locales.en[key]) or key
    if type(vars) == 'table' then
        for k, v in pairs(vars) do
            str = str:gsub('{' .. k .. '}', tostring(v))
        end
    end
    return str
end

