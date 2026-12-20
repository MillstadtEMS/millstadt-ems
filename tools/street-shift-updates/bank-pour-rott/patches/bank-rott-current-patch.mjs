// Candidate-only integration for the inspected December 20 production game.
// Pure string transform: never writes an index, manifest, signature or worker.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
import {readFileSync} from 'node:fs';

export const productionSha256='1df991805351415e49b8bcee86b84cb84716e2fe69eae6b1568ba4d47e0ff8d9';
const bankBundle=readFileSync(new URL('../bank/bank-photo.bundle.js',import.meta.url),'utf8');
const rottInsertion=readFileSync(new URL('../rott/rott-k9-v6-insertion.js',import.meta.url),'utf8');
const sha=s=>createHash('sha256').update(s).digest('hex');
assert.equal(sha(bankBundle),'78fb17c3da4716c5ff04ced6933bf28a56b91f2fcf962904ef8d2cc8e18f6d92');
assert.equal(sha(rottInsertion),'9a20e8ca0a15c3d6f718352282c8fb91e4acfa81fa818793d6a926a476de5b65');
assert(!bankBundle.includes('</script')&&!rottInsertion.includes('</script'));

const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function matchOne(text,re,label){const hits=[...text.matchAll(re)];assert.equal(hits.length,1,'Expected one '+label);return hits[0];}
function replaceOne(text,from,to,label=from.slice(0,90)){assert.equal(text.split(from).length-1,1,'Expected one '+label);return text.replace(from,()=>to);}
function replaceMatch(text,re,replacer,label){const m=matchOne(text,re,label);return text.slice(0,m.index)+replacer(m)+text.slice(m.index+m[0].length);}
// Targeted current-bank functions contain ordinary quoted strings and no
// template expressions or regex bodies. Nested objects and blocks are counted.
function closeBrace(text,start){
 assert.equal(text[start],'{');let depth=0,quote=null;
 for(let i=start;i<text.length;i++){
  const c=text[i];
  if(quote){if(c==='\\'){i++;continue;}if(c===quote)quote=null;continue;}
  if(c==='"'||c==="'"||c==='`'){quote=c;continue;}
  if(c==='/'&&text[i+1]==='/'){i=text.indexOf('\n',i+2);assert(i>=0);continue;}
  if(c==='/'&&text[i+1]==='*'){i=text.indexOf('*/',i+2)+1;assert(i>0);continue;}
  if(c==='{')depth++;else if(c==='}'&&!--depth)return i+1;
 }
 throw Error('Unclosed targeted block');
}
function functionInfo(text,name){
 const m=matchOne(text,new RegExp('function '+esc(name)+'\\(([^)]*)\\)\\{','g'),'function '+name);
 const end=closeBrace(text,m.index+m[0].length-1);
 return {name,param:m[1],start:m.index,end,code:text.slice(m.index,end)};
}

