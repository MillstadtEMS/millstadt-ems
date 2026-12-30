import {build} from 'esbuild';
await build({entryPoints:['main.js'],bundle:true,format:'iife',target:'es2020',minify:true,legalComments:'inline',outfile:'../../public/games/code-3-ice/game.js'});
