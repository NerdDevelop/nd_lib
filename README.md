## nd_lib

Nerd Developer NUI minigames library for FiveM.

### العربية
- مكتبة ميني-قيمات NUI جاهزة للاستخدام.
- تدعم لغات متعددة عبر `Config.Locale` (`ar/en/tr/fr/es`).

#### تجربة الميني-قيم (بدون FiveM)
تقدر تجرب كل الميني-قيمات بفتح الملف التالي على Chrome:
- `resources/[standalone]/nd_lib/html/index.html`

### Features
- Multiple minigames: timing, sequence, typing, pattern, dial
- Blocks gameplay controls while UI is open
- Multi-language UI (ar/en/tr/fr/es) via `Config.Locale`

### Demo (no FiveM)
You can preview all minigames by opening this file in Chrome:
- `resources/[standalone]/nd_lib/html/index.html`

### Usage

Client:

```lua
exports['nd_lib']:StartMinigame('timing', { timeMs = 8000, speed = 1.1, zones = 2 }, function(success)
    print('Minigame success:', success)
end)
```

Supported types:
- `timing`
- `sequence`
- `typing`
- `pattern`
- `dial`

### Locale
Edit `resources/[standalone]/nd_lib/config.lua`:

```lua
Config.Locale = 'en' -- ar, en, tr, fr, es
```

