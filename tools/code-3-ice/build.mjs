import {build} from 'esbuild';
// Inline the audio so the same build works in an offline ZIP or embedded cabinet.
await build({entryPoints:['main.js'],bundle:true,format:'iife',target:'es2020',minify:true,
  loader:{'.mp3':'base64'},legalComments:'inline',outfile:'../../public/games/code-3-ice/game.js'});
