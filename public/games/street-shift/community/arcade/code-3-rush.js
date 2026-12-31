"use strict";(()=>{var nd=Object.create;var wl=Object.defineProperty;var id=Object.getOwnPropertyDescriptor;var rd=Object.getOwnPropertyNames;var sd=Object.getPrototypeOf,od=Object.prototype.hasOwnProperty;var tt=(n,e)=>()=>(e||n((e={exports:{}}).exports,e),e.exports);var ad=(n,e,t,i)=>{if(e&&typeof e=="object"||typeof e=="function")for(let r of rd(e))!od.call(n,r)&&r!==t&&wl(n,r,{get:()=>e[r],enumerable:!(i=id(e,r))||i.enumerable});return n};var Sl=(n,e,t)=>(t=n!=null?nd(sd(n)):{},ad(e||!n||!n.__esModule?wl(t,"default",{value:n,enumerable:!0}):t,n));var Du=tt((f8,Mu)=>{Mu.exports=function(){return typeof Promise=="function"&&Promise.prototype&&Promise.prototype.then}});var si=tt(Ri=>{var Lc,G9=[0,26,44,70,100,134,172,196,242,292,346,404,466,532,581,655,733,815,901,991,1085,1156,1258,1364,1474,1588,1706,1828,1921,2051,2185,2323,2465,2611,2761,2876,3034,3196,3362,3532,3706];Ri.getSymbolSize=function(e){if(!e)throw new Error('"version" cannot be null or undefined');if(e<1||e>40)throw new Error('"version" should be in range from 1 to 40');return e*4+17};Ri.getSymbolTotalCodewords=function(e){return G9[e]};Ri.getBCHDigit=function(n){let e=0;for(;n!==0;)e++,n>>>=1;return e};Ri.setToSJISFunction=function(e){if(typeof e!="function")throw new Error('"toSJISFunc" is not a valid function.');Lc=e};Ri.isKanjiModeEnabled=function(){return typeof Lc<"u"};Ri.toSJIS=function(e){return Lc(e)}});var Uo=tt(hn=>{hn.L={bit:1};hn.M={bit:0};hn.Q={bit:3};hn.H={bit:2};function W9(n){if(typeof n!="string")throw new Error("Param is not a string");switch(n.toLowerCase()){case"l":case"low":return hn.L;case"m":case"medium":return hn.M;case"q":case"quartile":return hn.Q;case"h":case"high":return hn.H;default:throw new Error("Unknown EC Level: "+n)}}hn.isValid=function(e){return e&&typeof e.bit<"u"&&e.bit>=0&&e.bit<4};hn.from=function(e,t){if(hn.isValid(e))return e;try{return W9(e)}catch{return t}}});var wu=tt((E8,Fu)=>{function bu(){this.buffer=[],this.length=0}bu.prototype={get:function(n){let e=Math.floor(n/8);return(this.buffer[e]>>>7-n%8&1)===1},put:function(n,e){for(let t=0;t<e;t++)this.putBit((n>>>e-t-1&1)===1)},getLengthInBits:function(){return this.length},putBit:function(n){let e=Math.floor(this.length/8);this.buffer.length<=e&&this.buffer.push(0),n&&(this.buffer[e]|=128>>>this.length%8),this.length++}};Fu.exports=bu});var Tu=tt((g8,Su)=>{function $r(n){if(!n||n<1)throw new Error("BitMatrix size must be defined and greater than 0");this.size=n,this.data=new Uint8Array(n*n),this.reservedBit=new Uint8Array(n*n)}$r.prototype.set=function(n,e,t,i){let r=n*this.size+e;this.data[r]=t,i&&(this.reservedBit[r]=!0)};$r.prototype.get=function(n,e){return this.data[n*this.size+e]};$r.prototype.xor=function(n,e,t){this.data[n*this.size+e]^=t};$r.prototype.isReserved=function(n,e){return this.reservedBit[n*this.size+e]};Su.exports=$r});var Pu=tt(Oo=>{var X9=si().getSymbolSize;Oo.getRowColCoords=function(e){if(e===1)return[];let t=Math.floor(e/7)+2,i=X9(e),r=i===145?26:Math.ceil((i-13)/(2*t-2))*2,s=[i-7];for(let o=1;o<t-1;o++)s[o]=s[o-1]-r;return s.push(6),s.reverse()};Oo.getPositions=function(e){let t=[],i=Oo.getRowColCoords(e),r=i.length;for(let s=0;s<r;s++)for(let o=0;o<r;o++)s===0&&o===0||s===0&&o===r-1||s===r-1&&o===0||t.push([i[s],i[o]]);return t}});var Lu=tt(Iu=>{var q9=si().getSymbolSize,Ru=7;Iu.getPositions=function(e){let t=q9(e);return[[0,0],[t-Ru,0],[0,t-Ru]]}});var ku=tt(it=>{it.Patterns={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7};var Ii={N1:3,N2:3,N3:40,N4:10};it.isValid=function(e){return e!=null&&e!==""&&!isNaN(e)&&e>=0&&e<=7};it.from=function(e){return it.isValid(e)?parseInt(e,10):void 0};it.getPenaltyN1=function(e){let t=e.size,i=0,r=0,s=0,o=null,a=null;for(let c=0;c<t;c++){r=s=0,o=a=null;for(let l=0;l<t;l++){let x=e.get(c,l);x===o?r++:(r>=5&&(i+=Ii.N1+(r-5)),o=x,r=1),x=e.get(l,c),x===a?s++:(s>=5&&(i+=Ii.N1+(s-5)),a=x,s=1)}r>=5&&(i+=Ii.N1+(r-5)),s>=5&&(i+=Ii.N1+(s-5))}return i};it.getPenaltyN2=function(e){let t=e.size,i=0;for(let r=0;r<t-1;r++)for(let s=0;s<t-1;s++){let o=e.get(r,s)+e.get(r,s+1)+e.get(r+1,s)+e.get(r+1,s+1);(o===4||o===0)&&i++}return i*Ii.N2};it.getPenaltyN3=function(e){let t=e.size,i=0,r=0,s=0;for(let o=0;o<t;o++){r=s=0;for(let a=0;a<t;a++)r=r<<1&2047|e.get(o,a),a>=10&&(r===1488||r===93)&&i++,s=s<<1&2047|e.get(a,o),a>=10&&(s===1488||s===93)&&i++}return i*Ii.N3};it.getPenaltyN4=function(e){let t=0,i=e.data.length;for(let s=0;s<i;s++)t+=e.data[s];return Math.abs(Math.ceil(t*100/i/5)-10)*Ii.N4};function Y9(n,e,t){switch(n){case it.Patterns.PATTERN000:return(e+t)%2===0;case it.Patterns.PATTERN001:return e%2===0;case it.Patterns.PATTERN010:return t%3===0;case it.Patterns.PATTERN011:return(e+t)%3===0;case it.Patterns.PATTERN100:return(Math.floor(e/2)+Math.floor(t/3))%2===0;case it.Patterns.PATTERN101:return e*t%2+e*t%3===0;case it.Patterns.PATTERN110:return(e*t%2+e*t%3)%2===0;case it.Patterns.PATTERN111:return(e*t%3+(e+t)%2)%2===0;default:throw new Error("bad maskPattern:"+n)}}it.applyMask=function(e,t){let i=t.size;for(let r=0;r<i;r++)for(let s=0;s<i;s++)t.isReserved(s,r)||t.xor(s,r,Y9(e,s,r))};it.getBestMask=function(e,t){let i=Object.keys(it.Patterns).length,r=0,s=1/0;for(let o=0;o<i;o++){t(o),it.applyMask(o,e);let a=it.getPenaltyN1(e)+it.getPenaltyN2(e)+it.getPenaltyN3(e)+it.getPenaltyN4(e);it.applyMask(o,e),a<s&&(s=a,r=o)}return r}});var Nc=tt(kc=>{var oi=Uo(),zo=[1,1,1,1,1,1,1,1,1,1,2,2,1,2,2,4,1,2,4,4,2,4,4,4,2,4,6,5,2,4,6,6,2,5,8,8,4,5,8,8,4,5,8,11,4,8,10,11,4,9,12,16,4,9,16,16,6,10,12,18,6,10,17,16,6,11,16,19,6,13,18,21,7,14,21,25,8,16,20,25,8,17,23,25,9,17,23,34,9,18,25,30,10,20,27,32,12,21,29,35,12,23,34,37,12,25,34,40,13,26,35,42,14,28,38,45,15,29,40,48,16,31,43,51,17,33,45,54,18,35,48,57,19,37,51,60,19,38,53,63,20,40,56,66,21,43,59,70,22,45,62,74,24,47,65,77,25,49,68,81],Vo=[7,10,13,17,10,16,22,28,15,26,36,44,20,36,52,64,26,48,72,88,36,64,96,112,40,72,108,130,48,88,132,156,60,110,160,192,72,130,192,224,80,150,224,264,96,176,260,308,104,198,288,352,120,216,320,384,132,240,360,432,144,280,408,480,168,308,448,532,180,338,504,588,196,364,546,650,224,416,600,700,224,442,644,750,252,476,690,816,270,504,750,900,300,560,810,960,312,588,870,1050,336,644,952,1110,360,700,1020,1200,390,728,1050,1260,420,784,1140,1350,450,812,1200,1440,480,868,1290,1530,510,924,1350,1620,540,980,1440,1710,570,1036,1530,1800,570,1064,1590,1890,600,1120,1680,1980,630,1204,1770,2100,660,1260,1860,2220,720,1316,1950,2310,750,1372,2040,2430];kc.getBlocksCount=function(e,t){switch(t){case oi.L:return zo[(e-1)*4+0];case oi.M:return zo[(e-1)*4+1];case oi.Q:return zo[(e-1)*4+2];case oi.H:return zo[(e-1)*4+3];default:return}};kc.getTotalCodewordsCount=function(e,t){switch(t){case oi.L:return Vo[(e-1)*4+0];case oi.M:return Vo[(e-1)*4+1];case oi.Q:return Vo[(e-1)*4+2];case oi.H:return Vo[(e-1)*4+3];default:return}}});var Nu=tt(Go=>{var Jr=new Uint8Array(512),Ho=new Uint8Array(256);(function(){let e=1;for(let t=0;t<255;t++)Jr[t]=e,Ho[e]=t,e<<=1,e&256&&(e^=285);for(let t=255;t<512;t++)Jr[t]=Jr[t-255]})();Go.log=function(e){if(e<1)throw new Error("log("+e+")");return Ho[e]};Go.exp=function(e){return Jr[e]};Go.mul=function(e,t){return e===0||t===0?0:Jr[Ho[e]+Ho[t]]}});var Uu=tt(jr=>{var Uc=Nu();jr.mul=function(e,t){let i=new Uint8Array(e.length+t.length-1);for(let r=0;r<e.length;r++)for(let s=0;s<t.length;s++)i[r+s]^=Uc.mul(e[r],t[s]);return i};jr.mod=function(e,t){let i=new Uint8Array(e);for(;i.length-t.length>=0;){let r=i[0];for(let o=0;o<t.length;o++)i[o]^=Uc.mul(t[o],r);let s=0;for(;s<i.length&&i[s]===0;)s++;i=i.slice(s)}return i};jr.generateECPolynomial=function(e){let t=new Uint8Array([1]);for(let i=0;i<e;i++)t=jr.mul(t,new Uint8Array([1,Uc.exp(i)]));return t}});var Vu=tt((M8,zu)=>{var Ou=Uu();function Oc(n){this.genPoly=void 0,this.degree=n,this.degree&&this.initialize(this.degree)}Oc.prototype.initialize=function(e){this.degree=e,this.genPoly=Ou.generateECPolynomial(this.degree)};Oc.prototype.encode=function(e){if(!this.genPoly)throw new Error("Encoder not initialized");let t=new Uint8Array(e.length+this.degree);t.set(e);let i=Ou.mod(t,this.genPoly),r=this.degree-i.length;if(r>0){let s=new Uint8Array(this.degree);return s.set(i,r),s}return i};zu.exports=Oc});var zc=tt(Hu=>{Hu.isValid=function(e){return!isNaN(e)&&e>=1&&e<=40}});var Vc=tt(zn=>{var Gu="[0-9]+",Z9="[A-Z $%*+\\-./:]+",Qr="(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";Qr=Qr.replace(/u/g,"\\u");var K9="(?:(?![A-Z0-9 $%*+\\-./:]|"+Qr+`)(?:.|[\r
]))+`;zn.KANJI=new RegExp(Qr,"g");zn.BYTE_KANJI=new RegExp("[^A-Z0-9 $%*+\\-./:]+","g");zn.BYTE=new RegExp(K9,"g");zn.NUMERIC=new RegExp(Gu,"g");zn.ALPHANUMERIC=new RegExp(Z9,"g");var $9=new RegExp("^"+Qr+"$"),J9=new RegExp("^"+Gu+"$"),j9=new RegExp("^[A-Z0-9 $%*+\\-./:]+$");zn.testKanji=function(e){return $9.test(e)};zn.testNumeric=function(e){return J9.test(e)};zn.testAlphanumeric=function(e){return j9.test(e)}});var ai=tt(_t=>{var Q9=zc(),Hc=Vc();_t.NUMERIC={id:"Numeric",bit:1,ccBits:[10,12,14]};_t.ALPHANUMERIC={id:"Alphanumeric",bit:2,ccBits:[9,11,13]};_t.BYTE={id:"Byte",bit:4,ccBits:[8,16,16]};_t.KANJI={id:"Kanji",bit:8,ccBits:[8,10,12]};_t.MIXED={bit:-1};_t.getCharCountIndicator=function(e,t){if(!e.ccBits)throw new Error("Invalid mode: "+e);if(!Q9.isValid(t))throw new Error("Invalid version: "+t);return t>=1&&t<10?e.ccBits[0]:t<27?e.ccBits[1]:e.ccBits[2]};_t.getBestModeForData=function(e){return Hc.testNumeric(e)?_t.NUMERIC:Hc.testAlphanumeric(e)?_t.ALPHANUMERIC:Hc.testKanji(e)?_t.KANJI:_t.BYTE};_t.toString=function(e){if(e&&e.id)return e.id;throw new Error("Invalid mode")};_t.isValid=function(e){return e&&e.bit&&e.ccBits};function eg(n){if(typeof n!="string")throw new Error("Param is not a string");switch(n.toLowerCase()){case"numeric":return _t.NUMERIC;case"alphanumeric":return _t.ALPHANUMERIC;case"kanji":return _t.KANJI;case"byte":return _t.BYTE;default:throw new Error("Unknown mode: "+n)}}_t.from=function(e,t){if(_t.isValid(e))return e;try{return eg(e)}catch{return t}}});var Zu=tt(Li=>{var Wo=si(),tg=Nc(),Wu=Uo(),ci=ai(),Gc=zc(),qu=7973,Xu=Wo.getBCHDigit(qu);function ng(n,e,t){for(let i=1;i<=40;i++)if(e<=Li.getCapacity(i,t,n))return i}function Yu(n,e){return ci.getCharCountIndicator(n,e)+4}function ig(n,e){let t=0;return n.forEach(function(i){let r=Yu(i.mode,e);t+=r+i.getBitsLength()}),t}function rg(n,e){for(let t=1;t<=40;t++)if(ig(n,t)<=Li.getCapacity(t,e,ci.MIXED))return t}Li.from=function(e,t){return Gc.isValid(e)?parseInt(e,10):t};Li.getCapacity=function(e,t,i){if(!Gc.isValid(e))throw new Error("Invalid QR Code version");typeof i>"u"&&(i=ci.BYTE);let r=Wo.getSymbolTotalCodewords(e),s=tg.getTotalCodewordsCount(e,t),o=(r-s)*8;if(i===ci.MIXED)return o;let a=o-Yu(i,e);switch(i){case ci.NUMERIC:return Math.floor(a/10*3);case ci.ALPHANUMERIC:return Math.floor(a/11*2);case ci.KANJI:return Math.floor(a/13);case ci.BYTE:default:return Math.floor(a/8)}};Li.getBestVersionForData=function(e,t){let i,r=Wu.from(t,Wu.M);if(Array.isArray(e)){if(e.length>1)return rg(e,r);if(e.length===0)return 1;i=e[0]}else i=e;return ng(i.mode,i.getLength(),r)};Li.getEncodedBits=function(e){if(!Gc.isValid(e)||e<7)throw new Error("Invalid QR Code version");let t=e<<12;for(;Wo.getBCHDigit(t)-Xu>=0;)t^=qu<<Wo.getBCHDigit(t)-Xu;return e<<12|t}});var ju=tt(Ju=>{var Wc=si(),$u=1335,sg=21522,Ku=Wc.getBCHDigit($u);Ju.getEncodedBits=function(e,t){let i=e.bit<<3|t,r=i<<10;for(;Wc.getBCHDigit(r)-Ku>=0;)r^=$u<<Wc.getBCHDigit(r)-Ku;return(i<<10|r)^sg}});var eh=tt((T8,Qu)=>{var og=ai();function gr(n){this.mode=og.NUMERIC,this.data=n.toString()}gr.getBitsLength=function(e){return 10*Math.floor(e/3)+(e%3?e%3*3+1:0)};gr.prototype.getLength=function(){return this.data.length};gr.prototype.getBitsLength=function(){return gr.getBitsLength(this.data.length)};gr.prototype.write=function(e){let t,i,r;for(t=0;t+3<=this.data.length;t+=3)i=this.data.substr(t,3),r=parseInt(i,10),e.put(r,10);let s=this.data.length-t;s>0&&(i=this.data.substr(t),r=parseInt(i,10),e.put(r,s*3+1))};Qu.exports=gr});var nh=tt((P8,th)=>{var ag=ai(),Xc=["0","1","2","3","4","5","6","7","8","9","A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"," ","$","%","*","+","-",".","/",":"];function Ar(n){this.mode=ag.ALPHANUMERIC,this.data=n}Ar.getBitsLength=function(e){return 11*Math.floor(e/2)+6*(e%2)};Ar.prototype.getLength=function(){return this.data.length};Ar.prototype.getBitsLength=function(){return Ar.getBitsLength(this.data.length)};Ar.prototype.write=function(e){let t;for(t=0;t+2<=this.data.length;t+=2){let i=Xc.indexOf(this.data[t])*45;i+=Xc.indexOf(this.data[t+1]),e.put(i,11)}this.data.length%2&&e.put(Xc.indexOf(this.data[t]),6)};th.exports=Ar});var rh=tt((R8,ih)=>{var cg=ai();function Cr(n){this.mode=cg.BYTE,typeof n=="string"?this.data=new TextEncoder().encode(n):this.data=new Uint8Array(n)}Cr.getBitsLength=function(e){return e*8};Cr.prototype.getLength=function(){return this.data.length};Cr.prototype.getBitsLength=function(){return Cr.getBitsLength(this.data.length)};Cr.prototype.write=function(n){for(let e=0,t=this.data.length;e<t;e++)n.put(this.data[e],8)};ih.exports=Cr});var oh=tt((I8,sh)=>{var lg=ai(),xg=si();function vr(n){this.mode=lg.KANJI,this.data=n}vr.getBitsLength=function(e){return e*13};vr.prototype.getLength=function(){return this.data.length};vr.prototype.getBitsLength=function(){return vr.getBitsLength(this.data.length)};vr.prototype.write=function(n){let e;for(e=0;e<this.data.length;e++){let t=xg.toSJIS(this.data[e]);if(t>=33088&&t<=40956)t-=33088;else if(t>=57408&&t<=60351)t-=49472;else throw new Error("Invalid SJIS character: "+this.data[e]+`
Make sure your charset is UTF-8`);t=(t>>>8&255)*192+(t&255),n.put(t,13)}};sh.exports=vr});var ah=tt((L8,qc)=>{"use strict";var es={single_source_shortest_paths:function(n,e,t){var i={},r={};r[e]=0;var s=es.PriorityQueue.make();s.push(e,0);for(var o,a,c,l,x,h,u,f,d;!s.empty();){o=s.pop(),a=o.value,l=o.cost,x=n[a]||{};for(c in x)x.hasOwnProperty(c)&&(h=x[c],u=l+h,f=r[c],d=typeof r[c]>"u",(d||f>u)&&(r[c]=u,s.push(c,u),i[c]=a))}if(typeof t<"u"&&typeof r[t]>"u"){var _=["Could not find a path from ",e," to ",t,"."].join("");throw new Error(_)}return i},extract_shortest_path_from_predecessor_list:function(n,e){for(var t=[],i=e,r;i;)t.push(i),r=n[i],i=n[i];return t.reverse(),t},find_path:function(n,e,t){var i=es.single_source_shortest_paths(n,e,t);return es.extract_shortest_path_from_predecessor_list(i,t)},PriorityQueue:{make:function(n){var e=es.PriorityQueue,t={},i;n=n||{};for(i in e)e.hasOwnProperty(i)&&(t[i]=e[i]);return t.queue=[],t.sorter=n.sorter||e.default_sorter,t},default_sorter:function(n,e){return n.cost-e.cost},push:function(n,e){var t={value:n,cost:e};this.queue.push(t),this.queue.sort(this.sorter)},pop:function(){return this.queue.shift()},empty:function(){return this.queue.length===0}}};typeof qc<"u"&&(qc.exports=es)});var ph=tt(_r=>{var je=ai(),xh=eh(),uh=nh(),hh=rh(),dh=oh(),ts=Vc(),Xo=si(),ug=ah();function ch(n){return unescape(encodeURIComponent(n)).length}function ns(n,e,t){let i=[],r;for(;(r=n.exec(t))!==null;)i.push({data:r[0],index:r.index,mode:e,length:r[0].length});return i}function fh(n){let e=ns(ts.NUMERIC,je.NUMERIC,n),t=ns(ts.ALPHANUMERIC,je.ALPHANUMERIC,n),i,r;return Xo.isKanjiModeEnabled()?(i=ns(ts.BYTE,je.BYTE,n),r=ns(ts.KANJI,je.KANJI,n)):(i=ns(ts.BYTE_KANJI,je.BYTE,n),r=[]),e.concat(t,i,r).sort(function(o,a){return o.index-a.index}).map(function(o){return{data:o.data,mode:o.mode,length:o.length}})}function Yc(n,e){switch(e){case je.NUMERIC:return xh.getBitsLength(n);case je.ALPHANUMERIC:return uh.getBitsLength(n);case je.KANJI:return dh.getBitsLength(n);case je.BYTE:return hh.getBitsLength(n)}}function hg(n){return n.reduce(function(e,t){let i=e.length-1>=0?e[e.length-1]:null;return i&&i.mode===t.mode?(e[e.length-1].data+=t.data,e):(e.push(t),e)},[])}function dg(n){let e=[];for(let t=0;t<n.length;t++){let i=n[t];switch(i.mode){case je.NUMERIC:e.push([i,{data:i.data,mode:je.ALPHANUMERIC,length:i.length},{data:i.data,mode:je.BYTE,length:i.length}]);break;case je.ALPHANUMERIC:e.push([i,{data:i.data,mode:je.BYTE,length:i.length}]);break;case je.KANJI:e.push([i,{data:i.data,mode:je.BYTE,length:ch(i.data)}]);break;case je.BYTE:e.push([{data:i.data,mode:je.BYTE,length:ch(i.data)}])}}return e}function fg(n,e){let t={},i={start:{}},r=["start"];for(let s=0;s<n.length;s++){let o=n[s],a=[];for(let c=0;c<o.length;c++){let l=o[c],x=""+s+c;a.push(x),t[x]={node:l,lastCount:0},i[x]={};for(let h=0;h<r.length;h++){let u=r[h];t[u]&&t[u].node.mode===l.mode?(i[u][x]=Yc(t[u].lastCount+l.length,l.mode)-Yc(t[u].lastCount,l.mode),t[u].lastCount+=l.length):(t[u]&&(t[u].lastCount=l.length),i[u][x]=Yc(l.length,l.mode)+4+je.getCharCountIndicator(l.mode,e))}}r=a}for(let s=0;s<r.length;s++)i[r[s]].end=0;return{map:i,table:t}}function lh(n,e){let t,i=je.getBestModeForData(n);if(t=je.from(e,i),t!==je.BYTE&&t.bit<i.bit)throw new Error('"'+n+'" cannot be encoded with mode '+je.toString(t)+`.
 Suggested mode is: `+je.toString(i));switch(t===je.KANJI&&!Xo.isKanjiModeEnabled()&&(t=je.BYTE),t){case je.NUMERIC:return new xh(n);case je.ALPHANUMERIC:return new uh(n);case je.KANJI:return new dh(n);case je.BYTE:return new hh(n)}}_r.fromArray=function(e){return e.reduce(function(t,i){return typeof i=="string"?t.push(lh(i,null)):i.data&&t.push(lh(i.data,i.mode)),t},[])};_r.fromString=function(e,t){let i=fh(e,Xo.isKanjiModeEnabled()),r=dg(i),s=fg(r,t),o=ug.find_path(s.map,"start","end"),a=[];for(let c=1;c<o.length-1;c++)a.push(s.table[o[c]].node);return _r.fromArray(hg(a))};_r.rawSplit=function(e){return _r.fromArray(fh(e,Xo.isKanjiModeEnabled()))}});var Eh=tt(mh=>{var Yo=si(),Zc=Uo(),pg=wu(),mg=Tu(),Eg=Pu(),gg=Lu(),Jc=ku(),jc=Nc(),Ag=Vu(),qo=Zu(),Cg=ju(),vg=ai(),Kc=ph();function _g(n,e){let t=n.size,i=gg.getPositions(e);for(let r=0;r<i.length;r++){let s=i[r][0],o=i[r][1];for(let a=-1;a<=7;a++)if(!(s+a<=-1||t<=s+a))for(let c=-1;c<=7;c++)o+c<=-1||t<=o+c||(a>=0&&a<=6&&(c===0||c===6)||c>=0&&c<=6&&(a===0||a===6)||a>=2&&a<=4&&c>=2&&c<=4?n.set(s+a,o+c,!0,!0):n.set(s+a,o+c,!1,!0))}}function yg(n){let e=n.size;for(let t=8;t<e-8;t++){let i=t%2===0;n.set(t,6,i,!0),n.set(6,t,i,!0)}}function Bg(n,e){let t=Eg.getPositions(e);for(let i=0;i<t.length;i++){let r=t[i][0],s=t[i][1];for(let o=-2;o<=2;o++)for(let a=-2;a<=2;a++)o===-2||o===2||a===-2||a===2||o===0&&a===0?n.set(r+o,s+a,!0,!0):n.set(r+o,s+a,!1,!0)}}function Mg(n,e){let t=n.size,i=qo.getEncodedBits(e),r,s,o;for(let a=0;a<18;a++)r=Math.floor(a/3),s=a%3+t-8-3,o=(i>>a&1)===1,n.set(r,s,o,!0),n.set(s,r,o,!0)}function $c(n,e,t){let i=n.size,r=Cg.getEncodedBits(e,t),s,o;for(s=0;s<15;s++)o=(r>>s&1)===1,s<6?n.set(s,8,o,!0):s<8?n.set(s+1,8,o,!0):n.set(i-15+s,8,o,!0),s<8?n.set(8,i-s-1,o,!0):s<9?n.set(8,15-s-1+1,o,!0):n.set(8,15-s-1,o,!0);n.set(i-8,8,1,!0)}function Dg(n,e){let t=n.size,i=-1,r=t-1,s=7,o=0;for(let a=t-1;a>0;a-=2)for(a===6&&a--;;){for(let c=0;c<2;c++)if(!n.isReserved(r,a-c)){let l=!1;o<e.length&&(l=(e[o]>>>s&1)===1),n.set(r,a-c,l),s--,s===-1&&(o++,s=7)}if(r+=i,r<0||t<=r){r-=i,i=-i;break}}}function bg(n,e,t){let i=new pg;t.forEach(function(c){i.put(c.mode.bit,4),i.put(c.getLength(),vg.getCharCountIndicator(c.mode,n)),c.write(i)});let r=Yo.getSymbolTotalCodewords(n),s=jc.getTotalCodewordsCount(n,e),o=(r-s)*8;for(i.getLengthInBits()+4<=o&&i.put(0,4);i.getLengthInBits()%8!==0;)i.putBit(0);let a=(o-i.getLengthInBits())/8;for(let c=0;c<a;c++)i.put(c%2?17:236,8);return Fg(i,n,e)}function Fg(n,e,t){let i=Yo.getSymbolTotalCodewords(e),r=jc.getTotalCodewordsCount(e,t),s=i-r,o=jc.getBlocksCount(e,t),a=i%o,c=o-a,l=Math.floor(i/o),x=Math.floor(s/o),h=x+1,u=l-x,f=new Ag(u),d=0,_=new Array(o),m=new Array(o),p=0,C=new Uint8Array(n.buffer);for(let M=0;M<o;M++){let w=M<c?x:h;_[M]=C.slice(d,d+w),m[M]=f.encode(_[M]),d+=w,p=Math.max(p,w)}let E=new Uint8Array(i),A=0,y,B;for(y=0;y<p;y++)for(B=0;B<o;B++)y<_[B].length&&(E[A++]=_[B][y]);for(y=0;y<u;y++)for(B=0;B<o;B++)E[A++]=m[B][y];return E}function wg(n,e,t,i){let r;if(Array.isArray(n))r=Kc.fromArray(n);else if(typeof n=="string"){let l=e;if(!l){let x=Kc.rawSplit(n);l=qo.getBestVersionForData(x,t)}r=Kc.fromString(n,l||40)}else throw new Error("Invalid data");let s=qo.getBestVersionForData(r,t);if(!s)throw new Error("The amount of data is too big to be stored in a QR Code");if(!e)e=s;else if(e<s)throw new Error(`
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: `+s+`.
`);let o=bg(e,t,r),a=Yo.getSymbolSize(e),c=new mg(a);return _g(c,e),yg(c),Bg(c,e),$c(c,t,0),e>=7&&Mg(c,e),Dg(c,o),isNaN(i)&&(i=Jc.getBestMask(c,$c.bind(null,c,t))),Jc.applyMask(i,c),$c(c,t,i),{modules:c,version:e,errorCorrectionLevel:t,maskPattern:i,segments:r}}mh.create=function(e,t){if(typeof e>"u"||e==="")throw new Error("No input text");let i=Zc.M,r,s;return typeof t<"u"&&(i=Zc.from(t.errorCorrectionLevel,Zc.M),r=qo.from(t.version),s=Jc.from(t.maskPattern),t.toSJISFunc&&Yo.setToSJISFunction(t.toSJISFunc)),wg(e,r,i,s)}});var Qc=tt(ki=>{function gh(n){if(typeof n=="number"&&(n=n.toString()),typeof n!="string")throw new Error("Color should be defined as hex string");let e=n.slice().replace("#","").split("");if(e.length<3||e.length===5||e.length>8)throw new Error("Invalid hex color: "+n);(e.length===3||e.length===4)&&(e=Array.prototype.concat.apply([],e.map(function(i){return[i,i]}))),e.length===6&&e.push("F","F");let t=parseInt(e.join(""),16);return{r:t>>24&255,g:t>>16&255,b:t>>8&255,a:t&255,hex:"#"+e.slice(0,6).join("")}}ki.getOptions=function(e){e||(e={}),e.color||(e.color={});let t=typeof e.margin>"u"||e.margin===null||e.margin<0?4:e.margin,i=e.width&&e.width>=21?e.width:void 0,r=e.scale||4;return{width:i,scale:i?4:r,margin:t,color:{dark:gh(e.color.dark||"#000000ff"),light:gh(e.color.light||"#ffffffff")},type:e.type,rendererOpts:e.rendererOpts||{}}};ki.getScale=function(e,t){return t.width&&t.width>=e+t.margin*2?t.width/(e+t.margin*2):t.scale};ki.getImageWidth=function(e,t){let i=ki.getScale(e,t);return Math.floor((e+t.margin*2)*i)};ki.qrToImageData=function(e,t,i){let r=t.modules.size,s=t.modules.data,o=ki.getScale(r,i),a=Math.floor((r+i.margin*2)*o),c=i.margin*o,l=[i.color.light,i.color.dark];for(let x=0;x<a;x++)for(let h=0;h<a;h++){let u=(x*a+h)*4,f=i.color.light;if(x>=c&&h>=c&&x<a-c&&h<a-c){let d=Math.floor((x-c)/o),_=Math.floor((h-c)/o);f=l[s[d*r+_]?1:0]}e[u++]=f.r,e[u++]=f.g,e[u++]=f.b,e[u]=f.a}}});var Ah=tt(Zo=>{var el=Qc();function Sg(n,e,t){n.clearRect(0,0,e.width,e.height),e.style||(e.style={}),e.height=t,e.width=t,e.style.height=t+"px",e.style.width=t+"px"}function Tg(){try{return document.createElement("canvas")}catch{throw new Error("You need to specify a canvas element")}}Zo.render=function(e,t,i){let r=i,s=t;typeof r>"u"&&(!t||!t.getContext)&&(r=t,t=void 0),t||(s=Tg()),r=el.getOptions(r);let o=el.getImageWidth(e.modules.size,r),a=s.getContext("2d"),c=a.createImageData(o,o);return el.qrToImageData(c.data,e,r),Sg(a,s,o),a.putImageData(c,0,0),s};Zo.renderToDataURL=function(e,t,i){let r=i;typeof r>"u"&&(!t||!t.getContext)&&(r=t,t=void 0),r||(r={});let s=Zo.render(e,t,r),o=r.type||"image/png",a=r.rendererOpts||{};return s.toDataURL(o,a.quality)}});var _h=tt(vh=>{var Pg=Qc();function Ch(n,e){let t=n.a/255,i=e+'="'+n.hex+'"';return t<1?i+" "+e+'-opacity="'+t.toFixed(2).slice(1)+'"':i}function tl(n,e,t){let i=n+e;return typeof t<"u"&&(i+=" "+t),i}function Rg(n,e,t){let i="",r=0,s=!1,o=0;for(let a=0;a<n.length;a++){let c=Math.floor(a%e),l=Math.floor(a/e);!c&&!s&&(s=!0),n[a]?(o++,a>0&&c>0&&n[a-1]||(i+=s?tl("M",c+t,.5+l+t):tl("m",r,0),r=0,s=!1),c+1<e&&n[a+1]||(i+=tl("h",o),o=0)):r++}return i}vh.render=function(e,t,i){let r=Pg.getOptions(t),s=e.modules.size,o=e.modules.data,a=s+r.margin*2,c=r.color.light.a?"<path "+Ch(r.color.light,"fill")+' d="M0 0h'+a+"v"+a+'H0z"/>':"",l="<path "+Ch(r.color.dark,"stroke")+' d="'+Rg(o,s,r.margin)+'"/>',x='viewBox="0 0 '+a+" "+a+'"',u='<svg xmlns="http://www.w3.org/2000/svg" '+(r.width?'width="'+r.width+'" height="'+r.width+'" ':"")+x+' shape-rendering="crispEdges">'+c+l+`</svg>
`;return typeof i=="function"&&i(null,u),u}});var Bh=tt(is=>{var Ig=Du(),nl=Eh(),yh=Ah(),Lg=_h();function il(n,e,t,i,r){let s=[].slice.call(arguments,1),o=s.length,a=typeof s[o-1]=="function";if(!a&&!Ig())throw new Error("Callback required as last argument");if(a){if(o<2)throw new Error("Too few arguments provided");o===2?(r=t,t=e,e=i=void 0):o===3&&(e.getContext&&typeof r>"u"?(r=i,i=void 0):(r=i,i=t,t=e,e=void 0))}else{if(o<1)throw new Error("Too few arguments provided");return o===1?(t=e,e=i=void 0):o===2&&!e.getContext&&(i=t,t=e,e=void 0),new Promise(function(c,l){try{let x=nl.create(t,i);c(n(x,e,i))}catch(x){l(x)}})}try{let c=nl.create(t,i);r(null,n(c,e,i))}catch(c){r(c)}}is.create=nl.create;is.toCanvas=il.bind(null,yh.render);is.toDataURL=il.bind(null,yh.renderToDataURL);is.toString=il.bind(null,function(n,e,t){return Lg.render(n,t)})});var Mh=tt((rs,rl)=>{(function(e,t){typeof rs=="object"&&typeof rl=="object"?rl.exports=t():typeof define=="function"&&define.amd?define([],t):typeof rs=="object"?rs.jsQR=t():e.jsQR=t()})(typeof self<"u"?self:rs,function(){return function(n){var e={};function t(i){if(e[i])return e[i].exports;var r=e[i]={i,l:!1,exports:{}};return n[i].call(r.exports,r,r.exports,t),r.l=!0,r.exports}return t.m=n,t.c=e,t.d=function(i,r,s){t.o(i,r)||Object.defineProperty(i,r,{configurable:!1,enumerable:!0,get:s})},t.n=function(i){var r=i&&i.__esModule?function(){return i.default}:function(){return i};return t.d(r,"a",r),r},t.o=function(i,r){return Object.prototype.hasOwnProperty.call(i,r)},t.p="",t(t.s=3)}([function(n,e,t){"use strict";Object.defineProperty(e,"__esModule",{value:!0});var i=function(){function r(s,o){this.width=o,this.height=s.length/o,this.data=s}return r.createEmpty=function(s,o){return new r(new Uint8ClampedArray(s*o),s)},r.prototype.get=function(s,o){return s<0||s>=this.width||o<0||o>=this.height?!1:!!this.data[o*this.width+s]},r.prototype.set=function(s,o,a){this.data[o*this.width+s]=a?1:0},r.prototype.setRegion=function(s,o,a,c,l){for(var x=o;x<o+c;x++)for(var h=s;h<s+a;h++)this.set(h,x,!!l)},r}();e.BitMatrix=i},function(n,e,t){"use strict";Object.defineProperty(e,"__esModule",{value:!0});var i=t(2);function r(o,a){return o^a}e.addOrSubtractGF=r;var s=function(){function o(a,c,l){this.primitive=a,this.size=c,this.generatorBase=l,this.expTable=new Array(this.size),this.logTable=new Array(this.size);for(var x=1,h=0;h<this.size;h++)this.expTable[h]=x,x=x*2,x>=this.size&&(x=(x^this.primitive)&this.size-1);for(var h=0;h<this.size-1;h++)this.logTable[this.expTable[h]]=h;this.zero=new i.default(this,Uint8ClampedArray.from([0])),this.one=new i.default(this,Uint8ClampedArray.from([1]))}return o.prototype.multiply=function(a,c){return a===0||c===0?0:this.expTable[(this.logTable[a]+this.logTable[c])%(this.size-1)]},o.prototype.inverse=function(a){if(a===0)throw new Error("Can't invert 0");return this.expTable[this.size-this.logTable[a]-1]},o.prototype.buildMonomial=function(a,c){if(a<0)throw new Error("Invalid monomial degree less than 0");if(c===0)return this.zero;var l=new Uint8ClampedArray(a+1);return l[0]=c,new i.default(this,l)},o.prototype.log=function(a){if(a===0)throw new Error("Can't take log(0)");return this.logTable[a]},o.prototype.exp=function(a){return this.expTable[a]},o}();e.default=s},function(n,e,t){"use strict";Object.defineProperty(e,"__esModule",{value:!0});var i=t(1),r=function(){function s(o,a){if(a.length===0)throw new Error("No coefficients.");this.field=o;var c=a.length;if(c>1&&a[0]===0){for(var l=1;l<c&&a[l]===0;)l++;if(l===c)this.coefficients=o.zero.coefficients;else{this.coefficients=new Uint8ClampedArray(c-l);for(var x=0;x<this.coefficients.length;x++)this.coefficients[x]=a[l+x]}}else this.coefficients=a}return s.prototype.degree=function(){return this.coefficients.length-1},s.prototype.isZero=function(){return this.coefficients[0]===0},s.prototype.getCoefficient=function(o){return this.coefficients[this.coefficients.length-1-o]},s.prototype.addOrSubtract=function(o){var a;if(this.isZero())return o;if(o.isZero())return this;var c=this.coefficients,l=o.coefficients;c.length>l.length&&(a=[l,c],c=a[0],l=a[1]);for(var x=new Uint8ClampedArray(l.length),h=l.length-c.length,u=0;u<h;u++)x[u]=l[u];for(var u=h;u<l.length;u++)x[u]=i.addOrSubtractGF(c[u-h],l[u]);return new s(this.field,x)},s.prototype.multiply=function(o){if(o===0)return this.field.zero;if(o===1)return this;for(var a=this.coefficients.length,c=new Uint8ClampedArray(a),l=0;l<a;l++)c[l]=this.field.multiply(this.coefficients[l],o);return new s(this.field,c)},s.prototype.multiplyPoly=function(o){if(this.isZero()||o.isZero())return this.field.zero;for(var a=this.coefficients,c=a.length,l=o.coefficients,x=l.length,h=new Uint8ClampedArray(c+x-1),u=0;u<c;u++)for(var f=a[u],d=0;d<x;d++)h[u+d]=i.addOrSubtractGF(h[u+d],this.field.multiply(f,l[d]));return new s(this.field,h)},s.prototype.multiplyByMonomial=function(o,a){if(o<0)throw new Error("Invalid degree less than 0");if(a===0)return this.field.zero;for(var c=this.coefficients.length,l=new Uint8ClampedArray(c+o),x=0;x<c;x++)l[x]=this.field.multiply(this.coefficients[x],a);return new s(this.field,l)},s.prototype.evaluateAt=function(o){var a=0;if(o===0)return this.getCoefficient(0);var c=this.coefficients.length;if(o===1)return this.coefficients.forEach(function(x){a=i.addOrSubtractGF(a,x)}),a;a=this.coefficients[0];for(var l=1;l<c;l++)a=i.addOrSubtractGF(this.field.multiply(o,a),this.coefficients[l]);return a},s}();e.default=r},function(n,e,t){"use strict";Object.defineProperty(e,"__esModule",{value:!0});var i=t(4),r=t(5),s=t(11),o=t(12);function a(x){var h=o.locate(x);if(!h)return null;for(var u=0,f=h;u<f.length;u++){var d=f[u],_=s.extract(x,d),m=r.decode(_.matrix);if(m)return{binaryData:m.bytes,data:m.text,chunks:m.chunks,version:m.version,location:{topRightCorner:_.mappingFunction(d.dimension,0),topLeftCorner:_.mappingFunction(0,0),bottomRightCorner:_.mappingFunction(d.dimension,d.dimension),bottomLeftCorner:_.mappingFunction(0,d.dimension),topRightFinderPattern:d.topRight,topLeftFinderPattern:d.topLeft,bottomLeftFinderPattern:d.bottomLeft,bottomRightAlignmentPattern:d.alignmentPattern}}}return null}var c={inversionAttempts:"attemptBoth"};function l(x,h,u,f){f===void 0&&(f={});var d=c;Object.keys(d||{}).forEach(function(y){d[y]=f[y]||d[y]});var _=d.inversionAttempts==="attemptBoth"||d.inversionAttempts==="invertFirst",m=d.inversionAttempts==="onlyInvert"||d.inversionAttempts==="invertFirst",p=i.binarize(x,h,u,_),C=p.binarized,E=p.inverted,A=a(m?E:C);return!A&&(d.inversionAttempts==="attemptBoth"||d.inversionAttempts==="invertFirst")&&(A=a(m?C:E)),A}l.default=l,e.default=l},function(n,e,t){"use strict";Object.defineProperty(e,"__esModule",{value:!0});var i=t(0),r=8,s=24;function o(l,x,h){return l<x?x:l>h?h:l}var a=function(){function l(x,h){this.width=x,this.data=new Uint8ClampedArray(x*h)}return l.prototype.get=function(x,h){return this.data[h*this.width+x]},l.prototype.set=function(x,h,u){this.data[h*this.width+x]=u},l}();function c(l,x,h,u){if(l.length!==x*h*4)throw new Error("Malformed data passed to binarizer.");for(var f=new a(x,h),d=0;d<x;d++)for(var _=0;_<h;_++){var m=l[(_*x+d)*4+0],p=l[(_*x+d)*4+1],C=l[(_*x+d)*4+2];f.set(d,_,.2126*m+.7152*p+.0722*C)}for(var E=Math.ceil(x/r),A=Math.ceil(h/r),y=new a(E,A),B=0;B<A;B++)for(var M=0;M<E;M++){for(var w=0,k=1/0,g=0,_=0;_<r;_++)for(var d=0;d<r;d++){var D=f.get(M*r+d,B*r+_);w+=D,k=Math.min(k,D),g=Math.max(g,D)}var L=w/Math.pow(r,2);if(g-k<=s&&(L=k/2,B>0&&M>0)){var I=(y.get(M,B-1)+2*y.get(M-1,B)+y.get(M-1,B-1))/4;k<I&&(L=I)}y.set(M,B,L)}var O=i.BitMatrix.createEmpty(x,h),z=null;u&&(z=i.BitMatrix.createEmpty(x,h));for(var B=0;B<A;B++)for(var M=0;M<E;M++){for(var v=o(M,2,E-3),P=o(B,2,A-3),w=0,R=-2;R<=2;R++)for(var H=-2;H<=2;H++)w+=y.get(v+R,P+H);for(var K=w/25,R=0;R<r;R++)for(var H=0;H<r;H++){var d=M*r+R,_=B*r+H,$=f.get(d,_);O.set(d,_,$<=K),u&&z.set(d,_,!($<=K))}}return u?{binarized:O,inverted:z}:{binarized:O}}e.binarize=c},function(n,e,t){"use strict";Object.defineProperty(e,"__esModule",{value:!0});var i=t(0),r=t(6),s=t(9),o=t(10);function a(C,E){for(var A=C^E,y=0;A;)y++,A&=A-1;return y}function c(C,E){return E<<1|C}var l=[{bits:21522,formatInfo:{errorCorrectionLevel:1,dataMask:0}},{bits:20773,formatInfo:{errorCorrectionLevel:1,dataMask:1}},{bits:24188,formatInfo:{errorCorrectionLevel:1,dataMask:2}},{bits:23371,formatInfo:{errorCorrectionLevel:1,dataMask:3}},{bits:17913,formatInfo:{errorCorrectionLevel:1,dataMask:4}},{bits:16590,formatInfo:{errorCorrectionLevel:1,dataMask:5}},{bits:20375,formatInfo:{errorCorrectionLevel:1,dataMask:6}},{bits:19104,formatInfo:{errorCorrectionLevel:1,dataMask:7}},{bits:30660,formatInfo:{errorCorrectionLevel:0,dataMask:0}},{bits:29427,formatInfo:{errorCorrectionLevel:0,dataMask:1}},{bits:32170,formatInfo:{errorCorrectionLevel:0,dataMask:2}},{bits:30877,formatInfo:{errorCorrectionLevel:0,dataMask:3}},{bits:26159,formatInfo:{errorCorrectionLevel:0,dataMask:4}},{bits:25368,formatInfo:{errorCorrectionLevel:0,dataMask:5}},{bits:27713,formatInfo:{errorCorrectionLevel:0,dataMask:6}},{bits:26998,formatInfo:{errorCorrectionLevel:0,dataMask:7}},{bits:5769,formatInfo:{errorCorrectionLevel:3,dataMask:0}},{bits:5054,formatInfo:{errorCorrectionLevel:3,dataMask:1}},{bits:7399,formatInfo:{errorCorrectionLevel:3,dataMask:2}},{bits:6608,formatInfo:{errorCorrectionLevel:3,dataMask:3}},{bits:1890,formatInfo:{errorCorrectionLevel:3,dataMask:4}},{bits:597,formatInfo:{errorCorrectionLevel:3,dataMask:5}},{bits:3340,formatInfo:{errorCorrectionLevel:3,dataMask:6}},{bits:2107,formatInfo:{errorCorrectionLevel:3,dataMask:7}},{bits:13663,formatInfo:{errorCorrectionLevel:2,dataMask:0}},{bits:12392,formatInfo:{errorCorrectionLevel:2,dataMask:1}},{bits:16177,formatInfo:{errorCorrectionLevel:2,dataMask:2}},{bits:14854,formatInfo:{errorCorrectionLevel:2,dataMask:3}},{bits:9396,formatInfo:{errorCorrectionLevel:2,dataMask:4}},{bits:8579,formatInfo:{errorCorrectionLevel:2,dataMask:5}},{bits:11994,formatInfo:{errorCorrectionLevel:2,dataMask:6}},{bits:11245,formatInfo:{errorCorrectionLevel:2,dataMask:7}}],x=[function(C){return(C.y+C.x)%2===0},function(C){return C.y%2===0},function(C){return C.x%3===0},function(C){return(C.y+C.x)%3===0},function(C){return(Math.floor(C.y/2)+Math.floor(C.x/3))%2===0},function(C){return C.x*C.y%2+C.x*C.y%3===0},function(C){return(C.y*C.x%2+C.y*C.x%3)%2===0},function(C){return((C.y+C.x)%2+C.y*C.x%3)%2===0}];function h(C){var E=17+4*C.versionNumber,A=i.BitMatrix.createEmpty(E,E);A.setRegion(0,0,9,9,!0),A.setRegion(E-8,0,8,9,!0),A.setRegion(0,E-8,9,8,!0);for(var y=0,B=C.alignmentPatternCenters;y<B.length;y++)for(var M=B[y],w=0,k=C.alignmentPatternCenters;w<k.length;w++){var g=k[w];M===6&&g===6||M===6&&g===E-7||M===E-7&&g===6||A.setRegion(M-2,g-2,5,5,!0)}return A.setRegion(6,9,1,E-17,!0),A.setRegion(9,6,E-17,1,!0),C.versionNumber>6&&(A.setRegion(E-11,0,3,6,!0),A.setRegion(0,E-11,6,3,!0)),A}function u(C,E,A){for(var y=x[A.dataMask],B=C.height,M=h(E),w=[],k=0,g=0,D=!0,L=B-1;L>0;L-=2){L===6&&L--;for(var I=0;I<B;I++)for(var O=D?B-1-I:I,z=0;z<2;z++){var v=L-z;if(!M.get(v,O)){g++;var P=C.get(v,O);y({y:O,x:v})&&(P=!P),k=c(P,k),g===8&&(w.push(k),g=0,k=0)}}D=!D}return w}function f(C){var E=C.height,A=Math.floor((E-17)/4);if(A<=6)return o.VERSIONS[A-1];for(var y=0,B=5;B>=0;B--)for(var M=E-9;M>=E-11;M--)y=c(C.get(M,B),y);for(var w=0,M=5;M>=0;M--)for(var B=E-9;B>=E-11;B--)w=c(C.get(M,B),w);for(var k=1/0,g,D=0,L=o.VERSIONS;D<L.length;D++){var I=L[D];if(I.infoBits===y||I.infoBits===w)return I;var O=a(y,I.infoBits);O<k&&(g=I,k=O),O=a(w,I.infoBits),O<k&&(g=I,k=O)}if(k<=3)return g}function d(C){for(var E=0,A=0;A<=8;A++)A!==6&&(E=c(C.get(A,8),E));for(var y=7;y>=0;y--)y!==6&&(E=c(C.get(8,y),E));for(var B=C.height,M=0,y=B-1;y>=B-7;y--)M=c(C.get(8,y),M);for(var A=B-8;A<B;A++)M=c(C.get(A,8),M);for(var w=1/0,k=null,g=0,D=l;g<D.length;g++){var L=D[g],I=L.bits,O=L.formatInfo;if(I===E||I===M)return O;var z=a(E,I);z<w&&(k=O,w=z),E!==M&&(z=a(M,I),z<w&&(k=O,w=z))}return w<=3?k:null}function _(C,E,A){var y=E.errorCorrectionLevels[A],B=[],M=0;if(y.ecBlocks.forEach(function(P){for(var R=0;R<P.numBlocks;R++)B.push({numDataCodewords:P.dataCodewordsPerBlock,codewords:[]}),M+=P.dataCodewordsPerBlock+y.ecCodewordsPerBlock}),C.length<M)return null;C=C.slice(0,M);for(var w=y.ecBlocks[0].dataCodewordsPerBlock,k=0;k<w;k++)for(var g=0,D=B;g<D.length;g++){var L=D[g];L.codewords.push(C.shift())}if(y.ecBlocks.length>1)for(var I=y.ecBlocks[0].numBlocks,O=y.ecBlocks[1].numBlocks,k=0;k<O;k++)B[I+k].codewords.push(C.shift());for(;C.length>0;)for(var z=0,v=B;z<v.length;z++){var L=v[z];L.codewords.push(C.shift())}return B}function m(C){var E=f(C);if(!E)return null;var A=d(C);if(!A)return null;var y=u(C,E,A),B=_(y,E,A.errorCorrectionLevel);if(!B)return null;for(var M=B.reduce(function(z,v){return z+v.numDataCodewords},0),w=new Uint8ClampedArray(M),k=0,g=0,D=B;g<D.length;g++){var L=D[g],I=s.decode(L.codewords,L.codewords.length-L.numDataCodewords);if(!I)return null;for(var O=0;O<L.numDataCodewords;O++)w[k++]=I[O]}try{return r.decode(w,E.versionNumber)}catch{return null}}function p(C){if(C==null)return null;var E=m(C);if(E)return E;for(var A=0;A<C.width;A++)for(var y=A+1;y<C.height;y++)C.get(A,y)!==C.get(y,A)&&(C.set(A,y,!C.get(A,y)),C.set(y,A,!C.get(y,A)));return m(C)}e.decode=p},function(n,e,t){"use strict";Object.defineProperty(e,"__esModule",{value:!0});var i=t(7),r=t(8),s;(function(f){f.Numeric="numeric",f.Alphanumeric="alphanumeric",f.Byte="byte",f.Kanji="kanji",f.ECI="eci"})(s=e.Mode||(e.Mode={}));var o;(function(f){f[f.Terminator=0]="Terminator",f[f.Numeric=1]="Numeric",f[f.Alphanumeric=2]="Alphanumeric",f[f.Byte=4]="Byte",f[f.Kanji=8]="Kanji",f[f.ECI=7]="ECI"})(o||(o={}));function a(f,d){for(var _=[],m="",p=[10,12,14][d],C=f.readBits(p);C>=3;){var E=f.readBits(10);if(E>=1e3)throw new Error("Invalid numeric value above 999");var A=Math.floor(E/100),y=Math.floor(E/10)%10,B=E%10;_.push(48+A,48+y,48+B),m+=A.toString()+y.toString()+B.toString(),C-=3}if(C===2){var E=f.readBits(7);if(E>=100)throw new Error("Invalid numeric value above 99");var A=Math.floor(E/10),y=E%10;_.push(48+A,48+y),m+=A.toString()+y.toString()}else if(C===1){var E=f.readBits(4);if(E>=10)throw new Error("Invalid numeric value above 9");_.push(48+E),m+=E.toString()}return{bytes:_,text:m}}var c=["0","1","2","3","4","5","6","7","8","9","A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"," ","$","%","*","+","-",".","/",":"];function l(f,d){for(var _=[],m="",p=[9,11,13][d],C=f.readBits(p);C>=2;){var E=f.readBits(11),A=Math.floor(E/45),y=E%45;_.push(c[A].charCodeAt(0),c[y].charCodeAt(0)),m+=c[A]+c[y],C-=2}if(C===1){var A=f.readBits(6);_.push(c[A].charCodeAt(0)),m+=c[A]}return{bytes:_,text:m}}function x(f,d){for(var _=[],m="",p=[8,16,16][d],C=f.readBits(p),E=0;E<C;E++){var A=f.readBits(8);_.push(A)}try{m+=decodeURIComponent(_.map(function(y){return"%"+("0"+y.toString(16)).substr(-2)}).join(""))}catch{}return{bytes:_,text:m}}function h(f,d){for(var _=[],m="",p=[8,10,12][d],C=f.readBits(p),E=0;E<C;E++){var A=f.readBits(13),y=Math.floor(A/192)<<8|A%192;y<7936?y+=33088:y+=49472,_.push(y>>8,y&255),m+=String.fromCharCode(r.shiftJISTable[y])}return{bytes:_,text:m}}function u(f,d){for(var _,m,p,C,E=new i.BitStream(f),A=d<=9?0:d<=26?1:2,y={text:"",bytes:[],chunks:[],version:d};E.available()>=4;){var B=E.readBits(4);if(B===o.Terminator)return y;if(B===o.ECI)E.readBits(1)===0?y.chunks.push({type:s.ECI,assignmentNumber:E.readBits(7)}):E.readBits(1)===0?y.chunks.push({type:s.ECI,assignmentNumber:E.readBits(14)}):E.readBits(1)===0?y.chunks.push({type:s.ECI,assignmentNumber:E.readBits(21)}):y.chunks.push({type:s.ECI,assignmentNumber:-1});else if(B===o.Numeric){var M=a(E,A);y.text+=M.text,(_=y.bytes).push.apply(_,M.bytes),y.chunks.push({type:s.Numeric,text:M.text})}else if(B===o.Alphanumeric){var w=l(E,A);y.text+=w.text,(m=y.bytes).push.apply(m,w.bytes),y.chunks.push({type:s.Alphanumeric,text:w.text})}else if(B===o.Byte){var k=x(E,A);y.text+=k.text,(p=y.bytes).push.apply(p,k.bytes),y.chunks.push({type:s.Byte,bytes:k.bytes,text:k.text})}else if(B===o.Kanji){var g=h(E,A);y.text+=g.text,(C=y.bytes).push.apply(C,g.bytes),y.chunks.push({type:s.Kanji,bytes:g.bytes,text:g.text})}}if(E.available()===0||E.readBits(E.available())===0)return y}e.decode=u},function(n,e,t){"use strict";Object.defineProperty(e,"__esModule",{value:!0});var i=function(){function r(s){this.byteOffset=0,this.bitOffset=0,this.bytes=s}return r.prototype.readBits=function(s){if(s<1||s>32||s>this.available())throw new Error("Cannot read "+s.toString()+" bits");var o=0;if(this.bitOffset>0){var a=8-this.bitOffset,c=s<a?s:a,l=a-c,x=255>>8-c<<l;o=(this.bytes[this.byteOffset]&x)>>l,s-=c,this.bitOffset+=c,this.bitOffset===8&&(this.bitOffset=0,this.byteOffset++)}if(s>0){for(;s>=8;)o=o<<8|this.bytes[this.byteOffset]&255,this.byteOffset++,s-=8;if(s>0){var l=8-s,x=255>>l<<l;o=o<<s|(this.bytes[this.byteOffset]&x)>>l,this.bitOffset+=s}}return o},r.prototype.available=function(){return 8*(this.bytes.length-this.byteOffset)-this.bitOffset},r}();e.BitStream=i},function(n,e,t){"use strict";Object.defineProperty(e,"__esModule",{value:!0}),e.shiftJISTable={32:32,33:33,34:34,35:35,36:36,37:37,38:38,39:39,40:40,41:41,42:42,43:43,44:44,45:45,46:46,47:47,48:48,49:49,50:50,51:51,52:52,53:53,54:54,55:55,56:56,57:57,58:58,59:59,60:60,61:61,62:62,63:63,64:64,65:65,66:66,67:67,68:68,69:69,70:70,71:71,72:72,73:73,74:74,75:75,76:76,77:77,78:78,79:79,80:80,81:81,82:82,83:83,84:84,85:85,86:86,87:87,88:88,89:89,90:90,91:91,92:165,93:93,94:94,95:95,96:96,97:97,98:98,99:99,100:100,101:101,102:102,103:103,104:104,105:105,106:106,107:107,108:108,109:109,110:110,111:111,112:112,113:113,114:114,115:115,116:116,117:117,118:118,119:119,120:120,121:121,122:122,123:123,124:124,125:125,126:8254,33088:12288,33089:12289,33090:12290,33091:65292,33092:65294,33093:12539,33094:65306,33095:65307,33096:65311,33097:65281,33098:12443,33099:12444,33100:180,33101:65344,33102:168,33103:65342,33104:65507,33105:65343,33106:12541,33107:12542,33108:12445,33109:12446,33110:12291,33111:20189,33112:12293,33113:12294,33114:12295,33115:12540,33116:8213,33117:8208,33118:65295,33119:92,33120:12316,33121:8214,33122:65372,33123:8230,33124:8229,33125:8216,33126:8217,33127:8220,33128:8221,33129:65288,33130:65289,33131:12308,33132:12309,33133:65339,33134:65341,33135:65371,33136:65373,33137:12296,33138:12297,33139:12298,33140:12299,33141:12300,33142:12301,33143:12302,33144:12303,33145:12304,33146:12305,33147:65291,33148:8722,33149:177,33150:215,33152:247,33153:65309,33154:8800,33155:65308,33156:65310,33157:8806,33158:8807,33159:8734,33160:8756,33161:9794,33162:9792,33163:176,33164:8242,33165:8243,33166:8451,33167:65509,33168:65284,33169:162,33170:163,33171:65285,33172:65283,33173:65286,33174:65290,33175:65312,33176:167,33177:9734,33178:9733,33179:9675,33180:9679,33181:9678,33182:9671,33183:9670,33184:9633,33185:9632,33186:9651,33187:9650,33188:9661,33189:9660,33190:8251,33191:12306,33192:8594,33193:8592,33194:8593,33195:8595,33196:12307,33208:8712,33209:8715,33210:8838,33211:8839,33212:8834,33213:8835,33214:8746,33215:8745,33224:8743,33225:8744,33226:172,33227:8658,33228:8660,33229:8704,33230:8707,33242:8736,33243:8869,33244:8978,33245:8706,33246:8711,33247:8801,33248:8786,33249:8810,33250:8811,33251:8730,33252:8765,33253:8733,33254:8757,33255:8747,33256:8748,33264:8491,33265:8240,33266:9839,33267:9837,33268:9834,33269:8224,33270:8225,33271:182,33276:9711,33359:65296,33360:65297,33361:65298,33362:65299,33363:65300,33364:65301,33365:65302,33366:65303,33367:65304,33368:65305,33376:65313,33377:65314,33378:65315,33379:65316,33380:65317,33381:65318,33382:65319,33383:65320,33384:65321,33385:65322,33386:65323,33387:65324,33388:65325,33389:65326,33390:65327,33391:65328,33392:65329,33393:65330,33394:65331,33395:65332,33396:65333,33397:65334,33398:65335,33399:65336,33400:65337,33401:65338,33409:65345,33410:65346,33411:65347,33412:65348,33413:65349,33414:65350,33415:65351,33416:65352,33417:65353,33418:65354,33419:65355,33420:65356,33421:65357,33422:65358,33423:65359,33424:65360,33425:65361,33426:65362,33427:65363,33428:65364,33429:65365,33430:65366,33431:65367,33432:65368,33433:65369,33434:65370,33439:12353,33440:12354,33441:12355,33442:12356,33443:12357,33444:12358,33445:12359,33446:12360,33447:12361,33448:12362,33449:12363,33450:12364,33451:12365,33452:12366,33453:12367,33454:12368,33455:12369,33456:12370,33457:12371,33458:12372,33459:12373,33460:12374,33461:12375,33462:12376,33463:12377,33464:12378,33465:12379,33466:12380,33467:12381,33468:12382,33469:12383,33470:12384,33471:12385,33472:12386,33473:12387,33474:12388,33475:12389,33476:12390,33477:12391,33478:12392,33479:12393,33480:12394,33481:12395,33482:12396,33483:12397,33484:12398,33485:12399,33486:12400,33487:12401,33488:12402,33489:12403,33490:12404,33491:12405,33492:12406,33493:12407,33494:12408,33495:12409,33496:12410,33497:12411,33498:12412,33499:12413,33500:12414,33501:12415,33502:12416,33503:12417,33504:12418,33505:12419,33506:12420,33507:12421,33508:12422,33509:12423,33510:12424,33511:12425,33512:12426,33513:12427,33514:12428,33515:12429,33516:12430,33517:12431,33518:12432,33519:12433,33520:12434,33521:12435,33600:12449,33601:12450,33602:12451,33603:12452,33604:12453,33605:12454,33606:12455,33607:12456,33608:12457,33609:12458,33610:12459,33611:12460,33612:12461,33613:12462,33614:12463,33615:12464,33616:12465,33617:12466,33618:12467,33619:12468,33620:12469,33621:12470,33622:12471,33623:12472,33624:12473,33625:12474,33626:12475,33627:12476,33628:12477,33629:12478,33630:12479,33631:12480,33632:12481,33633:12482,33634:12483,33635:12484,33636:12485,33637:12486,33638:12487,33639:12488,33640:12489,33641:12490,33642:12491,33643:12492,33644:12493,33645:12494,33646:12495,33647:12496,33648:12497,33649:12498,33650:12499,33651:12500,33652:12501,33653:12502,33654:12503,33655:12504,33656:12505,33657:12506,33658:12507,33659:12508,33660:12509,33661:12510,33662:12511,33664:12512,33665:12513,33666:12514,33667:12515,33668:12516,33669:12517,33670:12518,33671:12519,33672:12520,33673:12521,33674:12522,33675:12523,33676:12524,33677:12525,33678:12526,33679:12527,33680:12528,33681:12529,33682:12530,33683:12531,33684:12532,33685:12533,33686:12534,33695:913,33696:914,33697:915,33698:916,33699:917,33700:918,33701:919,33702:920,33703:921,33704:922,33705:923,33706:924,33707:925,33708:926,33709:927,33710:928,33711:929,33712:931,33713:932,33714:933,33715:934,33716:935,33717:936,33718:937,33727:945,33728:946,33729:947,33730:948,33731:949,33732:950,33733:951,33734:952,33735:953,33736:954,33737:955,33738:956,33739:957,33740:958,33741:959,33742:960,33743:961,33744:963,33745:964,33746:965,33747:966,33748:967,33749:968,33750:969,33856:1040,33857:1041,33858:1042,33859:1043,33860:1044,33861:1045,33862:1025,33863:1046,33864:1047,33865:1048,33866:1049,33867:1050,33868:1051,33869:1052,33870:1053,33871:1054,33872:1055,33873:1056,33874:1057,33875:1058,33876:1059,33877:1060,33878:1061,33879:1062,33880:1063,33881:1064,33882:1065,33883:1066,33884:1067,33885:1068,33886:1069,33887:1070,33888:1071,33904:1072,33905:1073,33906:1074,33907:1075,33908:1076,33909:1077,33910:1105,33911:1078,33912:1079,33913:1080,33914:1081,33915:1082,33916:1083,33917:1084,33918:1085,33920:1086,33921:1087,33922:1088,33923:1089,33924:1090,33925:1091,33926:1092,33927:1093,33928:1094,33929:1095,33930:1096,33931:1097,33932:1098,33933:1099,33934:1100,33935:1101,33936:1102,33937:1103,33951:9472,33952:9474,33953:9484,33954:9488,33955:9496,33956:9492,33957:9500,33958:9516,33959:9508,33960:9524,33961:9532,33962:9473,33963:9475,33964:9487,33965:9491,33966:9499,33967:9495,33968:9507,33969:9523,33970:9515,33971:9531,33972:9547,33973:9504,33974:9519,33975:9512,33976:9527,33977:9535,33978:9501,33979:9520,33980:9509,33981:9528,33982:9538,34975:20124,34976:21782,34977:23043,34978:38463,34979:21696,34980:24859,34981:25384,34982:23030,34983:36898,34984:33909,34985:33564,34986:31312,34987:24746,34988:25569,34989:28197,34990:26093,34991:33894,34992:33446,34993:39925,34994:26771,34995:22311,34996:26017,34997:25201,34998:23451,34999:22992,35e3:34427,35001:39156,35002:32098,35003:32190,35004:39822,35005:25110,35006:31903,35007:34999,35008:23433,35009:24245,35010:25353,35011:26263,35012:26696,35013:38343,35014:38797,35015:26447,35016:20197,35017:20234,35018:20301,35019:20381,35020:20553,35021:22258,35022:22839,35023:22996,35024:23041,35025:23561,35026:24799,35027:24847,35028:24944,35029:26131,35030:26885,35031:28858,35032:30031,35033:30064,35034:31227,35035:32173,35036:32239,35037:32963,35038:33806,35039:34915,35040:35586,35041:36949,35042:36986,35043:21307,35044:20117,35045:20133,35046:22495,35047:32946,35048:37057,35049:30959,35050:19968,35051:22769,35052:28322,35053:36920,35054:31282,35055:33576,35056:33419,35057:39983,35058:20801,35059:21360,35060:21693,35061:21729,35062:22240,35063:23035,35064:24341,35065:39154,35066:28139,35067:32996,35068:34093,35136:38498,35137:38512,35138:38560,35139:38907,35140:21515,35141:21491,35142:23431,35143:28879,35144:32701,35145:36802,35146:38632,35147:21359,35148:40284,35149:31418,35150:19985,35151:30867,35152:33276,35153:28198,35154:22040,35155:21764,35156:27421,35157:34074,35158:39995,35159:23013,35160:21417,35161:28006,35162:29916,35163:38287,35164:22082,35165:20113,35166:36939,35167:38642,35168:33615,35169:39180,35170:21473,35171:21942,35172:23344,35173:24433,35174:26144,35175:26355,35176:26628,35177:27704,35178:27891,35179:27945,35180:29787,35181:30408,35182:31310,35183:38964,35184:33521,35185:34907,35186:35424,35187:37613,35188:28082,35189:30123,35190:30410,35191:39365,35192:24742,35193:35585,35194:36234,35195:38322,35196:27022,35197:21421,35198:20870,35200:22290,35201:22576,35202:22852,35203:23476,35204:24310,35205:24616,35206:25513,35207:25588,35208:27839,35209:28436,35210:28814,35211:28948,35212:29017,35213:29141,35214:29503,35215:32257,35216:33398,35217:33489,35218:34199,35219:36960,35220:37467,35221:40219,35222:22633,35223:26044,35224:27738,35225:29989,35226:20985,35227:22830,35228:22885,35229:24448,35230:24540,35231:25276,35232:26106,35233:27178,35234:27431,35235:27572,35236:29579,35237:32705,35238:35158,35239:40236,35240:40206,35241:40644,35242:23713,35243:27798,35244:33659,35245:20740,35246:23627,35247:25014,35248:33222,35249:26742,35250:29281,35251:20057,35252:20474,35253:21368,35254:24681,35255:28201,35256:31311,35257:38899,35258:19979,35259:21270,35260:20206,35261:20309,35262:20285,35263:20385,35264:20339,35265:21152,35266:21487,35267:22025,35268:22799,35269:23233,35270:23478,35271:23521,35272:31185,35273:26247,35274:26524,35275:26550,35276:27468,35277:27827,35278:28779,35279:29634,35280:31117,35281:31166,35282:31292,35283:31623,35284:33457,35285:33499,35286:33540,35287:33655,35288:33775,35289:33747,35290:34662,35291:35506,35292:22057,35293:36008,35294:36838,35295:36942,35296:38686,35297:34442,35298:20420,35299:23784,35300:25105,35301:29273,35302:30011,35303:33253,35304:33469,35305:34558,35306:36032,35307:38597,35308:39187,35309:39381,35310:20171,35311:20250,35312:35299,35313:22238,35314:22602,35315:22730,35316:24315,35317:24555,35318:24618,35319:24724,35320:24674,35321:25040,35322:25106,35323:25296,35324:25913,35392:39745,35393:26214,35394:26800,35395:28023,35396:28784,35397:30028,35398:30342,35399:32117,35400:33445,35401:34809,35402:38283,35403:38542,35404:35997,35405:20977,35406:21182,35407:22806,35408:21683,35409:23475,35410:23830,35411:24936,35412:27010,35413:28079,35414:30861,35415:33995,35416:34903,35417:35442,35418:37799,35419:39608,35420:28012,35421:39336,35422:34521,35423:22435,35424:26623,35425:34510,35426:37390,35427:21123,35428:22151,35429:21508,35430:24275,35431:25313,35432:25785,35433:26684,35434:26680,35435:27579,35436:29554,35437:30906,35438:31339,35439:35226,35440:35282,35441:36203,35442:36611,35443:37101,35444:38307,35445:38548,35446:38761,35447:23398,35448:23731,35449:27005,35450:38989,35451:38990,35452:25499,35453:31520,35454:27179,35456:27263,35457:26806,35458:39949,35459:28511,35460:21106,35461:21917,35462:24688,35463:25324,35464:27963,35465:28167,35466:28369,35467:33883,35468:35088,35469:36676,35470:19988,35471:39993,35472:21494,35473:26907,35474:27194,35475:38788,35476:26666,35477:20828,35478:31427,35479:33970,35480:37340,35481:37772,35482:22107,35483:40232,35484:26658,35485:33541,35486:33841,35487:31909,35488:21e3,35489:33477,35490:29926,35491:20094,35492:20355,35493:20896,35494:23506,35495:21002,35496:21208,35497:21223,35498:24059,35499:21914,35500:22570,35501:23014,35502:23436,35503:23448,35504:23515,35505:24178,35506:24185,35507:24739,35508:24863,35509:24931,35510:25022,35511:25563,35512:25954,35513:26577,35514:26707,35515:26874,35516:27454,35517:27475,35518:27735,35519:28450,35520:28567,35521:28485,35522:29872,35523:29976,35524:30435,35525:30475,35526:31487,35527:31649,35528:31777,35529:32233,35530:32566,35531:32752,35532:32925,35533:33382,35534:33694,35535:35251,35536:35532,35537:36011,35538:36996,35539:37969,35540:38291,35541:38289,35542:38306,35543:38501,35544:38867,35545:39208,35546:33304,35547:20024,35548:21547,35549:23736,35550:24012,35551:29609,35552:30284,35553:30524,35554:23721,35555:32747,35556:36107,35557:38593,35558:38929,35559:38996,35560:39e3,35561:20225,35562:20238,35563:21361,35564:21916,35565:22120,35566:22522,35567:22855,35568:23305,35569:23492,35570:23696,35571:24076,35572:24190,35573:24524,35574:25582,35575:26426,35576:26071,35577:26082,35578:26399,35579:26827,35580:26820,35648:27231,35649:24112,35650:27589,35651:27671,35652:27773,35653:30079,35654:31048,35655:23395,35656:31232,35657:32e3,35658:24509,35659:35215,35660:35352,35661:36020,35662:36215,35663:36556,35664:36637,35665:39138,35666:39438,35667:39740,35668:20096,35669:20605,35670:20736,35671:22931,35672:23452,35673:25135,35674:25216,35675:25836,35676:27450,35677:29344,35678:30097,35679:31047,35680:32681,35681:34811,35682:35516,35683:35696,35684:25516,35685:33738,35686:38816,35687:21513,35688:21507,35689:21931,35690:26708,35691:27224,35692:35440,35693:30759,35694:26485,35695:40653,35696:21364,35697:23458,35698:33050,35699:34384,35700:36870,35701:19992,35702:20037,35703:20167,35704:20241,35705:21450,35706:21560,35707:23470,35708:24339,35709:24613,35710:25937,35712:26429,35713:27714,35714:27762,35715:27875,35716:28792,35717:29699,35718:31350,35719:31406,35720:31496,35721:32026,35722:31998,35723:32102,35724:26087,35725:29275,35726:21435,35727:23621,35728:24040,35729:25298,35730:25312,35731:25369,35732:28192,35733:34394,35734:35377,35735:36317,35736:37624,35737:28417,35738:31142,35739:39770,35740:20136,35741:20139,35742:20140,35743:20379,35744:20384,35745:20689,35746:20807,35747:31478,35748:20849,35749:20982,35750:21332,35751:21281,35752:21375,35753:21483,35754:21932,35755:22659,35756:23777,35757:24375,35758:24394,35759:24623,35760:24656,35761:24685,35762:25375,35763:25945,35764:27211,35765:27841,35766:29378,35767:29421,35768:30703,35769:33016,35770:33029,35771:33288,35772:34126,35773:37111,35774:37857,35775:38911,35776:39255,35777:39514,35778:20208,35779:20957,35780:23597,35781:26241,35782:26989,35783:23616,35784:26354,35785:26997,35786:29577,35787:26704,35788:31873,35789:20677,35790:21220,35791:22343,35792:24062,35793:37670,35794:26020,35795:27427,35796:27453,35797:29748,35798:31105,35799:31165,35800:31563,35801:32202,35802:33465,35803:33740,35804:34943,35805:35167,35806:35641,35807:36817,35808:37329,35809:21535,35810:37504,35811:20061,35812:20534,35813:21477,35814:21306,35815:29399,35816:29590,35817:30697,35818:33510,35819:36527,35820:39366,35821:39368,35822:39378,35823:20855,35824:24858,35825:34398,35826:21936,35827:31354,35828:20598,35829:23507,35830:36935,35831:38533,35832:20018,35833:27355,35834:37351,35835:23633,35836:23624,35904:25496,35905:31391,35906:27795,35907:38772,35908:36705,35909:31402,35910:29066,35911:38536,35912:31874,35913:26647,35914:32368,35915:26705,35916:37740,35917:21234,35918:21531,35919:34219,35920:35347,35921:32676,35922:36557,35923:37089,35924:21350,35925:34952,35926:31041,35927:20418,35928:20670,35929:21009,35930:20804,35931:21843,35932:22317,35933:29674,35934:22411,35935:22865,35936:24418,35937:24452,35938:24693,35939:24950,35940:24935,35941:25001,35942:25522,35943:25658,35944:25964,35945:26223,35946:26690,35947:28179,35948:30054,35949:31293,35950:31995,35951:32076,35952:32153,35953:32331,35954:32619,35955:33550,35956:33610,35957:34509,35958:35336,35959:35427,35960:35686,35961:36605,35962:38938,35963:40335,35964:33464,35965:36814,35966:39912,35968:21127,35969:25119,35970:25731,35971:28608,35972:38553,35973:26689,35974:20625,35975:27424,35976:27770,35977:28500,35978:31348,35979:32080,35980:34880,35981:35363,35982:26376,35983:20214,35984:20537,35985:20518,35986:20581,35987:20860,35988:21048,35989:21091,35990:21927,35991:22287,35992:22533,35993:23244,35994:24314,35995:25010,35996:25080,35997:25331,35998:25458,35999:26908,36e3:27177,36001:29309,36002:29356,36003:29486,36004:30740,36005:30831,36006:32121,36007:30476,36008:32937,36009:35211,36010:35609,36011:36066,36012:36562,36013:36963,36014:37749,36015:38522,36016:38997,36017:39443,36018:40568,36019:20803,36020:21407,36021:21427,36022:24187,36023:24358,36024:28187,36025:28304,36026:29572,36027:29694,36028:32067,36029:33335,36030:35328,36031:35578,36032:38480,36033:20046,36034:20491,36035:21476,36036:21628,36037:22266,36038:22993,36039:23396,36040:24049,36041:24235,36042:24359,36043:25144,36044:25925,36045:26543,36046:28246,36047:29392,36048:31946,36049:34996,36050:32929,36051:32993,36052:33776,36053:34382,36054:35463,36055:36328,36056:37431,36057:38599,36058:39015,36059:40723,36060:20116,36061:20114,36062:20237,36063:21320,36064:21577,36065:21566,36066:23087,36067:24460,36068:24481,36069:24735,36070:26791,36071:27278,36072:29786,36073:30849,36074:35486,36075:35492,36076:35703,36077:37264,36078:20062,36079:39881,36080:20132,36081:20348,36082:20399,36083:20505,36084:20502,36085:20809,36086:20844,36087:21151,36088:21177,36089:21246,36090:21402,36091:21475,36092:21521,36160:21518,36161:21897,36162:22353,36163:22434,36164:22909,36165:23380,36166:23389,36167:23439,36168:24037,36169:24039,36170:24055,36171:24184,36172:24195,36173:24218,36174:24247,36175:24344,36176:24658,36177:24908,36178:25239,36179:25304,36180:25511,36181:25915,36182:26114,36183:26179,36184:26356,36185:26477,36186:26657,36187:26775,36188:27083,36189:27743,36190:27946,36191:28009,36192:28207,36193:28317,36194:30002,36195:30343,36196:30828,36197:31295,36198:31968,36199:32005,36200:32024,36201:32094,36202:32177,36203:32789,36204:32771,36205:32943,36206:32945,36207:33108,36208:33167,36209:33322,36210:33618,36211:34892,36212:34913,36213:35611,36214:36002,36215:36092,36216:37066,36217:37237,36218:37489,36219:30783,36220:37628,36221:38308,36222:38477,36224:38917,36225:39321,36226:39640,36227:40251,36228:21083,36229:21163,36230:21495,36231:21512,36232:22741,36233:25335,36234:28640,36235:35946,36236:36703,36237:40633,36238:20811,36239:21051,36240:21578,36241:22269,36242:31296,36243:37239,36244:40288,36245:40658,36246:29508,36247:28425,36248:33136,36249:29969,36250:24573,36251:24794,36252:39592,36253:29403,36254:36796,36255:27492,36256:38915,36257:20170,36258:22256,36259:22372,36260:22718,36261:23130,36262:24680,36263:25031,36264:26127,36265:26118,36266:26681,36267:26801,36268:28151,36269:30165,36270:32058,36271:33390,36272:39746,36273:20123,36274:20304,36275:21449,36276:21766,36277:23919,36278:24038,36279:24046,36280:26619,36281:27801,36282:29811,36283:30722,36284:35408,36285:37782,36286:35039,36287:22352,36288:24231,36289:25387,36290:20661,36291:20652,36292:20877,36293:26368,36294:21705,36295:22622,36296:22971,36297:23472,36298:24425,36299:25165,36300:25505,36301:26685,36302:27507,36303:28168,36304:28797,36305:37319,36306:29312,36307:30741,36308:30758,36309:31085,36310:25998,36311:32048,36312:33756,36313:35009,36314:36617,36315:38555,36316:21092,36317:22312,36318:26448,36319:32618,36320:36001,36321:20916,36322:22338,36323:38442,36324:22586,36325:27018,36326:32948,36327:21682,36328:23822,36329:22524,36330:30869,36331:40442,36332:20316,36333:21066,36334:21643,36335:25662,36336:26152,36337:26388,36338:26613,36339:31364,36340:31574,36341:32034,36342:37679,36343:26716,36344:39853,36345:31545,36346:21273,36347:20874,36348:21047,36416:23519,36417:25334,36418:25774,36419:25830,36420:26413,36421:27578,36422:34217,36423:38609,36424:30352,36425:39894,36426:25420,36427:37638,36428:39851,36429:30399,36430:26194,36431:19977,36432:20632,36433:21442,36434:23665,36435:24808,36436:25746,36437:25955,36438:26719,36439:29158,36440:29642,36441:29987,36442:31639,36443:32386,36444:34453,36445:35715,36446:36059,36447:37240,36448:39184,36449:26028,36450:26283,36451:27531,36452:20181,36453:20180,36454:20282,36455:20351,36456:21050,36457:21496,36458:21490,36459:21987,36460:22235,36461:22763,36462:22987,36463:22985,36464:23039,36465:23376,36466:23629,36467:24066,36468:24107,36469:24535,36470:24605,36471:25351,36472:25903,36473:23388,36474:26031,36475:26045,36476:26088,36477:26525,36478:27490,36480:27515,36481:27663,36482:29509,36483:31049,36484:31169,36485:31992,36486:32025,36487:32043,36488:32930,36489:33026,36490:33267,36491:35222,36492:35422,36493:35433,36494:35430,36495:35468,36496:35566,36497:36039,36498:36060,36499:38604,36500:39164,36501:27503,36502:20107,36503:20284,36504:20365,36505:20816,36506:23383,36507:23546,36508:24904,36509:25345,36510:26178,36511:27425,36512:28363,36513:27835,36514:29246,36515:29885,36516:30164,36517:30913,36518:31034,36519:32780,36520:32819,36521:33258,36522:33940,36523:36766,36524:27728,36525:40575,36526:24335,36527:35672,36528:40235,36529:31482,36530:36600,36531:23437,36532:38635,36533:19971,36534:21489,36535:22519,36536:22833,36537:23241,36538:23460,36539:24713,36540:28287,36541:28422,36542:30142,36543:36074,36544:23455,36545:34048,36546:31712,36547:20594,36548:26612,36549:33437,36550:23649,36551:34122,36552:32286,36553:33294,36554:20889,36555:23556,36556:25448,36557:36198,36558:26012,36559:29038,36560:31038,36561:32023,36562:32773,36563:35613,36564:36554,36565:36974,36566:34503,36567:37034,36568:20511,36569:21242,36570:23610,36571:26451,36572:28796,36573:29237,36574:37196,36575:37320,36576:37675,36577:33509,36578:23490,36579:24369,36580:24825,36581:20027,36582:21462,36583:23432,36584:25163,36585:26417,36586:27530,36587:29417,36588:29664,36589:31278,36590:33131,36591:36259,36592:37202,36593:39318,36594:20754,36595:21463,36596:21610,36597:23551,36598:25480,36599:27193,36600:32172,36601:38656,36602:22234,36603:21454,36604:21608,36672:23447,36673:23601,36674:24030,36675:20462,36676:24833,36677:25342,36678:27954,36679:31168,36680:31179,36681:32066,36682:32333,36683:32722,36684:33261,36685:33311,36686:33936,36687:34886,36688:35186,36689:35728,36690:36468,36691:36655,36692:36913,36693:37195,36694:37228,36695:38598,36696:37276,36697:20160,36698:20303,36699:20805,36700:21313,36701:24467,36702:25102,36703:26580,36704:27713,36705:28171,36706:29539,36707:32294,36708:37325,36709:37507,36710:21460,36711:22809,36712:23487,36713:28113,36714:31069,36715:32302,36716:31899,36717:22654,36718:29087,36719:20986,36720:34899,36721:36848,36722:20426,36723:23803,36724:26149,36725:30636,36726:31459,36727:33308,36728:39423,36729:20934,36730:24490,36731:26092,36732:26991,36733:27529,36734:28147,36736:28310,36737:28516,36738:30462,36739:32020,36740:24033,36741:36981,36742:37255,36743:38918,36744:20966,36745:21021,36746:25152,36747:26257,36748:26329,36749:28186,36750:24246,36751:32210,36752:32626,36753:26360,36754:34223,36755:34295,36756:35576,36757:21161,36758:21465,36759:22899,36760:24207,36761:24464,36762:24661,36763:37604,36764:38500,36765:20663,36766:20767,36767:21213,36768:21280,36769:21319,36770:21484,36771:21736,36772:21830,36773:21809,36774:22039,36775:22888,36776:22974,36777:23100,36778:23477,36779:23558,36780:23567,36781:23569,36782:23578,36783:24196,36784:24202,36785:24288,36786:24432,36787:25215,36788:25220,36789:25307,36790:25484,36791:25463,36792:26119,36793:26124,36794:26157,36795:26230,36796:26494,36797:26786,36798:27167,36799:27189,36800:27836,36801:28040,36802:28169,36803:28248,36804:28988,36805:28966,36806:29031,36807:30151,36808:30465,36809:30813,36810:30977,36811:31077,36812:31216,36813:31456,36814:31505,36815:31911,36816:32057,36817:32918,36818:33750,36819:33931,36820:34121,36821:34909,36822:35059,36823:35359,36824:35388,36825:35412,36826:35443,36827:35937,36828:36062,36829:37284,36830:37478,36831:37758,36832:37912,36833:38556,36834:38808,36835:19978,36836:19976,36837:19998,36838:20055,36839:20887,36840:21104,36841:22478,36842:22580,36843:22732,36844:23330,36845:24120,36846:24773,36847:25854,36848:26465,36849:26454,36850:27972,36851:29366,36852:30067,36853:31331,36854:33976,36855:35698,36856:37304,36857:37664,36858:22065,36859:22516,36860:39166,36928:25325,36929:26893,36930:27542,36931:29165,36932:32340,36933:32887,36934:33394,36935:35302,36936:39135,36937:34645,36938:36785,36939:23611,36940:20280,36941:20449,36942:20405,36943:21767,36944:23072,36945:23517,36946:23529,36947:24515,36948:24910,36949:25391,36950:26032,36951:26187,36952:26862,36953:27035,36954:28024,36955:28145,36956:30003,36957:30137,36958:30495,36959:31070,36960:31206,36961:32051,36962:33251,36963:33455,36964:34218,36965:35242,36966:35386,36967:36523,36968:36763,36969:36914,36970:37341,36971:38663,36972:20154,36973:20161,36974:20995,36975:22645,36976:22764,36977:23563,36978:29978,36979:23613,36980:33102,36981:35338,36982:36805,36983:38499,36984:38765,36985:31525,36986:35535,36987:38920,36988:37218,36989:22259,36990:21416,36992:36887,36993:21561,36994:22402,36995:24101,36996:25512,36997:27700,36998:28810,36999:30561,37e3:31883,37001:32736,37002:34928,37003:36930,37004:37204,37005:37648,37006:37656,37007:38543,37008:29790,37009:39620,37010:23815,37011:23913,37012:25968,37013:26530,37014:36264,37015:38619,37016:25454,37017:26441,37018:26905,37019:33733,37020:38935,37021:38592,37022:35070,37023:28548,37024:25722,37025:23544,37026:19990,37027:28716,37028:30045,37029:26159,37030:20932,37031:21046,37032:21218,37033:22995,37034:24449,37035:24615,37036:25104,37037:25919,37038:25972,37039:26143,37040:26228,37041:26866,37042:26646,37043:27491,37044:28165,37045:29298,37046:29983,37047:30427,37048:31934,37049:32854,37050:22768,37051:35069,37052:35199,37053:35488,37054:35475,37055:35531,37056:36893,37057:37266,37058:38738,37059:38745,37060:25993,37061:31246,37062:33030,37063:38587,37064:24109,37065:24796,37066:25114,37067:26021,37068:26132,37069:26512,37070:30707,37071:31309,37072:31821,37073:32318,37074:33034,37075:36012,37076:36196,37077:36321,37078:36447,37079:30889,37080:20999,37081:25305,37082:25509,37083:25666,37084:25240,37085:35373,37086:31363,37087:31680,37088:35500,37089:38634,37090:32118,37091:33292,37092:34633,37093:20185,37094:20808,37095:21315,37096:21344,37097:23459,37098:23554,37099:23574,37100:24029,37101:25126,37102:25159,37103:25776,37104:26643,37105:26676,37106:27849,37107:27973,37108:27927,37109:26579,37110:28508,37111:29006,37112:29053,37113:26059,37114:31359,37115:31661,37116:32218,37184:32330,37185:32680,37186:33146,37187:33307,37188:33337,37189:34214,37190:35438,37191:36046,37192:36341,37193:36984,37194:36983,37195:37549,37196:37521,37197:38275,37198:39854,37199:21069,37200:21892,37201:28472,37202:28982,37203:20840,37204:31109,37205:32341,37206:33203,37207:31950,37208:22092,37209:22609,37210:23720,37211:25514,37212:26366,37213:26365,37214:26970,37215:29401,37216:30095,37217:30094,37218:30990,37219:31062,37220:31199,37221:31895,37222:32032,37223:32068,37224:34311,37225:35380,37226:38459,37227:36961,37228:40736,37229:20711,37230:21109,37231:21452,37232:21474,37233:20489,37234:21930,37235:22766,37236:22863,37237:29245,37238:23435,37239:23652,37240:21277,37241:24803,37242:24819,37243:25436,37244:25475,37245:25407,37246:25531,37248:25805,37249:26089,37250:26361,37251:24035,37252:27085,37253:27133,37254:28437,37255:29157,37256:20105,37257:30185,37258:30456,37259:31379,37260:31967,37261:32207,37262:32156,37263:32865,37264:33609,37265:33624,37266:33900,37267:33980,37268:34299,37269:35013,37270:36208,37271:36865,37272:36973,37273:37783,37274:38684,37275:39442,37276:20687,37277:22679,37278:24974,37279:33235,37280:34101,37281:36104,37282:36896,37283:20419,37284:20596,37285:21063,37286:21363,37287:24687,37288:25417,37289:26463,37290:28204,37291:36275,37292:36895,37293:20439,37294:23646,37295:36042,37296:26063,37297:32154,37298:21330,37299:34966,37300:20854,37301:25539,37302:23384,37303:23403,37304:23562,37305:25613,37306:26449,37307:36956,37308:20182,37309:22810,37310:22826,37311:27760,37312:35409,37313:21822,37314:22549,37315:22949,37316:24816,37317:25171,37318:26561,37319:33333,37320:26965,37321:38464,37322:39364,37323:39464,37324:20307,37325:22534,37326:23550,37327:32784,37328:23729,37329:24111,37330:24453,37331:24608,37332:24907,37333:25140,37334:26367,37335:27888,37336:28382,37337:32974,37338:33151,37339:33492,37340:34955,37341:36024,37342:36864,37343:36910,37344:38538,37345:40667,37346:39899,37347:20195,37348:21488,37349:22823,37350:31532,37351:37261,37352:38988,37353:40441,37354:28381,37355:28711,37356:21331,37357:21828,37358:23429,37359:25176,37360:25246,37361:25299,37362:27810,37363:28655,37364:29730,37365:35351,37366:37944,37367:28609,37368:35582,37369:33592,37370:20967,37371:34552,37372:21482,37440:21481,37441:20294,37442:36948,37443:36784,37444:22890,37445:33073,37446:24061,37447:31466,37448:36799,37449:26842,37450:35895,37451:29432,37452:40008,37453:27197,37454:35504,37455:20025,37456:21336,37457:22022,37458:22374,37459:25285,37460:25506,37461:26086,37462:27470,37463:28129,37464:28251,37465:28845,37466:30701,37467:31471,37468:31658,37469:32187,37470:32829,37471:32966,37472:34507,37473:35477,37474:37723,37475:22243,37476:22727,37477:24382,37478:26029,37479:26262,37480:27264,37481:27573,37482:30007,37483:35527,37484:20516,37485:30693,37486:22320,37487:24347,37488:24677,37489:26234,37490:27744,37491:30196,37492:31258,37493:32622,37494:33268,37495:34584,37496:36933,37497:39347,37498:31689,37499:30044,37500:31481,37501:31569,37502:33988,37504:36880,37505:31209,37506:31378,37507:33590,37508:23265,37509:30528,37510:20013,37511:20210,37512:23449,37513:24544,37514:25277,37515:26172,37516:26609,37517:27880,37518:34411,37519:34935,37520:35387,37521:37198,37522:37619,37523:39376,37524:27159,37525:28710,37526:29482,37527:33511,37528:33879,37529:36015,37530:19969,37531:20806,37532:20939,37533:21899,37534:23541,37535:24086,37536:24115,37537:24193,37538:24340,37539:24373,37540:24427,37541:24500,37542:25074,37543:25361,37544:26274,37545:26397,37546:28526,37547:29266,37548:30010,37549:30522,37550:32884,37551:33081,37552:33144,37553:34678,37554:35519,37555:35548,37556:36229,37557:36339,37558:37530,37559:38263,37560:38914,37561:40165,37562:21189,37563:25431,37564:30452,37565:26389,37566:27784,37567:29645,37568:36035,37569:37806,37570:38515,37571:27941,37572:22684,37573:26894,37574:27084,37575:36861,37576:37786,37577:30171,37578:36890,37579:22618,37580:26626,37581:25524,37582:27131,37583:20291,37584:28460,37585:26584,37586:36795,37587:34086,37588:32180,37589:37716,37590:26943,37591:28528,37592:22378,37593:22775,37594:23340,37595:32044,37596:29226,37597:21514,37598:37347,37599:40372,37600:20141,37601:20302,37602:20572,37603:20597,37604:21059,37605:35998,37606:21576,37607:22564,37608:23450,37609:24093,37610:24213,37611:24237,37612:24311,37613:24351,37614:24716,37615:25269,37616:25402,37617:25552,37618:26799,37619:27712,37620:30855,37621:31118,37622:31243,37623:32224,37624:33351,37625:35330,37626:35558,37627:36420,37628:36883,37696:37048,37697:37165,37698:37336,37699:40718,37700:27877,37701:25688,37702:25826,37703:25973,37704:28404,37705:30340,37706:31515,37707:36969,37708:37841,37709:28346,37710:21746,37711:24505,37712:25764,37713:36685,37714:36845,37715:37444,37716:20856,37717:22635,37718:22825,37719:23637,37720:24215,37721:28155,37722:32399,37723:29980,37724:36028,37725:36578,37726:39003,37727:28857,37728:20253,37729:27583,37730:28593,37731:3e4,37732:38651,37733:20814,37734:21520,37735:22581,37736:22615,37737:22956,37738:23648,37739:24466,37740:26007,37741:26460,37742:28193,37743:30331,37744:33759,37745:36077,37746:36884,37747:37117,37748:37709,37749:30757,37750:30778,37751:21162,37752:24230,37753:22303,37754:22900,37755:24594,37756:20498,37757:20826,37758:20908,37760:20941,37761:20992,37762:21776,37763:22612,37764:22616,37765:22871,37766:23445,37767:23798,37768:23947,37769:24764,37770:25237,37771:25645,37772:26481,37773:26691,37774:26812,37775:26847,37776:30423,37777:28120,37778:28271,37779:28059,37780:28783,37781:29128,37782:24403,37783:30168,37784:31095,37785:31561,37786:31572,37787:31570,37788:31958,37789:32113,37790:21040,37791:33891,37792:34153,37793:34276,37794:35342,37795:35588,37796:35910,37797:36367,37798:36867,37799:36879,37800:37913,37801:38518,37802:38957,37803:39472,37804:38360,37805:20685,37806:21205,37807:21516,37808:22530,37809:23566,37810:24999,37811:25758,37812:27934,37813:30643,37814:31461,37815:33012,37816:33796,37817:36947,37818:37509,37819:23776,37820:40199,37821:21311,37822:24471,37823:24499,37824:28060,37825:29305,37826:30563,37827:31167,37828:31716,37829:27602,37830:29420,37831:35501,37832:26627,37833:27233,37834:20984,37835:31361,37836:26932,37837:23626,37838:40182,37839:33515,37840:23493,37841:37193,37842:28702,37843:22136,37844:23663,37845:24775,37846:25958,37847:27788,37848:35930,37849:36929,37850:38931,37851:21585,37852:26311,37853:37389,37854:22856,37855:37027,37856:20869,37857:20045,37858:20970,37859:34201,37860:35598,37861:28760,37862:25466,37863:37707,37864:26978,37865:39348,37866:32260,37867:30071,37868:21335,37869:26976,37870:36575,37871:38627,37872:27741,37873:20108,37874:23612,37875:24336,37876:36841,37877:21250,37878:36049,37879:32905,37880:34425,37881:24319,37882:26085,37883:20083,37884:20837,37952:22914,37953:23615,37954:38894,37955:20219,37956:22922,37957:24525,37958:35469,37959:28641,37960:31152,37961:31074,37962:23527,37963:33905,37964:29483,37965:29105,37966:24180,37967:24565,37968:25467,37969:25754,37970:29123,37971:31896,37972:20035,37973:24316,37974:20043,37975:22492,37976:22178,37977:24745,37978:28611,37979:32013,37980:33021,37981:33075,37982:33215,37983:36786,37984:35223,37985:34468,37986:24052,37987:25226,37988:25773,37989:35207,37990:26487,37991:27874,37992:27966,37993:29750,37994:30772,37995:23110,37996:32629,37997:33453,37998:39340,37999:20467,38e3:24259,38001:25309,38002:25490,38003:25943,38004:26479,38005:30403,38006:29260,38007:32972,38008:32954,38009:36649,38010:37197,38011:20493,38012:22521,38013:23186,38014:26757,38016:26995,38017:29028,38018:29437,38019:36023,38020:22770,38021:36064,38022:38506,38023:36889,38024:34687,38025:31204,38026:30695,38027:33833,38028:20271,38029:21093,38030:21338,38031:25293,38032:26575,38033:27850,38034:30333,38035:31636,38036:31893,38037:33334,38038:34180,38039:36843,38040:26333,38041:28448,38042:29190,38043:32283,38044:33707,38045:39361,38046:40614,38047:20989,38048:31665,38049:30834,38050:31672,38051:32903,38052:31560,38053:27368,38054:24161,38055:32908,38056:30033,38057:30048,38058:20843,38059:37474,38060:28300,38061:30330,38062:37271,38063:39658,38064:20240,38065:32624,38066:25244,38067:31567,38068:38309,38069:40169,38070:22138,38071:22617,38072:34532,38073:38588,38074:20276,38075:21028,38076:21322,38077:21453,38078:21467,38079:24070,38080:25644,38081:26001,38082:26495,38083:27710,38084:27726,38085:29256,38086:29359,38087:29677,38088:30036,38089:32321,38090:33324,38091:34281,38092:36009,38093:31684,38094:37318,38095:29033,38096:38930,38097:39151,38098:25405,38099:26217,38100:30058,38101:30436,38102:30928,38103:34115,38104:34542,38105:21290,38106:21329,38107:21542,38108:22915,38109:24199,38110:24444,38111:24754,38112:25161,38113:25209,38114:25259,38115:26e3,38116:27604,38117:27852,38118:30130,38119:30382,38120:30865,38121:31192,38122:32203,38123:32631,38124:32933,38125:34987,38126:35513,38127:36027,38128:36991,38129:38750,38130:39131,38131:27147,38132:31800,38133:20633,38134:23614,38135:24494,38136:26503,38137:27608,38138:29749,38139:30473,38140:32654,38208:40763,38209:26570,38210:31255,38211:21305,38212:30091,38213:39661,38214:24422,38215:33181,38216:33777,38217:32920,38218:24380,38219:24517,38220:30050,38221:31558,38222:36924,38223:26727,38224:23019,38225:23195,38226:32016,38227:30334,38228:35628,38229:20469,38230:24426,38231:27161,38232:27703,38233:28418,38234:29922,38235:31080,38236:34920,38237:35413,38238:35961,38239:24287,38240:25551,38241:30149,38242:31186,38243:33495,38244:37672,38245:37618,38246:33948,38247:34541,38248:39981,38249:21697,38250:24428,38251:25996,38252:27996,38253:28693,38254:36007,38255:36051,38256:38971,38257:25935,38258:29942,38259:19981,38260:20184,38261:22496,38262:22827,38263:23142,38264:23500,38265:20904,38266:24067,38267:24220,38268:24598,38269:25206,38270:25975,38272:26023,38273:26222,38274:28014,38275:29238,38276:31526,38277:33104,38278:33178,38279:33433,38280:35676,38281:36e3,38282:36070,38283:36212,38284:38428,38285:38468,38286:20398,38287:25771,38288:27494,38289:33310,38290:33889,38291:34154,38292:37096,38293:23553,38294:26963,38295:39080,38296:33914,38297:34135,38298:20239,38299:21103,38300:24489,38301:24133,38302:26381,38303:31119,38304:33145,38305:35079,38306:35206,38307:28149,38308:24343,38309:25173,38310:27832,38311:20175,38312:29289,38313:39826,38314:20998,38315:21563,38316:22132,38317:22707,38318:24996,38319:25198,38320:28954,38321:22894,38322:31881,38323:31966,38324:32027,38325:38640,38326:25991,38327:32862,38328:19993,38329:20341,38330:20853,38331:22592,38332:24163,38333:24179,38334:24330,38335:26564,38336:20006,38337:34109,38338:38281,38339:38491,38340:31859,38341:38913,38342:20731,38343:22721,38344:30294,38345:30887,38346:21029,38347:30629,38348:34065,38349:31622,38350:20559,38351:22793,38352:29255,38353:31687,38354:32232,38355:36794,38356:36820,38357:36941,38358:20415,38359:21193,38360:23081,38361:24321,38362:38829,38363:20445,38364:33303,38365:37610,38366:22275,38367:25429,38368:27497,38369:29995,38370:35036,38371:36628,38372:31298,38373:21215,38374:22675,38375:24917,38376:25098,38377:26286,38378:27597,38379:31807,38380:33769,38381:20515,38382:20472,38383:21253,38384:21574,38385:22577,38386:22857,38387:23453,38388:23792,38389:23791,38390:23849,38391:24214,38392:25265,38393:25447,38394:25918,38395:26041,38396:26379,38464:27861,38465:27873,38466:28921,38467:30770,38468:32299,38469:32990,38470:33459,38471:33804,38472:34028,38473:34562,38474:35090,38475:35370,38476:35914,38477:37030,38478:37586,38479:39165,38480:40179,38481:40300,38482:20047,38483:20129,38484:20621,38485:21078,38486:22346,38487:22952,38488:24125,38489:24536,38490:24537,38491:25151,38492:26292,38493:26395,38494:26576,38495:26834,38496:20882,38497:32033,38498:32938,38499:33192,38500:35584,38501:35980,38502:36031,38503:37502,38504:38450,38505:21536,38506:38956,38507:21271,38508:20693,38509:21340,38510:22696,38511:25778,38512:26420,38513:29287,38514:30566,38515:31302,38516:37350,38517:21187,38518:27809,38519:27526,38520:22528,38521:24140,38522:22868,38523:26412,38524:32763,38525:20961,38526:30406,38528:25705,38529:30952,38530:39764,38531:40635,38532:22475,38533:22969,38534:26151,38535:26522,38536:27598,38537:21737,38538:27097,38539:24149,38540:33180,38541:26517,38542:39850,38543:26622,38544:40018,38545:26717,38546:20134,38547:20451,38548:21448,38549:25273,38550:26411,38551:27819,38552:36804,38553:20397,38554:32365,38555:40639,38556:19975,38557:24930,38558:28288,38559:28459,38560:34067,38561:21619,38562:26410,38563:39749,38564:24051,38565:31637,38566:23724,38567:23494,38568:34588,38569:28234,38570:34001,38571:31252,38572:33032,38573:22937,38574:31885,38575:27665,38576:30496,38577:21209,38578:22818,38579:28961,38580:29279,38581:30683,38582:38695,38583:40289,38584:26891,38585:23167,38586:23064,38587:20901,38588:21517,38589:21629,38590:26126,38591:30431,38592:36855,38593:37528,38594:40180,38595:23018,38596:29277,38597:28357,38598:20813,38599:26825,38600:32191,38601:32236,38602:38754,38603:40634,38604:25720,38605:27169,38606:33538,38607:22916,38608:23391,38609:27611,38610:29467,38611:30450,38612:32178,38613:32791,38614:33945,38615:20786,38616:26408,38617:40665,38618:30446,38619:26466,38620:21247,38621:39173,38622:23588,38623:25147,38624:31870,38625:36016,38626:21839,38627:24758,38628:32011,38629:38272,38630:21249,38631:20063,38632:20918,38633:22812,38634:29242,38635:32822,38636:37326,38637:24357,38638:30690,38639:21380,38640:24441,38641:32004,38642:34220,38643:35379,38644:36493,38645:38742,38646:26611,38647:34222,38648:37971,38649:24841,38650:24840,38651:27833,38652:30290,38720:35565,38721:36664,38722:21807,38723:20305,38724:20778,38725:21191,38726:21451,38727:23461,38728:24189,38729:24736,38730:24962,38731:25558,38732:26377,38733:26586,38734:28263,38735:28044,38736:29494,38737:29495,38738:30001,38739:31056,38740:35029,38741:35480,38742:36938,38743:37009,38744:37109,38745:38596,38746:34701,38747:22805,38748:20104,38749:20313,38750:19982,38751:35465,38752:36671,38753:38928,38754:20653,38755:24188,38756:22934,38757:23481,38758:24248,38759:25562,38760:25594,38761:25793,38762:26332,38763:26954,38764:27096,38765:27915,38766:28342,38767:29076,38768:29992,38769:31407,38770:32650,38771:32768,38772:33865,38773:33993,38774:35201,38775:35617,38776:36362,38777:36965,38778:38525,38779:39178,38780:24958,38781:25233,38782:27442,38784:27779,38785:28020,38786:32716,38787:32764,38788:28096,38789:32645,38790:34746,38791:35064,38792:26469,38793:33713,38794:38972,38795:38647,38796:27931,38797:32097,38798:33853,38799:37226,38800:20081,38801:21365,38802:23888,38803:27396,38804:28651,38805:34253,38806:34349,38807:35239,38808:21033,38809:21519,38810:23653,38811:26446,38812:26792,38813:29702,38814:29827,38815:30178,38816:35023,38817:35041,38818:37324,38819:38626,38820:38520,38821:24459,38822:29575,38823:31435,38824:33870,38825:25504,38826:30053,38827:21129,38828:27969,38829:28316,38830:29705,38831:30041,38832:30827,38833:31890,38834:38534,38835:31452,38836:40845,38837:20406,38838:24942,38839:26053,38840:34396,38841:20102,38842:20142,38843:20698,38844:20001,38845:20940,38846:23534,38847:26009,38848:26753,38849:28092,38850:29471,38851:30274,38852:30637,38853:31260,38854:31975,38855:33391,38856:35538,38857:36988,38858:37327,38859:38517,38860:38936,38861:21147,38862:32209,38863:20523,38864:21400,38865:26519,38866:28107,38867:29136,38868:29747,38869:33256,38870:36650,38871:38563,38872:40023,38873:40607,38874:29792,38875:22593,38876:28057,38877:32047,38878:39006,38879:20196,38880:20278,38881:20363,38882:20919,38883:21169,38884:23994,38885:24604,38886:29618,38887:31036,38888:33491,38889:37428,38890:38583,38891:38646,38892:38666,38893:40599,38894:40802,38895:26278,38896:27508,38897:21015,38898:21155,38899:28872,38900:35010,38901:24265,38902:24651,38903:24976,38904:28451,38905:29001,38906:31806,38907:32244,38908:32879,38976:34030,38977:36899,38978:37676,38979:21570,38980:39791,38981:27347,38982:28809,38983:36034,38984:36335,38985:38706,38986:21172,38987:23105,38988:24266,38989:24324,38990:26391,38991:27004,38992:27028,38993:28010,38994:28431,38995:29282,38996:29436,38997:31725,38998:32769,38999:32894,39e3:34635,39001:37070,39002:20845,39003:40595,39004:31108,39005:32907,39006:37682,39007:35542,39008:20525,39009:21644,39010:35441,39011:27498,39012:36036,39013:33031,39014:24785,39015:26528,39016:40434,39017:20121,39018:20120,39019:39952,39020:35435,39021:34241,39022:34152,39023:26880,39024:28286,39025:30871,39026:33109,39071:24332,39072:19984,39073:19989,39074:20010,39075:20017,39076:20022,39077:20028,39078:20031,39079:20034,39080:20054,39081:20056,39082:20098,39083:20101,39084:35947,39085:20106,39086:33298,39087:24333,39088:20110,39089:20126,39090:20127,39091:20128,39092:20130,39093:20144,39094:20147,39095:20150,39096:20174,39097:20173,39098:20164,39099:20166,39100:20162,39101:20183,39102:20190,39103:20205,39104:20191,39105:20215,39106:20233,39107:20314,39108:20272,39109:20315,39110:20317,39111:20311,39112:20295,39113:20342,39114:20360,39115:20367,39116:20376,39117:20347,39118:20329,39119:20336,39120:20369,39121:20335,39122:20358,39123:20374,39124:20760,39125:20436,39126:20447,39127:20430,39128:20440,39129:20443,39130:20433,39131:20442,39132:20432,39133:20452,39134:20453,39135:20506,39136:20520,39137:20500,39138:20522,39139:20517,39140:20485,39141:20252,39142:20470,39143:20513,39144:20521,39145:20524,39146:20478,39147:20463,39148:20497,39149:20486,39150:20547,39151:20551,39152:26371,39153:20565,39154:20560,39155:20552,39156:20570,39157:20566,39158:20588,39159:20600,39160:20608,39161:20634,39162:20613,39163:20660,39164:20658,39232:20681,39233:20682,39234:20659,39235:20674,39236:20694,39237:20702,39238:20709,39239:20717,39240:20707,39241:20718,39242:20729,39243:20725,39244:20745,39245:20737,39246:20738,39247:20758,39248:20757,39249:20756,39250:20762,39251:20769,39252:20794,39253:20791,39254:20796,39255:20795,39256:20799,39257:20800,39258:20818,39259:20812,39260:20820,39261:20834,39262:31480,39263:20841,39264:20842,39265:20846,39266:20864,39267:20866,39268:22232,39269:20876,39270:20873,39271:20879,39272:20881,39273:20883,39274:20885,39275:20886,39276:20900,39277:20902,39278:20898,39279:20905,39280:20906,39281:20907,39282:20915,39283:20913,39284:20914,39285:20912,39286:20917,39287:20925,39288:20933,39289:20937,39290:20955,39291:20960,39292:34389,39293:20969,39294:20973,39296:20976,39297:20981,39298:20990,39299:20996,39300:21003,39301:21012,39302:21006,39303:21031,39304:21034,39305:21038,39306:21043,39307:21049,39308:21071,39309:21060,39310:21067,39311:21068,39312:21086,39313:21076,39314:21098,39315:21108,39316:21097,39317:21107,39318:21119,39319:21117,39320:21133,39321:21140,39322:21138,39323:21105,39324:21128,39325:21137,39326:36776,39327:36775,39328:21164,39329:21165,39330:21180,39331:21173,39332:21185,39333:21197,39334:21207,39335:21214,39336:21219,39337:21222,39338:39149,39339:21216,39340:21235,39341:21237,39342:21240,39343:21241,39344:21254,39345:21256,39346:30008,39347:21261,39348:21264,39349:21263,39350:21269,39351:21274,39352:21283,39353:21295,39354:21297,39355:21299,39356:21304,39357:21312,39358:21318,39359:21317,39360:19991,39361:21321,39362:21325,39363:20950,39364:21342,39365:21353,39366:21358,39367:22808,39368:21371,39369:21367,39370:21378,39371:21398,39372:21408,39373:21414,39374:21413,39375:21422,39376:21424,39377:21430,39378:21443,39379:31762,39380:38617,39381:21471,39382:26364,39383:29166,39384:21486,39385:21480,39386:21485,39387:21498,39388:21505,39389:21565,39390:21568,39391:21548,39392:21549,39393:21564,39394:21550,39395:21558,39396:21545,39397:21533,39398:21582,39399:21647,39400:21621,39401:21646,39402:21599,39403:21617,39404:21623,39405:21616,39406:21650,39407:21627,39408:21632,39409:21622,39410:21636,39411:21648,39412:21638,39413:21703,39414:21666,39415:21688,39416:21669,39417:21676,39418:21700,39419:21704,39420:21672,39488:21675,39489:21698,39490:21668,39491:21694,39492:21692,39493:21720,39494:21733,39495:21734,39496:21775,39497:21780,39498:21757,39499:21742,39500:21741,39501:21754,39502:21730,39503:21817,39504:21824,39505:21859,39506:21836,39507:21806,39508:21852,39509:21829,39510:21846,39511:21847,39512:21816,39513:21811,39514:21853,39515:21913,39516:21888,39517:21679,39518:21898,39519:21919,39520:21883,39521:21886,39522:21912,39523:21918,39524:21934,39525:21884,39526:21891,39527:21929,39528:21895,39529:21928,39530:21978,39531:21957,39532:21983,39533:21956,39534:21980,39535:21988,39536:21972,39537:22036,39538:22007,39539:22038,39540:22014,39541:22013,39542:22043,39543:22009,39544:22094,39545:22096,39546:29151,39547:22068,39548:22070,39549:22066,39550:22072,39552:22123,39553:22116,39554:22063,39555:22124,39556:22122,39557:22150,39558:22144,39559:22154,39560:22176,39561:22164,39562:22159,39563:22181,39564:22190,39565:22198,39566:22196,39567:22210,39568:22204,39569:22209,39570:22211,39571:22208,39572:22216,39573:22222,39574:22225,39575:22227,39576:22231,39577:22254,39578:22265,39579:22272,39580:22271,39581:22276,39582:22281,39583:22280,39584:22283,39585:22285,39586:22291,39587:22296,39588:22294,39589:21959,39590:22300,39591:22310,39592:22327,39593:22328,39594:22350,39595:22331,39596:22336,39597:22351,39598:22377,39599:22464,39600:22408,39601:22369,39602:22399,39603:22409,39604:22419,39605:22432,39606:22451,39607:22436,39608:22442,39609:22448,39610:22467,39611:22470,39612:22484,39613:22482,39614:22483,39615:22538,39616:22486,39617:22499,39618:22539,39619:22553,39620:22557,39621:22642,39622:22561,39623:22626,39624:22603,39625:22640,39626:27584,39627:22610,39628:22589,39629:22649,39630:22661,39631:22713,39632:22687,39633:22699,39634:22714,39635:22750,39636:22715,39637:22712,39638:22702,39639:22725,39640:22739,39641:22737,39642:22743,39643:22745,39644:22744,39645:22757,39646:22748,39647:22756,39648:22751,39649:22767,39650:22778,39651:22777,39652:22779,39653:22780,39654:22781,39655:22786,39656:22794,39657:22800,39658:22811,39659:26790,39660:22821,39661:22828,39662:22829,39663:22834,39664:22840,39665:22846,39666:31442,39667:22869,39668:22864,39669:22862,39670:22874,39671:22872,39672:22882,39673:22880,39674:22887,39675:22892,39676:22889,39744:22904,39745:22913,39746:22941,39747:20318,39748:20395,39749:22947,39750:22962,39751:22982,39752:23016,39753:23004,39754:22925,39755:23001,39756:23002,39757:23077,39758:23071,39759:23057,39760:23068,39761:23049,39762:23066,39763:23104,39764:23148,39765:23113,39766:23093,39767:23094,39768:23138,39769:23146,39770:23194,39771:23228,39772:23230,39773:23243,39774:23234,39775:23229,39776:23267,39777:23255,39778:23270,39779:23273,39780:23254,39781:23290,39782:23291,39783:23308,39784:23307,39785:23318,39786:23346,39787:23248,39788:23338,39789:23350,39790:23358,39791:23363,39792:23365,39793:23360,39794:23377,39795:23381,39796:23386,39797:23387,39798:23397,39799:23401,39800:23408,39801:23411,39802:23413,39803:23416,39804:25992,39805:23418,39806:23424,39808:23427,39809:23462,39810:23480,39811:23491,39812:23495,39813:23497,39814:23508,39815:23504,39816:23524,39817:23526,39818:23522,39819:23518,39820:23525,39821:23531,39822:23536,39823:23542,39824:23539,39825:23557,39826:23559,39827:23560,39828:23565,39829:23571,39830:23584,39831:23586,39832:23592,39833:23608,39834:23609,39835:23617,39836:23622,39837:23630,39838:23635,39839:23632,39840:23631,39841:23409,39842:23660,39843:23662,39844:20066,39845:23670,39846:23673,39847:23692,39848:23697,39849:23700,39850:22939,39851:23723,39852:23739,39853:23734,39854:23740,39855:23735,39856:23749,39857:23742,39858:23751,39859:23769,39860:23785,39861:23805,39862:23802,39863:23789,39864:23948,39865:23786,39866:23819,39867:23829,39868:23831,39869:23900,39870:23839,39871:23835,39872:23825,39873:23828,39874:23842,39875:23834,39876:23833,39877:23832,39878:23884,39879:23890,39880:23886,39881:23883,39882:23916,39883:23923,39884:23926,39885:23943,39886:23940,39887:23938,39888:23970,39889:23965,39890:23980,39891:23982,39892:23997,39893:23952,39894:23991,39895:23996,39896:24009,39897:24013,39898:24019,39899:24018,39900:24022,39901:24027,39902:24043,39903:24050,39904:24053,39905:24075,39906:24090,39907:24089,39908:24081,39909:24091,39910:24118,39911:24119,39912:24132,39913:24131,39914:24128,39915:24142,39916:24151,39917:24148,39918:24159,39919:24162,39920:24164,39921:24135,39922:24181,39923:24182,39924:24186,39925:40636,39926:24191,39927:24224,39928:24257,39929:24258,39930:24264,39931:24272,39932:24271,4e4:24278,40001:24291,40002:24285,40003:24282,40004:24283,40005:24290,40006:24289,40007:24296,40008:24297,40009:24300,40010:24305,40011:24307,40012:24304,40013:24308,40014:24312,40015:24318,40016:24323,40017:24329,40018:24413,40019:24412,40020:24331,40021:24337,40022:24342,40023:24361,40024:24365,40025:24376,40026:24385,40027:24392,40028:24396,40029:24398,40030:24367,40031:24401,40032:24406,40033:24407,40034:24409,40035:24417,40036:24429,40037:24435,40038:24439,40039:24451,40040:24450,40041:24447,40042:24458,40043:24456,40044:24465,40045:24455,40046:24478,40047:24473,40048:24472,40049:24480,40050:24488,40051:24493,40052:24508,40053:24534,40054:24571,40055:24548,40056:24568,40057:24561,40058:24541,40059:24755,40060:24575,40061:24609,40062:24672,40064:24601,40065:24592,40066:24617,40067:24590,40068:24625,40069:24603,40070:24597,40071:24619,40072:24614,40073:24591,40074:24634,40075:24666,40076:24641,40077:24682,40078:24695,40079:24671,40080:24650,40081:24646,40082:24653,40083:24675,40084:24643,40085:24676,40086:24642,40087:24684,40088:24683,40089:24665,40090:24705,40091:24717,40092:24807,40093:24707,40094:24730,40095:24708,40096:24731,40097:24726,40098:24727,40099:24722,40100:24743,40101:24715,40102:24801,40103:24760,40104:24800,40105:24787,40106:24756,40107:24560,40108:24765,40109:24774,40110:24757,40111:24792,40112:24909,40113:24853,40114:24838,40115:24822,40116:24823,40117:24832,40118:24820,40119:24826,40120:24835,40121:24865,40122:24827,40123:24817,40124:24845,40125:24846,40126:24903,40127:24894,40128:24872,40129:24871,40130:24906,40131:24895,40132:24892,40133:24876,40134:24884,40135:24893,40136:24898,40137:24900,40138:24947,40139:24951,40140:24920,40141:24921,40142:24922,40143:24939,40144:24948,40145:24943,40146:24933,40147:24945,40148:24927,40149:24925,40150:24915,40151:24949,40152:24985,40153:24982,40154:24967,40155:25004,40156:24980,40157:24986,40158:24970,40159:24977,40160:25003,40161:25006,40162:25036,40163:25034,40164:25033,40165:25079,40166:25032,40167:25027,40168:25030,40169:25018,40170:25035,40171:32633,40172:25037,40173:25062,40174:25059,40175:25078,40176:25082,40177:25076,40178:25087,40179:25085,40180:25084,40181:25086,40182:25088,40183:25096,40184:25097,40185:25101,40186:25100,40187:25108,40188:25115,40256:25118,40257:25121,40258:25130,40259:25134,40260:25136,40261:25138,40262:25139,40263:25153,40264:25166,40265:25182,40266:25187,40267:25179,40268:25184,40269:25192,40270:25212,40271:25218,40272:25225,40273:25214,40274:25234,40275:25235,40276:25238,40277:25300,40278:25219,40279:25236,40280:25303,40281:25297,40282:25275,40283:25295,40284:25343,40285:25286,40286:25812,40287:25288,40288:25308,40289:25292,40290:25290,40291:25282,40292:25287,40293:25243,40294:25289,40295:25356,40296:25326,40297:25329,40298:25383,40299:25346,40300:25352,40301:25327,40302:25333,40303:25424,40304:25406,40305:25421,40306:25628,40307:25423,40308:25494,40309:25486,40310:25472,40311:25515,40312:25462,40313:25507,40314:25487,40315:25481,40316:25503,40317:25525,40318:25451,40320:25449,40321:25534,40322:25577,40323:25536,40324:25542,40325:25571,40326:25545,40327:25554,40328:25590,40329:25540,40330:25622,40331:25652,40332:25606,40333:25619,40334:25638,40335:25654,40336:25885,40337:25623,40338:25640,40339:25615,40340:25703,40341:25711,40342:25718,40343:25678,40344:25898,40345:25749,40346:25747,40347:25765,40348:25769,40349:25736,40350:25788,40351:25818,40352:25810,40353:25797,40354:25799,40355:25787,40356:25816,40357:25794,40358:25841,40359:25831,40360:33289,40361:25824,40362:25825,40363:25260,40364:25827,40365:25839,40366:25900,40367:25846,40368:25844,40369:25842,40370:25850,40371:25856,40372:25853,40373:25880,40374:25884,40375:25861,40376:25892,40377:25891,40378:25899,40379:25908,40380:25909,40381:25911,40382:25910,40383:25912,40384:30027,40385:25928,40386:25942,40387:25941,40388:25933,40389:25944,40390:25950,40391:25949,40392:25970,40393:25976,40394:25986,40395:25987,40396:35722,40397:26011,40398:26015,40399:26027,40400:26039,40401:26051,40402:26054,40403:26049,40404:26052,40405:26060,40406:26066,40407:26075,40408:26073,40409:26080,40410:26081,40411:26097,40412:26482,40413:26122,40414:26115,40415:26107,40416:26483,40417:26165,40418:26166,40419:26164,40420:26140,40421:26191,40422:26180,40423:26185,40424:26177,40425:26206,40426:26205,40427:26212,40428:26215,40429:26216,40430:26207,40431:26210,40432:26224,40433:26243,40434:26248,40435:26254,40436:26249,40437:26244,40438:26264,40439:26269,40440:26305,40441:26297,40442:26313,40443:26302,40444:26300,40512:26308,40513:26296,40514:26326,40515:26330,40516:26336,40517:26175,40518:26342,40519:26345,40520:26352,40521:26357,40522:26359,40523:26383,40524:26390,40525:26398,40526:26406,40527:26407,40528:38712,40529:26414,40530:26431,40531:26422,40532:26433,40533:26424,40534:26423,40535:26438,40536:26462,40537:26464,40538:26457,40539:26467,40540:26468,40541:26505,40542:26480,40543:26537,40544:26492,40545:26474,40546:26508,40547:26507,40548:26534,40549:26529,40550:26501,40551:26551,40552:26607,40553:26548,40554:26604,40555:26547,40556:26601,40557:26552,40558:26596,40559:26590,40560:26589,40561:26594,40562:26606,40563:26553,40564:26574,40565:26566,40566:26599,40567:27292,40568:26654,40569:26694,40570:26665,40571:26688,40572:26701,40573:26674,40574:26702,40576:26803,40577:26667,40578:26713,40579:26723,40580:26743,40581:26751,40582:26783,40583:26767,40584:26797,40585:26772,40586:26781,40587:26779,40588:26755,40589:27310,40590:26809,40591:26740,40592:26805,40593:26784,40594:26810,40595:26895,40596:26765,40597:26750,40598:26881,40599:26826,40600:26888,40601:26840,40602:26914,40603:26918,40604:26849,40605:26892,40606:26829,40607:26836,40608:26855,40609:26837,40610:26934,40611:26898,40612:26884,40613:26839,40614:26851,40615:26917,40616:26873,40617:26848,40618:26863,40619:26920,40620:26922,40621:26906,40622:26915,40623:26913,40624:26822,40625:27001,40626:26999,40627:26972,40628:27e3,40629:26987,40630:26964,40631:27006,40632:26990,40633:26937,40634:26996,40635:26941,40636:26969,40637:26928,40638:26977,40639:26974,40640:26973,40641:27009,40642:26986,40643:27058,40644:27054,40645:27088,40646:27071,40647:27073,40648:27091,40649:27070,40650:27086,40651:23528,40652:27082,40653:27101,40654:27067,40655:27075,40656:27047,40657:27182,40658:27025,40659:27040,40660:27036,40661:27029,40662:27060,40663:27102,40664:27112,40665:27138,40666:27163,40667:27135,40668:27402,40669:27129,40670:27122,40671:27111,40672:27141,40673:27057,40674:27166,40675:27117,40676:27156,40677:27115,40678:27146,40679:27154,40680:27329,40681:27171,40682:27155,40683:27204,40684:27148,40685:27250,40686:27190,40687:27256,40688:27207,40689:27234,40690:27225,40691:27238,40692:27208,40693:27192,40694:27170,40695:27280,40696:27277,40697:27296,40698:27268,40699:27298,40700:27299,40768:27287,40769:34327,40770:27323,40771:27331,40772:27330,40773:27320,40774:27315,40775:27308,40776:27358,40777:27345,40778:27359,40779:27306,40780:27354,40781:27370,40782:27387,40783:27397,40784:34326,40785:27386,40786:27410,40787:27414,40788:39729,40789:27423,40790:27448,40791:27447,40792:30428,40793:27449,40794:39150,40795:27463,40796:27459,40797:27465,40798:27472,40799:27481,40800:27476,40801:27483,40802:27487,40803:27489,40804:27512,40805:27513,40806:27519,40807:27520,40808:27524,40809:27523,40810:27533,40811:27544,40812:27541,40813:27550,40814:27556,40815:27562,40816:27563,40817:27567,40818:27570,40819:27569,40820:27571,40821:27575,40822:27580,40823:27590,40824:27595,40825:27603,40826:27615,40827:27628,40828:27627,40829:27635,40830:27631,40832:40638,40833:27656,40834:27667,40835:27668,40836:27675,40837:27684,40838:27683,40839:27742,40840:27733,40841:27746,40842:27754,40843:27778,40844:27789,40845:27802,40846:27777,40847:27803,40848:27774,40849:27752,40850:27763,40851:27794,40852:27792,40853:27844,40854:27889,40855:27859,40856:27837,40857:27863,40858:27845,40859:27869,40860:27822,40861:27825,40862:27838,40863:27834,40864:27867,40865:27887,40866:27865,40867:27882,40868:27935,40869:34893,40870:27958,40871:27947,40872:27965,40873:27960,40874:27929,40875:27957,40876:27955,40877:27922,40878:27916,40879:28003,40880:28051,40881:28004,40882:27994,40883:28025,40884:27993,40885:28046,40886:28053,40887:28644,40888:28037,40889:28153,40890:28181,40891:28170,40892:28085,40893:28103,40894:28134,40895:28088,40896:28102,40897:28140,40898:28126,40899:28108,40900:28136,40901:28114,40902:28101,40903:28154,40904:28121,40905:28132,40906:28117,40907:28138,40908:28142,40909:28205,40910:28270,40911:28206,40912:28185,40913:28274,40914:28255,40915:28222,40916:28195,40917:28267,40918:28203,40919:28278,40920:28237,40921:28191,40922:28227,40923:28218,40924:28238,40925:28196,40926:28415,40927:28189,40928:28216,40929:28290,40930:28330,40931:28312,40932:28361,40933:28343,40934:28371,40935:28349,40936:28335,40937:28356,40938:28338,40939:28372,40940:28373,40941:28303,40942:28325,40943:28354,40944:28319,40945:28481,40946:28433,40947:28748,40948:28396,40949:28408,40950:28414,40951:28479,40952:28402,40953:28465,40954:28399,40955:28466,40956:28364,161:65377,162:65378,163:65379,164:65380,165:65381,166:65382,167:65383,168:65384,169:65385,170:65386,171:65387,172:65388,173:65389,174:65390,175:65391,176:65392,177:65393,178:65394,179:65395,180:65396,181:65397,182:65398,183:65399,184:65400,185:65401,186:65402,187:65403,188:65404,189:65405,190:65406,191:65407,192:65408,193:65409,194:65410,195:65411,196:65412,197:65413,198:65414,199:65415,200:65416,201:65417,202:65418,203:65419,204:65420,205:65421,206:65422,207:65423,208:65424,209:65425,210:65426,211:65427,212:65428,213:65429,214:65430,215:65431,216:65432,217:65433,218:65434,219:65435,220:65436,221:65437,222:65438,223:65439,57408:28478,57409:28435,57410:28407,57411:28550,57412:28538,57413:28536,57414:28545,57415:28544,57416:28527,57417:28507,57418:28659,57419:28525,57420:28546,57421:28540,57422:28504,57423:28558,57424:28561,57425:28610,57426:28518,57427:28595,57428:28579,57429:28577,57430:28580,57431:28601,57432:28614,57433:28586,57434:28639,57435:28629,57436:28652,57437:28628,57438:28632,57439:28657,57440:28654,57441:28635,57442:28681,57443:28683,57444:28666,57445:28689,57446:28673,57447:28687,57448:28670,57449:28699,57450:28698,57451:28532,57452:28701,57453:28696,57454:28703,57455:28720,57456:28734,57457:28722,57458:28753,57459:28771,57460:28825,57461:28818,57462:28847,57463:28913,57464:28844,57465:28856,57466:28851,57467:28846,57468:28895,57469:28875,57470:28893,57472:28889,57473:28937,57474:28925,57475:28956,57476:28953,57477:29029,57478:29013,57479:29064,57480:29030,57481:29026,57482:29004,57483:29014,57484:29036,57485:29071,57486:29179,57487:29060,57488:29077,57489:29096,57490:29100,57491:29143,57492:29113,57493:29118,57494:29138,57495:29129,57496:29140,57497:29134,57498:29152,57499:29164,57500:29159,57501:29173,57502:29180,57503:29177,57504:29183,57505:29197,57506:29200,57507:29211,57508:29224,57509:29229,57510:29228,57511:29232,57512:29234,57513:29243,57514:29244,57515:29247,57516:29248,57517:29254,57518:29259,57519:29272,57520:29300,57521:29310,57522:29314,57523:29313,57524:29319,57525:29330,57526:29334,57527:29346,57528:29351,57529:29369,57530:29362,57531:29379,57532:29382,57533:29380,57534:29390,57535:29394,57536:29410,57537:29408,57538:29409,57539:29433,57540:29431,57541:20495,57542:29463,57543:29450,57544:29468,57545:29462,57546:29469,57547:29492,57548:29487,57549:29481,57550:29477,57551:29502,57552:29518,57553:29519,57554:40664,57555:29527,57556:29546,57557:29544,57558:29552,57559:29560,57560:29557,57561:29563,57562:29562,57563:29640,57564:29619,57565:29646,57566:29627,57567:29632,57568:29669,57569:29678,57570:29662,57571:29858,57572:29701,57573:29807,57574:29733,57575:29688,57576:29746,57577:29754,57578:29781,57579:29759,57580:29791,57581:29785,57582:29761,57583:29788,57584:29801,57585:29808,57586:29795,57587:29802,57588:29814,57589:29822,57590:29835,57591:29854,57592:29863,57593:29898,57594:29903,57595:29908,57596:29681,57664:29920,57665:29923,57666:29927,57667:29929,57668:29934,57669:29938,57670:29936,57671:29937,57672:29944,57673:29943,57674:29956,57675:29955,57676:29957,57677:29964,57678:29966,57679:29965,57680:29973,57681:29971,57682:29982,57683:29990,57684:29996,57685:30012,57686:30020,57687:30029,57688:30026,57689:30025,57690:30043,57691:30022,57692:30042,57693:30057,57694:30052,57695:30055,57696:30059,57697:30061,57698:30072,57699:30070,57700:30086,57701:30087,57702:30068,57703:30090,57704:30089,57705:30082,57706:30100,57707:30106,57708:30109,57709:30117,57710:30115,57711:30146,57712:30131,57713:30147,57714:30133,57715:30141,57716:30136,57717:30140,57718:30129,57719:30157,57720:30154,57721:30162,57722:30169,57723:30179,57724:30174,57725:30206,57726:30207,57728:30204,57729:30209,57730:30192,57731:30202,57732:30194,57733:30195,57734:30219,57735:30221,57736:30217,57737:30239,57738:30247,57739:30240,57740:30241,57741:30242,57742:30244,57743:30260,57744:30256,57745:30267,57746:30279,57747:30280,57748:30278,57749:30300,57750:30296,57751:30305,57752:30306,57753:30312,57754:30313,57755:30314,57756:30311,57757:30316,57758:30320,57759:30322,57760:30326,57761:30328,57762:30332,57763:30336,57764:30339,57765:30344,57766:30347,57767:30350,57768:30358,57769:30355,57770:30361,57771:30362,57772:30384,57773:30388,57774:30392,57775:30393,57776:30394,57777:30402,57778:30413,57779:30422,57780:30418,57781:30430,57782:30433,57783:30437,57784:30439,57785:30442,57786:34351,57787:30459,57788:30472,57789:30471,57790:30468,57791:30505,57792:30500,57793:30494,57794:30501,57795:30502,57796:30491,57797:30519,57798:30520,57799:30535,57800:30554,57801:30568,57802:30571,57803:30555,57804:30565,57805:30591,57806:30590,57807:30585,57808:30606,57809:30603,57810:30609,57811:30624,57812:30622,57813:30640,57814:30646,57815:30649,57816:30655,57817:30652,57818:30653,57819:30651,57820:30663,57821:30669,57822:30679,57823:30682,57824:30684,57825:30691,57826:30702,57827:30716,57828:30732,57829:30738,57830:31014,57831:30752,57832:31018,57833:30789,57834:30862,57835:30836,57836:30854,57837:30844,57838:30874,57839:30860,57840:30883,57841:30901,57842:30890,57843:30895,57844:30929,57845:30918,57846:30923,57847:30932,57848:30910,57849:30908,57850:30917,57851:30922,57852:30956,57920:30951,57921:30938,57922:30973,57923:30964,57924:30983,57925:30994,57926:30993,57927:31001,57928:31020,57929:31019,57930:31040,57931:31072,57932:31063,57933:31071,57934:31066,57935:31061,57936:31059,57937:31098,57938:31103,57939:31114,57940:31133,57941:31143,57942:40779,57943:31146,57944:31150,57945:31155,57946:31161,57947:31162,57948:31177,57949:31189,57950:31207,57951:31212,57952:31201,57953:31203,57954:31240,57955:31245,57956:31256,57957:31257,57958:31264,57959:31263,57960:31104,57961:31281,57962:31291,57963:31294,57964:31287,57965:31299,57966:31319,57967:31305,57968:31329,57969:31330,57970:31337,57971:40861,57972:31344,57973:31353,57974:31357,57975:31368,57976:31383,57977:31381,57978:31384,57979:31382,57980:31401,57981:31432,57982:31408,57984:31414,57985:31429,57986:31428,57987:31423,57988:36995,57989:31431,57990:31434,57991:31437,57992:31439,57993:31445,57994:31443,57995:31449,57996:31450,57997:31453,57998:31457,57999:31458,58e3:31462,58001:31469,58002:31472,58003:31490,58004:31503,58005:31498,58006:31494,58007:31539,58008:31512,58009:31513,58010:31518,58011:31541,58012:31528,58013:31542,58014:31568,58015:31610,58016:31492,58017:31565,58018:31499,58019:31564,58020:31557,58021:31605,58022:31589,58023:31604,58024:31591,58025:31600,58026:31601,58027:31596,58028:31598,58029:31645,58030:31640,58031:31647,58032:31629,58033:31644,58034:31642,58035:31627,58036:31634,58037:31631,58038:31581,58039:31641,58040:31691,58041:31681,58042:31692,58043:31695,58044:31668,58045:31686,58046:31709,58047:31721,58048:31761,58049:31764,58050:31718,58051:31717,58052:31840,58053:31744,58054:31751,58055:31763,58056:31731,58057:31735,58058:31767,58059:31757,58060:31734,58061:31779,58062:31783,58063:31786,58064:31775,58065:31799,58066:31787,58067:31805,58068:31820,58069:31811,58070:31828,58071:31823,58072:31808,58073:31824,58074:31832,58075:31839,58076:31844,58077:31830,58078:31845,58079:31852,58080:31861,58081:31875,58082:31888,58083:31908,58084:31917,58085:31906,58086:31915,58087:31905,58088:31912,58089:31923,58090:31922,58091:31921,58092:31918,58093:31929,58094:31933,58095:31936,58096:31941,58097:31938,58098:31960,58099:31954,58100:31964,58101:31970,58102:39739,58103:31983,58104:31986,58105:31988,58106:31990,58107:31994,58108:32006,58176:32002,58177:32028,58178:32021,58179:32010,58180:32069,58181:32075,58182:32046,58183:32050,58184:32063,58185:32053,58186:32070,58187:32115,58188:32086,58189:32078,58190:32114,58191:32104,58192:32110,58193:32079,58194:32099,58195:32147,58196:32137,58197:32091,58198:32143,58199:32125,58200:32155,58201:32186,58202:32174,58203:32163,58204:32181,58205:32199,58206:32189,58207:32171,58208:32317,58209:32162,58210:32175,58211:32220,58212:32184,58213:32159,58214:32176,58215:32216,58216:32221,58217:32228,58218:32222,58219:32251,58220:32242,58221:32225,58222:32261,58223:32266,58224:32291,58225:32289,58226:32274,58227:32305,58228:32287,58229:32265,58230:32267,58231:32290,58232:32326,58233:32358,58234:32315,58235:32309,58236:32313,58237:32323,58238:32311,58240:32306,58241:32314,58242:32359,58243:32349,58244:32342,58245:32350,58246:32345,58247:32346,58248:32377,58249:32362,58250:32361,58251:32380,58252:32379,58253:32387,58254:32213,58255:32381,58256:36782,58257:32383,58258:32392,58259:32393,58260:32396,58261:32402,58262:32400,58263:32403,58264:32404,58265:32406,58266:32398,58267:32411,58268:32412,58269:32568,58270:32570,58271:32581,58272:32588,58273:32589,58274:32590,58275:32592,58276:32593,58277:32597,58278:32596,58279:32600,58280:32607,58281:32608,58282:32616,58283:32617,58284:32615,58285:32632,58286:32642,58287:32646,58288:32643,58289:32648,58290:32647,58291:32652,58292:32660,58293:32670,58294:32669,58295:32666,58296:32675,58297:32687,58298:32690,58299:32697,58300:32686,58301:32694,58302:32696,58303:35697,58304:32709,58305:32710,58306:32714,58307:32725,58308:32724,58309:32737,58310:32742,58311:32745,58312:32755,58313:32761,58314:39132,58315:32774,58316:32772,58317:32779,58318:32786,58319:32792,58320:32793,58321:32796,58322:32801,58323:32808,58324:32831,58325:32827,58326:32842,58327:32838,58328:32850,58329:32856,58330:32858,58331:32863,58332:32866,58333:32872,58334:32883,58335:32882,58336:32880,58337:32886,58338:32889,58339:32893,58340:32895,58341:32900,58342:32902,58343:32901,58344:32923,58345:32915,58346:32922,58347:32941,58348:20880,58349:32940,58350:32987,58351:32997,58352:32985,58353:32989,58354:32964,58355:32986,58356:32982,58357:33033,58358:33007,58359:33009,58360:33051,58361:33065,58362:33059,58363:33071,58364:33099,58432:38539,58433:33094,58434:33086,58435:33107,58436:33105,58437:33020,58438:33137,58439:33134,58440:33125,58441:33126,58442:33140,58443:33155,58444:33160,58445:33162,58446:33152,58447:33154,58448:33184,58449:33173,58450:33188,58451:33187,58452:33119,58453:33171,58454:33193,58455:33200,58456:33205,58457:33214,58458:33208,58459:33213,58460:33216,58461:33218,58462:33210,58463:33225,58464:33229,58465:33233,58466:33241,58467:33240,58468:33224,58469:33242,58470:33247,58471:33248,58472:33255,58473:33274,58474:33275,58475:33278,58476:33281,58477:33282,58478:33285,58479:33287,58480:33290,58481:33293,58482:33296,58483:33302,58484:33321,58485:33323,58486:33336,58487:33331,58488:33344,58489:33369,58490:33368,58491:33373,58492:33370,58493:33375,58494:33380,58496:33378,58497:33384,58498:33386,58499:33387,58500:33326,58501:33393,58502:33399,58503:33400,58504:33406,58505:33421,58506:33426,58507:33451,58508:33439,58509:33467,58510:33452,58511:33505,58512:33507,58513:33503,58514:33490,58515:33524,58516:33523,58517:33530,58518:33683,58519:33539,58520:33531,58521:33529,58522:33502,58523:33542,58524:33500,58525:33545,58526:33497,58527:33589,58528:33588,58529:33558,58530:33586,58531:33585,58532:33600,58533:33593,58534:33616,58535:33605,58536:33583,58537:33579,58538:33559,58539:33560,58540:33669,58541:33690,58542:33706,58543:33695,58544:33698,58545:33686,58546:33571,58547:33678,58548:33671,58549:33674,58550:33660,58551:33717,58552:33651,58553:33653,58554:33696,58555:33673,58556:33704,58557:33780,58558:33811,58559:33771,58560:33742,58561:33789,58562:33795,58563:33752,58564:33803,58565:33729,58566:33783,58567:33799,58568:33760,58569:33778,58570:33805,58571:33826,58572:33824,58573:33725,58574:33848,58575:34054,58576:33787,58577:33901,58578:33834,58579:33852,58580:34138,58581:33924,58582:33911,58583:33899,58584:33965,58585:33902,58586:33922,58587:33897,58588:33862,58589:33836,58590:33903,58591:33913,58592:33845,58593:33994,58594:33890,58595:33977,58596:33983,58597:33951,58598:34009,58599:33997,58600:33979,58601:34010,58602:34e3,58603:33985,58604:33990,58605:34006,58606:33953,58607:34081,58608:34047,58609:34036,58610:34071,58611:34072,58612:34092,58613:34079,58614:34069,58615:34068,58616:34044,58617:34112,58618:34147,58619:34136,58620:34120,58688:34113,58689:34306,58690:34123,58691:34133,58692:34176,58693:34212,58694:34184,58695:34193,58696:34186,58697:34216,58698:34157,58699:34196,58700:34203,58701:34282,58702:34183,58703:34204,58704:34167,58705:34174,58706:34192,58707:34249,58708:34234,58709:34255,58710:34233,58711:34256,58712:34261,58713:34269,58714:34277,58715:34268,58716:34297,58717:34314,58718:34323,58719:34315,58720:34302,58721:34298,58722:34310,58723:34338,58724:34330,58725:34352,58726:34367,58727:34381,58728:20053,58729:34388,58730:34399,58731:34407,58732:34417,58733:34451,58734:34467,58735:34473,58736:34474,58737:34443,58738:34444,58739:34486,58740:34479,58741:34500,58742:34502,58743:34480,58744:34505,58745:34851,58746:34475,58747:34516,58748:34526,58749:34537,58750:34540,58752:34527,58753:34523,58754:34543,58755:34578,58756:34566,58757:34568,58758:34560,58759:34563,58760:34555,58761:34577,58762:34569,58763:34573,58764:34553,58765:34570,58766:34612,58767:34623,58768:34615,58769:34619,58770:34597,58771:34601,58772:34586,58773:34656,58774:34655,58775:34680,58776:34636,58777:34638,58778:34676,58779:34647,58780:34664,58781:34670,58782:34649,58783:34643,58784:34659,58785:34666,58786:34821,58787:34722,58788:34719,58789:34690,58790:34735,58791:34763,58792:34749,58793:34752,58794:34768,58795:38614,58796:34731,58797:34756,58798:34739,58799:34759,58800:34758,58801:34747,58802:34799,58803:34802,58804:34784,58805:34831,58806:34829,58807:34814,58808:34806,58809:34807,58810:34830,58811:34770,58812:34833,58813:34838,58814:34837,58815:34850,58816:34849,58817:34865,58818:34870,58819:34873,58820:34855,58821:34875,58822:34884,58823:34882,58824:34898,58825:34905,58826:34910,58827:34914,58828:34923,58829:34945,58830:34942,58831:34974,58832:34933,58833:34941,58834:34997,58835:34930,58836:34946,58837:34967,58838:34962,58839:34990,58840:34969,58841:34978,58842:34957,58843:34980,58844:34992,58845:35007,58846:34993,58847:35011,58848:35012,58849:35028,58850:35032,58851:35033,58852:35037,58853:35065,58854:35074,58855:35068,58856:35060,58857:35048,58858:35058,58859:35076,58860:35084,58861:35082,58862:35091,58863:35139,58864:35102,58865:35109,58866:35114,58867:35115,58868:35137,58869:35140,58870:35131,58871:35126,58872:35128,58873:35148,58874:35101,58875:35168,58876:35166,58944:35174,58945:35172,58946:35181,58947:35178,58948:35183,58949:35188,58950:35191,58951:35198,58952:35203,58953:35208,58954:35210,58955:35219,58956:35224,58957:35233,58958:35241,58959:35238,58960:35244,58961:35247,58962:35250,58963:35258,58964:35261,58965:35263,58966:35264,58967:35290,58968:35292,58969:35293,58970:35303,58971:35316,58972:35320,58973:35331,58974:35350,58975:35344,58976:35340,58977:35355,58978:35357,58979:35365,58980:35382,58981:35393,58982:35419,58983:35410,58984:35398,58985:35400,58986:35452,58987:35437,58988:35436,58989:35426,58990:35461,58991:35458,58992:35460,58993:35496,58994:35489,58995:35473,58996:35493,58997:35494,58998:35482,58999:35491,59e3:35524,59001:35533,59002:35522,59003:35546,59004:35563,59005:35571,59006:35559,59008:35556,59009:35569,59010:35604,59011:35552,59012:35554,59013:35575,59014:35550,59015:35547,59016:35596,59017:35591,59018:35610,59019:35553,59020:35606,59021:35600,59022:35607,59023:35616,59024:35635,59025:38827,59026:35622,59027:35627,59028:35646,59029:35624,59030:35649,59031:35660,59032:35663,59033:35662,59034:35657,59035:35670,59036:35675,59037:35674,59038:35691,59039:35679,59040:35692,59041:35695,59042:35700,59043:35709,59044:35712,59045:35724,59046:35726,59047:35730,59048:35731,59049:35734,59050:35737,59051:35738,59052:35898,59053:35905,59054:35903,59055:35912,59056:35916,59057:35918,59058:35920,59059:35925,59060:35938,59061:35948,59062:35960,59063:35962,59064:35970,59065:35977,59066:35973,59067:35978,59068:35981,59069:35982,59070:35988,59071:35964,59072:35992,59073:25117,59074:36013,59075:36010,59076:36029,59077:36018,59078:36019,59079:36014,59080:36022,59081:36040,59082:36033,59083:36068,59084:36067,59085:36058,59086:36093,59087:36090,59088:36091,59089:36100,59090:36101,59091:36106,59092:36103,59093:36111,59094:36109,59095:36112,59096:40782,59097:36115,59098:36045,59099:36116,59100:36118,59101:36199,59102:36205,59103:36209,59104:36211,59105:36225,59106:36249,59107:36290,59108:36286,59109:36282,59110:36303,59111:36314,59112:36310,59113:36300,59114:36315,59115:36299,59116:36330,59117:36331,59118:36319,59119:36323,59120:36348,59121:36360,59122:36361,59123:36351,59124:36381,59125:36382,59126:36368,59127:36383,59128:36418,59129:36405,59130:36400,59131:36404,59132:36426,59200:36423,59201:36425,59202:36428,59203:36432,59204:36424,59205:36441,59206:36452,59207:36448,59208:36394,59209:36451,59210:36437,59211:36470,59212:36466,59213:36476,59214:36481,59215:36487,59216:36485,59217:36484,59218:36491,59219:36490,59220:36499,59221:36497,59222:36500,59223:36505,59224:36522,59225:36513,59226:36524,59227:36528,59228:36550,59229:36529,59230:36542,59231:36549,59232:36552,59233:36555,59234:36571,59235:36579,59236:36604,59237:36603,59238:36587,59239:36606,59240:36618,59241:36613,59242:36629,59243:36626,59244:36633,59245:36627,59246:36636,59247:36639,59248:36635,59249:36620,59250:36646,59251:36659,59252:36667,59253:36665,59254:36677,59255:36674,59256:36670,59257:36684,59258:36681,59259:36678,59260:36686,59261:36695,59262:36700,59264:36706,59265:36707,59266:36708,59267:36764,59268:36767,59269:36771,59270:36781,59271:36783,59272:36791,59273:36826,59274:36837,59275:36834,59276:36842,59277:36847,59278:36999,59279:36852,59280:36869,59281:36857,59282:36858,59283:36881,59284:36885,59285:36897,59286:36877,59287:36894,59288:36886,59289:36875,59290:36903,59291:36918,59292:36917,59293:36921,59294:36856,59295:36943,59296:36944,59297:36945,59298:36946,59299:36878,59300:36937,59301:36926,59302:36950,59303:36952,59304:36958,59305:36968,59306:36975,59307:36982,59308:38568,59309:36978,59310:36994,59311:36989,59312:36993,59313:36992,59314:37002,59315:37001,59316:37007,59317:37032,59318:37039,59319:37041,59320:37045,59321:37090,59322:37092,59323:25160,59324:37083,59325:37122,59326:37138,59327:37145,59328:37170,59329:37168,59330:37194,59331:37206,59332:37208,59333:37219,59334:37221,59335:37225,59336:37235,59337:37234,59338:37259,59339:37257,59340:37250,59341:37282,59342:37291,59343:37295,59344:37290,59345:37301,59346:37300,59347:37306,59348:37312,59349:37313,59350:37321,59351:37323,59352:37328,59353:37334,59354:37343,59355:37345,59356:37339,59357:37372,59358:37365,59359:37366,59360:37406,59361:37375,59362:37396,59363:37420,59364:37397,59365:37393,59366:37470,59367:37463,59368:37445,59369:37449,59370:37476,59371:37448,59372:37525,59373:37439,59374:37451,59375:37456,59376:37532,59377:37526,59378:37523,59379:37531,59380:37466,59381:37583,59382:37561,59383:37559,59384:37609,59385:37647,59386:37626,59387:37700,59388:37678,59456:37657,59457:37666,59458:37658,59459:37667,59460:37690,59461:37685,59462:37691,59463:37724,59464:37728,59465:37756,59466:37742,59467:37718,59468:37808,59469:37804,59470:37805,59471:37780,59472:37817,59473:37846,59474:37847,59475:37864,59476:37861,59477:37848,59478:37827,59479:37853,59480:37840,59481:37832,59482:37860,59483:37914,59484:37908,59485:37907,59486:37891,59487:37895,59488:37904,59489:37942,59490:37931,59491:37941,59492:37921,59493:37946,59494:37953,59495:37970,59496:37956,59497:37979,59498:37984,59499:37986,59500:37982,59501:37994,59502:37417,59503:38e3,59504:38005,59505:38007,59506:38013,59507:37978,59508:38012,59509:38014,59510:38017,59511:38015,59512:38274,59513:38279,59514:38282,59515:38292,59516:38294,59517:38296,59518:38297,59520:38304,59521:38312,59522:38311,59523:38317,59524:38332,59525:38331,59526:38329,59527:38334,59528:38346,59529:28662,59530:38339,59531:38349,59532:38348,59533:38357,59534:38356,59535:38358,59536:38364,59537:38369,59538:38373,59539:38370,59540:38433,59541:38440,59542:38446,59543:38447,59544:38466,59545:38476,59546:38479,59547:38475,59548:38519,59549:38492,59550:38494,59551:38493,59552:38495,59553:38502,59554:38514,59555:38508,59556:38541,59557:38552,59558:38549,59559:38551,59560:38570,59561:38567,59562:38577,59563:38578,59564:38576,59565:38580,59566:38582,59567:38584,59568:38585,59569:38606,59570:38603,59571:38601,59572:38605,59573:35149,59574:38620,59575:38669,59576:38613,59577:38649,59578:38660,59579:38662,59580:38664,59581:38675,59582:38670,59583:38673,59584:38671,59585:38678,59586:38681,59587:38692,59588:38698,59589:38704,59590:38713,59591:38717,59592:38718,59593:38724,59594:38726,59595:38728,59596:38722,59597:38729,59598:38748,59599:38752,59600:38756,59601:38758,59602:38760,59603:21202,59604:38763,59605:38769,59606:38777,59607:38789,59608:38780,59609:38785,59610:38778,59611:38790,59612:38795,59613:38799,59614:38800,59615:38812,59616:38824,59617:38822,59618:38819,59619:38835,59620:38836,59621:38851,59622:38854,59623:38856,59624:38859,59625:38876,59626:38893,59627:40783,59628:38898,59629:31455,59630:38902,59631:38901,59632:38927,59633:38924,59634:38968,59635:38948,59636:38945,59637:38967,59638:38973,59639:38982,59640:38991,59641:38987,59642:39019,59643:39023,59644:39024,59712:39025,59713:39028,59714:39027,59715:39082,59716:39087,59717:39089,59718:39094,59719:39108,59720:39107,59721:39110,59722:39145,59723:39147,59724:39171,59725:39177,59726:39186,59727:39188,59728:39192,59729:39201,59730:39197,59731:39198,59732:39204,59733:39200,59734:39212,59735:39214,59736:39229,59737:39230,59738:39234,59739:39241,59740:39237,59741:39248,59742:39243,59743:39249,59744:39250,59745:39244,59746:39253,59747:39319,59748:39320,59749:39333,59750:39341,59751:39342,59752:39356,59753:39391,59754:39387,59755:39389,59756:39384,59757:39377,59758:39405,59759:39406,59760:39409,59761:39410,59762:39419,59763:39416,59764:39425,59765:39439,59766:39429,59767:39394,59768:39449,59769:39467,59770:39479,59771:39493,59772:39490,59773:39488,59774:39491,59776:39486,59777:39509,59778:39501,59779:39515,59780:39511,59781:39519,59782:39522,59783:39525,59784:39524,59785:39529,59786:39531,59787:39530,59788:39597,59789:39600,59790:39612,59791:39616,59792:39631,59793:39633,59794:39635,59795:39636,59796:39646,59797:39647,59798:39650,59799:39651,59800:39654,59801:39663,59802:39659,59803:39662,59804:39668,59805:39665,59806:39671,59807:39675,59808:39686,59809:39704,59810:39706,59811:39711,59812:39714,59813:39715,59814:39717,59815:39719,59816:39720,59817:39721,59818:39722,59819:39726,59820:39727,59821:39730,59822:39748,59823:39747,59824:39759,59825:39757,59826:39758,59827:39761,59828:39768,59829:39796,59830:39827,59831:39811,59832:39825,59833:39830,59834:39831,59835:39839,59836:39840,59837:39848,59838:39860,59839:39872,59840:39882,59841:39865,59842:39878,59843:39887,59844:39889,59845:39890,59846:39907,59847:39906,59848:39908,59849:39892,59850:39905,59851:39994,59852:39922,59853:39921,59854:39920,59855:39957,59856:39956,59857:39945,59858:39955,59859:39948,59860:39942,59861:39944,59862:39954,59863:39946,59864:39940,59865:39982,59866:39963,59867:39973,59868:39972,59869:39969,59870:39984,59871:40007,59872:39986,59873:40006,59874:39998,59875:40026,59876:40032,59877:40039,59878:40054,59879:40056,59880:40167,59881:40172,59882:40176,59883:40201,59884:40200,59885:40171,59886:40195,59887:40198,59888:40234,59889:40230,59890:40367,59891:40227,59892:40223,59893:40260,59894:40213,59895:40210,59896:40257,59897:40255,59898:40254,59899:40262,59900:40264,59968:40285,59969:40286,59970:40292,59971:40273,59972:40272,59973:40281,59974:40306,59975:40329,59976:40327,59977:40363,59978:40303,59979:40314,59980:40346,59981:40356,59982:40361,59983:40370,59984:40388,59985:40385,59986:40379,59987:40376,59988:40378,59989:40390,59990:40399,59991:40386,59992:40409,59993:40403,59994:40440,59995:40422,59996:40429,59997:40431,59998:40445,59999:40474,6e4:40475,60001:40478,60002:40565,60003:40569,60004:40573,60005:40577,60006:40584,60007:40587,60008:40588,60009:40594,60010:40597,60011:40593,60012:40605,60013:40613,60014:40617,60015:40632,60016:40618,60017:40621,60018:38753,60019:40652,60020:40654,60021:40655,60022:40656,60023:40660,60024:40668,60025:40670,60026:40669,60027:40672,60028:40677,60029:40680,60030:40687,60032:40692,60033:40694,60034:40695,60035:40697,60036:40699,60037:40700,60038:40701,60039:40711,60040:40712,60041:30391,60042:40725,60043:40737,60044:40748,60045:40766,60046:40778,60047:40786,60048:40788,60049:40803,60050:40799,60051:40800,60052:40801,60053:40806,60054:40807,60055:40812,60056:40810,60057:40823,60058:40818,60059:40822,60060:40853,60061:40860,60062:40864,60063:22575,60064:27079,60065:36953,60066:29796,60067:20956,60068:29081}},function(n,e,t){"use strict";Object.defineProperty(e,"__esModule",{value:!0});var i=t(1),r=t(2);function s(l,x,h,u){var f;x.degree()<h.degree()&&(f=[h,x],x=f[0],h=f[1]);for(var d=x,_=h,m=l.zero,p=l.one;_.degree()>=u/2;){var C=d,E=m;if(d=_,m=p,d.isZero())return null;_=C;for(var A=l.zero,y=d.getCoefficient(d.degree()),B=l.inverse(y);_.degree()>=d.degree()&&!_.isZero();){var M=_.degree()-d.degree(),w=l.multiply(_.getCoefficient(_.degree()),B);A=A.addOrSubtract(l.buildMonomial(M,w)),_=_.addOrSubtract(d.multiplyByMonomial(M,w))}if(p=A.multiplyPoly(m).addOrSubtract(E),_.degree()>=d.degree())return null}var k=p.getCoefficient(0);if(k===0)return null;var g=l.inverse(k);return[p.multiply(g),_.multiply(g)]}function o(l,x){var h=x.degree();if(h===1)return[x.getCoefficient(1)];for(var u=new Array(h),f=0,d=1;d<l.size&&f<h;d++)x.evaluateAt(d)===0&&(u[f]=l.inverse(d),f++);return f!==h?null:u}function a(l,x,h){for(var u=h.length,f=new Array(u),d=0;d<u;d++){for(var _=l.inverse(h[d]),m=1,p=0;p<u;p++)d!==p&&(m=l.multiply(m,i.addOrSubtractGF(1,l.multiply(h[p],_))));f[d]=l.multiply(x.evaluateAt(_),l.inverse(m)),l.generatorBase!==0&&(f[d]=l.multiply(f[d],_))}return f}function c(l,x){var h=new Uint8ClampedArray(l.length);h.set(l);for(var u=new i.default(285,256,0),f=new r.default(u,h),d=new Uint8ClampedArray(x),_=!1,m=0;m<x;m++){var p=f.evaluateAt(u.exp(m+u.generatorBase));d[d.length-1-m]=p,p!==0&&(_=!0)}if(!_)return h;var C=new r.default(u,d),E=s(u,u.buildMonomial(x,1),C,x);if(E===null)return null;var A=o(u,E[0]);if(A==null)return null;for(var y=a(u,E[1],A),B=0;B<A.length;B++){var M=h.length-1-u.log(A[B]);if(M<0)return null;h[M]=i.addOrSubtractGF(h[M],y[B])}return h}e.decode=c},function(n,e,t){"use strict";Object.defineProperty(e,"__esModule",{value:!0}),e.VERSIONS=[{infoBits:null,versionNumber:1,alignmentPatternCenters:[],errorCorrectionLevels:[{ecCodewordsPerBlock:7,ecBlocks:[{numBlocks:1,dataCodewordsPerBlock:19}]},{ecCodewordsPerBlock:10,ecBlocks:[{numBlocks:1,dataCodewordsPerBlock:16}]},{ecCodewordsPerBlock:13,ecBlocks:[{numBlocks:1,dataCodewordsPerBlock:13}]},{ecCodewordsPerBlock:17,ecBlocks:[{numBlocks:1,dataCodewordsPerBlock:9}]}]},{infoBits:null,versionNumber:2,alignmentPatternCenters:[6,18],errorCorrectionLevels:[{ecCodewordsPerBlock:10,ecBlocks:[{numBlocks:1,dataCodewordsPerBlock:34}]},{ecCodewordsPerBlock:16,ecBlocks:[{numBlocks:1,dataCodewordsPerBlock:28}]},{ecCodewordsPerBlock:22,ecBlocks:[{numBlocks:1,dataCodewordsPerBlock:22}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:1,dataCodewordsPerBlock:16}]}]},{infoBits:null,versionNumber:3,alignmentPatternCenters:[6,22],errorCorrectionLevels:[{ecCodewordsPerBlock:15,ecBlocks:[{numBlocks:1,dataCodewordsPerBlock:55}]},{ecCodewordsPerBlock:26,ecBlocks:[{numBlocks:1,dataCodewordsPerBlock:44}]},{ecCodewordsPerBlock:18,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:17}]},{ecCodewordsPerBlock:22,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:13}]}]},{infoBits:null,versionNumber:4,alignmentPatternCenters:[6,26],errorCorrectionLevels:[{ecCodewordsPerBlock:20,ecBlocks:[{numBlocks:1,dataCodewordsPerBlock:80}]},{ecCodewordsPerBlock:18,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:32}]},{ecCodewordsPerBlock:26,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:24}]},{ecCodewordsPerBlock:16,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:9}]}]},{infoBits:null,versionNumber:5,alignmentPatternCenters:[6,30],errorCorrectionLevels:[{ecCodewordsPerBlock:26,ecBlocks:[{numBlocks:1,dataCodewordsPerBlock:108}]},{ecCodewordsPerBlock:24,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:43}]},{ecCodewordsPerBlock:18,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:15},{numBlocks:2,dataCodewordsPerBlock:16}]},{ecCodewordsPerBlock:22,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:11},{numBlocks:2,dataCodewordsPerBlock:12}]}]},{infoBits:null,versionNumber:6,alignmentPatternCenters:[6,34],errorCorrectionLevels:[{ecCodewordsPerBlock:18,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:68}]},{ecCodewordsPerBlock:16,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:27}]},{ecCodewordsPerBlock:24,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:19}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:15}]}]},{infoBits:31892,versionNumber:7,alignmentPatternCenters:[6,22,38],errorCorrectionLevels:[{ecCodewordsPerBlock:20,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:78}]},{ecCodewordsPerBlock:18,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:31}]},{ecCodewordsPerBlock:18,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:14},{numBlocks:4,dataCodewordsPerBlock:15}]},{ecCodewordsPerBlock:26,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:13},{numBlocks:1,dataCodewordsPerBlock:14}]}]},{infoBits:34236,versionNumber:8,alignmentPatternCenters:[6,24,42],errorCorrectionLevels:[{ecCodewordsPerBlock:24,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:97}]},{ecCodewordsPerBlock:22,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:38},{numBlocks:2,dataCodewordsPerBlock:39}]},{ecCodewordsPerBlock:22,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:18},{numBlocks:2,dataCodewordsPerBlock:19}]},{ecCodewordsPerBlock:26,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:14},{numBlocks:2,dataCodewordsPerBlock:15}]}]},{infoBits:39577,versionNumber:9,alignmentPatternCenters:[6,26,46],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:116}]},{ecCodewordsPerBlock:22,ecBlocks:[{numBlocks:3,dataCodewordsPerBlock:36},{numBlocks:2,dataCodewordsPerBlock:37}]},{ecCodewordsPerBlock:20,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:16},{numBlocks:4,dataCodewordsPerBlock:17}]},{ecCodewordsPerBlock:24,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:12},{numBlocks:4,dataCodewordsPerBlock:13}]}]},{infoBits:42195,versionNumber:10,alignmentPatternCenters:[6,28,50],errorCorrectionLevels:[{ecCodewordsPerBlock:18,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:68},{numBlocks:2,dataCodewordsPerBlock:69}]},{ecCodewordsPerBlock:26,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:43},{numBlocks:1,dataCodewordsPerBlock:44}]},{ecCodewordsPerBlock:24,ecBlocks:[{numBlocks:6,dataCodewordsPerBlock:19},{numBlocks:2,dataCodewordsPerBlock:20}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:6,dataCodewordsPerBlock:15},{numBlocks:2,dataCodewordsPerBlock:16}]}]},{infoBits:48118,versionNumber:11,alignmentPatternCenters:[6,30,54],errorCorrectionLevels:[{ecCodewordsPerBlock:20,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:81}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:1,dataCodewordsPerBlock:50},{numBlocks:4,dataCodewordsPerBlock:51}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:22},{numBlocks:4,dataCodewordsPerBlock:23}]},{ecCodewordsPerBlock:24,ecBlocks:[{numBlocks:3,dataCodewordsPerBlock:12},{numBlocks:8,dataCodewordsPerBlock:13}]}]},{infoBits:51042,versionNumber:12,alignmentPatternCenters:[6,32,58],errorCorrectionLevels:[{ecCodewordsPerBlock:24,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:92},{numBlocks:2,dataCodewordsPerBlock:93}]},{ecCodewordsPerBlock:22,ecBlocks:[{numBlocks:6,dataCodewordsPerBlock:36},{numBlocks:2,dataCodewordsPerBlock:37}]},{ecCodewordsPerBlock:26,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:20},{numBlocks:6,dataCodewordsPerBlock:21}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:7,dataCodewordsPerBlock:14},{numBlocks:4,dataCodewordsPerBlock:15}]}]},{infoBits:55367,versionNumber:13,alignmentPatternCenters:[6,34,62],errorCorrectionLevels:[{ecCodewordsPerBlock:26,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:107}]},{ecCodewordsPerBlock:22,ecBlocks:[{numBlocks:8,dataCodewordsPerBlock:37},{numBlocks:1,dataCodewordsPerBlock:38}]},{ecCodewordsPerBlock:24,ecBlocks:[{numBlocks:8,dataCodewordsPerBlock:20},{numBlocks:4,dataCodewordsPerBlock:21}]},{ecCodewordsPerBlock:22,ecBlocks:[{numBlocks:12,dataCodewordsPerBlock:11},{numBlocks:4,dataCodewordsPerBlock:12}]}]},{infoBits:58893,versionNumber:14,alignmentPatternCenters:[6,26,46,66],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:3,dataCodewordsPerBlock:115},{numBlocks:1,dataCodewordsPerBlock:116}]},{ecCodewordsPerBlock:24,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:40},{numBlocks:5,dataCodewordsPerBlock:41}]},{ecCodewordsPerBlock:20,ecBlocks:[{numBlocks:11,dataCodewordsPerBlock:16},{numBlocks:5,dataCodewordsPerBlock:17}]},{ecCodewordsPerBlock:24,ecBlocks:[{numBlocks:11,dataCodewordsPerBlock:12},{numBlocks:5,dataCodewordsPerBlock:13}]}]},{infoBits:63784,versionNumber:15,alignmentPatternCenters:[6,26,48,70],errorCorrectionLevels:[{ecCodewordsPerBlock:22,ecBlocks:[{numBlocks:5,dataCodewordsPerBlock:87},{numBlocks:1,dataCodewordsPerBlock:88}]},{ecCodewordsPerBlock:24,ecBlocks:[{numBlocks:5,dataCodewordsPerBlock:41},{numBlocks:5,dataCodewordsPerBlock:42}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:5,dataCodewordsPerBlock:24},{numBlocks:7,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:24,ecBlocks:[{numBlocks:11,dataCodewordsPerBlock:12},{numBlocks:7,dataCodewordsPerBlock:13}]}]},{infoBits:68472,versionNumber:16,alignmentPatternCenters:[6,26,50,74],errorCorrectionLevels:[{ecCodewordsPerBlock:24,ecBlocks:[{numBlocks:5,dataCodewordsPerBlock:98},{numBlocks:1,dataCodewordsPerBlock:99}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:7,dataCodewordsPerBlock:45},{numBlocks:3,dataCodewordsPerBlock:46}]},{ecCodewordsPerBlock:24,ecBlocks:[{numBlocks:15,dataCodewordsPerBlock:19},{numBlocks:2,dataCodewordsPerBlock:20}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:3,dataCodewordsPerBlock:15},{numBlocks:13,dataCodewordsPerBlock:16}]}]},{infoBits:70749,versionNumber:17,alignmentPatternCenters:[6,30,54,78],errorCorrectionLevels:[{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:1,dataCodewordsPerBlock:107},{numBlocks:5,dataCodewordsPerBlock:108}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:10,dataCodewordsPerBlock:46},{numBlocks:1,dataCodewordsPerBlock:47}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:1,dataCodewordsPerBlock:22},{numBlocks:15,dataCodewordsPerBlock:23}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:14},{numBlocks:17,dataCodewordsPerBlock:15}]}]},{infoBits:76311,versionNumber:18,alignmentPatternCenters:[6,30,56,82],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:5,dataCodewordsPerBlock:120},{numBlocks:1,dataCodewordsPerBlock:121}]},{ecCodewordsPerBlock:26,ecBlocks:[{numBlocks:9,dataCodewordsPerBlock:43},{numBlocks:4,dataCodewordsPerBlock:44}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:17,dataCodewordsPerBlock:22},{numBlocks:1,dataCodewordsPerBlock:23}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:14},{numBlocks:19,dataCodewordsPerBlock:15}]}]},{infoBits:79154,versionNumber:19,alignmentPatternCenters:[6,30,58,86],errorCorrectionLevels:[{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:3,dataCodewordsPerBlock:113},{numBlocks:4,dataCodewordsPerBlock:114}]},{ecCodewordsPerBlock:26,ecBlocks:[{numBlocks:3,dataCodewordsPerBlock:44},{numBlocks:11,dataCodewordsPerBlock:45}]},{ecCodewordsPerBlock:26,ecBlocks:[{numBlocks:17,dataCodewordsPerBlock:21},{numBlocks:4,dataCodewordsPerBlock:22}]},{ecCodewordsPerBlock:26,ecBlocks:[{numBlocks:9,dataCodewordsPerBlock:13},{numBlocks:16,dataCodewordsPerBlock:14}]}]},{infoBits:84390,versionNumber:20,alignmentPatternCenters:[6,34,62,90],errorCorrectionLevels:[{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:3,dataCodewordsPerBlock:107},{numBlocks:5,dataCodewordsPerBlock:108}]},{ecCodewordsPerBlock:26,ecBlocks:[{numBlocks:3,dataCodewordsPerBlock:41},{numBlocks:13,dataCodewordsPerBlock:42}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:15,dataCodewordsPerBlock:24},{numBlocks:5,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:15,dataCodewordsPerBlock:15},{numBlocks:10,dataCodewordsPerBlock:16}]}]},{infoBits:87683,versionNumber:21,alignmentPatternCenters:[6,28,50,72,94],errorCorrectionLevels:[{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:116},{numBlocks:4,dataCodewordsPerBlock:117}]},{ecCodewordsPerBlock:26,ecBlocks:[{numBlocks:17,dataCodewordsPerBlock:42}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:17,dataCodewordsPerBlock:22},{numBlocks:6,dataCodewordsPerBlock:23}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:19,dataCodewordsPerBlock:16},{numBlocks:6,dataCodewordsPerBlock:17}]}]},{infoBits:92361,versionNumber:22,alignmentPatternCenters:[6,26,50,74,98],errorCorrectionLevels:[{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:111},{numBlocks:7,dataCodewordsPerBlock:112}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:17,dataCodewordsPerBlock:46}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:7,dataCodewordsPerBlock:24},{numBlocks:16,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:24,ecBlocks:[{numBlocks:34,dataCodewordsPerBlock:13}]}]},{infoBits:96236,versionNumber:23,alignmentPatternCenters:[6,30,54,74,102],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:121},{numBlocks:5,dataCodewordsPerBlock:122}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:47},{numBlocks:14,dataCodewordsPerBlock:48}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:11,dataCodewordsPerBlock:24},{numBlocks:14,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:16,dataCodewordsPerBlock:15},{numBlocks:14,dataCodewordsPerBlock:16}]}]},{infoBits:102084,versionNumber:24,alignmentPatternCenters:[6,28,54,80,106],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:6,dataCodewordsPerBlock:117},{numBlocks:4,dataCodewordsPerBlock:118}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:6,dataCodewordsPerBlock:45},{numBlocks:14,dataCodewordsPerBlock:46}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:11,dataCodewordsPerBlock:24},{numBlocks:16,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:30,dataCodewordsPerBlock:16},{numBlocks:2,dataCodewordsPerBlock:17}]}]},{infoBits:102881,versionNumber:25,alignmentPatternCenters:[6,32,58,84,110],errorCorrectionLevels:[{ecCodewordsPerBlock:26,ecBlocks:[{numBlocks:8,dataCodewordsPerBlock:106},{numBlocks:4,dataCodewordsPerBlock:107}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:8,dataCodewordsPerBlock:47},{numBlocks:13,dataCodewordsPerBlock:48}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:7,dataCodewordsPerBlock:24},{numBlocks:22,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:22,dataCodewordsPerBlock:15},{numBlocks:13,dataCodewordsPerBlock:16}]}]},{infoBits:110507,versionNumber:26,alignmentPatternCenters:[6,30,58,86,114],errorCorrectionLevels:[{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:10,dataCodewordsPerBlock:114},{numBlocks:2,dataCodewordsPerBlock:115}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:19,dataCodewordsPerBlock:46},{numBlocks:4,dataCodewordsPerBlock:47}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:28,dataCodewordsPerBlock:22},{numBlocks:6,dataCodewordsPerBlock:23}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:33,dataCodewordsPerBlock:16},{numBlocks:4,dataCodewordsPerBlock:17}]}]},{infoBits:110734,versionNumber:27,alignmentPatternCenters:[6,34,62,90,118],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:8,dataCodewordsPerBlock:122},{numBlocks:4,dataCodewordsPerBlock:123}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:22,dataCodewordsPerBlock:45},{numBlocks:3,dataCodewordsPerBlock:46}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:8,dataCodewordsPerBlock:23},{numBlocks:26,dataCodewordsPerBlock:24}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:12,dataCodewordsPerBlock:15},{numBlocks:28,dataCodewordsPerBlock:16}]}]},{infoBits:117786,versionNumber:28,alignmentPatternCenters:[6,26,50,74,98,122],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:3,dataCodewordsPerBlock:117},{numBlocks:10,dataCodewordsPerBlock:118}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:3,dataCodewordsPerBlock:45},{numBlocks:23,dataCodewordsPerBlock:46}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:24},{numBlocks:31,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:11,dataCodewordsPerBlock:15},{numBlocks:31,dataCodewordsPerBlock:16}]}]},{infoBits:119615,versionNumber:29,alignmentPatternCenters:[6,30,54,78,102,126],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:7,dataCodewordsPerBlock:116},{numBlocks:7,dataCodewordsPerBlock:117}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:21,dataCodewordsPerBlock:45},{numBlocks:7,dataCodewordsPerBlock:46}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:1,dataCodewordsPerBlock:23},{numBlocks:37,dataCodewordsPerBlock:24}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:19,dataCodewordsPerBlock:15},{numBlocks:26,dataCodewordsPerBlock:16}]}]},{infoBits:126325,versionNumber:30,alignmentPatternCenters:[6,26,52,78,104,130],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:5,dataCodewordsPerBlock:115},{numBlocks:10,dataCodewordsPerBlock:116}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:19,dataCodewordsPerBlock:47},{numBlocks:10,dataCodewordsPerBlock:48}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:15,dataCodewordsPerBlock:24},{numBlocks:25,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:23,dataCodewordsPerBlock:15},{numBlocks:25,dataCodewordsPerBlock:16}]}]},{infoBits:127568,versionNumber:31,alignmentPatternCenters:[6,30,56,82,108,134],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:13,dataCodewordsPerBlock:115},{numBlocks:3,dataCodewordsPerBlock:116}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:46},{numBlocks:29,dataCodewordsPerBlock:47}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:42,dataCodewordsPerBlock:24},{numBlocks:1,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:23,dataCodewordsPerBlock:15},{numBlocks:28,dataCodewordsPerBlock:16}]}]},{infoBits:133589,versionNumber:32,alignmentPatternCenters:[6,34,60,86,112,138],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:17,dataCodewordsPerBlock:115}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:10,dataCodewordsPerBlock:46},{numBlocks:23,dataCodewordsPerBlock:47}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:10,dataCodewordsPerBlock:24},{numBlocks:35,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:19,dataCodewordsPerBlock:15},{numBlocks:35,dataCodewordsPerBlock:16}]}]},{infoBits:136944,versionNumber:33,alignmentPatternCenters:[6,30,58,86,114,142],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:17,dataCodewordsPerBlock:115},{numBlocks:1,dataCodewordsPerBlock:116}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:14,dataCodewordsPerBlock:46},{numBlocks:21,dataCodewordsPerBlock:47}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:29,dataCodewordsPerBlock:24},{numBlocks:19,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:11,dataCodewordsPerBlock:15},{numBlocks:46,dataCodewordsPerBlock:16}]}]},{infoBits:141498,versionNumber:34,alignmentPatternCenters:[6,34,62,90,118,146],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:13,dataCodewordsPerBlock:115},{numBlocks:6,dataCodewordsPerBlock:116}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:14,dataCodewordsPerBlock:46},{numBlocks:23,dataCodewordsPerBlock:47}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:44,dataCodewordsPerBlock:24},{numBlocks:7,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:59,dataCodewordsPerBlock:16},{numBlocks:1,dataCodewordsPerBlock:17}]}]},{infoBits:145311,versionNumber:35,alignmentPatternCenters:[6,30,54,78,102,126,150],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:12,dataCodewordsPerBlock:121},{numBlocks:7,dataCodewordsPerBlock:122}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:12,dataCodewordsPerBlock:47},{numBlocks:26,dataCodewordsPerBlock:48}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:39,dataCodewordsPerBlock:24},{numBlocks:14,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:22,dataCodewordsPerBlock:15},{numBlocks:41,dataCodewordsPerBlock:16}]}]},{infoBits:150283,versionNumber:36,alignmentPatternCenters:[6,24,50,76,102,128,154],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:6,dataCodewordsPerBlock:121},{numBlocks:14,dataCodewordsPerBlock:122}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:6,dataCodewordsPerBlock:47},{numBlocks:34,dataCodewordsPerBlock:48}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:46,dataCodewordsPerBlock:24},{numBlocks:10,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:2,dataCodewordsPerBlock:15},{numBlocks:64,dataCodewordsPerBlock:16}]}]},{infoBits:152622,versionNumber:37,alignmentPatternCenters:[6,28,54,80,106,132,158],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:17,dataCodewordsPerBlock:122},{numBlocks:4,dataCodewordsPerBlock:123}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:29,dataCodewordsPerBlock:46},{numBlocks:14,dataCodewordsPerBlock:47}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:49,dataCodewordsPerBlock:24},{numBlocks:10,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:24,dataCodewordsPerBlock:15},{numBlocks:46,dataCodewordsPerBlock:16}]}]},{infoBits:158308,versionNumber:38,alignmentPatternCenters:[6,32,58,84,110,136,162],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:4,dataCodewordsPerBlock:122},{numBlocks:18,dataCodewordsPerBlock:123}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:13,dataCodewordsPerBlock:46},{numBlocks:32,dataCodewordsPerBlock:47}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:48,dataCodewordsPerBlock:24},{numBlocks:14,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:42,dataCodewordsPerBlock:15},{numBlocks:32,dataCodewordsPerBlock:16}]}]},{infoBits:161089,versionNumber:39,alignmentPatternCenters:[6,26,54,82,110,138,166],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:20,dataCodewordsPerBlock:117},{numBlocks:4,dataCodewordsPerBlock:118}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:40,dataCodewordsPerBlock:47},{numBlocks:7,dataCodewordsPerBlock:48}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:43,dataCodewordsPerBlock:24},{numBlocks:22,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:10,dataCodewordsPerBlock:15},{numBlocks:67,dataCodewordsPerBlock:16}]}]},{infoBits:167017,versionNumber:40,alignmentPatternCenters:[6,30,58,86,114,142,170],errorCorrectionLevels:[{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:19,dataCodewordsPerBlock:118},{numBlocks:6,dataCodewordsPerBlock:119}]},{ecCodewordsPerBlock:28,ecBlocks:[{numBlocks:18,dataCodewordsPerBlock:47},{numBlocks:31,dataCodewordsPerBlock:48}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:34,dataCodewordsPerBlock:24},{numBlocks:34,dataCodewordsPerBlock:25}]},{ecCodewordsPerBlock:30,ecBlocks:[{numBlocks:20,dataCodewordsPerBlock:15},{numBlocks:61,dataCodewordsPerBlock:16}]}]}]},function(n,e,t){"use strict";Object.defineProperty(e,"__esModule",{value:!0});var i=t(0);function r(c,l,x,h){var u=c.x-l.x+x.x-h.x,f=c.y-l.y+x.y-h.y;if(u===0&&f===0)return{a11:l.x-c.x,a12:l.y-c.y,a13:0,a21:x.x-l.x,a22:x.y-l.y,a23:0,a31:c.x,a32:c.y,a33:1};var d=l.x-x.x,_=h.x-x.x,m=l.y-x.y,p=h.y-x.y,C=d*p-_*m,E=(u*p-_*f)/C,A=(d*f-u*m)/C;return{a11:l.x-c.x+E*l.x,a12:l.y-c.y+E*l.y,a13:E,a21:h.x-c.x+A*h.x,a22:h.y-c.y+A*h.y,a23:A,a31:c.x,a32:c.y,a33:1}}function s(c,l,x,h){var u=r(c,l,x,h);return{a11:u.a22*u.a33-u.a23*u.a32,a12:u.a13*u.a32-u.a12*u.a33,a13:u.a12*u.a23-u.a13*u.a22,a21:u.a23*u.a31-u.a21*u.a33,a22:u.a11*u.a33-u.a13*u.a31,a23:u.a13*u.a21-u.a11*u.a23,a31:u.a21*u.a32-u.a22*u.a31,a32:u.a12*u.a31-u.a11*u.a32,a33:u.a11*u.a22-u.a12*u.a21}}function o(c,l){return{a11:c.a11*l.a11+c.a21*l.a12+c.a31*l.a13,a12:c.a12*l.a11+c.a22*l.a12+c.a32*l.a13,a13:c.a13*l.a11+c.a23*l.a12+c.a33*l.a13,a21:c.a11*l.a21+c.a21*l.a22+c.a31*l.a23,a22:c.a12*l.a21+c.a22*l.a22+c.a32*l.a23,a23:c.a13*l.a21+c.a23*l.a22+c.a33*l.a23,a31:c.a11*l.a31+c.a21*l.a32+c.a31*l.a33,a32:c.a12*l.a31+c.a22*l.a32+c.a32*l.a33,a33:c.a13*l.a31+c.a23*l.a32+c.a33*l.a33}}function a(c,l){for(var x=s({x:3.5,y:3.5},{x:l.dimension-3.5,y:3.5},{x:l.dimension-6.5,y:l.dimension-6.5},{x:3.5,y:l.dimension-3.5}),h=r(l.topLeft,l.topRight,l.alignmentPattern,l.bottomLeft),u=o(h,x),f=i.BitMatrix.createEmpty(l.dimension,l.dimension),d=function(A,y){var B=u.a13*A+u.a23*y+u.a33;return{x:(u.a11*A+u.a21*y+u.a31)/B,y:(u.a12*A+u.a22*y+u.a32)/B}},_=0;_<l.dimension;_++)for(var m=0;m<l.dimension;m++){var p=m+.5,C=_+.5,E=d(p,C);f.set(m,_,c.get(Math.floor(E.x),Math.floor(E.y)))}return{matrix:f,mappingFunction:d}}e.extract=a},function(n,e,t){"use strict";Object.defineProperty(e,"__esModule",{value:!0});var i=4,r=.5,s=1.5,o=function(p,C){return Math.sqrt(Math.pow(C.x-p.x,2)+Math.pow(C.y-p.y,2))};function a(p){return p.reduce(function(C,E){return C+E})}function c(p,C,E){var A,y,B,M,w=o(p,C),k=o(C,E),g=o(p,E),D,L,I;return k>=w&&k>=g?(A=[C,p,E],D=A[0],L=A[1],I=A[2]):g>=k&&g>=w?(y=[p,C,E],D=y[0],L=y[1],I=y[2]):(B=[p,E,C],D=B[0],L=B[1],I=B[2]),(I.x-L.x)*(D.y-L.y)-(I.y-L.y)*(D.x-L.x)<0&&(M=[I,D],D=M[0],I=M[1]),{bottomLeft:D,topLeft:L,topRight:I}}function l(p,C,E,A){var y=(a(h(p,E,A,5))/7+a(h(p,C,A,5))/7+a(h(E,p,A,5))/7+a(h(C,p,A,5))/7)/4;if(y<1)throw new Error("Invalid module size");var B=Math.round(o(p,C)/y),M=Math.round(o(p,E)/y),w=Math.floor((B+M)/2)+7;switch(w%4){case 0:w++;break;case 2:w--;break}return{dimension:w,moduleSize:y}}function x(p,C,E,A){var y=[{x:Math.floor(p.x),y:Math.floor(p.y)}],B=Math.abs(C.y-p.y)>Math.abs(C.x-p.x),M,w,k,g;B?(M=Math.floor(p.y),w=Math.floor(p.x),k=Math.floor(C.y),g=Math.floor(C.x)):(M=Math.floor(p.x),w=Math.floor(p.y),k=Math.floor(C.x),g=Math.floor(C.y));for(var D=Math.abs(k-M),L=Math.abs(g-w),I=Math.floor(-D/2),O=M<k?1:-1,z=w<g?1:-1,v=!0,P=M,R=w;P!==k+O;P+=O){var H=B?R:P,K=B?P:R;if(E.get(H,K)!==v&&(v=!v,y.push({x:H,y:K}),y.length===A+1))break;if(I+=L,I>0){if(R===g)break;R+=z,I-=D}}for(var $=[],ie=0;ie<A;ie++)y[ie]&&y[ie+1]?$.push(o(y[ie],y[ie+1])):$.push(0);return $}function h(p,C,E,A){var y,B=C.y-p.y,M=C.x-p.x,w=x(p,C,E,Math.ceil(A/2)),k=x(p,{x:p.x-M,y:p.y-B},E,Math.ceil(A/2)),g=w.shift()+k.shift()-1;return(y=k.concat(g)).concat.apply(y,w)}function u(p,C){var E=a(p)/a(C),A=0;return C.forEach(function(y,B){A+=Math.pow(p[B]-y*E,2)}),{averageSize:E,error:A}}function f(p,C,E){try{var A=h(p,{x:-1,y:p.y},E,C.length),y=h(p,{x:p.x,y:-1},E,C.length),B={x:Math.max(0,p.x-p.y)-1,y:Math.max(0,p.y-p.x)-1},M=h(p,B,E,C.length),w={x:Math.min(E.width,p.x+p.y)+1,y:Math.min(E.height,p.y+p.x)+1},k=h(p,w,E,C.length),g=u(A,C),D=u(y,C),L=u(M,C),I=u(k,C),O=Math.sqrt(g.error*g.error+D.error*D.error+L.error*L.error+I.error*I.error),z=(g.averageSize+D.averageSize+L.averageSize+I.averageSize)/4,v=(Math.pow(g.averageSize-z,2)+Math.pow(D.averageSize-z,2)+Math.pow(L.averageSize-z,2)+Math.pow(I.averageSize-z,2))/z;return O+v}catch{return 1/0}}function d(p,C){for(var E=Math.round(C.x);p.get(E,Math.round(C.y));)E--;for(var A=Math.round(C.x);p.get(A,Math.round(C.y));)A++;for(var y=(E+A)/2,B=Math.round(C.y);p.get(Math.round(y),B);)B--;for(var M=Math.round(C.y);p.get(Math.round(y),M);)M++;var w=(B+M)/2;return{x:y,y:w}}function _(p){for(var C=[],E=[],A=[],y=[],B=function(H){for(var K=0,$=!1,ie=[0,0,0,0,0],ee=function(X){var Q=p.get(X,H);if(Q===$)K++;else{ie=[ie[1],ie[2],ie[3],ie[4],K],K=1,$=Q;var re=a(ie)/7,pe=Math.abs(ie[0]-re)<re&&Math.abs(ie[1]-re)<re&&Math.abs(ie[2]-3*re)<3*re&&Math.abs(ie[3]-re)<re&&Math.abs(ie[4]-re)<re&&!Q,se=a(ie.slice(-3))/3,me=Math.abs(ie[2]-se)<se&&Math.abs(ie[3]-se)<se&&Math.abs(ie[4]-se)<se&&Q;if(pe){var Ie=X-ie[3]-ie[4],j=Ie-ie[2],S={startX:j,endX:Ie,y:H},ue=E.filter(function(le){return j>=le.bottom.startX&&j<=le.bottom.endX||Ie>=le.bottom.startX&&j<=le.bottom.endX||j<=le.bottom.startX&&Ie>=le.bottom.endX&&ie[2]/(le.bottom.endX-le.bottom.startX)<s&&ie[2]/(le.bottom.endX-le.bottom.startX)>r});ue.length>0?ue[0].bottom=S:E.push({top:S,bottom:S})}if(me){var xe=X-ie[4],ce=xe-ie[3],S={startX:ce,y:H,endX:xe},ue=y.filter(function(de){return ce>=de.bottom.startX&&ce<=de.bottom.endX||xe>=de.bottom.startX&&ce<=de.bottom.endX||ce<=de.bottom.startX&&xe>=de.bottom.endX&&ie[2]/(de.bottom.endX-de.bottom.startX)<s&&ie[2]/(de.bottom.endX-de.bottom.startX)>r});ue.length>0?ue[0].bottom=S:y.push({top:S,bottom:S})}}},U=-1;U<=p.width;U++)ee(U);C.push.apply(C,E.filter(function(X){return X.bottom.y!==H&&X.bottom.y-X.top.y>=2})),E=E.filter(function(X){return X.bottom.y===H}),A.push.apply(A,y.filter(function(X){return X.bottom.y!==H})),y=y.filter(function(X){return X.bottom.y===H})},M=0;M<=p.height;M++)B(M);C.push.apply(C,E.filter(function(H){return H.bottom.y-H.top.y>=2})),A.push.apply(A,y);var w=C.filter(function(H){return H.bottom.y-H.top.y>=2}).map(function(H){var K=(H.top.startX+H.top.endX+H.bottom.startX+H.bottom.endX)/4,$=(H.top.y+H.bottom.y+1)/2;if(p.get(Math.round(K),Math.round($))){var ie=[H.top.endX-H.top.startX,H.bottom.endX-H.bottom.startX,H.bottom.y-H.top.y+1],ee=a(ie)/ie.length,U=f({x:Math.round(K),y:Math.round($)},[1,1,3,1,1],p);return{score:U,x:K,y:$,size:ee}}}).filter(function(H){return!!H}).sort(function(H,K){return H.score-K.score}).map(function(H,K,$){if(K>i)return null;var ie=$.filter(function(U,X){return K!==X}).map(function(U){return{x:U.x,y:U.y,score:U.score+Math.pow(U.size-H.size,2)/H.size,size:U.size}}).sort(function(U,X){return U.score-X.score});if(ie.length<2)return null;var ee=H.score+ie[0].score+ie[1].score;return{points:[H].concat(ie.slice(0,2)),score:ee}}).filter(function(H){return!!H}).sort(function(H,K){return H.score-K.score});if(w.length===0)return null;var k=c(w[0].points[0],w[0].points[1],w[0].points[2]),g=k.topRight,D=k.topLeft,L=k.bottomLeft,I=m(p,A,g,D,L),O=[];I&&O.push({alignmentPattern:{x:I.alignmentPattern.x,y:I.alignmentPattern.y},bottomLeft:{x:L.x,y:L.y},dimension:I.dimension,topLeft:{x:D.x,y:D.y},topRight:{x:g.x,y:g.y}});var z=d(p,g),v=d(p,D),P=d(p,L),R=m(p,A,z,v,P);return R&&O.push({alignmentPattern:{x:R.alignmentPattern.x,y:R.alignmentPattern.y},bottomLeft:{x:P.x,y:P.y},topLeft:{x:v.x,y:v.y},topRight:{x:z.x,y:z.y},dimension:R.dimension}),O.length===0?null:O}e.locate=_;function m(p,C,E,A,y){var B,M,w;try{B=l(A,E,y,p),M=B.dimension,w=B.moduleSize}catch{return null}var k={x:E.x-A.x+y.x,y:E.y-A.y+y.y},g=(o(A,y)+o(A,E))/2/w,D=1-3/g,L={x:A.x+D*(k.x-A.x),y:A.y+D*(k.y-A.y)},I=C.map(function(z){var v=(z.top.startX+z.top.endX+z.bottom.startX+z.bottom.endX)/4,P=(z.top.y+z.bottom.y+1)/2;if(p.get(Math.floor(v),Math.floor(P))){var R=[z.top.endX-z.top.startX,z.bottom.endX-z.bottom.startX,z.bottom.y-z.top.y+1],H=a(R)/R.length,K=f({x:Math.floor(v),y:Math.floor(P)},[1,1,1],p),$=K+o({x:v,y:P},L);return{x:v,y:P,score:$}}}).filter(function(z){return!!z}).sort(function(z,v){return z.score-v.score}),O=g>=15&&I.length?I[0]:L;return{alignmentPattern:O,dimension:M}}}]).default})});var Tl="data:image/png;base64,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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgKH9fwEGANMXVbVqDYb0AAAAAElFTkSuQmCC";/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var pc="169";var ld=0,Pl=1,xd=2;var Ix=1,ud=2,Pn=3,jn=0,Wt=1,In=2,$n=0,rr=1,Rl=2,Il=3,Ll=4,hd=5,Ci=100,dd=101,fd=102,pd=103,md=104,Ed=200,gd=201,Ad=202,Cd=203,Wa=204,Xa=205,vd=206,_d=207,yd=208,Bd=209,Md=210,Dd=211,bd=212,Fd=213,wd=214,qa=0,Ya=1,Za=2,cr=3,Ka=4,$a=5,Ja=6,ja=7,Mo=0,Sd=1,Td=2,Jn=0,Pd=1,Rd=2,Id=3,Ld=4,kd=5,Nd=6,Ud=7;var Lx=300,lr=301,xr=302,Qa=303,e0=304,Do=306,Ur=1e3,yi=1001,t0=1002,on=1003,Od=1004;var fs=1005;var En=1006,la=1007;var Bi=1008;var Nn=1009,kx=1010,Nx=1011,Or=1012,mc=1013,Mi=1014,Ln=1015,Yr=1016,Ec=1017,gc=1018,ur=1020,Ux=35902,Ox=1021,zx=1022,gn=1023,Vx=1024,Hx=1025,sr=1026,hr=1027,Gx=1028,Ac=1029,Wx=1030,Cc=1031;var vc=1033,Os=33776,zs=33777,Vs=33778,Hs=33779,n0=35840,i0=35841,r0=35842,s0=35843,o0=36196,a0=37492,c0=37496,l0=37808,x0=37809,u0=37810,h0=37811,d0=37812,f0=37813,p0=37814,m0=37815,E0=37816,g0=37817,A0=37818,C0=37819,v0=37820,_0=37821,Gs=36492,y0=36494,B0=36495,Xx=36283,M0=36284,D0=36285,b0=36286;var Xs=2300,F0=2301,xa=2302,kl=2400,Nl=2401,Ul=2402;var zd=3200,Vd=3201;var _c=0,Hd=1,Kn="",Gt="srgb",ii="srgb-linear",yc="display-p3",bo="display-p3-linear",qs="linear",st="srgb",Ys="rec709",Zs="p3";var Hi=7680;var Ol=519,Gd=512,Wd=513,Xd=514,qx=515,qd=516,Yd=517,Zd=518,Kd=519,zl=35044;var Vl="300 es",kn=2e3,Ks=2001,Qn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let i=this._listeners;return i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let r=this._listeners[e];if(r!==void 0){let s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let i=this._listeners[e.type];if(i!==void 0){e.target=this;let r=i.slice(0);for(let s=0,o=r.length;s<o;s++)r[s].call(this,e);e.target=null}}},Rt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var ua=Math.PI/180,w0=180/Math.PI;function mr(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Rt[n&255]+Rt[n>>8&255]+Rt[n>>16&255]+Rt[n>>24&255]+"-"+Rt[e&255]+Rt[e>>8&255]+"-"+Rt[e>>16&15|64]+Rt[e>>24&255]+"-"+Rt[t&63|128]+Rt[t>>8&255]+"-"+Rt[t>>16&255]+Rt[t>>24&255]+Rt[i&255]+Rt[i>>8&255]+Rt[i>>16&255]+Rt[i>>24&255]).toLowerCase()}function Tt(n,e,t){return Math.max(e,Math.min(t,n))}function $d(n,e){return(n%e+e)%e}function ha(n,e,t){return(1-t)*n+t*e}function br(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function Ht(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var Ee=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6],this.y=r[1]*t+r[4]*i+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Tt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),r=Math.sin(t),s=this.x-e.x,o=this.y-e.y;return this.x=s*i-o*r+e.x,this.y=s*r+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ge=class n{constructor(e,t,i,r,s,o,a,c,l){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,o,a,c,l)}set(e,t,i,r,s,o,a,c,l){let x=this.elements;return x[0]=e,x[1]=r,x[2]=a,x[3]=t,x[4]=s,x[5]=c,x[6]=i,x[7]=o,x[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,r=t.elements,s=this.elements,o=i[0],a=i[3],c=i[6],l=i[1],x=i[4],h=i[7],u=i[2],f=i[5],d=i[8],_=r[0],m=r[3],p=r[6],C=r[1],E=r[4],A=r[7],y=r[2],B=r[5],M=r[8];return s[0]=o*_+a*C+c*y,s[3]=o*m+a*E+c*B,s[6]=o*p+a*A+c*M,s[1]=l*_+x*C+h*y,s[4]=l*m+x*E+h*B,s[7]=l*p+x*A+h*M,s[2]=u*_+f*C+d*y,s[5]=u*m+f*E+d*B,s[8]=u*p+f*A+d*M,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],x=e[8];return t*o*x-t*a*l-i*s*x+i*a*c+r*s*l-r*o*c}invert(){let e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],x=e[8],h=x*o-a*l,u=a*c-x*s,f=l*s-o*c,d=t*h+i*u+r*f;if(d===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/d;return e[0]=h*_,e[1]=(r*l-x*i)*_,e[2]=(a*i-r*o)*_,e[3]=u*_,e[4]=(x*t-r*c)*_,e[5]=(r*s-a*t)*_,e[6]=f*_,e[7]=(i*c-l*t)*_,e[8]=(o*t-i*s)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,r,s,o,a){let c=Math.cos(s),l=Math.sin(s);return this.set(i*c,i*l,-i*(c*o+l*a)+o+e,-r*l,r*c,-r*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(da.makeScale(e,t)),this}rotate(e){return this.premultiply(da.makeRotation(-e)),this}translate(e,t){return this.premultiply(da.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let r=0;r<9;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},da=new Ge;function Yx(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function $s(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Jd(){let n=$s("canvas");return n.style.display="block",n}var Hl={};function Ws(n){n in Hl||(Hl[n]=!0,console.warn(n))}function jd(n,e,t){return new Promise(function(i,r){function s(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:i()}}setTimeout(s,t)})}function Qd(n){let e=n.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function ef(n){let e=n.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}var Gl=new Ge().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),Wl=new Ge().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Fr={[ii]:{transfer:qs,primaries:Ys,luminanceCoefficients:[.2126,.7152,.0722],toReference:n=>n,fromReference:n=>n},[Gt]:{transfer:st,primaries:Ys,luminanceCoefficients:[.2126,.7152,.0722],toReference:n=>n.convertSRGBToLinear(),fromReference:n=>n.convertLinearToSRGB()},[bo]:{transfer:qs,primaries:Zs,luminanceCoefficients:[.2289,.6917,.0793],toReference:n=>n.applyMatrix3(Wl),fromReference:n=>n.applyMatrix3(Gl)},[yc]:{transfer:st,primaries:Zs,luminanceCoefficients:[.2289,.6917,.0793],toReference:n=>n.convertSRGBToLinear().applyMatrix3(Wl),fromReference:n=>n.applyMatrix3(Gl).convertLinearToSRGB()}},tf=new Set([ii,bo]),Je={enabled:!0,_workingColorSpace:ii,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(n){if(!tf.has(n))throw new Error(`Unsupported working color space, "${n}".`);this._workingColorSpace=n},convert:function(n,e,t){if(this.enabled===!1||e===t||!e||!t)return n;let i=Fr[e].toReference,r=Fr[t].fromReference;return r(i(n))},fromWorkingColorSpace:function(n,e){return this.convert(n,this._workingColorSpace,e)},toWorkingColorSpace:function(n,e){return this.convert(n,e,this._workingColorSpace)},getPrimaries:function(n){return Fr[n].primaries},getTransfer:function(n){return n===Kn?qs:Fr[n].transfer},getLuminanceCoefficients:function(n,e=this._workingColorSpace){return n.fromArray(Fr[e].luminanceCoefficients)}};function or(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function fa(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Gi,S0=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Gi===void 0&&(Gi=$s("canvas")),Gi.width=e.width,Gi.height=e.height;let i=Gi.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),t=Gi}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=$s("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let r=i.getImageData(0,0,e.width,e.height),s=r.data;for(let o=0;o<s.length;o++)s[o]=or(s[o]/255)*255;return i.putImageData(r,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(or(t[i]/255)*255):t[i]=or(t[i]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},nf=0,Js=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:nf++}),this.uuid=mr(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let o=0,a=r.length;o<a;o++)r[o].isDataTexture?s.push(pa(r[o].image)):s.push(pa(r[o]))}else s=pa(r);i.url=s}return t||(e.images[this.uuid]=i),i}};function pa(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?S0.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var rf=0,Jt=class n extends Qn{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=yi,r=yi,s=En,o=Bi,a=gn,c=Nn,l=n.DEFAULT_ANISOTROPY,x=Kn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:rf++}),this.uuid=mr(),this.name="",this.source=new Js(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Ee(0,0),this.repeat=new Ee(1,1),this.center=new Ee(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ge,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=x,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Lx)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ur:e.x=e.x-Math.floor(e.x);break;case yi:e.x=e.x<0?0:1;break;case t0:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ur:e.y=e.y-Math.floor(e.y);break;case yi:e.y=e.y<0?0:1;break;case t0:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Jt.DEFAULT_IMAGE=null;Jt.DEFAULT_MAPPING=Lx;Jt.DEFAULT_ANISOTROPY=1;var pt=class n{constructor(e=0,t=0,i=0,r=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,r){return this.x=e,this.y=t,this.z=i,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,r=this.z,s=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*r+o[12]*s,this.y=o[1]*t+o[5]*i+o[9]*r+o[13]*s,this.z=o[2]*t+o[6]*i+o[10]*r+o[14]*s,this.w=o[3]*t+o[7]*i+o[11]*r+o[15]*s,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,r,s,c=e.elements,l=c[0],x=c[4],h=c[8],u=c[1],f=c[5],d=c[9],_=c[2],m=c[6],p=c[10];if(Math.abs(x-u)<.01&&Math.abs(h-_)<.01&&Math.abs(d-m)<.01){if(Math.abs(x+u)<.1&&Math.abs(h+_)<.1&&Math.abs(d+m)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let E=(l+1)/2,A=(f+1)/2,y=(p+1)/2,B=(x+u)/4,M=(h+_)/4,w=(d+m)/4;return E>A&&E>y?E<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(E),r=B/i,s=M/i):A>y?A<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(A),i=B/r,s=w/r):y<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(y),i=M/s,r=w/s),this.set(i,r,s,t),this}let C=Math.sqrt((m-d)*(m-d)+(h-_)*(h-_)+(u-x)*(u-x));return Math.abs(C)<.001&&(C=1),this.x=(m-d)/C,this.y=(h-_)/C,this.z=(u-x)/C,this.w=Math.acos((l+f+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},T0=class extends Qn{constructor(e=1,t=1,i={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new pt(0,0,e,t),this.scissorTest=!1,this.viewport=new pt(0,0,e,t);let r={width:e,height:t,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:En,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);let s=new Jt(r,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);s.flipY=!1,s.generateMipmaps=i.generateMipmaps,s.internalFormat=i.internalFormat,this.textures=[];let o=i.count;for(let a=0;a<o;a++)this.textures[a]=s.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=i;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let i=0,r=e.textures.length;i<r;i++)this.textures[i]=e.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new Js(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Un=class extends T0{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},js=class extends Jt{constructor(e=null,t=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=on,this.minFilter=on,this.wrapR=yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var P0=class extends Jt{constructor(e=null,t=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=on,this.minFilter=on,this.wrapR=yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var an=class{constructor(e=0,t=0,i=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=r}static slerpFlat(e,t,i,r,s,o,a){let c=i[r+0],l=i[r+1],x=i[r+2],h=i[r+3],u=s[o+0],f=s[o+1],d=s[o+2],_=s[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=x,e[t+3]=h;return}if(a===1){e[t+0]=u,e[t+1]=f,e[t+2]=d,e[t+3]=_;return}if(h!==_||c!==u||l!==f||x!==d){let m=1-a,p=c*u+l*f+x*d+h*_,C=p>=0?1:-1,E=1-p*p;if(E>Number.EPSILON){let y=Math.sqrt(E),B=Math.atan2(y,p*C);m=Math.sin(m*B)/y,a=Math.sin(a*B)/y}let A=a*C;if(c=c*m+u*A,l=l*m+f*A,x=x*m+d*A,h=h*m+_*A,m===1-a){let y=1/Math.sqrt(c*c+l*l+x*x+h*h);c*=y,l*=y,x*=y,h*=y}}e[t]=c,e[t+1]=l,e[t+2]=x,e[t+3]=h}static multiplyQuaternionsFlat(e,t,i,r,s,o){let a=i[r],c=i[r+1],l=i[r+2],x=i[r+3],h=s[o],u=s[o+1],f=s[o+2],d=s[o+3];return e[t]=a*d+x*h+c*f-l*u,e[t+1]=c*d+x*u+l*h-a*f,e[t+2]=l*d+x*f+a*u-c*h,e[t+3]=x*d-a*h-c*u-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,r){return this._x=e,this._y=t,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,r=e._y,s=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(i/2),x=a(r/2),h=a(s/2),u=c(i/2),f=c(r/2),d=c(s/2);switch(o){case"XYZ":this._x=u*x*h+l*f*d,this._y=l*f*h-u*x*d,this._z=l*x*d+u*f*h,this._w=l*x*h-u*f*d;break;case"YXZ":this._x=u*x*h+l*f*d,this._y=l*f*h-u*x*d,this._z=l*x*d-u*f*h,this._w=l*x*h+u*f*d;break;case"ZXY":this._x=u*x*h-l*f*d,this._y=l*f*h+u*x*d,this._z=l*x*d+u*f*h,this._w=l*x*h-u*f*d;break;case"ZYX":this._x=u*x*h-l*f*d,this._y=l*f*h+u*x*d,this._z=l*x*d-u*f*h,this._w=l*x*h+u*f*d;break;case"YZX":this._x=u*x*h+l*f*d,this._y=l*f*h+u*x*d,this._z=l*x*d-u*f*h,this._w=l*x*h-u*f*d;break;case"XZY":this._x=u*x*h-l*f*d,this._y=l*f*h-u*x*d,this._z=l*x*d+u*f*h,this._w=l*x*h+u*f*d;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,r=Math.sin(i);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],r=t[4],s=t[8],o=t[1],a=t[5],c=t[9],l=t[2],x=t[6],h=t[10],u=i+a+h;if(u>0){let f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(x-c)*f,this._y=(s-l)*f,this._z=(o-r)*f}else if(i>a&&i>h){let f=2*Math.sqrt(1+i-a-h);this._w=(x-c)/f,this._x=.25*f,this._y=(r+o)/f,this._z=(s+l)/f}else if(a>h){let f=2*Math.sqrt(1+a-i-h);this._w=(s-l)/f,this._x=(r+o)/f,this._y=.25*f,this._z=(c+x)/f}else{let f=2*Math.sqrt(1+h-i-a);this._w=(o-r)/f,this._x=(s+l)/f,this._y=(c+x)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<Number.EPSILON?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Tt(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let r=Math.min(1,t/i);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,r=e._y,s=e._z,o=e._w,a=t._x,c=t._y,l=t._z,x=t._w;return this._x=i*x+o*a+r*l-s*c,this._y=r*x+o*c+s*a-i*l,this._z=s*x+o*l+i*c-r*a,this._w=o*x-i*a-r*c-s*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let i=this._x,r=this._y,s=this._z,o=this._w,a=o*e._w+i*e._x+r*e._y+s*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=i,this._y=r,this._z=s,this;let c=1-a*a;if(c<=Number.EPSILON){let f=1-t;return this._w=f*o+t*this._w,this._x=f*i+t*this._x,this._y=f*r+t*this._y,this._z=f*s+t*this._z,this.normalize(),this}let l=Math.sqrt(c),x=Math.atan2(l,a),h=Math.sin((1-t)*x)/l,u=Math.sin(t*x)/l;return this._w=o*h+this._w*u,this._x=i*h+this._x*u,this._y=r*h+this._y*u,this._z=s*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},N=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Xl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Xl.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6]*r,this.y=s[1]*t+s[4]*i+s[7]*r,this.z=s[2]*t+s[5]*i+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,r=this.z,s=e.elements,o=1/(s[3]*t+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*i+s[8]*r+s[12])*o,this.y=(s[1]*t+s[5]*i+s[9]*r+s[13])*o,this.z=(s[2]*t+s[6]*i+s[10]*r+s[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,r=this.z,s=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*r-a*i),x=2*(a*t-s*r),h=2*(s*i-o*t);return this.x=t+c*l+o*h-a*x,this.y=i+c*x+a*l-s*h,this.z=r+c*h+s*x-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*i+s[8]*r,this.y=s[1]*t+s[5]*i+s[9]*r,this.z=s[2]*t+s[6]*i+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,r=e.y,s=e.z,o=t.x,a=t.y,c=t.z;return this.x=r*c-s*a,this.y=s*o-i*c,this.z=i*a-r*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return ma.copy(this).projectOnVector(e),this.sub(ma)}reflect(e){return this.sub(ma.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Tt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,r=this.z-e.z;return t*t+i*i+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let r=Math.sin(t)*e;return this.x=r*Math.sin(i),this.y=Math.cos(t)*e,this.z=r*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ma=new N,Xl=new an,Di=class{constructor(e=new N(1/0,1/0,1/0),t=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(fn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(fn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=fn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let s=i.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=s.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,fn):fn.fromBufferAttribute(s,o),fn.applyMatrix4(e.matrixWorld),this.expandByPoint(fn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ps.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),ps.copy(i.boundingBox)),ps.applyMatrix4(e.matrixWorld),this.union(ps)}let r=e.children;for(let s=0,o=r.length;s<o;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,fn),fn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(wr),ms.subVectors(this.max,wr),Wi.subVectors(e.a,wr),Xi.subVectors(e.b,wr),qi.subVectors(e.c,wr),Gn.subVectors(Xi,Wi),Wn.subVectors(qi,Xi),di.subVectors(Wi,qi);let t=[0,-Gn.z,Gn.y,0,-Wn.z,Wn.y,0,-di.z,di.y,Gn.z,0,-Gn.x,Wn.z,0,-Wn.x,di.z,0,-di.x,-Gn.y,Gn.x,0,-Wn.y,Wn.x,0,-di.y,di.x,0];return!Ea(t,Wi,Xi,qi,ms)||(t=[1,0,0,0,1,0,0,0,1],!Ea(t,Wi,Xi,qi,ms))?!1:(Es.crossVectors(Gn,Wn),t=[Es.x,Es.y,Es.z],Ea(t,Wi,Xi,qi,ms))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,fn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(fn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(bn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),bn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),bn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),bn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),bn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),bn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),bn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),bn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(bn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},bn=[new N,new N,new N,new N,new N,new N,new N,new N],fn=new N,ps=new Di,Wi=new N,Xi=new N,qi=new N,Gn=new N,Wn=new N,di=new N,wr=new N,ms=new N,Es=new N,fi=new N;function Ea(n,e,t,i,r){for(let s=0,o=n.length-3;s<=o;s+=3){fi.fromArray(n,s);let a=r.x*Math.abs(fi.x)+r.y*Math.abs(fi.y)+r.z*Math.abs(fi.z),c=e.dot(fi),l=t.dot(fi),x=i.dot(fi);if(Math.max(-Math.max(c,l,x),Math.min(c,l,x))>a)return!1}return!0}var sf=new Di,Sr=new N,ga=new N,zr=class{constructor(e=new N,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):sf.setFromPoints(e).getCenter(i);let r=0;for(let s=0,o=e.length;s<o;s++)r=Math.max(r,i.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Sr.subVectors(e,this.center);let t=Sr.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),r=(i-this.radius)*.5;this.center.addScaledVector(Sr,r/i),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ga.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Sr.copy(e.center).add(ga)),this.expandByPoint(Sr.copy(e.center).sub(ga))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},Fn=new N,Aa=new N,gs=new N,Xn=new N,Ca=new N,As=new N,va=new N,R0=class{constructor(e=new N,t=new N(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Fn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Fn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Fn.copy(this.origin).addScaledVector(this.direction,t),Fn.distanceToSquared(e))}distanceSqToSegment(e,t,i,r){Aa.copy(e).add(t).multiplyScalar(.5),gs.copy(t).sub(e).normalize(),Xn.copy(this.origin).sub(Aa);let s=e.distanceTo(t)*.5,o=-this.direction.dot(gs),a=Xn.dot(this.direction),c=-Xn.dot(gs),l=Xn.lengthSq(),x=Math.abs(1-o*o),h,u,f,d;if(x>0)if(h=o*c-a,u=o*a-c,d=s*x,h>=0)if(u>=-d)if(u<=d){let _=1/x;h*=_,u*=_,f=h*(h+o*u+2*a)+u*(o*h+u+2*c)+l}else u=s,h=Math.max(0,-(o*u+a)),f=-h*h+u*(u+2*c)+l;else u=-s,h=Math.max(0,-(o*u+a)),f=-h*h+u*(u+2*c)+l;else u<=-d?(h=Math.max(0,-(-o*s+a)),u=h>0?-s:Math.min(Math.max(-s,-c),s),f=-h*h+u*(u+2*c)+l):u<=d?(h=0,u=Math.min(Math.max(-s,-c),s),f=u*(u+2*c)+l):(h=Math.max(0,-(o*s+a)),u=h>0?s:Math.min(Math.max(-s,-c),s),f=-h*h+u*(u+2*c)+l);else u=o>0?-s:s,h=Math.max(0,-(o*u+a)),f=-h*h+u*(u+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,h),r&&r.copy(Aa).addScaledVector(gs,u),f}intersectSphere(e,t){Fn.subVectors(e.center,this.origin);let i=Fn.dot(this.direction),r=Fn.dot(Fn)-i*i,s=e.radius*e.radius;if(r>s)return null;let o=Math.sqrt(s-r),a=i-o,c=i+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,r,s,o,a,c,l=1/this.direction.x,x=1/this.direction.y,h=1/this.direction.z,u=this.origin;return l>=0?(i=(e.min.x-u.x)*l,r=(e.max.x-u.x)*l):(i=(e.max.x-u.x)*l,r=(e.min.x-u.x)*l),x>=0?(s=(e.min.y-u.y)*x,o=(e.max.y-u.y)*x):(s=(e.max.y-u.y)*x,o=(e.min.y-u.y)*x),i>o||s>r||((s>i||isNaN(i))&&(i=s),(o<r||isNaN(r))&&(r=o),h>=0?(a=(e.min.z-u.z)*h,c=(e.max.z-u.z)*h):(a=(e.max.z-u.z)*h,c=(e.min.z-u.z)*h),i>c||a>r)||((a>i||i!==i)&&(i=a),(c<r||r!==r)&&(r=c),r<0)?null:this.at(i>=0?i:r,t)}intersectsBox(e){return this.intersectBox(e,Fn)!==null}intersectTriangle(e,t,i,r,s){Ca.subVectors(t,e),As.subVectors(i,e),va.crossVectors(Ca,As);let o=this.direction.dot(va),a;if(o>0){if(r)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Xn.subVectors(this.origin,e);let c=a*this.direction.dot(As.crossVectors(Xn,As));if(c<0)return null;let l=a*this.direction.dot(Ca.cross(Xn));if(l<0||c+l>o)return null;let x=-a*Xn.dot(va);return x<0?null:this.at(x/o,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},xt=class n{constructor(e,t,i,r,s,o,a,c,l,x,h,u,f,d,_,m){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,o,a,c,l,x,h,u,f,d,_,m)}set(e,t,i,r,s,o,a,c,l,x,h,u,f,d,_,m){let p=this.elements;return p[0]=e,p[4]=t,p[8]=i,p[12]=r,p[1]=s,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=x,p[10]=h,p[14]=u,p[3]=f,p[7]=d,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,i=e.elements,r=1/Yi.setFromMatrixColumn(e,0).length(),s=1/Yi.setFromMatrixColumn(e,1).length(),o=1/Yi.setFromMatrixColumn(e,2).length();return t[0]=i[0]*r,t[1]=i[1]*r,t[2]=i[2]*r,t[3]=0,t[4]=i[4]*s,t[5]=i[5]*s,t[6]=i[6]*s,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,r=e.y,s=e.z,o=Math.cos(i),a=Math.sin(i),c=Math.cos(r),l=Math.sin(r),x=Math.cos(s),h=Math.sin(s);if(e.order==="XYZ"){let u=o*x,f=o*h,d=a*x,_=a*h;t[0]=c*x,t[4]=-c*h,t[8]=l,t[1]=f+d*l,t[5]=u-_*l,t[9]=-a*c,t[2]=_-u*l,t[6]=d+f*l,t[10]=o*c}else if(e.order==="YXZ"){let u=c*x,f=c*h,d=l*x,_=l*h;t[0]=u+_*a,t[4]=d*a-f,t[8]=o*l,t[1]=o*h,t[5]=o*x,t[9]=-a,t[2]=f*a-d,t[6]=_+u*a,t[10]=o*c}else if(e.order==="ZXY"){let u=c*x,f=c*h,d=l*x,_=l*h;t[0]=u-_*a,t[4]=-o*h,t[8]=d+f*a,t[1]=f+d*a,t[5]=o*x,t[9]=_-u*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let u=o*x,f=o*h,d=a*x,_=a*h;t[0]=c*x,t[4]=d*l-f,t[8]=u*l+_,t[1]=c*h,t[5]=_*l+u,t[9]=f*l-d,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let u=o*c,f=o*l,d=a*c,_=a*l;t[0]=c*x,t[4]=_-u*h,t[8]=d*h+f,t[1]=h,t[5]=o*x,t[9]=-a*x,t[2]=-l*x,t[6]=f*h+d,t[10]=u-_*h}else if(e.order==="XZY"){let u=o*c,f=o*l,d=a*c,_=a*l;t[0]=c*x,t[4]=-h,t[8]=l*x,t[1]=u*h+_,t[5]=o*x,t[9]=f*h-d,t[2]=d*h-f,t[6]=a*x,t[10]=_*h+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(of,e,af)}lookAt(e,t,i){let r=this.elements;return Zt.subVectors(e,t),Zt.lengthSq()===0&&(Zt.z=1),Zt.normalize(),qn.crossVectors(i,Zt),qn.lengthSq()===0&&(Math.abs(i.z)===1?Zt.x+=1e-4:Zt.z+=1e-4,Zt.normalize(),qn.crossVectors(i,Zt)),qn.normalize(),Cs.crossVectors(Zt,qn),r[0]=qn.x,r[4]=Cs.x,r[8]=Zt.x,r[1]=qn.y,r[5]=Cs.y,r[9]=Zt.y,r[2]=qn.z,r[6]=Cs.z,r[10]=Zt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,r=t.elements,s=this.elements,o=i[0],a=i[4],c=i[8],l=i[12],x=i[1],h=i[5],u=i[9],f=i[13],d=i[2],_=i[6],m=i[10],p=i[14],C=i[3],E=i[7],A=i[11],y=i[15],B=r[0],M=r[4],w=r[8],k=r[12],g=r[1],D=r[5],L=r[9],I=r[13],O=r[2],z=r[6],v=r[10],P=r[14],R=r[3],H=r[7],K=r[11],$=r[15];return s[0]=o*B+a*g+c*O+l*R,s[4]=o*M+a*D+c*z+l*H,s[8]=o*w+a*L+c*v+l*K,s[12]=o*k+a*I+c*P+l*$,s[1]=x*B+h*g+u*O+f*R,s[5]=x*M+h*D+u*z+f*H,s[9]=x*w+h*L+u*v+f*K,s[13]=x*k+h*I+u*P+f*$,s[2]=d*B+_*g+m*O+p*R,s[6]=d*M+_*D+m*z+p*H,s[10]=d*w+_*L+m*v+p*K,s[14]=d*k+_*I+m*P+p*$,s[3]=C*B+E*g+A*O+y*R,s[7]=C*M+E*D+A*z+y*H,s[11]=C*w+E*L+A*v+y*K,s[15]=C*k+E*I+A*P+y*$,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],r=e[8],s=e[12],o=e[1],a=e[5],c=e[9],l=e[13],x=e[2],h=e[6],u=e[10],f=e[14],d=e[3],_=e[7],m=e[11],p=e[15];return d*(+s*c*h-r*l*h-s*a*u+i*l*u+r*a*f-i*c*f)+_*(+t*c*f-t*l*u+s*o*u-r*o*f+r*l*x-s*c*x)+m*(+t*l*h-t*a*f-s*o*h+i*o*f+s*a*x-i*l*x)+p*(-r*a*x-t*c*h+t*a*u+r*o*h-i*o*u+i*c*x)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],x=e[8],h=e[9],u=e[10],f=e[11],d=e[12],_=e[13],m=e[14],p=e[15],C=h*m*l-_*u*l+_*c*f-a*m*f-h*c*p+a*u*p,E=d*u*l-x*m*l-d*c*f+o*m*f+x*c*p-o*u*p,A=x*_*l-d*h*l+d*a*f-o*_*f-x*a*p+o*h*p,y=d*h*c-x*_*c-d*a*u+o*_*u+x*a*m-o*h*m,B=t*C+i*E+r*A+s*y;if(B===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let M=1/B;return e[0]=C*M,e[1]=(_*u*s-h*m*s-_*r*f+i*m*f+h*r*p-i*u*p)*M,e[2]=(a*m*s-_*c*s+_*r*l-i*m*l-a*r*p+i*c*p)*M,e[3]=(h*c*s-a*u*s-h*r*l+i*u*l+a*r*f-i*c*f)*M,e[4]=E*M,e[5]=(x*m*s-d*u*s+d*r*f-t*m*f-x*r*p+t*u*p)*M,e[6]=(d*c*s-o*m*s-d*r*l+t*m*l+o*r*p-t*c*p)*M,e[7]=(o*u*s-x*c*s+x*r*l-t*u*l-o*r*f+t*c*f)*M,e[8]=A*M,e[9]=(d*h*s-x*_*s-d*i*f+t*_*f+x*i*p-t*h*p)*M,e[10]=(o*_*s-d*a*s+d*i*l-t*_*l-o*i*p+t*a*p)*M,e[11]=(x*a*s-o*h*s-x*i*l+t*h*l+o*i*f-t*a*f)*M,e[12]=y*M,e[13]=(x*_*r-d*h*r+d*i*u-t*_*u-x*i*m+t*h*m)*M,e[14]=(d*a*r-o*_*r-d*i*c+t*_*c+o*i*m-t*a*m)*M,e[15]=(o*h*r-x*a*r+x*i*c-t*h*c-o*i*u+t*a*u)*M,this}scale(e){let t=this.elements,i=e.x,r=e.y,s=e.z;return t[0]*=i,t[4]*=r,t[8]*=s,t[1]*=i,t[5]*=r,t[9]*=s,t[2]*=i,t[6]*=r,t[10]*=s,t[3]*=i,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,r))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),r=Math.sin(t),s=1-i,o=e.x,a=e.y,c=e.z,l=s*o,x=s*a;return this.set(l*o+i,l*a-r*c,l*c+r*a,0,l*a+r*c,x*a+i,x*c-r*o,0,l*c-r*a,x*c+r*o,s*c*c+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,r,s,o){return this.set(1,i,s,0,e,1,o,0,t,r,1,0,0,0,0,1),this}compose(e,t,i){let r=this.elements,s=t._x,o=t._y,a=t._z,c=t._w,l=s+s,x=o+o,h=a+a,u=s*l,f=s*x,d=s*h,_=o*x,m=o*h,p=a*h,C=c*l,E=c*x,A=c*h,y=i.x,B=i.y,M=i.z;return r[0]=(1-(_+p))*y,r[1]=(f+A)*y,r[2]=(d-E)*y,r[3]=0,r[4]=(f-A)*B,r[5]=(1-(u+p))*B,r[6]=(m+C)*B,r[7]=0,r[8]=(d+E)*M,r[9]=(m-C)*M,r[10]=(1-(u+_))*M,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,i){let r=this.elements,s=Yi.set(r[0],r[1],r[2]).length(),o=Yi.set(r[4],r[5],r[6]).length(),a=Yi.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),e.x=r[12],e.y=r[13],e.z=r[14],pn.copy(this);let l=1/s,x=1/o,h=1/a;return pn.elements[0]*=l,pn.elements[1]*=l,pn.elements[2]*=l,pn.elements[4]*=x,pn.elements[5]*=x,pn.elements[6]*=x,pn.elements[8]*=h,pn.elements[9]*=h,pn.elements[10]*=h,t.setFromRotationMatrix(pn),i.x=s,i.y=o,i.z=a,this}makePerspective(e,t,i,r,s,o,a=kn){let c=this.elements,l=2*s/(t-e),x=2*s/(i-r),h=(t+e)/(t-e),u=(i+r)/(i-r),f,d;if(a===kn)f=-(o+s)/(o-s),d=-2*o*s/(o-s);else if(a===Ks)f=-o/(o-s),d=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=x,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=d,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,r,s,o,a=kn){let c=this.elements,l=1/(t-e),x=1/(i-r),h=1/(o-s),u=(t+e)*l,f=(i+r)*x,d,_;if(a===kn)d=(o+s)*h,_=-2*h;else if(a===Ks)d=s*h,_=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*x,c[9]=0,c[13]=-f,c[2]=0,c[6]=0,c[10]=_,c[14]=-d,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let r=0;r<16;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},Yi=new N,pn=new xt,of=new N(0,0,0),af=new N(1,1,1),qn=new N,Cs=new N,Zt=new N,ql=new xt,Yl=new an,jt=class n{constructor(e=0,t=0,i=0,r=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,r=this._order){return this._x=e,this._y=t,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let r=e.elements,s=r[0],o=r[4],a=r[8],c=r[1],l=r[5],x=r[9],h=r[2],u=r[6],f=r[10];switch(t){case"XYZ":this._y=Math.asin(Tt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-x,f),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Tt(x,-1,1)),Math.abs(x)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,s),this._z=0);break;case"ZXY":this._x=Math.asin(Tt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-Tt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Tt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-x,l),this._y=Math.atan2(-h,s)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Tt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-x,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return ql.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ql,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Yl.setFromEuler(this),this.setFromQuaternion(Yl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};jt.DEFAULT_ORDER="XYZ";var Qs=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},cf=0,Zl=new N,Zi=new an,wn=new xt,vs=new N,Tr=new N,lf=new N,xf=new an,Kl=new N(1,0,0),$l=new N(0,1,0),Jl=new N(0,0,1),jl={type:"added"},uf={type:"removed"},Ki={type:"childadded",child:null},_a={type:"childremoved",child:null},Ot=class n extends Qn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:cf++}),this.uuid=mr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new N,t=new jt,i=new an,r=new N(1,1,1);function s(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(s),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new xt},normalMatrix:{value:new Ge}}),this.matrix=new xt,this.matrixWorld=new xt,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Qs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Zi.setFromAxisAngle(e,t),this.quaternion.multiply(Zi),this}rotateOnWorldAxis(e,t){return Zi.setFromAxisAngle(e,t),this.quaternion.premultiply(Zi),this}rotateX(e){return this.rotateOnAxis(Kl,e)}rotateY(e){return this.rotateOnAxis($l,e)}rotateZ(e){return this.rotateOnAxis(Jl,e)}translateOnAxis(e,t){return Zl.copy(e).applyQuaternion(this.quaternion),this.position.add(Zl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Kl,e)}translateY(e){return this.translateOnAxis($l,e)}translateZ(e){return this.translateOnAxis(Jl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(wn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?vs.copy(e):vs.set(e,t,i);let r=this.parent;this.updateWorldMatrix(!0,!1),Tr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?wn.lookAt(Tr,vs,this.up):wn.lookAt(vs,Tr,this.up),this.quaternion.setFromRotationMatrix(wn),r&&(wn.extractRotation(r.matrixWorld),Zi.setFromRotationMatrix(wn),this.quaternion.premultiply(Zi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(jl),Ki.child=e,this.dispatchEvent(Ki),Ki.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(uf),_a.child=e,this.dispatchEvent(_a),_a.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),wn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),wn.multiply(e.parent.matrixWorld)),e.applyMatrix4(wn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(jl),Ki.child=e,this.dispatchEvent(Ki),Ki.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,r=this.children.length;i<r;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Tr,e,lf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Tr,xf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function s(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,x=c.length;l<x;l++){let h=c[l];s(e.shapes,h)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(s(e.materials,this.material[c]));r.material=a}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let a=0;a<this.children.length;a++)r.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];r.animations.push(s(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),x=o(e.images),h=o(e.shapes),u=o(e.skeletons),f=o(e.animations),d=o(e.nodes);a.length>0&&(i.geometries=a),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),x.length>0&&(i.images=x),h.length>0&&(i.shapes=h),u.length>0&&(i.skeletons=u),f.length>0&&(i.animations=f),d.length>0&&(i.nodes=d)}return i.object=r,i;function o(a){let c=[];for(let l in a){let x=a[l];delete x.metadata,c.push(x)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let r=e.children[i];this.add(r.clone())}return this}};Ot.DEFAULT_UP=new N(0,1,0);Ot.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ot.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var mn=new N,Sn=new N,ya=new N,Tn=new N,$i=new N,Ji=new N,Ql=new N,Ba=new N,Ma=new N,Da=new N,ba=new pt,Fa=new pt,wa=new pt,vi=class n{constructor(e=new N,t=new N,i=new N){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,r){r.subVectors(i,t),mn.subVectors(e,t),r.cross(mn);let s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,i,r,s){mn.subVectors(r,t),Sn.subVectors(i,t),ya.subVectors(e,t);let o=mn.dot(mn),a=mn.dot(Sn),c=mn.dot(ya),l=Sn.dot(Sn),x=Sn.dot(ya),h=o*l-a*a;if(h===0)return s.set(0,0,0),null;let u=1/h,f=(l*c-a*x)*u,d=(o*x-a*c)*u;return s.set(1-f-d,d,f)}static containsPoint(e,t,i,r){return this.getBarycoord(e,t,i,r,Tn)===null?!1:Tn.x>=0&&Tn.y>=0&&Tn.x+Tn.y<=1}static getInterpolation(e,t,i,r,s,o,a,c){return this.getBarycoord(e,t,i,r,Tn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,Tn.x),c.addScaledVector(o,Tn.y),c.addScaledVector(a,Tn.z),c)}static getInterpolatedAttribute(e,t,i,r,s,o){return ba.setScalar(0),Fa.setScalar(0),wa.setScalar(0),ba.fromBufferAttribute(e,t),Fa.fromBufferAttribute(e,i),wa.fromBufferAttribute(e,r),o.setScalar(0),o.addScaledVector(ba,s.x),o.addScaledVector(Fa,s.y),o.addScaledVector(wa,s.z),o}static isFrontFacing(e,t,i,r){return mn.subVectors(i,t),Sn.subVectors(e,t),mn.cross(Sn).dot(r)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,r){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,i,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return mn.subVectors(this.c,this.b),Sn.subVectors(this.a,this.b),mn.cross(Sn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,r,s){return n.getInterpolation(e,this.a,this.b,this.c,t,i,r,s)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,r=this.b,s=this.c,o,a;$i.subVectors(r,i),Ji.subVectors(s,i),Ba.subVectors(e,i);let c=$i.dot(Ba),l=Ji.dot(Ba);if(c<=0&&l<=0)return t.copy(i);Ma.subVectors(e,r);let x=$i.dot(Ma),h=Ji.dot(Ma);if(x>=0&&h<=x)return t.copy(r);let u=c*h-x*l;if(u<=0&&c>=0&&x<=0)return o=c/(c-x),t.copy(i).addScaledVector($i,o);Da.subVectors(e,s);let f=$i.dot(Da),d=Ji.dot(Da);if(d>=0&&f<=d)return t.copy(s);let _=f*l-c*d;if(_<=0&&l>=0&&d<=0)return a=l/(l-d),t.copy(i).addScaledVector(Ji,a);let m=x*d-f*h;if(m<=0&&h-x>=0&&f-d>=0)return Ql.subVectors(s,r),a=(h-x)/(h-x+(f-d)),t.copy(r).addScaledVector(Ql,a);let p=1/(m+_+u);return o=_*p,a=u*p,t.copy(i).addScaledVector($i,o).addScaledVector(Ji,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Zx={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Yn={h:0,s:0,l:0},_s={h:0,s:0,l:0};function Sa(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Ve=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Gt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Je.toWorkingColorSpace(this,t),this}setRGB(e,t,i,r=Je.workingColorSpace){return this.r=e,this.g=t,this.b=i,Je.toWorkingColorSpace(this,r),this}setHSL(e,t,i,r=Je.workingColorSpace){if(e=$d(e,1),t=Tt(t,0,1),i=Tt(i,0,1),t===0)this.r=this.g=this.b=i;else{let s=i<=.5?i*(1+t):i+t-i*t,o=2*i-s;this.r=Sa(o,s,e+1/3),this.g=Sa(o,s,e),this.b=Sa(o,s,e-1/3)}return Je.toWorkingColorSpace(this,r),this}setStyle(e,t=Gt){function i(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,o=r[1],a=r[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=r[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Gt){let i=Zx[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=or(e.r),this.g=or(e.g),this.b=or(e.b),this}copyLinearToSRGB(e){return this.r=fa(e.r),this.g=fa(e.g),this.b=fa(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Gt){return Je.fromWorkingColorSpace(It.copy(this),e),Math.round(Tt(It.r*255,0,255))*65536+Math.round(Tt(It.g*255,0,255))*256+Math.round(Tt(It.b*255,0,255))}getHexString(e=Gt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Je.workingColorSpace){Je.fromWorkingColorSpace(It.copy(this),t);let i=It.r,r=It.g,s=It.b,o=Math.max(i,r,s),a=Math.min(i,r,s),c,l,x=(a+o)/2;if(a===o)c=0,l=0;else{let h=o-a;switch(l=x<=.5?h/(o+a):h/(2-o-a),o){case i:c=(r-s)/h+(r<s?6:0);break;case r:c=(s-i)/h+2;break;case s:c=(i-r)/h+4;break}c/=6}return e.h=c,e.s=l,e.l=x,e}getRGB(e,t=Je.workingColorSpace){return Je.fromWorkingColorSpace(It.copy(this),t),e.r=It.r,e.g=It.g,e.b=It.b,e}getStyle(e=Gt){Je.fromWorkingColorSpace(It.copy(this),e);let t=It.r,i=It.g,r=It.b;return e!==Gt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(e,t,i){return this.getHSL(Yn),this.setHSL(Yn.h+e,Yn.s+t,Yn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Yn),e.getHSL(_s);let i=ha(Yn.h,_s.h,t),r=ha(Yn.s,_s.s,t),s=ha(Yn.l,_s.l,t);return this.setHSL(i,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*i+s[6]*r,this.g=s[1]*t+s[4]*i+s[7]*r,this.b=s[2]*t+s[5]*i+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},It=new Ve;Ve.NAMES=Zx;var hf=0,ei=class extends Qn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:hf++}),this.uuid=mr(),this.name="",this.type="Material",this.blending=rr,this.side=jn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Wa,this.blendDst=Xa,this.blendEquation=Ci,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ve(0,0,0),this.blendAlpha=0,this.depthFunc=cr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ol,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Hi,this.stencilZFail=Hi,this.stencilZPass=Hi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==rr&&(i.blending=this.blending),this.side!==jn&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Wa&&(i.blendSrc=this.blendSrc),this.blendDst!==Xa&&(i.blendDst=this.blendDst),this.blendEquation!==Ci&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==cr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ol&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Hi&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Hi&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Hi&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){let o=[];for(let a in s){let c=s[a];delete c.metadata,o.push(c)}return o}if(t){let s=r(e.textures),o=r(e.images);s.length>0&&(i.textures=s),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let r=t.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=t[s].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},cn=class extends ei{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ve(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new jt,this.combine=Mo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var vt=new N,ys=new Ee,yt=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=zl,this.updateRanges=[],this.gpuType=Ln,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[i+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)ys.fromBufferAttribute(this,t),ys.applyMatrix3(e),this.setXY(t,ys.x,ys.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)vt.fromBufferAttribute(this,t),vt.applyMatrix3(e),this.setXYZ(t,vt.x,vt.y,vt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)vt.fromBufferAttribute(this,t),vt.applyMatrix4(e),this.setXYZ(t,vt.x,vt.y,vt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)vt.fromBufferAttribute(this,t),vt.applyNormalMatrix(e),this.setXYZ(t,vt.x,vt.y,vt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)vt.fromBufferAttribute(this,t),vt.transformDirection(e),this.setXYZ(t,vt.x,vt.y,vt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=br(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Ht(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=br(t,this.array)),t}setX(e,t){return this.normalized&&(t=Ht(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=br(t,this.array)),t}setY(e,t){return this.normalized&&(t=Ht(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=br(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Ht(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=br(t,this.array)),t}setW(e,t){return this.normalized&&(t=Ht(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Ht(t,this.array),i=Ht(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,r){return e*=this.itemSize,this.normalized&&(t=Ht(t,this.array),i=Ht(i,this.array),r=Ht(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this}setXYZW(e,t,i,r,s){return e*=this.itemSize,this.normalized&&(t=Ht(t,this.array),i=Ht(i,this.array),r=Ht(r,this.array),s=Ht(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==zl&&(e.usage=this.usage),e}};var eo=class extends yt{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var to=class extends yt{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var ut=class extends yt{constructor(e,t,i){super(new Float32Array(e),t,i)}},df=0,sn=new xt,Ta=new Ot,ji=new N,Kt=new Di,Pr=new Di,Dt=new N,Lt=class n extends Qn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:df++}),this.uuid=mr(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Yx(e)?to:eo)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let s=new Ge().getNormalMatrix(e);i.applyNormalMatrix(s),i.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return sn.makeRotationFromQuaternion(e),this.applyMatrix4(sn),this}rotateX(e){return sn.makeRotationX(e),this.applyMatrix4(sn),this}rotateY(e){return sn.makeRotationY(e),this.applyMatrix4(sn),this}rotateZ(e){return sn.makeRotationZ(e),this.applyMatrix4(sn),this}translate(e,t,i){return sn.makeTranslation(e,t,i),this.applyMatrix4(sn),this}scale(e,t,i){return sn.makeScale(e,t,i),this.applyMatrix4(sn),this}lookAt(e){return Ta.lookAt(e),Ta.updateMatrix(),this.applyMatrix4(Ta.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ji).negate(),this.translate(ji.x,ji.y,ji.z),this}setFromPoints(e){let t=[];for(let i=0,r=e.length;i<r;i++){let s=e[i];t.push(s.x,s.y,s.z||0)}return this.setAttribute("position",new ut(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Di);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,r=t.length;i<r;i++){let s=t[i];Kt.setFromBufferAttribute(s),this.morphTargetsRelative?(Dt.addVectors(this.boundingBox.min,Kt.min),this.boundingBox.expandByPoint(Dt),Dt.addVectors(this.boundingBox.max,Kt.max),this.boundingBox.expandByPoint(Dt)):(this.boundingBox.expandByPoint(Kt.min),this.boundingBox.expandByPoint(Kt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new zr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(e){let i=this.boundingSphere.center;if(Kt.setFromBufferAttribute(e),t)for(let s=0,o=t.length;s<o;s++){let a=t[s];Pr.setFromBufferAttribute(a),this.morphTargetsRelative?(Dt.addVectors(Kt.min,Pr.min),Kt.expandByPoint(Dt),Dt.addVectors(Kt.max,Pr.max),Kt.expandByPoint(Dt)):(Kt.expandByPoint(Pr.min),Kt.expandByPoint(Pr.max))}Kt.getCenter(i);let r=0;for(let s=0,o=e.count;s<o;s++)Dt.fromBufferAttribute(e,s),r=Math.max(r,i.distanceToSquared(Dt));if(t)for(let s=0,o=t.length;s<o;s++){let a=t[s],c=this.morphTargetsRelative;for(let l=0,x=a.count;l<x;l++)Dt.fromBufferAttribute(a,l),c&&(ji.fromBufferAttribute(e,l),Dt.add(ji)),r=Math.max(r,i.distanceToSquared(Dt))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,r=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new yt(new Float32Array(4*i.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let w=0;w<i.count;w++)a[w]=new N,c[w]=new N;let l=new N,x=new N,h=new N,u=new Ee,f=new Ee,d=new Ee,_=new N,m=new N;function p(w,k,g){l.fromBufferAttribute(i,w),x.fromBufferAttribute(i,k),h.fromBufferAttribute(i,g),u.fromBufferAttribute(s,w),f.fromBufferAttribute(s,k),d.fromBufferAttribute(s,g),x.sub(l),h.sub(l),f.sub(u),d.sub(u);let D=1/(f.x*d.y-d.x*f.y);isFinite(D)&&(_.copy(x).multiplyScalar(d.y).addScaledVector(h,-f.y).multiplyScalar(D),m.copy(h).multiplyScalar(f.x).addScaledVector(x,-d.x).multiplyScalar(D),a[w].add(_),a[k].add(_),a[g].add(_),c[w].add(m),c[k].add(m),c[g].add(m))}let C=this.groups;C.length===0&&(C=[{start:0,count:e.count}]);for(let w=0,k=C.length;w<k;++w){let g=C[w],D=g.start,L=g.count;for(let I=D,O=D+L;I<O;I+=3)p(e.getX(I+0),e.getX(I+1),e.getX(I+2))}let E=new N,A=new N,y=new N,B=new N;function M(w){y.fromBufferAttribute(r,w),B.copy(y);let k=a[w];E.copy(k),E.sub(y.multiplyScalar(y.dot(k))).normalize(),A.crossVectors(B,k);let D=A.dot(c[w])<0?-1:1;o.setXYZW(w,E.x,E.y,E.z,D)}for(let w=0,k=C.length;w<k;++w){let g=C[w],D=g.start,L=g.count;for(let I=D,O=D+L;I<O;I+=3)M(e.getX(I+0)),M(e.getX(I+1)),M(e.getX(I+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new yt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let u=0,f=i.count;u<f;u++)i.setXYZ(u,0,0,0);let r=new N,s=new N,o=new N,a=new N,c=new N,l=new N,x=new N,h=new N;if(e)for(let u=0,f=e.count;u<f;u+=3){let d=e.getX(u+0),_=e.getX(u+1),m=e.getX(u+2);r.fromBufferAttribute(t,d),s.fromBufferAttribute(t,_),o.fromBufferAttribute(t,m),x.subVectors(o,s),h.subVectors(r,s),x.cross(h),a.fromBufferAttribute(i,d),c.fromBufferAttribute(i,_),l.fromBufferAttribute(i,m),a.add(x),c.add(x),l.add(x),i.setXYZ(d,a.x,a.y,a.z),i.setXYZ(_,c.x,c.y,c.z),i.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,f=t.count;u<f;u+=3)r.fromBufferAttribute(t,u+0),s.fromBufferAttribute(t,u+1),o.fromBufferAttribute(t,u+2),x.subVectors(o,s),h.subVectors(r,s),x.cross(h),i.setXYZ(u+0,x.x,x.y,x.z),i.setXYZ(u+1,x.x,x.y,x.z),i.setXYZ(u+2,x.x,x.y,x.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Dt.fromBufferAttribute(e,t),Dt.normalize(),e.setXYZ(t,Dt.x,Dt.y,Dt.z)}toNonIndexed(){function e(a,c){let l=a.array,x=a.itemSize,h=a.normalized,u=new l.constructor(c.length*x),f=0,d=0;for(let _=0,m=c.length;_<m;_++){a.isInterleavedBufferAttribute?f=c[_]*a.data.stride+a.offset:f=c[_]*x;for(let p=0;p<x;p++)u[d++]=l[f++]}return new yt(u,x,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,r=this.attributes;for(let a in r){let c=r[a],l=e(c,i);t.setAttribute(a,l)}let s=this.morphAttributes;for(let a in s){let c=[],l=s[a];for(let x=0,h=l.length;x<h;x++){let u=l[x],f=e(u,i);c.push(f)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let c in i){let l=i[c];e.data.attributes[c]=l.toJSON(e.data)}let r={},s=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],x=[];for(let h=0,u=l.length;h<u;h++){let f=l[h];x.push(f.toJSON(e.data))}x.length>0&&(r[c]=x,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone(t));let r=e.attributes;for(let l in r){let x=r[l];this.setAttribute(l,x.clone(t))}let s=e.morphAttributes;for(let l in s){let x=[],h=s[l];for(let u=0,f=h.length;u<f;u++)x.push(h[u].clone(t));this.morphAttributes[l]=x}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,x=o.length;l<x;l++){let h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},ex=new xt,pi=new R0,Bs=new zr,tx=new N,Ms=new N,Ds=new N,bs=new N,Pa=new N,Fs=new N,nx=new N,ws=new N,lt=class extends Ot{constructor(e=new Lt,t=new cn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(e,t){let i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,o=i.morphTargetsRelative;t.fromBufferAttribute(r,e);let a=this.morphTargetInfluences;if(s&&a){Fs.set(0,0,0);for(let c=0,l=s.length;c<l;c++){let x=a[c],h=s[c];x!==0&&(Pa.fromBufferAttribute(h,e),o?Fs.addScaledVector(Pa,x):Fs.addScaledVector(Pa.sub(t),x))}t.add(Fs)}return t}raycast(e,t){let i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Bs.copy(i.boundingSphere),Bs.applyMatrix4(s),pi.copy(e.ray).recast(e.near),!(Bs.containsPoint(pi.origin)===!1&&(pi.intersectSphere(Bs,tx)===null||pi.origin.distanceToSquared(tx)>(e.far-e.near)**2))&&(ex.copy(s).invert(),pi.copy(e.ray).applyMatrix4(ex),!(i.boundingBox!==null&&pi.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,pi)))}_computeIntersections(e,t,i){let r,s=this.geometry,o=this.material,a=s.index,c=s.attributes.position,l=s.attributes.uv,x=s.attributes.uv1,h=s.attributes.normal,u=s.groups,f=s.drawRange;if(a!==null)if(Array.isArray(o))for(let d=0,_=u.length;d<_;d++){let m=u[d],p=o[m.materialIndex],C=Math.max(m.start,f.start),E=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let A=C,y=E;A<y;A+=3){let B=a.getX(A),M=a.getX(A+1),w=a.getX(A+2);r=Ss(this,p,e,i,l,x,h,B,M,w),r&&(r.faceIndex=Math.floor(A/3),r.face.materialIndex=m.materialIndex,t.push(r))}}else{let d=Math.max(0,f.start),_=Math.min(a.count,f.start+f.count);for(let m=d,p=_;m<p;m+=3){let C=a.getX(m),E=a.getX(m+1),A=a.getX(m+2);r=Ss(this,o,e,i,l,x,h,C,E,A),r&&(r.faceIndex=Math.floor(m/3),t.push(r))}}else if(c!==void 0)if(Array.isArray(o))for(let d=0,_=u.length;d<_;d++){let m=u[d],p=o[m.materialIndex],C=Math.max(m.start,f.start),E=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let A=C,y=E;A<y;A+=3){let B=A,M=A+1,w=A+2;r=Ss(this,p,e,i,l,x,h,B,M,w),r&&(r.faceIndex=Math.floor(A/3),r.face.materialIndex=m.materialIndex,t.push(r))}}else{let d=Math.max(0,f.start),_=Math.min(c.count,f.start+f.count);for(let m=d,p=_;m<p;m+=3){let C=m,E=m+1,A=m+2;r=Ss(this,o,e,i,l,x,h,C,E,A),r&&(r.faceIndex=Math.floor(m/3),t.push(r))}}}};function ff(n,e,t,i,r,s,o,a){let c;if(e.side===Wt?c=i.intersectTriangle(o,s,r,!0,a):c=i.intersectTriangle(r,s,o,e.side===jn,a),c===null)return null;ws.copy(a),ws.applyMatrix4(n.matrixWorld);let l=t.ray.origin.distanceTo(ws);return l<t.near||l>t.far?null:{distance:l,point:ws.clone(),object:n}}function Ss(n,e,t,i,r,s,o,a,c,l){n.getVertexPosition(a,Ms),n.getVertexPosition(c,Ds),n.getVertexPosition(l,bs);let x=ff(n,e,t,i,Ms,Ds,bs,nx);if(x){let h=new N;vi.getBarycoord(nx,Ms,Ds,bs,h),r&&(x.uv=vi.getInterpolatedAttribute(r,a,c,l,h,new Ee)),s&&(x.uv1=vi.getInterpolatedAttribute(s,a,c,l,h,new Ee)),o&&(x.normal=vi.getInterpolatedAttribute(o,a,c,l,h,new N),x.normal.dot(i.direction)>0&&x.normal.multiplyScalar(-1));let u={a,b:c,c:l,normal:new N,materialIndex:0};vi.getNormal(Ms,Ds,bs,u.normal),x.face=u,x.barycoord=h}return x}var An=class n extends Lt{constructor(e=1,t=1,i=1,r=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:r,heightSegments:s,depthSegments:o};let a=this;r=Math.floor(r),s=Math.floor(s),o=Math.floor(o);let c=[],l=[],x=[],h=[],u=0,f=0;d("z","y","x",-1,-1,i,t,e,o,s,0),d("z","y","x",1,-1,i,t,-e,o,s,1),d("x","z","y",1,1,e,i,t,r,o,2),d("x","z","y",1,-1,e,i,-t,r,o,3),d("x","y","z",1,-1,e,t,i,r,s,4),d("x","y","z",-1,-1,e,t,-i,r,s,5),this.setIndex(c),this.setAttribute("position",new ut(l,3)),this.setAttribute("normal",new ut(x,3)),this.setAttribute("uv",new ut(h,2));function d(_,m,p,C,E,A,y,B,M,w,k){let g=A/M,D=y/w,L=A/2,I=y/2,O=B/2,z=M+1,v=w+1,P=0,R=0,H=new N;for(let K=0;K<v;K++){let $=K*D-I;for(let ie=0;ie<z;ie++){let ee=ie*g-L;H[_]=ee*C,H[m]=$*E,H[p]=O,l.push(H.x,H.y,H.z),H[_]=0,H[m]=0,H[p]=B>0?1:-1,x.push(H.x,H.y,H.z),h.push(ie/M),h.push(1-K/w),P+=1}}for(let K=0;K<w;K++)for(let $=0;$<M;$++){let ie=u+$+z*K,ee=u+$+z*(K+1),U=u+($+1)+z*(K+1),X=u+($+1)+z*K;c.push(ie,ee,X),c.push(ee,U,X),R+=6}a.addGroup(f,R,k),f+=R,u+=P}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function dr(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let r=n[t][i];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=r.clone():Array.isArray(r)?e[t][i]=r.slice():e[t][i]=r}}return e}function Nt(n){let e={};for(let t=0;t<n.length;t++){let i=dr(n[t]);for(let r in i)e[r]=i[r]}return e}function pf(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Kx(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Je.workingColorSpace}var mf={clone:dr,merge:Nt},Ef=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,gf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,_n=class extends ei{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ef,this.fragmentShader=gf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=dr(e.uniforms),this.uniformsGroups=pf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let r in this.uniforms){let o=this.uniforms[r].value;o&&o.isTexture?t.uniforms[r]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[r]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[r]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[r]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[r]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[r]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[r]={type:"m4",value:o.toArray()}:t.uniforms[r]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},no=class extends Ot{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new xt,this.projectionMatrix=new xt,this.projectionMatrixInverse=new xt,this.coordinateSystem=kn}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Zn=new N,ix=new Ee,rx=new Ee,Ut=class extends no{constructor(e=50,t=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=w0*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ua*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return w0*2*Math.atan(Math.tan(ua*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Zn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Zn.x,Zn.y).multiplyScalar(-e/Zn.z),Zn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Zn.x,Zn.y).multiplyScalar(-e/Zn.z)}getViewSize(e,t){return this.getViewBounds(e,ix,rx),t.subVectors(rx,ix)}setViewOffset(e,t,i,r,s,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ua*.5*this.fov)/this.zoom,i=2*t,r=this.aspect*i,s=-.5*r,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;s+=o.offsetX*r/c,t-=o.offsetY*i/l,r*=o.width/c,i*=o.height/l}let a=this.filmOffset;a!==0&&(s+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-i,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Qi=-90,er=1,I0=class extends Ot{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Ut(Qi,er,e,t);r.layers=this.layers,this.add(r);let s=new Ut(Qi,er,e,t);s.layers=this.layers,this.add(s);let o=new Ut(Qi,er,e,t);o.layers=this.layers,this.add(o);let a=new Ut(Qi,er,e,t);a.layers=this.layers,this.add(a);let c=new Ut(Qi,er,e,t);c.layers=this.layers,this.add(c);let l=new Ut(Qi,er,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,r,s,o,a,c]=t;for(let l of t)this.remove(l);if(e===kn)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Ks)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,o,a,c,l,x]=this.children,h=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),d=e.xr.enabled;e.xr.enabled=!1;let _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,r),e.render(t,s),e.setRenderTarget(i,1,r),e.render(t,o),e.setRenderTarget(i,2,r),e.render(t,a),e.setRenderTarget(i,3,r),e.render(t,c),e.setRenderTarget(i,4,r),e.render(t,l),i.texture.generateMipmaps=_,e.setRenderTarget(i,5,r),e.render(t,x),e.setRenderTarget(h,u,f),e.xr.enabled=d,i.texture.needsPMREMUpdate=!0}},io=class extends Jt{constructor(e,t,i,r,s,o,a,c,l,x){e=e!==void 0?e:[],t=t!==void 0?t:lr,super(e,t,i,r,s,o,a,c,l,x),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},L0=class extends Un{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},r=[i,i,i,i,i,i];this.texture=new io(r,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:En}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new An(5,5,5),s=new _n({name:"CubemapFromEquirect",uniforms:dr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Wt,blending:$n});s.uniforms.tEquirect.value=t;let o=new lt(r,s),a=t.minFilter;return t.minFilter===Bi&&(t.minFilter=En),new I0(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t,i,r){let s=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,r);e.setRenderTarget(s)}},Ra=new N,Af=new N,Cf=new Ge,Rn=class{constructor(e=new N(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,r){return this.normal.set(e,t,i),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let r=Ra.subVectors(i,t).cross(Af.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(Ra),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let s=-(e.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:t.copy(e.start).addScaledVector(i,s)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Cf.getNormalMatrix(e),r=this.coplanarPoint(Ra).applyMatrix4(e),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},mi=new zr,Ts=new N,Vr=class{constructor(e=new Rn,t=new Rn,i=new Rn,r=new Rn,s=new Rn,o=new Rn){this.planes=[e,t,i,r,s,o]}set(e,t,i,r,s,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(r),a[4].copy(s),a[5].copy(o),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=kn){let i=this.planes,r=e.elements,s=r[0],o=r[1],a=r[2],c=r[3],l=r[4],x=r[5],h=r[6],u=r[7],f=r[8],d=r[9],_=r[10],m=r[11],p=r[12],C=r[13],E=r[14],A=r[15];if(i[0].setComponents(c-s,u-l,m-f,A-p).normalize(),i[1].setComponents(c+s,u+l,m+f,A+p).normalize(),i[2].setComponents(c+o,u+x,m+d,A+C).normalize(),i[3].setComponents(c-o,u-x,m-d,A-C).normalize(),i[4].setComponents(c-a,u-h,m-_,A-E).normalize(),t===kn)i[5].setComponents(c+a,u+h,m+_,A+E).normalize();else if(t===Ks)i[5].setComponents(a,h,_,E).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),mi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),mi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(mi)}intersectsSprite(e){return mi.center.set(0,0,0),mi.radius=.7071067811865476,mi.applyMatrix4(e.matrixWorld),this.intersectsSphere(mi)}intersectsSphere(e){let t=this.planes,i=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let r=t[i];if(Ts.x=r.normal.x>0?e.max.x:e.min.x,Ts.y=r.normal.y>0?e.max.y:e.min.y,Ts.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Ts)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function $x(){let n=null,e=!1,t=null,i=null;function r(s,o){t(s,o),i=n.requestAnimationFrame(r)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(r),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){n=s}}}function vf(n){let e=new WeakMap;function t(a,c){let l=a.array,x=a.usage,h=l.byteLength,u=n.createBuffer();n.bindBuffer(c,u),n.bufferData(c,l,x),a.onUploadCallback();let f;if(l instanceof Float32Array)f=n.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=n.SHORT;else if(l instanceof Uint32Array)f=n.UNSIGNED_INT;else if(l instanceof Int32Array)f=n.INT;else if(l instanceof Int8Array)f=n.BYTE;else if(l instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:h}}function i(a,c,l){let x=c.array,h=c.updateRanges;if(n.bindBuffer(l,a),h.length===0)n.bufferSubData(l,0,x);else{h.sort((f,d)=>f.start-d.start);let u=0;for(let f=1;f<h.length;f++){let d=h[u],_=h[f];_.start<=d.start+d.count+1?d.count=Math.max(d.count,_.start+_.count-d.start):(++u,h[u]=_)}h.length=u+1;for(let f=0,d=h.length;f<d;f++){let _=h[f];n.bufferSubData(l,_.start*x.BYTES_PER_ELEMENT,x,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function r(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=e.get(a);c&&(n.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let x=e.get(a);(!x||x.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,a,c),l.version=a.version}}return{get:r,remove:s,update:o}}var Xt=class n extends Lt{constructor(e=1,t=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:r};let s=e/2,o=t/2,a=Math.floor(i),c=Math.floor(r),l=a+1,x=c+1,h=e/a,u=t/c,f=[],d=[],_=[],m=[];for(let p=0;p<x;p++){let C=p*u-o;for(let E=0;E<l;E++){let A=E*h-s;d.push(A,-C,0),_.push(0,0,1),m.push(E/a),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let C=0;C<a;C++){let E=C+l*p,A=C+l*(p+1),y=C+1+l*(p+1),B=C+1+l*p;f.push(E,A,B),f.push(A,y,B)}this.setIndex(f),this.setAttribute("position",new ut(d,3)),this.setAttribute("normal",new ut(_,3)),this.setAttribute("uv",new ut(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},_f=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,yf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Bf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Mf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Df=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,bf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Ff=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,wf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Sf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Tf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Pf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Rf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,If=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Lf=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,kf=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Nf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Uf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Of=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,zf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Vf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Hf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Gf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Wf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Xf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,qf=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Yf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Zf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Kf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,$f=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Jf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,jf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Qf=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ep=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,tp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,np=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,ip=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,rp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,sp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,op=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ap=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,cp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,lp=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,xp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,up=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,hp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,dp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,fp=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,pp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,mp=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ep=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,gp=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ap=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Cp=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,vp=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,_p=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,yp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Bp=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Mp=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Dp=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,bp=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Fp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,wp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Sp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Tp=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Pp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Rp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Ip=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Lp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,kp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Np=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Up=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Op=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,zp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Vp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Hp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Gp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Wp=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Xp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,qp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Yp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Zp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Kp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,$p=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Jp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,jp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Qp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,em=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,tm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,nm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,im=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,rm=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,sm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,om=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,am=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,cm=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,lm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,xm=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,um=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,hm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,dm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,fm=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,pm=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,mm=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Em=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,gm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Am=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Cm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,vm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,_m=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ym=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Bm=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Mm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Dm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Fm=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,wm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Sm=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Tm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Pm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Rm=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Im=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Lm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,km=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Nm=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Um=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Om=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,zm=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Vm=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Hm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Gm=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Wm=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Xm=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,qm=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ym=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Zm=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Km=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,$m=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Jm=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,jm=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Qm=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,eE=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,He={alphahash_fragment:_f,alphahash_pars_fragment:yf,alphamap_fragment:Bf,alphamap_pars_fragment:Mf,alphatest_fragment:Df,alphatest_pars_fragment:bf,aomap_fragment:Ff,aomap_pars_fragment:wf,batching_pars_vertex:Sf,batching_vertex:Tf,begin_vertex:Pf,beginnormal_vertex:Rf,bsdfs:If,iridescence_fragment:Lf,bumpmap_pars_fragment:kf,clipping_planes_fragment:Nf,clipping_planes_pars_fragment:Uf,clipping_planes_pars_vertex:Of,clipping_planes_vertex:zf,color_fragment:Vf,color_pars_fragment:Hf,color_pars_vertex:Gf,color_vertex:Wf,common:Xf,cube_uv_reflection_fragment:qf,defaultnormal_vertex:Yf,displacementmap_pars_vertex:Zf,displacementmap_vertex:Kf,emissivemap_fragment:$f,emissivemap_pars_fragment:Jf,colorspace_fragment:jf,colorspace_pars_fragment:Qf,envmap_fragment:ep,envmap_common_pars_fragment:tp,envmap_pars_fragment:np,envmap_pars_vertex:ip,envmap_physical_pars_fragment:fp,envmap_vertex:rp,fog_vertex:sp,fog_pars_vertex:op,fog_fragment:ap,fog_pars_fragment:cp,gradientmap_pars_fragment:lp,lightmap_pars_fragment:xp,lights_lambert_fragment:up,lights_lambert_pars_fragment:hp,lights_pars_begin:dp,lights_toon_fragment:pp,lights_toon_pars_fragment:mp,lights_phong_fragment:Ep,lights_phong_pars_fragment:gp,lights_physical_fragment:Ap,lights_physical_pars_fragment:Cp,lights_fragment_begin:vp,lights_fragment_maps:_p,lights_fragment_end:yp,logdepthbuf_fragment:Bp,logdepthbuf_pars_fragment:Mp,logdepthbuf_pars_vertex:Dp,logdepthbuf_vertex:bp,map_fragment:Fp,map_pars_fragment:wp,map_particle_fragment:Sp,map_particle_pars_fragment:Tp,metalnessmap_fragment:Pp,metalnessmap_pars_fragment:Rp,morphinstance_vertex:Ip,morphcolor_vertex:Lp,morphnormal_vertex:kp,morphtarget_pars_vertex:Np,morphtarget_vertex:Up,normal_fragment_begin:Op,normal_fragment_maps:zp,normal_pars_fragment:Vp,normal_pars_vertex:Hp,normal_vertex:Gp,normalmap_pars_fragment:Wp,clearcoat_normal_fragment_begin:Xp,clearcoat_normal_fragment_maps:qp,clearcoat_pars_fragment:Yp,iridescence_pars_fragment:Zp,opaque_fragment:Kp,packing:$p,premultiplied_alpha_fragment:Jp,project_vertex:jp,dithering_fragment:Qp,dithering_pars_fragment:em,roughnessmap_fragment:tm,roughnessmap_pars_fragment:nm,shadowmap_pars_fragment:im,shadowmap_pars_vertex:rm,shadowmap_vertex:sm,shadowmask_pars_fragment:om,skinbase_vertex:am,skinning_pars_vertex:cm,skinning_vertex:lm,skinnormal_vertex:xm,specularmap_fragment:um,specularmap_pars_fragment:hm,tonemapping_fragment:dm,tonemapping_pars_fragment:fm,transmission_fragment:pm,transmission_pars_fragment:mm,uv_pars_fragment:Em,uv_pars_vertex:gm,uv_vertex:Am,worldpos_vertex:Cm,background_vert:vm,background_frag:_m,backgroundCube_vert:ym,backgroundCube_frag:Bm,cube_vert:Mm,cube_frag:Dm,depth_vert:bm,depth_frag:Fm,distanceRGBA_vert:wm,distanceRGBA_frag:Sm,equirect_vert:Tm,equirect_frag:Pm,linedashed_vert:Rm,linedashed_frag:Im,meshbasic_vert:Lm,meshbasic_frag:km,meshlambert_vert:Nm,meshlambert_frag:Um,meshmatcap_vert:Om,meshmatcap_frag:zm,meshnormal_vert:Vm,meshnormal_frag:Hm,meshphong_vert:Gm,meshphong_frag:Wm,meshphysical_vert:Xm,meshphysical_frag:qm,meshtoon_vert:Ym,meshtoon_frag:Zm,points_vert:Km,points_frag:$m,shadow_vert:Jm,shadow_frag:jm,sprite_vert:Qm,sprite_frag:eE},Ae={common:{diffuse:{value:new Ve(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ge},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ge}},envmap:{envMap:{value:null},envMapRotation:{value:new Ge},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ge}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ge}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ge},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ge},normalScale:{value:new Ee(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ge},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ge}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ge}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ge}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ve(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ve(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0},uvTransform:{value:new Ge}},sprite:{diffuse:{value:new Ve(16777215)},opacity:{value:1},center:{value:new Ee(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ge},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0}}},vn={basic:{uniforms:Nt([Ae.common,Ae.specularmap,Ae.envmap,Ae.aomap,Ae.lightmap,Ae.fog]),vertexShader:He.meshbasic_vert,fragmentShader:He.meshbasic_frag},lambert:{uniforms:Nt([Ae.common,Ae.specularmap,Ae.envmap,Ae.aomap,Ae.lightmap,Ae.emissivemap,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,Ae.fog,Ae.lights,{emissive:{value:new Ve(0)}}]),vertexShader:He.meshlambert_vert,fragmentShader:He.meshlambert_frag},phong:{uniforms:Nt([Ae.common,Ae.specularmap,Ae.envmap,Ae.aomap,Ae.lightmap,Ae.emissivemap,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,Ae.fog,Ae.lights,{emissive:{value:new Ve(0)},specular:{value:new Ve(1118481)},shininess:{value:30}}]),vertexShader:He.meshphong_vert,fragmentShader:He.meshphong_frag},standard:{uniforms:Nt([Ae.common,Ae.envmap,Ae.aomap,Ae.lightmap,Ae.emissivemap,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,Ae.roughnessmap,Ae.metalnessmap,Ae.fog,Ae.lights,{emissive:{value:new Ve(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:He.meshphysical_vert,fragmentShader:He.meshphysical_frag},toon:{uniforms:Nt([Ae.common,Ae.aomap,Ae.lightmap,Ae.emissivemap,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,Ae.gradientmap,Ae.fog,Ae.lights,{emissive:{value:new Ve(0)}}]),vertexShader:He.meshtoon_vert,fragmentShader:He.meshtoon_frag},matcap:{uniforms:Nt([Ae.common,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,Ae.fog,{matcap:{value:null}}]),vertexShader:He.meshmatcap_vert,fragmentShader:He.meshmatcap_frag},points:{uniforms:Nt([Ae.points,Ae.fog]),vertexShader:He.points_vert,fragmentShader:He.points_frag},dashed:{uniforms:Nt([Ae.common,Ae.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:He.linedashed_vert,fragmentShader:He.linedashed_frag},depth:{uniforms:Nt([Ae.common,Ae.displacementmap]),vertexShader:He.depth_vert,fragmentShader:He.depth_frag},normal:{uniforms:Nt([Ae.common,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,{opacity:{value:1}}]),vertexShader:He.meshnormal_vert,fragmentShader:He.meshnormal_frag},sprite:{uniforms:Nt([Ae.sprite,Ae.fog]),vertexShader:He.sprite_vert,fragmentShader:He.sprite_frag},background:{uniforms:{uvTransform:{value:new Ge},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:He.background_vert,fragmentShader:He.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ge}},vertexShader:He.backgroundCube_vert,fragmentShader:He.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:He.cube_vert,fragmentShader:He.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:He.equirect_vert,fragmentShader:He.equirect_frag},distanceRGBA:{uniforms:Nt([Ae.common,Ae.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:He.distanceRGBA_vert,fragmentShader:He.distanceRGBA_frag},shadow:{uniforms:Nt([Ae.lights,Ae.fog,{color:{value:new Ve(0)},opacity:{value:1}}]),vertexShader:He.shadow_vert,fragmentShader:He.shadow_frag}};vn.physical={uniforms:Nt([vn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ge},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ge},clearcoatNormalScale:{value:new Ee(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ge},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ge},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ge},sheen:{value:0},sheenColor:{value:new Ve(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ge},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ge},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ge},transmissionSamplerSize:{value:new Ee},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ge},attenuationDistance:{value:0},attenuationColor:{value:new Ve(0)},specularColor:{value:new Ve(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ge},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ge},anisotropyVector:{value:new Ee},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ge}}]),vertexShader:He.meshphysical_vert,fragmentShader:He.meshphysical_frag};var Ps={r:0,b:0,g:0},Ei=new jt,tE=new xt;function nE(n,e,t,i,r,s,o){let a=new Ve(0),c=s===!0?0:1,l,x,h=null,u=0,f=null;function d(C){let E=C.isScene===!0?C.background:null;return E&&E.isTexture&&(E=(C.backgroundBlurriness>0?t:e).get(E)),E}function _(C){let E=!1,A=d(C);A===null?p(a,c):A&&A.isColor&&(p(A,1),E=!0);let y=n.xr.getEnvironmentBlendMode();y==="additive"?i.buffers.color.setClear(0,0,0,1,o):y==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||E)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(C,E){let A=d(E);A&&(A.isCubeTexture||A.mapping===Do)?(x===void 0&&(x=new lt(new An(1,1,1),new _n({name:"BackgroundCubeMaterial",uniforms:dr(vn.backgroundCube.uniforms),vertexShader:vn.backgroundCube.vertexShader,fragmentShader:vn.backgroundCube.fragmentShader,side:Wt,depthTest:!1,depthWrite:!1,fog:!1})),x.geometry.deleteAttribute("normal"),x.geometry.deleteAttribute("uv"),x.onBeforeRender=function(y,B,M){this.matrixWorld.copyPosition(M.matrixWorld)},Object.defineProperty(x.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(x)),Ei.copy(E.backgroundRotation),Ei.x*=-1,Ei.y*=-1,Ei.z*=-1,A.isCubeTexture&&A.isRenderTargetTexture===!1&&(Ei.y*=-1,Ei.z*=-1),x.material.uniforms.envMap.value=A,x.material.uniforms.flipEnvMap.value=A.isCubeTexture&&A.isRenderTargetTexture===!1?-1:1,x.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,x.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,x.material.uniforms.backgroundRotation.value.setFromMatrix4(tE.makeRotationFromEuler(Ei)),x.material.toneMapped=Je.getTransfer(A.colorSpace)!==st,(h!==A||u!==A.version||f!==n.toneMapping)&&(x.material.needsUpdate=!0,h=A,u=A.version,f=n.toneMapping),x.layers.enableAll(),C.unshift(x,x.geometry,x.material,0,0,null)):A&&A.isTexture&&(l===void 0&&(l=new lt(new Xt(2,2),new _n({name:"BackgroundMaterial",uniforms:dr(vn.background.uniforms),vertexShader:vn.background.vertexShader,fragmentShader:vn.background.fragmentShader,side:jn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(l)),l.material.uniforms.t2D.value=A,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=Je.getTransfer(A.colorSpace)!==st,A.matrixAutoUpdate===!0&&A.updateMatrix(),l.material.uniforms.uvTransform.value.copy(A.matrix),(h!==A||u!==A.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,h=A,u=A.version,f=n.toneMapping),l.layers.enableAll(),C.unshift(l,l.geometry,l.material,0,0,null))}function p(C,E){C.getRGB(Ps,Kx(n)),i.buffers.color.setClear(Ps.r,Ps.g,Ps.b,E,o)}return{getClearColor:function(){return a},setClearColor:function(C,E=1){a.set(C),c=E,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(C){c=C,p(a,c)},render:_,addToRenderList:m}}function iE(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=u(null),s=r,o=!1;function a(g,D,L,I,O){let z=!1,v=h(I,L,D);s!==v&&(s=v,l(s.object)),z=f(g,I,L,O),z&&d(g,I,L,O),O!==null&&e.update(O,n.ELEMENT_ARRAY_BUFFER),(z||o)&&(o=!1,A(g,D,L,I),O!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(O).buffer))}function c(){return n.createVertexArray()}function l(g){return n.bindVertexArray(g)}function x(g){return n.deleteVertexArray(g)}function h(g,D,L){let I=L.wireframe===!0,O=i[g.id];O===void 0&&(O={},i[g.id]=O);let z=O[D.id];z===void 0&&(z={},O[D.id]=z);let v=z[I];return v===void 0&&(v=u(c()),z[I]=v),v}function u(g){let D=[],L=[],I=[];for(let O=0;O<t;O++)D[O]=0,L[O]=0,I[O]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:L,attributeDivisors:I,object:g,attributes:{},index:null}}function f(g,D,L,I){let O=s.attributes,z=D.attributes,v=0,P=L.getAttributes();for(let R in P)if(P[R].location>=0){let K=O[R],$=z[R];if($===void 0&&(R==="instanceMatrix"&&g.instanceMatrix&&($=g.instanceMatrix),R==="instanceColor"&&g.instanceColor&&($=g.instanceColor)),K===void 0||K.attribute!==$||$&&K.data!==$.data)return!0;v++}return s.attributesNum!==v||s.index!==I}function d(g,D,L,I){let O={},z=D.attributes,v=0,P=L.getAttributes();for(let R in P)if(P[R].location>=0){let K=z[R];K===void 0&&(R==="instanceMatrix"&&g.instanceMatrix&&(K=g.instanceMatrix),R==="instanceColor"&&g.instanceColor&&(K=g.instanceColor));let $={};$.attribute=K,K&&K.data&&($.data=K.data),O[R]=$,v++}s.attributes=O,s.attributesNum=v,s.index=I}function _(){let g=s.newAttributes;for(let D=0,L=g.length;D<L;D++)g[D]=0}function m(g){p(g,0)}function p(g,D){let L=s.newAttributes,I=s.enabledAttributes,O=s.attributeDivisors;L[g]=1,I[g]===0&&(n.enableVertexAttribArray(g),I[g]=1),O[g]!==D&&(n.vertexAttribDivisor(g,D),O[g]=D)}function C(){let g=s.newAttributes,D=s.enabledAttributes;for(let L=0,I=D.length;L<I;L++)D[L]!==g[L]&&(n.disableVertexAttribArray(L),D[L]=0)}function E(g,D,L,I,O,z,v){v===!0?n.vertexAttribIPointer(g,D,L,O,z):n.vertexAttribPointer(g,D,L,I,O,z)}function A(g,D,L,I){_();let O=I.attributes,z=L.getAttributes(),v=D.defaultAttributeValues;for(let P in z){let R=z[P];if(R.location>=0){let H=O[P];if(H===void 0&&(P==="instanceMatrix"&&g.instanceMatrix&&(H=g.instanceMatrix),P==="instanceColor"&&g.instanceColor&&(H=g.instanceColor)),H!==void 0){let K=H.normalized,$=H.itemSize,ie=e.get(H);if(ie===void 0)continue;let ee=ie.buffer,U=ie.type,X=ie.bytesPerElement,Q=U===n.INT||U===n.UNSIGNED_INT||H.gpuType===mc;if(H.isInterleavedBufferAttribute){let re=H.data,pe=re.stride,se=H.offset;if(re.isInstancedInterleavedBuffer){for(let me=0;me<R.locationSize;me++)p(R.location+me,re.meshPerAttribute);g.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=re.meshPerAttribute*re.count)}else for(let me=0;me<R.locationSize;me++)m(R.location+me);n.bindBuffer(n.ARRAY_BUFFER,ee);for(let me=0;me<R.locationSize;me++)E(R.location+me,$/R.locationSize,U,K,pe*X,(se+$/R.locationSize*me)*X,Q)}else{if(H.isInstancedBufferAttribute){for(let re=0;re<R.locationSize;re++)p(R.location+re,H.meshPerAttribute);g.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=H.meshPerAttribute*H.count)}else for(let re=0;re<R.locationSize;re++)m(R.location+re);n.bindBuffer(n.ARRAY_BUFFER,ee);for(let re=0;re<R.locationSize;re++)E(R.location+re,$/R.locationSize,U,K,$*X,$/R.locationSize*re*X,Q)}}else if(v!==void 0){let K=v[P];if(K!==void 0)switch(K.length){case 2:n.vertexAttrib2fv(R.location,K);break;case 3:n.vertexAttrib3fv(R.location,K);break;case 4:n.vertexAttrib4fv(R.location,K);break;default:n.vertexAttrib1fv(R.location,K)}}}}C()}function y(){w();for(let g in i){let D=i[g];for(let L in D){let I=D[L];for(let O in I)x(I[O].object),delete I[O];delete D[L]}delete i[g]}}function B(g){if(i[g.id]===void 0)return;let D=i[g.id];for(let L in D){let I=D[L];for(let O in I)x(I[O].object),delete I[O];delete D[L]}delete i[g.id]}function M(g){for(let D in i){let L=i[D];if(L[g.id]===void 0)continue;let I=L[g.id];for(let O in I)x(I[O].object),delete I[O];delete L[g.id]}}function w(){k(),o=!0,s!==r&&(s=r,l(s.object))}function k(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:a,reset:w,resetDefaultState:k,dispose:y,releaseStatesOfGeometry:B,releaseStatesOfProgram:M,initAttributes:_,enableAttribute:m,disableUnusedAttributes:C}}function rE(n,e,t){let i;function r(l){i=l}function s(l,x){n.drawArrays(i,l,x),t.update(x,i,1)}function o(l,x,h){h!==0&&(n.drawArraysInstanced(i,l,x,h),t.update(x,i,h))}function a(l,x,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,x,0,h);let f=0;for(let d=0;d<h;d++)f+=x[d];t.update(f,i,1)}function c(l,x,h,u){if(h===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let d=0;d<l.length;d++)o(l[d],x[d],u[d]);else{f.multiDrawArraysInstancedWEBGL(i,l,0,x,0,u,0,h);let d=0;for(let _=0;_<h;_++)d+=x[_];for(let _=0;_<u.length;_++)t.update(d,i,u[_])}}this.setMode=r,this.render=s,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function sE(n,e,t,i){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){let M=e.get("EXT_texture_filter_anisotropic");r=n.getParameter(M.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(M){return!(M!==gn&&i.convert(M)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(M){let w=M===Yr&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(M!==Nn&&i.convert(M)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&M!==Ln&&!w)}function c(M){if(M==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";M="mediump"}return M==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",x=c(l);x!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",x,"instead."),l=x);let h=t.logarithmicDepthBuffer===!0,u=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control");if(u===!0){let M=e.get("EXT_clip_control");M.clipControlEXT(M.LOWER_LEFT_EXT,M.ZERO_TO_ONE_EXT)}let f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),d=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),C=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),E=n.getParameter(n.MAX_VARYING_VECTORS),A=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),y=d>0,B=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:h,reverseDepthBuffer:u,maxTextures:f,maxVertexTextures:d,maxTextureSize:_,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:C,maxVaryings:E,maxFragmentUniforms:A,vertexTextures:y,maxSamples:B}}function oE(n){let e=this,t=null,i=0,r=!1,s=!1,o=new Rn,a=new Ge,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){let f=h.length!==0||u||i!==0||r;return r=u,i=h.length,f},this.beginShadows=function(){s=!0,x(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(h,u){t=x(h,u,0)},this.setState=function(h,u,f){let d=h.clippingPlanes,_=h.clipIntersection,m=h.clipShadows,p=n.get(h);if(!r||d===null||d.length===0||s&&!m)s?x(null):l();else{let C=s?0:i,E=C*4,A=p.clippingState||null;c.value=A,A=x(d,u,E,f);for(let y=0;y!==E;++y)A[y]=t[y];p.clippingState=A,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=C}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function x(h,u,f,d){let _=h!==null?h.length:0,m=null;if(_!==0){if(m=c.value,d!==!0||m===null){let p=f+_*4,C=u.matrixWorldInverse;a.getNormalMatrix(C),(m===null||m.length<p)&&(m=new Float32Array(p));for(let E=0,A=f;E!==_;++E,A+=4)o.copy(h[E]).applyMatrix4(C,a),o.normal.toArray(m,A),m[A+3]=o.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}function aE(n){let e=new WeakMap;function t(o,a){return a===Qa?o.mapping=lr:a===e0&&(o.mapping=xr),o}function i(o){if(o&&o.isTexture){let a=o.mapping;if(a===Qa||a===e0)if(e.has(o)){let c=e.get(o).texture;return t(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new L0(c.height);return l.fromEquirectangularTexture(n,o),e.set(o,l),o.addEventListener("dispose",r),t(l.texture,o.mapping)}else return null}}return o}function r(o){let a=o.target;a.removeEventListener("dispose",r);let c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function s(){e=new WeakMap}return{get:i,dispose:s}}var ro=class extends no{constructor(e=-1,t=1,i=1,r=-1,s=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=r,this.near=s,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,r,s,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2,s=i-e,o=i+e,a=r+t,c=r-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,x=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,o=s+l*this.view.width,a-=x*this.view.offsetY,c=a-x*this.view.height}this.projectionMatrix.makeOrthographic(s,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},nr=4,sx=[.125,.215,.35,.446,.526,.582],_i=20,Ia=new ro,ox=new Ve,La=null,ka=0,Na=0,Ua=!1,Ai=(1+Math.sqrt(5))/2,tr=1/Ai,ax=[new N(-Ai,tr,0),new N(Ai,tr,0),new N(-tr,0,Ai),new N(tr,0,Ai),new N(0,Ai,-tr),new N(0,Ai,tr),new N(-1,1,-1),new N(1,1,-1),new N(-1,1,1),new N(1,1,1)],so=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,i=.1,r=100){La=this._renderer.getRenderTarget(),ka=this._renderer.getActiveCubeFace(),Na=this._renderer.getActiveMipmapLevel(),Ua=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,i,r,s),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=xx(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=lx(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(La,ka,Na),this._renderer.xr.enabled=Ua,e.scissorTest=!1,Rs(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===lr||e.mapping===xr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),La=this._renderer.getRenderTarget(),ka=this._renderer.getActiveCubeFace(),Na=this._renderer.getActiveMipmapLevel(),Ua=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:En,minFilter:En,generateMipmaps:!1,type:Yr,format:gn,colorSpace:ii,depthBuffer:!1},r=cx(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=cx(e,t,i);let{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=cE(s)),this._blurMaterial=lE(s,e,t)}return r}_compileMaterial(e){let t=new lt(this._lodPlanes[0],e);this._renderer.compile(t,Ia)}_sceneToCubeUV(e,t,i,r){let a=new Ut(90,1,t,i),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],x=this._renderer,h=x.autoClear,u=x.toneMapping;x.getClearColor(ox),x.toneMapping=Jn,x.autoClear=!1;let f=new cn({name:"PMREM.Background",side:Wt,depthWrite:!1,depthTest:!1}),d=new lt(new An,f),_=!1,m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,_=!0):(f.color.copy(ox),_=!0);for(let p=0;p<6;p++){let C=p%3;C===0?(a.up.set(0,c[p],0),a.lookAt(l[p],0,0)):C===1?(a.up.set(0,0,c[p]),a.lookAt(0,l[p],0)):(a.up.set(0,c[p],0),a.lookAt(0,0,l[p]));let E=this._cubeSize;Rs(r,C*E,p>2?E:0,E,E),x.setRenderTarget(r),_&&x.render(d,a),x.render(e,a)}d.geometry.dispose(),d.material.dispose(),x.toneMapping=u,x.autoClear=h,e.background=m}_textureToCubeUV(e,t){let i=this._renderer,r=e.mapping===lr||e.mapping===xr;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=xx()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=lx());let s=r?this._cubemapMaterial:this._equirectMaterial,o=new lt(this._lodPlanes[0],s),a=s.uniforms;a.envMap.value=e;let c=this._cubeSize;Rs(t,0,0,3*c,2*c),i.setRenderTarget(t),i.render(o,Ia)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let s=1;s<r;s++){let o=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=ax[(r-s-1)%ax.length];this._blur(e,s-1,s,o,a)}t.autoClear=i}_blur(e,t,i,r,s){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,i,r,"latitudinal",s),this._halfBlur(o,e,i,i,r,"longitudinal",s)}_halfBlur(e,t,i,r,s,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let x=3,h=new lt(this._lodPlanes[r],l),u=l.uniforms,f=this._sizeLods[i]-1,d=isFinite(s)?Math.PI/(2*f):2*Math.PI/(2*_i-1),_=s/d,m=isFinite(s)?1+Math.floor(x*_):_i;m>_i&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${_i}`);let p=[],C=0;for(let M=0;M<_i;++M){let w=M/_,k=Math.exp(-w*w/2);p.push(k),M===0?C+=k:M<m&&(C+=2*k)}for(let M=0;M<p.length;M++)p[M]=p[M]/C;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=p,u.latitudinal.value=o==="latitudinal",a&&(u.poleAxis.value=a);let{_lodMax:E}=this;u.dTheta.value=d,u.mipInt.value=E-i;let A=this._sizeLods[r],y=3*A*(r>E-nr?r-E+nr:0),B=4*(this._cubeSize-A);Rs(t,y,B,3*A,2*A),c.setRenderTarget(t),c.render(h,Ia)}};function cE(n){let e=[],t=[],i=[],r=n,s=n-nr+1+sx.length;for(let o=0;o<s;o++){let a=Math.pow(2,r);t.push(a);let c=1/a;o>n-nr?c=sx[o-n+nr-1]:o===0&&(c=0),i.push(c);let l=1/(a-2),x=-l,h=1+l,u=[x,x,h,x,h,h,x,x,h,h,x,h],f=6,d=6,_=3,m=2,p=1,C=new Float32Array(_*d*f),E=new Float32Array(m*d*f),A=new Float32Array(p*d*f);for(let B=0;B<f;B++){let M=B%3*2/3-1,w=B>2?0:-1,k=[M,w,0,M+2/3,w,0,M+2/3,w+1,0,M,w,0,M+2/3,w+1,0,M,w+1,0];C.set(k,_*d*B),E.set(u,m*d*B);let g=[B,B,B,B,B,B];A.set(g,p*d*B)}let y=new Lt;y.setAttribute("position",new yt(C,_)),y.setAttribute("uv",new yt(E,m)),y.setAttribute("faceIndex",new yt(A,p)),e.push(y),r>nr&&r--}return{lodPlanes:e,sizeLods:t,sigmas:i}}function cx(n,e,t){let i=new Un(n,e,t);return i.texture.mapping=Do,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Rs(n,e,t,i,r){n.viewport.set(e,t,i,r),n.scissor.set(e,t,i,r)}function lE(n,e,t){let i=new Float32Array(_i),r=new N(0,1,0);return new _n({name:"SphericalGaussianBlur",defines:{n:_i,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:Bc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:$n,depthTest:!1,depthWrite:!1})}function lx(){return new _n({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Bc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:$n,depthTest:!1,depthWrite:!1})}function xx(){return new _n({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Bc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:$n,depthTest:!1,depthWrite:!1})}function Bc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function xE(n){let e=new WeakMap,t=null;function i(a){if(a&&a.isTexture){let c=a.mapping,l=c===Qa||c===e0,x=c===lr||c===xr;if(l||x){let h=e.get(a),u=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==u)return t===null&&(t=new so(n)),h=l?t.fromEquirectangular(a,h):t.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,e.set(a,h),h.texture;if(h!==void 0)return h.texture;{let f=a.image;return l&&f&&f.height>0||x&&f&&r(f)?(t===null&&(t=new so(n)),h=l?t.fromEquirectangular(a):t.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,e.set(a,h),a.addEventListener("dispose",s),h.texture):null}}}return a}function r(a){let c=0,l=6;for(let x=0;x<l;x++)a[x]!==void 0&&c++;return c===l}function s(a){let c=a.target;c.removeEventListener("dispose",s);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:o}}function uE(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let r;switch(i){case"WEBGL_depth_texture":r=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=n.getExtension(i)}return e[i]=r,r}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let r=t(i);return r===null&&Ws("THREE.WebGLRenderer: "+i+" extension not supported."),r}}}function hE(n,e,t,i){let r={},s=new WeakMap;function o(h){let u=h.target;u.index!==null&&e.remove(u.index);for(let d in u.attributes)e.remove(u.attributes[d]);for(let d in u.morphAttributes){let _=u.morphAttributes[d];for(let m=0,p=_.length;m<p;m++)e.remove(_[m])}u.removeEventListener("dispose",o),delete r[u.id];let f=s.get(u);f&&(e.remove(f),s.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function a(h,u){return r[u.id]===!0||(u.addEventListener("dispose",o),r[u.id]=!0,t.memory.geometries++),u}function c(h){let u=h.attributes;for(let d in u)e.update(u[d],n.ARRAY_BUFFER);let f=h.morphAttributes;for(let d in f){let _=f[d];for(let m=0,p=_.length;m<p;m++)e.update(_[m],n.ARRAY_BUFFER)}}function l(h){let u=[],f=h.index,d=h.attributes.position,_=0;if(f!==null){let C=f.array;_=f.version;for(let E=0,A=C.length;E<A;E+=3){let y=C[E+0],B=C[E+1],M=C[E+2];u.push(y,B,B,M,M,y)}}else if(d!==void 0){let C=d.array;_=d.version;for(let E=0,A=C.length/3-1;E<A;E+=3){let y=E+0,B=E+1,M=E+2;u.push(y,B,B,M,M,y)}}else return;let m=new(Yx(u)?to:eo)(u,1);m.version=_;let p=s.get(h);p&&e.remove(p),s.set(h,m)}function x(h){let u=s.get(h);if(u){let f=h.index;f!==null&&u.version<f.version&&l(h)}else l(h);return s.get(h)}return{get:a,update:c,getWireframeAttribute:x}}function dE(n,e,t){let i;function r(u){i=u}let s,o;function a(u){s=u.type,o=u.bytesPerElement}function c(u,f){n.drawElements(i,f,s,u*o),t.update(f,i,1)}function l(u,f,d){d!==0&&(n.drawElementsInstanced(i,f,s,u*o,d),t.update(f,i,d))}function x(u,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,s,u,0,d);let m=0;for(let p=0;p<d;p++)m+=f[p];t.update(m,i,1)}function h(u,f,d,_){if(d===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<u.length;p++)l(u[p]/o,f[p],_[p]);else{m.multiDrawElementsInstancedWEBGL(i,f,0,s,u,0,_,0,d);let p=0;for(let C=0;C<d;C++)p+=f[C];for(let C=0;C<_.length;C++)t.update(p,i,_[C])}}this.setMode=r,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=x,this.renderMultiDrawInstances=h}function fE(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(s/3);break;case n.LINES:t.lines+=a*(s/2);break;case n.LINE_STRIP:t.lines+=a*(s-1);break;case n.LINE_LOOP:t.lines+=a*s;break;case n.POINTS:t.points+=a*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:i}}function pE(n,e,t){let i=new WeakMap,r=new pt;function s(o,a,c){let l=o.morphTargetInfluences,x=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=x!==void 0?x.length:0,u=i.get(a);if(u===void 0||u.count!==h){let k=function(){M.dispose(),i.delete(a),a.removeEventListener("dispose",k)};u!==void 0&&u.texture.dispose();let f=a.morphAttributes.position!==void 0,d=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],C=a.morphAttributes.color||[],E=0;f===!0&&(E=1),d===!0&&(E=2),_===!0&&(E=3);let A=a.attributes.position.count*E,y=1;A>e.maxTextureSize&&(y=Math.ceil(A/e.maxTextureSize),A=e.maxTextureSize);let B=new Float32Array(A*y*4*h),M=new js(B,A,y,h);M.type=Ln,M.needsUpdate=!0;let w=E*4;for(let g=0;g<h;g++){let D=m[g],L=p[g],I=C[g],O=A*y*4*g;for(let z=0;z<D.count;z++){let v=z*w;f===!0&&(r.fromBufferAttribute(D,z),B[O+v+0]=r.x,B[O+v+1]=r.y,B[O+v+2]=r.z,B[O+v+3]=0),d===!0&&(r.fromBufferAttribute(L,z),B[O+v+4]=r.x,B[O+v+5]=r.y,B[O+v+6]=r.z,B[O+v+7]=0),_===!0&&(r.fromBufferAttribute(I,z),B[O+v+8]=r.x,B[O+v+9]=r.y,B[O+v+10]=r.z,B[O+v+11]=I.itemSize===4?r.w:1)}}u={count:h,texture:M,size:new Ee(A,y)},i.set(a,u),a.addEventListener("dispose",k)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",o.morphTexture,t);else{let f=0;for(let _=0;_<l.length;_++)f+=l[_];let d=a.morphTargetsRelative?1:1-f;c.getUniforms().setValue(n,"morphTargetBaseInfluence",d),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",u.texture,t),c.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:s}}function mE(n,e,t,i){let r=new WeakMap;function s(c){let l=i.render.frame,x=c.geometry,h=e.get(c,x);if(r.get(h)!==l&&(e.update(h),r.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),r.get(c)!==l&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,l))),c.isSkinnedMesh){let u=c.skeleton;r.get(u)!==l&&(u.update(),r.set(u,l))}return h}function o(){r=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:s,dispose:o}}var oo=class extends Jt{constructor(e,t,i,r,s,o,a,c,l,x=sr){if(x!==sr&&x!==hr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&x===sr&&(i=Mi),i===void 0&&x===hr&&(i=ur),super(null,r,s,o,a,c,x,i,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=a!==void 0?a:on,this.minFilter=c!==void 0?c:on,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Jx=new Jt,ux=new oo(1,1),jx=new js,Qx=new P0,eu=new io,hx=[],dx=[],fx=new Float32Array(16),px=new Float32Array(9),mx=new Float32Array(4);function Er(n,e,t){let i=n[0];if(i<=0||i>0)return n;let r=e*t,s=hx[r];if(s===void 0&&(s=new Float32Array(r),hx[r]=s),e!==0){i.toArray(s,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(s,a)}return s}function Bt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Mt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Fo(n,e){let t=dx[e];t===void 0&&(t=new Int32Array(e),dx[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function EE(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function gE(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Bt(t,e))return;n.uniform2fv(this.addr,e),Mt(t,e)}}function AE(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Bt(t,e))return;n.uniform3fv(this.addr,e),Mt(t,e)}}function CE(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Bt(t,e))return;n.uniform4fv(this.addr,e),Mt(t,e)}}function vE(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Bt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Mt(t,e)}else{if(Bt(t,i))return;mx.set(i),n.uniformMatrix2fv(this.addr,!1,mx),Mt(t,i)}}function _E(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Bt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Mt(t,e)}else{if(Bt(t,i))return;px.set(i),n.uniformMatrix3fv(this.addr,!1,px),Mt(t,i)}}function yE(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Bt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Mt(t,e)}else{if(Bt(t,i))return;fx.set(i),n.uniformMatrix4fv(this.addr,!1,fx),Mt(t,i)}}function BE(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function ME(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Bt(t,e))return;n.uniform2iv(this.addr,e),Mt(t,e)}}function DE(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Bt(t,e))return;n.uniform3iv(this.addr,e),Mt(t,e)}}function bE(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Bt(t,e))return;n.uniform4iv(this.addr,e),Mt(t,e)}}function FE(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function wE(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Bt(t,e))return;n.uniform2uiv(this.addr,e),Mt(t,e)}}function SE(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Bt(t,e))return;n.uniform3uiv(this.addr,e),Mt(t,e)}}function TE(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Bt(t,e))return;n.uniform4uiv(this.addr,e),Mt(t,e)}}function PE(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_2D_SHADOW?(ux.compareFunction=qx,s=ux):s=Jx,t.setTexture2D(e||s,r)}function RE(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture3D(e||Qx,r)}function IE(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTextureCube(e||eu,r)}function LE(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture2DArray(e||jx,r)}function kE(n){switch(n){case 5126:return EE;case 35664:return gE;case 35665:return AE;case 35666:return CE;case 35674:return vE;case 35675:return _E;case 35676:return yE;case 5124:case 35670:return BE;case 35667:case 35671:return ME;case 35668:case 35672:return DE;case 35669:case 35673:return bE;case 5125:return FE;case 36294:return wE;case 36295:return SE;case 36296:return TE;case 35678:case 36198:case 36298:case 36306:case 35682:return PE;case 35679:case 36299:case 36307:return RE;case 35680:case 36300:case 36308:case 36293:return IE;case 36289:case 36303:case 36311:case 36292:return LE}}function NE(n,e){n.uniform1fv(this.addr,e)}function UE(n,e){let t=Er(e,this.size,2);n.uniform2fv(this.addr,t)}function OE(n,e){let t=Er(e,this.size,3);n.uniform3fv(this.addr,t)}function zE(n,e){let t=Er(e,this.size,4);n.uniform4fv(this.addr,t)}function VE(n,e){let t=Er(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function HE(n,e){let t=Er(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function GE(n,e){let t=Er(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function WE(n,e){n.uniform1iv(this.addr,e)}function XE(n,e){n.uniform2iv(this.addr,e)}function qE(n,e){n.uniform3iv(this.addr,e)}function YE(n,e){n.uniform4iv(this.addr,e)}function ZE(n,e){n.uniform1uiv(this.addr,e)}function KE(n,e){n.uniform2uiv(this.addr,e)}function $E(n,e){n.uniform3uiv(this.addr,e)}function JE(n,e){n.uniform4uiv(this.addr,e)}function jE(n,e,t){let i=this.cache,r=e.length,s=Fo(t,r);Bt(i,s)||(n.uniform1iv(this.addr,s),Mt(i,s));for(let o=0;o!==r;++o)t.setTexture2D(e[o]||Jx,s[o])}function QE(n,e,t){let i=this.cache,r=e.length,s=Fo(t,r);Bt(i,s)||(n.uniform1iv(this.addr,s),Mt(i,s));for(let o=0;o!==r;++o)t.setTexture3D(e[o]||Qx,s[o])}function e1(n,e,t){let i=this.cache,r=e.length,s=Fo(t,r);Bt(i,s)||(n.uniform1iv(this.addr,s),Mt(i,s));for(let o=0;o!==r;++o)t.setTextureCube(e[o]||eu,s[o])}function t1(n,e,t){let i=this.cache,r=e.length,s=Fo(t,r);Bt(i,s)||(n.uniform1iv(this.addr,s),Mt(i,s));for(let o=0;o!==r;++o)t.setTexture2DArray(e[o]||jx,s[o])}function n1(n){switch(n){case 5126:return NE;case 35664:return UE;case 35665:return OE;case 35666:return zE;case 35674:return VE;case 35675:return HE;case 35676:return GE;case 5124:case 35670:return WE;case 35667:case 35671:return XE;case 35668:case 35672:return qE;case 35669:case 35673:return YE;case 5125:return ZE;case 36294:return KE;case 36295:return $E;case 36296:return JE;case 35678:case 36198:case 36298:case 36306:case 35682:return jE;case 35679:case 36299:case 36307:return QE;case 35680:case 36300:case 36308:case 36293:return e1;case 36289:case 36303:case 36311:case 36292:return t1}}var k0=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=kE(t.type)}},N0=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=n1(t.type)}},U0=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let r=this.seq;for(let s=0,o=r.length;s!==o;++s){let a=r[s];a.setValue(e,t[a.id],i)}}},Oa=/(\w+)(\])?(\[|\.)?/g;function Ex(n,e){n.seq.push(e),n.map[e.id]=e}function i1(n,e,t){let i=n.name,r=i.length;for(Oa.lastIndex=0;;){let s=Oa.exec(i),o=Oa.lastIndex,a=s[1],c=s[2]==="]",l=s[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===r){Ex(t,l===void 0?new k0(a,n,e):new N0(a,n,e));break}else{let h=t.map[a];h===void 0&&(h=new U0(a),Ex(t,h)),t=h}}}var ar=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){let s=e.getActiveUniform(t,r),o=e.getUniformLocation(t,s.name);i1(s,o,this)}}setValue(e,t,i,r){let s=this.map[t];s!==void 0&&s.setValue(e,i,r)}setOptional(e,t,i){let r=t[i];r!==void 0&&this.setValue(e,i,r)}static upload(e,t,i,r){for(let s=0,o=t.length;s!==o;++s){let a=t[s],c=i[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,r)}}static seqWithValue(e,t){let i=[];for(let r=0,s=e.length;r!==s;++r){let o=e[r];o.id in t&&i.push(o)}return i}};function gx(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var r1=37297,s1=0;function o1(n,e){let t=n.split(`
`),i=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let o=r;o<s;o++){let a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}function a1(n){let e=Je.getPrimaries(Je.workingColorSpace),t=Je.getPrimaries(n),i;switch(e===t?i="":e===Zs&&t===Ys?i="LinearDisplayP3ToLinearSRGB":e===Ys&&t===Zs&&(i="LinearSRGBToLinearDisplayP3"),n){case ii:case bo:return[i,"LinearTransferOETF"];case Gt:case yc:return[i,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",n),[i,"LinearTransferOETF"]}}function Ax(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=n.getShaderInfoLog(e).trim();if(i&&r==="")return"";let s=/ERROR: 0:(\d+)/.exec(r);if(s){let o=parseInt(s[1]);return t.toUpperCase()+`

`+r+`

`+o1(n.getShaderSource(e),o)}else return r}function c1(n,e){let t=a1(e);return`vec4 ${n}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function l1(n,e){let t;switch(e){case Pd:t="Linear";break;case Rd:t="Reinhard";break;case Id:t="Cineon";break;case Ld:t="ACESFilmic";break;case Nd:t="AgX";break;case Ud:t="Neutral";break;case kd:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Is=new N;function x1(){Je.getLuminanceCoefficients(Is);let n=Is.x.toFixed(4),e=Is.y.toFixed(4),t=Is.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function u1(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Rr).join(`
`)}function h1(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function d1(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){let s=n.getActiveAttrib(e,r),o=s.name,a=1;s.type===n.FLOAT_MAT2&&(a=2),s.type===n.FLOAT_MAT3&&(a=3),s.type===n.FLOAT_MAT4&&(a=4),t[o]={type:s.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function Rr(n){return n!==""}function Cx(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function vx(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var f1=/^[ \t]*#include +<([\w\d./]+)>/gm;function O0(n){return n.replace(f1,m1)}var p1=new Map;function m1(n,e){let t=He[e];if(t===void 0){let i=p1.get(e);if(i!==void 0)t=He[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return O0(t)}var E1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function _x(n){return n.replace(E1,g1)}function g1(n,e,t,i){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function yx(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function A1(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Ix?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===ud?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Pn&&(e="SHADOWMAP_TYPE_VSM"),e}function C1(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case lr:case xr:e="ENVMAP_TYPE_CUBE";break;case Do:e="ENVMAP_TYPE_CUBE_UV";break}return e}function v1(n){let e="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case xr:e="ENVMAP_MODE_REFRACTION";break}return e}function _1(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Mo:e="ENVMAP_BLENDING_MULTIPLY";break;case Sd:e="ENVMAP_BLENDING_MIX";break;case Td:e="ENVMAP_BLENDING_ADD";break}return e}function y1(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:i,maxMip:t}}function B1(n,e,t,i){let r=n.getContext(),s=t.defines,o=t.vertexShader,a=t.fragmentShader,c=A1(t),l=C1(t),x=v1(t),h=_1(t),u=y1(t),f=u1(t),d=h1(s),_=r.createProgram(),m,p,C=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Rr).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Rr).join(`
`),p.length>0&&(p+=`
`)):(m=[yx(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+x:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Rr).join(`
`),p=[yx(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+x:"",t.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Jn?"#define TONE_MAPPING":"",t.toneMapping!==Jn?He.tonemapping_pars_fragment:"",t.toneMapping!==Jn?l1("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",He.colorspace_pars_fragment,c1("linearToOutputTexel",t.outputColorSpace),x1(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Rr).join(`
`)),o=O0(o),o=Cx(o,t),o=vx(o,t),a=O0(a),a=Cx(a,t),a=vx(a,t),o=_x(o),a=_x(a),t.isRawShaderMaterial!==!0&&(C=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",t.glslVersion===Vl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Vl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let E=C+m+o,A=C+p+a,y=gx(r,r.VERTEX_SHADER,E),B=gx(r,r.FRAGMENT_SHADER,A);r.attachShader(_,y),r.attachShader(_,B),t.index0AttributeName!==void 0?r.bindAttribLocation(_,0,t.index0AttributeName):t.morphTargets===!0&&r.bindAttribLocation(_,0,"position"),r.linkProgram(_);function M(D){if(n.debug.checkShaderErrors){let L=r.getProgramInfoLog(_).trim(),I=r.getShaderInfoLog(y).trim(),O=r.getShaderInfoLog(B).trim(),z=!0,v=!0;if(r.getProgramParameter(_,r.LINK_STATUS)===!1)if(z=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,_,y,B);else{let P=Ax(r,y,"vertex"),R=Ax(r,B,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(_,r.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+L+`
`+P+`
`+R)}else L!==""?console.warn("THREE.WebGLProgram: Program Info Log:",L):(I===""||O==="")&&(v=!1);v&&(D.diagnostics={runnable:z,programLog:L,vertexShader:{log:I,prefix:m},fragmentShader:{log:O,prefix:p}})}r.deleteShader(y),r.deleteShader(B),w=new ar(r,_),k=d1(r,_)}let w;this.getUniforms=function(){return w===void 0&&M(this),w};let k;this.getAttributes=function(){return k===void 0&&M(this),k};let g=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return g===!1&&(g=r.getProgramParameter(_,r1)),g},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=s1++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=y,this.fragmentShader=B,this}var M1=0,z0=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,r=this._getShaderStage(t),s=this._getShaderStage(i),o=this._getShaderCacheForMaterial(e);return o.has(r)===!1&&(o.add(r),r.usedTimes++),o.has(s)===!1&&(o.add(s),s.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new V0(e),t.set(e,i)),i}},V0=class{constructor(e){this.id=M1++,this.code=e,this.usedTimes=0}};function D1(n,e,t,i,r,s,o){let a=new Qs,c=new z0,l=new Set,x=[],h=r.logarithmicDepthBuffer,u=r.reverseDepthBuffer,f=r.vertexTextures,d=r.precision,_={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(g){return l.add(g),g===0?"uv":`uv${g}`}function p(g,D,L,I,O){let z=I.fog,v=O.geometry,P=g.isMeshStandardMaterial?I.environment:null,R=(g.isMeshStandardMaterial?t:e).get(g.envMap||P),H=R&&R.mapping===Do?R.image.height:null,K=_[g.type];g.precision!==null&&(d=r.getMaxPrecision(g.precision),d!==g.precision&&console.warn("THREE.WebGLProgram.getParameters:",g.precision,"not supported, using",d,"instead."));let $=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,ie=$!==void 0?$.length:0,ee=0;v.morphAttributes.position!==void 0&&(ee=1),v.morphAttributes.normal!==void 0&&(ee=2),v.morphAttributes.color!==void 0&&(ee=3);let U,X,Q,re;if(K){let Vt=vn[K];U=Vt.vertexShader,X=Vt.fragmentShader}else U=g.vertexShader,X=g.fragmentShader,c.update(g),Q=c.getVertexShaderID(g),re=c.getFragmentShaderID(g);let pe=n.getRenderTarget(),se=O.isInstancedMesh===!0,me=O.isBatchedMesh===!0,Ie=!!g.map,j=!!g.matcap,S=!!R,ue=!!g.aoMap,xe=!!g.lightMap,ce=!!g.bumpMap,le=!!g.normalMap,De=!!g.displacementMap,de=!!g.emissiveMap,T=!!g.metalnessMap,b=!!g.roughnessMap,q=g.anisotropy>0,te=g.clearcoat>0,oe=g.dispersion>0,ne=g.iridescence>0,Se=g.sheen>0,ge=g.transmission>0,Be=q&&!!g.anisotropyMap,Xe=te&&!!g.clearcoatMap,he=te&&!!g.clearcoatNormalMap,Me=te&&!!g.clearcoatRoughnessMap,Ue=ne&&!!g.iridescenceMap,Oe=ne&&!!g.iridescenceThicknessMap,be=Se&&!!g.sheenColorMap,qe=Se&&!!g.sheenRoughnessMap,ze=!!g.specularMap,nt=!!g.specularColorMap,V=!!g.specularIntensityMap,_e=ge&&!!g.transmissionMap,J=ge&&!!g.thicknessMap,ae=!!g.gradientMap,Ce=!!g.alphaMap,ye=g.alphaTest>0,Ye=!!g.alphaHash,Ct=!!g.extensions,zt=Jn;g.toneMapped&&(pe===null||pe.isXRRenderTarget===!0)&&(zt=n.toneMapping);let Ze={shaderID:K,shaderType:g.type,shaderName:g.name,vertexShader:U,fragmentShader:X,defines:g.defines,customVertexShaderID:Q,customFragmentShaderID:re,isRawShaderMaterial:g.isRawShaderMaterial===!0,glslVersion:g.glslVersion,precision:d,batching:me,batchingColor:me&&O._colorsTexture!==null,instancing:se,instancingColor:se&&O.instanceColor!==null,instancingMorph:se&&O.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:pe===null?n.outputColorSpace:pe.isXRRenderTarget===!0?pe.texture.colorSpace:ii,alphaToCoverage:!!g.alphaToCoverage,map:Ie,matcap:j,envMap:S,envMapMode:S&&R.mapping,envMapCubeUVHeight:H,aoMap:ue,lightMap:xe,bumpMap:ce,normalMap:le,displacementMap:f&&De,emissiveMap:de,normalMapObjectSpace:le&&g.normalMapType===Hd,normalMapTangentSpace:le&&g.normalMapType===_c,metalnessMap:T,roughnessMap:b,anisotropy:q,anisotropyMap:Be,clearcoat:te,clearcoatMap:Xe,clearcoatNormalMap:he,clearcoatRoughnessMap:Me,dispersion:oe,iridescence:ne,iridescenceMap:Ue,iridescenceThicknessMap:Oe,sheen:Se,sheenColorMap:be,sheenRoughnessMap:qe,specularMap:ze,specularColorMap:nt,specularIntensityMap:V,transmission:ge,transmissionMap:_e,thicknessMap:J,gradientMap:ae,opaque:g.transparent===!1&&g.blending===rr&&g.alphaToCoverage===!1,alphaMap:Ce,alphaTest:ye,alphaHash:Ye,combine:g.combine,mapUv:Ie&&m(g.map.channel),aoMapUv:ue&&m(g.aoMap.channel),lightMapUv:xe&&m(g.lightMap.channel),bumpMapUv:ce&&m(g.bumpMap.channel),normalMapUv:le&&m(g.normalMap.channel),displacementMapUv:De&&m(g.displacementMap.channel),emissiveMapUv:de&&m(g.emissiveMap.channel),metalnessMapUv:T&&m(g.metalnessMap.channel),roughnessMapUv:b&&m(g.roughnessMap.channel),anisotropyMapUv:Be&&m(g.anisotropyMap.channel),clearcoatMapUv:Xe&&m(g.clearcoatMap.channel),clearcoatNormalMapUv:he&&m(g.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Me&&m(g.clearcoatRoughnessMap.channel),iridescenceMapUv:Ue&&m(g.iridescenceMap.channel),iridescenceThicknessMapUv:Oe&&m(g.iridescenceThicknessMap.channel),sheenColorMapUv:be&&m(g.sheenColorMap.channel),sheenRoughnessMapUv:qe&&m(g.sheenRoughnessMap.channel),specularMapUv:ze&&m(g.specularMap.channel),specularColorMapUv:nt&&m(g.specularColorMap.channel),specularIntensityMapUv:V&&m(g.specularIntensityMap.channel),transmissionMapUv:_e&&m(g.transmissionMap.channel),thicknessMapUv:J&&m(g.thicknessMap.channel),alphaMapUv:Ce&&m(g.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(le||q),vertexColors:g.vertexColors,vertexAlphas:g.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!v.attributes.uv&&(Ie||Ce),fog:!!z,useFog:g.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:g.flatShading===!0,sizeAttenuation:g.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:u,skinning:O.isSkinnedMesh===!0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:ie,morphTextureStride:ee,numDirLights:D.directional.length,numPointLights:D.point.length,numSpotLights:D.spot.length,numSpotLightMaps:D.spotLightMap.length,numRectAreaLights:D.rectArea.length,numHemiLights:D.hemi.length,numDirLightShadows:D.directionalShadowMap.length,numPointLightShadows:D.pointShadowMap.length,numSpotLightShadows:D.spotShadowMap.length,numSpotLightShadowsWithMaps:D.numSpotLightShadowsWithMaps,numLightProbes:D.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:g.dithering,shadowMapEnabled:n.shadowMap.enabled&&L.length>0,shadowMapType:n.shadowMap.type,toneMapping:zt,decodeVideoTexture:Ie&&g.map.isVideoTexture===!0&&Je.getTransfer(g.map.colorSpace)===st,premultipliedAlpha:g.premultipliedAlpha,doubleSided:g.side===In,flipSided:g.side===Wt,useDepthPacking:g.depthPacking>=0,depthPacking:g.depthPacking||0,index0AttributeName:g.index0AttributeName,extensionClipCullDistance:Ct&&g.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ct&&g.extensions.multiDraw===!0||me)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:g.customProgramCacheKey()};return Ze.vertexUv1s=l.has(1),Ze.vertexUv2s=l.has(2),Ze.vertexUv3s=l.has(3),l.clear(),Ze}function C(g){let D=[];if(g.shaderID?D.push(g.shaderID):(D.push(g.customVertexShaderID),D.push(g.customFragmentShaderID)),g.defines!==void 0)for(let L in g.defines)D.push(L),D.push(g.defines[L]);return g.isRawShaderMaterial===!1&&(E(D,g),A(D,g),D.push(n.outputColorSpace)),D.push(g.customProgramCacheKey),D.join()}function E(g,D){g.push(D.precision),g.push(D.outputColorSpace),g.push(D.envMapMode),g.push(D.envMapCubeUVHeight),g.push(D.mapUv),g.push(D.alphaMapUv),g.push(D.lightMapUv),g.push(D.aoMapUv),g.push(D.bumpMapUv),g.push(D.normalMapUv),g.push(D.displacementMapUv),g.push(D.emissiveMapUv),g.push(D.metalnessMapUv),g.push(D.roughnessMapUv),g.push(D.anisotropyMapUv),g.push(D.clearcoatMapUv),g.push(D.clearcoatNormalMapUv),g.push(D.clearcoatRoughnessMapUv),g.push(D.iridescenceMapUv),g.push(D.iridescenceThicknessMapUv),g.push(D.sheenColorMapUv),g.push(D.sheenRoughnessMapUv),g.push(D.specularMapUv),g.push(D.specularColorMapUv),g.push(D.specularIntensityMapUv),g.push(D.transmissionMapUv),g.push(D.thicknessMapUv),g.push(D.combine),g.push(D.fogExp2),g.push(D.sizeAttenuation),g.push(D.morphTargetsCount),g.push(D.morphAttributeCount),g.push(D.numDirLights),g.push(D.numPointLights),g.push(D.numSpotLights),g.push(D.numSpotLightMaps),g.push(D.numHemiLights),g.push(D.numRectAreaLights),g.push(D.numDirLightShadows),g.push(D.numPointLightShadows),g.push(D.numSpotLightShadows),g.push(D.numSpotLightShadowsWithMaps),g.push(D.numLightProbes),g.push(D.shadowMapType),g.push(D.toneMapping),g.push(D.numClippingPlanes),g.push(D.numClipIntersection),g.push(D.depthPacking)}function A(g,D){a.disableAll(),D.supportsVertexTextures&&a.enable(0),D.instancing&&a.enable(1),D.instancingColor&&a.enable(2),D.instancingMorph&&a.enable(3),D.matcap&&a.enable(4),D.envMap&&a.enable(5),D.normalMapObjectSpace&&a.enable(6),D.normalMapTangentSpace&&a.enable(7),D.clearcoat&&a.enable(8),D.iridescence&&a.enable(9),D.alphaTest&&a.enable(10),D.vertexColors&&a.enable(11),D.vertexAlphas&&a.enable(12),D.vertexUv1s&&a.enable(13),D.vertexUv2s&&a.enable(14),D.vertexUv3s&&a.enable(15),D.vertexTangents&&a.enable(16),D.anisotropy&&a.enable(17),D.alphaHash&&a.enable(18),D.batching&&a.enable(19),D.dispersion&&a.enable(20),D.batchingColor&&a.enable(21),g.push(a.mask),a.disableAll(),D.fog&&a.enable(0),D.useFog&&a.enable(1),D.flatShading&&a.enable(2),D.logarithmicDepthBuffer&&a.enable(3),D.reverseDepthBuffer&&a.enable(4),D.skinning&&a.enable(5),D.morphTargets&&a.enable(6),D.morphNormals&&a.enable(7),D.morphColors&&a.enable(8),D.premultipliedAlpha&&a.enable(9),D.shadowMapEnabled&&a.enable(10),D.doubleSided&&a.enable(11),D.flipSided&&a.enable(12),D.useDepthPacking&&a.enable(13),D.dithering&&a.enable(14),D.transmission&&a.enable(15),D.sheen&&a.enable(16),D.opaque&&a.enable(17),D.pointsUvs&&a.enable(18),D.decodeVideoTexture&&a.enable(19),D.alphaToCoverage&&a.enable(20),g.push(a.mask)}function y(g){let D=_[g.type],L;if(D){let I=vn[D];L=mf.clone(I.uniforms)}else L=g.uniforms;return L}function B(g,D){let L;for(let I=0,O=x.length;I<O;I++){let z=x[I];if(z.cacheKey===D){L=z,++L.usedTimes;break}}return L===void 0&&(L=new B1(n,D,g,s),x.push(L)),L}function M(g){if(--g.usedTimes===0){let D=x.indexOf(g);x[D]=x[x.length-1],x.pop(),g.destroy()}}function w(g){c.remove(g)}function k(){c.dispose()}return{getParameters:p,getProgramCacheKey:C,getUniforms:y,acquireProgram:B,releaseProgram:M,releaseShaderCache:w,programs:x,dispose:k}}function b1(){let n=new WeakMap;function e(o){return n.has(o)}function t(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function r(o,a,c){n.get(o)[a]=c}function s(){n=new WeakMap}return{has:e,get:t,remove:i,update:r,dispose:s}}function F1(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function Bx(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Mx(){let n=[],e=0,t=[],i=[],r=[];function s(){e=0,t.length=0,i.length=0,r.length=0}function o(h,u,f,d,_,m){let p=n[e];return p===void 0?(p={id:h.id,object:h,geometry:u,material:f,groupOrder:d,renderOrder:h.renderOrder,z:_,group:m},n[e]=p):(p.id=h.id,p.object=h,p.geometry=u,p.material=f,p.groupOrder=d,p.renderOrder=h.renderOrder,p.z=_,p.group=m),e++,p}function a(h,u,f,d,_,m){let p=o(h,u,f,d,_,m);f.transmission>0?i.push(p):f.transparent===!0?r.push(p):t.push(p)}function c(h,u,f,d,_,m){let p=o(h,u,f,d,_,m);f.transmission>0?i.unshift(p):f.transparent===!0?r.unshift(p):t.unshift(p)}function l(h,u){t.length>1&&t.sort(h||F1),i.length>1&&i.sort(u||Bx),r.length>1&&r.sort(u||Bx)}function x(){for(let h=e,u=n.length;h<u;h++){let f=n[h];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:i,transparent:r,init:s,push:a,unshift:c,finish:x,sort:l}}function w1(){let n=new WeakMap;function e(i,r){let s=n.get(i),o;return s===void 0?(o=new Mx,n.set(i,[o])):r>=s.length?(o=new Mx,s.push(o)):o=s[r],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function S1(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new N,color:new Ve};break;case"SpotLight":t={position:new N,direction:new N,color:new Ve,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new N,color:new Ve,distance:0,decay:0};break;case"HemisphereLight":t={direction:new N,skyColor:new Ve,groundColor:new Ve};break;case"RectAreaLight":t={color:new Ve,position:new N,halfWidth:new N,halfHeight:new N};break}return n[e.id]=t,t}}}function T1(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ee};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ee};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ee,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var P1=0;function R1(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function I1(n){let e=new S1,t=T1(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new N);let r=new N,s=new xt,o=new xt;function a(l){let x=0,h=0,u=0;for(let k=0;k<9;k++)i.probe[k].set(0,0,0);let f=0,d=0,_=0,m=0,p=0,C=0,E=0,A=0,y=0,B=0,M=0;l.sort(R1);for(let k=0,g=l.length;k<g;k++){let D=l[k],L=D.color,I=D.intensity,O=D.distance,z=D.shadow&&D.shadow.map?D.shadow.map.texture:null;if(D.isAmbientLight)x+=L.r*I,h+=L.g*I,u+=L.b*I;else if(D.isLightProbe){for(let v=0;v<9;v++)i.probe[v].addScaledVector(D.sh.coefficients[v],I);M++}else if(D.isDirectionalLight){let v=e.get(D);if(v.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let P=D.shadow,R=t.get(D);R.shadowIntensity=P.intensity,R.shadowBias=P.bias,R.shadowNormalBias=P.normalBias,R.shadowRadius=P.radius,R.shadowMapSize=P.mapSize,i.directionalShadow[f]=R,i.directionalShadowMap[f]=z,i.directionalShadowMatrix[f]=D.shadow.matrix,C++}i.directional[f]=v,f++}else if(D.isSpotLight){let v=e.get(D);v.position.setFromMatrixPosition(D.matrixWorld),v.color.copy(L).multiplyScalar(I),v.distance=O,v.coneCos=Math.cos(D.angle),v.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),v.decay=D.decay,i.spot[_]=v;let P=D.shadow;if(D.map&&(i.spotLightMap[y]=D.map,y++,P.updateMatrices(D),D.castShadow&&B++),i.spotLightMatrix[_]=P.matrix,D.castShadow){let R=t.get(D);R.shadowIntensity=P.intensity,R.shadowBias=P.bias,R.shadowNormalBias=P.normalBias,R.shadowRadius=P.radius,R.shadowMapSize=P.mapSize,i.spotShadow[_]=R,i.spotShadowMap[_]=z,A++}_++}else if(D.isRectAreaLight){let v=e.get(D);v.color.copy(L).multiplyScalar(I),v.halfWidth.set(D.width*.5,0,0),v.halfHeight.set(0,D.height*.5,0),i.rectArea[m]=v,m++}else if(D.isPointLight){let v=e.get(D);if(v.color.copy(D.color).multiplyScalar(D.intensity),v.distance=D.distance,v.decay=D.decay,D.castShadow){let P=D.shadow,R=t.get(D);R.shadowIntensity=P.intensity,R.shadowBias=P.bias,R.shadowNormalBias=P.normalBias,R.shadowRadius=P.radius,R.shadowMapSize=P.mapSize,R.shadowCameraNear=P.camera.near,R.shadowCameraFar=P.camera.far,i.pointShadow[d]=R,i.pointShadowMap[d]=z,i.pointShadowMatrix[d]=D.shadow.matrix,E++}i.point[d]=v,d++}else if(D.isHemisphereLight){let v=e.get(D);v.skyColor.copy(D.color).multiplyScalar(I),v.groundColor.copy(D.groundColor).multiplyScalar(I),i.hemi[p]=v,p++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Ae.LTC_FLOAT_1,i.rectAreaLTC2=Ae.LTC_FLOAT_2):(i.rectAreaLTC1=Ae.LTC_HALF_1,i.rectAreaLTC2=Ae.LTC_HALF_2)),i.ambient[0]=x,i.ambient[1]=h,i.ambient[2]=u;let w=i.hash;(w.directionalLength!==f||w.pointLength!==d||w.spotLength!==_||w.rectAreaLength!==m||w.hemiLength!==p||w.numDirectionalShadows!==C||w.numPointShadows!==E||w.numSpotShadows!==A||w.numSpotMaps!==y||w.numLightProbes!==M)&&(i.directional.length=f,i.spot.length=_,i.rectArea.length=m,i.point.length=d,i.hemi.length=p,i.directionalShadow.length=C,i.directionalShadowMap.length=C,i.pointShadow.length=E,i.pointShadowMap.length=E,i.spotShadow.length=A,i.spotShadowMap.length=A,i.directionalShadowMatrix.length=C,i.pointShadowMatrix.length=E,i.spotLightMatrix.length=A+y-B,i.spotLightMap.length=y,i.numSpotLightShadowsWithMaps=B,i.numLightProbes=M,w.directionalLength=f,w.pointLength=d,w.spotLength=_,w.rectAreaLength=m,w.hemiLength=p,w.numDirectionalShadows=C,w.numPointShadows=E,w.numSpotShadows=A,w.numSpotMaps=y,w.numLightProbes=M,i.version=P1++)}function c(l,x){let h=0,u=0,f=0,d=0,_=0,m=x.matrixWorldInverse;for(let p=0,C=l.length;p<C;p++){let E=l[p];if(E.isDirectionalLight){let A=i.directional[h];A.direction.setFromMatrixPosition(E.matrixWorld),r.setFromMatrixPosition(E.target.matrixWorld),A.direction.sub(r),A.direction.transformDirection(m),h++}else if(E.isSpotLight){let A=i.spot[f];A.position.setFromMatrixPosition(E.matrixWorld),A.position.applyMatrix4(m),A.direction.setFromMatrixPosition(E.matrixWorld),r.setFromMatrixPosition(E.target.matrixWorld),A.direction.sub(r),A.direction.transformDirection(m),f++}else if(E.isRectAreaLight){let A=i.rectArea[d];A.position.setFromMatrixPosition(E.matrixWorld),A.position.applyMatrix4(m),o.identity(),s.copy(E.matrixWorld),s.premultiply(m),o.extractRotation(s),A.halfWidth.set(E.width*.5,0,0),A.halfHeight.set(0,E.height*.5,0),A.halfWidth.applyMatrix4(o),A.halfHeight.applyMatrix4(o),d++}else if(E.isPointLight){let A=i.point[u];A.position.setFromMatrixPosition(E.matrixWorld),A.position.applyMatrix4(m),u++}else if(E.isHemisphereLight){let A=i.hemi[_];A.direction.setFromMatrixPosition(E.matrixWorld),A.direction.transformDirection(m),_++}}}return{setup:a,setupView:c,state:i}}function Dx(n){let e=new I1(n),t=[],i=[];function r(x){l.camera=x,t.length=0,i.length=0}function s(x){t.push(x)}function o(x){i.push(x)}function a(){e.setup(t)}function c(x){e.setupView(t,x)}let l={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:r,state:l,setupLights:a,setupLightsView:c,pushLight:s,pushShadow:o}}function L1(n){let e=new WeakMap;function t(r,s=0){let o=e.get(r),a;return o===void 0?(a=new Dx(n),e.set(r,[a])):s>=o.length?(a=new Dx(n),o.push(a)):a=o[s],a}function i(){e=new WeakMap}return{get:t,dispose:i}}var H0=class extends ei{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=zd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},G0=class extends ei{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},k1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,N1=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function U1(n,e,t){let i=new Vr,r=new Ee,s=new Ee,o=new pt,a=new H0({depthPacking:Vd}),c=new G0,l={},x=t.maxTextureSize,h={[jn]:Wt,[Wt]:jn,[In]:In},u=new _n({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ee},radius:{value:4}},vertexShader:k1,fragmentShader:N1}),f=u.clone();f.defines.HORIZONTAL_PASS=1;let d=new Lt;d.setAttribute("position",new yt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new lt(d,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ix;let p=this.type;this.render=function(B,M,w){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||B.length===0)return;let k=n.getRenderTarget(),g=n.getActiveCubeFace(),D=n.getActiveMipmapLevel(),L=n.state;L.setBlending($n),L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let I=p!==Pn&&this.type===Pn,O=p===Pn&&this.type!==Pn;for(let z=0,v=B.length;z<v;z++){let P=B[z],R=P.shadow;if(R===void 0){console.warn("THREE.WebGLShadowMap:",P,"has no shadow.");continue}if(R.autoUpdate===!1&&R.needsUpdate===!1)continue;r.copy(R.mapSize);let H=R.getFrameExtents();if(r.multiply(H),s.copy(R.mapSize),(r.x>x||r.y>x)&&(r.x>x&&(s.x=Math.floor(x/H.x),r.x=s.x*H.x,R.mapSize.x=s.x),r.y>x&&(s.y=Math.floor(x/H.y),r.y=s.y*H.y,R.mapSize.y=s.y)),R.map===null||I===!0||O===!0){let $=this.type!==Pn?{minFilter:on,magFilter:on}:{};R.map!==null&&R.map.dispose(),R.map=new Un(r.x,r.y,$),R.map.texture.name=P.name+".shadowMap",R.camera.updateProjectionMatrix()}n.setRenderTarget(R.map),n.clear();let K=R.getViewportCount();for(let $=0;$<K;$++){let ie=R.getViewport($);o.set(s.x*ie.x,s.y*ie.y,s.x*ie.z,s.y*ie.w),L.viewport(o),R.updateMatrices(P,$),i=R.getFrustum(),A(M,w,R.camera,P,this.type)}R.isPointLightShadow!==!0&&this.type===Pn&&C(R,w),R.needsUpdate=!1}p=this.type,m.needsUpdate=!1,n.setRenderTarget(k,g,D)};function C(B,M){let w=e.update(_);u.defines.VSM_SAMPLES!==B.blurSamples&&(u.defines.VSM_SAMPLES=B.blurSamples,f.defines.VSM_SAMPLES=B.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),B.mapPass===null&&(B.mapPass=new Un(r.x,r.y)),u.uniforms.shadow_pass.value=B.map.texture,u.uniforms.resolution.value=B.mapSize,u.uniforms.radius.value=B.radius,n.setRenderTarget(B.mapPass),n.clear(),n.renderBufferDirect(M,null,w,u,_,null),f.uniforms.shadow_pass.value=B.mapPass.texture,f.uniforms.resolution.value=B.mapSize,f.uniforms.radius.value=B.radius,n.setRenderTarget(B.map),n.clear(),n.renderBufferDirect(M,null,w,f,_,null)}function E(B,M,w,k){let g=null,D=w.isPointLight===!0?B.customDistanceMaterial:B.customDepthMaterial;if(D!==void 0)g=D;else if(g=w.isPointLight===!0?c:a,n.localClippingEnabled&&M.clipShadows===!0&&Array.isArray(M.clippingPlanes)&&M.clippingPlanes.length!==0||M.displacementMap&&M.displacementScale!==0||M.alphaMap&&M.alphaTest>0||M.map&&M.alphaTest>0){let L=g.uuid,I=M.uuid,O=l[L];O===void 0&&(O={},l[L]=O);let z=O[I];z===void 0&&(z=g.clone(),O[I]=z,M.addEventListener("dispose",y)),g=z}if(g.visible=M.visible,g.wireframe=M.wireframe,k===Pn?g.side=M.shadowSide!==null?M.shadowSide:M.side:g.side=M.shadowSide!==null?M.shadowSide:h[M.side],g.alphaMap=M.alphaMap,g.alphaTest=M.alphaTest,g.map=M.map,g.clipShadows=M.clipShadows,g.clippingPlanes=M.clippingPlanes,g.clipIntersection=M.clipIntersection,g.displacementMap=M.displacementMap,g.displacementScale=M.displacementScale,g.displacementBias=M.displacementBias,g.wireframeLinewidth=M.wireframeLinewidth,g.linewidth=M.linewidth,w.isPointLight===!0&&g.isMeshDistanceMaterial===!0){let L=n.properties.get(g);L.light=w}return g}function A(B,M,w,k,g){if(B.visible===!1)return;if(B.layers.test(M.layers)&&(B.isMesh||B.isLine||B.isPoints)&&(B.castShadow||B.receiveShadow&&g===Pn)&&(!B.frustumCulled||i.intersectsObject(B))){B.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,B.matrixWorld);let I=e.update(B),O=B.material;if(Array.isArray(O)){let z=I.groups;for(let v=0,P=z.length;v<P;v++){let R=z[v],H=O[R.materialIndex];if(H&&H.visible){let K=E(B,H,k,g);B.onBeforeShadow(n,B,M,w,I,K,R),n.renderBufferDirect(w,null,I,K,B,R),B.onAfterShadow(n,B,M,w,I,K,R)}}}else if(O.visible){let z=E(B,O,k,g);B.onBeforeShadow(n,B,M,w,I,z,null),n.renderBufferDirect(w,null,I,z,B,null),B.onAfterShadow(n,B,M,w,I,z,null)}}let L=B.children;for(let I=0,O=L.length;I<O;I++)A(L[I],M,w,k,g)}function y(B){B.target.removeEventListener("dispose",y);for(let w in l){let k=l[w],g=B.target.uuid;g in k&&(k[g].dispose(),delete k[g])}}}var O1={[qa]:Ya,[Za]:Ja,[Ka]:ja,[cr]:$a,[Ya]:qa,[Ja]:Za,[ja]:Ka,[$a]:cr};function z1(n){function e(){let V=!1,_e=new pt,J=null,ae=new pt(0,0,0,0);return{setMask:function(Ce){J!==Ce&&!V&&(n.colorMask(Ce,Ce,Ce,Ce),J=Ce)},setLocked:function(Ce){V=Ce},setClear:function(Ce,ye,Ye,Ct,zt){zt===!0&&(Ce*=Ct,ye*=Ct,Ye*=Ct),_e.set(Ce,ye,Ye,Ct),ae.equals(_e)===!1&&(n.clearColor(Ce,ye,Ye,Ct),ae.copy(_e))},reset:function(){V=!1,J=null,ae.set(-1,0,0,0)}}}function t(){let V=!1,_e=!1,J=null,ae=null,Ce=null;return{setReversed:function(ye){_e=ye},setTest:function(ye){ye?Q(n.DEPTH_TEST):re(n.DEPTH_TEST)},setMask:function(ye){J!==ye&&!V&&(n.depthMask(ye),J=ye)},setFunc:function(ye){if(_e&&(ye=O1[ye]),ae!==ye){switch(ye){case qa:n.depthFunc(n.NEVER);break;case Ya:n.depthFunc(n.ALWAYS);break;case Za:n.depthFunc(n.LESS);break;case cr:n.depthFunc(n.LEQUAL);break;case Ka:n.depthFunc(n.EQUAL);break;case $a:n.depthFunc(n.GEQUAL);break;case Ja:n.depthFunc(n.GREATER);break;case ja:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}ae=ye}},setLocked:function(ye){V=ye},setClear:function(ye){Ce!==ye&&(n.clearDepth(ye),Ce=ye)},reset:function(){V=!1,J=null,ae=null,Ce=null}}}function i(){let V=!1,_e=null,J=null,ae=null,Ce=null,ye=null,Ye=null,Ct=null,zt=null;return{setTest:function(Ze){V||(Ze?Q(n.STENCIL_TEST):re(n.STENCIL_TEST))},setMask:function(Ze){_e!==Ze&&!V&&(n.stencilMask(Ze),_e=Ze)},setFunc:function(Ze,Vt,Dn){(J!==Ze||ae!==Vt||Ce!==Dn)&&(n.stencilFunc(Ze,Vt,Dn),J=Ze,ae=Vt,Ce=Dn)},setOp:function(Ze,Vt,Dn){(ye!==Ze||Ye!==Vt||Ct!==Dn)&&(n.stencilOp(Ze,Vt,Dn),ye=Ze,Ye=Vt,Ct=Dn)},setLocked:function(Ze){V=Ze},setClear:function(Ze){zt!==Ze&&(n.clearStencil(Ze),zt=Ze)},reset:function(){V=!1,_e=null,J=null,ae=null,Ce=null,ye=null,Ye=null,Ct=null,zt=null}}}let r=new e,s=new t,o=new i,a=new WeakMap,c=new WeakMap,l={},x={},h=new WeakMap,u=[],f=null,d=!1,_=null,m=null,p=null,C=null,E=null,A=null,y=null,B=new Ve(0,0,0),M=0,w=!1,k=null,g=null,D=null,L=null,I=null,O=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,v=0,P=n.getParameter(n.VERSION);P.indexOf("WebGL")!==-1?(v=parseFloat(/^WebGL (\d)/.exec(P)[1]),z=v>=1):P.indexOf("OpenGL ES")!==-1&&(v=parseFloat(/^OpenGL ES (\d)/.exec(P)[1]),z=v>=2);let R=null,H={},K=n.getParameter(n.SCISSOR_BOX),$=n.getParameter(n.VIEWPORT),ie=new pt().fromArray(K),ee=new pt().fromArray($);function U(V,_e,J,ae){let Ce=new Uint8Array(4),ye=n.createTexture();n.bindTexture(V,ye),n.texParameteri(V,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(V,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ye=0;Ye<J;Ye++)V===n.TEXTURE_3D||V===n.TEXTURE_2D_ARRAY?n.texImage3D(_e,0,n.RGBA,1,1,ae,0,n.RGBA,n.UNSIGNED_BYTE,Ce):n.texImage2D(_e+Ye,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Ce);return ye}let X={};X[n.TEXTURE_2D]=U(n.TEXTURE_2D,n.TEXTURE_2D,1),X[n.TEXTURE_CUBE_MAP]=U(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),X[n.TEXTURE_2D_ARRAY]=U(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),X[n.TEXTURE_3D]=U(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),s.setClear(1),o.setClear(0),Q(n.DEPTH_TEST),s.setFunc(cr),xe(!1),ce(Pl),Q(n.CULL_FACE),S($n);function Q(V){l[V]!==!0&&(n.enable(V),l[V]=!0)}function re(V){l[V]!==!1&&(n.disable(V),l[V]=!1)}function pe(V,_e){return x[V]!==_e?(n.bindFramebuffer(V,_e),x[V]=_e,V===n.DRAW_FRAMEBUFFER&&(x[n.FRAMEBUFFER]=_e),V===n.FRAMEBUFFER&&(x[n.DRAW_FRAMEBUFFER]=_e),!0):!1}function se(V,_e){let J=u,ae=!1;if(V){J=h.get(_e),J===void 0&&(J=[],h.set(_e,J));let Ce=V.textures;if(J.length!==Ce.length||J[0]!==n.COLOR_ATTACHMENT0){for(let ye=0,Ye=Ce.length;ye<Ye;ye++)J[ye]=n.COLOR_ATTACHMENT0+ye;J.length=Ce.length,ae=!0}}else J[0]!==n.BACK&&(J[0]=n.BACK,ae=!0);ae&&n.drawBuffers(J)}function me(V){return f!==V?(n.useProgram(V),f=V,!0):!1}let Ie={[Ci]:n.FUNC_ADD,[dd]:n.FUNC_SUBTRACT,[fd]:n.FUNC_REVERSE_SUBTRACT};Ie[pd]=n.MIN,Ie[md]=n.MAX;let j={[Ed]:n.ZERO,[gd]:n.ONE,[Ad]:n.SRC_COLOR,[Wa]:n.SRC_ALPHA,[Md]:n.SRC_ALPHA_SATURATE,[yd]:n.DST_COLOR,[vd]:n.DST_ALPHA,[Cd]:n.ONE_MINUS_SRC_COLOR,[Xa]:n.ONE_MINUS_SRC_ALPHA,[Bd]:n.ONE_MINUS_DST_COLOR,[_d]:n.ONE_MINUS_DST_ALPHA,[Dd]:n.CONSTANT_COLOR,[bd]:n.ONE_MINUS_CONSTANT_COLOR,[Fd]:n.CONSTANT_ALPHA,[wd]:n.ONE_MINUS_CONSTANT_ALPHA};function S(V,_e,J,ae,Ce,ye,Ye,Ct,zt,Ze){if(V===$n){d===!0&&(re(n.BLEND),d=!1);return}if(d===!1&&(Q(n.BLEND),d=!0),V!==hd){if(V!==_||Ze!==w){if((m!==Ci||E!==Ci)&&(n.blendEquation(n.FUNC_ADD),m=Ci,E=Ci),Ze)switch(V){case rr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Rl:n.blendFunc(n.ONE,n.ONE);break;case Il:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Ll:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",V);break}else switch(V){case rr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Rl:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case Il:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Ll:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",V);break}p=null,C=null,A=null,y=null,B.set(0,0,0),M=0,_=V,w=Ze}return}Ce=Ce||_e,ye=ye||J,Ye=Ye||ae,(_e!==m||Ce!==E)&&(n.blendEquationSeparate(Ie[_e],Ie[Ce]),m=_e,E=Ce),(J!==p||ae!==C||ye!==A||Ye!==y)&&(n.blendFuncSeparate(j[J],j[ae],j[ye],j[Ye]),p=J,C=ae,A=ye,y=Ye),(Ct.equals(B)===!1||zt!==M)&&(n.blendColor(Ct.r,Ct.g,Ct.b,zt),B.copy(Ct),M=zt),_=V,w=!1}function ue(V,_e){V.side===In?re(n.CULL_FACE):Q(n.CULL_FACE);let J=V.side===Wt;_e&&(J=!J),xe(J),V.blending===rr&&V.transparent===!1?S($n):S(V.blending,V.blendEquation,V.blendSrc,V.blendDst,V.blendEquationAlpha,V.blendSrcAlpha,V.blendDstAlpha,V.blendColor,V.blendAlpha,V.premultipliedAlpha),s.setFunc(V.depthFunc),s.setTest(V.depthTest),s.setMask(V.depthWrite),r.setMask(V.colorWrite);let ae=V.stencilWrite;o.setTest(ae),ae&&(o.setMask(V.stencilWriteMask),o.setFunc(V.stencilFunc,V.stencilRef,V.stencilFuncMask),o.setOp(V.stencilFail,V.stencilZFail,V.stencilZPass)),De(V.polygonOffset,V.polygonOffsetFactor,V.polygonOffsetUnits),V.alphaToCoverage===!0?Q(n.SAMPLE_ALPHA_TO_COVERAGE):re(n.SAMPLE_ALPHA_TO_COVERAGE)}function xe(V){k!==V&&(V?n.frontFace(n.CW):n.frontFace(n.CCW),k=V)}function ce(V){V!==ld?(Q(n.CULL_FACE),V!==g&&(V===Pl?n.cullFace(n.BACK):V===xd?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):re(n.CULL_FACE),g=V}function le(V){V!==D&&(z&&n.lineWidth(V),D=V)}function De(V,_e,J){V?(Q(n.POLYGON_OFFSET_FILL),(L!==_e||I!==J)&&(n.polygonOffset(_e,J),L=_e,I=J)):re(n.POLYGON_OFFSET_FILL)}function de(V){V?Q(n.SCISSOR_TEST):re(n.SCISSOR_TEST)}function T(V){V===void 0&&(V=n.TEXTURE0+O-1),R!==V&&(n.activeTexture(V),R=V)}function b(V,_e,J){J===void 0&&(R===null?J=n.TEXTURE0+O-1:J=R);let ae=H[J];ae===void 0&&(ae={type:void 0,texture:void 0},H[J]=ae),(ae.type!==V||ae.texture!==_e)&&(R!==J&&(n.activeTexture(J),R=J),n.bindTexture(V,_e||X[V]),ae.type=V,ae.texture=_e)}function q(){let V=H[R];V!==void 0&&V.type!==void 0&&(n.bindTexture(V.type,null),V.type=void 0,V.texture=void 0)}function te(){try{n.compressedTexImage2D.apply(n,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function oe(){try{n.compressedTexImage3D.apply(n,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function ne(){try{n.texSubImage2D.apply(n,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Se(){try{n.texSubImage3D.apply(n,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function ge(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Be(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Xe(){try{n.texStorage2D.apply(n,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function he(){try{n.texStorage3D.apply(n,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Me(){try{n.texImage2D.apply(n,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Ue(){try{n.texImage3D.apply(n,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Oe(V){ie.equals(V)===!1&&(n.scissor(V.x,V.y,V.z,V.w),ie.copy(V))}function be(V){ee.equals(V)===!1&&(n.viewport(V.x,V.y,V.z,V.w),ee.copy(V))}function qe(V,_e){let J=c.get(_e);J===void 0&&(J=new WeakMap,c.set(_e,J));let ae=J.get(V);ae===void 0&&(ae=n.getUniformBlockIndex(_e,V.name),J.set(V,ae))}function ze(V,_e){let ae=c.get(_e).get(V);a.get(_e)!==ae&&(n.uniformBlockBinding(_e,ae,V.__bindingPointIndex),a.set(_e,ae))}function nt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),l={},R=null,H={},x={},h=new WeakMap,u=[],f=null,d=!1,_=null,m=null,p=null,C=null,E=null,A=null,y=null,B=new Ve(0,0,0),M=0,w=!1,k=null,g=null,D=null,L=null,I=null,ie.set(0,0,n.canvas.width,n.canvas.height),ee.set(0,0,n.canvas.width,n.canvas.height),r.reset(),s.reset(),o.reset()}return{buffers:{color:r,depth:s,stencil:o},enable:Q,disable:re,bindFramebuffer:pe,drawBuffers:se,useProgram:me,setBlending:S,setMaterial:ue,setFlipSided:xe,setCullFace:ce,setLineWidth:le,setPolygonOffset:De,setScissorTest:de,activeTexture:T,bindTexture:b,unbindTexture:q,compressedTexImage2D:te,compressedTexImage3D:oe,texImage2D:Me,texImage3D:Ue,updateUBOMapping:qe,uniformBlockBinding:ze,texStorage2D:Xe,texStorage3D:he,texSubImage2D:ne,texSubImage3D:Se,compressedTexSubImage2D:ge,compressedTexSubImage3D:Be,scissor:Oe,viewport:be,reset:nt}}function bx(n,e,t,i){let r=V1(i);switch(t){case Ox:return n*e;case Vx:return n*e;case Hx:return n*e*2;case Gx:return n*e/r.components*r.byteLength;case Ac:return n*e/r.components*r.byteLength;case Wx:return n*e*2/r.components*r.byteLength;case Cc:return n*e*2/r.components*r.byteLength;case zx:return n*e*3/r.components*r.byteLength;case gn:return n*e*4/r.components*r.byteLength;case vc:return n*e*4/r.components*r.byteLength;case Os:case zs:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Vs:case Hs:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case i0:case s0:return Math.max(n,16)*Math.max(e,8)/4;case n0:case r0:return Math.max(n,8)*Math.max(e,8)/2;case o0:case a0:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case c0:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case l0:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case x0:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case u0:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case h0:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case d0:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case f0:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case p0:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case m0:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case E0:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case g0:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case A0:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case C0:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case v0:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case _0:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Gs:case y0:case B0:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Xx:case M0:return Math.ceil(n/4)*Math.ceil(e/4)*8;case D0:case b0:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function V1(n){switch(n){case Nn:case kx:return{byteLength:1,components:1};case Or:case Nx:case Yr:return{byteLength:2,components:1};case Ec:case gc:return{byteLength:2,components:4};case Mi:case mc:case Ln:return{byteLength:4,components:1};case Ux:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}function H1(n,e,t,i,r,s,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ee,x=new WeakMap,h,u=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function d(T,b){return f?new OffscreenCanvas(T,b):$s("canvas")}function _(T,b,q){let te=1,oe=de(T);if((oe.width>q||oe.height>q)&&(te=q/Math.max(oe.width,oe.height)),te<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){let ne=Math.floor(te*oe.width),Se=Math.floor(te*oe.height);h===void 0&&(h=d(ne,Se));let ge=b?d(ne,Se):h;return ge.width=ne,ge.height=Se,ge.getContext("2d").drawImage(T,0,0,ne,Se),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+oe.width+"x"+oe.height+") to ("+ne+"x"+Se+")."),ge}else return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+oe.width+"x"+oe.height+")."),T;return T}function m(T){return T.generateMipmaps&&T.minFilter!==on&&T.minFilter!==En}function p(T){n.generateMipmap(T)}function C(T,b,q,te,oe=!1){if(T!==null){if(n[T]!==void 0)return n[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let ne=b;if(b===n.RED&&(q===n.FLOAT&&(ne=n.R32F),q===n.HALF_FLOAT&&(ne=n.R16F),q===n.UNSIGNED_BYTE&&(ne=n.R8)),b===n.RED_INTEGER&&(q===n.UNSIGNED_BYTE&&(ne=n.R8UI),q===n.UNSIGNED_SHORT&&(ne=n.R16UI),q===n.UNSIGNED_INT&&(ne=n.R32UI),q===n.BYTE&&(ne=n.R8I),q===n.SHORT&&(ne=n.R16I),q===n.INT&&(ne=n.R32I)),b===n.RG&&(q===n.FLOAT&&(ne=n.RG32F),q===n.HALF_FLOAT&&(ne=n.RG16F),q===n.UNSIGNED_BYTE&&(ne=n.RG8)),b===n.RG_INTEGER&&(q===n.UNSIGNED_BYTE&&(ne=n.RG8UI),q===n.UNSIGNED_SHORT&&(ne=n.RG16UI),q===n.UNSIGNED_INT&&(ne=n.RG32UI),q===n.BYTE&&(ne=n.RG8I),q===n.SHORT&&(ne=n.RG16I),q===n.INT&&(ne=n.RG32I)),b===n.RGB_INTEGER&&(q===n.UNSIGNED_BYTE&&(ne=n.RGB8UI),q===n.UNSIGNED_SHORT&&(ne=n.RGB16UI),q===n.UNSIGNED_INT&&(ne=n.RGB32UI),q===n.BYTE&&(ne=n.RGB8I),q===n.SHORT&&(ne=n.RGB16I),q===n.INT&&(ne=n.RGB32I)),b===n.RGBA_INTEGER&&(q===n.UNSIGNED_BYTE&&(ne=n.RGBA8UI),q===n.UNSIGNED_SHORT&&(ne=n.RGBA16UI),q===n.UNSIGNED_INT&&(ne=n.RGBA32UI),q===n.BYTE&&(ne=n.RGBA8I),q===n.SHORT&&(ne=n.RGBA16I),q===n.INT&&(ne=n.RGBA32I)),b===n.RGB&&q===n.UNSIGNED_INT_5_9_9_9_REV&&(ne=n.RGB9_E5),b===n.RGBA){let Se=oe?qs:Je.getTransfer(te);q===n.FLOAT&&(ne=n.RGBA32F),q===n.HALF_FLOAT&&(ne=n.RGBA16F),q===n.UNSIGNED_BYTE&&(ne=Se===st?n.SRGB8_ALPHA8:n.RGBA8),q===n.UNSIGNED_SHORT_4_4_4_4&&(ne=n.RGBA4),q===n.UNSIGNED_SHORT_5_5_5_1&&(ne=n.RGB5_A1)}return(ne===n.R16F||ne===n.R32F||ne===n.RG16F||ne===n.RG32F||ne===n.RGBA16F||ne===n.RGBA32F)&&e.get("EXT_color_buffer_float"),ne}function E(T,b){let q;return T?b===null||b===Mi||b===ur?q=n.DEPTH24_STENCIL8:b===Ln?q=n.DEPTH32F_STENCIL8:b===Or&&(q=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Mi||b===ur?q=n.DEPTH_COMPONENT24:b===Ln?q=n.DEPTH_COMPONENT32F:b===Or&&(q=n.DEPTH_COMPONENT16),q}function A(T,b){return m(T)===!0||T.isFramebufferTexture&&T.minFilter!==on&&T.minFilter!==En?Math.log2(Math.max(b.width,b.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?b.mipmaps.length:1}function y(T){let b=T.target;b.removeEventListener("dispose",y),M(b),b.isVideoTexture&&x.delete(b)}function B(T){let b=T.target;b.removeEventListener("dispose",B),k(b)}function M(T){let b=i.get(T);if(b.__webglInit===void 0)return;let q=T.source,te=u.get(q);if(te){let oe=te[b.__cacheKey];oe.usedTimes--,oe.usedTimes===0&&w(T),Object.keys(te).length===0&&u.delete(q)}i.remove(T)}function w(T){let b=i.get(T);n.deleteTexture(b.__webglTexture);let q=T.source,te=u.get(q);delete te[b.__cacheKey],o.memory.textures--}function k(T){let b=i.get(T);if(T.depthTexture&&T.depthTexture.dispose(),T.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(b.__webglFramebuffer[te]))for(let oe=0;oe<b.__webglFramebuffer[te].length;oe++)n.deleteFramebuffer(b.__webglFramebuffer[te][oe]);else n.deleteFramebuffer(b.__webglFramebuffer[te]);b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer[te])}else{if(Array.isArray(b.__webglFramebuffer))for(let te=0;te<b.__webglFramebuffer.length;te++)n.deleteFramebuffer(b.__webglFramebuffer[te]);else n.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&n.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let te=0;te<b.__webglColorRenderbuffer.length;te++)b.__webglColorRenderbuffer[te]&&n.deleteRenderbuffer(b.__webglColorRenderbuffer[te]);b.__webglDepthRenderbuffer&&n.deleteRenderbuffer(b.__webglDepthRenderbuffer)}let q=T.textures;for(let te=0,oe=q.length;te<oe;te++){let ne=i.get(q[te]);ne.__webglTexture&&(n.deleteTexture(ne.__webglTexture),o.memory.textures--),i.remove(q[te])}i.remove(T)}let g=0;function D(){g=0}function L(){let T=g;return T>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+r.maxTextures),g+=1,T}function I(T){let b=[];return b.push(T.wrapS),b.push(T.wrapT),b.push(T.wrapR||0),b.push(T.magFilter),b.push(T.minFilter),b.push(T.anisotropy),b.push(T.internalFormat),b.push(T.format),b.push(T.type),b.push(T.generateMipmaps),b.push(T.premultiplyAlpha),b.push(T.flipY),b.push(T.unpackAlignment),b.push(T.colorSpace),b.join()}function O(T,b){let q=i.get(T);if(T.isVideoTexture&&le(T),T.isRenderTargetTexture===!1&&T.version>0&&q.__version!==T.version){let te=T.image;if(te===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(te.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{ee(q,T,b);return}}t.bindTexture(n.TEXTURE_2D,q.__webglTexture,n.TEXTURE0+b)}function z(T,b){let q=i.get(T);if(T.version>0&&q.__version!==T.version){ee(q,T,b);return}t.bindTexture(n.TEXTURE_2D_ARRAY,q.__webglTexture,n.TEXTURE0+b)}function v(T,b){let q=i.get(T);if(T.version>0&&q.__version!==T.version){ee(q,T,b);return}t.bindTexture(n.TEXTURE_3D,q.__webglTexture,n.TEXTURE0+b)}function P(T,b){let q=i.get(T);if(T.version>0&&q.__version!==T.version){U(q,T,b);return}t.bindTexture(n.TEXTURE_CUBE_MAP,q.__webglTexture,n.TEXTURE0+b)}let R={[Ur]:n.REPEAT,[yi]:n.CLAMP_TO_EDGE,[t0]:n.MIRRORED_REPEAT},H={[on]:n.NEAREST,[Od]:n.NEAREST_MIPMAP_NEAREST,[fs]:n.NEAREST_MIPMAP_LINEAR,[En]:n.LINEAR,[la]:n.LINEAR_MIPMAP_NEAREST,[Bi]:n.LINEAR_MIPMAP_LINEAR},K={[Gd]:n.NEVER,[Kd]:n.ALWAYS,[Wd]:n.LESS,[qx]:n.LEQUAL,[Xd]:n.EQUAL,[Zd]:n.GEQUAL,[qd]:n.GREATER,[Yd]:n.NOTEQUAL};function $(T,b){if(b.type===Ln&&e.has("OES_texture_float_linear")===!1&&(b.magFilter===En||b.magFilter===la||b.magFilter===fs||b.magFilter===Bi||b.minFilter===En||b.minFilter===la||b.minFilter===fs||b.minFilter===Bi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(T,n.TEXTURE_WRAP_S,R[b.wrapS]),n.texParameteri(T,n.TEXTURE_WRAP_T,R[b.wrapT]),(T===n.TEXTURE_3D||T===n.TEXTURE_2D_ARRAY)&&n.texParameteri(T,n.TEXTURE_WRAP_R,R[b.wrapR]),n.texParameteri(T,n.TEXTURE_MAG_FILTER,H[b.magFilter]),n.texParameteri(T,n.TEXTURE_MIN_FILTER,H[b.minFilter]),b.compareFunction&&(n.texParameteri(T,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(T,n.TEXTURE_COMPARE_FUNC,K[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===on||b.minFilter!==fs&&b.minFilter!==Bi||b.type===Ln&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||i.get(b).__currentAnisotropy){let q=e.get("EXT_texture_filter_anisotropic");n.texParameterf(T,q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,r.getMaxAnisotropy())),i.get(b).__currentAnisotropy=b.anisotropy}}}function ie(T,b){let q=!1;T.__webglInit===void 0&&(T.__webglInit=!0,b.addEventListener("dispose",y));let te=b.source,oe=u.get(te);oe===void 0&&(oe={},u.set(te,oe));let ne=I(b);if(ne!==T.__cacheKey){oe[ne]===void 0&&(oe[ne]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,q=!0),oe[ne].usedTimes++;let Se=oe[T.__cacheKey];Se!==void 0&&(oe[T.__cacheKey].usedTimes--,Se.usedTimes===0&&w(b)),T.__cacheKey=ne,T.__webglTexture=oe[ne].texture}return q}function ee(T,b,q){let te=n.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(te=n.TEXTURE_2D_ARRAY),b.isData3DTexture&&(te=n.TEXTURE_3D);let oe=ie(T,b),ne=b.source;t.bindTexture(te,T.__webglTexture,n.TEXTURE0+q);let Se=i.get(ne);if(ne.version!==Se.__version||oe===!0){t.activeTexture(n.TEXTURE0+q);let ge=Je.getPrimaries(Je.workingColorSpace),Be=b.colorSpace===Kn?null:Je.getPrimaries(b.colorSpace),Xe=b.colorSpace===Kn||ge===Be?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Xe);let he=_(b.image,!1,r.maxTextureSize);he=De(b,he);let Me=s.convert(b.format,b.colorSpace),Ue=s.convert(b.type),Oe=C(b.internalFormat,Me,Ue,b.colorSpace,b.isVideoTexture);$(te,b);let be,qe=b.mipmaps,ze=b.isVideoTexture!==!0,nt=Se.__version===void 0||oe===!0,V=ne.dataReady,_e=A(b,he);if(b.isDepthTexture)Oe=E(b.format===hr,b.type),nt&&(ze?t.texStorage2D(n.TEXTURE_2D,1,Oe,he.width,he.height):t.texImage2D(n.TEXTURE_2D,0,Oe,he.width,he.height,0,Me,Ue,null));else if(b.isDataTexture)if(qe.length>0){ze&&nt&&t.texStorage2D(n.TEXTURE_2D,_e,Oe,qe[0].width,qe[0].height);for(let J=0,ae=qe.length;J<ae;J++)be=qe[J],ze?V&&t.texSubImage2D(n.TEXTURE_2D,J,0,0,be.width,be.height,Me,Ue,be.data):t.texImage2D(n.TEXTURE_2D,J,Oe,be.width,be.height,0,Me,Ue,be.data);b.generateMipmaps=!1}else ze?(nt&&t.texStorage2D(n.TEXTURE_2D,_e,Oe,he.width,he.height),V&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,he.width,he.height,Me,Ue,he.data)):t.texImage2D(n.TEXTURE_2D,0,Oe,he.width,he.height,0,Me,Ue,he.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){ze&&nt&&t.texStorage3D(n.TEXTURE_2D_ARRAY,_e,Oe,qe[0].width,qe[0].height,he.depth);for(let J=0,ae=qe.length;J<ae;J++)if(be=qe[J],b.format!==gn)if(Me!==null)if(ze){if(V)if(b.layerUpdates.size>0){let Ce=bx(be.width,be.height,b.format,b.type);for(let ye of b.layerUpdates){let Ye=be.data.subarray(ye*Ce/be.data.BYTES_PER_ELEMENT,(ye+1)*Ce/be.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,J,0,0,ye,be.width,be.height,1,Me,Ye,0,0)}b.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,J,0,0,0,be.width,be.height,he.depth,Me,be.data,0,0)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,J,Oe,be.width,be.height,he.depth,0,be.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ze?V&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,J,0,0,0,be.width,be.height,he.depth,Me,Ue,be.data):t.texImage3D(n.TEXTURE_2D_ARRAY,J,Oe,be.width,be.height,he.depth,0,Me,Ue,be.data)}else{ze&&nt&&t.texStorage2D(n.TEXTURE_2D,_e,Oe,qe[0].width,qe[0].height);for(let J=0,ae=qe.length;J<ae;J++)be=qe[J],b.format!==gn?Me!==null?ze?V&&t.compressedTexSubImage2D(n.TEXTURE_2D,J,0,0,be.width,be.height,Me,be.data):t.compressedTexImage2D(n.TEXTURE_2D,J,Oe,be.width,be.height,0,be.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ze?V&&t.texSubImage2D(n.TEXTURE_2D,J,0,0,be.width,be.height,Me,Ue,be.data):t.texImage2D(n.TEXTURE_2D,J,Oe,be.width,be.height,0,Me,Ue,be.data)}else if(b.isDataArrayTexture)if(ze){if(nt&&t.texStorage3D(n.TEXTURE_2D_ARRAY,_e,Oe,he.width,he.height,he.depth),V)if(b.layerUpdates.size>0){let J=bx(he.width,he.height,b.format,b.type);for(let ae of b.layerUpdates){let Ce=he.data.subarray(ae*J/he.data.BYTES_PER_ELEMENT,(ae+1)*J/he.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,ae,he.width,he.height,1,Me,Ue,Ce)}b.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,he.width,he.height,he.depth,Me,Ue,he.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Oe,he.width,he.height,he.depth,0,Me,Ue,he.data);else if(b.isData3DTexture)ze?(nt&&t.texStorage3D(n.TEXTURE_3D,_e,Oe,he.width,he.height,he.depth),V&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,he.width,he.height,he.depth,Me,Ue,he.data)):t.texImage3D(n.TEXTURE_3D,0,Oe,he.width,he.height,he.depth,0,Me,Ue,he.data);else if(b.isFramebufferTexture){if(nt)if(ze)t.texStorage2D(n.TEXTURE_2D,_e,Oe,he.width,he.height);else{let J=he.width,ae=he.height;for(let Ce=0;Ce<_e;Ce++)t.texImage2D(n.TEXTURE_2D,Ce,Oe,J,ae,0,Me,Ue,null),J>>=1,ae>>=1}}else if(qe.length>0){if(ze&&nt){let J=de(qe[0]);t.texStorage2D(n.TEXTURE_2D,_e,Oe,J.width,J.height)}for(let J=0,ae=qe.length;J<ae;J++)be=qe[J],ze?V&&t.texSubImage2D(n.TEXTURE_2D,J,0,0,Me,Ue,be):t.texImage2D(n.TEXTURE_2D,J,Oe,Me,Ue,be);b.generateMipmaps=!1}else if(ze){if(nt){let J=de(he);t.texStorage2D(n.TEXTURE_2D,_e,Oe,J.width,J.height)}V&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,Me,Ue,he)}else t.texImage2D(n.TEXTURE_2D,0,Oe,Me,Ue,he);m(b)&&p(te),Se.__version=ne.version,b.onUpdate&&b.onUpdate(b)}T.__version=b.version}function U(T,b,q){if(b.image.length!==6)return;let te=ie(T,b),oe=b.source;t.bindTexture(n.TEXTURE_CUBE_MAP,T.__webglTexture,n.TEXTURE0+q);let ne=i.get(oe);if(oe.version!==ne.__version||te===!0){t.activeTexture(n.TEXTURE0+q);let Se=Je.getPrimaries(Je.workingColorSpace),ge=b.colorSpace===Kn?null:Je.getPrimaries(b.colorSpace),Be=b.colorSpace===Kn||Se===ge?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Be);let Xe=b.isCompressedTexture||b.image[0].isCompressedTexture,he=b.image[0]&&b.image[0].isDataTexture,Me=[];for(let ae=0;ae<6;ae++)!Xe&&!he?Me[ae]=_(b.image[ae],!0,r.maxCubemapSize):Me[ae]=he?b.image[ae].image:b.image[ae],Me[ae]=De(b,Me[ae]);let Ue=Me[0],Oe=s.convert(b.format,b.colorSpace),be=s.convert(b.type),qe=C(b.internalFormat,Oe,be,b.colorSpace),ze=b.isVideoTexture!==!0,nt=ne.__version===void 0||te===!0,V=oe.dataReady,_e=A(b,Ue);$(n.TEXTURE_CUBE_MAP,b);let J;if(Xe){ze&&nt&&t.texStorage2D(n.TEXTURE_CUBE_MAP,_e,qe,Ue.width,Ue.height);for(let ae=0;ae<6;ae++){J=Me[ae].mipmaps;for(let Ce=0;Ce<J.length;Ce++){let ye=J[Ce];b.format!==gn?Oe!==null?ze?V&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Ce,0,0,ye.width,ye.height,Oe,ye.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Ce,qe,ye.width,ye.height,0,ye.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ze?V&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Ce,0,0,ye.width,ye.height,Oe,be,ye.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Ce,qe,ye.width,ye.height,0,Oe,be,ye.data)}}}else{if(J=b.mipmaps,ze&&nt){J.length>0&&_e++;let ae=de(Me[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,_e,qe,ae.width,ae.height)}for(let ae=0;ae<6;ae++)if(he){ze?V&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0,0,0,Me[ae].width,Me[ae].height,Oe,be,Me[ae].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0,qe,Me[ae].width,Me[ae].height,0,Oe,be,Me[ae].data);for(let Ce=0;Ce<J.length;Ce++){let Ye=J[Ce].image[ae].image;ze?V&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Ce+1,0,0,Ye.width,Ye.height,Oe,be,Ye.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Ce+1,qe,Ye.width,Ye.height,0,Oe,be,Ye.data)}}else{ze?V&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0,0,0,Oe,be,Me[ae]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0,qe,Oe,be,Me[ae]);for(let Ce=0;Ce<J.length;Ce++){let ye=J[Ce];ze?V&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Ce+1,0,0,Oe,be,ye.image[ae]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Ce+1,qe,Oe,be,ye.image[ae])}}}m(b)&&p(n.TEXTURE_CUBE_MAP),ne.__version=oe.version,b.onUpdate&&b.onUpdate(b)}T.__version=b.version}function X(T,b,q,te,oe,ne){let Se=s.convert(q.format,q.colorSpace),ge=s.convert(q.type),Be=C(q.internalFormat,Se,ge,q.colorSpace);if(!i.get(b).__hasExternalTextures){let he=Math.max(1,b.width>>ne),Me=Math.max(1,b.height>>ne);oe===n.TEXTURE_3D||oe===n.TEXTURE_2D_ARRAY?t.texImage3D(oe,ne,Be,he,Me,b.depth,0,Se,ge,null):t.texImage2D(oe,ne,Be,he,Me,0,Se,ge,null)}t.bindFramebuffer(n.FRAMEBUFFER,T),ce(b)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,te,oe,i.get(q).__webglTexture,0,xe(b)):(oe===n.TEXTURE_2D||oe>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&oe<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,te,oe,i.get(q).__webglTexture,ne),t.bindFramebuffer(n.FRAMEBUFFER,null)}function Q(T,b,q){if(n.bindRenderbuffer(n.RENDERBUFFER,T),b.depthBuffer){let te=b.depthTexture,oe=te&&te.isDepthTexture?te.type:null,ne=E(b.stencilBuffer,oe),Se=b.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ge=xe(b);ce(b)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ge,ne,b.width,b.height):q?n.renderbufferStorageMultisample(n.RENDERBUFFER,ge,ne,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,ne,b.width,b.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Se,n.RENDERBUFFER,T)}else{let te=b.textures;for(let oe=0;oe<te.length;oe++){let ne=te[oe],Se=s.convert(ne.format,ne.colorSpace),ge=s.convert(ne.type),Be=C(ne.internalFormat,Se,ge,ne.colorSpace),Xe=xe(b);q&&ce(b)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Xe,Be,b.width,b.height):ce(b)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Xe,Be,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,Be,b.width,b.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function re(T,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,T),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!i.get(b.depthTexture).__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),O(b.depthTexture,0);let te=i.get(b.depthTexture).__webglTexture,oe=xe(b);if(b.depthTexture.format===sr)ce(b)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,te,0,oe):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,te,0);else if(b.depthTexture.format===hr)ce(b)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,te,0,oe):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,te,0);else throw new Error("Unknown depthTexture format")}function pe(T){let b=i.get(T),q=T.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==T.depthTexture){let te=T.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),te){let oe=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,te.removeEventListener("dispose",oe)};te.addEventListener("dispose",oe),b.__depthDisposeCallback=oe}b.__boundDepthTexture=te}if(T.depthTexture&&!b.__autoAllocateDepthBuffer){if(q)throw new Error("target.depthTexture not supported in Cube render targets");re(b.__webglFramebuffer,T)}else if(q){b.__webglDepthbuffer=[];for(let te=0;te<6;te++)if(t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[te]),b.__webglDepthbuffer[te]===void 0)b.__webglDepthbuffer[te]=n.createRenderbuffer(),Q(b.__webglDepthbuffer[te],T,!1);else{let oe=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ne=b.__webglDepthbuffer[te];n.bindRenderbuffer(n.RENDERBUFFER,ne),n.framebufferRenderbuffer(n.FRAMEBUFFER,oe,n.RENDERBUFFER,ne)}}else if(t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=n.createRenderbuffer(),Q(b.__webglDepthbuffer,T,!1);else{let te=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,oe=b.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,oe),n.framebufferRenderbuffer(n.FRAMEBUFFER,te,n.RENDERBUFFER,oe)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function se(T,b,q){let te=i.get(T);b!==void 0&&X(te.__webglFramebuffer,T,T.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),q!==void 0&&pe(T)}function me(T){let b=T.texture,q=i.get(T),te=i.get(b);T.addEventListener("dispose",B);let oe=T.textures,ne=T.isWebGLCubeRenderTarget===!0,Se=oe.length>1;if(Se||(te.__webglTexture===void 0&&(te.__webglTexture=n.createTexture()),te.__version=b.version,o.memory.textures++),ne){q.__webglFramebuffer=[];for(let ge=0;ge<6;ge++)if(b.mipmaps&&b.mipmaps.length>0){q.__webglFramebuffer[ge]=[];for(let Be=0;Be<b.mipmaps.length;Be++)q.__webglFramebuffer[ge][Be]=n.createFramebuffer()}else q.__webglFramebuffer[ge]=n.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){q.__webglFramebuffer=[];for(let ge=0;ge<b.mipmaps.length;ge++)q.__webglFramebuffer[ge]=n.createFramebuffer()}else q.__webglFramebuffer=n.createFramebuffer();if(Se)for(let ge=0,Be=oe.length;ge<Be;ge++){let Xe=i.get(oe[ge]);Xe.__webglTexture===void 0&&(Xe.__webglTexture=n.createTexture(),o.memory.textures++)}if(T.samples>0&&ce(T)===!1){q.__webglMultisampledFramebuffer=n.createFramebuffer(),q.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let ge=0;ge<oe.length;ge++){let Be=oe[ge];q.__webglColorRenderbuffer[ge]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,q.__webglColorRenderbuffer[ge]);let Xe=s.convert(Be.format,Be.colorSpace),he=s.convert(Be.type),Me=C(Be.internalFormat,Xe,he,Be.colorSpace,T.isXRRenderTarget===!0),Ue=xe(T);n.renderbufferStorageMultisample(n.RENDERBUFFER,Ue,Me,T.width,T.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ge,n.RENDERBUFFER,q.__webglColorRenderbuffer[ge])}n.bindRenderbuffer(n.RENDERBUFFER,null),T.depthBuffer&&(q.__webglDepthRenderbuffer=n.createRenderbuffer(),Q(q.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(ne){t.bindTexture(n.TEXTURE_CUBE_MAP,te.__webglTexture),$(n.TEXTURE_CUBE_MAP,b);for(let ge=0;ge<6;ge++)if(b.mipmaps&&b.mipmaps.length>0)for(let Be=0;Be<b.mipmaps.length;Be++)X(q.__webglFramebuffer[ge][Be],T,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Be);else X(q.__webglFramebuffer[ge],T,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0);m(b)&&p(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Se){for(let ge=0,Be=oe.length;ge<Be;ge++){let Xe=oe[ge],he=i.get(Xe);t.bindTexture(n.TEXTURE_2D,he.__webglTexture),$(n.TEXTURE_2D,Xe),X(q.__webglFramebuffer,T,Xe,n.COLOR_ATTACHMENT0+ge,n.TEXTURE_2D,0),m(Xe)&&p(n.TEXTURE_2D)}t.unbindTexture()}else{let ge=n.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(ge=T.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ge,te.__webglTexture),$(ge,b),b.mipmaps&&b.mipmaps.length>0)for(let Be=0;Be<b.mipmaps.length;Be++)X(q.__webglFramebuffer[Be],T,b,n.COLOR_ATTACHMENT0,ge,Be);else X(q.__webglFramebuffer,T,b,n.COLOR_ATTACHMENT0,ge,0);m(b)&&p(ge),t.unbindTexture()}T.depthBuffer&&pe(T)}function Ie(T){let b=T.textures;for(let q=0,te=b.length;q<te;q++){let oe=b[q];if(m(oe)){let ne=T.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:n.TEXTURE_2D,Se=i.get(oe).__webglTexture;t.bindTexture(ne,Se),p(ne),t.unbindTexture()}}}let j=[],S=[];function ue(T){if(T.samples>0){if(ce(T)===!1){let b=T.textures,q=T.width,te=T.height,oe=n.COLOR_BUFFER_BIT,ne=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Se=i.get(T),ge=b.length>1;if(ge)for(let Be=0;Be<b.length;Be++)t.bindFramebuffer(n.FRAMEBUFFER,Se.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Be,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Se.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Be,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Se.__webglMultisampledFramebuffer),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Se.__webglFramebuffer);for(let Be=0;Be<b.length;Be++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(oe|=n.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(oe|=n.STENCIL_BUFFER_BIT)),ge){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Se.__webglColorRenderbuffer[Be]);let Xe=i.get(b[Be]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Xe,0)}n.blitFramebuffer(0,0,q,te,0,0,q,te,oe,n.NEAREST),c===!0&&(j.length=0,S.length=0,j.push(n.COLOR_ATTACHMENT0+Be),T.depthBuffer&&T.resolveDepthBuffer===!1&&(j.push(ne),S.push(ne),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,S)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,j))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),ge)for(let Be=0;Be<b.length;Be++){t.bindFramebuffer(n.FRAMEBUFFER,Se.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Be,n.RENDERBUFFER,Se.__webglColorRenderbuffer[Be]);let Xe=i.get(b[Be]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Se.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Be,n.TEXTURE_2D,Xe,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Se.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&c){let b=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[b])}}}function xe(T){return Math.min(r.maxSamples,T.samples)}function ce(T){let b=i.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function le(T){let b=o.render.frame;x.get(T)!==b&&(x.set(T,b),T.update())}function De(T,b){let q=T.colorSpace,te=T.format,oe=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||q!==ii&&q!==Kn&&(Je.getTransfer(q)===st?(te!==gn||oe!==Nn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",q)),b}function de(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(l.width=T.naturalWidth||T.width,l.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(l.width=T.displayWidth,l.height=T.displayHeight):(l.width=T.width,l.height=T.height),l}this.allocateTextureUnit=L,this.resetTextureUnits=D,this.setTexture2D=O,this.setTexture2DArray=z,this.setTexture3D=v,this.setTextureCube=P,this.rebindTextures=se,this.setupRenderTarget=me,this.updateRenderTargetMipmap=Ie,this.updateMultisampleRenderTarget=ue,this.setupDepthRenderbuffer=pe,this.setupFrameBufferTexture=X,this.useMultisampledRTT=ce}function G1(n,e){function t(i,r=Kn){let s,o=Je.getTransfer(r);if(i===Nn)return n.UNSIGNED_BYTE;if(i===Ec)return n.UNSIGNED_SHORT_4_4_4_4;if(i===gc)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Ux)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===kx)return n.BYTE;if(i===Nx)return n.SHORT;if(i===Or)return n.UNSIGNED_SHORT;if(i===mc)return n.INT;if(i===Mi)return n.UNSIGNED_INT;if(i===Ln)return n.FLOAT;if(i===Yr)return n.HALF_FLOAT;if(i===Ox)return n.ALPHA;if(i===zx)return n.RGB;if(i===gn)return n.RGBA;if(i===Vx)return n.LUMINANCE;if(i===Hx)return n.LUMINANCE_ALPHA;if(i===sr)return n.DEPTH_COMPONENT;if(i===hr)return n.DEPTH_STENCIL;if(i===Gx)return n.RED;if(i===Ac)return n.RED_INTEGER;if(i===Wx)return n.RG;if(i===Cc)return n.RG_INTEGER;if(i===vc)return n.RGBA_INTEGER;if(i===Os||i===zs||i===Vs||i===Hs)if(o===st)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===Os)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===zs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Vs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Hs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===Os)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===zs)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Vs)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Hs)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===n0||i===i0||i===r0||i===s0)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===n0)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===i0)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===r0)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===s0)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===o0||i===a0||i===c0)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(i===o0||i===a0)return o===st?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===c0)return o===st?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===l0||i===x0||i===u0||i===h0||i===d0||i===f0||i===p0||i===m0||i===E0||i===g0||i===A0||i===C0||i===v0||i===_0)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(i===l0)return o===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===x0)return o===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===u0)return o===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===h0)return o===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===d0)return o===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===f0)return o===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===p0)return o===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===m0)return o===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===E0)return o===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===g0)return o===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===A0)return o===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===C0)return o===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===v0)return o===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===_0)return o===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Gs||i===y0||i===B0)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(i===Gs)return o===st?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===y0)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===B0)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Xx||i===M0||i===D0||i===b0)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(i===Gs)return s.COMPRESSED_RED_RGTC1_EXT;if(i===M0)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===D0)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===b0)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ur?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var W0=class extends Ut{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},$t=class extends Ot{constructor(){super(),this.isGroup=!0,this.type="Group"}},W1={type:"move"},Ir=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new $t,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new $t,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new $t,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let r=null,s=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let _ of e.hand.values()){let m=t.getJointPose(_,i),p=this._getHandJoint(l,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let x=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],u=x.position.distanceTo(h.position),f=.02,d=.005;l.inputState.pinching&&u>f+d?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&u<=f-d&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,i),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(r=t.getPose(e.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(a.matrix.fromArray(r.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,r.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(r.linearVelocity)):a.hasLinearVelocity=!1,r.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(r.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(W1)))}return a!==null&&(a.visible=r!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new $t;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},X1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,q1=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,X0=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,i){if(this.texture===null){let r=new Jt,s=e.properties.get(r);s.__webglTexture=t.texture,(t.depthNear!=i.depthNear||t.depthFar!=i.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=r}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new _n({vertexShader:X1,fragmentShader:q1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new lt(new Xt(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},q0=class extends Qn{constructor(e,t){super();let i=this,r=null,s=1,o=null,a="local-floor",c=1,l=null,x=null,h=null,u=null,f=null,d=null,_=new X0,m=t.getContextAttributes(),p=null,C=null,E=[],A=[],y=new Ee,B=null,M=new Ut;M.layers.enable(1),M.viewport=new pt;let w=new Ut;w.layers.enable(2),w.viewport=new pt;let k=[M,w],g=new W0;g.layers.enable(1),g.layers.enable(2);let D=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(U){let X=E[U];return X===void 0&&(X=new Ir,E[U]=X),X.getTargetRaySpace()},this.getControllerGrip=function(U){let X=E[U];return X===void 0&&(X=new Ir,E[U]=X),X.getGripSpace()},this.getHand=function(U){let X=E[U];return X===void 0&&(X=new Ir,E[U]=X),X.getHandSpace()};function I(U){let X=A.indexOf(U.inputSource);if(X===-1)return;let Q=E[X];Q!==void 0&&(Q.update(U.inputSource,U.frame,l||o),Q.dispatchEvent({type:U.type,data:U.inputSource}))}function O(){r.removeEventListener("select",I),r.removeEventListener("selectstart",I),r.removeEventListener("selectend",I),r.removeEventListener("squeeze",I),r.removeEventListener("squeezestart",I),r.removeEventListener("squeezeend",I),r.removeEventListener("end",O),r.removeEventListener("inputsourceschange",z);for(let U=0;U<E.length;U++){let X=A[U];X!==null&&(A[U]=null,E[U].disconnect(X))}D=null,L=null,_.reset(),e.setRenderTarget(p),f=null,u=null,h=null,r=null,C=null,ee.stop(),i.isPresenting=!1,e.setPixelRatio(B),e.setSize(y.width,y.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(U){s=U,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(U){a=U,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(U){l=U},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return h},this.getFrame=function(){return d},this.getSession=function(){return r},this.setSession=async function(U){if(r=U,r!==null){if(p=e.getRenderTarget(),r.addEventListener("select",I),r.addEventListener("selectstart",I),r.addEventListener("selectend",I),r.addEventListener("squeeze",I),r.addEventListener("squeezestart",I),r.addEventListener("squeezeend",I),r.addEventListener("end",O),r.addEventListener("inputsourceschange",z),m.xrCompatible!==!0&&await t.makeXRCompatible(),B=e.getPixelRatio(),e.getSize(y),r.renderState.layers===void 0){let X={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(r,t,X),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),C=new Un(f.framebufferWidth,f.framebufferHeight,{format:gn,type:Nn,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil})}else{let X=null,Q=null,re=null;m.depth&&(re=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,X=m.stencil?hr:sr,Q=m.stencil?ur:Mi);let pe={colorFormat:t.RGBA8,depthFormat:re,scaleFactor:s};h=new XRWebGLBinding(r,t),u=h.createProjectionLayer(pe),r.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),C=new Un(u.textureWidth,u.textureHeight,{format:gn,type:Nn,depthTexture:new oo(u.textureWidth,u.textureHeight,Q,void 0,void 0,void 0,void 0,void 0,void 0,X),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}C.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await r.requestReferenceSpace(a),ee.setContext(r),ee.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function z(U){for(let X=0;X<U.removed.length;X++){let Q=U.removed[X],re=A.indexOf(Q);re>=0&&(A[re]=null,E[re].disconnect(Q))}for(let X=0;X<U.added.length;X++){let Q=U.added[X],re=A.indexOf(Q);if(re===-1){for(let se=0;se<E.length;se++)if(se>=A.length){A.push(Q),re=se;break}else if(A[se]===null){A[se]=Q,re=se;break}if(re===-1)break}let pe=E[re];pe&&pe.connect(Q)}}let v=new N,P=new N;function R(U,X,Q){v.setFromMatrixPosition(X.matrixWorld),P.setFromMatrixPosition(Q.matrixWorld);let re=v.distanceTo(P),pe=X.projectionMatrix.elements,se=Q.projectionMatrix.elements,me=pe[14]/(pe[10]-1),Ie=pe[14]/(pe[10]+1),j=(pe[9]+1)/pe[5],S=(pe[9]-1)/pe[5],ue=(pe[8]-1)/pe[0],xe=(se[8]+1)/se[0],ce=me*ue,le=me*xe,De=re/(-ue+xe),de=De*-ue;if(X.matrixWorld.decompose(U.position,U.quaternion,U.scale),U.translateX(de),U.translateZ(De),U.matrixWorld.compose(U.position,U.quaternion,U.scale),U.matrixWorldInverse.copy(U.matrixWorld).invert(),pe[10]===-1)U.projectionMatrix.copy(X.projectionMatrix),U.projectionMatrixInverse.copy(X.projectionMatrixInverse);else{let T=me+De,b=Ie+De,q=ce-de,te=le+(re-de),oe=j*Ie/b*T,ne=S*Ie/b*T;U.projectionMatrix.makePerspective(q,te,oe,ne,T,b),U.projectionMatrixInverse.copy(U.projectionMatrix).invert()}}function H(U,X){X===null?U.matrixWorld.copy(U.matrix):U.matrixWorld.multiplyMatrices(X.matrixWorld,U.matrix),U.matrixWorldInverse.copy(U.matrixWorld).invert()}this.updateCamera=function(U){if(r===null)return;let X=U.near,Q=U.far;_.texture!==null&&(_.depthNear>0&&(X=_.depthNear),_.depthFar>0&&(Q=_.depthFar)),g.near=w.near=M.near=X,g.far=w.far=M.far=Q,(D!==g.near||L!==g.far)&&(r.updateRenderState({depthNear:g.near,depthFar:g.far}),D=g.near,L=g.far);let re=U.parent,pe=g.cameras;H(g,re);for(let se=0;se<pe.length;se++)H(pe[se],re);pe.length===2?R(g,M,w):g.projectionMatrix.copy(M.projectionMatrix),K(U,g,re)};function K(U,X,Q){Q===null?U.matrix.copy(X.matrixWorld):(U.matrix.copy(Q.matrixWorld),U.matrix.invert(),U.matrix.multiply(X.matrixWorld)),U.matrix.decompose(U.position,U.quaternion,U.scale),U.updateMatrixWorld(!0),U.projectionMatrix.copy(X.projectionMatrix),U.projectionMatrixInverse.copy(X.projectionMatrixInverse),U.isPerspectiveCamera&&(U.fov=w0*2*Math.atan(1/U.projectionMatrix.elements[5]),U.zoom=1)}this.getCamera=function(){return g},this.getFoveation=function(){if(!(u===null&&f===null))return c},this.setFoveation=function(U){c=U,u!==null&&(u.fixedFoveation=U),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=U)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(g)};let $=null;function ie(U,X){if(x=X.getViewerPose(l||o),d=X,x!==null){let Q=x.views;f!==null&&(e.setRenderTargetFramebuffer(C,f.framebuffer),e.setRenderTarget(C));let re=!1;Q.length!==g.cameras.length&&(g.cameras.length=0,re=!0);for(let se=0;se<Q.length;se++){let me=Q[se],Ie=null;if(f!==null)Ie=f.getViewport(me);else{let S=h.getViewSubImage(u,me);Ie=S.viewport,se===0&&(e.setRenderTargetTextures(C,S.colorTexture,u.ignoreDepthValues?void 0:S.depthStencilTexture),e.setRenderTarget(C))}let j=k[se];j===void 0&&(j=new Ut,j.layers.enable(se),j.viewport=new pt,k[se]=j),j.matrix.fromArray(me.transform.matrix),j.matrix.decompose(j.position,j.quaternion,j.scale),j.projectionMatrix.fromArray(me.projectionMatrix),j.projectionMatrixInverse.copy(j.projectionMatrix).invert(),j.viewport.set(Ie.x,Ie.y,Ie.width,Ie.height),se===0&&(g.matrix.copy(j.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale)),re===!0&&g.cameras.push(j)}let pe=r.enabledFeatures;if(pe&&pe.includes("depth-sensing")){let se=h.getDepthInformation(Q[0]);se&&se.isValid&&se.texture&&_.init(e,se,r.renderState)}}for(let Q=0;Q<E.length;Q++){let re=A[Q],pe=E[Q];re!==null&&pe!==void 0&&pe.update(re,X,l||o)}$&&$(U,X),X.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:X}),d=null}let ee=new $x;ee.setAnimationLoop(ie),this.setAnimationLoop=function(U){$=U},this.dispose=function(){}}},gi=new jt,Y1=new xt;function Z1(n,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,Kx(n)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function r(m,p,C,E,A){p.isMeshBasicMaterial||p.isMeshLambertMaterial?s(m,p):p.isMeshToonMaterial?(s(m,p),h(m,p)):p.isMeshPhongMaterial?(s(m,p),x(m,p)):p.isMeshStandardMaterial?(s(m,p),u(m,p),p.isMeshPhysicalMaterial&&f(m,p,A)):p.isMeshMatcapMaterial?(s(m,p),d(m,p)):p.isMeshDepthMaterial?s(m,p):p.isMeshDistanceMaterial?(s(m,p),_(m,p)):p.isMeshNormalMaterial?s(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?c(m,p,C,E):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Wt&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Wt&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let C=e.get(p),E=C.envMap,A=C.envMapRotation;E&&(m.envMap.value=E,gi.copy(A),gi.x*=-1,gi.y*=-1,gi.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(gi.y*=-1,gi.z*=-1),m.envMapRotation.value.setFromMatrix4(Y1.makeRotationFromEuler(gi)),m.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,C,E){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*C,m.scale.value=E*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function x(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function h(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function u(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,C){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Wt&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=C.texture,m.transmissionSamplerSize.value.set(C.width,C.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function d(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){let C=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(C.matrixWorld),m.nearDistance.value=C.shadow.camera.near,m.farDistance.value=C.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function K1(n,e,t,i){let r={},s={},o=[],a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function c(C,E){let A=E.program;i.uniformBlockBinding(C,A)}function l(C,E){let A=r[C.id];A===void 0&&(d(C),A=x(C),r[C.id]=A,C.addEventListener("dispose",m));let y=E.program;i.updateUBOMapping(C,y);let B=e.render.frame;s[C.id]!==B&&(u(C),s[C.id]=B)}function x(C){let E=h();C.__bindingPointIndex=E;let A=n.createBuffer(),y=C.__size,B=C.usage;return n.bindBuffer(n.UNIFORM_BUFFER,A),n.bufferData(n.UNIFORM_BUFFER,y,B),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,E,A),A}function h(){for(let C=0;C<a;C++)if(o.indexOf(C)===-1)return o.push(C),C;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(C){let E=r[C.id],A=C.uniforms,y=C.__cache;n.bindBuffer(n.UNIFORM_BUFFER,E);for(let B=0,M=A.length;B<M;B++){let w=Array.isArray(A[B])?A[B]:[A[B]];for(let k=0,g=w.length;k<g;k++){let D=w[k];if(f(D,B,k,y)===!0){let L=D.__offset,I=Array.isArray(D.value)?D.value:[D.value],O=0;for(let z=0;z<I.length;z++){let v=I[z],P=_(v);typeof v=="number"||typeof v=="boolean"?(D.__data[0]=v,n.bufferSubData(n.UNIFORM_BUFFER,L+O,D.__data)):v.isMatrix3?(D.__data[0]=v.elements[0],D.__data[1]=v.elements[1],D.__data[2]=v.elements[2],D.__data[3]=0,D.__data[4]=v.elements[3],D.__data[5]=v.elements[4],D.__data[6]=v.elements[5],D.__data[7]=0,D.__data[8]=v.elements[6],D.__data[9]=v.elements[7],D.__data[10]=v.elements[8],D.__data[11]=0):(v.toArray(D.__data,O),O+=P.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,L,D.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function f(C,E,A,y){let B=C.value,M=E+"_"+A;if(y[M]===void 0)return typeof B=="number"||typeof B=="boolean"?y[M]=B:y[M]=B.clone(),!0;{let w=y[M];if(typeof B=="number"||typeof B=="boolean"){if(w!==B)return y[M]=B,!0}else if(w.equals(B)===!1)return w.copy(B),!0}return!1}function d(C){let E=C.uniforms,A=0,y=16;for(let M=0,w=E.length;M<w;M++){let k=Array.isArray(E[M])?E[M]:[E[M]];for(let g=0,D=k.length;g<D;g++){let L=k[g],I=Array.isArray(L.value)?L.value:[L.value];for(let O=0,z=I.length;O<z;O++){let v=I[O],P=_(v),R=A%y,H=R%P.boundary,K=R+H;A+=H,K!==0&&y-K<P.storage&&(A+=y-K),L.__data=new Float32Array(P.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=A,A+=P.storage}}}let B=A%y;return B>0&&(A+=y-B),C.__size=A,C.__cache={},this}function _(C){let E={boundary:0,storage:0};return typeof C=="number"||typeof C=="boolean"?(E.boundary=4,E.storage=4):C.isVector2?(E.boundary=8,E.storage=8):C.isVector3||C.isColor?(E.boundary=16,E.storage=12):C.isVector4?(E.boundary=16,E.storage=16):C.isMatrix3?(E.boundary=48,E.storage=48):C.isMatrix4?(E.boundary=64,E.storage=64):C.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",C),E}function m(C){let E=C.target;E.removeEventListener("dispose",m);let A=o.indexOf(E.__bindingPointIndex);o.splice(A,1),n.deleteBuffer(r[E.id]),delete r[E.id],delete s[E.id]}function p(){for(let C in r)n.deleteBuffer(r[C]);o=[],r={},s={}}return{bind:c,update:l,dispose:p}}var ao=class{constructor(e={}){let{canvas:t=Jd(),context:i=null,depth:r=!0,stencil:s=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:x="default",failIfMajorPerformanceCaveat:h=!1}=e;this.isWebGLRenderer=!0;let u;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");u=i.getContextAttributes().alpha}else u=o;let f=new Uint32Array(4),d=new Int32Array(4),_=null,m=null,p=[],C=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Gt,this.toneMapping=Jn,this.toneMappingExposure=1;let E=this,A=!1,y=0,B=0,M=null,w=-1,k=null,g=new pt,D=new pt,L=null,I=new Ve(0),O=0,z=t.width,v=t.height,P=1,R=null,H=null,K=new pt(0,0,z,v),$=new pt(0,0,z,v),ie=!1,ee=new Vr,U=!1,X=!1,Q=new xt,re=new xt,pe=new N,se=new pt,me={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ie=!1;function j(){return M===null?P:1}let S=i;function ue(F,G){return t.getContext(F,G)}try{let F={alpha:!0,depth:r,stencil:s,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:x,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${pc}`),t.addEventListener("webglcontextlost",ae,!1),t.addEventListener("webglcontextrestored",Ce,!1),t.addEventListener("webglcontextcreationerror",ye,!1),S===null){let G="webgl2";if(S=ue(G,F),S===null)throw ue(G)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(F){throw console.error("THREE.WebGLRenderer: "+F.message),F}let xe,ce,le,De,de,T,b,q,te,oe,ne,Se,ge,Be,Xe,he,Me,Ue,Oe,be,qe,ze,nt,V;function _e(){xe=new uE(S),xe.init(),ze=new G1(S,xe),ce=new sE(S,xe,e,ze),le=new z1(S),ce.reverseDepthBuffer&&le.buffers.depth.setReversed(!0),De=new fE(S),de=new b1,T=new H1(S,xe,le,de,ce,ze,De),b=new aE(E),q=new xE(E),te=new vf(S),nt=new iE(S,te),oe=new hE(S,te,De,nt),ne=new mE(S,oe,te,De),Oe=new pE(S,ce,T),he=new oE(de),Se=new D1(E,b,q,xe,ce,nt,he),ge=new Z1(E,de),Be=new w1,Xe=new L1(xe),Ue=new nE(E,b,q,le,ne,u,c),Me=new U1(E,ne,ce),V=new K1(S,De,ce,le),be=new rE(S,xe,De),qe=new dE(S,xe,De),De.programs=Se.programs,E.capabilities=ce,E.extensions=xe,E.properties=de,E.renderLists=Be,E.shadowMap=Me,E.state=le,E.info=De}_e();let J=new q0(E,S);this.xr=J,this.getContext=function(){return S},this.getContextAttributes=function(){return S.getContextAttributes()},this.forceContextLoss=function(){let F=xe.get("WEBGL_lose_context");F&&F.loseContext()},this.forceContextRestore=function(){let F=xe.get("WEBGL_lose_context");F&&F.restoreContext()},this.getPixelRatio=function(){return P},this.setPixelRatio=function(F){F!==void 0&&(P=F,this.setSize(z,v,!1))},this.getSize=function(F){return F.set(z,v)},this.setSize=function(F,G,Y=!0){if(J.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}z=F,v=G,t.width=Math.floor(F*P),t.height=Math.floor(G*P),Y===!0&&(t.style.width=F+"px",t.style.height=G+"px"),this.setViewport(0,0,F,G)},this.getDrawingBufferSize=function(F){return F.set(z*P,v*P).floor()},this.setDrawingBufferSize=function(F,G,Y){z=F,v=G,P=Y,t.width=Math.floor(F*Y),t.height=Math.floor(G*Y),this.setViewport(0,0,F,G)},this.getCurrentViewport=function(F){return F.copy(g)},this.getViewport=function(F){return F.copy(K)},this.setViewport=function(F,G,Y,Z){F.isVector4?K.set(F.x,F.y,F.z,F.w):K.set(F,G,Y,Z),le.viewport(g.copy(K).multiplyScalar(P).round())},this.getScissor=function(F){return F.copy($)},this.setScissor=function(F,G,Y,Z){F.isVector4?$.set(F.x,F.y,F.z,F.w):$.set(F,G,Y,Z),le.scissor(D.copy($).multiplyScalar(P).round())},this.getScissorTest=function(){return ie},this.setScissorTest=function(F){le.setScissorTest(ie=F)},this.setOpaqueSort=function(F){R=F},this.setTransparentSort=function(F){H=F},this.getClearColor=function(F){return F.copy(Ue.getClearColor())},this.setClearColor=function(){Ue.setClearColor.apply(Ue,arguments)},this.getClearAlpha=function(){return Ue.getClearAlpha()},this.setClearAlpha=function(){Ue.setClearAlpha.apply(Ue,arguments)},this.clear=function(F=!0,G=!0,Y=!0){let Z=0;if(F){let W=!1;if(M!==null){let fe=M.texture.format;W=fe===vc||fe===Cc||fe===Ac}if(W){let fe=M.texture.type,ve=fe===Nn||fe===Mi||fe===Or||fe===ur||fe===Ec||fe===gc,we=Ue.getClearColor(),Te=Ue.getClearAlpha(),Le=we.r,ke=we.g,Pe=we.b;ve?(f[0]=Le,f[1]=ke,f[2]=Pe,f[3]=Te,S.clearBufferuiv(S.COLOR,0,f)):(d[0]=Le,d[1]=ke,d[2]=Pe,d[3]=Te,S.clearBufferiv(S.COLOR,0,d))}else Z|=S.COLOR_BUFFER_BIT}G&&(Z|=S.DEPTH_BUFFER_BIT,S.clearDepth(this.capabilities.reverseDepthBuffer?0:1)),Y&&(Z|=S.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),S.clear(Z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ae,!1),t.removeEventListener("webglcontextrestored",Ce,!1),t.removeEventListener("webglcontextcreationerror",ye,!1),Be.dispose(),Xe.dispose(),de.dispose(),b.dispose(),q.dispose(),ne.dispose(),nt.dispose(),V.dispose(),Se.dispose(),J.dispose(),J.removeEventListener("sessionstart",vl),J.removeEventListener("sessionend",_l),hi.stop()};function ae(F){F.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),A=!0}function Ce(){console.log("THREE.WebGLRenderer: Context Restored."),A=!1;let F=De.autoReset,G=Me.enabled,Y=Me.autoUpdate,Z=Me.needsUpdate,W=Me.type;_e(),De.autoReset=F,Me.enabled=G,Me.autoUpdate=Y,Me.needsUpdate=Z,Me.type=W}function ye(F){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",F.statusMessage)}function Ye(F){let G=F.target;G.removeEventListener("dispose",Ye),Ct(G)}function Ct(F){zt(F),de.remove(F)}function zt(F){let G=de.get(F).programs;G!==void 0&&(G.forEach(function(Y){Se.releaseProgram(Y)}),F.isShaderMaterial&&Se.releaseShaderCache(F))}this.renderBufferDirect=function(F,G,Y,Z,W,fe){G===null&&(G=me);let ve=W.isMesh&&W.matrixWorld.determinant()<0,we=jh(F,G,Y,Z,W);le.setMaterial(Z,ve);let Te=Y.index,Le=1;if(Z.wireframe===!0){if(Te=oe.getWireframeAttribute(Y),Te===void 0)return;Le=2}let ke=Y.drawRange,Pe=Y.attributes.position,et=ke.start*Le,rt=(ke.start+ke.count)*Le;fe!==null&&(et=Math.max(et,fe.start*Le),rt=Math.min(rt,(fe.start+fe.count)*Le)),Te!==null?(et=Math.max(et,0),rt=Math.min(rt,Te.count)):Pe!=null&&(et=Math.max(et,0),rt=Math.min(rt,Pe.count));let ft=rt-et;if(ft<0||ft===1/0)return;nt.setup(W,Z,we,Y,Te);let qt,Ke=be;if(Te!==null&&(qt=te.get(Te),Ke=qe,Ke.setIndex(qt)),W.isMesh)Z.wireframe===!0?(le.setLineWidth(Z.wireframeLinewidth*j()),Ke.setMode(S.LINES)):Ke.setMode(S.TRIANGLES);else if(W.isLine){let Re=Z.linewidth;Re===void 0&&(Re=1),le.setLineWidth(Re*j()),W.isLineSegments?Ke.setMode(S.LINES):W.isLineLoop?Ke.setMode(S.LINE_LOOP):Ke.setMode(S.LINE_STRIP)}else W.isPoints?Ke.setMode(S.POINTS):W.isSprite&&Ke.setMode(S.TRIANGLES);if(W.isBatchedMesh)if(W._multiDrawInstances!==null)Ke.renderMultiDrawInstances(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount,W._multiDrawInstances);else if(xe.get("WEBGL_multi_draw"))Ke.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let Re=W._multiDrawStarts,St=W._multiDrawCounts,$e=W._multiDrawCount,dn=Te?te.get(Te).bytesPerElement:1,Vi=de.get(Z).currentProgram.getUniforms();for(let Yt=0;Yt<$e;Yt++)Vi.setValue(S,"_gl_DrawID",Yt),Ke.render(Re[Yt]/dn,St[Yt])}else if(W.isInstancedMesh)Ke.renderInstances(et,ft,W.count);else if(Y.isInstancedBufferGeometry){let Re=Y._maxInstanceCount!==void 0?Y._maxInstanceCount:1/0,St=Math.min(Y.instanceCount,Re);Ke.renderInstances(et,ft,St)}else Ke.render(et,ft)};function Ze(F,G,Y){F.transparent===!0&&F.side===In&&F.forceSinglePass===!1?(F.side=Wt,F.needsUpdate=!0,ds(F,G,Y),F.side=jn,F.needsUpdate=!0,ds(F,G,Y),F.side=In):ds(F,G,Y)}this.compile=function(F,G,Y=null){Y===null&&(Y=F),m=Xe.get(Y),m.init(G),C.push(m),Y.traverseVisible(function(W){W.isLight&&W.layers.test(G.layers)&&(m.pushLight(W),W.castShadow&&m.pushShadow(W))}),F!==Y&&F.traverseVisible(function(W){W.isLight&&W.layers.test(G.layers)&&(m.pushLight(W),W.castShadow&&m.pushShadow(W))}),m.setupLights();let Z=new Set;return F.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let fe=W.material;if(fe)if(Array.isArray(fe))for(let ve=0;ve<fe.length;ve++){let we=fe[ve];Ze(we,Y,W),Z.add(we)}else Ze(fe,Y,W),Z.add(fe)}),C.pop(),m=null,Z},this.compileAsync=function(F,G,Y=null){let Z=this.compile(F,G,Y);return new Promise(W=>{function fe(){if(Z.forEach(function(ve){de.get(ve).currentProgram.isReady()&&Z.delete(ve)}),Z.size===0){W(F);return}setTimeout(fe,10)}xe.get("KHR_parallel_shader_compile")!==null?fe():setTimeout(fe,10)})};let Vt=null;function Dn(F){Vt&&Vt(F)}function vl(){hi.stop()}function _l(){hi.start()}let hi=new $x;hi.setAnimationLoop(Dn),typeof self<"u"&&hi.setContext(self),this.setAnimationLoop=function(F){Vt=F,J.setAnimationLoop(F),F===null?hi.stop():hi.start()},J.addEventListener("sessionstart",vl),J.addEventListener("sessionend",_l),this.render=function(F,G){if(G!==void 0&&G.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;if(F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),G.parent===null&&G.matrixWorldAutoUpdate===!0&&G.updateMatrixWorld(),J.enabled===!0&&J.isPresenting===!0&&(J.cameraAutoUpdate===!0&&J.updateCamera(G),G=J.getCamera()),F.isScene===!0&&F.onBeforeRender(E,F,G,M),m=Xe.get(F,C.length),m.init(G),C.push(m),re.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),ee.setFromProjectionMatrix(re),X=this.localClippingEnabled,U=he.init(this.clippingPlanes,X),_=Be.get(F,p.length),_.init(),p.push(_),J.enabled===!0&&J.isPresenting===!0){let fe=E.xr.getDepthSensingMesh();fe!==null&&sa(fe,G,-1/0,E.sortObjects)}sa(F,G,0,E.sortObjects),_.finish(),E.sortObjects===!0&&_.sort(R,H),Ie=J.enabled===!1||J.isPresenting===!1||J.hasDepthSensing()===!1,Ie&&Ue.addToRenderList(_,F),this.info.render.frame++,U===!0&&he.beginShadows();let Y=m.state.shadowsArray;Me.render(Y,F,G),U===!0&&he.endShadows(),this.info.autoReset===!0&&this.info.reset();let Z=_.opaque,W=_.transmissive;if(m.setupLights(),G.isArrayCamera){let fe=G.cameras;if(W.length>0)for(let ve=0,we=fe.length;ve<we;ve++){let Te=fe[ve];Bl(Z,W,F,Te)}Ie&&Ue.render(F);for(let ve=0,we=fe.length;ve<we;ve++){let Te=fe[ve];yl(_,F,Te,Te.viewport)}}else W.length>0&&Bl(Z,W,F,G),Ie&&Ue.render(F),yl(_,F,G);M!==null&&(T.updateMultisampleRenderTarget(M),T.updateRenderTargetMipmap(M)),F.isScene===!0&&F.onAfterRender(E,F,G),nt.resetDefaultState(),w=-1,k=null,C.pop(),C.length>0?(m=C[C.length-1],U===!0&&he.setGlobalState(E.clippingPlanes,m.state.camera)):m=null,p.pop(),p.length>0?_=p[p.length-1]:_=null};function sa(F,G,Y,Z){if(F.visible===!1)return;if(F.layers.test(G.layers)){if(F.isGroup)Y=F.renderOrder;else if(F.isLOD)F.autoUpdate===!0&&F.update(G);else if(F.isLight)m.pushLight(F),F.castShadow&&m.pushShadow(F);else if(F.isSprite){if(!F.frustumCulled||ee.intersectsSprite(F)){Z&&se.setFromMatrixPosition(F.matrixWorld).applyMatrix4(re);let ve=ne.update(F),we=F.material;we.visible&&_.push(F,ve,we,Y,se.z,null)}}else if((F.isMesh||F.isLine||F.isPoints)&&(!F.frustumCulled||ee.intersectsObject(F))){let ve=ne.update(F),we=F.material;if(Z&&(F.boundingSphere!==void 0?(F.boundingSphere===null&&F.computeBoundingSphere(),se.copy(F.boundingSphere.center)):(ve.boundingSphere===null&&ve.computeBoundingSphere(),se.copy(ve.boundingSphere.center)),se.applyMatrix4(F.matrixWorld).applyMatrix4(re)),Array.isArray(we)){let Te=ve.groups;for(let Le=0,ke=Te.length;Le<ke;Le++){let Pe=Te[Le],et=we[Pe.materialIndex];et&&et.visible&&_.push(F,ve,et,Y,se.z,Pe)}}else we.visible&&_.push(F,ve,we,Y,se.z,null)}}let fe=F.children;for(let ve=0,we=fe.length;ve<we;ve++)sa(fe[ve],G,Y,Z)}function yl(F,G,Y,Z){let W=F.opaque,fe=F.transmissive,ve=F.transparent;m.setupLightsView(Y),U===!0&&he.setGlobalState(E.clippingPlanes,Y),Z&&le.viewport(g.copy(Z)),W.length>0&&hs(W,G,Y),fe.length>0&&hs(fe,G,Y),ve.length>0&&hs(ve,G,Y),le.buffers.depth.setTest(!0),le.buffers.depth.setMask(!0),le.buffers.color.setMask(!0),le.setPolygonOffset(!1)}function Bl(F,G,Y,Z){if((Y.isScene===!0?Y.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[Z.id]===void 0&&(m.state.transmissionRenderTarget[Z.id]=new Un(1,1,{generateMipmaps:!0,type:xe.has("EXT_color_buffer_half_float")||xe.has("EXT_color_buffer_float")?Yr:Nn,minFilter:Bi,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Je.workingColorSpace}));let fe=m.state.transmissionRenderTarget[Z.id],ve=Z.viewport||g;fe.setSize(ve.z,ve.w);let we=E.getRenderTarget();E.setRenderTarget(fe),E.getClearColor(I),O=E.getClearAlpha(),O<1&&E.setClearColor(16777215,.5),E.clear(),Ie&&Ue.render(Y);let Te=E.toneMapping;E.toneMapping=Jn;let Le=Z.viewport;if(Z.viewport!==void 0&&(Z.viewport=void 0),m.setupLightsView(Z),U===!0&&he.setGlobalState(E.clippingPlanes,Z),hs(F,Y,Z),T.updateMultisampleRenderTarget(fe),T.updateRenderTargetMipmap(fe),xe.has("WEBGL_multisampled_render_to_texture")===!1){let ke=!1;for(let Pe=0,et=G.length;Pe<et;Pe++){let rt=G[Pe],ft=rt.object,qt=rt.geometry,Ke=rt.material,Re=rt.group;if(Ke.side===In&&ft.layers.test(Z.layers)){let St=Ke.side;Ke.side=Wt,Ke.needsUpdate=!0,Ml(ft,Y,Z,qt,Ke,Re),Ke.side=St,Ke.needsUpdate=!0,ke=!0}}ke===!0&&(T.updateMultisampleRenderTarget(fe),T.updateRenderTargetMipmap(fe))}E.setRenderTarget(we),E.setClearColor(I,O),Le!==void 0&&(Z.viewport=Le),E.toneMapping=Te}function hs(F,G,Y){let Z=G.isScene===!0?G.overrideMaterial:null;for(let W=0,fe=F.length;W<fe;W++){let ve=F[W],we=ve.object,Te=ve.geometry,Le=Z===null?ve.material:Z,ke=ve.group;we.layers.test(Y.layers)&&Ml(we,G,Y,Te,Le,ke)}}function Ml(F,G,Y,Z,W,fe){F.onBeforeRender(E,G,Y,Z,W,fe),F.modelViewMatrix.multiplyMatrices(Y.matrixWorldInverse,F.matrixWorld),F.normalMatrix.getNormalMatrix(F.modelViewMatrix),W.onBeforeRender(E,G,Y,Z,F,fe),W.transparent===!0&&W.side===In&&W.forceSinglePass===!1?(W.side=Wt,W.needsUpdate=!0,E.renderBufferDirect(Y,G,Z,W,F,fe),W.side=jn,W.needsUpdate=!0,E.renderBufferDirect(Y,G,Z,W,F,fe),W.side=In):E.renderBufferDirect(Y,G,Z,W,F,fe),F.onAfterRender(E,G,Y,Z,W,fe)}function ds(F,G,Y){G.isScene!==!0&&(G=me);let Z=de.get(F),W=m.state.lights,fe=m.state.shadowsArray,ve=W.state.version,we=Se.getParameters(F,W.state,fe,G,Y),Te=Se.getProgramCacheKey(we),Le=Z.programs;Z.environment=F.isMeshStandardMaterial?G.environment:null,Z.fog=G.fog,Z.envMap=(F.isMeshStandardMaterial?q:b).get(F.envMap||Z.environment),Z.envMapRotation=Z.environment!==null&&F.envMap===null?G.environmentRotation:F.envMapRotation,Le===void 0&&(F.addEventListener("dispose",Ye),Le=new Map,Z.programs=Le);let ke=Le.get(Te);if(ke!==void 0){if(Z.currentProgram===ke&&Z.lightsStateVersion===ve)return bl(F,we),ke}else we.uniforms=Se.getUniforms(F),F.onBeforeCompile(we,E),ke=Se.acquireProgram(we,Te),Le.set(Te,ke),Z.uniforms=we.uniforms;let Pe=Z.uniforms;return(!F.isShaderMaterial&&!F.isRawShaderMaterial||F.clipping===!0)&&(Pe.clippingPlanes=he.uniform),bl(F,we),Z.needsLights=ed(F),Z.lightsStateVersion=ve,Z.needsLights&&(Pe.ambientLightColor.value=W.state.ambient,Pe.lightProbe.value=W.state.probe,Pe.directionalLights.value=W.state.directional,Pe.directionalLightShadows.value=W.state.directionalShadow,Pe.spotLights.value=W.state.spot,Pe.spotLightShadows.value=W.state.spotShadow,Pe.rectAreaLights.value=W.state.rectArea,Pe.ltc_1.value=W.state.rectAreaLTC1,Pe.ltc_2.value=W.state.rectAreaLTC2,Pe.pointLights.value=W.state.point,Pe.pointLightShadows.value=W.state.pointShadow,Pe.hemisphereLights.value=W.state.hemi,Pe.directionalShadowMap.value=W.state.directionalShadowMap,Pe.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Pe.spotShadowMap.value=W.state.spotShadowMap,Pe.spotLightMatrix.value=W.state.spotLightMatrix,Pe.spotLightMap.value=W.state.spotLightMap,Pe.pointShadowMap.value=W.state.pointShadowMap,Pe.pointShadowMatrix.value=W.state.pointShadowMatrix),Z.currentProgram=ke,Z.uniformsList=null,ke}function Dl(F){if(F.uniformsList===null){let G=F.currentProgram.getUniforms();F.uniformsList=ar.seqWithValue(G.seq,F.uniforms)}return F.uniformsList}function bl(F,G){let Y=de.get(F);Y.outputColorSpace=G.outputColorSpace,Y.batching=G.batching,Y.batchingColor=G.batchingColor,Y.instancing=G.instancing,Y.instancingColor=G.instancingColor,Y.instancingMorph=G.instancingMorph,Y.skinning=G.skinning,Y.morphTargets=G.morphTargets,Y.morphNormals=G.morphNormals,Y.morphColors=G.morphColors,Y.morphTargetsCount=G.morphTargetsCount,Y.numClippingPlanes=G.numClippingPlanes,Y.numIntersection=G.numClipIntersection,Y.vertexAlphas=G.vertexAlphas,Y.vertexTangents=G.vertexTangents,Y.toneMapping=G.toneMapping}function jh(F,G,Y,Z,W){G.isScene!==!0&&(G=me),T.resetTextureUnits();let fe=G.fog,ve=Z.isMeshStandardMaterial?G.environment:null,we=M===null?E.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:ii,Te=(Z.isMeshStandardMaterial?q:b).get(Z.envMap||ve),Le=Z.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,ke=!!Y.attributes.tangent&&(!!Z.normalMap||Z.anisotropy>0),Pe=!!Y.morphAttributes.position,et=!!Y.morphAttributes.normal,rt=!!Y.morphAttributes.color,ft=Jn;Z.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(ft=E.toneMapping);let qt=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,Ke=qt!==void 0?qt.length:0,Re=de.get(Z),St=m.state.lights;if(U===!0&&(X===!0||F!==k)){let rn=F===k&&Z.id===w;he.setState(Z,F,rn)}let $e=!1;Z.version===Re.__version?(Re.needsLights&&Re.lightsStateVersion!==St.state.version||Re.outputColorSpace!==we||W.isBatchedMesh&&Re.batching===!1||!W.isBatchedMesh&&Re.batching===!0||W.isBatchedMesh&&Re.batchingColor===!0&&W.colorTexture===null||W.isBatchedMesh&&Re.batchingColor===!1&&W.colorTexture!==null||W.isInstancedMesh&&Re.instancing===!1||!W.isInstancedMesh&&Re.instancing===!0||W.isSkinnedMesh&&Re.skinning===!1||!W.isSkinnedMesh&&Re.skinning===!0||W.isInstancedMesh&&Re.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&Re.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&Re.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&Re.instancingMorph===!1&&W.morphTexture!==null||Re.envMap!==Te||Z.fog===!0&&Re.fog!==fe||Re.numClippingPlanes!==void 0&&(Re.numClippingPlanes!==he.numPlanes||Re.numIntersection!==he.numIntersection)||Re.vertexAlphas!==Le||Re.vertexTangents!==ke||Re.morphTargets!==Pe||Re.morphNormals!==et||Re.morphColors!==rt||Re.toneMapping!==ft||Re.morphTargetsCount!==Ke)&&($e=!0):($e=!0,Re.__version=Z.version);let dn=Re.currentProgram;$e===!0&&(dn=ds(Z,G,W));let Vi=!1,Yt=!1,oa=!1,At=dn.getUniforms(),Hn=Re.uniforms;if(le.useProgram(dn.program)&&(Vi=!0,Yt=!0,oa=!0),Z.id!==w&&(w=Z.id,Yt=!0),Vi||k!==F){ce.reverseDepthBuffer?(Q.copy(F.projectionMatrix),Qd(Q),ef(Q),At.setValue(S,"projectionMatrix",Q)):At.setValue(S,"projectionMatrix",F.projectionMatrix),At.setValue(S,"viewMatrix",F.matrixWorldInverse);let rn=At.map.cameraPosition;rn!==void 0&&rn.setValue(S,pe.setFromMatrixPosition(F.matrixWorld)),ce.logarithmicDepthBuffer&&At.setValue(S,"logDepthBufFC",2/(Math.log(F.far+1)/Math.LN2)),(Z.isMeshPhongMaterial||Z.isMeshToonMaterial||Z.isMeshLambertMaterial||Z.isMeshBasicMaterial||Z.isMeshStandardMaterial||Z.isShaderMaterial)&&At.setValue(S,"isOrthographic",F.isOrthographicCamera===!0),k!==F&&(k=F,Yt=!0,oa=!0)}if(W.isSkinnedMesh){At.setOptional(S,W,"bindMatrix"),At.setOptional(S,W,"bindMatrixInverse");let rn=W.skeleton;rn&&(rn.boneTexture===null&&rn.computeBoneTexture(),At.setValue(S,"boneTexture",rn.boneTexture,T))}W.isBatchedMesh&&(At.setOptional(S,W,"batchingTexture"),At.setValue(S,"batchingTexture",W._matricesTexture,T),At.setOptional(S,W,"batchingIdTexture"),At.setValue(S,"batchingIdTexture",W._indirectTexture,T),At.setOptional(S,W,"batchingColorTexture"),W._colorsTexture!==null&&At.setValue(S,"batchingColorTexture",W._colorsTexture,T));let aa=Y.morphAttributes;if((aa.position!==void 0||aa.normal!==void 0||aa.color!==void 0)&&Oe.update(W,Y,dn),(Yt||Re.receiveShadow!==W.receiveShadow)&&(Re.receiveShadow=W.receiveShadow,At.setValue(S,"receiveShadow",W.receiveShadow)),Z.isMeshGouraudMaterial&&Z.envMap!==null&&(Hn.envMap.value=Te,Hn.flipEnvMap.value=Te.isCubeTexture&&Te.isRenderTargetTexture===!1?-1:1),Z.isMeshStandardMaterial&&Z.envMap===null&&G.environment!==null&&(Hn.envMapIntensity.value=G.environmentIntensity),Yt&&(At.setValue(S,"toneMappingExposure",E.toneMappingExposure),Re.needsLights&&Qh(Hn,oa),fe&&Z.fog===!0&&ge.refreshFogUniforms(Hn,fe),ge.refreshMaterialUniforms(Hn,Z,P,v,m.state.transmissionRenderTarget[F.id]),ar.upload(S,Dl(Re),Hn,T)),Z.isShaderMaterial&&Z.uniformsNeedUpdate===!0&&(ar.upload(S,Dl(Re),Hn,T),Z.uniformsNeedUpdate=!1),Z.isSpriteMaterial&&At.setValue(S,"center",W.center),At.setValue(S,"modelViewMatrix",W.modelViewMatrix),At.setValue(S,"normalMatrix",W.normalMatrix),At.setValue(S,"modelMatrix",W.matrixWorld),Z.isShaderMaterial||Z.isRawShaderMaterial){let rn=Z.uniformsGroups;for(let ca=0,td=rn.length;ca<td;ca++){let Fl=rn[ca];V.update(Fl,dn),V.bind(Fl,dn)}}return dn}function Qh(F,G){F.ambientLightColor.needsUpdate=G,F.lightProbe.needsUpdate=G,F.directionalLights.needsUpdate=G,F.directionalLightShadows.needsUpdate=G,F.pointLights.needsUpdate=G,F.pointLightShadows.needsUpdate=G,F.spotLights.needsUpdate=G,F.spotLightShadows.needsUpdate=G,F.rectAreaLights.needsUpdate=G,F.hemisphereLights.needsUpdate=G}function ed(F){return F.isMeshLambertMaterial||F.isMeshToonMaterial||F.isMeshPhongMaterial||F.isMeshStandardMaterial||F.isShadowMaterial||F.isShaderMaterial&&F.lights===!0}this.getActiveCubeFace=function(){return y},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return M},this.setRenderTargetTextures=function(F,G,Y){de.get(F.texture).__webglTexture=G,de.get(F.depthTexture).__webglTexture=Y;let Z=de.get(F);Z.__hasExternalTextures=!0,Z.__autoAllocateDepthBuffer=Y===void 0,Z.__autoAllocateDepthBuffer||xe.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),Z.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(F,G){let Y=de.get(F);Y.__webglFramebuffer=G,Y.__useDefaultFramebuffer=G===void 0},this.setRenderTarget=function(F,G=0,Y=0){M=F,y=G,B=Y;let Z=!0,W=null,fe=!1,ve=!1;if(F){let Te=de.get(F);if(Te.__useDefaultFramebuffer!==void 0)le.bindFramebuffer(S.FRAMEBUFFER,null),Z=!1;else if(Te.__webglFramebuffer===void 0)T.setupRenderTarget(F);else if(Te.__hasExternalTextures)T.rebindTextures(F,de.get(F.texture).__webglTexture,de.get(F.depthTexture).__webglTexture);else if(F.depthBuffer){let Pe=F.depthTexture;if(Te.__boundDepthTexture!==Pe){if(Pe!==null&&de.has(Pe)&&(F.width!==Pe.image.width||F.height!==Pe.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");T.setupDepthRenderbuffer(F)}}let Le=F.texture;(Le.isData3DTexture||Le.isDataArrayTexture||Le.isCompressedArrayTexture)&&(ve=!0);let ke=de.get(F).__webglFramebuffer;F.isWebGLCubeRenderTarget?(Array.isArray(ke[G])?W=ke[G][Y]:W=ke[G],fe=!0):F.samples>0&&T.useMultisampledRTT(F)===!1?W=de.get(F).__webglMultisampledFramebuffer:Array.isArray(ke)?W=ke[Y]:W=ke,g.copy(F.viewport),D.copy(F.scissor),L=F.scissorTest}else g.copy(K).multiplyScalar(P).floor(),D.copy($).multiplyScalar(P).floor(),L=ie;if(le.bindFramebuffer(S.FRAMEBUFFER,W)&&Z&&le.drawBuffers(F,W),le.viewport(g),le.scissor(D),le.setScissorTest(L),fe){let Te=de.get(F.texture);S.framebufferTexture2D(S.FRAMEBUFFER,S.COLOR_ATTACHMENT0,S.TEXTURE_CUBE_MAP_POSITIVE_X+G,Te.__webglTexture,Y)}else if(ve){let Te=de.get(F.texture),Le=G||0;S.framebufferTextureLayer(S.FRAMEBUFFER,S.COLOR_ATTACHMENT0,Te.__webglTexture,Y||0,Le)}w=-1},this.readRenderTargetPixels=function(F,G,Y,Z,W,fe,ve){if(!(F&&F.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let we=de.get(F).__webglFramebuffer;if(F.isWebGLCubeRenderTarget&&ve!==void 0&&(we=we[ve]),we){le.bindFramebuffer(S.FRAMEBUFFER,we);try{let Te=F.texture,Le=Te.format,ke=Te.type;if(!ce.textureFormatReadable(Le)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ce.textureTypeReadable(ke)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}G>=0&&G<=F.width-Z&&Y>=0&&Y<=F.height-W&&S.readPixels(G,Y,Z,W,ze.convert(Le),ze.convert(ke),fe)}finally{let Te=M!==null?de.get(M).__webglFramebuffer:null;le.bindFramebuffer(S.FRAMEBUFFER,Te)}}},this.readRenderTargetPixelsAsync=async function(F,G,Y,Z,W,fe,ve){if(!(F&&F.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let we=de.get(F).__webglFramebuffer;if(F.isWebGLCubeRenderTarget&&ve!==void 0&&(we=we[ve]),we){let Te=F.texture,Le=Te.format,ke=Te.type;if(!ce.textureFormatReadable(Le))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ce.textureTypeReadable(ke))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(G>=0&&G<=F.width-Z&&Y>=0&&Y<=F.height-W){le.bindFramebuffer(S.FRAMEBUFFER,we);let Pe=S.createBuffer();S.bindBuffer(S.PIXEL_PACK_BUFFER,Pe),S.bufferData(S.PIXEL_PACK_BUFFER,fe.byteLength,S.STREAM_READ),S.readPixels(G,Y,Z,W,ze.convert(Le),ze.convert(ke),0);let et=M!==null?de.get(M).__webglFramebuffer:null;le.bindFramebuffer(S.FRAMEBUFFER,et);let rt=S.fenceSync(S.SYNC_GPU_COMMANDS_COMPLETE,0);return S.flush(),await jd(S,rt,4),S.bindBuffer(S.PIXEL_PACK_BUFFER,Pe),S.getBufferSubData(S.PIXEL_PACK_BUFFER,0,fe),S.deleteBuffer(Pe),S.deleteSync(rt),fe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(F,G=null,Y=0){F.isTexture!==!0&&(Ws("WebGLRenderer: copyFramebufferToTexture function signature has changed."),G=arguments[0]||null,F=arguments[1]);let Z=Math.pow(2,-Y),W=Math.floor(F.image.width*Z),fe=Math.floor(F.image.height*Z),ve=G!==null?G.x:0,we=G!==null?G.y:0;T.setTexture2D(F,0),S.copyTexSubImage2D(S.TEXTURE_2D,Y,0,0,ve,we,W,fe),le.unbindTexture()},this.copyTextureToTexture=function(F,G,Y=null,Z=null,W=0){F.isTexture!==!0&&(Ws("WebGLRenderer: copyTextureToTexture function signature has changed."),Z=arguments[0]||null,F=arguments[1],G=arguments[2],W=arguments[3]||0,Y=null);let fe,ve,we,Te,Le,ke;Y!==null?(fe=Y.max.x-Y.min.x,ve=Y.max.y-Y.min.y,we=Y.min.x,Te=Y.min.y):(fe=F.image.width,ve=F.image.height,we=0,Te=0),Z!==null?(Le=Z.x,ke=Z.y):(Le=0,ke=0);let Pe=ze.convert(G.format),et=ze.convert(G.type);T.setTexture2D(G,0),S.pixelStorei(S.UNPACK_FLIP_Y_WEBGL,G.flipY),S.pixelStorei(S.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),S.pixelStorei(S.UNPACK_ALIGNMENT,G.unpackAlignment);let rt=S.getParameter(S.UNPACK_ROW_LENGTH),ft=S.getParameter(S.UNPACK_IMAGE_HEIGHT),qt=S.getParameter(S.UNPACK_SKIP_PIXELS),Ke=S.getParameter(S.UNPACK_SKIP_ROWS),Re=S.getParameter(S.UNPACK_SKIP_IMAGES),St=F.isCompressedTexture?F.mipmaps[W]:F.image;S.pixelStorei(S.UNPACK_ROW_LENGTH,St.width),S.pixelStorei(S.UNPACK_IMAGE_HEIGHT,St.height),S.pixelStorei(S.UNPACK_SKIP_PIXELS,we),S.pixelStorei(S.UNPACK_SKIP_ROWS,Te),F.isDataTexture?S.texSubImage2D(S.TEXTURE_2D,W,Le,ke,fe,ve,Pe,et,St.data):F.isCompressedTexture?S.compressedTexSubImage2D(S.TEXTURE_2D,W,Le,ke,St.width,St.height,Pe,St.data):S.texSubImage2D(S.TEXTURE_2D,W,Le,ke,fe,ve,Pe,et,St),S.pixelStorei(S.UNPACK_ROW_LENGTH,rt),S.pixelStorei(S.UNPACK_IMAGE_HEIGHT,ft),S.pixelStorei(S.UNPACK_SKIP_PIXELS,qt),S.pixelStorei(S.UNPACK_SKIP_ROWS,Ke),S.pixelStorei(S.UNPACK_SKIP_IMAGES,Re),W===0&&G.generateMipmaps&&S.generateMipmap(S.TEXTURE_2D),le.unbindTexture()},this.copyTextureToTexture3D=function(F,G,Y=null,Z=null,W=0){F.isTexture!==!0&&(Ws("WebGLRenderer: copyTextureToTexture3D function signature has changed."),Y=arguments[0]||null,Z=arguments[1]||null,F=arguments[2],G=arguments[3],W=arguments[4]||0);let fe,ve,we,Te,Le,ke,Pe,et,rt,ft=F.isCompressedTexture?F.mipmaps[W]:F.image;Y!==null?(fe=Y.max.x-Y.min.x,ve=Y.max.y-Y.min.y,we=Y.max.z-Y.min.z,Te=Y.min.x,Le=Y.min.y,ke=Y.min.z):(fe=ft.width,ve=ft.height,we=ft.depth,Te=0,Le=0,ke=0),Z!==null?(Pe=Z.x,et=Z.y,rt=Z.z):(Pe=0,et=0,rt=0);let qt=ze.convert(G.format),Ke=ze.convert(G.type),Re;if(G.isData3DTexture)T.setTexture3D(G,0),Re=S.TEXTURE_3D;else if(G.isDataArrayTexture||G.isCompressedArrayTexture)T.setTexture2DArray(G,0),Re=S.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}S.pixelStorei(S.UNPACK_FLIP_Y_WEBGL,G.flipY),S.pixelStorei(S.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),S.pixelStorei(S.UNPACK_ALIGNMENT,G.unpackAlignment);let St=S.getParameter(S.UNPACK_ROW_LENGTH),$e=S.getParameter(S.UNPACK_IMAGE_HEIGHT),dn=S.getParameter(S.UNPACK_SKIP_PIXELS),Vi=S.getParameter(S.UNPACK_SKIP_ROWS),Yt=S.getParameter(S.UNPACK_SKIP_IMAGES);S.pixelStorei(S.UNPACK_ROW_LENGTH,ft.width),S.pixelStorei(S.UNPACK_IMAGE_HEIGHT,ft.height),S.pixelStorei(S.UNPACK_SKIP_PIXELS,Te),S.pixelStorei(S.UNPACK_SKIP_ROWS,Le),S.pixelStorei(S.UNPACK_SKIP_IMAGES,ke),F.isDataTexture||F.isData3DTexture?S.texSubImage3D(Re,W,Pe,et,rt,fe,ve,we,qt,Ke,ft.data):G.isCompressedArrayTexture?S.compressedTexSubImage3D(Re,W,Pe,et,rt,fe,ve,we,qt,ft.data):S.texSubImage3D(Re,W,Pe,et,rt,fe,ve,we,qt,Ke,ft),S.pixelStorei(S.UNPACK_ROW_LENGTH,St),S.pixelStorei(S.UNPACK_IMAGE_HEIGHT,$e),S.pixelStorei(S.UNPACK_SKIP_PIXELS,dn),S.pixelStorei(S.UNPACK_SKIP_ROWS,Vi),S.pixelStorei(S.UNPACK_SKIP_IMAGES,Yt),W===0&&G.generateMipmaps&&S.generateMipmap(Re),le.unbindTexture()},this.initRenderTarget=function(F){de.get(F).__webglFramebuffer===void 0&&T.setupRenderTarget(F)},this.initTexture=function(F){F.isCubeTexture?T.setTextureCube(F,0):F.isData3DTexture?T.setTexture3D(F,0):F.isDataArrayTexture||F.isCompressedArrayTexture?T.setTexture2DArray(F,0):T.setTexture2D(F,0),le.unbindTexture()},this.resetState=function(){y=0,B=0,M=null,le.reset(),nt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return kn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=e===yc?"display-p3":"srgb",t.unpackColorSpace=Je.workingColorSpace===bo?"display-p3":"srgb"}};var co=class n{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Ve(e),this.near=t,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},lo=class extends Ot{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new jt,this.environmentIntensity=1,this.environmentRotation=new jt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var fr=class extends Jt{constructor(e,t,i,r,s,o,a,c,l){super(e,t,i,r,s,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},ln=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,r=this.getPoint(0),s=0;t.push(0);for(let o=1;o<=e;o++)i=this.getPoint(o/e),s+=i.distanceTo(r),t.push(s),r=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let i=this.getLengths(),r=0,s=i.length,o;t?o=t:o=e*i[s-1];let a=0,c=s-1,l;for(;a<=c;)if(r=Math.floor(a+(c-a)/2),l=i[r]-o,l<0)a=r+1;else if(l>0)c=r-1;else{c=r;break}if(r=c,i[r]===o)return r/(s-1);let x=i[r],u=i[r+1]-x,f=(o-x)/u;return(r+f)/(s-1)}getTangent(e,t){let r=e-1e-4,s=e+1e-4;r<0&&(r=0),s>1&&(s=1);let o=this.getPoint(r),a=this.getPoint(s),c=t||(o.isVector2?new Ee:new N);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t){let i=new N,r=[],s=[],o=[],a=new N,c=new xt;for(let f=0;f<=e;f++){let d=f/e;r[f]=this.getTangentAt(d,new N)}s[0]=new N,o[0]=new N;let l=Number.MAX_VALUE,x=Math.abs(r[0].x),h=Math.abs(r[0].y),u=Math.abs(r[0].z);x<=l&&(l=x,i.set(1,0,0)),h<=l&&(l=h,i.set(0,1,0)),u<=l&&i.set(0,0,1),a.crossVectors(r[0],i).normalize(),s[0].crossVectors(r[0],a),o[0].crossVectors(r[0],s[0]);for(let f=1;f<=e;f++){if(s[f]=s[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(r[f-1],r[f]),a.length()>Number.EPSILON){a.normalize();let d=Math.acos(Tt(r[f-1].dot(r[f]),-1,1));s[f].applyMatrix4(c.makeRotationAxis(a,d))}o[f].crossVectors(r[f],s[f])}if(t===!0){let f=Math.acos(Tt(s[0].dot(s[e]),-1,1));f/=e,r[0].dot(a.crossVectors(s[0],s[e]))>0&&(f=-f);for(let d=1;d<=e;d++)s[d].applyMatrix4(c.makeRotationAxis(r[d],f*d)),o[d].crossVectors(r[d],s[d])}return{tangents:r,normals:s,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Hr=class extends ln{constructor(e=0,t=0,i=1,r=1,s=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=r,this.aStartAngle=s,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t=new Ee){let i=t,r=Math.PI*2,s=this.aEndAngle-this.aStartAngle,o=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=r;for(;s>r;)s-=r;s<Number.EPSILON&&(o?s=0:s=r),this.aClockwise===!0&&!o&&(s===r?s=-r:s=s-r);let a=this.aStartAngle+e*s,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let x=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=c-this.aX,f=l-this.aY;c=u*x-f*h+this.aX,l=u*h+f*x+this.aY}return i.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Y0=class extends Hr{constructor(e,t,i,r,s,o){super(e,t,i,i,r,s,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Mc(){let n=0,e=0,t=0,i=0;function r(s,o,a,c){n=s,e=a,t=-3*s+3*o-2*a-c,i=2*s-2*o+a+c}return{initCatmullRom:function(s,o,a,c,l){r(o,a,l*(a-s),l*(c-o))},initNonuniformCatmullRom:function(s,o,a,c,l,x,h){let u=(o-s)/l-(a-s)/(l+x)+(a-o)/x,f=(a-o)/x-(c-o)/(x+h)+(c-a)/h;u*=x,f*=x,r(o,a,u,f)},calc:function(s){let o=s*s,a=o*s;return n+e*s+t*o+i*a}}}var Ls=new N,za=new Mc,Va=new Mc,Ha=new Mc,Z0=class extends ln{constructor(e=[],t=!1,i="centripetal",r=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=r}getPoint(e,t=new N){let i=t,r=this.points,s=r.length,o=(s-(this.closed?0:1))*e,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/s)+1)*s:c===0&&a===s-1&&(a=s-2,c=1);let l,x;this.closed||a>0?l=r[(a-1)%s]:(Ls.subVectors(r[0],r[1]).add(r[0]),l=Ls);let h=r[a%s],u=r[(a+1)%s];if(this.closed||a+2<s?x=r[(a+2)%s]:(Ls.subVectors(r[s-1],r[s-2]).add(r[s-1]),x=Ls),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,d=Math.pow(l.distanceToSquared(h),f),_=Math.pow(h.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(x),f);_<1e-4&&(_=1),d<1e-4&&(d=_),m<1e-4&&(m=_),za.initNonuniformCatmullRom(l.x,h.x,u.x,x.x,d,_,m),Va.initNonuniformCatmullRom(l.y,h.y,u.y,x.y,d,_,m),Ha.initNonuniformCatmullRom(l.z,h.z,u.z,x.z,d,_,m)}else this.curveType==="catmullrom"&&(za.initCatmullRom(l.x,h.x,u.x,x.x,this.tension),Va.initCatmullRom(l.y,h.y,u.y,x.y,this.tension),Ha.initCatmullRom(l.z,h.z,u.z,x.z,this.tension));return i.set(za.calc(c),Va.calc(c),Ha.calc(c)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let r=e.points[t];this.points.push(r.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let r=this.points[t];e.points.push(r.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let r=e.points[t];this.points.push(new N().fromArray(r))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Fx(n,e,t,i,r){let s=(i-e)*.5,o=(r-t)*.5,a=n*n,c=n*a;return(2*t-2*i+s+o)*c+(-3*t+3*i-2*s-o)*a+s*n+t}function $1(n,e){let t=1-n;return t*t*e}function J1(n,e){return 2*(1-n)*n*e}function j1(n,e){return n*n*e}function Lr(n,e,t,i){return $1(n,e)+J1(n,t)+j1(n,i)}function Q1(n,e){let t=1-n;return t*t*t*e}function e9(n,e){let t=1-n;return 3*t*t*n*e}function t9(n,e){return 3*(1-n)*n*n*e}function n9(n,e){return n*n*n*e}function kr(n,e,t,i,r){return Q1(n,e)+e9(n,t)+t9(n,i)+n9(n,r)}var xo=class extends ln{constructor(e=new Ee,t=new Ee,i=new Ee,r=new Ee){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=r}getPoint(e,t=new Ee){let i=t,r=this.v0,s=this.v1,o=this.v2,a=this.v3;return i.set(kr(e,r.x,s.x,o.x,a.x),kr(e,r.y,s.y,o.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},K0=class extends ln{constructor(e=new N,t=new N,i=new N,r=new N){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=r}getPoint(e,t=new N){let i=t,r=this.v0,s=this.v1,o=this.v2,a=this.v3;return i.set(kr(e,r.x,s.x,o.x,a.x),kr(e,r.y,s.y,o.y,a.y),kr(e,r.z,s.z,o.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},uo=class extends ln{constructor(e=new Ee,t=new Ee){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Ee){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Ee){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},$0=class extends ln{constructor(e=new N,t=new N){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new N){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new N){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ho=class extends ln{constructor(e=new Ee,t=new Ee,i=new Ee){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new Ee){let i=t,r=this.v0,s=this.v1,o=this.v2;return i.set(Lr(e,r.x,s.x,o.x),Lr(e,r.y,s.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},J0=class extends ln{constructor(e=new N,t=new N,i=new N){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new N){let i=t,r=this.v0,s=this.v1,o=this.v2;return i.set(Lr(e,r.x,s.x,o.x),Lr(e,r.y,s.y,o.y),Lr(e,r.z,s.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},fo=class extends ln{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Ee){let i=t,r=this.points,s=(r.length-1)*e,o=Math.floor(s),a=s-o,c=r[o===0?o:o-1],l=r[o],x=r[o>r.length-2?r.length-1:o+1],h=r[o>r.length-3?r.length-1:o+2];return i.set(Fx(a,c.x,l.x,x.x,h.x),Fx(a,c.y,l.y,x.y,h.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let r=e.points[t];this.points.push(r.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let r=this.points[t];e.points.push(r.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let r=e.points[t];this.points.push(new Ee().fromArray(r))}return this}},j0=Object.freeze({__proto__:null,ArcCurve:Y0,CatmullRomCurve3:Z0,CubicBezierCurve:xo,CubicBezierCurve3:K0,EllipseCurve:Hr,LineCurve:uo,LineCurve3:$0,QuadraticBezierCurve:ho,QuadraticBezierCurve3:J0,SplineCurve:fo}),Q0=class extends ln{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new j0[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),r=this.getCurveLengths(),s=0;for(;s<r.length;){if(r[s]>=i){let o=r[s]-i,a=this.curves[s],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,t)}s++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,r=this.curves.length;i<r;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let r=0,s=this.curves;r<s.length;r++){let o=s[r],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,c=o.getPoints(a);for(let l=0;l<c.length;l++){let x=c[l];i&&i.equals(x)||(t.push(x),i=x)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let r=e.curves[t];this.curves.push(r.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let r=this.curves[t];e.curves.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let r=e.curves[t];this.curves.push(new j0[r.type]().fromJSON(r))}return this}},po=class extends Q0{constructor(e){super(),this.type="Path",this.currentPoint=new Ee,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new uo(this.currentPoint.clone(),new Ee(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,r){let s=new ho(this.currentPoint.clone(),new Ee(e,t),new Ee(i,r));return this.curves.push(s),this.currentPoint.set(i,r),this}bezierCurveTo(e,t,i,r,s,o){let a=new xo(this.currentPoint.clone(),new Ee(e,t),new Ee(i,r),new Ee(s,o));return this.curves.push(a),this.currentPoint.set(s,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new fo(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,r,s,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+a,t+c,i,r,s,o),this}absarc(e,t,i,r,s,o){return this.absellipse(e,t,i,i,r,s,o),this}ellipse(e,t,i,r,s,o,a,c){let l=this.currentPoint.x,x=this.currentPoint.y;return this.absellipse(e+l,t+x,i,r,s,o,a,c),this}absellipse(e,t,i,r,s,o,a,c){let l=new Hr(e,t,i,r,s,o,a,c);if(this.curves.length>0){let h=l.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(l);let x=l.getPoint(1);return this.currentPoint.copy(x),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},mo=class n extends Lt{constructor(e=[new Ee(0,-.5),new Ee(.5,0),new Ee(0,.5)],t=12,i=0,r=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:i,phiLength:r},t=Math.floor(t),r=Tt(r,0,Math.PI*2);let s=[],o=[],a=[],c=[],l=[],x=1/t,h=new N,u=new Ee,f=new N,d=new N,_=new N,m=0,p=0;for(let C=0;C<=e.length-1;C++)switch(C){case 0:m=e[C+1].x-e[C].x,p=e[C+1].y-e[C].y,f.x=p*1,f.y=-m,f.z=p*0,_.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case e.length-1:c.push(_.x,_.y,_.z);break;default:m=e[C+1].x-e[C].x,p=e[C+1].y-e[C].y,f.x=p*1,f.y=-m,f.z=p*0,d.copy(f),f.x+=_.x,f.y+=_.y,f.z+=_.z,f.normalize(),c.push(f.x,f.y,f.z),_.copy(d)}for(let C=0;C<=t;C++){let E=i+C*x*r,A=Math.sin(E),y=Math.cos(E);for(let B=0;B<=e.length-1;B++){h.x=e[B].x*A,h.y=e[B].y,h.z=e[B].x*y,o.push(h.x,h.y,h.z),u.x=C/t,u.y=B/(e.length-1),a.push(u.x,u.y);let M=c[3*B+0]*A,w=c[3*B+1],k=c[3*B+0]*y;l.push(M,w,k)}}for(let C=0;C<t;C++)for(let E=0;E<e.length-1;E++){let A=E+C*e.length,y=A,B=A+e.length,M=A+e.length+1,w=A+1;s.push(y,B,w),s.push(M,w,B)}this.setIndex(s),this.setAttribute("position",new ut(o,3)),this.setAttribute("uv",new ut(a,2)),this.setAttribute("normal",new ut(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.points,e.segments,e.phiStart,e.phiLength)}};var ti=class n extends Lt{constructor(e=1,t=1,i=1,r=32,s=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:r,heightSegments:s,openEnded:o,thetaStart:a,thetaLength:c};let l=this;r=Math.floor(r),s=Math.floor(s);let x=[],h=[],u=[],f=[],d=0,_=[],m=i/2,p=0;C(),o===!1&&(e>0&&E(!0),t>0&&E(!1)),this.setIndex(x),this.setAttribute("position",new ut(h,3)),this.setAttribute("normal",new ut(u,3)),this.setAttribute("uv",new ut(f,2));function C(){let A=new N,y=new N,B=0,M=(t-e)/i;for(let w=0;w<=s;w++){let k=[],g=w/s,D=g*(t-e)+e;for(let L=0;L<=r;L++){let I=L/r,O=I*c+a,z=Math.sin(O),v=Math.cos(O);y.x=D*z,y.y=-g*i+m,y.z=D*v,h.push(y.x,y.y,y.z),A.set(z,M,v).normalize(),u.push(A.x,A.y,A.z),f.push(I,1-g),k.push(d++)}_.push(k)}for(let w=0;w<r;w++)for(let k=0;k<s;k++){let g=_[k][w],D=_[k+1][w],L=_[k+1][w+1],I=_[k][w+1];e>0&&(x.push(g,D,I),B+=3),t>0&&(x.push(D,L,I),B+=3)}l.addGroup(p,B,0),p+=B}function E(A){let y=d,B=new Ee,M=new N,w=0,k=A===!0?e:t,g=A===!0?1:-1;for(let L=1;L<=r;L++)h.push(0,m*g,0),u.push(0,g,0),f.push(.5,.5),d++;let D=d;for(let L=0;L<=r;L++){let O=L/r*c+a,z=Math.cos(O),v=Math.sin(O);M.x=k*v,M.y=m*g,M.z=k*z,h.push(M.x,M.y,M.z),u.push(0,g,0),B.x=z*.5+.5,B.y=v*.5*g+.5,f.push(B.x,B.y),d++}for(let L=0;L<r;L++){let I=y+L,O=D+L;A===!0?x.push(O,O+1,I):x.push(O+1,O,I),w+=3}l.addGroup(p,w,A===!0?1:2),p+=w}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var ec=class n extends Lt{constructor(e=[],t=[],i=1,r=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:r};let s=[],o=[];a(r),l(i),x(),this.setAttribute("position",new ut(s,3)),this.setAttribute("normal",new ut(s.slice(),3)),this.setAttribute("uv",new ut(o,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function a(C){let E=new N,A=new N,y=new N;for(let B=0;B<t.length;B+=3)f(t[B+0],E),f(t[B+1],A),f(t[B+2],y),c(E,A,y,C)}function c(C,E,A,y){let B=y+1,M=[];for(let w=0;w<=B;w++){M[w]=[];let k=C.clone().lerp(A,w/B),g=E.clone().lerp(A,w/B),D=B-w;for(let L=0;L<=D;L++)L===0&&w===B?M[w][L]=k:M[w][L]=k.clone().lerp(g,L/D)}for(let w=0;w<B;w++)for(let k=0;k<2*(B-w)-1;k++){let g=Math.floor(k/2);k%2===0?(u(M[w][g+1]),u(M[w+1][g]),u(M[w][g])):(u(M[w][g+1]),u(M[w+1][g+1]),u(M[w+1][g]))}}function l(C){let E=new N;for(let A=0;A<s.length;A+=3)E.x=s[A+0],E.y=s[A+1],E.z=s[A+2],E.normalize().multiplyScalar(C),s[A+0]=E.x,s[A+1]=E.y,s[A+2]=E.z}function x(){let C=new N;for(let E=0;E<s.length;E+=3){C.x=s[E+0],C.y=s[E+1],C.z=s[E+2];let A=m(C)/2/Math.PI+.5,y=p(C)/Math.PI+.5;o.push(A,1-y)}d(),h()}function h(){for(let C=0;C<o.length;C+=6){let E=o[C+0],A=o[C+2],y=o[C+4],B=Math.max(E,A,y),M=Math.min(E,A,y);B>.9&&M<.1&&(E<.2&&(o[C+0]+=1),A<.2&&(o[C+2]+=1),y<.2&&(o[C+4]+=1))}}function u(C){s.push(C.x,C.y,C.z)}function f(C,E){let A=C*3;E.x=e[A+0],E.y=e[A+1],E.z=e[A+2]}function d(){let C=new N,E=new N,A=new N,y=new N,B=new Ee,M=new Ee,w=new Ee;for(let k=0,g=0;k<s.length;k+=9,g+=6){C.set(s[k+0],s[k+1],s[k+2]),E.set(s[k+3],s[k+4],s[k+5]),A.set(s[k+6],s[k+7],s[k+8]),B.set(o[g+0],o[g+1]),M.set(o[g+2],o[g+3]),w.set(o[g+4],o[g+5]),y.copy(C).add(E).add(A).divideScalar(3);let D=m(y);_(B,g+0,C,D),_(M,g+2,E,D),_(w,g+4,A,D)}}function _(C,E,A,y){y<0&&C.x===1&&(o[E]=C.x-1),A.x===0&&A.z===0&&(o[E]=y/2/Math.PI+.5)}function m(C){return Math.atan2(C.z,-C.x)}function p(C){return Math.atan2(-C.y,Math.sqrt(C.x*C.x+C.z*C.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.details)}},Eo=class n extends ec{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,r=1/i,s=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-i,0,-r,i,0,r,-i,0,r,i,-r,-i,0,-r,i,0,r,-i,0,r,i,0,-i,0,-r,i,0,-r,-i,0,r,i,0,r],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(s,o,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}};var Gr=class extends po{constructor(e){super(e),this.uuid=mr(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,r=this.holes.length;i<r;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let r=e.holes[t];this.holes.push(r.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let r=this.holes[t];e.holes.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let r=e.holes[t];this.holes.push(new po().fromJSON(r))}return this}},i9={triangulate:function(n,e,t=2){let i=e&&e.length,r=i?e[0]*t:n.length,s=tu(n,0,r,t,!0),o=[];if(!s||s.next===s.prev)return o;let a,c,l,x,h,u,f;if(i&&(s=c9(n,e,s,t)),n.length>80*t){a=l=n[0],c=x=n[1];for(let d=t;d<r;d+=t)h=n[d],u=n[d+1],h<a&&(a=h),u<c&&(c=u),h>l&&(l=h),u>x&&(x=u);f=Math.max(l-a,x-c),f=f!==0?32767/f:0}return Wr(s,o,t,a,c,f,0),o}};function tu(n,e,t,i,r){let s,o;if(r===A9(n,e,t,i)>0)for(s=e;s<t;s+=i)o=wx(s,n[s],n[s+1],o);else for(s=t-i;s>=e;s-=i)o=wx(s,n[s],n[s+1],o);return o&&wo(o,o.next)&&(qr(o),o=o.next),o}function bi(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(wo(t,t.next)||dt(t.prev,t,t.next)===0)){if(qr(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function Wr(n,e,t,i,r,s,o){if(!n)return;!o&&s&&d9(n,i,r,s);let a=n,c,l;for(;n.prev!==n.next;){if(c=n.prev,l=n.next,s?s9(n,i,r,s):r9(n)){e.push(c.i/t|0),e.push(n.i/t|0),e.push(l.i/t|0),qr(n),n=l.next,a=l.next;continue}if(n=l,n===a){o?o===1?(n=o9(bi(n),e,t),Wr(n,e,t,i,r,s,2)):o===2&&a9(n,e,t,i,r,s):Wr(bi(n),e,t,i,r,s,1);break}}}function r9(n){let e=n.prev,t=n,i=n.next;if(dt(e,t,i)>=0)return!1;let r=e.x,s=t.x,o=i.x,a=e.y,c=t.y,l=i.y,x=r<s?r<o?r:o:s<o?s:o,h=a<c?a<l?a:l:c<l?c:l,u=r>s?r>o?r:o:s>o?s:o,f=a>c?a>l?a:l:c>l?c:l,d=i.next;for(;d!==e;){if(d.x>=x&&d.x<=u&&d.y>=h&&d.y<=f&&ir(r,a,s,c,o,l,d.x,d.y)&&dt(d.prev,d,d.next)>=0)return!1;d=d.next}return!0}function s9(n,e,t,i){let r=n.prev,s=n,o=n.next;if(dt(r,s,o)>=0)return!1;let a=r.x,c=s.x,l=o.x,x=r.y,h=s.y,u=o.y,f=a<c?a<l?a:l:c<l?c:l,d=x<h?x<u?x:u:h<u?h:u,_=a>c?a>l?a:l:c>l?c:l,m=x>h?x>u?x:u:h>u?h:u,p=tc(f,d,e,t,i),C=tc(_,m,e,t,i),E=n.prevZ,A=n.nextZ;for(;E&&E.z>=p&&A&&A.z<=C;){if(E.x>=f&&E.x<=_&&E.y>=d&&E.y<=m&&E!==r&&E!==o&&ir(a,x,c,h,l,u,E.x,E.y)&&dt(E.prev,E,E.next)>=0||(E=E.prevZ,A.x>=f&&A.x<=_&&A.y>=d&&A.y<=m&&A!==r&&A!==o&&ir(a,x,c,h,l,u,A.x,A.y)&&dt(A.prev,A,A.next)>=0))return!1;A=A.nextZ}for(;E&&E.z>=p;){if(E.x>=f&&E.x<=_&&E.y>=d&&E.y<=m&&E!==r&&E!==o&&ir(a,x,c,h,l,u,E.x,E.y)&&dt(E.prev,E,E.next)>=0)return!1;E=E.prevZ}for(;A&&A.z<=C;){if(A.x>=f&&A.x<=_&&A.y>=d&&A.y<=m&&A!==r&&A!==o&&ir(a,x,c,h,l,u,A.x,A.y)&&dt(A.prev,A,A.next)>=0)return!1;A=A.nextZ}return!0}function o9(n,e,t){let i=n;do{let r=i.prev,s=i.next.next;!wo(r,s)&&nu(r,i,i.next,s)&&Xr(r,s)&&Xr(s,r)&&(e.push(r.i/t|0),e.push(i.i/t|0),e.push(s.i/t|0),qr(i),qr(i.next),i=n=s),i=i.next}while(i!==n);return bi(i)}function a9(n,e,t,i,r,s){let o=n;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&m9(o,a)){let c=iu(o,a);o=bi(o,o.next),c=bi(c,c.next),Wr(o,e,t,i,r,s,0),Wr(c,e,t,i,r,s,0);return}a=a.next}o=o.next}while(o!==n)}function c9(n,e,t,i){let r=[],s,o,a,c,l;for(s=0,o=e.length;s<o;s++)a=e[s]*i,c=s<o-1?e[s+1]*i:n.length,l=tu(n,a,c,i,!1),l===l.next&&(l.steiner=!0),r.push(p9(l));for(r.sort(l9),s=0;s<r.length;s++)t=x9(r[s],t);return t}function l9(n,e){return n.x-e.x}function x9(n,e){let t=u9(n,e);if(!t)return e;let i=iu(t,n);return bi(i,i.next),bi(t,t.next)}function u9(n,e){let t=e,i=-1/0,r,s=n.x,o=n.y;do{if(o<=t.y&&o>=t.next.y&&t.next.y!==t.y){let u=t.x+(o-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=s&&u>i&&(i=u,r=t.x<t.next.x?t:t.next,u===s))return r}t=t.next}while(t!==e);if(!r)return null;let a=r,c=r.x,l=r.y,x=1/0,h;t=r;do s>=t.x&&t.x>=c&&s!==t.x&&ir(o<l?s:i,o,c,l,o<l?i:s,o,t.x,t.y)&&(h=Math.abs(o-t.y)/(s-t.x),Xr(t,n)&&(h<x||h===x&&(t.x>r.x||t.x===r.x&&h9(r,t)))&&(r=t,x=h)),t=t.next;while(t!==a);return r}function h9(n,e){return dt(n.prev,n,e.prev)<0&&dt(e.next,n,n.next)<0}function d9(n,e,t,i){let r=n;do r.z===0&&(r.z=tc(r.x,r.y,e,t,i)),r.prevZ=r.prev,r.nextZ=r.next,r=r.next;while(r!==n);r.prevZ.nextZ=null,r.prevZ=null,f9(r)}function f9(n){let e,t,i,r,s,o,a,c,l=1;do{for(t=n,n=null,s=null,o=0;t;){for(o++,i=t,a=0,e=0;e<l&&(a++,i=i.nextZ,!!i);e++);for(c=l;a>0||c>0&&i;)a!==0&&(c===0||!i||t.z<=i.z)?(r=t,t=t.nextZ,a--):(r=i,i=i.nextZ,c--),s?s.nextZ=r:n=r,r.prevZ=s,s=r;t=i}s.nextZ=null,l*=2}while(o>1);return n}function tc(n,e,t,i,r){return n=(n-t)*r|0,e=(e-i)*r|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function p9(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function ir(n,e,t,i,r,s,o,a){return(r-o)*(e-a)>=(n-o)*(s-a)&&(n-o)*(i-a)>=(t-o)*(e-a)&&(t-o)*(s-a)>=(r-o)*(i-a)}function m9(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!E9(n,e)&&(Xr(n,e)&&Xr(e,n)&&g9(n,e)&&(dt(n.prev,n,e.prev)||dt(n,e.prev,e))||wo(n,e)&&dt(n.prev,n,n.next)>0&&dt(e.prev,e,e.next)>0)}function dt(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function wo(n,e){return n.x===e.x&&n.y===e.y}function nu(n,e,t,i){let r=Ns(dt(n,e,t)),s=Ns(dt(n,e,i)),o=Ns(dt(t,i,n)),a=Ns(dt(t,i,e));return!!(r!==s&&o!==a||r===0&&ks(n,t,e)||s===0&&ks(n,i,e)||o===0&&ks(t,n,i)||a===0&&ks(t,e,i))}function ks(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function Ns(n){return n>0?1:n<0?-1:0}function E9(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&nu(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function Xr(n,e){return dt(n.prev,n,n.next)<0?dt(n,e,n.next)>=0&&dt(n,n.prev,e)>=0:dt(n,e,n.prev)<0||dt(n,n.next,e)<0}function g9(n,e){let t=n,i=!1,r=(n.x+e.x)/2,s=(n.y+e.y)/2;do t.y>s!=t.next.y>s&&t.next.y!==t.y&&r<(t.next.x-t.x)*(s-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function iu(n,e){let t=new nc(n.i,n.x,n.y),i=new nc(e.i,e.x,e.y),r=n.next,s=e.prev;return n.next=e,e.prev=n,t.next=r,r.prev=t,i.next=t,t.prev=i,s.next=i,i.prev=s,i}function wx(n,e,t,i){let r=new nc(n,e,t);return i?(r.next=i.next,r.prev=i,i.next.prev=r,i.next=r):(r.prev=r,r.next=r),r}function qr(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function nc(n,e,t){this.i=n,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function A9(n,e,t,i){let r=0;for(let s=e,o=t-i;s<t;s+=i)r+=(n[o]-n[s])*(n[s+1]+n[o+1]),o=s;return r}var Nr=class n{static area(e){let t=e.length,i=0;for(let r=t-1,s=0;s<t;r=s++)i+=e[r].x*e[s].y-e[s].x*e[r].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],r=[],s=[];Sx(e),Tx(i,e);let o=e.length;t.forEach(Sx);for(let c=0;c<t.length;c++)r.push(o),o+=t[c].length,Tx(i,t[c]);let a=i9.triangulate(i,r);for(let c=0;c<a.length;c+=3)s.push(a.slice(c,c+3));return s}};function Sx(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function Tx(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}var go=class n extends Lt{constructor(e=new Gr([new Ee(.5,.5),new Ee(-.5,.5),new Ee(-.5,-.5),new Ee(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let i=this,r=[],s=[];for(let a=0,c=e.length;a<c;a++){let l=e[a];o(l)}this.setAttribute("position",new ut(r,3)),this.setAttribute("uv",new ut(s,2)),this.computeVertexNormals();function o(a){let c=[],l=t.curveSegments!==void 0?t.curveSegments:12,x=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1,u=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,d=t.bevelSize!==void 0?t.bevelSize:f-.1,_=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3,p=t.extrudePath,C=t.UVGenerator!==void 0?t.UVGenerator:C9,E,A=!1,y,B,M,w;p&&(E=p.getSpacedPoints(x),A=!0,u=!1,y=p.computeFrenetFrames(x,!1),B=new N,M=new N,w=new N),u||(m=0,f=0,d=0,_=0);let k=a.extractPoints(l),g=k.shape,D=k.holes;if(!Nr.isClockWise(g)){g=g.reverse();for(let j=0,S=D.length;j<S;j++){let ue=D[j];Nr.isClockWise(ue)&&(D[j]=ue.reverse())}}let I=Nr.triangulateShape(g,D),O=g;for(let j=0,S=D.length;j<S;j++){let ue=D[j];g=g.concat(ue)}function z(j,S,ue){return S||console.error("THREE.ExtrudeGeometry: vec does not exist"),j.clone().addScaledVector(S,ue)}let v=g.length,P=I.length;function R(j,S,ue){let xe,ce,le,De=j.x-S.x,de=j.y-S.y,T=ue.x-j.x,b=ue.y-j.y,q=De*De+de*de,te=De*b-de*T;if(Math.abs(te)>Number.EPSILON){let oe=Math.sqrt(q),ne=Math.sqrt(T*T+b*b),Se=S.x-de/oe,ge=S.y+De/oe,Be=ue.x-b/ne,Xe=ue.y+T/ne,he=((Be-Se)*b-(Xe-ge)*T)/(De*b-de*T);xe=Se+De*he-j.x,ce=ge+de*he-j.y;let Me=xe*xe+ce*ce;if(Me<=2)return new Ee(xe,ce);le=Math.sqrt(Me/2)}else{let oe=!1;De>Number.EPSILON?T>Number.EPSILON&&(oe=!0):De<-Number.EPSILON?T<-Number.EPSILON&&(oe=!0):Math.sign(de)===Math.sign(b)&&(oe=!0),oe?(xe=-de,ce=De,le=Math.sqrt(q)):(xe=De,ce=de,le=Math.sqrt(q/2))}return new Ee(xe/le,ce/le)}let H=[];for(let j=0,S=O.length,ue=S-1,xe=j+1;j<S;j++,ue++,xe++)ue===S&&(ue=0),xe===S&&(xe=0),H[j]=R(O[j],O[ue],O[xe]);let K=[],$,ie=H.concat();for(let j=0,S=D.length;j<S;j++){let ue=D[j];$=[];for(let xe=0,ce=ue.length,le=ce-1,De=xe+1;xe<ce;xe++,le++,De++)le===ce&&(le=0),De===ce&&(De=0),$[xe]=R(ue[xe],ue[le],ue[De]);K.push($),ie=ie.concat($)}for(let j=0;j<m;j++){let S=j/m,ue=f*Math.cos(S*Math.PI/2),xe=d*Math.sin(S*Math.PI/2)+_;for(let ce=0,le=O.length;ce<le;ce++){let De=z(O[ce],H[ce],xe);re(De.x,De.y,-ue)}for(let ce=0,le=D.length;ce<le;ce++){let De=D[ce];$=K[ce];for(let de=0,T=De.length;de<T;de++){let b=z(De[de],$[de],xe);re(b.x,b.y,-ue)}}}let ee=d+_;for(let j=0;j<v;j++){let S=u?z(g[j],ie[j],ee):g[j];A?(M.copy(y.normals[0]).multiplyScalar(S.x),B.copy(y.binormals[0]).multiplyScalar(S.y),w.copy(E[0]).add(M).add(B),re(w.x,w.y,w.z)):re(S.x,S.y,0)}for(let j=1;j<=x;j++)for(let S=0;S<v;S++){let ue=u?z(g[S],ie[S],ee):g[S];A?(M.copy(y.normals[j]).multiplyScalar(ue.x),B.copy(y.binormals[j]).multiplyScalar(ue.y),w.copy(E[j]).add(M).add(B),re(w.x,w.y,w.z)):re(ue.x,ue.y,h/x*j)}for(let j=m-1;j>=0;j--){let S=j/m,ue=f*Math.cos(S*Math.PI/2),xe=d*Math.sin(S*Math.PI/2)+_;for(let ce=0,le=O.length;ce<le;ce++){let De=z(O[ce],H[ce],xe);re(De.x,De.y,h+ue)}for(let ce=0,le=D.length;ce<le;ce++){let De=D[ce];$=K[ce];for(let de=0,T=De.length;de<T;de++){let b=z(De[de],$[de],xe);A?re(b.x,b.y+E[x-1].y,E[x-1].x+ue):re(b.x,b.y,h+ue)}}}U(),X();function U(){let j=r.length/3;if(u){let S=0,ue=v*S;for(let xe=0;xe<P;xe++){let ce=I[xe];pe(ce[2]+ue,ce[1]+ue,ce[0]+ue)}S=x+m*2,ue=v*S;for(let xe=0;xe<P;xe++){let ce=I[xe];pe(ce[0]+ue,ce[1]+ue,ce[2]+ue)}}else{for(let S=0;S<P;S++){let ue=I[S];pe(ue[2],ue[1],ue[0])}for(let S=0;S<P;S++){let ue=I[S];pe(ue[0]+v*x,ue[1]+v*x,ue[2]+v*x)}}i.addGroup(j,r.length/3-j,0)}function X(){let j=r.length/3,S=0;Q(O,S),S+=O.length;for(let ue=0,xe=D.length;ue<xe;ue++){let ce=D[ue];Q(ce,S),S+=ce.length}i.addGroup(j,r.length/3-j,1)}function Q(j,S){let ue=j.length;for(;--ue>=0;){let xe=ue,ce=ue-1;ce<0&&(ce=j.length-1);for(let le=0,De=x+m*2;le<De;le++){let de=v*le,T=v*(le+1),b=S+xe+de,q=S+ce+de,te=S+ce+T,oe=S+xe+T;se(b,q,te,oe)}}}function re(j,S,ue){c.push(j),c.push(S),c.push(ue)}function pe(j,S,ue){me(j),me(S),me(ue);let xe=r.length/3,ce=C.generateTopUV(i,r,xe-3,xe-2,xe-1);Ie(ce[0]),Ie(ce[1]),Ie(ce[2])}function se(j,S,ue,xe){me(j),me(S),me(xe),me(S),me(ue),me(xe);let ce=r.length/3,le=C.generateSideWallUV(i,r,ce-6,ce-3,ce-2,ce-1);Ie(le[0]),Ie(le[1]),Ie(le[3]),Ie(le[1]),Ie(le[2]),Ie(le[3])}function me(j){r.push(c[j*3+0]),r.push(c[j*3+1]),r.push(c[j*3+2])}function Ie(j){s.push(j.x),s.push(j.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return v9(t,i,e)}static fromJSON(e,t){let i=[];for(let s=0,o=e.shapes.length;s<o;s++){let a=t[e.shapes[s]];i.push(a)}let r=e.options.extrudePath;return r!==void 0&&(e.options.extrudePath=new j0[r.type]().fromJSON(r)),new n(i,e.options)}},C9={generateTopUV:function(n,e,t,i,r){let s=e[t*3],o=e[t*3+1],a=e[i*3],c=e[i*3+1],l=e[r*3],x=e[r*3+1];return[new Ee(s,o),new Ee(a,c),new Ee(l,x)]},generateSideWallUV:function(n,e,t,i,r,s){let o=e[t*3],a=e[t*3+1],c=e[t*3+2],l=e[i*3],x=e[i*3+1],h=e[i*3+2],u=e[r*3],f=e[r*3+1],d=e[r*3+2],_=e[s*3],m=e[s*3+1],p=e[s*3+2];return Math.abs(a-x)<Math.abs(o-l)?[new Ee(o,1-c),new Ee(l,1-h),new Ee(u,1-d),new Ee(_,1-p)]:[new Ee(a,1-c),new Ee(x,1-h),new Ee(f,1-d),new Ee(m,1-p)]}};function v9(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,r=n.length;i<r;i++){let s=n[i];t.shapes.push(s.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var Ao=class n extends Lt{constructor(e=1,t=.4,i=12,r=48,s=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:r,arc:s},i=Math.floor(i),r=Math.floor(r);let o=[],a=[],c=[],l=[],x=new N,h=new N,u=new N;for(let f=0;f<=i;f++)for(let d=0;d<=r;d++){let _=d/r*s,m=f/i*Math.PI*2;h.x=(e+t*Math.cos(m))*Math.cos(_),h.y=(e+t*Math.cos(m))*Math.sin(_),h.z=t*Math.sin(m),a.push(h.x,h.y,h.z),x.x=e*Math.cos(_),x.y=e*Math.sin(_),u.subVectors(h,x).normalize(),c.push(u.x,u.y,u.z),l.push(d/r),l.push(f/i)}for(let f=1;f<=i;f++)for(let d=1;d<=r;d++){let _=(r+1)*f+d-1,m=(r+1)*(f-1)+d-1,p=(r+1)*(f-1)+d,C=(r+1)*f+d;o.push(_,m,C),o.push(m,p,C)}this.setIndex(o),this.setAttribute("position",new ut(a,3)),this.setAttribute("normal",new ut(c,3)),this.setAttribute("uv",new ut(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var Co=class extends ei{constructor(e){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new Ve(16777215),this.specular=new Ve(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ve(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=_c,this.normalScale=new Ee(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new jt,this.combine=Mo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var ni=class extends ei{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ve(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ve(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=_c,this.normalScale=new Ee(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new jt,this.combine=Mo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function Us(n,e,t){return!n||!t&&n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function _9(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var pr=class{constructor(e,t,i,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,r=t[i],s=t[i-1];n:{e:{let o;t:{i:if(!(e<r)){for(let a=i+2;;){if(r===void 0){if(e<s)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(s=r,r=t[++i],e<r)break e}o=t.length;break t}if(!(e>=s)){let a=t[1];e<a&&(i=2,s=a);for(let c=i-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===c)break;if(r=s,s=t[--i-1],e>=s)break e}o=i,i=0;break t}break n}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(r=t[i],s=t[i-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,s,r)}return this.interpolate_(i,s,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,r=this.valueSize,s=e*r;for(let o=0;o!==r;++o)t[o]=i[s+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ic=class extends pr{constructor(e,t,i,r){super(e,t,i,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:kl,endingEnd:kl}}intervalChanged_(e,t,i){let r=this.parameterPositions,s=e-2,o=e+1,a=r[s],c=r[o];if(a===void 0)switch(this.getSettings_().endingStart){case Nl:s=e,a=2*t-i;break;case Ul:s=r.length-2,a=t+r[s]-r[s+1];break;default:s=e,a=i}if(c===void 0)switch(this.getSettings_().endingEnd){case Nl:o=e,c=2*i-t;break;case Ul:o=1,c=i+r[1]-r[0];break;default:o=e-1,c=t}let l=(i-t)*.5,x=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-i),this._offsetPrev=s*x,this._offsetNext=o*x}interpolate_(e,t,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,x=this._offsetPrev,h=this._offsetNext,u=this._weightPrev,f=this._weightNext,d=(i-t)/(r-t),_=d*d,m=_*d,p=-u*m+2*u*_-u*d,C=(1+u)*m+(-1.5-2*u)*_+(-.5+u)*d+1,E=(-1-f)*m+(1.5+f)*_+.5*d,A=f*m-f*_;for(let y=0;y!==a;++y)s[y]=p*o[x+y]+C*o[l+y]+E*o[c+y]+A*o[h+y];return s}},rc=class extends pr{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e,t,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,x=(i-t)/(r-t),h=1-x;for(let u=0;u!==a;++u)s[u]=o[l+u]*h+o[c+u]*x;return s}},sc=class extends pr{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Cn=class{constructor(e,t,i,r){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Us(t,this.TimeBufferType),this.values=Us(i,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Us(e.times,Array),values:Us(e.values,Array)};let r=e.getInterpolation();r!==e.DefaultInterpolation&&(i.interpolation=r)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new sc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new rc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ic(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Xs:t=this.InterpolantFactoryMethodDiscrete;break;case F0:t=this.InterpolantFactoryMethodLinear;break;case xa:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Xs;case this.InterpolantFactoryMethodLinear:return F0;case this.InterpolantFactoryMethodSmooth:return xa}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,r=t.length;i!==r;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,r=t.length;i!==r;++i)t[i]*=e}return this}trim(e,t){let i=this.times,r=i.length,s=0,o=r-1;for(;s!==r&&i[s]<e;)++s;for(;o!==-1&&i[o]>t;)--o;if(++o,s!==0||o!==r){s>=o&&(o=Math.max(o,1),s=o-1);let a=this.getValueSize();this.times=i.slice(s,o),this.values=this.values.slice(s*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,r=this.values,s=i.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==s;a++){let c=i[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(r!==void 0&&_9(r))for(let a=0,c=r.length;a!==c;++a){let l=r[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),r=this.getInterpolation()===xa,s=e.length-1,o=1;for(let a=1;a<s;++a){let c=!1,l=e[a],x=e[a+1];if(l!==x&&(a!==1||l!==e[0]))if(r)c=!0;else{let h=a*i,u=h-i,f=h+i;for(let d=0;d!==i;++d){let _=t[h+d];if(_!==t[u+d]||_!==t[f+d]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let h=a*i,u=o*i;for(let f=0;f!==i;++f)t[u+f]=t[h+f]}++o}}if(s>0){e[o]=e[s];for(let a=s*i,c=o*i,l=0;l!==i;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,r=new i(this.name,e,t);return r.createInterpolant=this.createInterpolant,r}};Cn.prototype.TimeBufferType=Float32Array;Cn.prototype.ValueBufferType=Float32Array;Cn.prototype.DefaultInterpolation=F0;var Fi=class extends Cn{constructor(e,t,i){super(e,t,i)}};Fi.prototype.ValueTypeName="bool";Fi.prototype.ValueBufferType=Array;Fi.prototype.DefaultInterpolation=Xs;Fi.prototype.InterpolantFactoryMethodLinear=void 0;Fi.prototype.InterpolantFactoryMethodSmooth=void 0;var oc=class extends Cn{};oc.prototype.ValueTypeName="color";var ac=class extends Cn{};ac.prototype.ValueTypeName="number";var cc=class extends pr{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e,t,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(i-t)/(r-t),l=e*a;for(let x=l+a;l!==x;l+=4)an.slerpFlat(s,0,o,l-a,o,l,c);return s}},vo=class extends Cn{InterpolantFactoryMethodLinear(e){return new cc(this.times,this.values,this.getValueSize(),e)}};vo.prototype.ValueTypeName="quaternion";vo.prototype.InterpolantFactoryMethodSmooth=void 0;var wi=class extends Cn{constructor(e,t,i){super(e,t,i)}};wi.prototype.ValueTypeName="string";wi.prototype.ValueBufferType=Array;wi.prototype.DefaultInterpolation=Xs;wi.prototype.InterpolantFactoryMethodLinear=void 0;wi.prototype.InterpolantFactoryMethodSmooth=void 0;var lc=class extends Cn{};lc.prototype.ValueTypeName="vector";var xc=class{constructor(e,t,i){let r=this,s=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this.itemStart=function(x){a++,s===!1&&r.onStart!==void 0&&r.onStart(x,o,a),s=!0},this.itemEnd=function(x){o++,r.onProgress!==void 0&&r.onProgress(x,o,a),o===a&&(s=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(x){r.onError!==void 0&&r.onError(x)},this.resolveURL=function(x){return c?c(x):x},this.setURLModifier=function(x){return c=x,this},this.addHandler=function(x,h){return l.push(x,h),this},this.removeHandler=function(x){let h=l.indexOf(x);return h!==-1&&l.splice(h,2),this},this.getHandler=function(x){for(let h=0,u=l.length;h<u;h+=2){let f=l[h],d=l[h+1];if(f.global&&(f.lastIndex=0),f.test(x))return d}return null}}},y9=new xc,uc=class{constructor(e){this.manager=e!==void 0?e:y9,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(r,s){i.load(e,r,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};uc.DEFAULT_MATERIAL_NAME="__DEFAULT";var _o=class extends Ot{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ve(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},yo=class extends _o{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ot.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ve(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Ga=new xt,Px=new N,Rx=new N,hc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ee(512,512),this.map=null,this.mapPass=null,this.matrix=new xt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Vr,this._frameExtents=new Ee(1,1),this._viewportCount=1,this._viewports=[new pt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;Px.setFromMatrixPosition(e.matrixWorld),t.position.copy(Px),Rx.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Rx),t.updateMatrixWorld(),Ga.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ga),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(Ga)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var dc=class extends hc{constructor(){super(new ro(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Bo=class extends _o{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ot.DEFAULT_UP),this.updateMatrix(),this.target=new Ot,this.shadow=new dc}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Dc="\\[\\]\\.:\\/",B9=new RegExp("["+Dc+"]","g"),bc="[^"+Dc+"]",M9="[^"+Dc.replace("\\.","")+"]",D9=/((?:WC+[\/:])*)/.source.replace("WC",bc),b9=/(WCOD+)?/.source.replace("WCOD",M9),F9=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",bc),w9=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",bc),S9=new RegExp("^"+D9+b9+F9+w9+"$"),T9=["material","materials","bones","map"],fc=class{constructor(e,t,i){let r=i||ct.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,r=this._bindings[i];r!==void 0&&r.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let r=this._targetGroup.nCachedObjects_,s=i.length;r!==s;++r)i[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},ct=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(B9,"")}static parseTrackName(e){let t=S9.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=i.nodeName&&i.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){let s=i.nodeName.substring(r+1);T9.indexOf(s)!==-1&&(i.nodeName=i.nodeName.substring(0,r),i.objectName=s)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(s){for(let o=0;o<s.length;o++){let a=s[o];if(a.name===t||a.uuid===t)return a;let c=i(a.children);if(c)return c}return null},r=i(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)e[t++]=i[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,r=t.propertyName,s=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let l=t.objectIndex;switch(i){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let x=0;x<e.length;x++)if(e[x].name===l){l=x;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[r];if(o===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+r+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=r;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ct.Composite=fc;ct.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ct.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ct.prototype.GetterByBindingType=[ct.prototype._getValue_direct,ct.prototype._getValue_array,ct.prototype._getValue_arrayElement,ct.prototype._getValue_toArray];ct.prototype.SetterByBindingTypeAndVersioning=[[ct.prototype._setValue_direct,ct.prototype._setValue_direct_setNeedsUpdate,ct.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ct.prototype._setValue_array,ct.prototype._setValue_array_setNeedsUpdate,ct.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ct.prototype._setValue_arrayElement,ct.prototype._setValue_arrayElement_setNeedsUpdate,ct.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ct.prototype._setValue_fromArray,ct.prototype._setValue_fromArray_setNeedsUpdate,ct.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Yg=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:pc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=pc);var Zr=new N;function xn(n,e,t,i,r,s){let o=2*Math.PI*r/4,a=Math.max(s-2*r,0),c=Math.PI/4;Zr.copy(e),Zr[i]=0,Zr.normalize();let l=.5*o/(o+a),x=1-Zr.angleTo(n)/c;return Math.sign(Zr[t])===1?x*l:a/(o+a)+l+l*(1-x)}var So=class extends An{constructor(e=1,t=1,i=1,r=2,s=.1){if(r=r*2+1,s=Math.min(e/2,t/2,i/2,s),super(1,1,1,r,r,r),r===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let a=new N,c=new N,l=new N(e,t,i).divideScalar(2).subScalar(s),x=this.attributes.position.array,h=this.attributes.normal.array,u=this.attributes.uv.array,f=x.length/6,d=new N,_=.5/r;for(let m=0,p=0;m<x.length;m+=3,p+=2)switch(a.fromArray(x,m),c.copy(a),c.x-=Math.sign(c.x)*_,c.y-=Math.sign(c.y)*_,c.z-=Math.sign(c.z)*_,c.normalize(),x[m+0]=l.x*Math.sign(a.x)+c.x*s,x[m+1]=l.y*Math.sign(a.y)+c.y*s,x[m+2]=l.z*Math.sign(a.z)+c.z*s,h[m+0]=c.x,h[m+1]=c.y,h[m+2]=c.z,Math.floor(m/f)){case 0:d.set(1,0,0),u[p+0]=xn(d,c,"z","y",s,i),u[p+1]=1-xn(d,c,"y","z",s,t);break;case 1:d.set(-1,0,0),u[p+0]=1-xn(d,c,"z","y",s,i),u[p+1]=1-xn(d,c,"y","z",s,t);break;case 2:d.set(0,1,0),u[p+0]=1-xn(d,c,"x","z",s,e),u[p+1]=xn(d,c,"z","x",s,i);break;case 3:d.set(0,-1,0),u[p+0]=1-xn(d,c,"x","z",s,e),u[p+1]=1-xn(d,c,"z","x",s,i);break;case 4:d.set(0,0,1),u[p+0]=1-xn(d,c,"x","y",s,e),u[p+1]=1-xn(d,c,"y","x",s,t);break;case 5:d.set(0,0,-1),u[p+0]=xn(d,c,"x","y",s,e),u[p+1]=1-xn(d,c,"y","x",s,t);break}}};var bt=Math.PI,Qt=bt/2,Si=[-1,1],ot=790809,Pt=1843241,mt=8688548,Ne=12701656,un=16317177,To=2111300,ri=16751656,Po=16250389,Ro=4277063,wc=12065059,On=1383462;function Et(n,e,t,i,r,s,o,a,c="Arial"){n.save(),n.translate(t,i),n.textAlign="center",n.textBaseline="middle",n.font="900 80px "+c,n.scale(r/n.measureText(e).width,s/60),a&&(n.lineJoin="round",n.lineWidth=10,n.strokeStyle=a,n.strokeText(e,0,2)),n.fillStyle=o,n.fillText(e,0,2),n.restore()}function Sc(n,e,t,i){n.save(),n.translate(e,t),n.scale(i,i),n.fillStyle="#101419",n.strokeStyle="#f9ed33",n.lineWidth=.05,n.beginPath();for(let r=0;r<6;r++)n.lineTo(-.28,-1),n.lineTo(.28,-1),n.lineTo(.28,-.485),n.rotate(bt/3);n.closePath(),n.stroke(),n.fill(),n.fillStyle="#fff",n.fillRect(-.043,-.79,.086,1.58),n.beginPath(),n.moveTo(.19,-.65);for(let r=0;r<3;r++)n.bezierCurveTo(-.55,-.53+r*.41,.55,-.37+r*.41,.08,-.24+r*.41);n.strokeStyle="#fff",n.lineWidth=.07,n.stroke(),n.restore()}function Tc(n,e,t,i,r){e&&e.width?n.drawImage(e,t-r/2,i-r/2,r,r):(Et(n,"Millstadt",t,i-r*.12,r,r*.19,"#fff","#111","Georgia"),Et(n,"EMS",t,i+r*.16,r*.69,r*.23,"#fff","#141414"))}function P9(n,e,t){let i=t>0,r=a=>i?744-a:a,s=n.createLinearGradient(0,0,0,416);s.addColorStop(0,"#393c41"),s.addColorStop(.36,"#57595d"),s.addColorStop(1,"#1c1d1e"),n.fillStyle=s,n.fillRect(0,0,744,416),n.beginPath(),n.moveTo(r(0),280),n.lineTo(r(439),280),n.lineTo(r(744),4),n.lineTo(r(744),416),n.lineTo(r(0),416),n.strokeStyle="#1b1e23",n.lineWidth=32,n.stroke(),n.fillStyle="#f7f615",n.fill(),Sc(n,r(90),156,50),Tc(n,e,r(418),119,220);for(let[a,c,l,x]of[[28,77,120,320],[574,81,153,319],[160,78,142,320]])n.strokeStyle="#151d24",n.lineWidth=1.7,n.strokeRect(r(a),c,i?-l:l,x);i?(n.fillStyle="#122334",n.fillRect(r(285),109,112,133)):(n.fillStyle="#24262b",n.fillRect(160,194,142,5)),Et(n,"PARAMEDIC UNIT",r(225),300,117,12,"#17171c"),Et(n,"AMBULANCE",r(225),319,96,13,"#17171c"),n.save(),n.translate(r(651),208),n.strokeStyle="#161c20",n.lineWidth=4;for(let a of Si)n.beginPath(),n.moveTo(43*a,9),n.lineTo(54*a,207),n.lineTo(-43*a,40),n.stroke();let o=n.createLinearGradient(-54,0,58,0);o.addColorStop(0,"#778080"),o.addColorStop(.32,"#f2f2ea"),o.addColorStop(1,"#828287"),n.fillStyle=o,n.beginPath(),n.ellipse(0,0,54,85,0,0,2*bt),n.fill(),n.stroke(),n.fillRect(-57,-55,114,4),Et(n,"VILLAGE OF",0,-27,54,9,"#101317"),Et(n,"Millstadt",0,-5,88,16,"#101317",null,"Georgia"),n.restore(),n.globalCompositeOperation="destination-out",n.beginPath(),n.arc(r(460),431,83,0,bt*2),n.fill()}function R9(n,e){n.fillStyle="#333940",n.fillRect(0,0,600,530),n.strokeStyle="#f7f615",n.lineWidth=44;for(let t=-2;t<=5;t++){let i=t*122-30;n.beginPath(),n.moveTo(-15,i+315),n.lineTo(300,i),n.lineTo(615,i+315),n.stroke()}for(let t of Si)n.strokeStyle="#151d22",n.lineWidth=9,n.fillStyle="#14314661",n.fillRect(215+92*t,131,170,172),n.strokeRect(215+92*t,131,170,172),Sc(n,300+251*t,218,39);Et(n,"IN GOD WE TRUST",300,99,208,17,"#0b1117","#fff","Georgia"),Et(n,"PARAMEDIC UNIT",300,325,203,16,"#0b1117","#fff","Georgia"),Tc(n,e,300,442,227),n.fillStyle="#f2efe4",n.fillRect(9,470,89,46),Et(n,"M3935",54,493,74,23,"#141a22")}function I9(n){let e=document.createElement("canvas"),t=n.some(c=>c.w>700)?1536:1024,i=3,r=3,s=r;for(let c of n.sort((l,x)=>x.h-l.h))i+c.w+3>t&&(i=3,r=s),c.x=i,c.y=r,i+=c.w+6,s=Math.max(s,c.y+c.h+6);e.width=t,e.height=s;let o=e.getContext("2d");for(let c of n){o.save(),o.translate(c.x,c.y),o.beginPath(),o.rect(0,0,c.w,c.h),o.clip(),c.draw(o),o.restore();let l=c.geometry.attributes.uv;for(let x=0;x<l.count;x++)l.setXY(x,(c.x+l.getX(x)*c.w)/t,1-(c.y+(1-l.getY(x))*c.h)/s)}let a=new fr(e);return a.colorSpace=Gt,a.anisotropy=4,a}function ru(n){let e=n.reduce((r,s)=>r+s.geometry.attributes.position.count,0),t=new Lt,i=new Float32Array(e*3);for(let[r,s]of[["position",3],["normal",3],["uv",2]]){let o=new Float32Array(e*s),a=0;for(let{geometry:c,color:l}of n){let x=c.attributes[r];if(o.set(x.array,a),r==="position"){let h=new Ve(l);for(let u=0;u<x.count;u++)h.toArray(i,a+u*3)}a+=x.array.length}t.setAttribute(r,new yt(o,s))}return t.setAttribute("color",new yt(i,3)),t}function su(n,e){if(!["ems","fire","police"].includes(n))throw new Error("Unknown fleet vehicle");let t=new $t,i=[],r=[],s=[],o=[],a=[],c=[],l=[],x=i,h=new xt,u=new jt;function f(v,P,R,H,K,$=0,ie=0,ee=0){let U=v.index?v.toNonIndexed():v;U.applyMatrix4(h.makeRotationFromEuler(u.set($,ie,ee)).setPosition(R,H,K));let X={geometry:U,color:P};return x.push(X),X}function d(v,P,R,H,K,$,ie,ee=0,U=0,X=0,Q=0){f(ee?new So(H,K,$,1,ee):new An(H,K,$),ie,v,P,R,U,X,Q)}function _(v,P,R,H,K,$,ie=!1,ee=20){f(new ti(H,H,K,ee),$,v,P,R,ie?0:Qt,0,ie?Qt:0)}function m(v,P,R,H,K,$,ie,ee,U,X){x=r,Object.assign(f(new Xt(H,K),16777215,v,P,R,ie,$),{w:ee,h:U,draw:X}),x=i}function p(v,P,R,H,K,$,ie){x=ie,d(v,P,R,H,K,$,16777215),x=i}function C(v,P,R,H,K,$,ie=1,ee=!1){let U=ee?ie:0,X=ee?0:ie;d(v,P,R,ee?.036:H+.042,K+.034,ee?H+.042:.036,Ne),d(v+U*.017,P,R+X*.017,ee?.021:H+.009,K+.01,ee?H+.009:.021,Pt),p(v+U*.031,P,R+X*.031,ee?.021:H,K,ee?H:.021,$),d(v+U*.043,P,R+X*.043,ee?.002:H*.81,K*.11,ee?H*.81:.002,16446422)}function E(v,P,R,H,K,$,ie,ee,U){let X=new Gr;X.moveTo(v,H),ie!==void 0&&(X.lineTo(ie-ee,H),X.absarc(ie,U,ee,bt,0,!0),X.lineTo(ie+ee,H)),X.lineTo(P,H),X.lineTo(P,K),X.lineTo(v,K),X.closePath();let Q=new go(X,{depth:R-.05,bevelThickness:.025,bevelSize:.017,bevelSegments:1,curveSegments:8});f(Q,$,R/2-.025,0,0,0,-Qt)}function A(v,P,R,H,K){f(new Ao(H,.036,5,22,bt),K,v,P,R,0,Qt)}function y(v,P,R,H,K=!1){x=[];for(let ie of Si){let ee=ie*P,U=[[.45,-.5],[.87,-.5],[.96,-.43],[1,-.31],[1,.31],[.96,.43],[.89,.5],[.81,.526],[.73,.514],[.62,.48],[.45,.46]],X=new mo(U.map(([re,pe])=>new Ee(re*R,pe*H)),24);f(X,Pt,ee,0,0,0,0,-Qt);let Q=ie*(P+H*.49);_(ee,0,0,R*.62,H,K?2963524:Ne,!0,24),_(Q,0,0,R*.526,.024,K?ot:mt,!0,24),_(Q+ie*.022,0,0,R*.245,.062,Ne,!0,16),_(Q+ie*.05,0,0,R*.175,.02,K?mt:5332588,!0,12);for(let re=0;re<8;re++){let pe=re*bt/4;_(Q+ie*.014,R*.426*Math.sin(pe),R*.426*Math.cos(pe),.029,.012,ot,!0,6),d(Q+ie*.021,R*.293*Math.sin(pe),R*.293*Math.cos(pe),.03,.027,.027,un)}}let $=new lt(ru(x),B);$.position.set(0,R,v),$.castShadow=!0,t.add($),l.push({mesh:$,r:R}),x=i}let B=new Co({vertexColors:!0,specular:3356737,shininess:39});function M(v,P,R,H,K,$,ie,ee,U){let X=[[-v,P,H],[v,P,H],[v,P,K],[-v,P,K]],Q=X.map(([se,,me])=>[se*ee,R,me===H?$:ie]);for(let se=0;se<4;se++){let me=(se+1)%4,[Ie,j,S,ue]=[X[me],X[se],Q[se],Q[me]],xe=new Xt(1,1);for(let[De,de]of[ue,S,Ie,j].entries())xe.attributes.position.setXYZ(De,...de);xe.computeVertexNormals(),f(xe,To,0,0,0);let ce=new N().fromArray(S).sub(new N().fromArray(j)),le=new ti(.049,.058,ce.length(),8);le.applyQuaternion(new an().setFromUnitVectors(new N(0,1,0),ce.normalize())),f(le,U,(j[0]+S[0])/2,(P+R)/2,(j[2]+S[2])/2)}let re=Math.atan2($-H,R-P),pe=Math.hypot($-H,R-P);m(0,(P+R)/2+.009,(H+$)/2-.01,2*v*ee,pe*.97,bt,re,416,172,se=>{se.fillStyle="#283d4a",se.fillRect(0,0,416,172),se.fillStyle="#14242f",se.fillRect(0,0,416,12),se.beginPath(),se.moveTo(0,143),se.quadraticCurveTo(208,119,416,143),se.lineTo(416,172),se.lineTo(0,172),se.fill();for(let me of[23,91,292])se.fillStyle="#ffffff0d",se.beginPath(),se.moveTo(me,172),se.lineTo(me+116,0),se.lineTo(me+136,0),se.lineTo(me+20,172),se.fill();se.strokeStyle="#0d1319",se.lineWidth=5;for(let me of[32,220])se.beginPath(),se.moveTo(me,162),se.lineTo(me+79,131),se.moveTo(me+19,130),se.lineTo(me+145,127),se.stroke()}),d(0,R,(ie+$)/2,2*v*ee+.087,.122,ie-$+.057,U,.052)}if(n==="ems"){t.name="M3935",d(0,.42,0,1.48,.225,6.43,ot),E(-3.25,-1.06,1.955,.436,1.155,Po,-2.454,.444,.377),d(0,1.193,-2.163,1.99,.145,2.23,Ro,.06),d(0,1.257,-2.84,1.857,.12,.929,Ro,.059,-.082),M(.943,1.27,1.96,-2.466,-1.064,-1.857,-1.064,.926,Ro),m(0,1.316,-3.013,1.415,.26,bt,Qt-.082,440,72,v=>{v.translate(440,0),v.scale(-1,1),Et(v,"AMBULANCE",220,36,413,49,"#12171c","#fafafa","Georgia")});for(let v of Si)m(v*.804,1.312,-3.037,.166,.186,bt,Qt-.082,80,80,P=>Sc(P,40,40,32)),d(v*.968,1.235,-2.817,.061,.061,.786,mt,.027,-.082),d(v*1.012,1.199,-3.012,.034,.086,.218,Ne),d(v*1.033,1.199,-3.012,.017,.065,.183,11276322);d(0,.946,-3.277,1.473,.592,.136,Ne,.044),d(0,.926,-3.345,1.365,.471,.023,ot);for(let v=0;v<8;v++)d(0,.729+v*.055,-3.361,1.339,.009,.012,mt);for(let v of[.835,1.066])d(0,v,-3.394,1.215,.042,.05,Ne,.015);d(0,.972,-3.402,.325,.127,.041,1057850,.02),m(0,.972,-3.425,.307,.102,bt,0,170,50,v=>Et(v,"Millstadt",85,26,149,32,"#efd980",null,"Georgia")),d(0,.481,-3.272,1.998,.303,.268,Ne,.083),d(0,.498,-3.402,1.164,.156,.036,ot);for(let v of[.316,.686,1.186])d(0,v,-3.46,1.211,.06,.061,Ne,.025);_(0,.481,-3.468,.143,.086,Ne),_(0,.481,-3.512,.119,.018,1849175),m(0,.481,-3.524,.205,.154,bt,0,100,72,v=>Et(v,"3935",50,35,91,31,"#ffe082")),E(-1.06,3.18,2.376,.449,.887,Po,1.559,.47,.377),d(0,1.847,1.058,2.382,2,4.305,Ro,.054),d(0,2.855,1.06,2.408,.078,4.316,mt,.035);for(let v of[-.93,-.468,0,.468,.93])d(v,2.898,1.04,.018,.008,4.149,Ne);for(let v of[-1.094,-.157,0,.157,1.094])d(v,2.858,-1.106,.063,.042,.036,ri),d(v,2.858,3.226,.063,.042,.036,14891303);for(let v of[-.886,.96,2.941])d(0,2.897,v,2.248,.011,.019,Ne);m(0,2.353,-1.102,1.512,.217,bt,0,420,73,v=>Et(v,"PARAMEDIC",210,35,316,47,"#10151a","#fff","Georgia")),m(0,1.788,3.216,2.359,2.093,0,0,600,530,v=>R9(v,e)),d(0,1.658,3.224,.018,1.779,.022,ot),d(0,.592,3.192,2.393,.301,.08,mt),d(0,.385,3.318,2.302,.083,.407,Ne);for(let v=-6;v<=6;v++)d(v*.158,.436,3.355,.028,.011,.285,Pt);for(let v=-3;v<=3;v++)C(v*.312,2.628,-1.114,.243,.134,v<0?s:v===0?c:o,-1),C(v*.312,2.664,3.242,.224,.128,v===0?a:v<0?s:o);for(let v of Si){A(v*.987,.377,-2.454,.443,Po),A(v*1.2,.377,1.559,.46,Po);for(let P of[.406,.585,1.096])d(v*.935,P,-3.351,.364,.018,.049,mt);d(v*1.02,.398,-1.544,.229,.083,.917,Ne),d(v*.996,1.148,-1.544,.021,.063,.92,ot),d(v*.995,1.002,-1.19,.027,.16,.056,ot),d(v*1.065,1.536,-1.99,.318,.054,.086,Pt),d(v*1.228,1.525,-1.989,.235,.372,.154,Pt,.041),d(v*1.23,1.525,-1.906,.177,.3,.016,mt),m(v*.998,.815,-1.586,.579,.554,v*Qt,0,157,157,P=>{P.fillStyle="#121418",P.beginPath(),P.arc(78,78,69,0,bt*2),P.fill(),Tc(P,e,78,78,130)}),d(v*.843,.919,-3.282,.358,.427,.119,Ne,.036),d(v*.84,.927,-3.35,.294,.36,.019,mt);for(let P of[.855,1.026])p(v*.83,P,-3.365,.243,.126,.027,c);d(v*.979,.926,-3.354,.033,.356,.031,ri),d(v*.605,.818,-3.434,.088,.942,.154,Ne,.028),d(v*.887,1.215,-3.392,.612,.043,.062,Ne,.02),d(v*1.156,.92,-3.364,.041,.628,.046,Ne),C(v*.365,1.14,-3.442,.21,.097,v<0?s:o,-1),C(v*.365,.676,-3.447,.21,.097,v<0?o:s,-1),_(v*.83,.481,-3.414,.084,.083,Pt),_(v*.83,.481,-3.46,.052,.024,Ne),m(v*1.199,1.648,1.058,4.237,2.381,v*Qt,0,744,416,P=>P9(P,e,v));for(let P of[-.849,-.065,2.089,2.971])C(v*1.208,2.661,P,.23,.133,v<0?s:o,v,!0);for(let P of[-.282,.53,2.363])d(v*1.21,1.394,P,.034,.149,.087,Ne),d(v*1.232,1.394,P,.023,.107,.047,ot);d(v*.751,1.671,3.236,.033,1.781,.044,Ne),d(v*.904,1.356,3.274,.04,.673,.054,Ne),d(v*.072,1.443,3.262,.049,.283,.049,ot);for(let P of[.731,.894,1.057])_(v*P,.594,3.241,.074,.047,Pt);p(v*1.057,.594,3.273,.115,.105,.022,a),_(v*.894,.594,3.273,.057,.019,ri),_(v*.731,.594,3.273,.057,.019,un)}y(-2.454,.88,.377,.216),y(1.559,.97,.377,.381)}if(n==="fire"){t.name="Engine 3910",d(0,.503,0,1.798,.331,8.937,Pt),E(-4.135,-.694,2.416,.485,1.759,wc,-2.183,.653,.534),d(0,2.307,-2.418,2.428,1.145,3.489,un,.07),d(0,3.021,-1.432,2.407,.448,1.513,un,.069),d(0,2.944,-2.206,2.362,.42,.256,un,.06,-.435),d(0,2.271,-4.159,2.32,.987,.081,ot,.039),d(0,2.271,-4.204,2.233,.909,.048,To,.022),m(0,2.268,-4.233,2.194,.887,bt,0,512,192,v=>{for(let P of[0,256])v.fillStyle="#ffffff17",v.beginPath(),v.moveTo(P+17,192),v.lineTo(P+136,0),v.lineTo(P+204,0),v.lineTo(P+84,192),v.fill(),v.fillStyle="#0e1723",v.fillRect(P,0,256,18),v.strokeStyle="#10171d",v.lineWidth=6,v.beginPath(),v.moveTo(P+70,192),v.lineTo(P+141,118),v.moveTo(P+122,165),v.lineTo(P+182,39),v.stroke()}),d(0,2.273,-4.248,.033,.965,.052,ot),d(0,1.364,-4.163,1.153,.556,.081,Ne,.04),d(0,1.37,-4.206,1.093,.483,.028,Pt);for(let v=-14;v<=14;v++)d(v*.036,1.37,-4.227,.015,.476,.017,mt);_(0,1.426,-4.244,.137,.051,Ne),_(0,1.426,-4.281,.1,.022,4871518);for(let v of[-.928,-.139,0,.139,.928])d(v,2.826,-4.161,.09,.048,.021,ri);for(let v of[-.961,-.713,-.494,-.254,0,.254,.494,.713,.961])d(v,.938,-4.495,.018,.015,.574,mt);d(0,1.061,-4.165,2.396,.174,.041,un),d(0,.569,-4.47,2.54,.324,.785,Ne,.113),d(0,.806,-4.475,2.448,.219,.641,mt,.035),d(0,.917,-4.475,2.448,.029,.641,Ne),d(0,2.982,-3.809,1.944,.164,.334,Ne,.04),E(-.605,4.567,2.425,.491,2.795,wc,2.415,.662,.534),d(0,2.818,1.986,1.313,.057,5.139,mt);for(let v of Si){A(v*1.219,.534,-2.183,.65,Ne),A(v*1.219,.534,2.415,.659,Ne),d(v*.932,2.939,1.979,.584,.422,5.187,wc,.028),d(v*.924,3.14,1.979,.63,.07,5.187,Ne);for(let[P,R]of[[-3.426,1.079],[-2.208,.765],[-1.259,.793]])d(v*1.218,2.253,P,.027,.842,R,ot),d(v*1.236,2.253,P,.025,.772,R-.068,To),d(v*1.256,2.428,P,.013,.357,R-.076,3230558);for(let P of[-3.956,-2.795,-1.754,-.831])d(v*1.224,1.962,P,.012,1.722,.016,mt);for(let P of[-3.419,-1.244])d(v*1.219,.966,P,.024,.168,P<-2?1.449:1.103,un),d(v*1.231,.472,P,.234,.045,.751,Ne),d(v*1.241,1.384,P+.31,.036,.168,.06,Ne);for(let P of[2.02,2.496])d(v*1.354,P,-3.903,.31,.04,.04,Ne);d(v*1.471,2.246,-3.951,.174,.609,.153,Ne,.039),d(v*1.471,2.246,-3.87,.143,.559,.024,To),m(v*1.232,1.426,-3.443,.796,.477,v*Qt,0,267,155,P=>{["MILLSTADT","FIRE PROT.","DISTRICT"].forEach((R,H)=>Et(P,R,133,25+H*50,246-H*23,34,"#f7cd74","#301c19","Georgia"))}),m(v*1.23,1.449,-2.243,.667,.251,v*Qt,0,196,78,P=>Et(P,"3910",98,40,172,57,"#fed986","#271d19","Georgia")),m(v*1.233,1.451,-1.331,.446,.446,v*Qt,0,140,140,P=>{P.fillStyle="#1c2b4c",P.strokeStyle="#efdfba",P.lineWidth=6,P.beginPath(),P.arc(70,70,64,0,bt*2),P.fill(),P.stroke(),Et(P,"F.P.D.",70,42,79,17,"#fff"),Et(P,"39",70,87,77,44,"#efc369","#511")}),d(v*.898,1.293,-4.172,.561,.177,.058,Ne);for(let P of[.712,.895])p(P*v,1.293,-4.218,.157,.131,.048,c);d(1.079*v,1.293,-4.218,.157,.131,.048,ri),C(v*.853,1.557,-4.174,.212,.108,v<0?s:o,-1);for(let P=0;P<4;P++)C(v*(.123+.232*P),3.006,-3.981,.166,.088,v<0?s:o,-1);_(v*.443,.575,-4.845,.082,.038,Pt);for(let[P,R]of[[-.51,.329],[.405,1.581],[1.658,3.108],[3.189,4.417]]){let H=P===1.658?1.427:.626,K=(P+R)/2;for(let $ of[P,R])d(v*1.226,(H+2.684)/2,$,.042,2.684-H,.026,Ne);for(let $=H+.032;$<2.681;$+=.085)d(v*1.219,$,K,.027,.008,R-P,8524828);d(v*1.243,H+.105,K,.057,.042,R-P-.194,Ne)}d(v*1.238,.966,.016,.014,.168,1.221,un),d(v*1.238,1.532,.977,.014,.158,1.421,un,0,-.977),d(v*1.238,2.088,2.955,.014,.168,3.238,un),d(v*.933,1.797,4.622,.052,.486,.081,Ne);for(let P of[-.325,4.193])C(v*1.23,2.909,P,.219,.11,v<0?s:o,v,!0);d(v*.248-.29,2.956,1.987,.038,.159,5.018,Ne),C(v*.946,2.884,4.589,.233,.148,v<0?s:o),d(v*.921,2.088,4.598,.603,.164,.014,un),d(v*1.007,1.207,4.608,.238,.579,.046,Ne);for(let[P,R]of[un,ri,8982299].entries())d(v*1.007,1.004+P*.136,4.644,.195,.107,.028,R);p(v*1.007,1.414,4.644,.2,.112,.031,a)}for(let v=-.442;v<4.512;v+=.286)d(-.291,3.012,v,.511,.032,.041,Ne);for(let v of[.184,.481]){_(v,2.985,1.998,.115,4.872,Pt);for(let P of[-.393,4.453])_(v,2.985,P,.13,.176,Ne);for(let P=-.21;P<4.401;P+=.195)d(v,3.087,P,.128,.025,.021,4475471)}d(0,.496,4.708,2.431,.098,.307,Ne),d(0,1.651,4.589,1.252,2.237,.055,mt),d(0,1.79,4.647,1.003,1.204,.062,Ne);for(let v=1.25;v<2.393;v+=.057)d(0,v,4.683,.984,.012,.014,mt);d(0,1.283,4.696,.819,.054,.047,ot),m(0,1.826,4.698,.72,.371,0,0,238,118,v=>Et(v,"3910",119,57,213,63,"#ac1b26","#fff","Georgia"));for(let v of[-.849,-.314,0,.314]){let P=v?.066:.161;_(v,.863,4.677,P,.182,Ne),_(v,.863,4.776,P*.76,.031,ot)}d(0,2.536,4.639,1.067,.113,.039,Pt);for(let v=-5;v<=5;v++)d(v*.093,2.536,4.666,.069,.059,.026,ri);for(let v of[-1.208,-.727])d(v,1.893,4.78,.041,2.604,.051,Pt);for(let v=.704;v<3.191;v+=.302)d(-.967,v,4.78,.472,.063,.074,Ne);y(-2.183,1.029,.534,.321),y(2.415,.983,.534,.452)}if(n==="police"){t.name="District 39 Police Interceptor",d(0,.381,.074,1.352,.296,4.741,ot),E(-2.21,-.264,1.941,.305,.99,On,-1.47,.444,.38),E(-.277,2.423,1.944,.305,1.131,On,1.555,.444,.38),d(0,.585,-2.238,1.94,.568,.393,On,.102),d(0,.959,-1.285,1.947,.212,2.232,On,.083),d(0,1.079,-1.614,1.783,.098,1.603,On,.047,-.082),d(0,1.104,.654,1.956,.136,3.477,On,.062,-.039),M(.949,1.154,1.756,-1.171,2.468,-.438,2.096,.824,On),d(0,1.715,2.079,1.729,.078,.318,ot,.032),d(0,.733,2.428,1.902,.829,.286,On,.097),d(0,.476,2.509,1.896,.182,.183,Pt,.052),d(0,.362,2.495,1.667,.052,.169,mt),d(0,1.105,2.563,1.758,.204,.046,ot,.019),p(0,1.747,2.235,.498,.027,.041,a),m(0,.895,2.581,1.145,.265,0,0,436,103,v=>{v.transform(1,0,-.22,1,18,0),Et(v,"POLICE",214,50,399,71,"#f6fbff","#555e6b")}),m(0,.563,2.609,.867,.09,0,0,373,47,v=>Et(v,"TO PROTECT AND SERVE",186,22,355,29,"#f8f8fa"));for(let v of[-.5,-.25,.25,.5])d(v,1.82,.802,.022,.012,2.135,3160129);d(0,1.462,2.316,.974,.025,.013,ot,0,0,0,.061),d(0,.872,-2.391,1.138,.307,.128,ot,.059);for(let v=-2;v<3;v++)d(0,.882+v*.048,-2.457,1.049,.009,.016,5330531);d(0,.568,-2.417,1.465,.181,.058,ot);for(let v of[.574,.931])d(0,v,-2.561,.955,.049,.062,Pt);for(let v of Si){for(let R of[-1.47,1.555])A(v*.967,.379,R,.439,3158585);d(v*.974,.337,.054,.046,.14,2.156,3422532),d(v*.971,1.085,.294,.02,.019,2.655,mt),d(v*.735,1.804,.813,.046,.054,2.187,Pt,.02),d(v*.869,1.456,.169,.054,.649,.142,ot,.015,0,0,v*.267),d(v*.869,1.456,1.15,.054,.649,.142,ot,.015,0,0,v*.267),d(v*1.026,1.197,-.816,.229,.155,.194,On,.05),d(v*1.03,1.198,-.719,.184,.113,.033,mt);for(let R of[.032,.953])d(v*.993,1.009,R,.042,.033,.16,mt);for(let R=-2;R<=2;R++)p(v*1.001,.333,R*.373,.02,.043,.175,R%2?s:o);m(v*.981,.743,.026,2.066,.566,v*Qt,0,592,160,R=>{let H=v<0?333:268;R.save(),R.transform(1,0,-.224,1,14,0),Et(R,"MILLSTADT",H-107,32,225,26,"#d4dde6","#020815"),Et(R,"POLICE",H,98,461,84,"#eff5fa","#484f57"),R.restore(),R.translate(v<0?47:546,80),R.fillStyle="#d9dfe7",R.beginPath(),R.moveTo(-36,-25),R.lineTo(0,-46),R.lineTo(36,-25),R.quadraticCurveTo(31,32,0,49),R.quadraticCurveTo(-31,32,-36,-25),R.fill(),R.fillStyle="#586678",R.beginPath();for(let K=0;K<12;K++){let $=K%2?12:25;R.lineTo(Math.sin(K*bt/6)*$,Math.cos(K*bt/6)*$)}R.fill()}),d(v*.728,.95,-2.363,.413,.133,.124,mt,.041),p(v*.722,.967,-2.432,.321,.066,.021,c),p(v*.628,.912,-2.432,.146,.034,.021,c),d(v*.906,.939,-2.423,.042,.109,.032,ri);for(let R of[.612,1.026])_(v*.49,R,-2.603,.024,.008,mt,!1,8);d(v*.49,.756,-2.517,.069,.759,.156,ot,.031),d(v*.49,.743,-2.602,.073,.622,.006,Pt),d(v*.757,1.098,2.543,.334,.269,.085,7607328,.039);for(let R of[1.004,1.19])p(v*.737,R,2.586,.308,.043,.029,a);let P=v<0?s:o;p(v*.693,1.098,2.59,.169,.059,.019,P),p(v*.364,.88,-2.478,.142,.055,.028,P),p(v*.44,1.615,-.648,.411,.048,.079,P),p(v*.486,1.56,2.243,.409,.054,.068,P),_(v*.632,.302,2.448,.063,.154,Ne),_(v*.632,.302,2.532,.049,.014,ot)}y(-1.47,.851,.38,.235,!0),y(1.555,.852,.38,.235,!0)}let w=(v,P)=>{let R=new lt(ru(v),P);return R.castShadow=v===i,t.add(R),R};w(i,B);let k=I9(r);w(r,new ni({map:k,alphaTest:.36,emissiveMap:k,emissive:16777215,emissiveIntensity:.19}));let g=(v,P)=>w(v,new cn({color:P,toneMapped:!1})).material,D=g(s,16522517),L=g(o,2129663),I=g(a,11999013);g(c,16776166);let O=n==="fire"?[14161954,16750968,10424610]:[1136600,7260927,1654656],z;return t.userData.update=(v,P,R,H)=>{let K=Math.min(.1,Math.max(0,v-(z??v)));z=v;for(let{mesh:ee,r:U}of l)ee.rotation.x-=P*K/U;let $=v*1.65%1,ie=$%.5<.15||$%.5>.24&&$%.5<.37;D.color.setHex(H?ie&&$<.5?16747641:13961248:10163235),L.color.setHex(O[H?ie&&$>=.5?1:0:2]),I.color.setHex(R?16730422:9966369)},t.userData.update(0,0,!1,!0),t}var en=.011111111111111112,Lo=4.1,tn={ems:{label:"Medic 3935",dept:"Millstadt EMS",speed:31,accel:4.2,steer:9.4,armor:1,length:7.05,width:2.5},fire:{label:"Engine 3910",dept:"Millstadt Fire",speed:29,accel:3.6,steer:8.3,armor:.7,length:9.73,width:2.54},police:{label:"Interceptor",dept:"Millstadt PD",speed:34,accel:5.5,steer:11,armor:1.24,length:5.21,width:2}};function Kr(n){return()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296}var Io=(n,e,t)=>Math.max(e,Math.min(t,n)),ou=n=>n<685?0:n<1330?1:2,ko=["Washington Street","Route 158","Rocket Park"],L9={barrier:[3.08,.8,32,"Barricade"],drums:[2.55,.9,23,"Work zone"],tire:[1.03,1,19,"Loose tire"],truck:[2.13,4.8,41,"Traffic"],car:[1.95,4.65,36,"Traffic"],kit:[1.24,1.24,0,"Repair kit"]};function Pc(n,e,t,i={}){return{type:n,d:e,x:t*Lo,origin:t*Lo,lane:t,start:e,...i}}function k9(n){let e=Kr(n),t=s=>s[Math.floor(e()*s.length)],i=[],r=0;for(let s=0,o=97;o<1972;s++,o+=Math.round(69-ou(o)*11+e()*8)){let a=t([-1,0,1].filter(h=>h!==r&&Math.abs(h-r)<=1)),c=-(r+a),l=s%6===3,x=l?t(["car","truck"]):s%5===2?"tire":t(["barrier","drums"]);i.push(Pc(x,o,r,{dir:r===0?c:-r})),!l&&s>1&&(s%3!==1||o>1330)&&x!=="tire"&&i.push(Pc(t(["barrier","drums"]),o,c)),s%5===4&&i.push(Pc("kit",o,a)),r=a}return i}function au(n,e){return{id:n,seed:e,items:k9(e),x:0,vx:0,lane:0,speed:0,d:0,health:100,elapsed:0,score:0,combo:0,passes:0,hits:0,kits:0,cool:0,pulse:0,impact:0,level:0,done:!1,finished:!1}}function cu(n,e){n.done||(n.lane=Io(n.lane+Math.sign(e),-1,1))}function lu(n,e=()=>{}){if(n.done||n.cool>0)return;n.cool=4,n.pulse=.95;let t=!1;for(let i of n.items)(i.type==="car"||i.type==="truck")&&i.d>n.d&&i.d-n.d<100&&!i.cleared&&(i.cleared=!0,t=!0);e("siren",t?"Traffic yielding":"Air horn")}function xu(n,e,t=()=>{}){if(n.done)return;let i=tn[n.id];n.elapsed+=en;for(let a of["impact","cool","pulse"])n[a]=Math.max(0,n[a]-en);let r=(e.brake?.36:e.gas?1:.78)*i.speed;n.speed+=Io(r-n.speed,-(e.brake?10:5)*en,i.accel*en);let s=n.lane*Lo-n.x;n.vx+=Io(s*i.steer*i.steer-2*i.steer*n.vx,-75,75)*en,n.x+=n.vx*en,n.d=Math.min(2012,n.d+n.speed*en);let o=ou(n.d);o!==n.level&&(n.level=o,t("zone",ko[o]));for(let a of n.items){if(a.done||a.d-n.d>175)continue;let[c,l,x,h]=L9[a.type];a.type==="tire"&&(a.x=a.origin+a.dir*Lo*(.5+.5*Math.cos((a.start-n.d)*.082))),(a.type==="car"||a.type==="truck")&&(a.d=Math.min(a.start+12,a.d+en*4.5),a.cleared&&(a.x+=Io((a.lane||a.dir)*7.4-a.x,-6*en,6*en)));let u=a.d-n.d,f=Math.abs(a.x-n.x)-(i.width+c)*.46;if(Math.abs(u)<(i.length+l)*.43&&f<0){if(a.done=!0,a.hidden=!0,!x)n.health=Math.min(100,n.health+20),n.kits++,n.score+=175,t("kit","Repair kit  +175");else if(n.impact<.1){let d=Math.ceil(x*i.armor*(.43+.57*n.speed/i.speed));if(n.health=Math.max(0,n.health-d),n.combo=0,n.hits++,n.impact=1,n.speed*=.48,t("hit",h+"  \u2212"+d+"%"),n.health===0){n.done=!0;return}}}else if(u<-(i.length+l)*.48&&(a.done=!0,x)){n.combo++,n.passes++;let d=50+10*Math.min(10,n.combo)+(a.cleared?100:0);n.score+=d,a.cleared?t("clear","Traffic cleared  +"+d):n.combo%5===0&&t("streak",n.combo+" clean passes")}}n.d===2012&&(n.finished=n.done=!0,n.score+=1e3+Math.floor(n.health*10)+Math.max(0,Math.round((140-n.elapsed)*30)))}function uu(n,e){return Number(e.finished)-Number(n.finished)||e.d-n.d||e.score-n.score||n.elapsed-e.elapsed}function hu(n){let{id:e,x:t,d:i,speed:r,elapsed:s,score:o,finished:a,done:c,health:l}=n;return{id:e,x:t,d:i,speed:r,elapsed:s,score:o,finished:a,done:c,health:l}}function du(n){return!!n&&typeof n.id=="string"&&Object.hasOwn(tn,n.id)&&typeof n.finished=="boolean"&&typeof n.done=="boolean"&&[n.x,n.d,n.speed,n.elapsed,n.score,n.health].every(Number.isFinite)&&Math.abs(n.x)<6&&n.d>=0&&n.d<=2012&&n.speed>=0&&n.speed<=36&&n.elapsed>=0&&n.elapsed<=300&&n.score>=0&&n.score<=5e4&&n.health>=0&&n.health<=100&&n.done===(n.health===0||n.d===2012)&&n.finished===(n.d===2012&&n.health>0)}function pu(n,e=!1){let t=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),r=new Set(Object.keys(n[0].morphAttributes)),s={},o={},a=n[0].morphTargetsRelative,c=new Lt,l=0;for(let x=0;x<n.length;++x){let h=n[x],u=0;if(t!==(h.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+x+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let f in h.attributes){if(!i.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+x+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;s[f]===void 0&&(s[f]=[]),s[f].push(h.attributes[f]),u++}if(u!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+x+". Make sure all geometries have the same number of attributes."),null;if(a!==h.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+x+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let f in h.morphAttributes){if(!r.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+x+".  .morphAttributes must be consistent throughout all geometries."),null;o[f]===void 0&&(o[f]=[]),o[f].push(h.morphAttributes[f])}if(e){let f;if(t)f=h.index.count;else if(h.attributes.position!==void 0)f=h.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+x+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,f,x),l+=f}}if(t){let x=0,h=[];for(let u=0;u<n.length;++u){let f=n[u].index;for(let d=0;d<f.count;++d)h.push(f.getX(d)+x);x+=n[u].attributes.position.count}c.setIndex(h)}for(let x in s){let h=fu(s[x]);if(!h)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+x+" attribute."),null;c.setAttribute(x,h)}for(let x in o){let h=o[x][0].length;if(h===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[x]=[];for(let u=0;u<h;++u){let f=[];for(let _=0;_<o[x].length;++_)f.push(o[x][_][u]);let d=fu(f);if(!d)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+x+" morphAttribute."),null;c.morphAttributes[x].push(d)}}return c}function fu(n){let e,t,i,r=-1,s=0;for(let l=0;l<n.length;++l){let x=n[l];if(e===void 0&&(e=x.array.constructor),e!==x.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=x.itemSize),t!==x.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=x.normalized),i!==x.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(r===-1&&(r=x.gpuType),r!==x.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=x.count*t}let o=new e(s),a=new yt(o,t,i),c=0;for(let l=0;l<n.length;++l){let x=n[l];if(x.isInterleavedBufferAttribute){let h=c/t;for(let u=0,f=x.count;u<f;u++)for(let d=0;d<t;d++){let _=x.getComponent(u,d);a.setComponent(u+h,d,_)}}else o.set(x.array,c);c+=x.count*t}return r!==void 0&&(a.gpuType=r),a}var gu=new ni({vertexColors:!0,flatShading:!0}),mu=new An().toNonIndexed(),N9=new Eo(1,0),Rc=new Map;function U9(n,e,t){let i=[n,e,t].join();return Rc.has(i)||Rc.set(i,new ti(n,e,1,t).toNonIndexed()),Rc.get(i)}function No(){let n=[];function e(t,i,r,s,o,a,c,l,x=0,h=0,u=0){let f=t.clone();f.deleteAttribute("uv"),f.scale(o,a,c),x&&f.rotateX(x),h&&f.rotateY(h),u&&f.rotateZ(u),f.translate(i,r,s);let d=new Ve(l),_=new Float32Array(f.attributes.position.count*3);for(let m=0;m<_.length;m+=3)d.toArray(_,m);f.setAttribute("color",new yt(_,3)),n.push(f)}return{box:(...t)=>e(mu,...t),bush:(...t)=>e(N9,...t),cyl:(t,i,r,s,o,a,c,l=10,x=0,h=0)=>e(U9(a/s,1,l),t,i,r,s,o,s,c,x,0,h),rod(t,i,r,s,o,a,c,l){let x=new N(s-t,o-i,a-r);e(mu,0,0,0,c,x.length(),c,l),n.at(-1).applyQuaternion(new an().setFromUnitVectors(new N(0,1,0),x.normalize())).translate((t+s)/2,(i+o)/2,(r+a)/2)},mesh(){let t=pu(n);for(let i of n)i.dispose();return new lt(t,gu)}}}function Ti(n,e,t){let i=document.createElement("canvas");i.width=n,i.height=e,t(i.getContext("2d"),n,e);let r=new fr(i);return r.colorSpace=Gt,r.anisotropy=4,r}function Ic(n){return Ti(1536,768,(e,t,i)=>{let r=Kr(173),s=e.createLinearGradient(0,0,0,i*.58);(n?["#7c5873","#dc7d6c","#ffc571","#ffe6a2"]:["#4287ae","#80bcd6","#ffe0ba","#fff0cc"]).forEach((l,x)=>s.addColorStop([0,.42,.78,1][x],l)),e.fillStyle=s,e.fillRect(0,0,t,i);let a=t*(n?.535:.25),c=i*(n?.19:.16);e.fillStyle="#ffefd1",e.beginPath(),e.arc(a,c,n?53:38,0,7),e.fill();for(let l=0;l<32;l++){let x=t*r(),h=i*(.04+.38*r());e.fillStyle=n?"rgba(255,213,169,.27)":"rgba(255,255,247,.43)",e.beginPath();let u=40+r()*150;e.moveTo(x-u,h);for(let f=-5;f<=5;f++)e.lineTo(x+u*f/6,h-r()*u*.1);e.lineTo(x+u,h),e.closePath(),e.fill()}for(let l=0;l<2;l++){e.fillStyle=n?["#c78d79","#a77769"][l]:["#adbdad","#9eaf99"][l],e.beginPath(),e.moveTo(0,i);for(let x=0;x<=t;x+=8)e.lineTo(x,i*(.478+.033*l)+13*Math.sin(x*.007+l*2)+r()*6);e.lineTo(t,i),e.fill()}})}function Au(){let n=new $t,e=Ti(1024,2048,(r,s,o)=>{let a=Kr(31);r.fillStyle="#50515b",r.fillRect(0,0,s,o);for(let c=0;c<13e4;c++)r.fillStyle=a()<.5?"#141f3122":"#dbbf9a22",r.fillRect(a()*s,a()*o,a()*4,a()*6);for(let c=0;c<3;c++){let l=s/2+(c-1)*s*4.1/14;for(let x of[-1,1])for(let h=0;h<34;h++)r.fillStyle="#10182305",r.fillRect(l+(66+a()*41)*x,0,22,o)}for(let c=0;c<9;c++){r.strokeStyle="#2627346b",r.lineWidth=2,r.beginPath();let l=a()*s,x=a()*o;r.moveTo(l,x);for(let h=0;h<11;h++)r.lineTo(l+=a()*29-9,x+=a()*18);r.stroke()}for(let c of[-1,1]){r.fillStyle="#fcbd3c",r.fillRect(s/2+c*460-6,0,12,o),r.fillStyle="#ffefd1",r.fillRect(s/2+c*483-3,0,6,o);for(let l=0;l<o;l+=o/3)r.fillStyle="#fff5da",r.fillRect(s/2+c*150-6,l+50,12,225),r.fillStyle="#ffcc55",r.fillRect(s/2+c*150-5,l+365,10,9)}});e.wrapT=Ur,e.repeat.y=12;let t=new lt(new Xt(14,336,1,112),new cn({map:e}));t.rotation.x=-Math.PI/2,t.position.z=-28,n.add(t);let i=new lt(new Xt(600,440),new ni({color:10330450}));return i.rotation.x=-Math.PI/2,i.position.y=-.08,n.add(i),n.userData.advance=r=>{e.offset.y=r%28/28},n}var Eu=[6980668,10200384,3235904,5862970,13464617,11815201,14325803];function O9(n,e,t,i,r){let s=Eu[Math.floor(e()*Eu.length)],o=r/8;n.cyl(t,2*o,i,.32*o,4*o,.2*o,6898992,6);for(let a=0;a<3;a++){let c=a*2.1;n.bush(t+Math.cos(c)*1.26*o,(4.6+a*.82)*o,i+Math.sin(c)*1.5*o,2.28*o,2.76*o,2.35*o,s,0,c,.23)}n.cyl(t,-.045,i,2.95*o,.024,3*o,7632697,9)}function z9(n,e,t,i,r){let s=17*t,o=r?5.8:e()>.5?3.6:5.5,a=16178866,c=r?12075814:[13670768,9282461,11622201,16771017,12304824][Math.floor(e()*5)];n.box(s,o/2,i,9,o,11,c),n.box(s,-.04,i,10.9,.028,12.6,7567425);let l=r?6375493:4539210;for(let x of[-1,1]){n.box(s+x*2.45,o+1.05,i,5.63,.28,11.9,l,0,0,-.46*x);for(let h of[-3.5,3.5])n.box(s-4.53*t,1.9,i+h,.11,1.9,1.8,a),n.box(s-4.61*t,1.9,i+h,.08,1.62,1.51,3492186),n.box(s-4.66*t,1.9,i+h,.07,.12,1.55,a),n.box(s+h*.65,1.9,i+x*5.55,1.95,1.85,.12,a),n.box(s+h*.65,1.9,i+x*5.63,1.68,1.57,.1,4081746);for(let h=0;h<6;h++)n.box(s,o+.17+h*.35,i+x*5.39,9-h*1.49,.36,.25,c)}n.box(s-4.57*t,1.36,i,.2,2.72,r?4:1.55,5451300),n.box(s-5.3*t,2.9,i,2,.18,3.4,l,0,0,.08*t);for(let x of[-1.4,1.4])n.box(s-6*t,1.4,i+x,.14,2.8,.14,a);n.box(s-7*t,.014,i,6,.05,2.65,12563619),r||n.box(s+2.55,o+1,i-3.77,.9,3.3,1,9261888)}function V9(n,e,t){let i=9.25*e;n.cyl(i,4.5,t,.155,9,.105,6439473,7),n.box(i,8.26,t,2.92,.17,.18,5322283);for(let r of[-1.2,1.2]){n.cyl(i+r,8.46,t,.09,.24,.09,2434609,6);for(let s=0;s<5;s++){let o=a=>8.6-3.5*a*(1-a);n.rod(i+r,o(s/5),t+s*6.4,i+r,o((s+1)/5),t+(s+1)*6.4,.038,3156021)}}}function H9(n,e){let t=No(),i=Kr(1477+e*51+n),r=n===1;for(let s of[-1,1]){if(r){for(let o=-14;o<16;o+=4)t.box(9*s,.66,o,.15,1.38,.15,10184771);for(let o of[.5,1.08])t.box(9*s,o,0,.11,.17,32,14731656);for(let o=0;o<6;o++)t.box((13+o*1.6)*s,.44,0,1,1+i()*.42,32,o%2?12561222:13407020)}else{t.box(7.28*s,.048,0,.56,.17,32,11774625),t.box(8.2*s,.077,0,1.3,.1,32,14338483);for(let o=-16;o<16;o+=2)t.box(8.2*s,.13,o,1.3,.011,.029,7958633)}if(s===1&&V9(t,s,-16),(n===0||r&&e%3===0)&&(z9(t,i,s,r?-7:i()*10-4,r),r||(t.box(10*s,.9,9,.12,1.8,.12,5585967),t.box(10*s,1.77,9,.59,.32,.34,3559521))),r&&s<0&&e%3===0&&(t.cyl(-25,5,5,3.4,10,3.4,12501950,14),t.cyl(-25,11,5,3.6,2,.52,6640723,14)),n===2){for(let o=-16;o<16;o+=4)t.box(14*s,1,o,.12,2,.12,3950661);for(let o of[.3,1.72])t.box(14*s,o,0,.09,.12,32,4739918);if(e%2===1){t.box(11*s,.65,0,1,.16,3,11951138);for(let o=0;o<2;o++)t.box(11.45*s,.86+o*.3,0,.14,.26,3,12674605);for(let o of[-1,1])t.box(11*s,.33,o,.72,.65,.16,3557450)}}for(let o=0;o<(r?2:4);o++)O9(t,i,s*(o===0&&!r?11.7:23+i()*23),o===0?12:32*i()-16,5+i()*8);for(let o=0;o<9;o++)t.bush(s*(40+i()*19),1,o*4-16,5,5+i()*7,6,4414529);for(let o=0;o<11;o++)t.bush(s*(7.9+i()*5),.23,32*i()-16,.15+i()*.41,i()*.64,.32,8095538)}return t.mesh()}function Cu(){let n=new $t,e=[0,1,2].map(i=>Array.from({length:4},(r,s)=>H9(i,s))),t=Array.from({length:10},()=>{let i=new lt(e[0][0].geometry,gu);return n.add(i),i});return n.userData.advance=(i,r)=>{let s=Math.floor(i/32);t.forEach((o,a)=>{let c=s+a-(r?5:1);o.position.z=i-c*32;let l=r?2:c<21?0:c<41?1:2;o.geometry=e[l][(c+40)%4].geometry})},n}function vu(){let n=new $t,e=No(),t=16051936,i=5395815;for(let o of[-1,1])for(let a of[-1,1]){e.rod(3*o,0,3*a,2*o,21,2*a,.38,t);for(let c=0;c<4;c++){let l=3-.25*c;e.rod(l*o,c*5,l*a,-(l-.25)*o,c*5+5,(l-.25)*a,.095,i),e.rod(l*o,c*5,l*a,(l-.25)*o,c*5+5,-(l-.25)*a,.095,i)}}e.cyl(0,19,0,1.2,2.5,3.7,t,24),e.cyl(0,25.6,0,4.09,2,.12,7432553,24),e.cyl(0,20.13,0,4.05,.21,4.05,i,24),e.rod(0,25,0,0,27.6,0,.16,i),n.add(e.mesh());let r=Ti(1536,320,(o,a,c)=>{o.fillStyle="#fff8ea",o.fillRect(0,0,a,c),o.fillStyle="#21273b",o.textAlign="center";for(let l=0;l<2;l++)o.font="bold 43px sans-serif",o.fillText("VILLAGE OF",384+l*768,126),o.font="900 82px sans-serif",o.fillText("Millstadt",384+l*768,201,482);o.fillRect(0,16,a,4),o.fillRect(0,c-16,a,4)}),s=new lt(new ti(3.7,3.7,4.6,40),new ni({map:r}));return s.position.y=22.43,s.rotation.y=Math.PI*.5,n.add(s),n}function _u(n,e){let t=new $t,i=No();i.box(0,1.85,0,.14,3.7,.14,6842725),t.add(i.mesh());let r=Ti(768,320,(o,a,c)=>{o.fillStyle="#fdf4dc",o.fillRect(0,0,a,c),o.fillStyle="#12624d",o.fillRect(9,9,a-18,c-18),o.fillStyle="white",o.textAlign="center",o.font="bold 64px sans-serif",o.fillText(e,384,108,690),o.font="bold 114px sans-serif",o.fillText(n,384,240,690)}),s=new lt(new Xt(6,2.5),new cn({map:r}));return s.position.y=3.77,t.add(s),t}function yu(n){let e=No(),t=2302769,i=16774884,r=16734990;if(n==="barrier"){for(let s of[-1,1])e.box(1.19*s,.81,0,.19,1.62,.14,t),e.box(1.19*s,.105,0,.45,.21,1,t),e.cyl(1.19*s,1.66,0,.145,.25,.145,16757760);for(let s of[.58,1.24]){e.box(0,s,0,3.12,.48,.19,i);for(let o=-3;o<4;o++)e.box(.43*o,s,.101,.21,.54,.022,r,0,0,-.44)}}else if(n==="drums")for(let s of[-.88,0,.88]){e.cyl(s,.625,0,.38,1.25,.315,r);for(let o of[.35,.87])e.cyl(s,o,0,.4-o*.05,.19,.395-o*.05,i);e.cyl(s,.06,0,.453,.115,.446,t)}else if(n==="tire"){e.cyl(0,.59,0,.63,.59,.63,t,16,0,Math.PI/2),e.cyl(0,.59,0,.32,.6,.32,8488327,16,0,Math.PI/2);for(let s=0;s<16;s++)e.box(0,.59+.625*Math.cos(s*.393),.625*Math.sin(s*.393),.51,.032,.098,4342346,s*.393)}else if(n==="kit"){e.box(0,1.11,0,1.55,1.22,.69,40072),e.box(0,1.11,.36,.88,.25,.07,i),e.box(0,1.11,.36,.25,.88,.075,i);for(let s of[-1,1])e.box(.27*s,1.81,0,.1,.3,.13,i);e.box(0,1.97,0,.65,.1,.13,i)}else{let s=n==="truck",o=s?14181412:3312566;e.box(0,.81,0,2,.84,4.67,o),e.box(0,1.49,s?-.55:0,1.84,.72,s?2.14:2.92,2110531),e.box(0,1.87,s?-.55:0,1.91,.12,s?2.25:3,o),s&&e.box(0,1.24,1.41,1.75,.08,1.72,t);for(let a of[-1,1]){for(let c of[-1.52,1.52])e.cyl(.96*a,.42,c,.415,.26,.415,t,12,0,Math.PI/2),e.cyl(.96*a,.42,c,.25,.28,.25,11844545,12,0,Math.PI/2);e.box(.75*a,1,2.35,.44,.22,.07,16722217),e.box(.53*a,1,2.35,.12,.22,.09,r),e.box(.88*a,1.5,s?.48:1.41,.1,.76,.11,o)}e.box(0,.51,2.37,2.04,.17,.16,10987431),e.box(0,.83,2.346,.43,.22,.05,i)}return e.mesh()}function Bu(n,e){let t=new ao({canvas:n,antialias:!0,powerPreference:"high-performance",alpha:!1}),i=new Ut(51,1,.15,350),r=new lo,s={value:0};function o(ee){ee.onBeforeCompile=U=>{U.uniforms.roadCurve=s,U.vertexShader=`uniform float roadCurve;
`+U.vertexShader.replace("#include <project_vertex>",`
        vec4 roadPos=modelMatrix * vec4(transformed,1.);
        float forwardZ=max(0.,-roadPos.z-7.);
        roadPos.x+=roadCurve*forwardZ*forwardZ;
        vec4 mvPosition=viewMatrix*roadPos;
        gl_Position=projectionMatrix*mvPosition;
      `)},ee.customProgramCacheKey=()=>"code3Bend"}let a=new Bo(16772307,2.03);a.position.set(-53,76,-42);let c=new yo(16775408,13808289,1.88),l=Cu(),x=Au(),h=vu(),u=Ic(!0),f=Ic(!1);r.fog=new co(15717290,48,195),r.add(c,a,x,l,h);let d=[[124,"Millstadt","WELCOME TO"],[685,"IL 158","EAST"],[1330,"Rocket Park","NEXT EXIT"],[2012,"ON SCENE","DISTRICT 39"]].map(([ee,U,X])=>{let Q=_u(U,X);return Q.position.x=10.2,r.add(Q),[ee,Q]}),_=new lt(new Xt(14,2.2),new cn({map:Ti(512,96,(ee,U,X)=>{ee.fillStyle="white",ee.fillRect(0,0,U,X),ee.fillStyle="#1c1f2b";for(let Q=0;Q<3;Q++)for(let re=Q%2;re<16;re+=2)ee.fillRect(re*32,Q*32,32,32)})}));_.rotation.x=-Math.PI/2,r.add(_);for(let ee of[l,x.children[0],h,_,...d.map(U=>U[1])])ee.traverse(U=>{U.isMesh&&o(U.material)});let m=Ti(128,128,(ee,U,X)=>{let Q=ee.createRadialGradient(U/2,X/2,4,U/2,X/2,U/2);Q.addColorStop(0,"#090814ec"),Q.addColorStop(.63,"#0a0b16b4"),Q.addColorStop(1,"#13162300"),ee.fillStyle=Q,ee.fillRect(0,0,U,X)}),p=new cn({map:m,transparent:!0,depthWrite:!1});o(p);function C(ee,U,X){let Q=new lt(new Xt(U,X),p);Q.rotation.x=-Math.PI/2,Q.position.y=.026,ee.add(Q)}let E={},A={},y={},B,M,w,k=0,g=0,D=0,L=1;function I(ee){if(!E[ee]){let U=su(ee,e);C(U,tn[ee].width*1.87,tn[ee].length*1.45),E[ee]=U,r.add(U)}return E[ee]}function O(ee){if(w===ee)return;M&&(r.remove(M),M.traverse(X=>{X.isMesh&&X.material.dispose()}));let U=I(ee);U!==B&&(U.visible=!1),M=U.clone(),M.traverse(X=>{X.isMesh&&(X.material=X.material.clone(),o(X.material),X.material.transparent=!0,X.material.opacity=.49,X.material.depthWrite=!1)}),r.add(M),w=ee}function z(ee,U){let X={};for(let Q of ee?.items||[]){let re=ee.d-Q.d;if(Q.hidden||re>13||re<-164)continue;let pe=Q.type;A[pe]||(A[pe]=yu(pe),C(A[pe],pe==="tire"?1.7:4,pe==="car"||pe==="truck"?6.4:2.35),y[pe]=[]);let se=X[pe]||0;if(X[pe]=se+1,!y[pe][se]){let Ie=A[pe].clone();y[pe].push(Ie),r.add(Ie)}let me=y[pe][se];me.visible=!0,me.position.set(Q.x,0,re),pe==="kit"&&(me.position.y=.13+.12*Math.sin(U*5),me.rotation.y=.34*Math.sin(U*3)),pe==="tire"&&(me.rotation.y=Math.atan2(Q.dir*3,7)),Q.cleared?me.rotation.y=-Math.sign(Q.x)*Math.min(.33,Math.abs(7.4-Math.abs(Q.x))*.14):(pe==="truck"||pe==="car")&&(me.rotation.y=0)}for(let Q of Object.keys(y))for(let re=X[Q]||0;re<y[Q].length;re++)y[Q][re].visible=!1}let v,P,R=0,H=0,K=0;function $(ee,U,X,Q,re,pe){let se=!U,me=U?.d||0;if(v=n.clientWidth,P=n.clientHeight,!v||!P)return;let Ie=v/P,j=Ie<.92;if(v!==k||P!==g||L!==D){let le=Math.min(devicePixelRatio||1,Math.sqrt(185e4/(v*P)),1.85)*L;t.setPixelRatio(le),t.setSize(v,P,!1),k=v,g=P,D=L}!se&&!pe&&(H++,Q-K>2&&(H<72&&++R>1&&L>.68&&(L*=.85,R=0),H=0,K=Q));let S=U?.x||0;B&&(B.visible=!1),B=I(ee),B.visible=!0;let ue=tn[ee].length,xe=(U?.vx||0)*-.017;B.position.set(S,0,0),B.rotation.set(re?-.014:0,xe,xe*.21),B.userData.update(pe?0:Q,U?.speed||0,re,!0),X&&U&&Math.abs(X.d-U.d)<138&&!X.done&&(Math.abs(X.d-me)>4||Math.abs(S-X.x)>1.6)?(O(X.id),M.visible=!0,M.position.set(X.x,0,me-X.d)):M&&(M.visible=!1),z(U,Q),l.userData.advance(me,se),x.userData.advance(me);for(let[le,De]of d)De.visible=!se&&Math.abs(me-le)<165,De.position.z=me-le;_.position.set(0,.02,me-2012),_.visible=!se&&2012-me<140;let ce=se||me>1330;if(r.background=ce?u:f,r.fog.color.setHex(ce?15974290:16179145),h.position.set(se?43:-17,0,se?49:me-(me<520?416:1840)),h.scale.setScalar(se?.59:1),h.rotation.y=se?.51:.34,s.value=se?0:Math.sin(me*.011)*.00132+Math.sin(me*.023)*58e-5,i.aspect=Ie,i.clearViewOffset(),se){let le=.88+(pe?0:.065*Math.sin(Q*.42)),De=j?.93:Math.min(.55,(P<=610?.9:1.02)/Ie),de=(ue*.85+2.1)/De/(2*Ie*Math.tan(.31));i.fov=35,i.position.set(-Math.sin(le)*de,1.85+de*.072,-Math.cos(le)*de),i.lookAt(0,ee==="police"?1.05:1.45,0),i.setViewOffset(v,P,(j?0:-.177)*v,(j?P<700?.105:.055:P<520?.079:.028)*P,v,P)}else{let le=pe?0:Math.max(0,U.impact-.55),De=U.speed/34;i.fov=j?62:52+4*De;let de=j?9.2:7.6,T=(j?14:11)+ue*.43;i.position.set(S*.54+le*Math.sin(Q*85)*.48,de+le*Math.cos(Q*58),T),i.lookAt(S*.34,.3,-(j?15:10.5)),i.rotateZ(-xe*.15),j&&i.setViewOffset(v,P,0,.056*P,v,P)}i.updateProjectionMatrix(),t.render(r,i)}function ie(){r.traverse(ee=>{ee.isMesh&&(ee.geometry.dispose(),ee.material.map?.dispose(),ee.material.dispose())}),u.dispose(),f.dispose(),t.dispose()}return{render:$,dispose:ie}}var Ph=Sl(Bh(),1),Rh=Sl(Mh(),1);var bh="That code looks incomplete. Copy the whole code and try again.",al="No local connection found. Join the same Wi-Fi, allow local network access and try again.",ss="Lost the other driver. Check Wi-Fi and create a new race.",Fh="This browser can't start a local race. Try the game in Safari or Chrome.";function nn(n,e=bh){if(!n)throw new Error(e)}function wh(n){let e=2166136261;for(let t=0;t<n.length;t++)e=Math.imul(e^n.charCodeAt(t),16777619);return(e>>>0).toString(36)}function sl(n){return n.replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"")}function ol(n){return n.replaceAll("-","+").replaceAll("_","/")}function Sh(n){if(/^[a-z0-9][a-z0-9-]{0,62}\.local$/i.test(n))return!0;if(/^(?:f[cd][a-f0-9]{2}|fe[89ab][0-9a-f]):[a-f0-9:]{2,34}$/i.test(n))try{return!!new URL("http://["+n+"]/").hostname}catch{return!1}if(!/^\d{1,3}(?:\.\d{1,3}){3}$/.test(n))return!1;let e=n.split(".");if(e.some(r=>String(Number(r))!==r||Number(r)>255))return!1;let[t,i]=e.map(Number);return t===10||t===172&&i>=16&&i<=31||t===192&&i===168||t===169&&i===254}function kg(n,e){let t=u=>n.split(/\r?\n/).find(f=>f.startsWith(u))?.slice(u.length),i=t("a=fingerprint:sha-256 "),r=t("a=ice-pwd:"),s=t("a=ice-ufrag:"),o=t("a=mid:"),a=t("a=setup:");nn(i&&r&&s&&o&&t("a=sctp-port:")==="5000",Fh);let c=sl(btoa(String.fromCharCode(...i.split(":").map(u=>parseInt(u,16))))),l=new Set;for(let[,u,f]of n.matchAll(/^a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host\b/gim))if(!(!Sh(u)||+f<1024||+f>65535)&&(l.add(u.replaceAll(".","_").replaceAll(":","-")+"_"+f),l.size===8))break;nn(l.size,al);let x=e?(a==="passive"?"p":"a")+e:"h",h=[e?"C3J":"C3H",sl(s),sl(r),c,o,x,...l].join(".");return h+"."+wh(h)}function Dh(n,e){nn(typeof n=="string"&&n.length<=2048);let t=n.replace(/\s/g,""),i=t.slice(0,t.lastIndexOf(".")),r=wh(i);nn(t===i+"."+r&&/^[\w.-]+$/.test(t));let[s,o,a,c,l,x,...h]=i.split(".");nn(s===(e?"C3J":"C3H"),e?"Paste the other driver's reply, beginning with C3J.":"Paste the host's invite, beginning with C3H."),nn(o?.length>=4&&o.length<=256&&a?.length>=22&&a.length<=256),nn(c?.length===43&&l?.length>=1&&l.length<=16),nn(h.length&&h.length<=8),nn(e?/^[ap]/.test(x)&&x.slice(1)===e:x==="h","This reply belongs to another race. Send the current invite and try again.");let u=Array.from(atob(ol(c)),m=>m.charCodeAt(0).toString(16).padStart(2,"0")).join(":").toUpperCase(),f=e?x[0]==="p"?"passive":"active":"actpass",d=h.map((m,p)=>{let C=m.lastIndexOf("_"),E=m.slice(C+1),A=m.slice(0,C).replaceAll("_",".");return A.endsWith(".local")||(A=A.replaceAll("-",":")),nn(C>0&&/^\d{4,5}$/.test(E)&&+E>=1024&&+E<=65535&&Sh(A)),"a=candidate:"+(p+1)+" 1 udp "+(2122260223-p*256)+" "+A+" "+E+" typ host"}),_=["v=0","o=- 1 2 IN IP4 127.0.0.1","s=-","t=0 0","a=group:BUNDLE "+l,"m=application 9 UDP/DTLS/SCTP webrtc-datachannel","c=IN IP4 0.0.0.0","a=ice-ufrag:"+ol(o),"a=ice-pwd:"+ol(a),"a=fingerprint:sha-256 "+u,"a=setup:"+f,"a=mid:"+l,"a=sctp-port:5000","a=max-message-size:65536",...d,"a=end-of-candidates",""].join(`\r
`);return{stamp:r,description:{type:e?"answer":"offer",sdp:_}}}function Th({onOpen:n,onMessage:e,onClose:t}){let i,r,s,o,a,c,l=!1,x=!1,h=new Promise(E=>{c=E});function u(E){return Promise.race([E,h.then(()=>{throw new Error("Race closed.")})])}function f(E){l||(l=!0,c(),clearTimeout(o),a?.(),r?.close(),i?.close(),typeof E=="string"&&t?.(E))}function d(E){clearTimeout(o),o=setTimeout(()=>f(x?ss:al),E)}function _(E){if(l||r||E.label!=="code3")return E.close();r=E,E.onopen=()=>{x||l||(x=!0,clearTimeout(o),n?.())},E.onmessage=({data:A})=>{if(l||typeof A!="string"||A.length>8192)return;let y;try{y=JSON.parse(A)}catch{return}y&&typeof y=="object"&&!Array.isArray(y)&&e?.(y)},E.onclose=E.onerror=()=>f(ss),E.readyState==="open"&&E.onopen()}function m(){nn(!i&&!l,"Create a new race to try again.");try{i=new RTCPeerConnection({iceServers:[]})}catch{throw new Error(Fh)}i.onconnectionstatechange=i.oniceconnectionstatechange=()=>{if(l)return;let E=[i.connectionState,i.iceConnectionState];E.includes("failed")||E.includes("closed")?f(x?ss:al):x&&E.includes("disconnected")?d(7e3):x&&clearTimeout(o)}}async function p(E){return await u(i.setLocalDescription(E)),!l&&i.iceGatheringState!=="complete"&&await new Promise(A=>{let y=setTimeout(()=>a(),4e3);a=()=>{clearTimeout(y),i.onicegatheringstatechange=null,a=null,A()},i.onicegatheringstatechange=()=>{i.iceGatheringState==="complete"&&a?.()}}),nn(!l,"Race closed."),kg(i.localDescription.sdp,s)}async function C(E){try{await u(i.setRemoteDescription(E))}catch{throw new Error(l?"Race closed.":bh)}}return{async offer(){m();try{_(i.createDataChannel("code3"));let E=await p(await u(i.createOffer()));return s=E.split(".").at(-1),E}catch(E){throw f(),E}},async answer(E){let{description:A,stamp:y}=Dh(E);m();try{s=y,i.ondatachannel=M=>_(M.channel),await C(A);let B=await p(await u(i.createAnswer()));return d(9e4),B}catch(B){throw f(),B}},async accept(E){nn(!l&&i?.signalingState==="have-local-offer"&&s,"Create an invite first."),await C(Dh(E,s).description),!x&&!l&&d(2e4)},send(E){if(l||r?.readyState!=="open")return;if(r.bufferedAmount>65536)return f(ss);if(r.bufferedAmount>8192&&E?.type==="state"&&E.state?.done===!1)return;let A=JSON.stringify(E);if(A&&A.length<=8192)try{r.send(A)}catch{f(ss)}},close:()=>f()}}var gt=n=>document.getElementById(n);function Ih(n,e,t,i,r){let s,o,a,c,l=0;function x(){l++,clearTimeout(a),o?.getTracks().forEach(y=>y.stop()),o=null,gt("camera")&&(gt("camera").srcObject=null,gt("camera").hidden=!0)}function h(){x(),s?.close(),s=null}function u(y){h(),c=y;let B=s=Th({onOpen(){s===B&&(x(),t(B,c))},onMessage(M){s===B&&i(M)},onClose(M){s===B&&(h(),r(M))}});return B}function f(y){gt("error")&&(gt("error").textContent=y.message||"Unable to connect. Make a new invite and try again.")}async function d(y){x();let B=l,M=gt("camera");try{let L=function(){if(B===l){if(M.readyState>=2){let I=g.width=Math.min(680,M.videoWidth),O=g.height=Math.round(I*M.videoHeight/M.videoWidth);D.drawImage(M,0,0,I,O);let z=(0,Rh.default)(D.getImageData(0,0,I,O).data,I,O,{inversionAttempts:"dontInvert"});if(z){x(),y(z.data);return}}a=setTimeout(L,150)}};var w=L;let k=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment",width:{ideal:720}},audio:!1});if(B!==l){k.getTracks().forEach(I=>I.stop());return}o=k,M.hidden=!1,M.srcObject=o,await M.play(),M.scrollIntoView({block:"center"});let g=document.createElement("canvas"),D=g.getContext("2d",{willReadFrequently:!0});L()}catch{if(B!==l)return;x(),f(new Error("Camera unavailable. Copy and paste the code instead."))}}function _(y){let B=gt("qr");Ph.default.toCanvas(B,y,{margin:3,errorCorrectionLevel:"M",scale:6},M=>{M&&(B.hidden=!0)}),gt("copy").onclick=async()=>{try{await navigator.clipboard.writeText(y),gt("copy")&&(gt("copy").textContent="Copied")}catch{let M=gt("raw");if(!M)return;M.hidden=!1,M.value=y,M.focus(),M.select(),gt("copy").textContent="Select and copy this code"}}}let m='<canvas id="qr" aria-label="Pairing QR code"></canvas><button class="plain" id="copy">Copy code</button><textarea id="raw" readonly hidden aria-label="Code to copy"></textarea>';function p(y){return'<video autoplay muted playsinline hidden id="camera"></video><textarea id="code" rows="2" spellcheck="false" maxlength="2048" autocapitalize="off" placeholder="Paste '+y+' code" aria-label="'+y+' code"></textarea><div class="duo"><button id="scan">Scan '+y+'</button><button class="primary" id="connect">Connect</button></div><div id="error" role="alert"></div>'}function C(y){let B=async M=>{x();let w=gt("connect");w.disabled=!0,gt("scan").disabled=!0,w.textContent="Pairing\u2026",gt("error").textContent="";let k=y?s:u(!1);try{if(y){await k.accept(M.trim());return}let g=await k.answer(M.trim());if(s!==k||!w.isConnected)return;n("Show your reply","<p>Have the host scan this code or paste your reply within 90 seconds.</p>"+m+"<p>Waiting for the host\u2026</p>"),_(g)}catch(g){if(s!==k||!w.isConnected)return;f(g),w.disabled=!1,gt("scan").disabled=!1,w.textContent="Connect"}};gt("connect").onclick=()=>B(gt("code").value),gt("scan").onclick=()=>d(B),navigator.mediaDevices?.getUserMedia||(gt("scan").hidden=!0)}async function E(){let y=u(!0);n("Invite a driver",'<p>Making your invite\u2026</p><div id="error" role="alert"></div>');try{let B=await y.offer();if(s!==y)return;n("Invite a driver","<p>On the second device choose <b>Join race</b> and scan or paste this invite. Then scan or paste their reply below.</p>"+m+p("reply")),_(B),C(!0)}catch(B){s===y&&f(B)}}function A(){h(),n("Wi-Fi race",'<p>Choose a rig on each device and join the same Wi-Fi. One player hosts. Scan each other\u2019s codes or copy and paste them privately.</p><p>Same hazards. Highest score at the finish wins. A finisher always beats a disabled rig.</p><div class="row">Your rig <b>'+e()+'</b></div><div class="stack"><button class="primary" id="host">Host race</button><button id="join">Join race</button></div>'),gt("host").onclick=E,gt("join").onclick=()=>{n("Join race","<p>Scan the host\u2019s invite or paste the code below. You\u2019ll get a reply code to show them.</p>"+p("invite")),C(!1)}}return{open:A,close:h,stop:x}}var Lh={ems:{idle:690,max:3250,cylinders:8,shifts:[7,14,21,29,37],horn:[305,385],exhaust:[0,.83,.78,.44,.15,.26,.16,.07,.14,.045,.08]},fire:{idle:610,max:2390,cylinders:6,shifts:[5,10,17,24,33],horn:[222,279],exhaust:[0,.94,.76,.87,.29,.39,.21,.13,.17,.11,.09,.07,.07]},police:{idle:760,max:5880,cylinders:6,shifts:[9,17,26,34,42],horn:[405,490],exhaust:[0,.78,.63,.27,.21,.07,.11,.04,.04]}},cl=n=>Math.min(1,Math.max(0,n));function kh(){let n,e,t,i,r,s=!1,o=!1,a=new Set,c=A=>n.createPeriodicWave(new Float32Array(A.length),Float32Array.from(A));function l(A,y){let B=n.createGain();return B.gain.value=y,B.connect(A),B}function x(){if(!(o||s))try{if(!n){let A=window.AudioContext||window.webkitAudioContext;if(!A)return;n=new A,e=l(n.destination,.55),t=n.createBuffer(1,Math.floor(n.sampleRate*1.3),n.sampleRate);let y=t.getChannelData(0);for(let B=0;B<y.length;++B)y[B]=Math.random()*2-1;i=c([0,.66,.96,.52,.37,.25,.16,.15,.08,.08])}n.state!=="running"&&n.resume().catch(()=>{})}catch{E()}}function h(A){s=!!A,s&&C(),e&&e.gain.setTargetAtTime(s?0:.55,n.currentTime,.01)}function u(A,y,B){let M=n.createOscillator();return typeof y=="string"?M.type=y:M.setPeriodicWave(y),M.frequency.value=B,M.connect(A),M}function f(A,y,B){let M=n.createBufferSource(),w=n.createBiquadFilter();return M.buffer=t,M.loop=!0,w.type="bandpass",w.frequency.value=y,w.Q.value=B,M.connect(w),w.connect(A),M}function d(A,y,B,M,w,k=0,g=.006){let D=n.currentTime+k,L=l(e,0),I=A==="air"?f(L,y,B):u(L,A,y);I.frequency&&(I.frequency.setValueAtTime(y,D),I.frequency.exponentialRampToValueAtTime(B,D+M)),L.gain.setValueAtTime(0,D),L.gain.linearRampToValueAtTime(w,D+.005),L.gain.setValueAtTime(w*.88,D+g),L.gain.exponentialRampToValueAtTime(1e-4,D+M),a.add(I),I.onended=()=>{a.delete(I),L.disconnect()},I.start(D,A==="air"?Math.random():0),I.stop(D+M+.01)}function _(A){if(!(!n||s||o||a.size>16))switch(A){case"hit":d("air",930,.55,.32,.32),d("triangle",163,42,.36,.31),d("air",3210,2,.17,.12,.052),d("sine",410,76,.16,.13,.079);break;case"siren":for(let y of(r?.rig||Lh.ems).horn)d(i,y*1.018,y*.976,.52,.126,0,.34);d("air",1800,.84,.15,.075,.32);break;case"select":d("triangle",650,338,.065,.125);break;case"count":d("sine",740,738,.144,.16,0,.068);break;case"go":d("triangle",1230,1230,.32,.165,0,.18);break;case"clear":d("sine",560,1060,.16,.105);break;case"kit":d("triangle",375,1650,.27,.14,0,.13),d("air",3750,1.9,.21,.094);break;case"streak":d("sine",970,1750,.24,.114,0,.086);break;case"finish":d("air",1240,.85,.58,.12,0,.1),d("triangle",440,1520,.49,.12,0,.23),d("sine",1330,1270,.39,.095,.19);break}}function m(A){let y=l(e,0),B=[];function M(z){let v=l(y,0),P=z(v);return B.push(P),P.start(),{level:v.gain,pitch:P.frequency}}let w=c(A.exhaust),k=M(z=>u(z,w,60)),g=M(z=>u(z,w,30)),D=M(z=>f(z,710,.67)),L=M(z=>f(z,250,.51)),I=M(z=>f(z,2140,1.36)),O=M(z=>u(z,c([0,1,.21,.105,.039]),620));return y.gain.setTargetAtTime(1,n.currentTime,.05),{rig:A,output:y,nodes:B,engine:k,low:g,hiss:D,wind:L,tires:I,siren:O,gear:0,speed:0,load:0,last:-1,began:n.currentTime}}function p(A,y,B,M){if(!n||s||o||!Number.isFinite(y))return;let w=Lh[A];if(!w)return;let k=n.currentTime;r?.rig!==w&&(C(),r=m(w));let g=r,D=k-g.last;if(D<.022)return;let L=Math.max(0,y),I=cl(L/34),O=B?0:cl((L-g.speed)/(D*4.3));g.load+=(O-g.load)*(1-Math.exp(-D*7)),g.speed=L,g.last=k;let z=w.shifts;for(;g.gear<z.length-1&&L>z[g.gear];)g.gear++;for(;g.gear&&L<z[g.gear-1]-1.6;)g.gear--;let v=z[g.gear-1]||0,P=cl((L-v)/(z[g.gear]-v)),R=(g.gear?.5+P*.5:P)*(.77+.23*g.load),K=(w.idle+(w.max-w.idle)*R)*w.cylinders/120,$=k-g.began,ie=1+.009*Math.sin(27*$)+.004*Math.sin(41*$),ee=B?.44:.74+.44*g.load;g.engine.pitch.setTargetAtTime(K*ie,k,.072),g.low.pitch.setTargetAtTime(K*.503,k,.085),g.engine.level.setTargetAtTime(ee*(.116+.058*R),k,.07),g.low.level.setTargetAtTime(ee*(A==="police"?.036:.068),k,.07),g.hiss.level.setTargetAtTime(.009+R*(A==="police"?.026:.05),k,.08),g.wind.level.setTargetAtTime(.13*I**2,k,.11),g.tires.level.setTargetAtTime((B?.13:.017)*I,k,.05);let U=$%10,X=U<8?U/4:(U-8)*2.5,Q=1010-395*Math.cos(X*2*Math.PI);g.siren.pitch.setTargetAtTime(Q*(A==="fire"?.92:1),k,.02),g.siren.level.setTargetAtTime(M?.046:0,k,.073)}function C(){if(!r)return;let A=n.currentTime;r.output.gain.setTargetAtTime(0,A,.016);for(let y of r.nodes)y.stop(A+.1);r=null}function E(){if(!o){o=!0,C();for(let A of a)A.stop();a.clear(),n&&n.close().catch(()=>{}),n=e=t=i=null}}return{unlock:x,mute:h,event:_,drive:p,stop:C,dispose:E}}var Fe=n=>document.getElementById(n),Ng={play:"M6 3l14 9-14 9Z",wifi:"M2 8Q12 -1 22 8M5 12Q12 6 19 12M8 16Q12 13 16 16M12 20v-1",sound:"M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 4q8 8 0 16",mute:"M3 9h4l5-5v16l-5-5H3ZM16 9l6 6M16 15l6-6",help:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9q0-3 3-3t3 3c0 3-3 2-3 5M12 18v-1",left:"M15 4l-8 8 8 8",right:"M9 4l8 8-8 8",close:"M5 5l14 14M19 5L5 19",pause:"M8 5v14M16 5v14",horn:"M2 10h8l9-5v14l-9-5H2ZM6 14l2 6h3l-2-6"};function Uh(n){return'<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(n==="play"?"currentColor":"none")+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(n==="pause"?4:2.3)+'"><path d="'+Ng[n]+'"/></svg>'}document.querySelectorAll("[data-icon]").forEach(n=>n.innerHTML=Uh(n.dataset.icon));function at(n,e){Fe(n).textContent!==e&&(Fe(n).textContent=e)}var wt=kh(),Bn=Object.keys(tn),Oh=matchMedia("(prefers-reduced-motion: reduce)").matches,Ft="ems",Mn=!1,yr=0,Vn=!0;try{let n=JSON.parse(localStorage.getItem("district39.arcade.code-3-rush."+("mems.code3.v1")));Bn.includes(n?.id)&&(Ft=n.id),Mn=n?.muted===!0,yr=Number(n?.best)||0,Vn=n?.siren!==!1}catch{}function cs(){try{localStorage.setItem("district39.arcade.code-3-rush."+("mems.code3.v1"),JSON.stringify({id:Ft,muted:Mn,best:yr,siren:Vn}))}catch{}}function dl(){wt.mute(Mn),Fe("audio").innerHTML=Uh(Mn?"mute":"sound"),Fe("audio").setAttribute("aria-label",Mn?"Turn sound on":"Mute sound"),cs()}function ls(n){Ft=Bn[(n+Bn.length)%Bn.length],at("unit",tn[Ft].label),at("dept",tn[Ft].dept+" \xB7 "+{ems:"Balanced",fire:"Heavy duty",police:"Agile"}[Ft]);for(let e of document.querySelectorAll("[data-id]"))e.setAttribute("aria-pressed",String(Ft===e.dataset.id));cs()}var Qe="menu",Jo,We,kt,ht,fl,li,os=!1,Ui=!1,Mr,yn=0,ll=0,zh=0,xl=!1,xi=!1,ui=!1,jo=0,$o=0,Nh=0,pl=0,Oi=!1,ta=Ih((n,e)=>zi("lan",n,e),()=>tn[Ft].label,Og,Vg,zg),na=new Set,Qo=new Map,ul=new Set,Ni="",Vh=0,Ko=n=>na.has(n)||ul.has(n)||[...Qo.values()].includes(n);function ml(){na.clear(),Qo.clear(),Ni="";for(let n of Fe("actions").querySelectorAll("button"))n.classList.remove("on")}function xs(n){ml(),Qe=document.body.dataset.mode=n,Fe("menu").hidden=n!=="menu",Fe("race").hidden=n!=="race",Fe("shade").hidden=n==="menu"||n==="race",Fe("menu").inert=n!=="menu",Fe("race").inert=n!=="race",Fe("back").hidden=!1,n!=="race"&&wt.stop(),document.activeElement instanceof HTMLElement&&document.activeElement.blur()}function zi(n,e,t){xs(n),at("heading",e),Fe("detail").innerHTML=t,Fe("sheet").scrollTop=0,(Fe("detail").querySelector("button:not(:disabled)")||Fe("back")).focus({preventScroll:!0})}function ia(){ta.close(),ht=null,kt=null,li=null,Mr=null,Ui=os=!1,xi=ui=!1}function Dr(){ia(),We=null,xs("menu"),Oi=!1}function Hh(){xl||(xl=!0,cancelAnimationFrame(pl),ia(),wt.dispose(),Jo?.dispose())}function El(){ia(),wt.stop(),window.leaveCodeThree()}function gl(){Qe==="menu"?El():Qe==="race"?ra():Qe==="pause"?xi&&!Oi?Xh():Oi?(Oi=!1,Br()):ui&&Wh():Dr()}function Ug(){zi("help","How to play",'<p>Drive 1.25 miles to Rocket Park. Your rig accelerates automatically. Watch for tires rolling across the lane.</p><div class="row"><b>Switch lanes</b><span>\u2190 \u2192 or A / D<br>Stick or D-pad</span></div><div class="row"><b>Gas / brake</b><span>\u2191 \u2193 or W / S<br>RT / LT</span></div><div class="row"><b>Air horn</b><span>Space or A</span></div><div class="row"><b>Pause</b><span>Esc or Menu</span></div><p>Sound the horn within 100 m of traffic to make it yield. Steer around work zones. Green kits repair 20% damage.</p><p>Clean passes build a streak. Finish with more time and rig condition for bonus points.</p><div class="row"><b>Solo best</b><span>'+yr.toLocaleString()+'</span></div><div class="stack"><button id="tone"></button><button class="primary" id="ok">Got it</button></div>');function n(){at("tone","Driving siren "+(Vn?"on":"off"))}n(),Fe("tone").onclick=()=>{Vn=!Vn,cs(),n()},Fe("ok").onclick=Dr}function Og(n,e){ht=n,fl=e,n.send({type:"hello",id:Ft}),Gh()}function Gh(){zi("lobby","Drivers connected",'<div class="row">You<b>'+tn[Ft].label+'</b></div><div class="row">Rival<b id="otherName">Pairing\u2026</b></div><div class="stack"><button id="ready" class="primary">Ready</button></div>'),Fe("ready").onclick=()=>{Ui=!0,ht.send({type:"ready"}),ea()},ea()}function ea(){if(!(!ht||Qe!=="lobby")&&(at("otherName",(li?tn[li].label:"Connecting\u2026")+(os?" \xB7 Ready":"")),Fe("ready").disabled=Ui||!li,at("ready",Ui?"Waiting for rival\u2026":"Ready"),fl&&li&&Ui&&os)){let n=Al();ht.send({type:"begin",seed:n}),us(n)}}function zg(n){if(Qe==="result"&&We?.done&&kt?.done){ht=null,Fe("again").disabled=!0,at("again","Rival left");return}ia(),We=null,zi("lost","Race disconnected",'<p id="reason"></p><div class="stack"><button id="retry" class="primary">Pair again</button><button id="home">Garage</button></div>'),at("reason",n),Fe("retry").onclick=ta.open,Fe("home").onclick=Dr}function Vg(n){ht&&(n.type==="hello"&&Qe==="lobby"&&Bn.includes(n.id)&&(li=n.id,ea()),n.type==="ready"&&(Qe==="lobby"||Qe==="result")&&(os=!0,ea()),n.type==="begin"&&!fl&&Ui&&Qe==="lobby"&&li&&Number.isInteger(n.seed)&&n.seed>=0&&n.seed<=4294967295&&us(n.seed),!(!We||n.round!==Mr)&&(n.type==="state"&&du(n.state)&&n.state.id===li&&!kt?.done&&n.state.elapsed>=(kt?.elapsed||0)&&(kt=n.state,We.done&&Qe==="result"&&hl()),n.type==="pause"&&typeof n.active=="boolean"&&["race","pause","result"].includes(Qe)&&(ui=n.active,We.done?Qe==="result"&&hl():ui||xi?Br():qh())))}function Al(){return Math.floor(Math.random()*4294967296)}function us(n){We=au(Ft,n),kt=null,Mr=n,Ui=os=xi=ui=Oi=!1,wt.unlock(),yn=3,ll=0,$o=0,jo=performance.now(),at("countdown","3"),at("toast",""),Fe("rival").hidden=Fe("them").hidden=!ht,xs("race"),wt.event("count"),Zh()}function ra(){Qe==="race"&&(xi=!0,ht?.send({type:"pause",active:!0,round:Mr}),Br())}function Br(){zi("pause",ui&&!xi?"Rival paused":"Paused","<p>"+ko[We.level]+" \xB7 "+(We.d/1609.344).toFixed(2)+' mi driven</p><div class="stack">'+(xi?'<button class="primary" id="resume">Resume</button>':"<p>Waiting for your rival to resume.</p>")+'<button id="mute"></button><button id="siren"></button>'+(ht?"":'<button id="restart">Retry route</button>')+'<button id="home">'+(ht?"Leave race":"Garage")+"</button></div>"),Fe("resume")&&(Fe("resume").onclick=Xh),Fe("restart")&&(Fe("restart").onclick=()=>us(We.seed));let n=()=>{at("mute","Sound "+(Mn?"off":"on")),at("siren","Driving siren "+(Vn?"on":"off"))};n(),Fe("mute").onclick=()=>{Mn=!Mn,dl(),wt.unlock(),n()},Fe("siren").onclick=()=>{Vn=!Vn,cs(),n()},Fe("home").onclick=ht?Wh:Dr}function Wh(){Oi=!0,zi("pause","Leave this race?",'<p>Both drivers will be disconnected.</p><div class="stack"><button id="cancel">Keep racing</button><button id="home">Leave race</button></div>'),Fe("cancel").onclick=()=>{Oi=!1,Br()},Fe("home").onclick=Dr}function Xh(){xi=!1,ht?.send({type:"pause",active:!1,round:Mr}),ui?Br():qh()}function qh(){jo=performance.now(),xs("race"),wt.unlock()}function hl(){let n=ht&&kt?.done?uu(We,kt):0,e=ht&&!kt?.done,t=ht?e?"Your run is over":n<0?"You win!":n>0?"Rival wins":"Dead heat":We.finished?"On scene!":"Rig out of service",i=(o,a)=>'<div class="row"><span>'+o+"</span><b>"+a+"</b></div>",r=o=>o.finished?o.score.toLocaleString()+" pts \xB7 "+o.elapsed.toFixed(1)+" s":Math.round(o.d)+" m \xB7 "+(o.done?"Out":"Racing");if(e&&Fe("liveRival")&&Qe==="result"){at("liveRival",ui?"Rival paused":r(kt||{d:0}));return}let s=!ht&&We.score>yr;s&&(yr=We.score,cs()),zi("result",t,'<strong class="big">'+We.score.toLocaleString()+" pts</strong>"+(ht?i("You",r(We))+i("Rival",'<span id="'+(e?"liveRival":"finalRival")+'">'+r(kt||{d:0})+"</span>"):i(s?"New solo best":"Solo best",yr.toLocaleString())+i("Distance \xB7 time",(We.d/1609.344).toFixed(2)+" mi \xB7 "+We.elapsed.toFixed(1)+" s"))+i("Clean passes \xB7 hits",We.passes+" \xB7 "+We.hits)+i("Rig condition",We.health+"%")+'<div class="stack">'+(e?"<p>Waiting for your rival to finish\u2026</p>":'<button class="primary" id="again">'+(ht?"Rematch":"New run")+"</button>")+'<button id="home">Garage</button></div>'),Fe("home").onclick=Dr,Fe("again")&&(Fe("again").onclick=()=>{ht?(Gh(),Fe("ready").click()):us(Al())})}function Yh(n,e){wt.event(n),at("toast",e),Fe("toast").className=n,zh=We.elapsed+1.13}function Zh(){let n=We;if(at("road",ko[n.level]),at("distance",((2012-n.d)/1609.344).toFixed(2)+" mi"),Fe("progress").style.width=n.d/2012*100+"%",at("percent",n.health+"%"),Fe("health").style.width=n.health+"%",Fe("health").style.background=n.health>50?"#64dfb2":n.health>25?"#ffcc43":"#ef4134",at("score",String(n.score).padStart(5,"0")),at("combo",n.combo>1?n.combo+" clean":""),at("timer",Math.floor(n.elapsed/60)+":"+String(Math.floor(n.elapsed%60)).padStart(2,"0")),at("speed",String(Math.round(n.speed*2.23694))),Fe("horn").disabled=n.cool>0,Fe("horn").lastElementChild.textContent=n.cool?Math.ceil(n.cool)+"s":"Horn",n.elapsed>=zh&&at("toast",""),ht){let e=Math.round(n.d-(kt?.d||0));Fe("them").style.left=(kt?.d||0)/2012*100+"%",at("rival",kt?.done?kt.finished?"Rival finished":"Rival out":e===0?"Side by side":Math.abs(e)+" m "+(e>0?"ahead":"behind"))}}function as(n){if(n==="back")return gl();if(Qe==="menu"&&(n==="left"||n==="right")){ls(Bn.indexOf(Ft)+(n==="left"?-1:1)),wt.event("select");return}Qe==="race"&&((n==="left"||n==="right")&&(cu(We,n==="left"?-1:1),Ni=n,Vh=We.elapsed+.39),n==="horn"&&yn<=0&&lu(We,Yh))}var Kh={ArrowLeft:"left",ArrowRight:"right",KeyA:"left",KeyD:"right",KeyW:"gas",ArrowUp:"gas",KeyS:"brake",ArrowDown:"brake",Space:"horn",Escape:"back",KeyP:"back"};function $h(){return[...document.querySelectorAll(Qe==="menu"?"#menu button":"#sheet button")].filter(n=>n.offsetWidth&&!n.disabled)}function Hg(n){let e=$h();if(!e.length)return;let t=e.indexOf(document.activeElement);e[t<0?0:(t+n+e.length)%e.length].focus()}function Gg(){let n;try{n=Array.from(navigator.getGamepads?.()||[]).find(t=>t&&t.connected!==!1)}catch{return}let e=new Set;if(n){let t=i=>n.buttons[i]?.pressed||n.buttons[i]?.value>.28;(t(14)||n.axes[0]<-.48)&&e.add("left"),(t(15)||n.axes[0]>.48)&&e.add("right"),t(6)&&e.add("brake"),t(7)&&e.add("gas"),(t(1)||t(9))&&e.add("back"),t(0)&&e.add("horn"),(t(12)||n.axes[1]<-.5)&&e.add("up"),(t(13)||n.axes[1]>.5)&&e.add("down")}for(let t of e)if(!ul.has(t))if(Qe!=="race"&&t==="horn"){let i=$h();(i.includes(document.activeElement)?document.activeElement:i[0])?.click()}else Qe!=="race"&&["up","down"].includes(t)?Hg(t==="down"?1:-1):as(t);ul=e}window.addEventListener("keydown",n=>{if(n.metaKey||n.ctrlKey||n.altKey||n.target instanceof HTMLTextAreaElement&&n.code!=="Escape")return;if(wt.unlock(),Qe==="menu"&&(n.code==="Enter"||n.code==="Space")&&!(n.target instanceof HTMLButtonElement)){n.preventDefault(),n.repeat||Fe("solo").click();return}let e=Kh[n.code];!e||Qe!=="race"&&e!=="back"&&!(Qe==="menu"&&["left","right"].includes(e))||(n.preventDefault(),!n.repeat&&(na.add(e),as(e)))});window.addEventListener("keyup",n=>na.delete(Kh[n.code]));document.addEventListener("pointerdown",()=>wt.unlock(),!0);document.addEventListener("click",n=>{n.target.closest("button")&&Qe==="menu"&&wt.event("select")},!0);for(let n of Fe("actions").querySelectorAll("button"))n.onpointerdown=e=>{e.preventDefault(),n.setPointerCapture(e.pointerId),Qo.set(e.pointerId,n.id),n.classList.add("on"),as(n.id)},n.onpointerup=n.onpointercancel=n.onlostpointercapture=e=>{Qo.delete(e.pointerId),n.classList.remove("on")},n.onclick=e=>{!e.detail&&!e.pointerType&&as(n.id)};for(let n of document.querySelectorAll("[data-id]"))n.onclick=()=>ls(Bn.indexOf(n.dataset.id));Fe("prev").onclick=()=>ls(Bn.indexOf(Ft)-1);Fe("next").onclick=()=>ls(Bn.indexOf(Ft)+1);Fe("audio").onclick=()=>{Mn=!Mn,dl(),wt.unlock()};Fe("help").onclick=Ug;Fe("exit").onclick=El;Fe("back").onclick=gl;Fe("pause").onclick=ra;Fe("wifi").onclick=ta.open;Fe("solo").onclick=()=>us(Al());function Cl(){ml(),ta.stop(),Qe==="race"&&ra(),wt.stop()}document.addEventListener("visibilitychange",()=>{document.hidden&&Cl()});window.addEventListener("blur",()=>{ml(),!ht&&Qe==="race"&&ra()});window.addEventListener("pagehide",n=>{n.persisted?Cl():Hh()});window.addEventListener("district39arcadeexit",Hh);window.addEventListener("district39lifecycle",n=>{n.detail.active||Cl()});window.district39Back=()=>(gl(),!0);function Jh(n){if(xl||(pl=requestAnimationFrame(Jh),document.hidden))return;Gg();let e=Math.max(0,Math.min((n-jo)/1e3,.25));if(jo=n,Qe==="race"){let t={gas:Ko("gas"),brake:Ko("brake")};if(yn>0){let i=Math.ceil(yn);yn=Math.max(0,yn-e),Math.ceil(yn)!==i&&(wt.event(yn?"count":"go"),at("countdown",yn?String(Math.ceil(yn)):"GO!"))}else{for(We.elapsed>.7&&at("countdown",""),Ni&&!Ko(Ni)&&(Ni=""),Ni&&We.elapsed>Vh&&as(Ni),$o+=e;$o>=en&&!We.done;)xu(We,t,Yh),$o-=en;if(ht&&(We.elapsed>=ll||We.done)&&(ht.send({type:"state",state:hu(We),round:Mr}),ll=We.elapsed+.066),We.done){We.finished&&wt.event("finish"),hl();return}wt.drive(Ft,We.speed,t.brake,Vn)}Zh()}(Qe==="race"||n-Nh>1e3/(Qe==="menu"?24:8))&&(Jo.render(Ft,We,kt,n*.001,Qe==="race"&&Ko("brake"),Oh),Nh=n)}async function Wg(){let n=Fe("crest");n.src=Tl,await n.decode(),Jo=Bu(Fe("world"),n),dl(),ls(Bn.indexOf(Ft)),Jo.render(Ft,null,null,0,!1,Oh),Fe("loading").hidden=!0,xs("menu"),pl=requestAnimationFrame(Jh)}Wg().catch(n=>{console.error(n),Fe("loading").innerHTML='<div>3D graphics could not start.<br>Try a browser with WebGL 2 enabled.<div class="stack"><button id="reload">Retry</button><button id="return">Arcade</button></div></div>',Fe("reload").onclick=()=>location.reload(),Fe("return").onclick=El});})();
window.leaveCodeThree=function(){window.parent.postMessage("district39:exit",window.location.origin)};
/*!
three/LICENSE
The MIT License

Copyright © 2010-2024 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

qrcode/license
The MIT License (MIT)

Copyright (c) 2012 Ryan Day

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


jsqr/LICENSE
                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "{}"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright {yyyy} {name of copyright owner}

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.


dijkstrajs/LICENSE.md
```
Dijkstra path-finding functions. Adapted from the Dijkstar Python project.

Copyright (C) 2008
  Wyatt Baldwin <self@wyattbaldwin.com>
  All rights reserved

Licensed under the MIT license.

  http://www.opensource.org/licenses/mit-license.php

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

*/
