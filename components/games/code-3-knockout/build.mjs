import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {readFile,writeFile} from 'node:fs/promises'

const path=file=>fileURLToPath(new URL(file,import.meta.url))
const target=path('../../../public/games/code-3-knockout/play.js')
const patchFiles={
  MPD:'millstadt-pd',CPD:'columbia-pd',SPD:'smithton-pd',SWPD:'swansea-pd',BPD:'belleville-pd',SCSO:'st-clair-sheriff',
  MFD:'millstadt-fire',MAF:'mascoutah-fire',FFD:'freeburg-fire',SFD:'smithton-fire',BFD:'belleville-fire',WFD:'waterloo-fire',
  EMS:'millstadt-ems'
}
const patches={}
for(const [id,name] of Object.entries(patchFiles)){
  const file=path('../../../public/assets/logos/'+(id==='EMS'?'':'blitz-')+name+'.png')
  patches[id]=(await readFile(file)).toString('base64')
}
const result=await build({loader:{'.mp3':'base64'},define:{__PATCHES__:JSON.stringify(patches)},absWorkingDir:path('./'),entryPoints:['main.mjs'],bundle:true,format:'iife',target:'es2021',charset:'utf8',write:false})
const game=result.outputFiles[0].text
if(process.argv.includes('--check')){
  if(game!==await readFile(target,'utf8'))throw Error('Rebuild play.js with node components/games/code-3-knockout/build.mjs')
}else await writeFile(target,game)
