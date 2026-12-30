import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {readFile,writeFile} from 'node:fs/promises'

const path=file=>fileURLToPath(new URL(file,import.meta.url))
const target=path('../../../public/games/code-3-knockout/play.js')
const result=await build({absWorkingDir:path('./'),entryPoints:['main.mjs'],bundle:true,format:'iife',target:'es2021',charset:'utf8',write:false})
const game=result.outputFiles[0].text
if(process.argv.includes('--check')){
  if(game!==await readFile(target,'utf8'))throw Error('Rebuild play.js with node components/games/code-3-knockout/build.mjs')
}else await writeFile(target,game)
