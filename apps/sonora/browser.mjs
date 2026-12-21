import {chromium,firefox,webkit} from 'playwright'
const root='C:/Users/Aniket/AppData/Local/ms-playwright/'
export async function start(engine='chromium'){
const paths={chromium:'chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe',firefox:'firefox-1538/firefox/firefox.exe',webkit:'webkit-2336/Playwright.exe'}
const fs=await import('node:fs')
return {chromium,firefox,webkit}[engine].launch({executablePath:fs.existsSync(root+paths[engine])?root+paths[engine]:undefined,args:engine==='chromium'?['--enable-unsafe-swiftshader']:[]})
}
export const url='http://127.0.0.1:5187/'
