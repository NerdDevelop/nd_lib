fx_version 'cerulean'
game 'gta5'

name 'nd_lib'
author 'Nerd Developer / Stars'
description 'Nerd Developer NUI minigames library'
version '1.1.0'

lua54 'yes'

ui_page 'html/index.html'

client_scripts {
  'config.lua',
  'locales/init.lua',
  'client/main.lua',
}

files {
  'html/index.html',
  'html/style.css',
  'html/app.js',
  'locales/*.lua',
}