export function inspectBankRottAnchors(html){
 const siteMatch=matchOne(html,/var ([$\w]+)=\{name:\(\$D\$\[\d+\]\),navigate:!1,address:"3 E Washington St",street:"E Washington St",parts:\[\{id:69,front:"S"/g,'bank site at 3 E Washington');
 const objectStart=html.indexOf('{',siteMatch.index),objectEnd=closeBrace(html,objectStart),siteCode=html.slice(siteMatch.index,objectEnd);
 const draw=id=>matchOne(siteCode,new RegExp('\\{id:'+id+',front:"S",[^}]*?draw:([$\\w]+)\\}','g'),'bank part '+id+' detail').at(1);
 const world=matchOne(siteCode,/\],draw\(([$\w]+)\)\{([$\w]+)\(\1\);/g,'world-coordinate bank callback');
 const front=draw(69),wing=draw(70),east=draw(71),drive=world[2];
 const town=matchOne(html,/for\(let ([$\w]+) of ([$\w]+)\)\{let ([$\w]+)=\(\1\.parts\?\?\[\]\)\.map/g,'town site registry loop')[2];
 const signAt=html.indexOf('.position.set(167.31,');assert(signAt>0);
 const before=html.slice(0,signAt),declarations=[...before.matchAll(/function ([$\w]+)\([^)]*\)\{/g)];
 const oldSign=declarations.at(-1)?.[1];assert(oldSign);
 const signFunction=functionInfo(html,oldSign);
 assert(signFunction.code.includes('167.32,-20.095)+4.1,-8.263)')&&signFunction.code.includes('(4.95,1.16)'),'Rott standalone sign geometry must match');
 return {site:siteMatch[1],siteStart:siteMatch.index,siteEnd:objectEnd,siteCode,artistParam:world[1],front,wing,east,drive,town,oldSign,signFunctionSha256:sha(signFunction.code)};
}

export function applyBankRott(html){
 assert.equal(typeof html,'string');
 assert.equal(sha(html),productionSha256,'Apply this transform first to the exact inspected production index');
 assert(!html.includes('__StreetShiftBankPhoto')&&!html.includes('rottK9Exterior'),'Models already present; do not duplicate');
 const original=html,anchors=inspectBankRottAnchors(html);
 const districtScript=matchOne(html,/<script data-district>[\s\S]*?<\/script>/g,'original district loader')[0];
 const beforeModel=html.slice(0,html.indexOf('var $D$='));
 const drive=functionInfo(html,anchors.drive),east=functionInfo(html,anchors.east),front=functionInfo(html,anchors.front);
 assert(drive.code.includes('18.73,-32.1')&&drive.code.includes('18.01')&&drive.code.includes('-44.575'),'Bank drive-through coordinates changed');
 assert(east.code.startsWith('function '+anchors.east+'('+east.param+'){'+anchors.wing+'('+east.param+');'),'Preserve the south wing facade');
 assert(front.param.match(/^[$\w]+$/),'Bank front artist parameter must be simple');

 let frontCode=replaceMatch(front.code,/[$\w]+\(\(\$D\$\[\d+\]\),0,6\.13,\.103,4\.5,\.66,7422260,13360593\)/g,
  ()=>'__StreetShiftBankPhoto.bankPhoto.brandSign('+front.param+',0,6.13,.103,4.5,.66)','south bank wordmark');
 frontCode=replaceMatch(frontCode,/[$\w]+\(\(\$D\$\[\d+\]\),(-[$\w]+\/2\+[$\w]+\*\.15),4\.68,1\.03,2,\.98,[$\w]+,[$\w]+,([$\w]+\*[$\w]+)\)/g,
  m=>'__StreetShiftBankPhoto.bankPhoto.brandSign('+front.param+','+m[1]+',4.68,1.03,2,.98,'+m[2]+')','projecting bank wordmark');
 html=replaceOne(html,front.code,frontCode,'bank south facade function');
 html=replaceOne(html,east.code,'function '+anchors.east+'(a){'+anchors.wing+'(a);__StreetShiftBankPhoto.bankPhoto.drawEast(a)}','museum east detail function');
 html=replaceOne(html,drive.code,bankBundle+'\nfunction '+anchors.drive+'(a){__StreetShiftBankPhoto.bankPhoto.drawSite(a)}','bank world detail function');
 html=replaceMatch(html,/,[$\w]+\(64\.47,-21\.42,67\.23,-13\.35\)/g,
  ()=>',...__StreetShiftBankPhoto.bankPhoto.obstacles','old solid museum porch collider');
 html=replaceOne(html,'[[10.84,-38.96],[30.54,-43.07],[53.2,-43.22]]','[[10.84,-38.96],[33.5,-43.07],[53.2,-43.22]]','retained bank lamp footprint coordinates');
 // The site object is re-extracted after function-length changes.
 const currentSite=inspectBankRottAnchors(html).siteCode;
 let siteCode=currentSite.replace(/^var ([$\w]+)=\{name:\(\$D\$\[\d+\]\)/,'var $1={name:"Central Bank and Millstadt History Museum"');
 assert.notEqual(siteCode,currentSite);
 siteCode=replaceMatch(siteCode,/[$\w]+\(\(\$D\$\[\d+\]\),([$\w]+\+\.254\*[$\w]+),([$\w]+\+4\.89),([$\w]+),2\.88,\.69,[$\w]+,[$\w]+,([$\w]+\*[$\w]+)\)/g,
  m=>'__StreetShiftBankPhoto.bankPhoto.brandSign('+anchors.artistParam+','+m[1]+','+m[2]+','+m[3]+',2.88,.69,'+m[4]+')','roadside bank wordmark');
 html=replaceOne(html,currentSite,siteCode,'bank site object and roadside branding');

 html=replaceOne(html,'var '+anchors.town+'=[',rottInsertion+'\nvar '+anchors.town+'=[rottK9Site,','current town registry declaration');
 html=replaceMatch(html,/\.approaches=\[\.\.\.[$\w]+,\.\.\.[$\w]+\]\.map\(\(([$\w]+),([$\w]+)\)=>\(\{\.\.\.\1,sourceIndex:\2\}\)\)/g,
  m=>m[0].replace('sourceIndex:'+m[2]+'}',
   'sourceIndex:'+m[2]+',...('+m[2]+'===52&&'+m[1]+'.points[0][0]===158.5&&'+m[1]+'.points[0][1]===-5.71?{surface:"gravel"}:{})}'),'Rott approach 52 gravel surface');
 html=replaceMatch(html,new RegExp(','+esc(anchors.oldSign)+'\\(([$\\w]+)\\)','g'),()=>'', 'old standalone Rott sign invocation');

 assert.equal(matchOne(html,/<script data-district>[\s\S]*?<\/script>/g,'preserved district loader')[0],districtScript);
 assert.equal(html.slice(0,html.indexOf('var $D$=')),beforeModel,'Head and district boot/validation must remain byte-identical');
 assert.equal(html.match(/t===1487&&[$\w]+\(e\.buildings\[t\],18\.735,-32\.11\)/)?.[0],original.match(/t===1487&&[$\w]+\(e\.buildings\[t\],18\.735,-32\.11\)/)?.[0],'Canopy open-ground predicate changed');
 assert(html.includes('var '+anchors.town+'=[rottK9Site,')&&html.includes('parts:[{id:1358,front:"S",height:5.1,shape:"flat",shell:false,draw:rottK9Exterior}]'));
 const code=matchOne(html,/<script>([\s\S]*?)<\/script>/g,'main inline script')[1];new Script(code,{filename:'bank-rott-unsigned-candidate.js'});
 return html;
}
