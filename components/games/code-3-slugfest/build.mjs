import { build } from 'esbuild'
import { readFileSync } from 'node:fs'
const out='../../../public/games/code-3-slugfest/'
await build({entryPoints:['main.js'],bundle:true,minify:true,format:'iife',target:'es2020',outfile:out+'play.js',
  footer:{js:'/*! Three.js\n'+readFileSync('node_modules/three/LICENSE','utf8')+'*/'}})
