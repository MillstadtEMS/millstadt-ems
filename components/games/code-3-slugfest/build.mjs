import { build } from 'esbuild'
import { readFileSync } from 'node:fs'
import { teams } from './teams.js'
import assert from 'node:assert/strict'
const out='../../../public/games/code-3-slugfest/'
const paths={}
for(const team of teams)if(team.logo){
  assert(/^[a-z0-9-]+\.png$/.test(team.logo))
  paths[team.logo]='/assets/logos/'+team.logo
}
const {outputFiles}=await build({entryPoints:['main.js'],write:false,define:{LOGO_PATHS:JSON.stringify(paths)},
  bundle:true,loader:{'.webp':'dataurl'},minify:true,format:'iife',target:'es2020',
  footer:{js:"window.leaveSlugFest=function(){if(window.parent!==window)window.parent.postMessage('district39:exit','*');else location.assign('/games')};\n/*! Three.js\n"+readFileSync('node_modules/three/LICENSE','utf8')+'*/'}})
const code=outputFiles[0].text
assert(!/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket)\s*\(|document\.cookie|localStorage|sessionStorage|\/api\//.test(code))
const {writeFileSync}=await import('node:fs')
writeFileSync(out+'play.js',code)
