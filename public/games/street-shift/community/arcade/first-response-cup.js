window.district39Back=()=>{window.parent.postMessage("district39:exit",window.location.origin);return true};
"use strict";(()=>{var at={millstadt:["Millstadt EMS","M3935","van","#fff128"],f550:["Millstadt EMS","550 Concept","ford","#fff128"],transit:["Millstadt EMS","M3925","transit","#fff"],reserve:["Millstadt EMS","M3926","ford","#fff"],braun:["Millstadt EMS","Classic","braun","#fff"],green:["Millstadt EMS","Heritage 147","green","#fff"],columbia:["Hills EMS","Unit 11","ford","#d7e0ef"],dupo:["River EMS","Unit 12","ford","#f52b24"],mascoutah:["Prairie EMS","Unit 13","van","#fff"],monroe:["Lake EMS","Unit 14","ford","#eb2535"],ofallon:["Foothill EMS","Unit 15","ford","#fff"],abbott:["Metro EMS","Unit 16","van","#fff"],medstar:["West EMS","Unit 17","van","#fff"],mehlville:["Oak Rescue","Unit 18","ford","#ed2534"],highland:["Summit Rescue","Unit 19","ford","#ce0a18"],granite:["Quarry Rescue","Unit 20","ford","#a40827"],creve:["Creek Rescue","Unit 21","ram","#da0d20"],fenton:["Grove Rescue","Unit 22","ford","#ba0d24"],collinsville:["Valley Rescue","Unit 23","ford","#a50924"],edwardsville:["East Rescue","Unit 24","ford","#e02a28"],university:["Campus Rescue","Unit 25","international","#c12025"],stcharles:["Pioneer Rescue","Unit 26","ford","#91101c"],metrowest:["Forest Rescue","Unit 27","ford","#ffdf52"],westcounty:["Harbor Rescue","Unit 28","ford","#861c34"],gerald:["Terrace EMS","Unit 29","ford","#fff"],medic10:["City Rescue","Unit 30","ford","#fff"],childrens:["Pediatric EMS","Unit 31","international","#071747"],frontenac:["Bluffs Rescue","Unit 32","ford","#353440"],blackjack:["Canyon Rescue","Unit 33","ford","#bd0e22"],francois:["Ridge EMS","Unit 34","ford","#fff"],robertson:["Maple Rescue","Unit 35","ford","#b30e25"],troy:["North Rescue","Unit 36","ford","#bb001b"],alton:["Heights EMS","Unit 37","ford","#ffffff"],christian:["Central EMS","Unit 38","ford","#0a2553"],cardinal:["South EMS","Unit 39","ford","#fff"],medic9:["Junior Rescue","Unit 40","international","#dc2330"],medic2:["Station Rescue","Unit 41","ram","#b01124"]};var ku=[{id:"columbia",venue:0,level:0},{id:"dupo",venue:1,level:1},{id:"mascoutah",venue:2,level:1},{id:"monroe",venue:1,level:2},{id:"medstar",venue:3,level:2},{id:"granite",venue:0,level:3},{id:"collinsville",venue:2,level:3},{id:"highland",venue:1,level:4},{id:"ofallon",venue:3,level:4},{id:"edwardsville",venue:0,level:4},{id:"university",venue:4,level:5},{id:"abbott",venue:4,level:5},{id:"gerald",venue:2,level:5},{id:"blackjack",venue:1,level:5},{id:"westcounty",venue:3,level:5},{id:"francois",venue:1,level:5},{id:"stcharles",venue:4,level:6},{id:"robertson",venue:2,level:6},{id:"creve",venue:4,level:6},{id:"fenton",venue:3,level:6},{id:"medic9",venue:4,level:6},{id:"metrowest",venue:0,level:7},{id:"frontenac",venue:3,level:7},{id:"childrens",venue:4,level:7},{id:"mehlville",venue:5,level:7},{id:"medic2",venue:5,level:8}];var O0=[...ku,{id:"medic10",venue:4,level:6},{id:"troy",venue:1,level:3},{id:"alton",venue:2,level:4},{id:"christian",venue:4,level:5},{id:"cardinal",venue:4,level:5}];var St="#101629",yt="#ffffff",Vu="#fff9e4",mc=new Map,Gu=[[94,81],[605,81],[816,26],[1003,177]],Wu=[[118,80],[529,80],[699,81],[632,24]];function Ro(i){i.lineJoin=i.lineCap="round";function e(l,f,...p){let d=i.createLinearGradient(0,l,0,l+f);return p.forEach((h,g)=>d.addColorStop(g/(p.length-1),h)),d}let t=(l,f)=>e(l,f,yt,"#b5c3d8","#e6f8ff","#495166","#1e2330","#b7bdc6",yt,"#72829b");function n(l,f,p=0,d=St){f&&(i.fillStyle=f,i.fill(l)),p&&(i.lineWidth=p,i.strokeStyle=d,i.stroke(l))}function s(l,f,p=0,d=St){n(new Path2D(l),f,p,d)}function r(l,f,p){s(l,null,f,p)}function a(l,f,p,d,h,g,m=0,A=St){let u=new Path2D;u.roundRect?u.roundRect(l,f,p,d,h):u.rect(l,f,p,d),n(u,g,m,A)}function o(l,f,p,d,h=0,g=St){let m=new Path2D;m.arc(l,f,p,0,2*Math.PI),n(m,d,h,g)}function c(l,f,p,d,h,g){i.font="900 "+d+"px Arial, sans-serif",i.fillStyle=g,i.textAlign="center",i.textBaseline="alphabetic",i.fillText(l,f,p,h)}return{tint:e,metal:t,path:s,line:r,rect:a,dot:o,text:c}}function Xu(i,e){let{dot:t,metal:n,tint:s,line:r}=Ro(i);i.translate(80,80),t(0,0,75,s(-74,148,"#3f4857","#1f2230","#0a0b15"),5),t(0,0,66,"#171926",1.75,"#5b5e6f"),t(0,0,58,"#0a0d16",2,"#050813"),t(0,0,48,n(-46,92),3),t(0,0,43,e?"#121525":n(-43,86),2,St);for(let a=0;a<20;a++)i.rotate(Math.PI/10),r("M-7 -72L6 -72",2.4,St),a%2===0&&(t(0,-37,3.6,St,1,e?"#4f5061":"#d6eaff"),e||t(0,-26,3,"#a4abb7",2,St));e?(t(0,0,32,n(-32,64),2,"#d0d8da"),t(0,0,23,s(-24,48,"#bcd8fc","#fcfff6","#605846","#c7b688","#fcedcb"),1.8),t(0,0,10,"#3b404d",2,"#fff7d7")):(t(0,0,21,n(-22,44),2),t(0,0,13,"#525a64",2,yt),t(0,0,6,"#a1a9bb"))}function Co(i,e,t=!1){let{path:n,tint:s,line:r}=Ro(i);n(e,s(123,92,"#101c2e","#355775","#1f3448","#101526"),6),i.save(),i.clip(new Path2D(e)),t&&(n("M697 223V155Q704 145 720 163L733 205H769Q756 188 771 181Q751 167 761 151Q770 139 790 148L800 162L796 166L795 175L786 177L790 183L820 193L841 184L847 197L831 217Z","#0b1424cc"),r("M826 181L851 212",6,St));for(let a=0;a<10;a++)i.save(),i.translate(a*122,-2),n("M-43 208L54 115H80L-18 208Z M-3 208L89 115H94L3 208Z","#b0edff36"),i.restore();i.restore()}function Yu(i,e,t,n){let{tint:s,metal:r,path:a,line:o,dot:c,rect:l,text:f}=Ro(i),p=e?Vu:yt,d=e?"#ffc181":"#6a8979",h=e?"M695 202V143Q695 130 708 130H796Q814 130 819 141L855 202Z":"M689 202V141Q689 131 703 131H793Q808 131 816 146L846 202Z",g=e?"M34 340L32 143L46 80Q52 46 93 44H745Q804 44 831 112L887 193L1034 193L1066 221V336L1040 352H60Z":"M42 344L46 123L64 82Q81 43 139 43H691Q796 43 824 115L877 196L1043 207Q1069 210 1069 230V337L1046 350H60Z";l(50,312,992,60,15,St),l(321,346,439,33,5,s(346,33,"#555f71","#0b0f21"),4),l(18,337,124,23,4,r(337,23),4);for(let u of[t-98,n-98])l(u,319,16,69,3,St);a(g,s(44,305,yt,p,e?"#e9dfd0":"#dfebf4",p,"#c2c4cc"),5),i.save(),i.clip(new Path2D(g)),a("M39 117H841V40H39Z",s(41,82,yt,p,e?"#e4d9c8":"#cbd6e4",p)),o(e?"M49 110H833":"M49 111H828",e?3:2,e?"#c75717":"#95a1ac"),o("M37 119H841",5,"#77808a"),o("M37 117H841",2,yt),o(e?"M82 49H743Q799 48 824 113":"M122 50H692Q776 52 813 110",5,yt),a("M37 208H873L886 195H1010L1020 204H1075V247H37Z",e?s(193,55,"#ff8630","#f56613","#d5430d","#ae2c0c"):s(196,50,"#324f41","#12352c","#091f22","#0f3225")),o("M38 211H873L889 198",2,d),o("M38 248H1080",2,e?"#823b28":"#14232b"),a("M49 124H248L151 206H45Z M258 124H295L200 206H161Z M325 318H793L814 298H524Z","#fafcff52"),o("M46 326H1054",4,"#46566866"),o("M46 329H1054",3,"#ffffffc9"),o("M47 301H1042",2,"#ffffff94"),i.restore();function m(u){o(u,2,"#32394e9c"),i.save(),i.translate(2,1),o(u,1.5,"#ffffff95"),i.restore()}if(m("M63 120V331M681 124V337Q682 342 694 342H805L853 266L863 208"),e){m("M459 132H651L658 300H459ZM459 302H658"),l(469,261,11,24,3,St,2,"#b3ac9a"),l(635,261,11,24,3,St,2,"#b3ac9a"),l(198,65,269,32,15,r(65,32),2),l(203,70,259,22,11,St),f("M E D I C",331,88,19,162,yt);for(let u of[163,504])i.save(),i.translate(u,165),a("M-11 -34H11V-19L25 -27L36 -9L20 0L36 9L25 27L11 19V34H-11V19L-25 27L-36 9L-20 0L-36 -9L-25 -27L-11 -19Z","#289acc",3,yt),o("M0 -27V27",3.5,yt),o("M4 -19C-8 -26 -11 -16 1 -9C17 -1 -16 0 -1 11Q6 15 0 20",2.4,yt),i.restore();o("M762 88H808",12,"#7f151e"),l(243,158,186,32,3,yt,1,"#d4cfc3"),f("MILLSTADT",336,181,22,164,"#273147"),l(748,37,70,8,2,St),l(735,12,110,26,6,s(12,26,"#788294","#f6edd0","#3f3330","#423137"),3),l(795,15,45,19,4,s(15,19,"#ff8272","#9c091f","#4d1022"),2),a("M987 190Q986 160 1003 161Q1020 162 1019 190Z",s(160,30,"#fc6654","#af0f1e","#370d24"),3),l(982,186,42,5,2,r(186,5),2)}else{m("M330 124V332H666V124ZM497 125V332"),Co(i,"M346 143Q346 134 357 134H476Q484 134 484 143V194Q484 201 474 201H355Q346 201 346 194Z"),Co(i,"M510 143Q510 134 521 134H643Q653 134 653 143V193Q653 201 644 201H520Q510 201 510 193Z");for(let u of[461,513])l(u,257,26,11,2,r(257,11),2);for(let u of[331,661])for(let T of[146,275])l(u-4,T,9,20,3,r(T,20),1);f("147",757,238,29,57,yt),l(597,38,70,8,3,r(38,8),3),l(606,4,52,36,4,s(4,36,"#f57368","#a70011","#570318"),3),l(612,8,6,23,2,"#ffb58c"),a("M679 35H733L767 20V54L733 42H679Z",r(22,30),3),l(759,19,11,36,5,r(19,36),2),o("M697 45V39",6,St),o("M821 114L877 195",6,"#253140")}for(let[u,T]of e?[[94,!0],[153,!1],[544,!1],[605,!0]]:[[118,!0],[176,!1],[469,!1],[529,!0],[699,!0]])c(u,81,22,r(59,44),2),c(u,81,17,T?s(64,34,"#ef4237","#bf0d1e","#6f0c15"):r(64,34),2),o("M"+(u-9)+" 74q5 -7 14 -3",3,T?"#ffbc9b":yt);Co(i,h,!0),o(e?"M804 124L868 203":"M803 124L860 203",5,"#24303f"),o(e?"M826 110L885 195H947":"M819 110L875 196L963 202",3,yt),o("M800 133L816 202",3,"#111828"),l(693,251,28,12,3,r(251,12),2),l(10,343,111,20,3,r(343,20),3),l(347,345,451,16,3,r(345,16),3);for(let u=354;u<787;u+=11)o("M"+u+" 348l3 -2",2,"#77808f");for(let u of[t,n]){let T="M"+(u-89)+" 352V333Q"+(u-89)+" 258 "+u+" 258Q"+(u+89)+" 258 "+(u+89)+" 333V352";a(T+"Z",St),o(T,9,"#414c61"),o(T,6,p),o("M"+(u-69)+" 278q33 -34 98 -22",3,yt)}for(let u of[207,276])l(e?29:38,u,15,41,3,s(u,41,"#ff7e52","#ed1020","#931222"),2);l(52,303,25,9,3,"#f51c1b",2),l(960,257,26,9,3,"#ffa91b",2),l(1022,e?221:230,50,e?88:76,4,r(e?221:230,80),3),e?(l(1027,228,40,37,5,s(228,37,yt,"#fff1bc","#c9deec"),3),l(1027,273,40,23,5,"#fff8df",3),l(1030,232,31,4,2,yt)):(c(1047,258,21,"#fbf0ce",3),c(1047,258,14,"#fff",2,"#e2d6b4"),l(1031,286,32,11,2,"#f9cc79",2)),l(1021,307,67,35,5,r(307,35),4),e&&l(1070,272,10,77,4,r(272,77),2);let A=e?"M806 243L859 209L852 178H823":"M789 248L850 202L832 156H801";o(A,8,St),o(A,4,r(157,91)),l(791,e?158:143,44,e?30:52,6,r(e?158:143,40),3),e&&c(837,141,15,r(126,30),3)}function gc(i,e,t){let n=document.createElement("canvas");return n.width=i,n.height=e,t(n.getContext("2d")),n}function xc(i,e,t,n,s,r){let a=e==="braun",o=a?[236,920]:[264,915],c=a?"braun":"green",l=mc.get(c)??{body:gc(1100,398,f=>Yu(f,a,o[0],o[1])),wheel:gc(160,160,f=>Xu(f,a))};if(mc.set(c,l),i.save(),i.fillStyle="#050822c0",i.beginPath(),i.ellipse(550,-12,543,23,0,0,Math.PI*2),i.fill(),i.save(),i.translate(420,-76),i.rotate(r),i.translate(-420,-350),i.drawImage(l.body,0,0),s){let f=i.globalAlpha,p=a?Gu:Wu;for(let[d,[h,g]]of p.entries()){let m=Math.sin(n*8.6+Math.PI*d);if(m<=0)continue;i.globalAlpha=m*f;let A=i.createRadialGradient(h,g,2,h,g,65);A.addColorStop(0,"#fffbd8"),A.addColorStop(.21,"#ff6046"),A.addColorStop(1,"#ff270000"),i.fillStyle=A,i.fillRect(h-65,g-65,130,130),i.fillStyle="#ffebe3",i.fillRect(h-10,g-4,20,8)}}i.restore();for(let f of o)i.save(),i.translate(f,-76),i.rotate(t),i.drawImage(l.wheel,-80,-80),i.restore(),i.strokeStyle="#fffc",i.lineWidth=3,i.beginPath(),i.arc(f,-76,46,3.65,5.1),i.stroke();i.restore()}var fn="#090e1c",xr="#0c1b4a",Cs="#efbf58",Qt="#ffffff",bc=[[138,63],[693,65],[984,243]];function vc(i,e,t){let n=document.createElement("canvas");n.width=i,n.height=e;let s=n.getContext("2d");return s.lineJoin=s.lineCap="round",t(s),n}function Sc(i){function e(c,l,f,p){l&&(i.fillStyle=l,i.fill(c)),f&&(i.lineWidth=f,i.strokeStyle=p,i.stroke(c))}function t(c,l,f=0,p=fn){e(new Path2D(c),l,f,p)}function n(c,l,f=fn){t(c,null,l,f)}function s(c,l,f,p,d,h,g=0,m=fn){let A=new Path2D;A.roundRect?A.roundRect(c,l,f,p,d):A.rect(c,l,f,p),e(A,h,g,m)}function r(c,l,f,p,d=0,h=fn){let g=new Path2D;g.arc(c,l,f,0,Math.PI*2),e(g,p,d,h)}function a(c,l,...f){let p=i.createLinearGradient(0,c,0,c+l);return f.forEach((d,h)=>p.addColorStop(h/(f.length-1),d)),p}function o(c,l){return a(c,l,"#e6f7ff","#a8bad5",Qt,"#8692ac","#38415c","#131b31","#93a3b7","#f1f7ff")}return{path:t,line:n,box:s,dot:r,grad:a,chrome:o}}function qu(i){let{path:e,line:t,box:n,dot:s,grad:r,chrome:a}=Sc(i),o=r(10,360,"#f5f8ff","#e1e8f1","#f8fbff","#f0f2fa","#fff","#dbe4ed","#f4f9ff","#c6d0e3","#eef2fb"),c=r(286,85,"#495568","#343d50","#232a3b","#10131f"),l=r(57,21,"#ffb9a1","#ff1e39","#9d0525"),f=r(57,165,"#2f455d","#111c31","#081222","#030b1b");n(44,297,973,74,18,fn),n(346,346,510,31,7,"#202437",3),n(478,361,364,19,4,a(361,19),3);for(let A=486;A<836;A+=9)t("M"+A+" 368l4 -3",2.4,"#21304d");let p="M33 345L39 90Q39 39 55 26Q70 13 125 13H702Q782 12 815 59L946 198L1030 221Q1061 229 1073 270L1083 318L1064 351L379 363H88Q35 363 33 345Z";e(p,o,6),i.save(),i.clip(new Path2D(p)),t("M37 38H733Q772 38 801 62M49 54H755",3,"#c0cada"),t("M58 30H728Q785 30 810 67",5,Qt),t("M39 216H714M400 304H833",4,"#c1cadd"),t("M36 211H716M399 298H840",5,Qt),e("M38 94L490 86V151H40Z","#ced8e427"),n(491,78,244,126,10,f,4),e("M499 81H668L615 117H495Z M677 81H699L656 117H632Z","#8edcff1c"),e("M217 134H712L629 222H983L999 272H497L582 186H217Z",Cs,4),e("M217 144H688L605 232H975L984 262H522L606 176H217Z",xr,1),e("M594 236H732V249H580Z M748 236H953L960 246H740Z","#43507b6b"),e("M110 19H225V94L305 48L363 147L284 193L363 239L305 338L225 291V337H110V291L25 341L-32 240L50 193L-32 145L25 46L110 94Z",Cs,3),e("M120 29H215V111L301 62L349 143L263 193L349 242L301 324L215 274V327H120V274L28 327L-17 243L69 193L-17 140L29 60L120 111Z",xr,2),e("M38 82L106 121L108 112L42 76Z M219 119L301 71L318 100L219 157Z","#35487777"),e("M157 50Q167 41 177 50L170 337Q167 351 163 337Z",r(46,300,Qt,"#c4cfdb",Qt),2,"#1c2b54"),e("M181 91Q140 56 135 99C127 153 218 147 186 178C148 219 140 230 166 249C188 265 176 278 160 295Q141 313 168 329Q151 311 168 301C203 276 184 253 169 243Q149 228 182 202C249 142 134 134 146 100Q148 93 157 97Q184 104 181 91Z",Qt,2,"#304062"),t("M177 60L175 120M172 150L170 189M168 220V240M167 279V296",9,"#f4f7ff"),s(176,92,2.1,xr);function g(A,u,T,M,x,I,b){i.textAlign="center",i.textBaseline="alphabetic",i.font="900 "+M+"px Arial Black, Arial, sans-serif",i.fillStyle=I,i.lineWidth=b,i.strokeStyle=fn,i.strokeText(A,u,T,x),i.fillText(A,u,T,x)}g("MILLSTADT",488,126,39,238,Cs,5),g("AMBULANCE",482,172,35,265,Cs,2),g("3925",864,257,29,81,Cs,2),g("3925",1030,298,18,55,xr,.4),t("M47 77H731 M49 278H443 M484 278H864",2,"#ffffff77"),t("M487 18V347 M739 62L751 351 M905 200L911 288 M87 20L78 336",1.8,"#121c3ba8"),t("M489 20V347 M741 66L753 348",1.3,"#ffffff99"),n(139,215,347,13,5,a(215,13),2);for(let A of[704,774])n(A-23,215,47,10,5,fn,2),n(A-11,211,30,8,4,r(211,7,"#485265","#20263e"),1);s(820,266,3.9,"#becbd7",1.7);let m="M756 94Q756 84 772 84H798Q811 84 829 103L918 207Q923 212 912 212H867Q808 205 775 182Q762 171 760 149Z";e(m,r(82,132,"#182944","#416885","#234561","#0f263c"),7),i.save(),i.clip(new Path2D(m)),e("M749 177L765 132L781 145L788 169L805 158Q793 148 795 131C795 112 824 110 827 131L835 140L827 144Q829 155 820 156L825 171L865 183L876 200L842 198L806 184L801 203Z","#0a1425d1"),t("M862 167L841 201M851 187L885 208",5,fn),e("M737 144L804 80H832L750 168Z M768 177L834 104L841 113L781 186Z M807 195L861 140L872 157L828 206Z","#d7feff31"),t("M776 91H794Q811 91 826 107",2.3,"#d8fbff"),i.restore(),e("M796 57L824 71L950 200L928 206L889 160Z","#242d42",3),t("M812 65L944 196L1038 225",3,"#e0f4ff"),t("M825 83L931 191",2.5,"#7eb0ce"),e("M751 28Q780 30 794 40L814 59L778 49Z",l,2),e("M28 299L835 289L889 286L995 299L1088 303V358L1010 356L967 336L27 345Z",c,2),t("M32 303L836 293M999 303L1065 306",2,"#919db0"),t("M487 299V352M750 295V343",2,fn),t("M60 353H845",3,"#fff");for(let A of[277,925]){let u="M"+(A-77)+" 358a77 77 0 0 1 154 0";e(u+"v26h-154Z",fn,8),t(u,13,"#2f3747"),t(u,6,"#101522"),t("M"+(A-76)+" 323q30 -65 106 -43",3,"#a3adbe")}i.restore(),t("M906 209L893 187M883 202L900 203",9),n(872,153,38,59,7,r(153,59,"#526275","#212d3e","#080f20"),4),t("M878 163Q878 158 884 158H899",2,"#b5cbe3"),n(876,190,30,7,2,a(189,9)),n(27,197,31,133,9,r(198,135,"#ee182a","#c30013","#720519","#bd0920","#fb252b"),4),e("M32 255L52 234V283L32 292Z",a(241,42),2),t("M32 210V239M32 302V318",3,"#ffab93"),n(17,329,70,29,7,c,4),n(2,353,82,18,5,a(353,18),3),n(55,361,33,8,3,"#bc0b1d",1),n(243,250,32,15,4,l,2),e("M990 224L1040 234Q1061 242 1067 265L1011 270Z",a(224,48),3),e("M994 230L1008 238L1019 263L1010 267Z","#ff9b0c"),e("M1014 236L1044 244L1060 260L1027 263Z","#fff9d6",2),t("M1028 246L1042 250",4,Qt),e("M1066 257Q1083 275 1083 306H1069Z",a(257,49),3),e("M1000 302L1083 304L1089 326L1071 352L1006 357Z",c,4),s(1054,326,15,a(310,31),2),s(1054,326,11,"#12172b"),s(1054,326,7,"#e7eff6"),t("M1022 348L1069 345",3,"#929eb9");for(let[A,u]of[[635,65],...bc]){let T=A===635;n(A-23,u-15,46,30,6,a(u-15,30),3),n(A-19,u-11,38,22,4,T?"#b7d1e0":A===693?"#195cc7":"#d90c22",1.6);for(let M=-12;M<=12;M+=8)s(A+M,u,2.7,T?"#f7ffff":"#fff7db");t("M"+(A-15)+" "+(u-8)+"h29",2,"#fff9")}}function Zu(i){i.translate(72,72);let{dot:e,line:t,path:n,grad:s}=Sc(i);e(0,0,63,s(-66,132,"#2f3b4a","#101728","#080b14"),5),e(0,0,58,"#161a28",2,"#41485c"),e(0,0,49,"#0d1323",2);for(let r=0;r<30;r++)i.rotate(Math.PI/15),t("M-3 -61L4 -63",2.8);e(0,0,43,s(-43,86,"#e9faff","#b3c1d2","#dae2e8","#8e99b2"),3),e(0,0,38,"#485066",2,Qt);for(let r=0;r<8;r++)i.rotate(Math.PI/4),n("M-7 -39L5 -39Q5 -31 14 -19L7 -7L-7 -14Z","#ced9eb",1.5,"#697184"),t("M-6 -35L-6 -18",2,"#fafbff"),n("M10 -36Q18 -37 21 -30L15 -23Z",fn);e(0,0,18,"#a3adc1",3,Qt);for(let r=0;r<5;r++)i.rotate(Math.PI*2/5),e(0,-13,2.5,"#162238",1,Qt);e(0,0,8,"#1a3d7c",1.5,Qt)}var yc,Mc;function Ec(i,e,t,n,s){if(yc??=vc(1100,388,qu),Mc??=vc(144,144,Zu),i.save(),i.fillStyle="#050822c0",i.beginPath(),i.ellipse(550,-12,545,23,0,0,Math.PI*2),i.fill(),i.save(),i.translate(420,-66),i.rotate(s),i.translate(-420,-360),i.drawImage(yc,0,0),n){let r=i.globalAlpha;for(let[a,[o,c]]of bc.entries()){let l=Math.sin(t*8.6+a*Math.PI);if(l<=0)continue;i.globalAlpha=r*l;let f=i.createRadialGradient(o,c,2,o,c,71);f.addColorStop(0,Qt),f.addColorStop(.21,a%2?"#58c9ff":"#ff623f"),f.addColorStop(1,a%2?"#0088ff00":"#ff163000"),i.fillStyle=f,i.fillRect(o-71,c-71,142,142),i.fillStyle=Qt,i.fillRect(o-16,c-4,32,8)}}i.restore();for(let r of[277,925])i.save(),i.translate(r,-66),i.rotate(e),i.drawImage(Mc,-72,-72),i.restore(),i.strokeStyle="#ffffffb3",i.lineWidth=2.5,i.beginPath(),i.arc(r,-66,41,3.6,5.2),i.stroke();i.restore()}var $e="#080e1c",Rt="#fff",Qu="#103991",Tc="#ffdb70";function Rs(i){i.lineCap=i.lineJoin="round";function e(d,h,...g){let m=i.createLinearGradient(0,d,0,d+h);return g.forEach((A,u)=>m.addColorStop(u/(g.length-1),A)),m}let t=(d,h)=>e(d,h,"#fff","#adbfd8","#eaf8ff","#60667c","#252837","#9caebd","#effcff","#627284");function n(d,h,g=0,m=$e){h&&(i.fillStyle=h,i.fill(d)),g&&(i.strokeStyle=m,i.lineWidth=g,i.stroke(d))}function s(d,h,g=0,m=$e){n(new Path2D(d),h,g,m)}let r=(d,h,g)=>s(d,null,h,g);function a(d,h,g,m,A,u,T=0,M=$e){let x=new Path2D;x.roundRect?x.roundRect(d,h,g,m,A):x.rect(d,h,g,m),n(x,u,T,M)}function o(d,h,g,m,A=0,u=$e){let T=new Path2D;T.arc(d,h,g,0,Math.PI*2),n(T,m,A,u)}function c(d,h,g,m,A,u,T=0,M=$e,x="bold",I="Arial"){i.font=x+" "+m+"px "+I,i.textAlign="center",i.textBaseline="alphabetic",T&&(i.lineWidth=T,i.strokeStyle=M,i.strokeText(d,h,g,A)),i.fillStyle=u,i.fillText(d,h,g,A)}function l(d,h,g,m,A,u,T=0,M=$e){let x=m/d.length;Array.from(d).forEach((I,b)=>{let R=(b+.5)/d.length-.5;i.save(),i.translate(h+R*m,g+R*R*m*.42),i.rotate(R*.84),c(I,0,0,A,x*.96,u,T,M),i.restore()})}function f(d,h,g,m=Qu,A=Rt,u=Rt){i.save(),i.translate(d,h),i.scale(g/50,g/50),s("M-14 -48 H14 V-24 L35 -36 L49 -12 L28 0 L49 12 L35 36 L14 24 V48 H-14 V24 L-35 36 L-49 12 L-28 0 L-49 -12 L-35 -36 L-14 -24Z",m,4,A),r("M0 -37V37",5,u),r("M6 -26 C-13 -36 -11 -15 3 -11 C21 -4 -19 5 -3 14 S0 24 -3 26",3.8,u),o(6,-26,3,u),i.restore()}function p(d,h,g,m,A="EMS"){i.save(),i.translate(d,h),s("M-30 -30 Q-8 -28 0 -36 Q9 -28 30 -30 V1 Q29 24 0 36 Q-29 24 -30 1Z",m,3,g),f(0,2,15,g,m,m),c(A,0,-17,10,47,g),c("PARAMEDIC",0,23,7,34,g),i.restore()}return{gradient:e,chrome:t,shape:s,line:r,rect:a,dot:o,label:c,arch:l,star:f,badge:p}}function Ju(i,e,t){let{line:n,shape:s,rect:r,dot:a,label:o,arch:c,star:l,badge:f,gradient:p}=Rs(i);function d(g,m,A,u){n(g,A+15,u),n(g,A+9,at[e][3]),n(g,A,m)}let h="#720c2b";switch(e){case"millstadt":case"f550":{let g=e==="millstadt",m=g?"M25 30 L222 207 H670 V212 H1100":"M25 30 L222 207 H670 V214 H1100";if(s(m+" V0 H0 Z",p(12,210,"#313540","#474952","#30313a","#242731")),n(m,24,"#11131c"),n(m,3,"#52535a"),n("M27 49L218 222H668",2,"#ffffb4"),t.logo?i.drawImage(t.logo,80,254,1258,909,167,54,224,143):(o("Millstadt",276,118,52,198,Rt),o("EMS",276,182,68,176,Rt,4,Tc)),t.decals){let A=t.decals;i.drawImage(A,0,0,224,464,38,125,109,228),i.drawImage(A,224,0,240,256,735,232,84,89),i.drawImage(A,464,0,176,176,556,83,99,100),i.drawImage(A,224,272,372,80,420,229,127,28)}else l(605,137,44,$e,Tc),f(775,274,$e,Rt),o("PARAMEDIC UNIT",483,243,15,117,$e),o("AMBULANCE",483,260,15,112,$e);break}case"reserve":{let g="#0a2054",m="#fcb842",A="M175 163H577L500 241H854Q942 242 1059 293";i.save(),i.lineJoin="miter",n(A,65,$e),n(A,61,m),n(A,44,g),i.restore(),i.save(),i.translate(85,183),i.scale(.88,1.12),l(0,0,146,g,m),i.restore(),o("MILLSTADT",414,86,43,243,m,6),o("PARAMEDIC UNIT",414,126,39,342,m,6),o("AMBULANCE",378,178,39,285,m),o("3926",779,254,33,99,m);break}default:{let[g,m,,A]=at[e],u=["#19bdd3","#f7ba2b","#ff5b4f","#6eb3ff"][Object.keys(at).indexOf(e)%4],T="M0 202H365L435 249H1050";n(T,59,Rt),n(T,51,$e),n(T,15,u),o(g.toUpperCase(),329,120,40,367,Rt,7,$e),o(m.toUpperCase(),338,164,26,173,Rt,6,$e),o("D39",775,259,28,79,Rt,3,$e),n("M53 304H526",10,u);break}}}var wc=[64,125,568,629],_c=i=>at[i][2]==="van"?944:954;function Ku(i,e,t){let{shape:n,rect:s,line:r,dot:a,chrome:o,gradient:c,label:l}=Rs(i),[,,f,p]=at[e],d=f==="van",h=f==="international",g=f==="ram",m=e==="millstadt"||e==="f550",A="#141826",u=o(310,52),T=d?"M674 341V139Q674 102 699 102H791Q808 102 821 116L907 200L1048 218Q1075 222 1075 245V339Z":h?"M675 310V88Q675 59 701 59H809Q836 58 843 83L881 187Q1011 189 1062 235L1074 315Z":g?"M674 338V141Q674 116 706 116H769Q812 117 890 194L1019 194Q1066 197 1075 229V334Z":"M674 338V144Q674 119 694 119H771Q814 120 889 194L1027 204L1074 222V336Z",M=d?"M699 205V125Q699 117 710 117H788Q798 117 807 126L878 206Z":h?"M708 83Q708 75 718 75H800Q816 76 820 90L851 188H742Q707 187 707 164Z":"M701 197V142Q701 133 711 133H768Q800 133 859 191V210H799L768 197Z";s(45,315,994,55,14,$e),s(357,339,298,42,7,c(339,42,"#080e18","#475267","#0e1524"),4),s(8,349,143,22,4,u,4),s(33,373,94,13,4,o(373,13),3);for(let _ of[155,840])s(_,311,17,77,3,$e);if(e==="f550"){s(670,56,88,27,6,o(54,30),5),s(675,59,80,18,4,c(60,18,"#fff","#092667","#070e22"),3);for(let _=0;_<4;_++)s(678+_*19,61,16,12,2,_%2?"#0faaff":"#ff2022")}s(25,12,645,344,8,p,6),n(T,p,5),i.save();let x=new Path2D(T);x.roundRect?x.roundRect(25,12,645,344,7):x.rect(25,12,645,344),i.clip(x,"evenodd"),Ju(i,e,t),s(23,12,1066,345,0,c(12,345,"#ffffff19","#ffffff05","#fffffe0a","#110f2309","#0f143149")),n("M25 17H275L141 149H25Z M286 17H324L190 153H156Z M402 17H652L653 84Z M702 317H830L853 292H809Z","#fff1f313"),r("M39 15H666M28 16V350",4,"#ffffffe5"),r("M40 20H656M32 350H667",3,"#00051a77"),r("M662 21V355",6,"#14203862"),r("M686 328H840M700 123H770M895 200L1035 212",3,"#fffcfcc4"),r("M684 285H841",1,"#fff8eb4d"),i.restore();let I=_=>{i.save(),i.translate(2,2),r(_,1.5,"#fff5"),i.restore(),r(_,2,"#04061899")},b=(_,L)=>{s(_-11,L-8,22,16,3,o(L-8,16),1),s(_-8,L-4,16,8,1,"#232435"),r("M"+(_-6)+" "+(L-2)+"h12",2,"#f7f9ff")},R=["christian","francois","robertson","stcharles","metrowest","westcounty","blackjack","frontenac","childrens","reserve","columbia","dupo","creve","highland","medic9","university","collinsville","abbott"].includes(e);if(m){I("M38 60H147V343H38Z M416 66H549V160H416Z M416 165H549V344H416Z M555 66H655V344H555Z"),b(483,146),b(157,232);for(let[_,L]of[[421,253],[559,200],[646,191]])s(_,L,10,21,2,o(L,21),1),s(_+3,L+3,4,15,1,"#192230");for(let _ of[157,180,545])n("M"+_+" 37l10 -3 6 17 -10 4Z",o(35,19),2);s(308,239,26,12,5,"#dc8425",2,"#f9f8b6");for(let _ of[156,209,288,338,403,468,539,593,642])a(_,352,1.4,"#364451")}else if(R)I("M36 60H139V344H36ZM546 61H656V344H546Z"),e!=="highland"&&e!=="reserve"&&I("M358 208 H540V344H358Z"),["frontenac","blackjack","westcounty"].includes(e)&&(s(550,85,65,83,9,c(86,81,"#293352","#08122a"),6,"#daecff"),r("M559 142L601 96",8,"#ffffff25")),b(124,e==="abbott"?248:e==="stcharles"||e==="westcounty"?285:205),b(565,203),e!=="highland"&&b(513,263);else{I("M34 60H142V346H34ZM421 56H544V346H421ZM551 68H656V346H551Z"),b(131,211),b(437,209),b(568,208);let _=75,L=84,N=483-_/2,k=92;s(N,k,_,L,10,c(k,L,"#283a53","#0c1629","#050816"),6,e==="edwardsville"?Rt:$e),n("M"+(N+3)+" "+(k+L*.53)+"l"+_*.46+" -"+L*.51+"h"+_*.31+"l-"+_*.77+" "+L*.8+"Z","#d9faff22"),(e==="edwardsville"||e==="medstar")&&r("M483 91V175",4,Rt);for(let B of[85,160,274])s(542,B,5,22,2,o(B,22),1)}for(let _ of[25,663])s(_,246,8,106,1,o(240,120),1);s(22,347,648,11,2,o(347,11),2),s(675,h?300:335,188,h?55:23,4,o(h?300:335,h?55:23),3);for(let _=682;_<848;_+=9)for(let L=h?306:341;L<353;L+=7)r("M"+_+" "+L+"l3 -2",2,"#101b34aa");for(let _ of[83,255,296])s(18,_,10,26,3,c(_,26,"#ffc08a","#ff1330","#b40824"),2);for(let _ of[40,321,347,373,652])s(_,9,13,7,3,"#ff5839",2);for(let _ of m?[201]:[151,338])s(_,252,22,10,3,c(252,10,"#fffc95","#ec6324","#b3100f"),1);I(h?"M691 86V296H836L848 184":"M690 145V323Q690 329 706 329H841L858 201"),n(M,c(100,111,"#051327","#273852","#437097","#192c4a"),8),i.save(),i.clip(new Path2D(M)),n("M702 215V148Q719 141 731 158L740 207H783V198Q746 184 748 164Q749 138 777 143Q796 144 798 163L805 169L796 173Q794 187 779 185L787 195L831 187L838 214Z","#0d182bc4"),n("M694 194L787 106H811L700 215Z M724 223L830 116L833 128L743 223Z M800 219L866 165L881 213Z","#a1efff42"),r("M707 139L724 136H774",2,"#d5f8ff94"),i.restore(),r(h?"M838 82L878 187M893 192L989 205":d?"M818 118L905 201L1037 219":"M789 125Q819 137 885 196L1035 208",4,"#e4f0ffba"),d||h?s(688,220,15,27,4,$e,2):s(700,218,34,10,3,c(218,10,"#667788","#111117"),2),!d&&!h&&(n("M862 208H886L881 254L860 269Z",o(210,59),2),s(864,216,15,32,1,$e),i.save(),i.translate(868,231),i.rotate(Math.PI/2),l(g?"HD":e==="f550"||e==="fenton"?"F550":"SUPER",0,0,9,28,Rt),i.restore());let C=h?128:173;r("M815 "+(C+4)+"l39 16M815 "+(C+24)+"l36 3",8,A),s(794,C-18,35,h?73:53,8,h?o(C-15,65):c(C-18,52,"#718299","#21273b","#070c16"),4),s(797,C+10,27,7,1,o(C+10,7));for(let _=724;_<791&&!d;_+=28)s(_,h?54:115,13,7,3,"#ffb32c",2);let v="M170 355A88 88 0 0 1 346 355",y=_c(e),E="M"+(y-97)+" 352A97 97 0 0 1 "+(y+97)+" 352";if(n(v+"Z",$e),n(E+"Z",$e),r(v,12,$e),r(v,8,m?"#fff24a":o(265,92)),r(E,21,$e),r(E,15,h?p:d?c(250,90,"#ffffff8c","#ffffff44","#000d2344"):c(249,98,"#687282","#272d3b","#111729")),r("M"+(y-84)+" 300q28 -55 100 -46",3,"#f3ffffcc"),d&&r("M865 272Q905 232 995 256",2,"#fffffde0"),(d||m||h)&&s(902,h?212:222,59,23,4,o(222,23),2),(d||m||h)&&s(906,h?216:225,50,15,3,"#e71425",1),h||g?(n(h?"M1017 281Q1041 260 1072 263V285L1046 296Z":"M1009 219H1073V255L1036 251Z",o(h?262:218,34),3),r(h?"M1044 275L1067 272":"M1031 232H1068",11,"#fff7cf")):(s(1032,227,44,80,6,o(227,80),3),s(1036,232,36,26,4,"#fffbd7",2),s(1036,260,36,15,3,"#fd9313",2),s(1042,278,30,20,3,"#dfedff",2),r("M1044 236V253M1056 280V297",3,Rt)),s(1036,305,51,42,5,e==="creve"||e==="cardinal"?A:o(305,42),4),n("M1042 345H1080L1064 364H1048Z","#171b29",2),m||e==="creve"||e==="cardinal"||e==="christian"){let _="M1074 334Q1089 335 1089 307V226Q1089 209 1062 211H1055";r(_,15,$e),r(_,10,e==="creve"||e==="cardinal"?A:o(212,120))}e==="f550"&&(n("M894 198L911 181L1009 187L1054 211L1021 202Z","#232736",3),r("M908 188L1005 192L1046 207",3,"#94a4af"),r("M1080 221H1061V245H1049M1082 291H1052V280",5,Rt),r("M1085 350H1093V243",5,$e),s(904,194,54,8,2,o(194,8),1),l("6.7L",929,201,7,36,$e)),e==="cardinal"&&s(912,224,39,16,3,"#1789ef",3);for(let[_,L]of wc.entries()){s(L-23,26,46,28,6,o(26,28),3),s(L-19,30,38,20,4,c(30,20,..._%2?["#7fcbff","#005bc5","#092b99"]:["#ff9376","#f50c32","#941530"]),1);for(let N=-12;N<=12;N+=8)a(L+N,39,2.9,Rt);r("M"+(L-15)+" 32h30",2,"#fff9")}}function Cc(i,e,t){let n=document.createElement("canvas");n.width=i,n.height=e;let s=n.getContext("2d");return t(s),n}function ju(i){return Cc(160,160,e=>{e.translate(80,80);let{dot:t,line:n,gradient:s,chrome:r}=Rs(e),a=i==="medic9"?"#9a192a":i==="edwardsville"||i==="blackjack"||i==="cardinal"?"#2c303f":r(-42,84);t(0,0,75,s(-75,150,"#2c3341","#202336","#080b13"),5),t(0,0,67,"#151723",2,"#4d5262"),t(0,0,59,"#0e121b",2,"#070911"),e.save();for(let o=0;o<48;o++)e.rotate(Math.PI/24),n("M-1 -75 L2 -70",2,"#070b1599"),o%3===0&&n("M-1 -65L1 -62",1,"#8992ac70");e.restore(),t(0,0,49,a,4,"#05091a"),t(0,0,40,a,3,"#52607a");for(let o=0;o<10;o++)e.rotate(Math.PI/5),t(0,-34,5,$e,1,"#ddd"),t(0,-22,4.2,"#e1f8ff",2),n("M-9 -72H5",3,"#070a12");t(0,0,17,r(-15,34),3),t(0,0,11,"#4a5c72",2,Rt)})}var Pn=new Map,Io=new Map,Po={};function Rc(i){let e=!1;for(let[t,n]of[["logo","data:image/png;base64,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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgKH9fwEGANMXVbVqDYb0AAAAAElFTkSuQmCC"],["decals","data:image/webp;base64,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"]]){if(Po[t])continue;let s=new Image;s.onload=()=>{e||(Po[t]=s,Pn.delete("millstadt"),Pn.delete("f550"),i())},s.src=n}return()=>{e=!0,Pn.clear(),Io.clear()}}function vr(i,e,t,n,s,r=0,a=0,o=!1,c=0){if(e==="transit"||e==="braun"||e==="green"){i.save(),i.translate(t,n),i.scale(s/1100,s/1100),e==="transit"?Ec(i,r,a,o,c):xc(i,e,r,a,o,c),i.restore();return}let l=Pn.get(e)??Cc(1100,400,h=>Ku(h,e,Po));if(!Pn.has(e)&&Pn.size>=5){let h=Pn.keys().next().value;h&&Pn.delete(h)}Pn.set(e,l);let f=e==="medic9"||e==="edwardsville"||e==="blackjack"||e==="cardinal"?e:"chrome",p=Io.get(f)??ju(e);Io.set(f,p),i.save(),i.translate(t,n),i.scale(s/1100,s/1100),i.fillStyle="#050822c0",i.beginPath(),i.ellipse(550,-12,545,23,0,0,Math.PI*2),i.fill();let d=e==="f550";if(d){i.fillStyle="#080c1b",i.fillRect(182,-112,801,46);for(let h of[258,954])i.fillStyle="#e2b51a",i.fillRect(h-95,-113,189,20),i.fillStyle="#1a2131",i.fillRect(h-87,-91,173,25)}if(i.save(),i.translate(420,d?-120:-76),i.rotate(c),i.translate(-420,-350),d)i.drawImage(l,0,0,674,400,0,0,674,400),i.drawImage(l,674,0,426,400,674,-18,426,418);else if(e==="cardinal"){i.drawImage(l,0,0,671,400,0,0,555,400);let{rect:h,gradient:g,line:m}=Rs(i);h(556,120,143,218,8,g(120,218,"white","#f2f4ff","#d9e0ee"),4),h(568,134,115,66,6,g(130,80,"#101a2c","#253856","#071425"),6),m("M578 181L634 136M590 192L646 140",7,"#a7dcff44"),h(571,219,29,10,3,"#172337",2),h(554,335,139,21,3,"#101727",3),i.drawImage(l,671,0,429,400,671,0,429,400),m("M678 127V322",2,"#8993aa")}else if(e==="childrens"){i.drawImage(l,0,0,671,400,0,0,555,400);let{rect:h,gradient:g,line:m}=Rs(i);h(554,59,132,298,6,"#0a1a4b",4),h(568,75,97,110,10,g(75,110,"#061022","#264573","#16274d"),5),h(556,166,126,62,0,"#0b0d13"),m("M557 166H679M557 228H679",2,Rt),h(556,300,134,55,4,g(300,55,"#e1e9ff","#5c6d89","#f8ffff","#323a54"),3),i.drawImage(l,671,0,429,400,671,0,429,400)}else i.drawImage(l,0,0);if(o){let h=i.globalAlpha;for(let[g,m]of wc.entries()){let A=e==="childrens"||e==="cardinal"?m*.827:m,u=Math.sin(a*8.6+g*Math.PI);if(u<0)continue;i.globalAlpha=u*h;let T=i.createRadialGradient(A,40,1,A,40,74);T.addColorStop(0,"#fff"),T.addColorStop(.22,g%2?"#59cfff":"#ff6250"),T.addColorStop(1,g%2?"#0088ff00":"#ff163000"),i.fillStyle=T,i.fillRect(A-74,-34,148,148),i.fillStyle="#fff",i.fillRect(A-16,35,32,9)}i.globalAlpha=h}i.restore();for(let h of[e==="childrens"||e==="cardinal"?213:258,_c(e)])i.save(),i.translate(h,d?-92:-76),d&&i.scale(1.21,1.21),i.rotate(r),i.drawImage(p,-80,-80),i.restore(),i.strokeStyle="#fff9",i.lineWidth=3,i.beginPath(),i.arc(h,d?-92:-76,d?56:46,3.65,5.1),i.stroke();i.restore()}var $u=[["Gateway Regional","Madison, IL","sunset","arch",1.25,10.8,"Egg oval",[[0,-235,126,11],[0,235,201,9]]],["Millstadt Speedway","Millstadt, IL","noon","tower",.57,9,"Short track",[[0,-154,85,15],[0,154,85,15]]],["Riverbend Mile","Alton, IL","dusk","bridge",1,10,"D-oval",[[0,-188,106,12],[-114,-48,115,8],[-111,98,112,8],[0,192,102,12]]],["Ozark Highlands","Potosi, MO","morning","hills",1.4,10.5,"Triangle",[[0,-300,130,10],[-282,89,112,8],[0,270,105,16]]],["Steel City Oval","Granite City, IL","night","mills",.76,9.4,"High banks",[[0,-118,139,23],[0,118,139,23]]],["Prairie Star","Mascoutah, IL","sunset","farm",1.8,12,"Quad oval",[[0,-265,155,17],[-137,-125,160,11],[-137,125,160,11],[0,265,155,17]]],["Forest Park Run","St. Louis, MO","noon","city",1.12,9.6,"Four corners",[[0,-215,100,9],[-139,-215,93,9],[-139,215,93,9],[0,215,100,9]]],["Mississippi Lights","East St. Louis, IL","night","bridge",1.54,11.6,"Tri-oval",[[0,-278,175,18],[-98,-28,179,11],[0,278,180,17]]],["Bluff Country","Columbia, IL","morning","hills",.88,9.8,"Reverse egg",[[0,-207,170,10],[0,207,93,19]]],["Twin Rivers 500","St. Charles, MO","dusk","city",2,12.6,"Superspeedway",[[0,-300,210,21],[-110,-163,210,17],[-130,115,196,10],[0,300,196,21]]]],Ic=2*Math.PI,yr=(i,e)=>(i%e+e)%e;function ef([i,e,t,n,s,r,a,o],c){let l=s*1609.344,f=o.length,p=o.map(([x,I,b],R)=>{let[C,v,y]=o[(R+f-1)%f],E=x-C,_=I-v,L=Math.hypot(E,_);return{yaw:Math.atan2(-E,-_)+Math.asin((y-b)/L),len:Math.sqrt(L*L-(y-b)**2)}}),d=[];for(let x=0;x<f;x++){let[,,I,b]=o[x],R=p[x],C=yr(p[(x+1)%f].yaw-R.yaw,Ic);x?d.push({len:R.len,r:0,bank:0}):d.push({len:R.len*.5,r:0,bank:0}),d.push({len:I*C,r:I,bank:b*Math.PI/180})}d.push({...d[0]});let h=l/d.reduce((x,I)=>x+I.len,0),g=0,m=0,A=0,u=0;function T(x,I){if(!x.r)return{x:x.x-Math.sin(x.yaw)*I,z:x.z-Math.cos(x.yaw)*I,yaw:x.yaw};let b=x.yaw+I/x.r;return{x:x.x+x.r*(Math.cos(b)-Math.cos(x.yaw)),z:x.z-x.r*(Math.sin(b)-Math.sin(x.yaw)),yaw:b}}for(let x of d)x.len*=h,x.r*=h,Object.assign(x,{x:g,z:m,yaw:A,s:u}),{x:g,z:m,yaw:A}=T(x,x.len),u+=x.len;if(Math.hypot(g,m)>.001||Math.abs(A-Ic)>.001)throw Error("Invalid circuit: "+i);function M(x){let I=yr(x,l),b=0;for(;b<d.length-1&&I>=d[b+1].s;)b++;let R=d[b],C=I-R.s,v=R.bank;for(let y of[-1,1]){let E=d[b+y];if(!E)continue;let _=Math.min(40,R.len*.48,E.len*.48),L=Math.min(1,(y===1?R.len-C:C)/_);v+=(E.bank-R.bank)*.5*(1-L*(1.5-.5*L*L))}return{...T(R,C),bank:v,curve:R.r?1/R.r:0}}return{index:c,name:i,place:e,mood:t,theme:n,miles:s,length:l,half:r,shape:a,at:M,spans:d}}var Yn=$u.map(ef);var Et=(i,e,t)=>Math.max(e,Math.min(t,i)),Pc=i=>Math.round(i*2.236936),Ai=(i,e,t)=>yr(i-e+t/2,t)-t/2,Lo=[25,20,16,13,11,9,7,5,4,3,2,1];function Do(i,e,t){let n=i.filter(r=>r!==e),s=t>>>0;for(let r=n.length-1;r>0;r--){s=Math.imul(s,1664525)+1013904223>>>0;let a=s%(r+1);[n[r],n[a]]=[n[a],n[r]]}return[e,...n.slice(0,11)]}var Mr=class{constructor(e,t,n,s=1){this.track=e,this.level=s,this.laps=n,this.time=0,this.finish=n*e.length,this.limit=e.half-1.65,this.hit=0,this.cars=t.map((r,a)=>{let o=t.length===1?0:a===0?7:a<=7?a-1:a,c=(o%2?1:-1)*2.15,l=-Math.floor(o/2)*11.3;return{id:r,i:a,s:l,d:c,gridS:l,v:20,side:0,target:c,cruise:0,draft:0,following:!1,decision:.3+.075*a,brake:!1,contact:0,slip:0,done:0,lapStart:l<0?null:0,lap:0,times:[]}}),this.player=this.cars[0],this.order=[...this.cars],this.sort()}roll(e){for(let t of this.cars)t.s=t.gridS-20*e}sort(){this.order.sort((e,t)=>(e.done||1/0)-(t.done||1/0)||t.s-e.s||e.d-t.d),this.position=1+this.order.indexOf(this.player)}scan(e,t){let n=0,s=null,r=1/0;for(let a of this.cars){if(a===e||a.done)continue;let o=Ai(a.s,e.s,this.track.length),c=Math.abs(a.d-e.d);o<=0||o>52||(c<2.8&&o<r&&(s=a,r=o),n=Math.max(n,Et((52-o)/31,0,1)*Et(1-c/3.5,0,1)))}return e.following=n>.25&&e.v>20,e.draft=Et(e.draft+t*(e.following?n*.95:-.43),0,1),{near:s,distance:r}}driveAI(e,t,n,s){if(e.decision-=s,e.decision<=0){e.decision=.28+.04*(e.i%7);let f=this.track.at(e.s+55).curve>0,p=[-6,-2,2,6].map(h=>h*this.limit/7.8),d=-1/0;for(let h of p){let g=-.2*Math.abs(e.d-h)-.13*Math.abs(h-e.target)-.17*Math.abs(h-(f?-3:0))+.34*Math.sin(this.time*.6+e.i+h);for(let m of this.cars){if(m===e||m.done)continue;let A=Ai(m.s,e.s,this.track.length);A<-15||A>50||(A<10&&A>-10&&Math.abs(m.d-Et(m.d,Math.min(h,e.d),Math.max(h,e.d)))<2.86&&(g-=14),Math.abs(m.d-h)<3&&(A>0&&A<24?g-=(24-A)*.53+Math.max(0,e.v-m.v):A>24?g+=1.45:g-=4))}g>d&&(e.target=h,d=g)}}let r=this.track.at(e.s+Math.max(10,e.v*.91)),a=[.85,.955,1.027][this.level],o=1-.006*e.i+.025*Math.sin(e.i*4+this.time*.31),c=(61.8+e.draft*3.2)*a*o,l=Math.min(c,r.curve?Math.sqrt((19.2+r.bank*26)/r.curve)*a*o:100);t&&n<17&&Math.abs(e.d-t.d)<2.8&&(l=Math.min(l,t.v+(n-11)*1.8)),e.brake=e.v>l+1,e.v+=Et(l-e.v,-16*s,s*(8.75-.064*e.v)*a*o),e.side+=Et((e.target-e.d)*2.7-e.side,-18*s,18*s),e.side=Et(e.side,-5.7,5.7)}drivePlayer(e,t,n,s){let r=Et(n.gas,0,1),a=Et(n.steer,-1,1),o=Et(n.brake,0,1),c=62.5+e.draft*6.7,l=19.6+t.bank*26,f=e.v*e.v*t.curve;e.slip=Et((f-l)/11,0,1),e.brake=o>.08;let p=Et(1-(e.v-c+3)*.285,0,1),d=(10.7-e.v*.063+e.draft*2.6)*p;e.v+=s*(r*d-1.7-e.v*.016-o*19-e.slip*6.8-1.4*Math.abs(a)),e.v>c&&(e.v=Math.max(c,e.v-3.1*s));let h=Math.min(6.2,f*.047+e.slip*4.25),g=(a*(8.65-1.8*e.slip)+h)*Et(e.v/14,0,1);e.side+=(g-e.side)*(1-Math.exp(-s*7.3))}collide(e,t){let n=e.d-t.d,s=Ai(e.s,t.s,this.track.length),r=2.65-Math.abs(n),a=7.54-Math.abs(s);if(r<=0||a<=0)return;let o=r*.85<a,c=Math.abs(o?e.side-t.side:e.v-t.v);if(o){let l=n<0?e:t,f=l===e?t:e;l.d=Et((l.d+f.d-2.66)*.5,-this.limit,this.limit-2.66),f.d=l.d+2.66,l.side=Math.min(l.side,-.35),f.side=Math.max(f.side,.35),!l.contact&&!f.contact&&(l.v*=.989,f.v*=.989)}else{let l=s>0?t:e,f=l===e?t:e;if(l.s-=a,l.v>f.v){let p=l.v-f.v;f.v+=Math.min(2,p*.22),l.v=Math.max(0,f.v-Math.min(4,p*.35))}}!e.i&&!e.contact&&(this.hit=Et(c*.13,.2,1)),e.contact=t.contact=.24}step(e,t){if(this.player.done)return;this.hit=Math.max(0,this.hit-e*3.7);let n=this.time;this.time+=e;for(let s of this.cars){if(s.done)continue;let r=this.track.at(s.s),{near:a,distance:o}=this.scan(s,e);if(s.contact=Math.max(0,s.contact-e),s.i?this.driveAI(s,a,o,e):this.drivePlayer(s,r,t,e),s.v=Math.max(0,s.v),s.d+=s.side*e,Math.abs(s.d)>this.limit){let c=Math.sign(s.d);!s.contact&&s.v>4&&(s.v*=.88,s.i||(this.hit=.87)),s.contact=.25,s.d=c*(this.limit-.015),s.v=Math.max(0,s.v-e*9),s.side=-c*1.8}s.prev=s.s,s.s+=s.v*e/(1+s.d*r.curve)}for(let s=0;s<this.cars.length;s++)for(let r=s+1;r<this.cars.length;r++){let a=this.cars[s],o=this.cars[r];!a.done&&!o.done&&this.collide(a,o)}for(let s of this.cars){if(s.done)continue;let r=s.lapStart===null?0:(s.lap+1)*this.track.length;if(s.s>=r&&s.s>s.prev){let a=n+e*Et((r-s.prev)/(s.s-s.prev),0,1);s.lapStart!==null&&(s.times.push(a-s.lapStart),s.lap++,s.lap===this.laps&&(s.done=a)),s.lapStart=a}}this.sort()}};/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var ha="180";var Kc=0,fl=1,jc=2;var dl=1,$c=2,Tn=3,zn=0,Pt=1,Xt=2,Vn=0,Mi=1,Ci=2,pl=3,Al=4,eh=5,ti=100,th=101,nh=102,ih=103,sh=104,rh=200,ah=201,oh=202,lh=203,kr=204,Vr=205,ch=206,hh=207,uh=208,fh=209,dh=210,ph=211,Ah=212,mh=213,gh=214,ua=0,fa=1,da=2,bi=3,pa=4,Aa=5,ma=6,ga=7,ml=0,xh=1,vh=2,Gn=0,yh=1,Mh=2,bh=3,Sh=4,Eh=5,Th=6,wh=7;var gl=300,Ri=301,Ii=302,xa=303,va=304,tr=306,ss=1e3,ei=1001,Gr=1002,ln=1003,_h=1004;var nr=1005;var gn=1006,ya=1007;var ri=1008;var yn=1009,xl=1010,vl=1011,fs=1012,Ma=1013,ai=1014,wn=1015,ds=1016,ba=1017,Sa=1018,ps=1020,yl=35902,Ml=35899,bl=1021,Sl=1022,cn=1023,rs=1026,As=1027,El=1028,Ea=1029,Tl=1030,Ta=1031;var wa=1033,ir=33776,sr=33777,rr=33778,ar=33779,_a=35840,Ca=35841,Ra=35842,Ia=35843,Pa=36196,La=37492,Da=37496,Ua=37808,Na=37809,Ba=37810,Fa=37811,Oa=37812,za=37813,Ha=37814,ka=37815,Va=37816,Ga=37817,Wa=37818,Xa=37819,Ya=37820,qa=37821,Za=36492,Qa=36494,Ja=36495,Ka=36283,ja=36284,$a=36285,eo=36286;var Ns=2300,Wr=2301,Hr=2302,sl=2400,rl=2401,al=2402;var Ch=3200,Rh=3201;var Ih=0,Ph=1,Wn="",It="srgb",Si="srgb-linear",Bs="linear",Ke="srgb";var yi=7680;var ol=519,Lh=512,Dh=513,Uh=514,wl=515,Nh=516,Bh=517,Fh=518,Oh=519,ll=35044,to=35048;var _l="300 es",mn=2e3,Fs=2001;var Hn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Lt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Uo=Math.PI/180,Xr=180/Math.PI;function or(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Lt[i&255]+Lt[i>>8&255]+Lt[i>>16&255]+Lt[i>>24&255]+"-"+Lt[e&255]+Lt[e>>8&255]+"-"+Lt[e>>16&15|64]+Lt[e>>24&255]+"-"+Lt[t&63|128]+Lt[t>>8&255]+"-"+Lt[t>>16&255]+Lt[t>>24&255]+Lt[n&255]+Lt[n>>8&255]+Lt[n>>16&255]+Lt[n>>24&255]).toLowerCase()}function Ye(i,e,t){return Math.max(e,Math.min(t,i))}function tf(i,e){return(i%e+e)%e}function No(i,e,t){return(1-t)*i+t*e}function Is(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Gt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Je=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ye(this.x,e.x,t.x),this.y=Ye(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ye(this.x,e,t),this.y=Ye(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ye(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ye(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},kn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],l=n[s+1],f=n[s+2],p=n[s+3],d=r[a+0],h=r[a+1],g=r[a+2],m=r[a+3];if(o===0){e[t+0]=c,e[t+1]=l,e[t+2]=f,e[t+3]=p;return}if(o===1){e[t+0]=d,e[t+1]=h,e[t+2]=g,e[t+3]=m;return}if(p!==m||c!==d||l!==h||f!==g){let A=1-o,u=c*d+l*h+f*g+p*m,T=u>=0?1:-1,M=1-u*u;if(M>Number.EPSILON){let I=Math.sqrt(M),b=Math.atan2(I,u*T);A=Math.sin(A*b)/I,o=Math.sin(o*b)/I}let x=o*T;if(c=c*A+d*x,l=l*A+h*x,f=f*A+g*x,p=p*A+m*x,A===1-o){let I=1/Math.sqrt(c*c+l*l+f*f+p*p);c*=I,l*=I,f*=I,p*=I}}e[t]=c,e[t+1]=l,e[t+2]=f,e[t+3]=p}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],f=n[s+3],p=r[a],d=r[a+1],h=r[a+2],g=r[a+3];return e[t]=o*g+f*p+c*h-l*d,e[t+1]=c*g+f*d+l*p-o*h,e[t+2]=l*g+f*h+o*d-c*p,e[t+3]=f*g-o*p-c*d-l*h,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),f=o(s/2),p=o(r/2),d=c(n/2),h=c(s/2),g=c(r/2);switch(a){case"XYZ":this._x=d*f*p+l*h*g,this._y=l*h*p-d*f*g,this._z=l*f*g+d*h*p,this._w=l*f*p-d*h*g;break;case"YXZ":this._x=d*f*p+l*h*g,this._y=l*h*p-d*f*g,this._z=l*f*g-d*h*p,this._w=l*f*p+d*h*g;break;case"ZXY":this._x=d*f*p-l*h*g,this._y=l*h*p+d*f*g,this._z=l*f*g+d*h*p,this._w=l*f*p-d*h*g;break;case"ZYX":this._x=d*f*p-l*h*g,this._y=l*h*p+d*f*g,this._z=l*f*g-d*h*p,this._w=l*f*p+d*h*g;break;case"YZX":this._x=d*f*p+l*h*g,this._y=l*h*p+d*f*g,this._z=l*f*g-d*h*p,this._w=l*f*p-d*h*g;break;case"XZY":this._x=d*f*p-l*h*g,this._y=l*h*p-d*f*g,this._z=l*f*g+d*h*p,this._w=l*f*p+d*h*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],f=t[6],p=t[10],d=n+o+p;if(d>0){let h=.5/Math.sqrt(d+1);this._w=.25/h,this._x=(f-c)*h,this._y=(r-l)*h,this._z=(a-s)*h}else if(n>o&&n>p){let h=2*Math.sqrt(1+n-o-p);this._w=(f-c)/h,this._x=.25*h,this._y=(s+a)/h,this._z=(r+l)/h}else if(o>p){let h=2*Math.sqrt(1+o-n-p);this._w=(r-l)/h,this._x=(s+a)/h,this._y=.25*h,this._z=(c+f)/h}else{let h=2*Math.sqrt(1+p-n-o);this._w=(a-s)/h,this._x=(r+l)/h,this._y=(c+f)/h,this._z=.25*h}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ye(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,f=t._w;return this._x=n*f+a*o+s*l-r*c,this._y=s*f+a*c+r*o-n*l,this._z=r*f+a*l+n*c-s*o,this._w=a*f-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*e._w+n*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let c=1-o*o;if(c<=Number.EPSILON){let h=1-t;return this._w=h*a+t*this._w,this._x=h*n+t*this._x,this._y=h*s+t*this._y,this._z=h*r+t*this._z,this.normalize(),this}let l=Math.sqrt(c),f=Math.atan2(l,o),p=Math.sin((1-t)*f)/l,d=Math.sin(t*f)/l;return this._w=a*p+this._w*d,this._x=n*p+this._x*d,this._y=s*p+this._y*d,this._z=r*p+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},V=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Lc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Lc.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*n),f=2*(o*t-r*s),p=2*(r*n-a*t);return this.x=t+c*l+a*p-o*f,this.y=n+c*f+o*l-r*p,this.z=s+c*p+r*f-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ye(this.x,e.x,t.x),this.y=Ye(this.y,e.y,t.y),this.z=Ye(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ye(this.x,e,t),this.y=Ye(this.y,e,t),this.z=Ye(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ye(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Bo.copy(this).projectOnVector(e),this.sub(Bo)}reflect(e){return this.sub(Bo.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ye(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Bo=new V,Lc=new kn,Oe=class i{constructor(e,t,n,s,r,a,o,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l)}set(e,t,n,s,r,a,o,c,l){let f=this.elements;return f[0]=e,f[1]=s,f[2]=o,f[3]=t,f[4]=r,f[5]=c,f[6]=n,f[7]=a,f[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],f=n[4],p=n[7],d=n[2],h=n[5],g=n[8],m=s[0],A=s[3],u=s[6],T=s[1],M=s[4],x=s[7],I=s[2],b=s[5],R=s[8];return r[0]=a*m+o*T+c*I,r[3]=a*A+o*M+c*b,r[6]=a*u+o*x+c*R,r[1]=l*m+f*T+p*I,r[4]=l*A+f*M+p*b,r[7]=l*u+f*x+p*R,r[2]=d*m+h*T+g*I,r[5]=d*A+h*M+g*b,r[8]=d*u+h*x+g*R,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],f=e[8];return t*a*f-t*o*l-n*r*f+n*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],f=e[8],p=f*a-o*l,d=o*c-f*r,h=l*r-a*c,g=t*p+n*d+s*h;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/g;return e[0]=p*m,e[1]=(s*l-f*n)*m,e[2]=(o*n-s*a)*m,e[3]=d*m,e[4]=(f*t-s*c)*m,e[5]=(s*r-o*t)*m,e[6]=h*m,e[7]=(n*c-l*t)*m,e[8]=(a*t-n*r)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Fo.makeScale(e,t)),this}rotate(e){return this.premultiply(Fo.makeRotation(-e)),this}translate(e,t){return this.premultiply(Fo.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Fo=new Oe;function Cl(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Os(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function zh(){let i=Os("canvas");return i.style.display="block",i}var Dc={};function as(i){i in Dc||(Dc[i]=!0,console.warn(i))}function Hh(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Uc=new Oe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Nc=new Oe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function nf(){let i={enabled:!0,workingColorSpace:Si,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Ke&&(s.r=On(s.r),s.g=On(s.g),s.b=On(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ke&&(s.r=is(s.r),s.g=is(s.g),s.b=is(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Wn?Bs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return as("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return as("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Si]:{primaries:e,whitePoint:n,transfer:Bs,toXYZ:Uc,fromXYZ:Nc,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:It},outputColorSpaceConfig:{drawingBufferColorSpace:It}},[It]:{primaries:e,whitePoint:n,transfer:Ke,toXYZ:Uc,fromXYZ:Nc,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:It}}}),i}var Ze=nf();function On(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function is(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Xi,Yr=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Xi===void 0&&(Xi=Os("canvas")),Xi.width=e.width,Xi.height=e.height;let s=Xi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Xi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Os("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=On(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(On(t[n]/255)*255):t[n]=On(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},sf=0,os=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:sf++}),this.uuid=or(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Oo(s[a].image)):r.push(Oo(s[a]))}else r=Oo(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Oo(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Yr.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var rf=0,zo=new V,Wt=class i extends Hn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=ei,s=ei,r=gn,a=ri,o=cn,c=yn,l=i.DEFAULT_ANISOTROPY,f=Wn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:rf++}),this.uuid=or(),this.name="",this.source=new os(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Je(0,0),this.repeat=new Je(1,1),this.center=new Je(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Oe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(zo).x}get height(){return this.source.getSize(zo).y}get depth(){return this.source.getSize(zo).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==gl)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ss:e.x=e.x-Math.floor(e.x);break;case ei:e.x=e.x<0?0:1;break;case Gr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ss:e.y=e.y-Math.floor(e.y);break;case ei:e.y=e.y<0?0:1;break;case Gr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Wt.DEFAULT_IMAGE=null;Wt.DEFAULT_MAPPING=gl;Wt.DEFAULT_ANISOTROPY=1;var dt=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],f=c[4],p=c[8],d=c[1],h=c[5],g=c[9],m=c[2],A=c[6],u=c[10];if(Math.abs(f-d)<.01&&Math.abs(p-m)<.01&&Math.abs(g-A)<.01){if(Math.abs(f+d)<.1&&Math.abs(p+m)<.1&&Math.abs(g+A)<.1&&Math.abs(l+h+u-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(l+1)/2,x=(h+1)/2,I=(u+1)/2,b=(f+d)/4,R=(p+m)/4,C=(g+A)/4;return M>x&&M>I?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=b/n,r=R/n):x>I?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=b/s,r=C/s):I<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(I),n=R/r,s=C/r),this.set(n,s,r,t),this}let T=Math.sqrt((A-g)*(A-g)+(p-m)*(p-m)+(d-f)*(d-f));return Math.abs(T)<.001&&(T=1),this.x=(A-g)/T,this.y=(p-m)/T,this.z=(d-f)/T,this.w=Math.acos((l+h+u-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ye(this.x,e.x,t.x),this.y=Ye(this.y,e.y,t.y),this.z=Ye(this.z,e.z,t.z),this.w=Ye(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ye(this.x,e,t),this.y=Ye(this.y,e,t),this.z=Ye(this.z,e,t),this.w=Ye(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ye(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},qr=class extends Hn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:gn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new dt(0,0,e,t),this.scissorTest=!1,this.viewport=new dt(0,0,e,t);let s={width:e,height:t,depth:n.depth},r=new Wt(s);this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:gn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new os(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Sn=class extends qr{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},zs=class extends Wt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=ln,this.minFilter=ln,this.wrapR=ei,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Zr=class extends Wt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=ln,this.minFilter=ln,this.wrapR=ei,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ni=class{constructor(e=new V(1/0,1/0,1/0),t=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(dn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(dn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=dn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,dn):dn.fromBufferAttribute(r,a),dn.applyMatrix4(e.matrixWorld),this.expandByPoint(dn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),br.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),br.copy(n.boundingBox)),br.applyMatrix4(e.matrixWorld),this.union(br)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,dn),dn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ps),Sr.subVectors(this.max,Ps),Yi.subVectors(e.a,Ps),qi.subVectors(e.b,Ps),Zi.subVectors(e.c,Ps),qn.subVectors(qi,Yi),Zn.subVectors(Zi,qi),mi.subVectors(Yi,Zi);let t=[0,-qn.z,qn.y,0,-Zn.z,Zn.y,0,-mi.z,mi.y,qn.z,0,-qn.x,Zn.z,0,-Zn.x,mi.z,0,-mi.x,-qn.y,qn.x,0,-Zn.y,Zn.x,0,-mi.y,mi.x,0];return!Ho(t,Yi,qi,Zi,Sr)||(t=[1,0,0,0,1,0,0,0,1],!Ho(t,Yi,qi,Zi,Sr))?!1:(Er.crossVectors(qn,Zn),t=[Er.x,Er.y,Er.z],Ho(t,Yi,qi,Zi,Sr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,dn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(dn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ln[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ln[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ln[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ln[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ln[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ln[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ln[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ln[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ln),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Ln=[new V,new V,new V,new V,new V,new V,new V,new V],dn=new V,br=new ni,Yi=new V,qi=new V,Zi=new V,qn=new V,Zn=new V,mi=new V,Ps=new V,Sr=new V,Er=new V,gi=new V;function Ho(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){gi.fromArray(i,r);let o=s.x*Math.abs(gi.x)+s.y*Math.abs(gi.y)+s.z*Math.abs(gi.z),c=e.dot(gi),l=t.dot(gi),f=n.dot(gi);if(Math.max(-Math.max(c,l,f),Math.min(c,l,f))>o)return!1}return!0}var af=new ni,Ls=new V,ko=new V,ls=class{constructor(e=new V,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):af.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ls.subVectors(e,this.center);let t=Ls.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Ls,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ko.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ls.copy(e.center).add(ko)),this.expandByPoint(Ls.copy(e.center).sub(ko))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Dn=new V,Vo=new V,Tr=new V,Qn=new V,Go=new V,wr=new V,Wo=new V,Qr=class{constructor(e=new V,t=new V(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Dn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Dn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Dn.copy(this.origin).addScaledVector(this.direction,t),Dn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Vo.copy(e).add(t).multiplyScalar(.5),Tr.copy(t).sub(e).normalize(),Qn.copy(this.origin).sub(Vo);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Tr),o=Qn.dot(this.direction),c=-Qn.dot(Tr),l=Qn.lengthSq(),f=Math.abs(1-a*a),p,d,h,g;if(f>0)if(p=a*c-o,d=a*o-c,g=r*f,p>=0)if(d>=-g)if(d<=g){let m=1/f;p*=m,d*=m,h=p*(p+a*d+2*o)+d*(a*p+d+2*c)+l}else d=r,p=Math.max(0,-(a*d+o)),h=-p*p+d*(d+2*c)+l;else d=-r,p=Math.max(0,-(a*d+o)),h=-p*p+d*(d+2*c)+l;else d<=-g?(p=Math.max(0,-(-a*r+o)),d=p>0?-r:Math.min(Math.max(-r,-c),r),h=-p*p+d*(d+2*c)+l):d<=g?(p=0,d=Math.min(Math.max(-r,-c),r),h=d*(d+2*c)+l):(p=Math.max(0,-(a*r+o)),d=p>0?r:Math.min(Math.max(-r,-c),r),h=-p*p+d*(d+2*c)+l);else d=a>0?-r:r,p=Math.max(0,-(a*d+o)),h=-p*p+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,p),s&&s.copy(Vo).addScaledVector(Tr,d),h}intersectSphere(e,t){Dn.subVectors(e.center,this.origin);let n=Dn.dot(this.direction),s=Dn.dot(Dn)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,l=1/this.direction.x,f=1/this.direction.y,p=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,s=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,s=(e.min.x-d.x)*l),f>=0?(r=(e.min.y-d.y)*f,a=(e.max.y-d.y)*f):(r=(e.max.y-d.y)*f,a=(e.min.y-d.y)*f),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),p>=0?(o=(e.min.z-d.z)*p,c=(e.max.z-d.z)*p):(o=(e.max.z-d.z)*p,c=(e.min.z-d.z)*p),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Dn)!==null}intersectTriangle(e,t,n,s,r){Go.subVectors(t,e),wr.subVectors(n,e),Wo.crossVectors(Go,wr);let a=this.direction.dot(Wo),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Qn.subVectors(this.origin,e);let c=o*this.direction.dot(wr.crossVectors(Qn,wr));if(c<0)return null;let l=o*this.direction.dot(Go.cross(Qn));if(l<0||c+l>a)return null;let f=-o*Qn.dot(Wo);return f<0?null:this.at(f/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},mt=class i{constructor(e,t,n,s,r,a,o,c,l,f,p,d,h,g,m,A){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l,f,p,d,h,g,m,A)}set(e,t,n,s,r,a,o,c,l,f,p,d,h,g,m,A){let u=this.elements;return u[0]=e,u[4]=t,u[8]=n,u[12]=s,u[1]=r,u[5]=a,u[9]=o,u[13]=c,u[2]=l,u[6]=f,u[10]=p,u[14]=d,u[3]=h,u[7]=g,u[11]=m,u[15]=A,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/Qi.setFromMatrixColumn(e,0).length(),r=1/Qi.setFromMatrixColumn(e,1).length(),a=1/Qi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),f=Math.cos(r),p=Math.sin(r);if(e.order==="XYZ"){let d=a*f,h=a*p,g=o*f,m=o*p;t[0]=c*f,t[4]=-c*p,t[8]=l,t[1]=h+g*l,t[5]=d-m*l,t[9]=-o*c,t[2]=m-d*l,t[6]=g+h*l,t[10]=a*c}else if(e.order==="YXZ"){let d=c*f,h=c*p,g=l*f,m=l*p;t[0]=d+m*o,t[4]=g*o-h,t[8]=a*l,t[1]=a*p,t[5]=a*f,t[9]=-o,t[2]=h*o-g,t[6]=m+d*o,t[10]=a*c}else if(e.order==="ZXY"){let d=c*f,h=c*p,g=l*f,m=l*p;t[0]=d-m*o,t[4]=-a*p,t[8]=g+h*o,t[1]=h+g*o,t[5]=a*f,t[9]=m-d*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let d=a*f,h=a*p,g=o*f,m=o*p;t[0]=c*f,t[4]=g*l-h,t[8]=d*l+m,t[1]=c*p,t[5]=m*l+d,t[9]=h*l-g,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let d=a*c,h=a*l,g=o*c,m=o*l;t[0]=c*f,t[4]=m-d*p,t[8]=g*p+h,t[1]=p,t[5]=a*f,t[9]=-o*f,t[2]=-l*f,t[6]=h*p+g,t[10]=d-m*p}else if(e.order==="XZY"){let d=a*c,h=a*l,g=o*c,m=o*l;t[0]=c*f,t[4]=-p,t[8]=l*f,t[1]=d*p+m,t[5]=a*f,t[9]=h*p-g,t[2]=g*p-h,t[6]=o*f,t[10]=m*p+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(of,e,lf)}lookAt(e,t,n){let s=this.elements;return Jt.subVectors(e,t),Jt.lengthSq()===0&&(Jt.z=1),Jt.normalize(),Jn.crossVectors(n,Jt),Jn.lengthSq()===0&&(Math.abs(n.z)===1?Jt.x+=1e-4:Jt.z+=1e-4,Jt.normalize(),Jn.crossVectors(n,Jt)),Jn.normalize(),_r.crossVectors(Jt,Jn),s[0]=Jn.x,s[4]=_r.x,s[8]=Jt.x,s[1]=Jn.y,s[5]=_r.y,s[9]=Jt.y,s[2]=Jn.z,s[6]=_r.z,s[10]=Jt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],f=n[1],p=n[5],d=n[9],h=n[13],g=n[2],m=n[6],A=n[10],u=n[14],T=n[3],M=n[7],x=n[11],I=n[15],b=s[0],R=s[4],C=s[8],v=s[12],y=s[1],E=s[5],_=s[9],L=s[13],N=s[2],k=s[6],B=s[10],ee=s[14],H=s[3],le=s[7],he=s[11],ye=s[15];return r[0]=a*b+o*y+c*N+l*H,r[4]=a*R+o*E+c*k+l*le,r[8]=a*C+o*_+c*B+l*he,r[12]=a*v+o*L+c*ee+l*ye,r[1]=f*b+p*y+d*N+h*H,r[5]=f*R+p*E+d*k+h*le,r[9]=f*C+p*_+d*B+h*he,r[13]=f*v+p*L+d*ee+h*ye,r[2]=g*b+m*y+A*N+u*H,r[6]=g*R+m*E+A*k+u*le,r[10]=g*C+m*_+A*B+u*he,r[14]=g*v+m*L+A*ee+u*ye,r[3]=T*b+M*y+x*N+I*H,r[7]=T*R+M*E+x*k+I*le,r[11]=T*C+M*_+x*B+I*he,r[15]=T*v+M*L+x*ee+I*ye,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],f=e[2],p=e[6],d=e[10],h=e[14],g=e[3],m=e[7],A=e[11],u=e[15];return g*(+r*c*p-s*l*p-r*o*d+n*l*d+s*o*h-n*c*h)+m*(+t*c*h-t*l*d+r*a*d-s*a*h+s*l*f-r*c*f)+A*(+t*l*p-t*o*h-r*a*p+n*a*h+r*o*f-n*l*f)+u*(-s*o*f-t*c*p+t*o*d+s*a*p-n*a*d+n*c*f)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],f=e[8],p=e[9],d=e[10],h=e[11],g=e[12],m=e[13],A=e[14],u=e[15],T=p*A*l-m*d*l+m*c*h-o*A*h-p*c*u+o*d*u,M=g*d*l-f*A*l-g*c*h+a*A*h+f*c*u-a*d*u,x=f*m*l-g*p*l+g*o*h-a*m*h-f*o*u+a*p*u,I=g*p*c-f*m*c-g*o*d+a*m*d+f*o*A-a*p*A,b=t*T+n*M+s*x+r*I;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let R=1/b;return e[0]=T*R,e[1]=(m*d*r-p*A*r-m*s*h+n*A*h+p*s*u-n*d*u)*R,e[2]=(o*A*r-m*c*r+m*s*l-n*A*l-o*s*u+n*c*u)*R,e[3]=(p*c*r-o*d*r-p*s*l+n*d*l+o*s*h-n*c*h)*R,e[4]=M*R,e[5]=(f*A*r-g*d*r+g*s*h-t*A*h-f*s*u+t*d*u)*R,e[6]=(g*c*r-a*A*r-g*s*l+t*A*l+a*s*u-t*c*u)*R,e[7]=(a*d*r-f*c*r+f*s*l-t*d*l-a*s*h+t*c*h)*R,e[8]=x*R,e[9]=(g*p*r-f*m*r-g*n*h+t*m*h+f*n*u-t*p*u)*R,e[10]=(a*m*r-g*o*r+g*n*l-t*m*l-a*n*u+t*o*u)*R,e[11]=(f*o*r-a*p*r-f*n*l+t*p*l+a*n*h-t*o*h)*R,e[12]=I*R,e[13]=(f*m*s-g*p*s+g*n*d-t*m*d-f*n*A+t*p*A)*R,e[14]=(g*o*s-a*m*s-g*n*c+t*m*c+a*n*A-t*o*A)*R,e[15]=(a*p*s-f*o*s+f*n*c-t*p*c-a*n*d+t*o*d)*R,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,f=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,f*o+n,f*c-s*a,0,l*c-s*o,f*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,f=a+a,p=o+o,d=r*l,h=r*f,g=r*p,m=a*f,A=a*p,u=o*p,T=c*l,M=c*f,x=c*p,I=n.x,b=n.y,R=n.z;return s[0]=(1-(m+u))*I,s[1]=(h+x)*I,s[2]=(g-M)*I,s[3]=0,s[4]=(h-x)*b,s[5]=(1-(d+u))*b,s[6]=(A+T)*b,s[7]=0,s[8]=(g+M)*R,s[9]=(A-T)*R,s[10]=(1-(d+m))*R,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=Qi.set(s[0],s[1],s[2]).length(),a=Qi.set(s[4],s[5],s[6]).length(),o=Qi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],pn.copy(this);let l=1/r,f=1/a,p=1/o;return pn.elements[0]*=l,pn.elements[1]*=l,pn.elements[2]*=l,pn.elements[4]*=f,pn.elements[5]*=f,pn.elements[6]*=f,pn.elements[8]*=p,pn.elements[9]*=p,pn.elements[10]*=p,t.setFromRotationMatrix(pn),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=mn,c=!1){let l=this.elements,f=2*r/(t-e),p=2*r/(n-s),d=(t+e)/(t-e),h=(n+s)/(n-s),g,m;if(c)g=r/(a-r),m=a*r/(a-r);else if(o===mn)g=-(a+r)/(a-r),m=-2*a*r/(a-r);else if(o===Fs)g=-a/(a-r),m=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=f,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=p,l[9]=h,l[13]=0,l[2]=0,l[6]=0,l[10]=g,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=mn,c=!1){let l=this.elements,f=2/(t-e),p=2/(n-s),d=-(t+e)/(t-e),h=-(n+s)/(n-s),g,m;if(c)g=1/(a-r),m=a/(a-r);else if(o===mn)g=-2/(a-r),m=-(a+r)/(a-r);else if(o===Fs)g=-1/(a-r),m=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=f,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=p,l[9]=0,l[13]=h,l[2]=0,l[6]=0,l[10]=g,l[14]=m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Qi=new V,pn=new mt,of=new V(0,0,0),lf=new V(1,1,1),Jn=new V,_r=new V,Jt=new V,Bc=new mt,Fc=new kn,En=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],f=s[9],p=s[2],d=s[6],h=s[10];switch(t){case"XYZ":this._y=Math.asin(Ye(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-f,h),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Ye(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(o,h),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-p,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ye(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-p,h),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Ye(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(d,h),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(Ye(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-f,l),this._y=Math.atan2(-p,r)):(this._x=0,this._y=Math.atan2(o,h));break;case"XZY":this._z=Math.asin(-Ye(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-f,h),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Bc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Bc,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Fc.setFromEuler(this),this.setFromQuaternion(Fc,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};En.DEFAULT_ORDER="XYZ";var Hs=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},cf=0,Oc=new V,Ji=new kn,Un=new mt,Cr=new V,Ds=new V,hf=new V,uf=new kn,zc=new V(1,0,0),Hc=new V(0,1,0),kc=new V(0,0,1),Vc={type:"added"},ff={type:"removed"},Ki={type:"childadded",child:null},Xo={type:"childremoved",child:null},Nt=class i extends Hn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:cf++}),this.uuid=or(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new V,t=new En,n=new kn,s=new V(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new mt},normalMatrix:{value:new Oe}}),this.matrix=new mt,this.matrixWorld=new mt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Hs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ji.setFromAxisAngle(e,t),this.quaternion.multiply(Ji),this}rotateOnWorldAxis(e,t){return Ji.setFromAxisAngle(e,t),this.quaternion.premultiply(Ji),this}rotateX(e){return this.rotateOnAxis(zc,e)}rotateY(e){return this.rotateOnAxis(Hc,e)}rotateZ(e){return this.rotateOnAxis(kc,e)}translateOnAxis(e,t){return Oc.copy(e).applyQuaternion(this.quaternion),this.position.add(Oc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(zc,e)}translateY(e){return this.translateOnAxis(Hc,e)}translateZ(e){return this.translateOnAxis(kc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Un.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Cr.copy(e):Cr.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ds.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Un.lookAt(Ds,Cr,this.up):Un.lookAt(Cr,Ds,this.up),this.quaternion.setFromRotationMatrix(Un),s&&(Un.extractRotation(s.matrixWorld),Ji.setFromRotationMatrix(Un),this.quaternion.premultiply(Ji.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Vc),Ki.child=e,this.dispatchEvent(Ki),Ki.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ff),Xo.child=e,this.dispatchEvent(Xo),Xo.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Un.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Un.multiply(e.parent.matrixWorld)),e.applyMatrix4(Un),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Vc),Ki.child=e,this.dispatchEvent(Ki),Ki.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ds,e,hf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ds,uf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,f=c.length;l<f;l++){let p=c[l];r(e.shapes,p)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),f=a(e.images),p=a(e.shapes),d=a(e.skeletons),h=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),f.length>0&&(n.images=f),p.length>0&&(n.shapes=p),d.length>0&&(n.skeletons=d),h.length>0&&(n.animations=h),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){let c=[];for(let l in o){let f=o[l];delete f.metadata,c.push(f)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};Nt.DEFAULT_UP=new V(0,1,0);Nt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Nt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var An=new V,Nn=new V,Yo=new V,Bn=new V,ji=new V,$i=new V,Gc=new V,qo=new V,Zo=new V,Qo=new V,Jo=new dt,Ko=new dt,jo=new dt,$n=class i{constructor(e=new V,t=new V,n=new V){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),An.subVectors(e,t),s.cross(An);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){An.subVectors(s,t),Nn.subVectors(n,t),Yo.subVectors(e,t);let a=An.dot(An),o=An.dot(Nn),c=An.dot(Yo),l=Nn.dot(Nn),f=Nn.dot(Yo),p=a*l-o*o;if(p===0)return r.set(0,0,0),null;let d=1/p,h=(l*c-o*f)*d,g=(a*f-o*c)*d;return r.set(1-h-g,g,h)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Bn)===null?!1:Bn.x>=0&&Bn.y>=0&&Bn.x+Bn.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,Bn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Bn.x),c.addScaledVector(a,Bn.y),c.addScaledVector(o,Bn.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return Jo.setScalar(0),Ko.setScalar(0),jo.setScalar(0),Jo.fromBufferAttribute(e,t),Ko.fromBufferAttribute(e,n),jo.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Jo,r.x),a.addScaledVector(Ko,r.y),a.addScaledVector(jo,r.z),a}static isFrontFacing(e,t,n,s){return An.subVectors(n,t),Nn.subVectors(e,t),An.cross(Nn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return An.subVectors(this.c,this.b),Nn.subVectors(this.a,this.b),An.cross(Nn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;ji.subVectors(s,n),$i.subVectors(r,n),qo.subVectors(e,n);let c=ji.dot(qo),l=$i.dot(qo);if(c<=0&&l<=0)return t.copy(n);Zo.subVectors(e,s);let f=ji.dot(Zo),p=$i.dot(Zo);if(f>=0&&p<=f)return t.copy(s);let d=c*p-f*l;if(d<=0&&c>=0&&f<=0)return a=c/(c-f),t.copy(n).addScaledVector(ji,a);Qo.subVectors(e,r);let h=ji.dot(Qo),g=$i.dot(Qo);if(g>=0&&h<=g)return t.copy(r);let m=h*l-c*g;if(m<=0&&l>=0&&g<=0)return o=l/(l-g),t.copy(n).addScaledVector($i,o);let A=f*g-h*p;if(A<=0&&p-f>=0&&h-g>=0)return Gc.subVectors(r,s),o=(p-f)/(p-f+(h-g)),t.copy(s).addScaledVector(Gc,o);let u=1/(A+m+d);return a=m*u,o=d*u,t.copy(n).addScaledVector(ji,a).addScaledVector($i,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},kh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Kn={h:0,s:0,l:0},Rr={h:0,s:0,l:0};function $o(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var He=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=It){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ze.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Ze.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ze.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Ze.workingColorSpace){if(e=tf(e,1),t=Ye(t,0,1),n=Ye(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=$o(a,r,e+1/3),this.g=$o(a,r,e),this.b=$o(a,r,e-1/3)}return Ze.colorSpaceToWorking(this,s),this}setStyle(e,t=It){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=It){let n=kh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=On(e.r),this.g=On(e.g),this.b=On(e.b),this}copyLinearToSRGB(e){return this.r=is(e.r),this.g=is(e.g),this.b=is(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=It){return Ze.workingToColorSpace(Dt.copy(this),e),Math.round(Ye(Dt.r*255,0,255))*65536+Math.round(Ye(Dt.g*255,0,255))*256+Math.round(Ye(Dt.b*255,0,255))}getHexString(e=It){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ze.workingColorSpace){Ze.workingToColorSpace(Dt.copy(this),t);let n=Dt.r,s=Dt.g,r=Dt.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,f=(o+a)/2;if(o===a)c=0,l=0;else{let p=a-o;switch(l=f<=.5?p/(a+o):p/(2-a-o),a){case n:c=(s-r)/p+(s<r?6:0);break;case s:c=(r-n)/p+2;break;case r:c=(n-s)/p+4;break}c/=6}return e.h=c,e.s=l,e.l=f,e}getRGB(e,t=Ze.workingColorSpace){return Ze.workingToColorSpace(Dt.copy(this),t),e.r=Dt.r,e.g=Dt.g,e.b=Dt.b,e}getStyle(e=It){Ze.workingToColorSpace(Dt.copy(this),e);let t=Dt.r,n=Dt.g,s=Dt.b;return e!==It?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Kn),this.setHSL(Kn.h+e,Kn.s+t,Kn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Kn),e.getHSL(Rr);let n=No(Kn.h,Rr.h,t),s=No(Kn.s,Rr.s,t),r=No(Kn.l,Rr.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Dt=new He;He.NAMES=kh;var df=0,Ei=class extends Hn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:df++}),this.uuid=or(),this.name="",this.type="Material",this.blending=Mi,this.side=zn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=kr,this.blendDst=Vr,this.blendEquation=ti,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new He(0,0,0),this.blendAlpha=0,this.depthFunc=bi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ol,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=yi,this.stencilZFail=yi,this.stencilZPass=yi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Mi&&(n.blending=this.blending),this.side!==zn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==kr&&(n.blendSrc=this.blendSrc),this.blendDst!==Vr&&(n.blendDst=this.blendDst),this.blendEquation!==ti&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==bi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ol&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==yi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==yi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==yi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},xn=class extends Ei{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new He(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new En,this.combine=ml,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var xt=new V,Ir=new Je,pf=0,jt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:pf++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=ll,this.updateRanges=[],this.gpuType=wn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ir.fromBufferAttribute(this,t),Ir.applyMatrix3(e),this.setXY(t,Ir.x,Ir.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)xt.fromBufferAttribute(this,t),xt.applyMatrix3(e),this.setXYZ(t,xt.x,xt.y,xt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)xt.fromBufferAttribute(this,t),xt.applyMatrix4(e),this.setXYZ(t,xt.x,xt.y,xt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)xt.fromBufferAttribute(this,t),xt.applyNormalMatrix(e),this.setXYZ(t,xt.x,xt.y,xt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)xt.fromBufferAttribute(this,t),xt.transformDirection(e),this.setXYZ(t,xt.x,xt.y,xt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Is(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Gt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Is(t,this.array)),t}setX(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Is(t,this.array)),t}setY(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Is(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Is(t,this.array)),t}setW(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Gt(t,this.array),n=Gt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Gt(t,this.array),n=Gt(n,this.array),s=Gt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=Gt(t,this.array),n=Gt(n,this.array),s=Gt(s,this.array),r=Gt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==ll&&(e.usage=this.usage),e}};var ks=class extends jt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Vs=class extends jt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var gt=class extends jt{constructor(e,t,n){super(new Float32Array(e),t,n)}},Af=0,on=new mt,el=new Nt,es=new V,Kt=new ni,Us=new ni,Tt=new V,$t=class i extends Hn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Af++}),this.uuid=or(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Cl(e)?Vs:ks)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Oe().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return on.makeRotationFromQuaternion(e),this.applyMatrix4(on),this}rotateX(e){return on.makeRotationX(e),this.applyMatrix4(on),this}rotateY(e){return on.makeRotationY(e),this.applyMatrix4(on),this}rotateZ(e){return on.makeRotationZ(e),this.applyMatrix4(on),this}translate(e,t,n){return on.makeTranslation(e,t,n),this.applyMatrix4(on),this}scale(e,t,n){return on.makeScale(e,t,n),this.applyMatrix4(on),this}lookAt(e){return el.lookAt(e),el.updateMatrix(),this.applyMatrix4(el.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(es).negate(),this.translate(es.x,es.y,es.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new gt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ni);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Kt.setFromBufferAttribute(r),this.morphTargetsRelative?(Tt.addVectors(this.boundingBox.min,Kt.min),this.boundingBox.expandByPoint(Tt),Tt.addVectors(this.boundingBox.max,Kt.max),this.boundingBox.expandByPoint(Tt)):(this.boundingBox.expandByPoint(Kt.min),this.boundingBox.expandByPoint(Kt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ls);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new V,1/0);return}if(e){let n=this.boundingSphere.center;if(Kt.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Us.setFromBufferAttribute(o),this.morphTargetsRelative?(Tt.addVectors(Kt.min,Us.min),Kt.expandByPoint(Tt),Tt.addVectors(Kt.max,Us.max),Kt.expandByPoint(Tt)):(Kt.expandByPoint(Us.min),Kt.expandByPoint(Us.max))}Kt.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Tt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Tt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,f=o.count;l<f;l++)Tt.fromBufferAttribute(o,l),c&&(es.fromBufferAttribute(e,l),Tt.add(es)),s=Math.max(s,n.distanceToSquared(Tt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new jt(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],c=[];for(let C=0;C<n.count;C++)o[C]=new V,c[C]=new V;let l=new V,f=new V,p=new V,d=new Je,h=new Je,g=new Je,m=new V,A=new V;function u(C,v,y){l.fromBufferAttribute(n,C),f.fromBufferAttribute(n,v),p.fromBufferAttribute(n,y),d.fromBufferAttribute(r,C),h.fromBufferAttribute(r,v),g.fromBufferAttribute(r,y),f.sub(l),p.sub(l),h.sub(d),g.sub(d);let E=1/(h.x*g.y-g.x*h.y);isFinite(E)&&(m.copy(f).multiplyScalar(g.y).addScaledVector(p,-h.y).multiplyScalar(E),A.copy(p).multiplyScalar(h.x).addScaledVector(f,-g.x).multiplyScalar(E),o[C].add(m),o[v].add(m),o[y].add(m),c[C].add(A),c[v].add(A),c[y].add(A))}let T=this.groups;T.length===0&&(T=[{start:0,count:e.count}]);for(let C=0,v=T.length;C<v;++C){let y=T[C],E=y.start,_=y.count;for(let L=E,N=E+_;L<N;L+=3)u(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let M=new V,x=new V,I=new V,b=new V;function R(C){I.fromBufferAttribute(s,C),b.copy(I);let v=o[C];M.copy(v),M.sub(I.multiplyScalar(I.dot(v))).normalize(),x.crossVectors(b,v);let E=x.dot(c[C])<0?-1:1;a.setXYZW(C,M.x,M.y,M.z,E)}for(let C=0,v=T.length;C<v;++C){let y=T[C],E=y.start,_=y.count;for(let L=E,N=E+_;L<N;L+=3)R(e.getX(L+0)),R(e.getX(L+1)),R(e.getX(L+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new jt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,h=n.count;d<h;d++)n.setXYZ(d,0,0,0);let s=new V,r=new V,a=new V,o=new V,c=new V,l=new V,f=new V,p=new V;if(e)for(let d=0,h=e.count;d<h;d+=3){let g=e.getX(d+0),m=e.getX(d+1),A=e.getX(d+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,m),a.fromBufferAttribute(t,A),f.subVectors(a,r),p.subVectors(s,r),f.cross(p),o.fromBufferAttribute(n,g),c.fromBufferAttribute(n,m),l.fromBufferAttribute(n,A),o.add(f),c.add(f),l.add(f),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(m,c.x,c.y,c.z),n.setXYZ(A,l.x,l.y,l.z)}else for(let d=0,h=t.count;d<h;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),f.subVectors(a,r),p.subVectors(s,r),f.cross(p),n.setXYZ(d+0,f.x,f.y,f.z),n.setXYZ(d+1,f.x,f.y,f.z),n.setXYZ(d+2,f.x,f.y,f.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Tt.fromBufferAttribute(e,t),Tt.normalize(),e.setXYZ(t,Tt.x,Tt.y,Tt.z)}toNonIndexed(){function e(o,c){let l=o.array,f=o.itemSize,p=o.normalized,d=new l.constructor(c.length*f),h=0,g=0;for(let m=0,A=c.length;m<A;m++){o.isInterleavedBufferAttribute?h=c[m]*o.data.stride+o.offset:h=c[m]*f;for(let u=0;u<f;u++)d[g++]=l[h++]}return new jt(d,f,p)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,n);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let f=0,p=l.length;f<p;f++){let d=l[f],h=e(d,n);c.push(h)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],f=[];for(let p=0,d=l.length;p<d;p++){let h=l[p];f.push(h.toJSON(e.data))}f.length>0&&(s[c]=f,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let f=s[l];this.setAttribute(l,f.clone(t))}let r=e.morphAttributes;for(let l in r){let f=[],p=r[l];for(let d=0,h=p.length;d<h;d++)f.push(p[d].clone(t));this.morphAttributes[l]=f}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,f=a.length;l<f;l++){let p=a[l];this.addGroup(p.start,p.count,p.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Wc=new mt,xi=new Qr,Pr=new ls,Xc=new V,Lr=new V,Dr=new V,Ur=new V,tl=new V,Nr=new V,Yc=new V,Br=new V,wt=class extends Nt{constructor(e=new $t,t=new xn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){Nr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let f=o[c],p=r[c];f!==0&&(tl.fromBufferAttribute(p,e),a?Nr.addScaledVector(tl,f):Nr.addScaledVector(tl.sub(t),f))}t.add(Nr)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Pr.copy(n.boundingSphere),Pr.applyMatrix4(r),xi.copy(e.ray).recast(e.near),!(Pr.containsPoint(xi.origin)===!1&&(xi.intersectSphere(Pr,Xc)===null||xi.origin.distanceToSquared(Xc)>(e.far-e.near)**2))&&(Wc.copy(r).invert(),xi.copy(e.ray).applyMatrix4(Wc),!(n.boundingBox!==null&&xi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,xi)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,f=r.attributes.uv1,p=r.attributes.normal,d=r.groups,h=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,m=d.length;g<m;g++){let A=d[g],u=a[A.materialIndex],T=Math.max(A.start,h.start),M=Math.min(o.count,Math.min(A.start+A.count,h.start+h.count));for(let x=T,I=M;x<I;x+=3){let b=o.getX(x),R=o.getX(x+1),C=o.getX(x+2);s=Fr(this,u,e,n,l,f,p,b,R,C),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=A.materialIndex,t.push(s))}}else{let g=Math.max(0,h.start),m=Math.min(o.count,h.start+h.count);for(let A=g,u=m;A<u;A+=3){let T=o.getX(A),M=o.getX(A+1),x=o.getX(A+2);s=Fr(this,a,e,n,l,f,p,T,M,x),s&&(s.faceIndex=Math.floor(A/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let g=0,m=d.length;g<m;g++){let A=d[g],u=a[A.materialIndex],T=Math.max(A.start,h.start),M=Math.min(c.count,Math.min(A.start+A.count,h.start+h.count));for(let x=T,I=M;x<I;x+=3){let b=x,R=x+1,C=x+2;s=Fr(this,u,e,n,l,f,p,b,R,C),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=A.materialIndex,t.push(s))}}else{let g=Math.max(0,h.start),m=Math.min(c.count,h.start+h.count);for(let A=g,u=m;A<u;A+=3){let T=A,M=A+1,x=A+2;s=Fr(this,a,e,n,l,f,p,T,M,x),s&&(s.faceIndex=Math.floor(A/3),t.push(s))}}}};function mf(i,e,t,n,s,r,a,o){let c;if(e.side===Pt?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===zn,o),c===null)return null;Br.copy(o),Br.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Br);return l<t.near||l>t.far?null:{distance:l,point:Br.clone(),object:i}}function Fr(i,e,t,n,s,r,a,o,c,l){i.getVertexPosition(o,Lr),i.getVertexPosition(c,Dr),i.getVertexPosition(l,Ur);let f=mf(i,e,t,n,Lr,Dr,Ur,Yc);if(f){let p=new V;$n.getBarycoord(Yc,Lr,Dr,Ur,p),s&&(f.uv=$n.getInterpolatedAttribute(s,o,c,l,p,new Je)),r&&(f.uv1=$n.getInterpolatedAttribute(r,o,c,l,p,new Je)),a&&(f.normal=$n.getInterpolatedAttribute(a,o,c,l,p,new V),f.normal.dot(n.direction)>0&&f.normal.multiplyScalar(-1));let d={a:o,b:c,c:l,normal:new V,materialIndex:0};$n.getNormal(Lr,Dr,Ur,d.normal),f.face=d,f.barycoord=p}return f}var cs=class i extends $t{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],f=[],p=[],d=0,h=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,s,a,2),g("x","z","y",1,-1,e,n,-t,s,a,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new gt(l,3)),this.setAttribute("normal",new gt(f,3)),this.setAttribute("uv",new gt(p,2));function g(m,A,u,T,M,x,I,b,R,C,v){let y=x/R,E=I/C,_=x/2,L=I/2,N=b/2,k=R+1,B=C+1,ee=0,H=0,le=new V;for(let he=0;he<B;he++){let ye=he*E-L;for(let Le=0;Le<k;Le++){let we=Le*y-_;le[m]=we*T,le[A]=ye*M,le[u]=N,l.push(le.x,le.y,le.z),le[m]=0,le[A]=0,le[u]=b>0?1:-1,f.push(le.x,le.y,le.z),p.push(Le/R),p.push(1-he/C),ee+=1}}for(let he=0;he<C;he++)for(let ye=0;ye<R;ye++){let Le=d+ye+k*he,we=d+ye+k*(he+1),ze=d+(ye+1)+k*(he+1),Ve=d+(ye+1)+k*he;c.push(Le,we,Ve),c.push(we,ze,Ve),H+=6}o.addGroup(h,H,v),h+=H,d+=ee}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Pi(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Bt(i){let e={};for(let t=0;t<i.length;t++){let n=Pi(i[t]);for(let s in n)e[s]=n[s]}return e}function gf(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Rl(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ze.workingColorSpace}var Vh={clone:Pi,merge:Bt},xf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,vf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,vn=class extends Ei{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=xf,this.fragmentShader=vf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Pi(e.uniforms),this.uniformsGroups=gf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Gs=class extends Nt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new mt,this.projectionMatrix=new mt,this.projectionMatrixInverse=new mt,this.coordinateSystem=mn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},jn=new V,qc=new Je,Zc=new Je,Ut=class extends Gs{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Xr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Uo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Xr*2*Math.atan(Math.tan(Uo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){jn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(jn.x,jn.y).multiplyScalar(-e/jn.z),jn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(jn.x,jn.y).multiplyScalar(-e/jn.z)}getViewSize(e,t){return this.getViewBounds(e,qc,Zc),t.subVectors(Zc,qc)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Uo*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ts=-90,ns=1,Jr=class extends Nt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ut(ts,ns,e,t);s.layers=this.layers,this.add(s);let r=new Ut(ts,ns,e,t);r.layers=this.layers,this.add(r);let a=new Ut(ts,ns,e,t);a.layers=this.layers,this.add(a);let o=new Ut(ts,ns,e,t);o.layers=this.layers,this.add(o);let c=new Ut(ts,ns,e,t);c.layers=this.layers,this.add(c);let l=new Ut(ts,ns,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===mn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Fs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,f]=this.children,p=e.getRenderTarget(),d=e.getActiveCubeFace(),h=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,l),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,s),e.render(t,f),e.setRenderTarget(p,d,h),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Ws=class extends Wt{constructor(e=[],t=Ri,n,s,r,a,o,c,l,f){super(e,t,n,s,r,a,o,c,l,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Kr=class extends Sn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Ws(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new cs(5,5,5),r=new vn({name:"CubemapFromEquirect",uniforms:Pi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Pt,blending:Vn});r.uniforms.tEquirect.value=t;let a=new wt(s,r),o=t.minFilter;return t.minFilter===ri&&(t.minFilter=gn),new Jr(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},Fn=class extends Nt{constructor(){super(),this.isGroup=!0,this.type="Group"}},yf={type:"move"},hs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Fn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Fn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Fn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let m of e.hand.values()){let A=t.getJointPose(m,n),u=this._getHandJoint(l,m);A!==null&&(u.matrix.fromArray(A.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=A.radius),u.visible=A!==null}let f=l.joints["index-finger-tip"],p=l.joints["thumb-tip"],d=f.position.distanceTo(p.position),h=.02,g=.005;l.inputState.pinching&&d>h+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=h-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(yf)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Fn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Xs=class i{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new He(e),this.density=t}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Ys=class extends Nt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new En,this.environmentIntensity=1,this.environmentRotation=new En,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var nl=new V,Mf=new V,bf=new Oe,bn=class{constructor(e=new V(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=nl.subVectors(n,t).cross(Mf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(nl),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||bf.getNormalMatrix(e),s=this.coplanarPoint(nl).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},vi=new ls,Sf=new Je(.5,.5),Or=new V,us=class{constructor(e=new bn,t=new bn,n=new bn,s=new bn,r=new bn,a=new bn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=mn,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],f=r[4],p=r[5],d=r[6],h=r[7],g=r[8],m=r[9],A=r[10],u=r[11],T=r[12],M=r[13],x=r[14],I=r[15];if(s[0].setComponents(l-a,h-f,u-g,I-T).normalize(),s[1].setComponents(l+a,h+f,u+g,I+T).normalize(),s[2].setComponents(l+o,h+p,u+m,I+M).normalize(),s[3].setComponents(l-o,h-p,u-m,I-M).normalize(),n)s[4].setComponents(c,d,A,x).normalize(),s[5].setComponents(l-c,h-d,u-A,I-x).normalize();else if(s[4].setComponents(l-c,h-d,u-A,I-x).normalize(),t===mn)s[5].setComponents(l+c,h+d,u+A,I+x).normalize();else if(t===Fs)s[5].setComponents(c,d,A,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),vi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),vi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(vi)}intersectsSprite(e){vi.center.set(0,0,0);let t=Sf.distanceTo(e.center);return vi.radius=.7071067811865476+t,vi.applyMatrix4(e.matrixWorld),this.intersectsSphere(vi)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Or.x=s.normal.x>0?e.max.x:e.min.x,Or.y=s.normal.y>0?e.max.y:e.min.y,Or.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Or)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Ti=class extends Wt{constructor(e,t,n,s,r,a,o,c,l){super(e,t,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},qs=class extends Wt{constructor(e,t,n=ai,s,r,a,o=ln,c=ln,l,f=rs,p=1){if(f!==rs&&f!==As)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:p};super(d,s,r,a,o,c,f,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new os(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Zs=class extends Wt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var wi=class i extends $t{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,f=c+1,p=e/o,d=t/c,h=[],g=[],m=[],A=[];for(let u=0;u<f;u++){let T=u*d-a;for(let M=0;M<l;M++){let x=M*p-r;g.push(x,-T,0),m.push(0,0,1),A.push(M/o),A.push(1-u/c)}}for(let u=0;u<c;u++)for(let T=0;T<o;T++){let M=T+l*u,x=T+l*(u+1),I=T+1+l*(u+1),b=T+1+l*u;h.push(M,x,b),h.push(x,I,b)}this.setIndex(h),this.setAttribute("position",new gt(g,3)),this.setAttribute("normal",new gt(m,3)),this.setAttribute("uv",new gt(A,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var Qs=class i extends $t{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,f=[],p=new V,d=new V,h=[],g=[],m=[],A=[];for(let u=0;u<=n;u++){let T=[],M=u/n,x=0;u===0&&a===0?x=.5/t:u===n&&c===Math.PI&&(x=-.5/t);for(let I=0;I<=t;I++){let b=I/t;p.x=-e*Math.cos(s+b*r)*Math.sin(a+M*o),p.y=e*Math.cos(a+M*o),p.z=e*Math.sin(s+b*r)*Math.sin(a+M*o),g.push(p.x,p.y,p.z),d.copy(p).normalize(),m.push(d.x,d.y,d.z),A.push(b+x,1-M),T.push(l++)}f.push(T)}for(let u=0;u<n;u++)for(let T=0;T<t;T++){let M=f[u][T+1],x=f[u][T],I=f[u+1][T],b=f[u+1][T+1];(u!==0||a>0)&&h.push(M,x,b),(u!==n-1||c<Math.PI)&&h.push(x,I,b)}this.setIndex(h),this.setAttribute("position",new gt(g,3)),this.setAttribute("normal",new gt(m,3)),this.setAttribute("uv",new gt(A,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var jr=class extends Ei{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ch,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},$r=class extends Ei{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function zr(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Ef(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var _i=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ea=class extends _i{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:sl,endingEnd:sl}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case rl:r=e,o=2*t-n;break;case al:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case rl:a=e,c=2*n-t;break;case al:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let l=(n-t)*.5,f=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=r*f,this._offsetNext=a*f}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,f=this._offsetPrev,p=this._offsetNext,d=this._weightPrev,h=this._weightNext,g=(n-t)/(s-t),m=g*g,A=m*g,u=-d*A+2*d*m-d*g,T=(1+d)*A+(-1.5-2*d)*m+(-.5+d)*g+1,M=(-1-h)*A+(1.5+h)*m+.5*g,x=h*A-h*m;for(let I=0;I!==o;++I)r[I]=u*a[f+I]+T*a[l+I]+M*a[c+I]+x*a[p+I];return r}},ta=class extends _i{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,f=(n-t)/(s-t),p=1-f;for(let d=0;d!==o;++d)r[d]=a[l+d]*p+a[c+d]*f;return r}},na=class extends _i{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},en=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=zr(t,this.TimeBufferType),this.values=zr(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:zr(e.times,Array),values:zr(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new na(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ta(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ea(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ns:t=this.InterpolantFactoryMethodDiscrete;break;case Wr:t=this.InterpolantFactoryMethodLinear;break;case Hr:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ns;case this.InterpolantFactoryMethodLinear:return Wr;case this.InterpolantFactoryMethodSmooth:return Hr}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&Ef(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Hr,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],f=e[o+1];if(l!==f&&(o!==1||l!==e[0]))if(s)c=!0;else{let p=o*n,d=p-n,h=p+n;for(let g=0;g!==n;++g){let m=t[p+g];if(m!==t[d+g]||m!==t[h+g]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let p=o*n,d=a*n;for(let h=0;h!==n;++h)t[d+h]=t[p+h]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};en.prototype.ValueTypeName="";en.prototype.TimeBufferType=Float32Array;en.prototype.ValueBufferType=Float32Array;en.prototype.DefaultInterpolation=Wr;var ii=class extends en{constructor(e,t,n){super(e,t,n)}};ii.prototype.ValueTypeName="bool";ii.prototype.ValueBufferType=Array;ii.prototype.DefaultInterpolation=Ns;ii.prototype.InterpolantFactoryMethodLinear=void 0;ii.prototype.InterpolantFactoryMethodSmooth=void 0;var ia=class extends en{constructor(e,t,n,s){super(e,t,n,s)}};ia.prototype.ValueTypeName="color";var sa=class extends en{constructor(e,t,n,s){super(e,t,n,s)}};sa.prototype.ValueTypeName="number";var ra=class extends _i{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),l=e*o;for(let f=l+o;l!==f;l+=4)kn.slerpFlat(r,0,a,l-o,a,l,c);return r}},Js=class extends en{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new ra(this.times,this.values,this.getValueSize(),e)}};Js.prototype.ValueTypeName="quaternion";Js.prototype.InterpolantFactoryMethodSmooth=void 0;var si=class extends en{constructor(e,t,n){super(e,t,n)}};si.prototype.ValueTypeName="string";si.prototype.ValueBufferType=Array;si.prototype.DefaultInterpolation=Ns;si.prototype.InterpolantFactoryMethodLinear=void 0;si.prototype.InterpolantFactoryMethodSmooth=void 0;var aa=class extends en{constructor(e,t,n,s){super(e,t,n,s)}};aa.prototype.ValueTypeName="vector";var oa=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(f){o++,r===!1&&s.onStart!==void 0&&s.onStart(f,a,o),r=!0},this.itemEnd=function(f){a++,s.onProgress!==void 0&&s.onProgress(f,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(f){s.onError!==void 0&&s.onError(f)},this.resolveURL=function(f){return c?c(f):f},this.setURLModifier=function(f){return c=f,this},this.addHandler=function(f,p){return l.push(f,p),this},this.removeHandler=function(f){let p=l.indexOf(f);return p!==-1&&l.splice(p,2),this},this.getHandler=function(f){for(let p=0,d=l.length;p<d;p+=2){let h=l[p],g=l[p+1];if(h.global&&(h.lastIndex=0),h.test(f))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Gh=new oa,la=class{constructor(e){this.manager=e!==void 0?e:Gh,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};la.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ks=class extends Nt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new He(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},js=class extends Ks{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Nt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new He(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},il=new mt,Qc=new V,Jc=new V,cl=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Je(512,512),this.mapType=yn,this.map=null,this.mapPass=null,this.matrix=new mt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new us,this._frameExtents=new Je(1,1),this._viewportCount=1,this._viewports=[new dt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;Qc.setFromMatrixPosition(e.matrixWorld),t.position.copy(Qc),Jc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Jc),t.updateMatrixWorld(),il.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(il,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(il)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var $s=class extends Gs{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=f*this.view.offsetY,c=o-f*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},hl=class extends cl{constructor(){super(new $s(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},er=class extends Ks{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Nt.DEFAULT_UP),this.updateMatrix(),this.target=new Nt,this.shadow=new hl}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var ca=class extends Ut{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Il="\\[\\]\\.:\\/",Tf=new RegExp("["+Il+"]","g"),Pl="[^"+Il+"]",wf="[^"+Il.replace("\\.","")+"]",_f=/((?:WC+[\/:])*)/.source.replace("WC",Pl),Cf=/(WCOD+)?/.source.replace("WCOD",wf),Rf=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Pl),If=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Pl),Pf=new RegExp("^"+_f+Cf+Rf+If+"$"),Lf=["material","materials","bones","map"],ul=class{constructor(e,t,n){let s=n||rt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},rt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Tf,"")}static parseTrackName(e){let t=Pf.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Lf.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let f=0;f<e.length;f++)if(e[f].name===l){l=f;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};rt.Composite=ul;rt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};rt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};rt.prototype.GetterByBindingType=[rt.prototype._getValue_direct,rt.prototype._getValue_array,rt.prototype._getValue_arrayElement,rt.prototype._getValue_toArray];rt.prototype.SetterByBindingTypeAndVersioning=[[rt.prototype._setValue_direct,rt.prototype._setValue_direct_setNeedsUpdate,rt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[rt.prototype._setValue_array,rt.prototype._setValue_array_setNeedsUpdate,rt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[rt.prototype._setValue_arrayElement,rt.prototype._setValue_arrayElement_setNeedsUpdate,rt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[rt.prototype._setValue_fromArray,rt.prototype._setValue_fromArray_setNeedsUpdate,rt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Q0=new Float32Array(1);function Ll(i,e,t,n){let s=Df(n);switch(t){case bl:return i*e;case El:return i*e/s.components*s.byteLength;case Ea:return i*e/s.components*s.byteLength;case Tl:return i*e*2/s.components*s.byteLength;case Ta:return i*e*2/s.components*s.byteLength;case Sl:return i*e*3/s.components*s.byteLength;case cn:return i*e*4/s.components*s.byteLength;case wa:return i*e*4/s.components*s.byteLength;case ir:case sr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case rr:case ar:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ca:case Ia:return Math.max(i,16)*Math.max(e,8)/4;case _a:case Ra:return Math.max(i,8)*Math.max(e,8)/2;case Pa:case La:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Da:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ua:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Na:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Ba:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Fa:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Oa:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case za:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Ha:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case ka:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Va:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Ga:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Wa:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Xa:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Ya:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case qa:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Za:case Qa:case Ja:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Ka:case ja:return Math.ceil(i/4)*Math.ceil(e/4)*8;case $a:case eo:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Df(i){switch(i){case yn:case xl:return{byteLength:1,components:1};case fs:case vl:case ds:return{byteLength:2,components:1};case ba:case Sa:return{byteLength:2,components:4};case ai:case Ma:case wn:return{byteLength:4,components:1};case yl:case Ml:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:ha}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=ha);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function du(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Uf(i){let e=new WeakMap;function t(o,c){let l=o.array,f=o.usage,p=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,f),o.onUploadCallback();let h;if(l instanceof Float32Array)h=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)h=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?h=i.HALF_FLOAT:h=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)h=i.SHORT;else if(l instanceof Uint32Array)h=i.UNSIGNED_INT;else if(l instanceof Int32Array)h=i.INT;else if(l instanceof Int8Array)h=i.BYTE;else if(l instanceof Uint8Array)h=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)h=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:h,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:p}}function n(o,c,l){let f=c.array,p=c.updateRanges;if(i.bindBuffer(l,o),p.length===0)i.bufferSubData(l,0,f);else{p.sort((h,g)=>h.start-g.start);let d=0;for(let h=1;h<p.length;h++){let g=p[d],m=p[h];m.start<=g.start+g.count+1?g.count=Math.max(g.count,m.start+m.count-g.start):(++d,p[d]=m)}p.length=d+1;for(let h=0,g=p.length;h<g;h++){let m=p[h];i.bufferSubData(l,m.start*f.BYTES_PER_ELEMENT,f,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=e.get(o);c&&(i.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let f=e.get(o);(!f||f.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var Nf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Bf=`#ifdef USE_ALPHAHASH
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
#endif`,Ff=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Of=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,zf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Hf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,kf=`#ifdef USE_AOMAP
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
#endif`,Vf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Gf=`#ifdef USE_BATCHING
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
#endif`,Wf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Xf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Yf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,qf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Zf=`#ifdef USE_IRIDESCENCE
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
#endif`,Qf=`#ifdef USE_BUMPMAP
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
#endif`,Jf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Kf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,jf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,$f=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ed=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,td=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,nd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,id=`#if defined( USE_COLOR_ALPHA )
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
#endif`,sd=`#define PI 3.141592653589793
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
} // validated`,rd=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,ad=`vec3 transformedNormal = objectNormal;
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
#endif`,od=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ld=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,cd=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,hd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ud="gl_FragColor = linearToOutputTexel( gl_FragColor );",fd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,dd=`#ifdef USE_ENVMAP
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
#endif`,pd=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Ad=`#ifdef USE_ENVMAP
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
#endif`,md=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,gd=`#ifdef USE_ENVMAP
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
#endif`,xd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,vd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,yd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Md=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,bd=`#ifdef USE_GRADIENTMAP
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
}`,Sd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ed=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Td=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,wd=`uniform bool receiveShadow;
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
#endif`,_d=`#ifdef USE_ENVMAP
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
#endif`,Cd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Rd=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Id=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Pd=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ld=`PhysicalMaterial material;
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
#endif`,Dd=`struct PhysicalMaterial {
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
}`,Ud=`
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
#endif`,Nd=`#if defined( RE_IndirectDiffuse )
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
#endif`,Bd=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Fd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Od=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,zd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Hd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,kd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Vd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Gd=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Wd=`#if defined( USE_POINTS_UV )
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
#endif`,Xd=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Yd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,qd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Zd=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Qd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Jd=`#ifdef USE_MORPHTARGETS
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
#endif`,Kd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,jd=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,$d=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,ep=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,tp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,np=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,ip=`#ifdef USE_NORMALMAP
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
#endif`,sp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,rp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,ap=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,op=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,lp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,cp=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,hp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,up=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,fp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,pp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Ap=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,mp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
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
#endif`,gp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,xp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,vp=`float getShadowMask() {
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
}`,yp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Mp=`#ifdef USE_SKINNING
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
#endif`,bp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Sp=`#ifdef USE_SKINNING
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
#endif`,Ep=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Tp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,wp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,_p=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Cp=`#ifdef USE_TRANSMISSION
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
#endif`,Rp=`#ifdef USE_TRANSMISSION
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
#endif`,Ip=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Pp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Lp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Dp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Up=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Np=`uniform sampler2D t2D;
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
}`,Bp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Fp=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Op=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,zp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hp=`#include <common>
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
}`,kp=`#if DEPTH_PACKING == 3200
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Vp=`#define DISTANCE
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
}`,Gp=`#define DISTANCE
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
}`,Wp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Xp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yp=`uniform float scale;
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
}`,qp=`uniform vec3 diffuse;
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
}`,Zp=`#include <common>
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
}`,Qp=`uniform vec3 diffuse;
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
}`,Jp=`#define LAMBERT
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
}`,Kp=`#define LAMBERT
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
}`,jp=`#define MATCAP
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
}`,$p=`#define MATCAP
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
}`,eA=`#define NORMAL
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
}`,tA=`#define NORMAL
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
}`,nA=`#define PHONG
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
}`,iA=`#define PHONG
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
}`,sA=`#define STANDARD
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
}`,rA=`#define STANDARD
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
}`,aA=`#define TOON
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
}`,oA=`#define TOON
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
}`,lA=`uniform float size;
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
}`,cA=`uniform vec3 diffuse;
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
}`,hA=`#include <common>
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
}`,uA=`uniform vec3 color;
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
}`,fA=`uniform float rotation;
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
}`,dA=`uniform vec3 diffuse;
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
}`,ke={alphahash_fragment:Nf,alphahash_pars_fragment:Bf,alphamap_fragment:Ff,alphamap_pars_fragment:Of,alphatest_fragment:zf,alphatest_pars_fragment:Hf,aomap_fragment:kf,aomap_pars_fragment:Vf,batching_pars_vertex:Gf,batching_vertex:Wf,begin_vertex:Xf,beginnormal_vertex:Yf,bsdfs:qf,iridescence_fragment:Zf,bumpmap_pars_fragment:Qf,clipping_planes_fragment:Jf,clipping_planes_pars_fragment:Kf,clipping_planes_pars_vertex:jf,clipping_planes_vertex:$f,color_fragment:ed,color_pars_fragment:td,color_pars_vertex:nd,color_vertex:id,common:sd,cube_uv_reflection_fragment:rd,defaultnormal_vertex:ad,displacementmap_pars_vertex:od,displacementmap_vertex:ld,emissivemap_fragment:cd,emissivemap_pars_fragment:hd,colorspace_fragment:ud,colorspace_pars_fragment:fd,envmap_fragment:dd,envmap_common_pars_fragment:pd,envmap_pars_fragment:Ad,envmap_pars_vertex:md,envmap_physical_pars_fragment:_d,envmap_vertex:gd,fog_vertex:xd,fog_pars_vertex:vd,fog_fragment:yd,fog_pars_fragment:Md,gradientmap_pars_fragment:bd,lightmap_pars_fragment:Sd,lights_lambert_fragment:Ed,lights_lambert_pars_fragment:Td,lights_pars_begin:wd,lights_toon_fragment:Cd,lights_toon_pars_fragment:Rd,lights_phong_fragment:Id,lights_phong_pars_fragment:Pd,lights_physical_fragment:Ld,lights_physical_pars_fragment:Dd,lights_fragment_begin:Ud,lights_fragment_maps:Nd,lights_fragment_end:Bd,logdepthbuf_fragment:Fd,logdepthbuf_pars_fragment:Od,logdepthbuf_pars_vertex:zd,logdepthbuf_vertex:Hd,map_fragment:kd,map_pars_fragment:Vd,map_particle_fragment:Gd,map_particle_pars_fragment:Wd,metalnessmap_fragment:Xd,metalnessmap_pars_fragment:Yd,morphinstance_vertex:qd,morphcolor_vertex:Zd,morphnormal_vertex:Qd,morphtarget_pars_vertex:Jd,morphtarget_vertex:Kd,normal_fragment_begin:jd,normal_fragment_maps:$d,normal_pars_fragment:ep,normal_pars_vertex:tp,normal_vertex:np,normalmap_pars_fragment:ip,clearcoat_normal_fragment_begin:sp,clearcoat_normal_fragment_maps:rp,clearcoat_pars_fragment:ap,iridescence_pars_fragment:op,opaque_fragment:lp,packing:cp,premultiplied_alpha_fragment:hp,project_vertex:up,dithering_fragment:fp,dithering_pars_fragment:dp,roughnessmap_fragment:pp,roughnessmap_pars_fragment:Ap,shadowmap_pars_fragment:mp,shadowmap_pars_vertex:gp,shadowmap_vertex:xp,shadowmask_pars_fragment:vp,skinbase_vertex:yp,skinning_pars_vertex:Mp,skinning_vertex:bp,skinnormal_vertex:Sp,specularmap_fragment:Ep,specularmap_pars_fragment:Tp,tonemapping_fragment:wp,tonemapping_pars_fragment:_p,transmission_fragment:Cp,transmission_pars_fragment:Rp,uv_pars_fragment:Ip,uv_pars_vertex:Pp,uv_vertex:Lp,worldpos_vertex:Dp,background_vert:Up,background_frag:Np,backgroundCube_vert:Bp,backgroundCube_frag:Fp,cube_vert:Op,cube_frag:zp,depth_vert:Hp,depth_frag:kp,distanceRGBA_vert:Vp,distanceRGBA_frag:Gp,equirect_vert:Wp,equirect_frag:Xp,linedashed_vert:Yp,linedashed_frag:qp,meshbasic_vert:Zp,meshbasic_frag:Qp,meshlambert_vert:Jp,meshlambert_frag:Kp,meshmatcap_vert:jp,meshmatcap_frag:$p,meshnormal_vert:eA,meshnormal_frag:tA,meshphong_vert:nA,meshphong_frag:iA,meshphysical_vert:sA,meshphysical_frag:rA,meshtoon_vert:aA,meshtoon_frag:oA,points_vert:lA,points_frag:cA,shadow_vert:hA,shadow_frag:uA,sprite_vert:fA,sprite_frag:dA},de={common:{diffuse:{value:new He(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Oe}},envmap:{envMap:{value:null},envMapRotation:{value:new Oe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Oe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Oe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Oe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Oe},normalScale:{value:new Je(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Oe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Oe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Oe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Oe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new He(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new He(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0},uvTransform:{value:new Oe}},sprite:{diffuse:{value:new He(16777215)},opacity:{value:1},center:{value:new Je(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}}},_n={basic:{uniforms:Bt([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.fog]),vertexShader:ke.meshbasic_vert,fragmentShader:ke.meshbasic_frag},lambert:{uniforms:Bt([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.fog,de.lights,{emissive:{value:new He(0)}}]),vertexShader:ke.meshlambert_vert,fragmentShader:ke.meshlambert_frag},phong:{uniforms:Bt([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.fog,de.lights,{emissive:{value:new He(0)},specular:{value:new He(1118481)},shininess:{value:30}}]),vertexShader:ke.meshphong_vert,fragmentShader:ke.meshphong_frag},standard:{uniforms:Bt([de.common,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.roughnessmap,de.metalnessmap,de.fog,de.lights,{emissive:{value:new He(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ke.meshphysical_vert,fragmentShader:ke.meshphysical_frag},toon:{uniforms:Bt([de.common,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.gradientmap,de.fog,de.lights,{emissive:{value:new He(0)}}]),vertexShader:ke.meshtoon_vert,fragmentShader:ke.meshtoon_frag},matcap:{uniforms:Bt([de.common,de.bumpmap,de.normalmap,de.displacementmap,de.fog,{matcap:{value:null}}]),vertexShader:ke.meshmatcap_vert,fragmentShader:ke.meshmatcap_frag},points:{uniforms:Bt([de.points,de.fog]),vertexShader:ke.points_vert,fragmentShader:ke.points_frag},dashed:{uniforms:Bt([de.common,de.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ke.linedashed_vert,fragmentShader:ke.linedashed_frag},depth:{uniforms:Bt([de.common,de.displacementmap]),vertexShader:ke.depth_vert,fragmentShader:ke.depth_frag},normal:{uniforms:Bt([de.common,de.bumpmap,de.normalmap,de.displacementmap,{opacity:{value:1}}]),vertexShader:ke.meshnormal_vert,fragmentShader:ke.meshnormal_frag},sprite:{uniforms:Bt([de.sprite,de.fog]),vertexShader:ke.sprite_vert,fragmentShader:ke.sprite_frag},background:{uniforms:{uvTransform:{value:new Oe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ke.background_vert,fragmentShader:ke.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Oe}},vertexShader:ke.backgroundCube_vert,fragmentShader:ke.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ke.cube_vert,fragmentShader:ke.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ke.equirect_vert,fragmentShader:ke.equirect_frag},distanceRGBA:{uniforms:Bt([de.common,de.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ke.distanceRGBA_vert,fragmentShader:ke.distanceRGBA_frag},shadow:{uniforms:Bt([de.lights,de.fog,{color:{value:new He(0)},opacity:{value:1}}]),vertexShader:ke.shadow_vert,fragmentShader:ke.shadow_frag}};_n.physical={uniforms:Bt([_n.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Oe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Oe},clearcoatNormalScale:{value:new Je(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Oe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Oe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Oe},sheen:{value:0},sheenColor:{value:new He(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Oe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Oe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Oe},transmissionSamplerSize:{value:new Je},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Oe},attenuationDistance:{value:0},attenuationColor:{value:new He(0)},specularColor:{value:new He(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Oe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Oe},anisotropyVector:{value:new Je},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Oe}}]),vertexShader:ke.meshphysical_vert,fragmentShader:ke.meshphysical_frag};var no={r:0,b:0,g:0},Li=new En,pA=new mt;function AA(i,e,t,n,s,r,a){let o=new He(0),c=r===!0?0:1,l,f,p=null,d=0,h=null;function g(M){let x=M.isScene===!0?M.background:null;return x&&x.isTexture&&(x=(M.backgroundBlurriness>0?t:e).get(x)),x}function m(M){let x=!1,I=g(M);I===null?u(o,c):I&&I.isColor&&(u(I,1),x=!0);let b=i.xr.getEnvironmentBlendMode();b==="additive"?n.buffers.color.setClear(0,0,0,1,a):b==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function A(M,x){let I=g(x);I&&(I.isCubeTexture||I.mapping===tr)?(f===void 0&&(f=new wt(new cs(1,1,1),new vn({name:"BackgroundCubeMaterial",uniforms:Pi(_n.backgroundCube.uniforms),vertexShader:_n.backgroundCube.vertexShader,fragmentShader:_n.backgroundCube.fragmentShader,side:Pt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),f.geometry.deleteAttribute("normal"),f.geometry.deleteAttribute("uv"),f.onBeforeRender=function(b,R,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(f.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(f)),Li.copy(x.backgroundRotation),Li.x*=-1,Li.y*=-1,Li.z*=-1,I.isCubeTexture&&I.isRenderTargetTexture===!1&&(Li.y*=-1,Li.z*=-1),f.material.uniforms.envMap.value=I,f.material.uniforms.flipEnvMap.value=I.isCubeTexture&&I.isRenderTargetTexture===!1?-1:1,f.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,f.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,f.material.uniforms.backgroundRotation.value.setFromMatrix4(pA.makeRotationFromEuler(Li)),f.material.toneMapped=Ze.getTransfer(I.colorSpace)!==Ke,(p!==I||d!==I.version||h!==i.toneMapping)&&(f.material.needsUpdate=!0,p=I,d=I.version,h=i.toneMapping),f.layers.enableAll(),M.unshift(f,f.geometry,f.material,0,0,null)):I&&I.isTexture&&(l===void 0&&(l=new wt(new wi(2,2),new vn({name:"BackgroundMaterial",uniforms:Pi(_n.background.uniforms),vertexShader:_n.background.vertexShader,fragmentShader:_n.background.fragmentShader,side:zn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=I,l.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,l.material.toneMapped=Ze.getTransfer(I.colorSpace)!==Ke,I.matrixAutoUpdate===!0&&I.updateMatrix(),l.material.uniforms.uvTransform.value.copy(I.matrix),(p!==I||d!==I.version||h!==i.toneMapping)&&(l.material.needsUpdate=!0,p=I,d=I.version,h=i.toneMapping),l.layers.enableAll(),M.unshift(l,l.geometry,l.material,0,0,null))}function u(M,x){M.getRGB(no,Rl(i)),n.buffers.color.setClear(no.r,no.g,no.b,x,a)}function T(){f!==void 0&&(f.geometry.dispose(),f.material.dispose(),f=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(M,x=1){o.set(M),c=x,u(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(M){c=M,u(o,c)},render:m,addToRenderList:A,dispose:T}}function mA(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(y,E,_,L,N){let k=!1,B=p(L,_,E);r!==B&&(r=B,l(r.object)),k=h(y,L,_,N),k&&g(y,L,_,N),N!==null&&e.update(N,i.ELEMENT_ARRAY_BUFFER),(k||a)&&(a=!1,x(y,E,_,L),N!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(N).buffer))}function c(){return i.createVertexArray()}function l(y){return i.bindVertexArray(y)}function f(y){return i.deleteVertexArray(y)}function p(y,E,_){let L=_.wireframe===!0,N=n[y.id];N===void 0&&(N={},n[y.id]=N);let k=N[E.id];k===void 0&&(k={},N[E.id]=k);let B=k[L];return B===void 0&&(B=d(c()),k[L]=B),B}function d(y){let E=[],_=[],L=[];for(let N=0;N<t;N++)E[N]=0,_[N]=0,L[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:E,enabledAttributes:_,attributeDivisors:L,object:y,attributes:{},index:null}}function h(y,E,_,L){let N=r.attributes,k=E.attributes,B=0,ee=_.getAttributes();for(let H in ee)if(ee[H].location>=0){let he=N[H],ye=k[H];if(ye===void 0&&(H==="instanceMatrix"&&y.instanceMatrix&&(ye=y.instanceMatrix),H==="instanceColor"&&y.instanceColor&&(ye=y.instanceColor)),he===void 0||he.attribute!==ye||ye&&he.data!==ye.data)return!0;B++}return r.attributesNum!==B||r.index!==L}function g(y,E,_,L){let N={},k=E.attributes,B=0,ee=_.getAttributes();for(let H in ee)if(ee[H].location>=0){let he=k[H];he===void 0&&(H==="instanceMatrix"&&y.instanceMatrix&&(he=y.instanceMatrix),H==="instanceColor"&&y.instanceColor&&(he=y.instanceColor));let ye={};ye.attribute=he,he&&he.data&&(ye.data=he.data),N[H]=ye,B++}r.attributes=N,r.attributesNum=B,r.index=L}function m(){let y=r.newAttributes;for(let E=0,_=y.length;E<_;E++)y[E]=0}function A(y){u(y,0)}function u(y,E){let _=r.newAttributes,L=r.enabledAttributes,N=r.attributeDivisors;_[y]=1,L[y]===0&&(i.enableVertexAttribArray(y),L[y]=1),N[y]!==E&&(i.vertexAttribDivisor(y,E),N[y]=E)}function T(){let y=r.newAttributes,E=r.enabledAttributes;for(let _=0,L=E.length;_<L;_++)E[_]!==y[_]&&(i.disableVertexAttribArray(_),E[_]=0)}function M(y,E,_,L,N,k,B){B===!0?i.vertexAttribIPointer(y,E,_,N,k):i.vertexAttribPointer(y,E,_,L,N,k)}function x(y,E,_,L){m();let N=L.attributes,k=_.getAttributes(),B=E.defaultAttributeValues;for(let ee in k){let H=k[ee];if(H.location>=0){let le=N[ee];if(le===void 0&&(ee==="instanceMatrix"&&y.instanceMatrix&&(le=y.instanceMatrix),ee==="instanceColor"&&y.instanceColor&&(le=y.instanceColor)),le!==void 0){let he=le.normalized,ye=le.itemSize,Le=e.get(le);if(Le===void 0)continue;let we=Le.buffer,ze=Le.type,Ve=Le.bytesPerElement,Z=ze===i.INT||ze===i.UNSIGNED_INT||le.gpuType===Ma;if(le.isInterleavedBufferAttribute){let te=le.data,me=te.stride,De=le.offset;if(te.isInstancedInterleavedBuffer){for(let _e=0;_e<H.locationSize;_e++)u(H.location+_e,te.meshPerAttribute);y.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=te.meshPerAttribute*te.count)}else for(let _e=0;_e<H.locationSize;_e++)A(H.location+_e);i.bindBuffer(i.ARRAY_BUFFER,we);for(let _e=0;_e<H.locationSize;_e++)M(H.location+_e,ye/H.locationSize,ze,he,me*Ve,(De+ye/H.locationSize*_e)*Ve,Z)}else{if(le.isInstancedBufferAttribute){for(let te=0;te<H.locationSize;te++)u(H.location+te,le.meshPerAttribute);y.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=le.meshPerAttribute*le.count)}else for(let te=0;te<H.locationSize;te++)A(H.location+te);i.bindBuffer(i.ARRAY_BUFFER,we);for(let te=0;te<H.locationSize;te++)M(H.location+te,ye/H.locationSize,ze,he,ye*Ve,ye/H.locationSize*te*Ve,Z)}}else if(B!==void 0){let he=B[ee];if(he!==void 0)switch(he.length){case 2:i.vertexAttrib2fv(H.location,he);break;case 3:i.vertexAttrib3fv(H.location,he);break;case 4:i.vertexAttrib4fv(H.location,he);break;default:i.vertexAttrib1fv(H.location,he)}}}}T()}function I(){C();for(let y in n){let E=n[y];for(let _ in E){let L=E[_];for(let N in L)f(L[N].object),delete L[N];delete E[_]}delete n[y]}}function b(y){if(n[y.id]===void 0)return;let E=n[y.id];for(let _ in E){let L=E[_];for(let N in L)f(L[N].object),delete L[N];delete E[_]}delete n[y.id]}function R(y){for(let E in n){let _=n[E];if(_[y.id]===void 0)continue;let L=_[y.id];for(let N in L)f(L[N].object),delete L[N];delete _[y.id]}}function C(){v(),a=!0,r!==s&&(r=s,l(r.object))}function v(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:C,resetDefaultState:v,dispose:I,releaseStatesOfGeometry:b,releaseStatesOfProgram:R,initAttributes:m,enableAttribute:A,disableUnusedAttributes:T}}function gA(i,e,t){let n;function s(l){n=l}function r(l,f){i.drawArrays(n,l,f),t.update(f,n,1)}function a(l,f,p){p!==0&&(i.drawArraysInstanced(n,l,f,p),t.update(f,n,p))}function o(l,f,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,f,0,p);let h=0;for(let g=0;g<p;g++)h+=f[g];t.update(h,n,1)}function c(l,f,p,d){if(p===0)return;let h=e.get("WEBGL_multi_draw");if(h===null)for(let g=0;g<l.length;g++)a(l[g],f[g],d[g]);else{h.multiDrawArraysInstancedWEBGL(n,l,0,f,0,d,0,p);let g=0;for(let m=0;m<p;m++)g+=f[m]*d[m];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function xA(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let R=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(R){return!(R!==cn&&n.convert(R)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){let C=R===ds&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(R!==yn&&n.convert(R)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==wn&&!C)}function c(R){if(R==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",f=c(l);f!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",f,"instead."),l=f);let p=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),h=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_TEXTURE_SIZE),A=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),u=i.getParameter(i.MAX_VERTEX_ATTRIBS),T=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),I=g>0,b=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:p,reversedDepthBuffer:d,maxTextures:h,maxVertexTextures:g,maxTextureSize:m,maxCubemapSize:A,maxAttributes:u,maxVertexUniforms:T,maxVaryings:M,maxFragmentUniforms:x,vertexTextures:I,maxSamples:b}}function vA(i){let e=this,t=null,n=0,s=!1,r=!1,a=new bn,o=new Oe,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(p,d){let h=p.length!==0||d||n!==0||s;return s=d,n=p.length,h},this.beginShadows=function(){r=!0,f(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(p,d){t=f(p,d,0)},this.setState=function(p,d,h){let g=p.clippingPlanes,m=p.clipIntersection,A=p.clipShadows,u=i.get(p);if(!s||g===null||g.length===0||r&&!A)r?f(null):l();else{let T=r?0:n,M=T*4,x=u.clippingState||null;c.value=x,x=f(g,d,M,h);for(let I=0;I!==M;++I)x[I]=t[I];u.clippingState=x,this.numIntersection=m?this.numPlanes:0,this.numPlanes+=T}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function f(p,d,h,g){let m=p!==null?p.length:0,A=null;if(m!==0){if(A=c.value,g!==!0||A===null){let u=h+m*4,T=d.matrixWorldInverse;o.getNormalMatrix(T),(A===null||A.length<u)&&(A=new Float32Array(u));for(let M=0,x=h;M!==m;++M,x+=4)a.copy(p[M]).applyMatrix4(T,o),a.normal.toArray(A,x),A[x+3]=a.constant}c.value=A,c.needsUpdate=!0}return e.numPlanes=m,e.numIntersection=0,A}}function yA(i){let e=new WeakMap;function t(a,o){return o===xa?a.mapping=Ri:o===va&&(a.mapping=Ii),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===xa||o===va)if(e.has(a)){let c=e.get(a).texture;return t(c,a.mapping)}else{let c=a.image;if(c&&c.height>0){let l=new Kr(c.height);return l.fromEquirectangularTexture(i,a),e.set(a,l),a.addEventListener("dispose",s),t(l.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let c=e.get(o);c!==void 0&&(e.delete(o),c.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var gs=4,Wh=[.125,.215,.35,.446,.526,.582],Ni=20,Dl=new $s,Xh=new He,Ul=null,Nl=0,Bl=0,Fl=!1,Ui=(1+Math.sqrt(5))/2,ms=1/Ui,Yh=[new V(-Ui,ms,0),new V(Ui,ms,0),new V(-ms,0,Ui),new V(ms,0,Ui),new V(0,Ui,-ms),new V(0,Ui,ms),new V(-1,1,-1),new V(1,1,-1),new V(-1,1,1),new V(1,1,1)],MA=new V,ro=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=MA}=r;Ul=this._renderer.getRenderTarget(),Nl=this._renderer.getActiveCubeFace(),Bl=this._renderer.getActiveMipmapLevel(),Fl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,s,c,o),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Qh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Zh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Ul,Nl,Bl),this._renderer.xr.enabled=Fl,e.scissorTest=!1,io(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ri||e.mapping===Ii?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ul=this._renderer.getRenderTarget(),Nl=this._renderer.getActiveCubeFace(),Bl=this._renderer.getActiveMipmapLevel(),Fl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:gn,minFilter:gn,generateMipmaps:!1,type:ds,format:cn,colorSpace:Si,depthBuffer:!1},s=qh(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=qh(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=bA(r)),this._blurMaterial=SA(r,e,t)}return s}_compileMaterial(e){let t=new wt(this._lodPlanes[0],e);this._renderer.compile(t,Dl)}_sceneToCubeUV(e,t,n,s,r){let c=new Ut(90,1,t,n),l=[1,-1,1,1,1,1],f=[1,1,1,-1,-1,-1],p=this._renderer,d=p.autoClear,h=p.toneMapping;p.getClearColor(Xh),p.toneMapping=Gn,p.autoClear=!1,p.state.buffers.depth.getReversed()&&(p.setRenderTarget(s),p.clearDepth(),p.setRenderTarget(null));let m=new xn({name:"PMREM.Background",side:Pt,depthWrite:!1,depthTest:!1}),A=new wt(new cs,m),u=!1,T=e.background;T?T.isColor&&(m.color.copy(T),e.background=null,u=!0):(m.color.copy(Xh),u=!0);for(let M=0;M<6;M++){let x=M%3;x===0?(c.up.set(0,l[M],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+f[M],r.y,r.z)):x===1?(c.up.set(0,0,l[M]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+f[M],r.z)):(c.up.set(0,l[M],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+f[M]));let I=this._cubeSize;io(s,x*I,M>2?I:0,I,I),p.setRenderTarget(s),u&&p.render(A,c),p.render(e,c)}A.geometry.dispose(),A.material.dispose(),p.toneMapping=h,p.autoClear=d,e.background=T}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===Ri||e.mapping===Ii;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Qh()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Zh());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new wt(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;let c=this._cubeSize;io(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(a,Dl)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Yh[(s-r-1)%Yh.length];this._blur(e,r-1,r,a,o)}t.autoClear=n}_blur(e,t,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){let c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let f=3,p=new wt(this._lodPlanes[s],l),d=l.uniforms,h=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*h):2*Math.PI/(2*Ni-1),m=r/g,A=isFinite(r)?1+Math.floor(f*m):Ni;A>Ni&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${A} samples when the maximum is set to ${Ni}`);let u=[],T=0;for(let R=0;R<Ni;++R){let C=R/m,v=Math.exp(-C*C/2);u.push(v),R===0?T+=v:R<A&&(T+=2*v)}for(let R=0;R<u.length;R++)u[R]=u[R]/T;d.envMap.value=e.texture,d.samples.value=A,d.weights.value=u,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:M}=this;d.dTheta.value=g,d.mipInt.value=M-n;let x=this._sizeLods[s],I=3*x*(s>M-gs?s-M+gs:0),b=4*(this._cubeSize-x);io(t,I,b,3*x,2*x),c.setRenderTarget(t),c.render(p,Dl)}};function bA(i){let e=[],t=[],n=[],s=i,r=i-gs+1+Wh.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);t.push(o);let c=1/o;a>i-gs?c=Wh[a-i+gs-1]:a===0&&(c=0),n.push(c);let l=1/(o-2),f=-l,p=1+l,d=[f,f,p,f,p,p,f,f,p,p,f,p],h=6,g=6,m=3,A=2,u=1,T=new Float32Array(m*g*h),M=new Float32Array(A*g*h),x=new Float32Array(u*g*h);for(let b=0;b<h;b++){let R=b%3*2/3-1,C=b>2?0:-1,v=[R,C,0,R+2/3,C,0,R+2/3,C+1,0,R,C,0,R+2/3,C+1,0,R,C+1,0];T.set(v,m*g*b),M.set(d,A*g*b);let y=[b,b,b,b,b,b];x.set(y,u*g*b)}let I=new $t;I.setAttribute("position",new jt(T,m)),I.setAttribute("uv",new jt(M,A)),I.setAttribute("faceIndex",new jt(x,u)),e.push(I),s>gs&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function qh(i,e,t){let n=new Sn(i,e,t);return n.texture.mapping=tr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function io(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function SA(i,e,t){let n=new Float32Array(Ni),s=new V(0,1,0);return new vn({name:"SphericalGaussianBlur",defines:{n:Ni,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:ql(),fragmentShader:`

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
		`,blending:Vn,depthTest:!1,depthWrite:!1})}function Zh(){return new vn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ql(),fragmentShader:`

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
		`,blending:Vn,depthTest:!1,depthWrite:!1})}function Qh(){return new vn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ql(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Vn,depthTest:!1,depthWrite:!1})}function ql(){return`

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
	`}function EA(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){let c=o.mapping,l=c===xa||c===va,f=c===Ri||c===Ii;if(l||f){let p=e.get(o),d=p!==void 0?p.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return t===null&&(t=new ro(i)),p=l?t.fromEquirectangular(o,p):t.fromCubemap(o,p),p.texture.pmremVersion=o.pmremVersion,e.set(o,p),p.texture;if(p!==void 0)return p.texture;{let h=o.image;return l&&h&&h.height>0||f&&h&&s(h)?(t===null&&(t=new ro(i)),p=l?t.fromEquirectangular(o):t.fromCubemap(o),p.texture.pmremVersion=o.pmremVersion,e.set(o,p),o.addEventListener("dispose",r),p.texture):null}}}return o}function s(o){let c=0,l=6;for(let f=0;f<l;f++)o[f]!==void 0&&c++;return c===l}function r(o){let c=o.target;c.removeEventListener("dispose",r);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function TA(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&as("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function wA(i,e,t,n){let s={},r=new WeakMap;function a(p){let d=p.target;d.index!==null&&e.remove(d.index);for(let g in d.attributes)e.remove(d.attributes[g]);d.removeEventListener("dispose",a),delete s[d.id];let h=r.get(d);h&&(e.remove(h),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(p,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,t.memory.geometries++),d}function c(p){let d=p.attributes;for(let h in d)e.update(d[h],i.ARRAY_BUFFER)}function l(p){let d=[],h=p.index,g=p.attributes.position,m=0;if(h!==null){let T=h.array;m=h.version;for(let M=0,x=T.length;M<x;M+=3){let I=T[M+0],b=T[M+1],R=T[M+2];d.push(I,b,b,R,R,I)}}else if(g!==void 0){let T=g.array;m=g.version;for(let M=0,x=T.length/3-1;M<x;M+=3){let I=M+0,b=M+1,R=M+2;d.push(I,b,b,R,R,I)}}else return;let A=new(Cl(d)?Vs:ks)(d,1);A.version=m;let u=r.get(p);u&&e.remove(u),r.set(p,A)}function f(p){let d=r.get(p);if(d){let h=p.index;h!==null&&d.version<h.version&&l(p)}else l(p);return r.get(p)}return{get:o,update:c,getWireframeAttribute:f}}function _A(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function c(d,h){i.drawElements(n,h,r,d*a),t.update(h,n,1)}function l(d,h,g){g!==0&&(i.drawElementsInstanced(n,h,r,d*a,g),t.update(h,n,g))}function f(d,h,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,r,d,0,g);let A=0;for(let u=0;u<g;u++)A+=h[u];t.update(A,n,1)}function p(d,h,g,m){if(g===0)return;let A=e.get("WEBGL_multi_draw");if(A===null)for(let u=0;u<d.length;u++)l(d[u]/a,h[u],m[u]);else{A.multiDrawElementsInstancedWEBGL(n,h,0,r,d,0,m,0,g);let u=0;for(let T=0;T<g;T++)u+=h[T]*m[T];t.update(u,n,1)}}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=f,this.renderMultiDrawInstances=p}function CA(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function RA(i,e,t){let n=new WeakMap,s=new dt;function r(a,o,c){let l=a.morphTargetInfluences,f=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,p=f!==void 0?f.length:0,d=n.get(o);if(d===void 0||d.count!==p){let v=function(){R.dispose(),n.delete(o),o.removeEventListener("dispose",v)};d!==void 0&&d.texture.dispose();let h=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,A=o.morphAttributes.position||[],u=o.morphAttributes.normal||[],T=o.morphAttributes.color||[],M=0;h===!0&&(M=1),g===!0&&(M=2),m===!0&&(M=3);let x=o.attributes.position.count*M,I=1;x>e.maxTextureSize&&(I=Math.ceil(x/e.maxTextureSize),x=e.maxTextureSize);let b=new Float32Array(x*I*4*p),R=new zs(b,x,I,p);R.type=wn,R.needsUpdate=!0;let C=M*4;for(let y=0;y<p;y++){let E=A[y],_=u[y],L=T[y],N=x*I*4*y;for(let k=0;k<E.count;k++){let B=k*C;h===!0&&(s.fromBufferAttribute(E,k),b[N+B+0]=s.x,b[N+B+1]=s.y,b[N+B+2]=s.z,b[N+B+3]=0),g===!0&&(s.fromBufferAttribute(_,k),b[N+B+4]=s.x,b[N+B+5]=s.y,b[N+B+6]=s.z,b[N+B+7]=0),m===!0&&(s.fromBufferAttribute(L,k),b[N+B+8]=s.x,b[N+B+9]=s.y,b[N+B+10]=s.z,b[N+B+11]=L.itemSize===4?s.w:1)}}d={count:p,texture:R,size:new Je(x,I)},n.set(o,d),o.addEventListener("dispose",v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let h=0;for(let m=0;m<l.length;m++)h+=l[m];let g=o.morphTargetsRelative?1:1-h;c.getUniforms().setValue(i,"morphTargetBaseInfluence",g),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function IA(i,e,t,n){let s=new WeakMap;function r(c){let l=n.render.frame,f=c.geometry,p=e.get(c,f);if(s.get(p)!==l&&(e.update(p),s.set(p,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),s.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let d=c.skeleton;s.get(d)!==l&&(d.update(),s.set(d,l))}return p}function a(){s=new WeakMap}function o(c){let l=c.target;l.removeEventListener("dispose",o),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:a}}var pu=new Wt,Jh=new qs(1,1),Au=new zs,mu=new Zr,gu=new Ws,Kh=[],jh=[],$h=new Float32Array(16),eu=new Float32Array(9),tu=new Float32Array(4);function vs(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Kh[s];if(r===void 0&&(r=new Float32Array(s),Kh[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Mt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function bt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function oo(i,e){let t=jh[e];t===void 0&&(t=new Int32Array(e),jh[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function PA(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function LA(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;i.uniform2fv(this.addr,e),bt(t,e)}}function DA(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Mt(t,e))return;i.uniform3fv(this.addr,e),bt(t,e)}}function UA(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;i.uniform4fv(this.addr,e),bt(t,e)}}function NA(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Mt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),bt(t,e)}else{if(Mt(t,n))return;tu.set(n),i.uniformMatrix2fv(this.addr,!1,tu),bt(t,n)}}function BA(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Mt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),bt(t,e)}else{if(Mt(t,n))return;eu.set(n),i.uniformMatrix3fv(this.addr,!1,eu),bt(t,n)}}function FA(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Mt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),bt(t,e)}else{if(Mt(t,n))return;$h.set(n),i.uniformMatrix4fv(this.addr,!1,$h),bt(t,n)}}function OA(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function zA(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;i.uniform2iv(this.addr,e),bt(t,e)}}function HA(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Mt(t,e))return;i.uniform3iv(this.addr,e),bt(t,e)}}function kA(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;i.uniform4iv(this.addr,e),bt(t,e)}}function VA(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function GA(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;i.uniform2uiv(this.addr,e),bt(t,e)}}function WA(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Mt(t,e))return;i.uniform3uiv(this.addr,e),bt(t,e)}}function XA(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;i.uniform4uiv(this.addr,e),bt(t,e)}}function YA(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Jh.compareFunction=wl,r=Jh):r=pu,t.setTexture2D(e||r,s)}function qA(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||mu,s)}function ZA(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||gu,s)}function QA(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Au,s)}function JA(i){switch(i){case 5126:return PA;case 35664:return LA;case 35665:return DA;case 35666:return UA;case 35674:return NA;case 35675:return BA;case 35676:return FA;case 5124:case 35670:return OA;case 35667:case 35671:return zA;case 35668:case 35672:return HA;case 35669:case 35673:return kA;case 5125:return VA;case 36294:return GA;case 36295:return WA;case 36296:return XA;case 35678:case 36198:case 36298:case 36306:case 35682:return YA;case 35679:case 36299:case 36307:return qA;case 35680:case 36300:case 36308:case 36293:return ZA;case 36289:case 36303:case 36311:case 36292:return QA}}function KA(i,e){i.uniform1fv(this.addr,e)}function jA(i,e){let t=vs(e,this.size,2);i.uniform2fv(this.addr,t)}function $A(i,e){let t=vs(e,this.size,3);i.uniform3fv(this.addr,t)}function em(i,e){let t=vs(e,this.size,4);i.uniform4fv(this.addr,t)}function tm(i,e){let t=vs(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function nm(i,e){let t=vs(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function im(i,e){let t=vs(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function sm(i,e){i.uniform1iv(this.addr,e)}function rm(i,e){i.uniform2iv(this.addr,e)}function am(i,e){i.uniform3iv(this.addr,e)}function om(i,e){i.uniform4iv(this.addr,e)}function lm(i,e){i.uniform1uiv(this.addr,e)}function cm(i,e){i.uniform2uiv(this.addr,e)}function hm(i,e){i.uniform3uiv(this.addr,e)}function um(i,e){i.uniform4uiv(this.addr,e)}function fm(i,e,t){let n=this.cache,s=e.length,r=oo(t,s);Mt(n,r)||(i.uniform1iv(this.addr,r),bt(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||pu,r[a])}function dm(i,e,t){let n=this.cache,s=e.length,r=oo(t,s);Mt(n,r)||(i.uniform1iv(this.addr,r),bt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||mu,r[a])}function pm(i,e,t){let n=this.cache,s=e.length,r=oo(t,s);Mt(n,r)||(i.uniform1iv(this.addr,r),bt(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||gu,r[a])}function Am(i,e,t){let n=this.cache,s=e.length,r=oo(t,s);Mt(n,r)||(i.uniform1iv(this.addr,r),bt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Au,r[a])}function mm(i){switch(i){case 5126:return KA;case 35664:return jA;case 35665:return $A;case 35666:return em;case 35674:return tm;case 35675:return nm;case 35676:return im;case 5124:case 35670:return sm;case 35667:case 35671:return rm;case 35668:case 35672:return am;case 35669:case 35673:return om;case 5125:return lm;case 36294:return cm;case 36295:return hm;case 36296:return um;case 35678:case 36198:case 36298:case 36306:case 35682:return fm;case 35679:case 36299:case 36307:return dm;case 35680:case 36300:case 36308:case 36293:return pm;case 36289:case 36303:case 36311:case 36292:return Am}}var zl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=JA(t.type)}},Hl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=mm(t.type)}},kl=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},Ol=/(\w+)(\])?(\[|\.)?/g;function nu(i,e){i.seq.push(e),i.map[e.id]=e}function gm(i,e,t){let n=i.name,s=n.length;for(Ol.lastIndex=0;;){let r=Ol.exec(n),a=Ol.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){nu(t,l===void 0?new zl(o,i,e):new Hl(o,i,e));break}else{let p=t.map[o];p===void 0&&(p=new kl(o),nu(t,p)),t=p}}}var xs=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);gm(r,a,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function iu(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var xm=37297,vm=0;function ym(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var su=new Oe;function Mm(i){Ze._getMatrix(su,Ze.workingColorSpace,i);let e=`mat3( ${su.elements.map(t=>t.toFixed(4))} )`;switch(Ze.getTransfer(i)){case Bs:return[e,"LinearTransferOETF"];case Ke:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function ru(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+ym(i.getShaderSource(e),o)}else return r}function bm(i,e){let t=Mm(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function Sm(i,e){let t;switch(e){case yh:t="Linear";break;case Mh:t="Reinhard";break;case bh:t="Cineon";break;case Sh:t="ACESFilmic";break;case Th:t="AgX";break;case wh:t="Neutral";break;case Eh:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var so=new V;function Em(){Ze.getLuminanceCoefficients(so);let i=so.x.toFixed(4),e=so.y.toFixed(4),t=so.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Tm(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(lr).join(`
`)}function wm(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function _m(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function lr(i){return i!==""}function au(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function ou(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Cm=/^[ \t]*#include +<([\w\d./]+)>/gm;function Vl(i){return i.replace(Cm,Im)}var Rm=new Map;function Im(i,e){let t=ke[e];if(t===void 0){let n=Rm.get(e);if(n!==void 0)t=ke[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Vl(t)}var Pm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function lu(i){return i.replace(Pm,Lm)}function Lm(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function cu(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Dm(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===dl?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===$c?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Tn&&(e="SHADOWMAP_TYPE_VSM"),e}function Um(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ri:case Ii:e="ENVMAP_TYPE_CUBE";break;case tr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Nm(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Ii:e="ENVMAP_MODE_REFRACTION";break}return e}function Bm(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case ml:e="ENVMAP_BLENDING_MULTIPLY";break;case xh:e="ENVMAP_BLENDING_MIX";break;case vh:e="ENVMAP_BLENDING_ADD";break}return e}function Fm(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:n,maxMip:t}}function Om(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=Dm(t),l=Um(t),f=Nm(t),p=Bm(t),d=Fm(t),h=Tm(t),g=wm(r),m=s.createProgram(),A,u,T=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(A=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(lr).join(`
`),A.length>0&&(A+=`
`),u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(lr).join(`
`),u.length>0&&(u+=`
`)):(A=[cu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+f:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(lr).join(`
`),u=[cu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+f:"",t.envMap?"#define "+p:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Gn?"#define TONE_MAPPING":"",t.toneMapping!==Gn?ke.tonemapping_pars_fragment:"",t.toneMapping!==Gn?Sm("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ke.colorspace_pars_fragment,bm("linearToOutputTexel",t.outputColorSpace),Em(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(lr).join(`
`)),a=Vl(a),a=au(a,t),a=ou(a,t),o=Vl(o),o=au(o,t),o=ou(o,t),a=lu(a),o=lu(o),t.isRawShaderMaterial!==!0&&(T=`#version 300 es
`,A=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+A,u=["#define varying in",t.glslVersion===_l?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===_l?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);let M=T+A+a,x=T+u+o,I=iu(s,s.VERTEX_SHADER,M),b=iu(s,s.FRAGMENT_SHADER,x);s.attachShader(m,I),s.attachShader(m,b),t.index0AttributeName!==void 0?s.bindAttribLocation(m,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function R(E){if(i.debug.checkShaderErrors){let _=s.getProgramInfoLog(m)||"",L=s.getShaderInfoLog(I)||"",N=s.getShaderInfoLog(b)||"",k=_.trim(),B=L.trim(),ee=N.trim(),H=!0,le=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,m,I,b);else{let he=ru(s,I,"vertex"),ye=ru(s,b,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+k+`
`+he+`
`+ye)}else k!==""?console.warn("THREE.WebGLProgram: Program Info Log:",k):(B===""||ee==="")&&(le=!1);le&&(E.diagnostics={runnable:H,programLog:k,vertexShader:{log:B,prefix:A},fragmentShader:{log:ee,prefix:u}})}s.deleteShader(I),s.deleteShader(b),C=new xs(s,m),v=_m(s,m)}let C;this.getUniforms=function(){return C===void 0&&R(this),C};let v;this.getAttributes=function(){return v===void 0&&R(this),v};let y=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=s.getProgramParameter(m,xm)),y},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=vm++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=I,this.fragmentShader=b,this}var zm=0,Gl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Wl(e),t.set(e,n)),n}},Wl=class{constructor(e){this.id=zm++,this.code=e,this.usedTimes=0}};function Hm(i,e,t,n,s,r,a){let o=new Hs,c=new Gl,l=new Set,f=[],p=s.logarithmicDepthBuffer,d=s.vertexTextures,h=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(v){return l.add(v),v===0?"uv":`uv${v}`}function A(v,y,E,_,L){let N=_.fog,k=L.geometry,B=v.isMeshStandardMaterial?_.environment:null,ee=(v.isMeshStandardMaterial?t:e).get(v.envMap||B),H=ee&&ee.mapping===tr?ee.image.height:null,le=g[v.type];v.precision!==null&&(h=s.getMaxPrecision(v.precision),h!==v.precision&&console.warn("THREE.WebGLProgram.getParameters:",v.precision,"not supported, using",h,"instead."));let he=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,ye=he!==void 0?he.length:0,Le=0;k.morphAttributes.position!==void 0&&(Le=1),k.morphAttributes.normal!==void 0&&(Le=2),k.morphAttributes.color!==void 0&&(Le=3);let we,ze,Ve,Z;if(le){let qe=_n[le];we=qe.vertexShader,ze=qe.fragmentShader}else we=v.vertexShader,ze=v.fragmentShader,c.update(v),Ve=c.getVertexShaderID(v),Z=c.getFragmentShaderID(v);let te=i.getRenderTarget(),me=i.state.buffers.depth.getReversed(),De=L.isInstancedMesh===!0,_e=L.isBatchedMesh===!0,Ge=!!v.map,pt=!!v.matcap,D=!!ee,tt=!!v.aoMap,Be=!!v.lightMap,Re=!!v.bumpMap,Se=!!v.normalMap,nt=!!v.displacementMap,Me=!!v.emissiveMap,Fe=!!v.metalnessMap,ct=!!v.roughnessMap,ht=v.anisotropy>0,P=v.clearcoat>0,S=v.dispersion>0,z=v.iridescence>0,Y=v.sheen>0,$=v.transmission>0,X=ht&&!!v.anisotropyMap,q=P&&!!v.clearcoatMap,K=P&&!!v.clearcoatNormalMap,ue=P&&!!v.clearcoatRoughnessMap,ne=z&&!!v.iridescenceMap,J=z&&!!v.iridescenceThicknessMap,re=Y&&!!v.sheenColorMap,fe=Y&&!!v.sheenRoughnessMap,oe=!!v.specularMap,ie=!!v.specularColorMap,ge=!!v.specularIntensityMap,U=$&&!!v.transmissionMap,j=$&&!!v.thicknessMap,se=!!v.gradientMap,pe=!!v.alphaMap,ae=v.alphaTest>0,Q=!!v.alphaHash,ve=!!v.extensions,Ue=Gn;v.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(Ue=i.toneMapping);let We={shaderID:le,shaderType:v.type,shaderName:v.name,vertexShader:we,fragmentShader:ze,defines:v.defines,customVertexShaderID:Ve,customFragmentShaderID:Z,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:h,batching:_e,batchingColor:_e&&L._colorsTexture!==null,instancing:De,instancingColor:De&&L.instanceColor!==null,instancingMorph:De&&L.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:te===null?i.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:Si,alphaToCoverage:!!v.alphaToCoverage,map:Ge,matcap:pt,envMap:D,envMapMode:D&&ee.mapping,envMapCubeUVHeight:H,aoMap:tt,lightMap:Be,bumpMap:Re,normalMap:Se,displacementMap:d&&nt,emissiveMap:Me,normalMapObjectSpace:Se&&v.normalMapType===Ph,normalMapTangentSpace:Se&&v.normalMapType===Ih,metalnessMap:Fe,roughnessMap:ct,anisotropy:ht,anisotropyMap:X,clearcoat:P,clearcoatMap:q,clearcoatNormalMap:K,clearcoatRoughnessMap:ue,dispersion:S,iridescence:z,iridescenceMap:ne,iridescenceThicknessMap:J,sheen:Y,sheenColorMap:re,sheenRoughnessMap:fe,specularMap:oe,specularColorMap:ie,specularIntensityMap:ge,transmission:$,transmissionMap:U,thicknessMap:j,gradientMap:se,opaque:v.transparent===!1&&v.blending===Mi&&v.alphaToCoverage===!1,alphaMap:pe,alphaTest:ae,alphaHash:Q,combine:v.combine,mapUv:Ge&&m(v.map.channel),aoMapUv:tt&&m(v.aoMap.channel),lightMapUv:Be&&m(v.lightMap.channel),bumpMapUv:Re&&m(v.bumpMap.channel),normalMapUv:Se&&m(v.normalMap.channel),displacementMapUv:nt&&m(v.displacementMap.channel),emissiveMapUv:Me&&m(v.emissiveMap.channel),metalnessMapUv:Fe&&m(v.metalnessMap.channel),roughnessMapUv:ct&&m(v.roughnessMap.channel),anisotropyMapUv:X&&m(v.anisotropyMap.channel),clearcoatMapUv:q&&m(v.clearcoatMap.channel),clearcoatNormalMapUv:K&&m(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ue&&m(v.clearcoatRoughnessMap.channel),iridescenceMapUv:ne&&m(v.iridescenceMap.channel),iridescenceThicknessMapUv:J&&m(v.iridescenceThicknessMap.channel),sheenColorMapUv:re&&m(v.sheenColorMap.channel),sheenRoughnessMapUv:fe&&m(v.sheenRoughnessMap.channel),specularMapUv:oe&&m(v.specularMap.channel),specularColorMapUv:ie&&m(v.specularColorMap.channel),specularIntensityMapUv:ge&&m(v.specularIntensityMap.channel),transmissionMapUv:U&&m(v.transmissionMap.channel),thicknessMapUv:j&&m(v.thicknessMap.channel),alphaMapUv:pe&&m(v.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(Se||ht),vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!k.attributes.uv&&(Ge||pe),fog:!!N,useFog:v.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:v.flatShading===!0&&v.wireframe===!1,sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:p,reversedDepthBuffer:me,skinning:L.isSkinnedMesh===!0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:ye,morphTextureStride:Le,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:v.dithering,shadowMapEnabled:i.shadowMap.enabled&&E.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ue,decodeVideoTexture:Ge&&v.map.isVideoTexture===!0&&Ze.getTransfer(v.map.colorSpace)===Ke,decodeVideoTextureEmissive:Me&&v.emissiveMap.isVideoTexture===!0&&Ze.getTransfer(v.emissiveMap.colorSpace)===Ke,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Xt,flipSided:v.side===Pt,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:ve&&v.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ve&&v.extensions.multiDraw===!0||_e)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return We.vertexUv1s=l.has(1),We.vertexUv2s=l.has(2),We.vertexUv3s=l.has(3),l.clear(),We}function u(v){let y=[];if(v.shaderID?y.push(v.shaderID):(y.push(v.customVertexShaderID),y.push(v.customFragmentShaderID)),v.defines!==void 0)for(let E in v.defines)y.push(E),y.push(v.defines[E]);return v.isRawShaderMaterial===!1&&(T(y,v),M(y,v),y.push(i.outputColorSpace)),y.push(v.customProgramCacheKey),y.join()}function T(v,y){v.push(y.precision),v.push(y.outputColorSpace),v.push(y.envMapMode),v.push(y.envMapCubeUVHeight),v.push(y.mapUv),v.push(y.alphaMapUv),v.push(y.lightMapUv),v.push(y.aoMapUv),v.push(y.bumpMapUv),v.push(y.normalMapUv),v.push(y.displacementMapUv),v.push(y.emissiveMapUv),v.push(y.metalnessMapUv),v.push(y.roughnessMapUv),v.push(y.anisotropyMapUv),v.push(y.clearcoatMapUv),v.push(y.clearcoatNormalMapUv),v.push(y.clearcoatRoughnessMapUv),v.push(y.iridescenceMapUv),v.push(y.iridescenceThicknessMapUv),v.push(y.sheenColorMapUv),v.push(y.sheenRoughnessMapUv),v.push(y.specularMapUv),v.push(y.specularColorMapUv),v.push(y.specularIntensityMapUv),v.push(y.transmissionMapUv),v.push(y.thicknessMapUv),v.push(y.combine),v.push(y.fogExp2),v.push(y.sizeAttenuation),v.push(y.morphTargetsCount),v.push(y.morphAttributeCount),v.push(y.numDirLights),v.push(y.numPointLights),v.push(y.numSpotLights),v.push(y.numSpotLightMaps),v.push(y.numHemiLights),v.push(y.numRectAreaLights),v.push(y.numDirLightShadows),v.push(y.numPointLightShadows),v.push(y.numSpotLightShadows),v.push(y.numSpotLightShadowsWithMaps),v.push(y.numLightProbes),v.push(y.shadowMapType),v.push(y.toneMapping),v.push(y.numClippingPlanes),v.push(y.numClipIntersection),v.push(y.depthPacking)}function M(v,y){o.disableAll(),y.supportsVertexTextures&&o.enable(0),y.instancing&&o.enable(1),y.instancingColor&&o.enable(2),y.instancingMorph&&o.enable(3),y.matcap&&o.enable(4),y.envMap&&o.enable(5),y.normalMapObjectSpace&&o.enable(6),y.normalMapTangentSpace&&o.enable(7),y.clearcoat&&o.enable(8),y.iridescence&&o.enable(9),y.alphaTest&&o.enable(10),y.vertexColors&&o.enable(11),y.vertexAlphas&&o.enable(12),y.vertexUv1s&&o.enable(13),y.vertexUv2s&&o.enable(14),y.vertexUv3s&&o.enable(15),y.vertexTangents&&o.enable(16),y.anisotropy&&o.enable(17),y.alphaHash&&o.enable(18),y.batching&&o.enable(19),y.dispersion&&o.enable(20),y.batchingColor&&o.enable(21),y.gradientMap&&o.enable(22),v.push(o.mask),o.disableAll(),y.fog&&o.enable(0),y.useFog&&o.enable(1),y.flatShading&&o.enable(2),y.logarithmicDepthBuffer&&o.enable(3),y.reversedDepthBuffer&&o.enable(4),y.skinning&&o.enable(5),y.morphTargets&&o.enable(6),y.morphNormals&&o.enable(7),y.morphColors&&o.enable(8),y.premultipliedAlpha&&o.enable(9),y.shadowMapEnabled&&o.enable(10),y.doubleSided&&o.enable(11),y.flipSided&&o.enable(12),y.useDepthPacking&&o.enable(13),y.dithering&&o.enable(14),y.transmission&&o.enable(15),y.sheen&&o.enable(16),y.opaque&&o.enable(17),y.pointsUvs&&o.enable(18),y.decodeVideoTexture&&o.enable(19),y.decodeVideoTextureEmissive&&o.enable(20),y.alphaToCoverage&&o.enable(21),v.push(o.mask)}function x(v){let y=g[v.type],E;if(y){let _=_n[y];E=Vh.clone(_.uniforms)}else E=v.uniforms;return E}function I(v,y){let E;for(let _=0,L=f.length;_<L;_++){let N=f[_];if(N.cacheKey===y){E=N,++E.usedTimes;break}}return E===void 0&&(E=new Om(i,y,v,r),f.push(E)),E}function b(v){if(--v.usedTimes===0){let y=f.indexOf(v);f[y]=f[f.length-1],f.pop(),v.destroy()}}function R(v){c.remove(v)}function C(){c.dispose()}return{getParameters:A,getProgramCacheKey:u,getUniforms:x,acquireProgram:I,releaseProgram:b,releaseShaderCache:R,programs:f,dispose:C}}function km(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Vm(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function hu(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function uu(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(p,d,h,g,m,A){let u=i[e];return u===void 0?(u={id:p.id,object:p,geometry:d,material:h,groupOrder:g,renderOrder:p.renderOrder,z:m,group:A},i[e]=u):(u.id=p.id,u.object=p,u.geometry=d,u.material=h,u.groupOrder=g,u.renderOrder=p.renderOrder,u.z=m,u.group=A),e++,u}function o(p,d,h,g,m,A){let u=a(p,d,h,g,m,A);h.transmission>0?n.push(u):h.transparent===!0?s.push(u):t.push(u)}function c(p,d,h,g,m,A){let u=a(p,d,h,g,m,A);h.transmission>0?n.unshift(u):h.transparent===!0?s.unshift(u):t.unshift(u)}function l(p,d){t.length>1&&t.sort(p||Vm),n.length>1&&n.sort(d||hu),s.length>1&&s.sort(d||hu)}function f(){for(let p=e,d=i.length;p<d;p++){let h=i[p];if(h.id===null)break;h.id=null,h.object=null,h.geometry=null,h.material=null,h.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:c,finish:f,sort:l}}function Gm(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new uu,i.set(n,[a])):s>=r.length?(a=new uu,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function Wm(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new V,color:new He};break;case"SpotLight":t={position:new V,direction:new V,color:new He,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new V,color:new He,distance:0,decay:0};break;case"HemisphereLight":t={direction:new V,skyColor:new He,groundColor:new He};break;case"RectAreaLight":t={color:new He,position:new V,halfWidth:new V,halfHeight:new V};break}return i[e.id]=t,t}}}function Xm(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Ym=0;function qm(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Zm(i){let e=new Wm,t=Xm(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new V);let s=new V,r=new mt,a=new mt;function o(l){let f=0,p=0,d=0;for(let v=0;v<9;v++)n.probe[v].set(0,0,0);let h=0,g=0,m=0,A=0,u=0,T=0,M=0,x=0,I=0,b=0,R=0;l.sort(qm);for(let v=0,y=l.length;v<y;v++){let E=l[v],_=E.color,L=E.intensity,N=E.distance,k=E.shadow&&E.shadow.map?E.shadow.map.texture:null;if(E.isAmbientLight)f+=_.r*L,p+=_.g*L,d+=_.b*L;else if(E.isLightProbe){for(let B=0;B<9;B++)n.probe[B].addScaledVector(E.sh.coefficients[B],L);R++}else if(E.isDirectionalLight){let B=e.get(E);if(B.color.copy(E.color).multiplyScalar(E.intensity),E.castShadow){let ee=E.shadow,H=t.get(E);H.shadowIntensity=ee.intensity,H.shadowBias=ee.bias,H.shadowNormalBias=ee.normalBias,H.shadowRadius=ee.radius,H.shadowMapSize=ee.mapSize,n.directionalShadow[h]=H,n.directionalShadowMap[h]=k,n.directionalShadowMatrix[h]=E.shadow.matrix,T++}n.directional[h]=B,h++}else if(E.isSpotLight){let B=e.get(E);B.position.setFromMatrixPosition(E.matrixWorld),B.color.copy(_).multiplyScalar(L),B.distance=N,B.coneCos=Math.cos(E.angle),B.penumbraCos=Math.cos(E.angle*(1-E.penumbra)),B.decay=E.decay,n.spot[m]=B;let ee=E.shadow;if(E.map&&(n.spotLightMap[I]=E.map,I++,ee.updateMatrices(E),E.castShadow&&b++),n.spotLightMatrix[m]=ee.matrix,E.castShadow){let H=t.get(E);H.shadowIntensity=ee.intensity,H.shadowBias=ee.bias,H.shadowNormalBias=ee.normalBias,H.shadowRadius=ee.radius,H.shadowMapSize=ee.mapSize,n.spotShadow[m]=H,n.spotShadowMap[m]=k,x++}m++}else if(E.isRectAreaLight){let B=e.get(E);B.color.copy(_).multiplyScalar(L),B.halfWidth.set(E.width*.5,0,0),B.halfHeight.set(0,E.height*.5,0),n.rectArea[A]=B,A++}else if(E.isPointLight){let B=e.get(E);if(B.color.copy(E.color).multiplyScalar(E.intensity),B.distance=E.distance,B.decay=E.decay,E.castShadow){let ee=E.shadow,H=t.get(E);H.shadowIntensity=ee.intensity,H.shadowBias=ee.bias,H.shadowNormalBias=ee.normalBias,H.shadowRadius=ee.radius,H.shadowMapSize=ee.mapSize,H.shadowCameraNear=ee.camera.near,H.shadowCameraFar=ee.camera.far,n.pointShadow[g]=H,n.pointShadowMap[g]=k,n.pointShadowMatrix[g]=E.shadow.matrix,M++}n.point[g]=B,g++}else if(E.isHemisphereLight){let B=e.get(E);B.skyColor.copy(E.color).multiplyScalar(L),B.groundColor.copy(E.groundColor).multiplyScalar(L),n.hemi[u]=B,u++}}A>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=de.LTC_FLOAT_1,n.rectAreaLTC2=de.LTC_FLOAT_2):(n.rectAreaLTC1=de.LTC_HALF_1,n.rectAreaLTC2=de.LTC_HALF_2)),n.ambient[0]=f,n.ambient[1]=p,n.ambient[2]=d;let C=n.hash;(C.directionalLength!==h||C.pointLength!==g||C.spotLength!==m||C.rectAreaLength!==A||C.hemiLength!==u||C.numDirectionalShadows!==T||C.numPointShadows!==M||C.numSpotShadows!==x||C.numSpotMaps!==I||C.numLightProbes!==R)&&(n.directional.length=h,n.spot.length=m,n.rectArea.length=A,n.point.length=g,n.hemi.length=u,n.directionalShadow.length=T,n.directionalShadowMap.length=T,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=T,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=x+I-b,n.spotLightMap.length=I,n.numSpotLightShadowsWithMaps=b,n.numLightProbes=R,C.directionalLength=h,C.pointLength=g,C.spotLength=m,C.rectAreaLength=A,C.hemiLength=u,C.numDirectionalShadows=T,C.numPointShadows=M,C.numSpotShadows=x,C.numSpotMaps=I,C.numLightProbes=R,n.version=Ym++)}function c(l,f){let p=0,d=0,h=0,g=0,m=0,A=f.matrixWorldInverse;for(let u=0,T=l.length;u<T;u++){let M=l[u];if(M.isDirectionalLight){let x=n.directional[p];x.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(A),p++}else if(M.isSpotLight){let x=n.spot[h];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(A),x.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(A),h++}else if(M.isRectAreaLight){let x=n.rectArea[g];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(A),a.identity(),r.copy(M.matrixWorld),r.premultiply(A),a.extractRotation(r),x.halfWidth.set(M.width*.5,0,0),x.halfHeight.set(0,M.height*.5,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),g++}else if(M.isPointLight){let x=n.point[d];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(A),d++}else if(M.isHemisphereLight){let x=n.hemi[m];x.direction.setFromMatrixPosition(M.matrixWorld),x.direction.transformDirection(A),m++}}}return{setup:o,setupView:c,state:n}}function fu(i){let e=new Zm(i),t=[],n=[];function s(f){l.camera=f,t.length=0,n.length=0}function r(f){t.push(f)}function a(f){n.push(f)}function o(){e.setup(t)}function c(f){e.setupView(t,f)}let l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:o,setupLightsView:c,pushLight:r,pushShadow:a}}function Qm(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new fu(i),e.set(s,[o])):r>=a.length?(o=new fu(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var Jm=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Km=`uniform sampler2D shadow_pass;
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
}`;function jm(i,e,t){let n=new us,s=new Je,r=new Je,a=new dt,o=new jr({depthPacking:Rh}),c=new $r,l={},f=t.maxTextureSize,p={[zn]:Pt,[Pt]:zn,[Xt]:Xt},d=new vn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Je},radius:{value:4}},vertexShader:Jm,fragmentShader:Km}),h=d.clone();h.defines.HORIZONTAL_PASS=1;let g=new $t;g.setAttribute("position",new jt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let m=new wt(g,d),A=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=dl;let u=this.type;this.render=function(b,R,C){if(A.enabled===!1||A.autoUpdate===!1&&A.needsUpdate===!1||b.length===0)return;let v=i.getRenderTarget(),y=i.getActiveCubeFace(),E=i.getActiveMipmapLevel(),_=i.state;_.setBlending(Vn),_.buffers.depth.getReversed()===!0?_.buffers.color.setClear(0,0,0,0):_.buffers.color.setClear(1,1,1,1),_.buffers.depth.setTest(!0),_.setScissorTest(!1);let L=u!==Tn&&this.type===Tn,N=u===Tn&&this.type!==Tn;for(let k=0,B=b.length;k<B;k++){let ee=b[k],H=ee.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",ee,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);let le=H.getFrameExtents();if(s.multiply(le),r.copy(H.mapSize),(s.x>f||s.y>f)&&(s.x>f&&(r.x=Math.floor(f/le.x),s.x=r.x*le.x,H.mapSize.x=r.x),s.y>f&&(r.y=Math.floor(f/le.y),s.y=r.y*le.y,H.mapSize.y=r.y)),H.map===null||L===!0||N===!0){let ye=this.type!==Tn?{minFilter:ln,magFilter:ln}:{};H.map!==null&&H.map.dispose(),H.map=new Sn(s.x,s.y,ye),H.map.texture.name=ee.name+".shadowMap",H.camera.updateProjectionMatrix()}i.setRenderTarget(H.map),i.clear();let he=H.getViewportCount();for(let ye=0;ye<he;ye++){let Le=H.getViewport(ye);a.set(r.x*Le.x,r.y*Le.y,r.x*Le.z,r.y*Le.w),_.viewport(a),H.updateMatrices(ee,ye),n=H.getFrustum(),x(R,C,H.camera,ee,this.type)}H.isPointLightShadow!==!0&&this.type===Tn&&T(H,C),H.needsUpdate=!1}u=this.type,A.needsUpdate=!1,i.setRenderTarget(v,y,E)};function T(b,R){let C=e.update(m);d.defines.VSM_SAMPLES!==b.blurSamples&&(d.defines.VSM_SAMPLES=b.blurSamples,h.defines.VSM_SAMPLES=b.blurSamples,d.needsUpdate=!0,h.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new Sn(s.x,s.y)),d.uniforms.shadow_pass.value=b.map.texture,d.uniforms.resolution.value=b.mapSize,d.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(R,null,C,d,m,null),h.uniforms.shadow_pass.value=b.mapPass.texture,h.uniforms.resolution.value=b.mapSize,h.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(R,null,C,h,m,null)}function M(b,R,C,v){let y=null,E=C.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(E!==void 0)y=E;else if(y=C.isPointLight===!0?c:o,i.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0||R.alphaToCoverage===!0){let _=y.uuid,L=R.uuid,N=l[_];N===void 0&&(N={},l[_]=N);let k=N[L];k===void 0&&(k=y.clone(),N[L]=k,R.addEventListener("dispose",I)),y=k}if(y.visible=R.visible,y.wireframe=R.wireframe,v===Tn?y.side=R.shadowSide!==null?R.shadowSide:R.side:y.side=R.shadowSide!==null?R.shadowSide:p[R.side],y.alphaMap=R.alphaMap,y.alphaTest=R.alphaToCoverage===!0?.5:R.alphaTest,y.map=R.map,y.clipShadows=R.clipShadows,y.clippingPlanes=R.clippingPlanes,y.clipIntersection=R.clipIntersection,y.displacementMap=R.displacementMap,y.displacementScale=R.displacementScale,y.displacementBias=R.displacementBias,y.wireframeLinewidth=R.wireframeLinewidth,y.linewidth=R.linewidth,C.isPointLight===!0&&y.isMeshDistanceMaterial===!0){let _=i.properties.get(y);_.light=C}return y}function x(b,R,C,v,y){if(b.visible===!1)return;if(b.layers.test(R.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&y===Tn)&&(!b.frustumCulled||n.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,b.matrixWorld);let L=e.update(b),N=b.material;if(Array.isArray(N)){let k=L.groups;for(let B=0,ee=k.length;B<ee;B++){let H=k[B],le=N[H.materialIndex];if(le&&le.visible){let he=M(b,le,v,y);b.onBeforeShadow(i,b,R,C,L,he,H),i.renderBufferDirect(C,null,L,he,b,H),b.onAfterShadow(i,b,R,C,L,he,H)}}}else if(N.visible){let k=M(b,N,v,y);b.onBeforeShadow(i,b,R,C,L,k,null),i.renderBufferDirect(C,null,L,k,b,null),b.onAfterShadow(i,b,R,C,L,k,null)}}let _=b.children;for(let L=0,N=_.length;L<N;L++)x(_[L],R,C,v,y)}function I(b){b.target.removeEventListener("dispose",I);for(let C in l){let v=l[C],y=b.target.uuid;y in v&&(v[y].dispose(),delete v[y])}}}var $m={[ua]:fa,[da]:ma,[pa]:ga,[bi]:Aa,[fa]:ua,[ma]:da,[ga]:pa,[Aa]:bi};function e0(i,e){function t(){let U=!1,j=new dt,se=null,pe=new dt(0,0,0,0);return{setMask:function(ae){se!==ae&&!U&&(i.colorMask(ae,ae,ae,ae),se=ae)},setLocked:function(ae){U=ae},setClear:function(ae,Q,ve,Ue,We){We===!0&&(ae*=Ue,Q*=Ue,ve*=Ue),j.set(ae,Q,ve,Ue),pe.equals(j)===!1&&(i.clearColor(ae,Q,ve,Ue),pe.copy(j))},reset:function(){U=!1,se=null,pe.set(-1,0,0,0)}}}function n(){let U=!1,j=!1,se=null,pe=null,ae=null;return{setReversed:function(Q){if(j!==Q){let ve=e.get("EXT_clip_control");Q?ve.clipControlEXT(ve.LOWER_LEFT_EXT,ve.ZERO_TO_ONE_EXT):ve.clipControlEXT(ve.LOWER_LEFT_EXT,ve.NEGATIVE_ONE_TO_ONE_EXT),j=Q;let Ue=ae;ae=null,this.setClear(Ue)}},getReversed:function(){return j},setTest:function(Q){Q?te(i.DEPTH_TEST):me(i.DEPTH_TEST)},setMask:function(Q){se!==Q&&!U&&(i.depthMask(Q),se=Q)},setFunc:function(Q){if(j&&(Q=$m[Q]),pe!==Q){switch(Q){case ua:i.depthFunc(i.NEVER);break;case fa:i.depthFunc(i.ALWAYS);break;case da:i.depthFunc(i.LESS);break;case bi:i.depthFunc(i.LEQUAL);break;case pa:i.depthFunc(i.EQUAL);break;case Aa:i.depthFunc(i.GEQUAL);break;case ma:i.depthFunc(i.GREATER);break;case ga:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}pe=Q}},setLocked:function(Q){U=Q},setClear:function(Q){ae!==Q&&(j&&(Q=1-Q),i.clearDepth(Q),ae=Q)},reset:function(){U=!1,se=null,pe=null,ae=null,j=!1}}}function s(){let U=!1,j=null,se=null,pe=null,ae=null,Q=null,ve=null,Ue=null,We=null;return{setTest:function(qe){U||(qe?te(i.STENCIL_TEST):me(i.STENCIL_TEST))},setMask:function(qe){j!==qe&&!U&&(i.stencilMask(qe),j=qe)},setFunc:function(qe,un,Mn){(se!==qe||pe!==un||ae!==Mn)&&(i.stencilFunc(qe,un,Mn),se=qe,pe=un,ae=Mn)},setOp:function(qe,un,Mn){(Q!==qe||ve!==un||Ue!==Mn)&&(i.stencilOp(qe,un,Mn),Q=qe,ve=un,Ue=Mn)},setLocked:function(qe){U=qe},setClear:function(qe){We!==qe&&(i.clearStencil(qe),We=qe)},reset:function(){U=!1,j=null,se=null,pe=null,ae=null,Q=null,ve=null,Ue=null,We=null}}}let r=new t,a=new n,o=new s,c=new WeakMap,l=new WeakMap,f={},p={},d=new WeakMap,h=[],g=null,m=!1,A=null,u=null,T=null,M=null,x=null,I=null,b=null,R=new He(0,0,0),C=0,v=!1,y=null,E=null,_=null,L=null,N=null,k=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),B=!1,ee=0,H=i.getParameter(i.VERSION);H.indexOf("WebGL")!==-1?(ee=parseFloat(/^WebGL (\d)/.exec(H)[1]),B=ee>=1):H.indexOf("OpenGL ES")!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),B=ee>=2);let le=null,he={},ye=i.getParameter(i.SCISSOR_BOX),Le=i.getParameter(i.VIEWPORT),we=new dt().fromArray(ye),ze=new dt().fromArray(Le);function Ve(U,j,se,pe){let ae=new Uint8Array(4),Q=i.createTexture();i.bindTexture(U,Q),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ve=0;ve<se;ve++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(j,0,i.RGBA,1,1,pe,0,i.RGBA,i.UNSIGNED_BYTE,ae):i.texImage2D(j+ve,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ae);return Q}let Z={};Z[i.TEXTURE_2D]=Ve(i.TEXTURE_2D,i.TEXTURE_2D,1),Z[i.TEXTURE_CUBE_MAP]=Ve(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Z[i.TEXTURE_2D_ARRAY]=Ve(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Z[i.TEXTURE_3D]=Ve(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),te(i.DEPTH_TEST),a.setFunc(bi),Re(!1),Se(fl),te(i.CULL_FACE),tt(Vn);function te(U){f[U]!==!0&&(i.enable(U),f[U]=!0)}function me(U){f[U]!==!1&&(i.disable(U),f[U]=!1)}function De(U,j){return p[U]!==j?(i.bindFramebuffer(U,j),p[U]=j,U===i.DRAW_FRAMEBUFFER&&(p[i.FRAMEBUFFER]=j),U===i.FRAMEBUFFER&&(p[i.DRAW_FRAMEBUFFER]=j),!0):!1}function _e(U,j){let se=h,pe=!1;if(U){se=d.get(j),se===void 0&&(se=[],d.set(j,se));let ae=U.textures;if(se.length!==ae.length||se[0]!==i.COLOR_ATTACHMENT0){for(let Q=0,ve=ae.length;Q<ve;Q++)se[Q]=i.COLOR_ATTACHMENT0+Q;se.length=ae.length,pe=!0}}else se[0]!==i.BACK&&(se[0]=i.BACK,pe=!0);pe&&i.drawBuffers(se)}function Ge(U){return g!==U?(i.useProgram(U),g=U,!0):!1}let pt={[ti]:i.FUNC_ADD,[th]:i.FUNC_SUBTRACT,[nh]:i.FUNC_REVERSE_SUBTRACT};pt[ih]=i.MIN,pt[sh]=i.MAX;let D={[rh]:i.ZERO,[ah]:i.ONE,[oh]:i.SRC_COLOR,[kr]:i.SRC_ALPHA,[dh]:i.SRC_ALPHA_SATURATE,[uh]:i.DST_COLOR,[ch]:i.DST_ALPHA,[lh]:i.ONE_MINUS_SRC_COLOR,[Vr]:i.ONE_MINUS_SRC_ALPHA,[fh]:i.ONE_MINUS_DST_COLOR,[hh]:i.ONE_MINUS_DST_ALPHA,[ph]:i.CONSTANT_COLOR,[Ah]:i.ONE_MINUS_CONSTANT_COLOR,[mh]:i.CONSTANT_ALPHA,[gh]:i.ONE_MINUS_CONSTANT_ALPHA};function tt(U,j,se,pe,ae,Q,ve,Ue,We,qe){if(U===Vn){m===!0&&(me(i.BLEND),m=!1);return}if(m===!1&&(te(i.BLEND),m=!0),U!==eh){if(U!==A||qe!==v){if((u!==ti||x!==ti)&&(i.blendEquation(i.FUNC_ADD),u=ti,x=ti),qe)switch(U){case Mi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ci:i.blendFunc(i.ONE,i.ONE);break;case pl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Al:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case Mi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ci:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case pl:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Al:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}T=null,M=null,I=null,b=null,R.set(0,0,0),C=0,A=U,v=qe}return}ae=ae||j,Q=Q||se,ve=ve||pe,(j!==u||ae!==x)&&(i.blendEquationSeparate(pt[j],pt[ae]),u=j,x=ae),(se!==T||pe!==M||Q!==I||ve!==b)&&(i.blendFuncSeparate(D[se],D[pe],D[Q],D[ve]),T=se,M=pe,I=Q,b=ve),(Ue.equals(R)===!1||We!==C)&&(i.blendColor(Ue.r,Ue.g,Ue.b,We),R.copy(Ue),C=We),A=U,v=!1}function Be(U,j){U.side===Xt?me(i.CULL_FACE):te(i.CULL_FACE);let se=U.side===Pt;j&&(se=!se),Re(se),U.blending===Mi&&U.transparent===!1?tt(Vn):tt(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),a.setFunc(U.depthFunc),a.setTest(U.depthTest),a.setMask(U.depthWrite),r.setMask(U.colorWrite);let pe=U.stencilWrite;o.setTest(pe),pe&&(o.setMask(U.stencilWriteMask),o.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),o.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),Me(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?te(i.SAMPLE_ALPHA_TO_COVERAGE):me(i.SAMPLE_ALPHA_TO_COVERAGE)}function Re(U){y!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),y=U)}function Se(U){U!==Kc?(te(i.CULL_FACE),U!==E&&(U===fl?i.cullFace(i.BACK):U===jc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):me(i.CULL_FACE),E=U}function nt(U){U!==_&&(B&&i.lineWidth(U),_=U)}function Me(U,j,se){U?(te(i.POLYGON_OFFSET_FILL),(L!==j||N!==se)&&(i.polygonOffset(j,se),L=j,N=se)):me(i.POLYGON_OFFSET_FILL)}function Fe(U){U?te(i.SCISSOR_TEST):me(i.SCISSOR_TEST)}function ct(U){U===void 0&&(U=i.TEXTURE0+k-1),le!==U&&(i.activeTexture(U),le=U)}function ht(U,j,se){se===void 0&&(le===null?se=i.TEXTURE0+k-1:se=le);let pe=he[se];pe===void 0&&(pe={type:void 0,texture:void 0},he[se]=pe),(pe.type!==U||pe.texture!==j)&&(le!==se&&(i.activeTexture(se),le=se),i.bindTexture(U,j||Z[U]),pe.type=U,pe.texture=j)}function P(){let U=he[le];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function S(){try{i.compressedTexImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function z(){try{i.compressedTexImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Y(){try{i.texSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function $(){try{i.texSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function X(){try{i.compressedTexSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function q(){try{i.compressedTexSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function K(){try{i.texStorage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ue(){try{i.texStorage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ne(){try{i.texImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function J(){try{i.texImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function re(U){we.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),we.copy(U))}function fe(U){ze.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),ze.copy(U))}function oe(U,j){let se=l.get(j);se===void 0&&(se=new WeakMap,l.set(j,se));let pe=se.get(U);pe===void 0&&(pe=i.getUniformBlockIndex(j,U.name),se.set(U,pe))}function ie(U,j){let pe=l.get(j).get(U);c.get(j)!==pe&&(i.uniformBlockBinding(j,pe,U.__bindingPointIndex),c.set(j,pe))}function ge(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),f={},le=null,he={},p={},d=new WeakMap,h=[],g=null,m=!1,A=null,u=null,T=null,M=null,x=null,I=null,b=null,R=new He(0,0,0),C=0,v=!1,y=null,E=null,_=null,L=null,N=null,we.set(0,0,i.canvas.width,i.canvas.height),ze.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:te,disable:me,bindFramebuffer:De,drawBuffers:_e,useProgram:Ge,setBlending:tt,setMaterial:Be,setFlipSided:Re,setCullFace:Se,setLineWidth:nt,setPolygonOffset:Me,setScissorTest:Fe,activeTexture:ct,bindTexture:ht,unbindTexture:P,compressedTexImage2D:S,compressedTexImage3D:z,texImage2D:ne,texImage3D:J,updateUBOMapping:oe,uniformBlockBinding:ie,texStorage2D:K,texStorage3D:ue,texSubImage2D:Y,texSubImage3D:$,compressedTexSubImage2D:X,compressedTexSubImage3D:q,scissor:re,viewport:fe,reset:ge}}function t0(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Je,f=new WeakMap,p,d=new WeakMap,h=!1;try{h=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(P,S){return h?new OffscreenCanvas(P,S):Os("canvas")}function m(P,S,z){let Y=1,$=ht(P);if(($.width>z||$.height>z)&&(Y=z/Math.max($.width,$.height)),Y<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let X=Math.floor(Y*$.width),q=Math.floor(Y*$.height);p===void 0&&(p=g(X,q));let K=S?g(X,q):p;return K.width=X,K.height=q,K.getContext("2d").drawImage(P,0,0,X,q),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+X+"x"+q+")."),K}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),P;return P}function A(P){return P.generateMipmaps}function u(P){i.generateMipmap(P)}function T(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(P,S,z,Y,$=!1){if(P!==null){if(i[P]!==void 0)return i[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let X=S;if(S===i.RED&&(z===i.FLOAT&&(X=i.R32F),z===i.HALF_FLOAT&&(X=i.R16F),z===i.UNSIGNED_BYTE&&(X=i.R8)),S===i.RED_INTEGER&&(z===i.UNSIGNED_BYTE&&(X=i.R8UI),z===i.UNSIGNED_SHORT&&(X=i.R16UI),z===i.UNSIGNED_INT&&(X=i.R32UI),z===i.BYTE&&(X=i.R8I),z===i.SHORT&&(X=i.R16I),z===i.INT&&(X=i.R32I)),S===i.RG&&(z===i.FLOAT&&(X=i.RG32F),z===i.HALF_FLOAT&&(X=i.RG16F),z===i.UNSIGNED_BYTE&&(X=i.RG8)),S===i.RG_INTEGER&&(z===i.UNSIGNED_BYTE&&(X=i.RG8UI),z===i.UNSIGNED_SHORT&&(X=i.RG16UI),z===i.UNSIGNED_INT&&(X=i.RG32UI),z===i.BYTE&&(X=i.RG8I),z===i.SHORT&&(X=i.RG16I),z===i.INT&&(X=i.RG32I)),S===i.RGB_INTEGER&&(z===i.UNSIGNED_BYTE&&(X=i.RGB8UI),z===i.UNSIGNED_SHORT&&(X=i.RGB16UI),z===i.UNSIGNED_INT&&(X=i.RGB32UI),z===i.BYTE&&(X=i.RGB8I),z===i.SHORT&&(X=i.RGB16I),z===i.INT&&(X=i.RGB32I)),S===i.RGBA_INTEGER&&(z===i.UNSIGNED_BYTE&&(X=i.RGBA8UI),z===i.UNSIGNED_SHORT&&(X=i.RGBA16UI),z===i.UNSIGNED_INT&&(X=i.RGBA32UI),z===i.BYTE&&(X=i.RGBA8I),z===i.SHORT&&(X=i.RGBA16I),z===i.INT&&(X=i.RGBA32I)),S===i.RGB&&(z===i.UNSIGNED_INT_5_9_9_9_REV&&(X=i.RGB9_E5),z===i.UNSIGNED_INT_10F_11F_11F_REV&&(X=i.R11F_G11F_B10F)),S===i.RGBA){let q=$?Bs:Ze.getTransfer(Y);z===i.FLOAT&&(X=i.RGBA32F),z===i.HALF_FLOAT&&(X=i.RGBA16F),z===i.UNSIGNED_BYTE&&(X=q===Ke?i.SRGB8_ALPHA8:i.RGBA8),z===i.UNSIGNED_SHORT_4_4_4_4&&(X=i.RGBA4),z===i.UNSIGNED_SHORT_5_5_5_1&&(X=i.RGB5_A1)}return(X===i.R16F||X===i.R32F||X===i.RG16F||X===i.RG32F||X===i.RGBA16F||X===i.RGBA32F)&&e.get("EXT_color_buffer_float"),X}function x(P,S){let z;return P?S===null||S===ai||S===ps?z=i.DEPTH24_STENCIL8:S===wn?z=i.DEPTH32F_STENCIL8:S===fs&&(z=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===ai||S===ps?z=i.DEPTH_COMPONENT24:S===wn?z=i.DEPTH_COMPONENT32F:S===fs&&(z=i.DEPTH_COMPONENT16),z}function I(P,S){return A(P)===!0||P.isFramebufferTexture&&P.minFilter!==ln&&P.minFilter!==gn?Math.log2(Math.max(S.width,S.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?S.mipmaps.length:1}function b(P){let S=P.target;S.removeEventListener("dispose",b),C(S),S.isVideoTexture&&f.delete(S)}function R(P){let S=P.target;S.removeEventListener("dispose",R),y(S)}function C(P){let S=n.get(P);if(S.__webglInit===void 0)return;let z=P.source,Y=d.get(z);if(Y){let $=Y[S.__cacheKey];$.usedTimes--,$.usedTimes===0&&v(P),Object.keys(Y).length===0&&d.delete(z)}n.remove(P)}function v(P){let S=n.get(P);i.deleteTexture(S.__webglTexture);let z=P.source,Y=d.get(z);delete Y[S.__cacheKey],a.memory.textures--}function y(P){let S=n.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),n.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(S.__webglFramebuffer[Y]))for(let $=0;$<S.__webglFramebuffer[Y].length;$++)i.deleteFramebuffer(S.__webglFramebuffer[Y][$]);else i.deleteFramebuffer(S.__webglFramebuffer[Y]);S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer[Y])}else{if(Array.isArray(S.__webglFramebuffer))for(let Y=0;Y<S.__webglFramebuffer.length;Y++)i.deleteFramebuffer(S.__webglFramebuffer[Y]);else i.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&i.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let Y=0;Y<S.__webglColorRenderbuffer.length;Y++)S.__webglColorRenderbuffer[Y]&&i.deleteRenderbuffer(S.__webglColorRenderbuffer[Y]);S.__webglDepthRenderbuffer&&i.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let z=P.textures;for(let Y=0,$=z.length;Y<$;Y++){let X=n.get(z[Y]);X.__webglTexture&&(i.deleteTexture(X.__webglTexture),a.memory.textures--),n.remove(z[Y])}n.remove(P)}let E=0;function _(){E=0}function L(){let P=E;return P>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+s.maxTextures),E+=1,P}function N(P){let S=[];return S.push(P.wrapS),S.push(P.wrapT),S.push(P.wrapR||0),S.push(P.magFilter),S.push(P.minFilter),S.push(P.anisotropy),S.push(P.internalFormat),S.push(P.format),S.push(P.type),S.push(P.generateMipmaps),S.push(P.premultiplyAlpha),S.push(P.flipY),S.push(P.unpackAlignment),S.push(P.colorSpace),S.join()}function k(P,S){let z=n.get(P);if(P.isVideoTexture&&Fe(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&z.__version!==P.version){let Y=P.image;if(Y===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Z(z,P,S);return}}else P.isExternalTexture&&(z.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,z.__webglTexture,i.TEXTURE0+S)}function B(P,S){let z=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&z.__version!==P.version){Z(z,P,S);return}t.bindTexture(i.TEXTURE_2D_ARRAY,z.__webglTexture,i.TEXTURE0+S)}function ee(P,S){let z=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&z.__version!==P.version){Z(z,P,S);return}t.bindTexture(i.TEXTURE_3D,z.__webglTexture,i.TEXTURE0+S)}function H(P,S){let z=n.get(P);if(P.version>0&&z.__version!==P.version){te(z,P,S);return}t.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture,i.TEXTURE0+S)}let le={[ss]:i.REPEAT,[ei]:i.CLAMP_TO_EDGE,[Gr]:i.MIRRORED_REPEAT},he={[ln]:i.NEAREST,[_h]:i.NEAREST_MIPMAP_NEAREST,[nr]:i.NEAREST_MIPMAP_LINEAR,[gn]:i.LINEAR,[ya]:i.LINEAR_MIPMAP_NEAREST,[ri]:i.LINEAR_MIPMAP_LINEAR},ye={[Lh]:i.NEVER,[Oh]:i.ALWAYS,[Dh]:i.LESS,[wl]:i.LEQUAL,[Uh]:i.EQUAL,[Fh]:i.GEQUAL,[Nh]:i.GREATER,[Bh]:i.NOTEQUAL};function Le(P,S){if(S.type===wn&&e.has("OES_texture_float_linear")===!1&&(S.magFilter===gn||S.magFilter===ya||S.magFilter===nr||S.magFilter===ri||S.minFilter===gn||S.minFilter===ya||S.minFilter===nr||S.minFilter===ri)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(P,i.TEXTURE_WRAP_S,le[S.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,le[S.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,le[S.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,he[S.magFilter]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,he[S.minFilter]),S.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,ye[S.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===ln||S.minFilter!==nr&&S.minFilter!==ri||S.type===wn&&e.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){let z=e.get("EXT_texture_filter_anisotropic");i.texParameterf(P,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function we(P,S){let z=!1;P.__webglInit===void 0&&(P.__webglInit=!0,S.addEventListener("dispose",b));let Y=S.source,$=d.get(Y);$===void 0&&($={},d.set(Y,$));let X=N(S);if(X!==P.__cacheKey){$[X]===void 0&&($[X]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,z=!0),$[X].usedTimes++;let q=$[P.__cacheKey];q!==void 0&&($[P.__cacheKey].usedTimes--,q.usedTimes===0&&v(S)),P.__cacheKey=X,P.__webglTexture=$[X].texture}return z}function ze(P,S,z){return Math.floor(Math.floor(P/z)/S)}function Ve(P,S,z,Y){let X=P.updateRanges;if(X.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,S.width,S.height,z,Y,S.data);else{X.sort((J,re)=>J.start-re.start);let q=0;for(let J=1;J<X.length;J++){let re=X[q],fe=X[J],oe=re.start+re.count,ie=ze(fe.start,S.width,4),ge=ze(re.start,S.width,4);fe.start<=oe+1&&ie===ge&&ze(fe.start+fe.count-1,S.width,4)===ie?re.count=Math.max(re.count,fe.start+fe.count-re.start):(++q,X[q]=fe)}X.length=q+1;let K=i.getParameter(i.UNPACK_ROW_LENGTH),ue=i.getParameter(i.UNPACK_SKIP_PIXELS),ne=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,S.width);for(let J=0,re=X.length;J<re;J++){let fe=X[J],oe=Math.floor(fe.start/4),ie=Math.ceil(fe.count/4),ge=oe%S.width,U=Math.floor(oe/S.width),j=ie,se=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,ge),i.pixelStorei(i.UNPACK_SKIP_ROWS,U),t.texSubImage2D(i.TEXTURE_2D,0,ge,U,j,se,z,Y,S.data)}P.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,K),i.pixelStorei(i.UNPACK_SKIP_PIXELS,ue),i.pixelStorei(i.UNPACK_SKIP_ROWS,ne)}}function Z(P,S,z){let Y=i.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(Y=i.TEXTURE_2D_ARRAY),S.isData3DTexture&&(Y=i.TEXTURE_3D);let $=we(P,S),X=S.source;t.bindTexture(Y,P.__webglTexture,i.TEXTURE0+z);let q=n.get(X);if(X.version!==q.__version||$===!0){t.activeTexture(i.TEXTURE0+z);let K=Ze.getPrimaries(Ze.workingColorSpace),ue=S.colorSpace===Wn?null:Ze.getPrimaries(S.colorSpace),ne=S.colorSpace===Wn||K===ue?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ne);let J=m(S.image,!1,s.maxTextureSize);J=ct(S,J);let re=r.convert(S.format,S.colorSpace),fe=r.convert(S.type),oe=M(S.internalFormat,re,fe,S.colorSpace,S.isVideoTexture);Le(Y,S);let ie,ge=S.mipmaps,U=S.isVideoTexture!==!0,j=q.__version===void 0||$===!0,se=X.dataReady,pe=I(S,J);if(S.isDepthTexture)oe=x(S.format===As,S.type),j&&(U?t.texStorage2D(i.TEXTURE_2D,1,oe,J.width,J.height):t.texImage2D(i.TEXTURE_2D,0,oe,J.width,J.height,0,re,fe,null));else if(S.isDataTexture)if(ge.length>0){U&&j&&t.texStorage2D(i.TEXTURE_2D,pe,oe,ge[0].width,ge[0].height);for(let ae=0,Q=ge.length;ae<Q;ae++)ie=ge[ae],U?se&&t.texSubImage2D(i.TEXTURE_2D,ae,0,0,ie.width,ie.height,re,fe,ie.data):t.texImage2D(i.TEXTURE_2D,ae,oe,ie.width,ie.height,0,re,fe,ie.data);S.generateMipmaps=!1}else U?(j&&t.texStorage2D(i.TEXTURE_2D,pe,oe,J.width,J.height),se&&Ve(S,J,re,fe)):t.texImage2D(i.TEXTURE_2D,0,oe,J.width,J.height,0,re,fe,J.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){U&&j&&t.texStorage3D(i.TEXTURE_2D_ARRAY,pe,oe,ge[0].width,ge[0].height,J.depth);for(let ae=0,Q=ge.length;ae<Q;ae++)if(ie=ge[ae],S.format!==cn)if(re!==null)if(U){if(se)if(S.layerUpdates.size>0){let ve=Ll(ie.width,ie.height,S.format,S.type);for(let Ue of S.layerUpdates){let We=ie.data.subarray(Ue*ve/ie.data.BYTES_PER_ELEMENT,(Ue+1)*ve/ie.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ae,0,0,Ue,ie.width,ie.height,1,re,We)}S.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ae,0,0,0,ie.width,ie.height,J.depth,re,ie.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ae,oe,ie.width,ie.height,J.depth,0,ie.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else U?se&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ae,0,0,0,ie.width,ie.height,J.depth,re,fe,ie.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ae,oe,ie.width,ie.height,J.depth,0,re,fe,ie.data)}else{U&&j&&t.texStorage2D(i.TEXTURE_2D,pe,oe,ge[0].width,ge[0].height);for(let ae=0,Q=ge.length;ae<Q;ae++)ie=ge[ae],S.format!==cn?re!==null?U?se&&t.compressedTexSubImage2D(i.TEXTURE_2D,ae,0,0,ie.width,ie.height,re,ie.data):t.compressedTexImage2D(i.TEXTURE_2D,ae,oe,ie.width,ie.height,0,ie.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):U?se&&t.texSubImage2D(i.TEXTURE_2D,ae,0,0,ie.width,ie.height,re,fe,ie.data):t.texImage2D(i.TEXTURE_2D,ae,oe,ie.width,ie.height,0,re,fe,ie.data)}else if(S.isDataArrayTexture)if(U){if(j&&t.texStorage3D(i.TEXTURE_2D_ARRAY,pe,oe,J.width,J.height,J.depth),se)if(S.layerUpdates.size>0){let ae=Ll(J.width,J.height,S.format,S.type);for(let Q of S.layerUpdates){let ve=J.data.subarray(Q*ae/J.data.BYTES_PER_ELEMENT,(Q+1)*ae/J.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Q,J.width,J.height,1,re,fe,ve)}S.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,J.width,J.height,J.depth,re,fe,J.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,oe,J.width,J.height,J.depth,0,re,fe,J.data);else if(S.isData3DTexture)U?(j&&t.texStorage3D(i.TEXTURE_3D,pe,oe,J.width,J.height,J.depth),se&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,J.width,J.height,J.depth,re,fe,J.data)):t.texImage3D(i.TEXTURE_3D,0,oe,J.width,J.height,J.depth,0,re,fe,J.data);else if(S.isFramebufferTexture){if(j)if(U)t.texStorage2D(i.TEXTURE_2D,pe,oe,J.width,J.height);else{let ae=J.width,Q=J.height;for(let ve=0;ve<pe;ve++)t.texImage2D(i.TEXTURE_2D,ve,oe,ae,Q,0,re,fe,null),ae>>=1,Q>>=1}}else if(ge.length>0){if(U&&j){let ae=ht(ge[0]);t.texStorage2D(i.TEXTURE_2D,pe,oe,ae.width,ae.height)}for(let ae=0,Q=ge.length;ae<Q;ae++)ie=ge[ae],U?se&&t.texSubImage2D(i.TEXTURE_2D,ae,0,0,re,fe,ie):t.texImage2D(i.TEXTURE_2D,ae,oe,re,fe,ie);S.generateMipmaps=!1}else if(U){if(j){let ae=ht(J);t.texStorage2D(i.TEXTURE_2D,pe,oe,ae.width,ae.height)}se&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,re,fe,J)}else t.texImage2D(i.TEXTURE_2D,0,oe,re,fe,J);A(S)&&u(Y),q.__version=X.version,S.onUpdate&&S.onUpdate(S)}P.__version=S.version}function te(P,S,z){if(S.image.length!==6)return;let Y=we(P,S),$=S.source;t.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+z);let X=n.get($);if($.version!==X.__version||Y===!0){t.activeTexture(i.TEXTURE0+z);let q=Ze.getPrimaries(Ze.workingColorSpace),K=S.colorSpace===Wn?null:Ze.getPrimaries(S.colorSpace),ue=S.colorSpace===Wn||q===K?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ue);let ne=S.isCompressedTexture||S.image[0].isCompressedTexture,J=S.image[0]&&S.image[0].isDataTexture,re=[];for(let Q=0;Q<6;Q++)!ne&&!J?re[Q]=m(S.image[Q],!0,s.maxCubemapSize):re[Q]=J?S.image[Q].image:S.image[Q],re[Q]=ct(S,re[Q]);let fe=re[0],oe=r.convert(S.format,S.colorSpace),ie=r.convert(S.type),ge=M(S.internalFormat,oe,ie,S.colorSpace),U=S.isVideoTexture!==!0,j=X.__version===void 0||Y===!0,se=$.dataReady,pe=I(S,fe);Le(i.TEXTURE_CUBE_MAP,S);let ae;if(ne){U&&j&&t.texStorage2D(i.TEXTURE_CUBE_MAP,pe,ge,fe.width,fe.height);for(let Q=0;Q<6;Q++){ae=re[Q].mipmaps;for(let ve=0;ve<ae.length;ve++){let Ue=ae[ve];S.format!==cn?oe!==null?U?se&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ve,0,0,Ue.width,Ue.height,oe,Ue.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ve,ge,Ue.width,Ue.height,0,Ue.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):U?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ve,0,0,Ue.width,Ue.height,oe,ie,Ue.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ve,ge,Ue.width,Ue.height,0,oe,ie,Ue.data)}}}else{if(ae=S.mipmaps,U&&j){ae.length>0&&pe++;let Q=ht(re[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,pe,ge,Q.width,Q.height)}for(let Q=0;Q<6;Q++)if(J){U?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,re[Q].width,re[Q].height,oe,ie,re[Q].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,ge,re[Q].width,re[Q].height,0,oe,ie,re[Q].data);for(let ve=0;ve<ae.length;ve++){let We=ae[ve].image[Q].image;U?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ve+1,0,0,We.width,We.height,oe,ie,We.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ve+1,ge,We.width,We.height,0,oe,ie,We.data)}}else{U?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,oe,ie,re[Q]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,ge,oe,ie,re[Q]);for(let ve=0;ve<ae.length;ve++){let Ue=ae[ve];U?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ve+1,0,0,oe,ie,Ue.image[Q]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ve+1,ge,oe,ie,Ue.image[Q])}}}A(S)&&u(i.TEXTURE_CUBE_MAP),X.__version=$.version,S.onUpdate&&S.onUpdate(S)}P.__version=S.version}function me(P,S,z,Y,$,X){let q=r.convert(z.format,z.colorSpace),K=r.convert(z.type),ue=M(z.internalFormat,q,K,z.colorSpace),ne=n.get(S),J=n.get(z);if(J.__renderTarget=S,!ne.__hasExternalTextures){let re=Math.max(1,S.width>>X),fe=Math.max(1,S.height>>X);$===i.TEXTURE_3D||$===i.TEXTURE_2D_ARRAY?t.texImage3D($,X,ue,re,fe,S.depth,0,q,K,null):t.texImage2D($,X,ue,re,fe,0,q,K,null)}t.bindFramebuffer(i.FRAMEBUFFER,P),Me(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Y,$,J.__webglTexture,0,nt(S)):($===i.TEXTURE_2D||$>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Y,$,J.__webglTexture,X),t.bindFramebuffer(i.FRAMEBUFFER,null)}function De(P,S,z){if(i.bindRenderbuffer(i.RENDERBUFFER,P),S.depthBuffer){let Y=S.depthTexture,$=Y&&Y.isDepthTexture?Y.type:null,X=x(S.stencilBuffer,$),q=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,K=nt(S);Me(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,K,X,S.width,S.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,K,X,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,X,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,q,i.RENDERBUFFER,P)}else{let Y=S.textures;for(let $=0;$<Y.length;$++){let X=Y[$],q=r.convert(X.format,X.colorSpace),K=r.convert(X.type),ue=M(X.internalFormat,q,K,X.colorSpace),ne=nt(S);z&&Me(S)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,ne,ue,S.width,S.height):Me(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ne,ue,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,ue,S.width,S.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function _e(P,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,P),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Y=n.get(S.depthTexture);Y.__renderTarget=S,(!Y.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),k(S.depthTexture,0);let $=Y.__webglTexture,X=nt(S);if(S.depthTexture.format===rs)Me(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,$,0,X):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,$,0);else if(S.depthTexture.format===As)Me(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,$,0,X):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,$,0);else throw new Error("Unknown depthTexture format")}function Ge(P){let S=n.get(P),z=P.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==P.depthTexture){let Y=P.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),Y){let $=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,Y.removeEventListener("dispose",$)};Y.addEventListener("dispose",$),S.__depthDisposeCallback=$}S.__boundDepthTexture=Y}if(P.depthTexture&&!S.__autoAllocateDepthBuffer){if(z)throw new Error("target.depthTexture not supported in Cube render targets");let Y=P.texture.mipmaps;Y&&Y.length>0?_e(S.__webglFramebuffer[0],P):_e(S.__webglFramebuffer,P)}else if(z){S.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[Y]),S.__webglDepthbuffer[Y]===void 0)S.__webglDepthbuffer[Y]=i.createRenderbuffer(),De(S.__webglDepthbuffer[Y],P,!1);else{let $=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,X=S.__webglDepthbuffer[Y];i.bindRenderbuffer(i.RENDERBUFFER,X),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,X)}}else{let Y=P.texture.mipmaps;if(Y&&Y.length>0?t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=i.createRenderbuffer(),De(S.__webglDepthbuffer,P,!1);else{let $=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,X=S.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,X),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,X)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function pt(P,S,z){let Y=n.get(P);S!==void 0&&me(Y.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),z!==void 0&&Ge(P)}function D(P){let S=P.texture,z=n.get(P),Y=n.get(S);P.addEventListener("dispose",R);let $=P.textures,X=P.isWebGLCubeRenderTarget===!0,q=$.length>1;if(q||(Y.__webglTexture===void 0&&(Y.__webglTexture=i.createTexture()),Y.__version=S.version,a.memory.textures++),X){z.__webglFramebuffer=[];for(let K=0;K<6;K++)if(S.mipmaps&&S.mipmaps.length>0){z.__webglFramebuffer[K]=[];for(let ue=0;ue<S.mipmaps.length;ue++)z.__webglFramebuffer[K][ue]=i.createFramebuffer()}else z.__webglFramebuffer[K]=i.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){z.__webglFramebuffer=[];for(let K=0;K<S.mipmaps.length;K++)z.__webglFramebuffer[K]=i.createFramebuffer()}else z.__webglFramebuffer=i.createFramebuffer();if(q)for(let K=0,ue=$.length;K<ue;K++){let ne=n.get($[K]);ne.__webglTexture===void 0&&(ne.__webglTexture=i.createTexture(),a.memory.textures++)}if(P.samples>0&&Me(P)===!1){z.__webglMultisampledFramebuffer=i.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let K=0;K<$.length;K++){let ue=$[K];z.__webglColorRenderbuffer[K]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,z.__webglColorRenderbuffer[K]);let ne=r.convert(ue.format,ue.colorSpace),J=r.convert(ue.type),re=M(ue.internalFormat,ne,J,ue.colorSpace,P.isXRRenderTarget===!0),fe=nt(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,fe,re,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+K,i.RENDERBUFFER,z.__webglColorRenderbuffer[K])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(z.__webglDepthRenderbuffer=i.createRenderbuffer(),De(z.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(X){t.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture),Le(i.TEXTURE_CUBE_MAP,S);for(let K=0;K<6;K++)if(S.mipmaps&&S.mipmaps.length>0)for(let ue=0;ue<S.mipmaps.length;ue++)me(z.__webglFramebuffer[K][ue],P,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+K,ue);else me(z.__webglFramebuffer[K],P,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0);A(S)&&u(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(q){for(let K=0,ue=$.length;K<ue;K++){let ne=$[K],J=n.get(ne),re=i.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(re=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(re,J.__webglTexture),Le(re,ne),me(z.__webglFramebuffer,P,ne,i.COLOR_ATTACHMENT0+K,re,0),A(ne)&&u(re)}t.unbindTexture()}else{let K=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(K=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(K,Y.__webglTexture),Le(K,S),S.mipmaps&&S.mipmaps.length>0)for(let ue=0;ue<S.mipmaps.length;ue++)me(z.__webglFramebuffer[ue],P,S,i.COLOR_ATTACHMENT0,K,ue);else me(z.__webglFramebuffer,P,S,i.COLOR_ATTACHMENT0,K,0);A(S)&&u(K),t.unbindTexture()}P.depthBuffer&&Ge(P)}function tt(P){let S=P.textures;for(let z=0,Y=S.length;z<Y;z++){let $=S[z];if(A($)){let X=T(P),q=n.get($).__webglTexture;t.bindTexture(X,q),u(X),t.unbindTexture()}}}let Be=[],Re=[];function Se(P){if(P.samples>0){if(Me(P)===!1){let S=P.textures,z=P.width,Y=P.height,$=i.COLOR_BUFFER_BIT,X=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,q=n.get(P),K=S.length>1;if(K)for(let ne=0;ne<S.length;ne++)t.bindFramebuffer(i.FRAMEBUFFER,q.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ne,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,q.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ne,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,q.__webglMultisampledFramebuffer);let ue=P.texture.mipmaps;ue&&ue.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,q.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,q.__webglFramebuffer);for(let ne=0;ne<S.length;ne++){if(P.resolveDepthBuffer&&(P.depthBuffer&&($|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&($|=i.STENCIL_BUFFER_BIT)),K){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,q.__webglColorRenderbuffer[ne]);let J=n.get(S[ne]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,J,0)}i.blitFramebuffer(0,0,z,Y,0,0,z,Y,$,i.NEAREST),c===!0&&(Be.length=0,Re.length=0,Be.push(i.COLOR_ATTACHMENT0+ne),P.depthBuffer&&P.resolveDepthBuffer===!1&&(Be.push(X),Re.push(X),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Re)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Be))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),K)for(let ne=0;ne<S.length;ne++){t.bindFramebuffer(i.FRAMEBUFFER,q.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ne,i.RENDERBUFFER,q.__webglColorRenderbuffer[ne]);let J=n.get(S[ne]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,q.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ne,i.TEXTURE_2D,J,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,q.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&c){let S=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[S])}}}function nt(P){return Math.min(s.maxSamples,P.samples)}function Me(P){let S=n.get(P);return P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Fe(P){let S=a.render.frame;f.get(P)!==S&&(f.set(P,S),P.update())}function ct(P,S){let z=P.colorSpace,Y=P.format,$=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||z!==Si&&z!==Wn&&(Ze.getTransfer(z)===Ke?(Y!==cn||$!==yn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",z)),S}function ht(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(l.width=P.naturalWidth||P.width,l.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(l.width=P.displayWidth,l.height=P.displayHeight):(l.width=P.width,l.height=P.height),l}this.allocateTextureUnit=L,this.resetTextureUnits=_,this.setTexture2D=k,this.setTexture2DArray=B,this.setTexture3D=ee,this.setTextureCube=H,this.rebindTextures=pt,this.setupRenderTarget=D,this.updateRenderTargetMipmap=tt,this.updateMultisampleRenderTarget=Se,this.setupDepthRenderbuffer=Ge,this.setupFrameBufferTexture=me,this.useMultisampledRTT=Me}function n0(i,e){function t(n,s=Wn){let r,a=Ze.getTransfer(s);if(n===yn)return i.UNSIGNED_BYTE;if(n===ba)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Sa)return i.UNSIGNED_SHORT_5_5_5_1;if(n===yl)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Ml)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===xl)return i.BYTE;if(n===vl)return i.SHORT;if(n===fs)return i.UNSIGNED_SHORT;if(n===Ma)return i.INT;if(n===ai)return i.UNSIGNED_INT;if(n===wn)return i.FLOAT;if(n===ds)return i.HALF_FLOAT;if(n===bl)return i.ALPHA;if(n===Sl)return i.RGB;if(n===cn)return i.RGBA;if(n===rs)return i.DEPTH_COMPONENT;if(n===As)return i.DEPTH_STENCIL;if(n===El)return i.RED;if(n===Ea)return i.RED_INTEGER;if(n===Tl)return i.RG;if(n===Ta)return i.RG_INTEGER;if(n===wa)return i.RGBA_INTEGER;if(n===ir||n===sr||n===rr||n===ar)if(a===Ke)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ir)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===sr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===rr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ar)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ir)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===sr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===rr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ar)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===_a||n===Ca||n===Ra||n===Ia)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===_a)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ca)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ra)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ia)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Pa||n===La||n===Da)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Pa||n===La)return a===Ke?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Da)return a===Ke?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Ua||n===Na||n===Ba||n===Fa||n===Oa||n===za||n===Ha||n===ka||n===Va||n===Ga||n===Wa||n===Xa||n===Ya||n===qa)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ua)return a===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Na)return a===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ba)return a===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Fa)return a===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Oa)return a===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===za)return a===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ha)return a===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ka)return a===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Va)return a===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ga)return a===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Wa)return a===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Xa)return a===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ya)return a===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===qa)return a===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Za||n===Qa||n===Ja)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Za)return a===Ke?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Qa)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ja)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Ka||n===ja||n===$a||n===eo)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ka)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ja)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===$a)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===eo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ps?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var i0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,s0=`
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

}`,Xl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Zs(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new vn({vertexShader:i0,fragmentShader:s0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new wt(new wi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Yl=class extends Hn{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,f=null,p=null,d=null,h=null,g=null,m=typeof XRWebGLBinding<"u",A=new Xl,u={},T=t.getContextAttributes(),M=null,x=null,I=[],b=[],R=new Je,C=null,v=new Ut;v.viewport=new dt;let y=new Ut;y.viewport=new dt;let E=[v,y],_=new ca,L=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let te=I[Z];return te===void 0&&(te=new hs,I[Z]=te),te.getTargetRaySpace()},this.getControllerGrip=function(Z){let te=I[Z];return te===void 0&&(te=new hs,I[Z]=te),te.getGripSpace()},this.getHand=function(Z){let te=I[Z];return te===void 0&&(te=new hs,I[Z]=te),te.getHandSpace()};function k(Z){let te=b.indexOf(Z.inputSource);if(te===-1)return;let me=I[te];me!==void 0&&(me.update(Z.inputSource,Z.frame,l||a),me.dispatchEvent({type:Z.type,data:Z.inputSource}))}function B(){s.removeEventListener("select",k),s.removeEventListener("selectstart",k),s.removeEventListener("selectend",k),s.removeEventListener("squeeze",k),s.removeEventListener("squeezestart",k),s.removeEventListener("squeezeend",k),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",ee);for(let Z=0;Z<I.length;Z++){let te=b[Z];te!==null&&(b[Z]=null,I[Z].disconnect(te))}L=null,N=null,A.reset();for(let Z in u)delete u[Z];e.setRenderTarget(M),h=null,d=null,p=null,s=null,x=null,Ve.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(R.width,R.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(Z){l=Z},this.getBaseLayer=function(){return d!==null?d:h},this.getBinding=function(){return p===null&&m&&(p=new XRWebGLBinding(s,t)),p},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(M=e.getRenderTarget(),s.addEventListener("select",k),s.addEventListener("selectstart",k),s.addEventListener("selectend",k),s.addEventListener("squeeze",k),s.addEventListener("squeezestart",k),s.addEventListener("squeezeend",k),s.addEventListener("end",B),s.addEventListener("inputsourceschange",ee),T.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(R),m&&"createProjectionLayer"in XRWebGLBinding.prototype){let me=null,De=null,_e=null;T.depth&&(_e=T.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,me=T.stencil?As:rs,De=T.stencil?ps:ai);let Ge={colorFormat:t.RGBA8,depthFormat:_e,scaleFactor:r};p=this.getBinding(),d=p.createProjectionLayer(Ge),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),x=new Sn(d.textureWidth,d.textureHeight,{format:cn,type:yn,depthTexture:new qs(d.textureWidth,d.textureHeight,De,void 0,void 0,void 0,void 0,void 0,void 0,me),stencilBuffer:T.stencil,colorSpace:e.outputColorSpace,samples:T.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let me={antialias:T.antialias,alpha:!0,depth:T.depth,stencil:T.stencil,framebufferScaleFactor:r};h=new XRWebGLLayer(s,t,me),s.updateRenderState({baseLayer:h}),e.setPixelRatio(1),e.setSize(h.framebufferWidth,h.framebufferHeight,!1),x=new Sn(h.framebufferWidth,h.framebufferHeight,{format:cn,type:yn,colorSpace:e.outputColorSpace,stencilBuffer:T.stencil,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),Ve.setContext(s),Ve.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return A.getDepthTexture()};function ee(Z){for(let te=0;te<Z.removed.length;te++){let me=Z.removed[te],De=b.indexOf(me);De>=0&&(b[De]=null,I[De].disconnect(me))}for(let te=0;te<Z.added.length;te++){let me=Z.added[te],De=b.indexOf(me);if(De===-1){for(let Ge=0;Ge<I.length;Ge++)if(Ge>=b.length){b.push(me),De=Ge;break}else if(b[Ge]===null){b[Ge]=me,De=Ge;break}if(De===-1)break}let _e=I[De];_e&&_e.connect(me)}}let H=new V,le=new V;function he(Z,te,me){H.setFromMatrixPosition(te.matrixWorld),le.setFromMatrixPosition(me.matrixWorld);let De=H.distanceTo(le),_e=te.projectionMatrix.elements,Ge=me.projectionMatrix.elements,pt=_e[14]/(_e[10]-1),D=_e[14]/(_e[10]+1),tt=(_e[9]+1)/_e[5],Be=(_e[9]-1)/_e[5],Re=(_e[8]-1)/_e[0],Se=(Ge[8]+1)/Ge[0],nt=pt*Re,Me=pt*Se,Fe=De/(-Re+Se),ct=Fe*-Re;if(te.matrixWorld.decompose(Z.position,Z.quaternion,Z.scale),Z.translateX(ct),Z.translateZ(Fe),Z.matrixWorld.compose(Z.position,Z.quaternion,Z.scale),Z.matrixWorldInverse.copy(Z.matrixWorld).invert(),_e[10]===-1)Z.projectionMatrix.copy(te.projectionMatrix),Z.projectionMatrixInverse.copy(te.projectionMatrixInverse);else{let ht=pt+Fe,P=D+Fe,S=nt-ct,z=Me+(De-ct),Y=tt*D/P*ht,$=Be*D/P*ht;Z.projectionMatrix.makePerspective(S,z,Y,$,ht,P),Z.projectionMatrixInverse.copy(Z.projectionMatrix).invert()}}function ye(Z,te){te===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(te.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let te=Z.near,me=Z.far;A.texture!==null&&(A.depthNear>0&&(te=A.depthNear),A.depthFar>0&&(me=A.depthFar)),_.near=y.near=v.near=te,_.far=y.far=v.far=me,(L!==_.near||N!==_.far)&&(s.updateRenderState({depthNear:_.near,depthFar:_.far}),L=_.near,N=_.far),_.layers.mask=Z.layers.mask|6,v.layers.mask=_.layers.mask&3,y.layers.mask=_.layers.mask&5;let De=Z.parent,_e=_.cameras;ye(_,De);for(let Ge=0;Ge<_e.length;Ge++)ye(_e[Ge],De);_e.length===2?he(_,v,y):_.projectionMatrix.copy(v.projectionMatrix),Le(Z,_,De)};function Le(Z,te,me){me===null?Z.matrix.copy(te.matrixWorld):(Z.matrix.copy(me.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(te.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(te.projectionMatrix),Z.projectionMatrixInverse.copy(te.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=Xr*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return _},this.getFoveation=function(){if(!(d===null&&h===null))return c},this.setFoveation=function(Z){c=Z,d!==null&&(d.fixedFoveation=Z),h!==null&&h.fixedFoveation!==void 0&&(h.fixedFoveation=Z)},this.hasDepthSensing=function(){return A.texture!==null},this.getDepthSensingMesh=function(){return A.getMesh(_)},this.getCameraTexture=function(Z){return u[Z]};let we=null;function ze(Z,te){if(f=te.getViewerPose(l||a),g=te,f!==null){let me=f.views;h!==null&&(e.setRenderTargetFramebuffer(x,h.framebuffer),e.setRenderTarget(x));let De=!1;me.length!==_.cameras.length&&(_.cameras.length=0,De=!0);for(let D=0;D<me.length;D++){let tt=me[D],Be=null;if(h!==null)Be=h.getViewport(tt);else{let Se=p.getViewSubImage(d,tt);Be=Se.viewport,D===0&&(e.setRenderTargetTextures(x,Se.colorTexture,Se.depthStencilTexture),e.setRenderTarget(x))}let Re=E[D];Re===void 0&&(Re=new Ut,Re.layers.enable(D),Re.viewport=new dt,E[D]=Re),Re.matrix.fromArray(tt.transform.matrix),Re.matrix.decompose(Re.position,Re.quaternion,Re.scale),Re.projectionMatrix.fromArray(tt.projectionMatrix),Re.projectionMatrixInverse.copy(Re.projectionMatrix).invert(),Re.viewport.set(Be.x,Be.y,Be.width,Be.height),D===0&&(_.matrix.copy(Re.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale)),De===!0&&_.cameras.push(Re)}let _e=s.enabledFeatures;if(_e&&_e.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&m){p=n.getBinding();let D=p.getDepthInformation(me[0]);D&&D.isValid&&D.texture&&A.init(D,s.renderState)}if(_e&&_e.includes("camera-access")&&m){e.state.unbindTexture(),p=n.getBinding();for(let D=0;D<me.length;D++){let tt=me[D].camera;if(tt){let Be=u[tt];Be||(Be=new Zs,u[tt]=Be);let Re=p.getCameraImage(tt);Be.sourceTexture=Re}}}}for(let me=0;me<I.length;me++){let De=b[me],_e=I[me];De!==null&&_e!==void 0&&_e.update(De,te,l||a)}we&&we(Z,te),te.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:te}),g=null}let Ve=new du;Ve.setAnimationLoop(ze),this.setAnimationLoop=function(Z){we=Z},this.dispose=function(){}}},Di=new En,r0=new mt;function a0(i,e){function t(A,u){A.matrixAutoUpdate===!0&&A.updateMatrix(),u.value.copy(A.matrix)}function n(A,u){u.color.getRGB(A.fogColor.value,Rl(i)),u.isFog?(A.fogNear.value=u.near,A.fogFar.value=u.far):u.isFogExp2&&(A.fogDensity.value=u.density)}function s(A,u,T,M,x){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(A,u):u.isMeshToonMaterial?(r(A,u),p(A,u)):u.isMeshPhongMaterial?(r(A,u),f(A,u)):u.isMeshStandardMaterial?(r(A,u),d(A,u),u.isMeshPhysicalMaterial&&h(A,u,x)):u.isMeshMatcapMaterial?(r(A,u),g(A,u)):u.isMeshDepthMaterial?r(A,u):u.isMeshDistanceMaterial?(r(A,u),m(A,u)):u.isMeshNormalMaterial?r(A,u):u.isLineBasicMaterial?(a(A,u),u.isLineDashedMaterial&&o(A,u)):u.isPointsMaterial?c(A,u,T,M):u.isSpriteMaterial?l(A,u):u.isShadowMaterial?(A.color.value.copy(u.color),A.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(A,u){A.opacity.value=u.opacity,u.color&&A.diffuse.value.copy(u.color),u.emissive&&A.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(A.map.value=u.map,t(u.map,A.mapTransform)),u.alphaMap&&(A.alphaMap.value=u.alphaMap,t(u.alphaMap,A.alphaMapTransform)),u.bumpMap&&(A.bumpMap.value=u.bumpMap,t(u.bumpMap,A.bumpMapTransform),A.bumpScale.value=u.bumpScale,u.side===Pt&&(A.bumpScale.value*=-1)),u.normalMap&&(A.normalMap.value=u.normalMap,t(u.normalMap,A.normalMapTransform),A.normalScale.value.copy(u.normalScale),u.side===Pt&&A.normalScale.value.negate()),u.displacementMap&&(A.displacementMap.value=u.displacementMap,t(u.displacementMap,A.displacementMapTransform),A.displacementScale.value=u.displacementScale,A.displacementBias.value=u.displacementBias),u.emissiveMap&&(A.emissiveMap.value=u.emissiveMap,t(u.emissiveMap,A.emissiveMapTransform)),u.specularMap&&(A.specularMap.value=u.specularMap,t(u.specularMap,A.specularMapTransform)),u.alphaTest>0&&(A.alphaTest.value=u.alphaTest);let T=e.get(u),M=T.envMap,x=T.envMapRotation;M&&(A.envMap.value=M,Di.copy(x),Di.x*=-1,Di.y*=-1,Di.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(Di.y*=-1,Di.z*=-1),A.envMapRotation.value.setFromMatrix4(r0.makeRotationFromEuler(Di)),A.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,A.reflectivity.value=u.reflectivity,A.ior.value=u.ior,A.refractionRatio.value=u.refractionRatio),u.lightMap&&(A.lightMap.value=u.lightMap,A.lightMapIntensity.value=u.lightMapIntensity,t(u.lightMap,A.lightMapTransform)),u.aoMap&&(A.aoMap.value=u.aoMap,A.aoMapIntensity.value=u.aoMapIntensity,t(u.aoMap,A.aoMapTransform))}function a(A,u){A.diffuse.value.copy(u.color),A.opacity.value=u.opacity,u.map&&(A.map.value=u.map,t(u.map,A.mapTransform))}function o(A,u){A.dashSize.value=u.dashSize,A.totalSize.value=u.dashSize+u.gapSize,A.scale.value=u.scale}function c(A,u,T,M){A.diffuse.value.copy(u.color),A.opacity.value=u.opacity,A.size.value=u.size*T,A.scale.value=M*.5,u.map&&(A.map.value=u.map,t(u.map,A.uvTransform)),u.alphaMap&&(A.alphaMap.value=u.alphaMap,t(u.alphaMap,A.alphaMapTransform)),u.alphaTest>0&&(A.alphaTest.value=u.alphaTest)}function l(A,u){A.diffuse.value.copy(u.color),A.opacity.value=u.opacity,A.rotation.value=u.rotation,u.map&&(A.map.value=u.map,t(u.map,A.mapTransform)),u.alphaMap&&(A.alphaMap.value=u.alphaMap,t(u.alphaMap,A.alphaMapTransform)),u.alphaTest>0&&(A.alphaTest.value=u.alphaTest)}function f(A,u){A.specular.value.copy(u.specular),A.shininess.value=Math.max(u.shininess,1e-4)}function p(A,u){u.gradientMap&&(A.gradientMap.value=u.gradientMap)}function d(A,u){A.metalness.value=u.metalness,u.metalnessMap&&(A.metalnessMap.value=u.metalnessMap,t(u.metalnessMap,A.metalnessMapTransform)),A.roughness.value=u.roughness,u.roughnessMap&&(A.roughnessMap.value=u.roughnessMap,t(u.roughnessMap,A.roughnessMapTransform)),u.envMap&&(A.envMapIntensity.value=u.envMapIntensity)}function h(A,u,T){A.ior.value=u.ior,u.sheen>0&&(A.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),A.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(A.sheenColorMap.value=u.sheenColorMap,t(u.sheenColorMap,A.sheenColorMapTransform)),u.sheenRoughnessMap&&(A.sheenRoughnessMap.value=u.sheenRoughnessMap,t(u.sheenRoughnessMap,A.sheenRoughnessMapTransform))),u.clearcoat>0&&(A.clearcoat.value=u.clearcoat,A.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(A.clearcoatMap.value=u.clearcoatMap,t(u.clearcoatMap,A.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(A.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,t(u.clearcoatRoughnessMap,A.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(A.clearcoatNormalMap.value=u.clearcoatNormalMap,t(u.clearcoatNormalMap,A.clearcoatNormalMapTransform),A.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===Pt&&A.clearcoatNormalScale.value.negate())),u.dispersion>0&&(A.dispersion.value=u.dispersion),u.iridescence>0&&(A.iridescence.value=u.iridescence,A.iridescenceIOR.value=u.iridescenceIOR,A.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],A.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(A.iridescenceMap.value=u.iridescenceMap,t(u.iridescenceMap,A.iridescenceMapTransform)),u.iridescenceThicknessMap&&(A.iridescenceThicknessMap.value=u.iridescenceThicknessMap,t(u.iridescenceThicknessMap,A.iridescenceThicknessMapTransform))),u.transmission>0&&(A.transmission.value=u.transmission,A.transmissionSamplerMap.value=T.texture,A.transmissionSamplerSize.value.set(T.width,T.height),u.transmissionMap&&(A.transmissionMap.value=u.transmissionMap,t(u.transmissionMap,A.transmissionMapTransform)),A.thickness.value=u.thickness,u.thicknessMap&&(A.thicknessMap.value=u.thicknessMap,t(u.thicknessMap,A.thicknessMapTransform)),A.attenuationDistance.value=u.attenuationDistance,A.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(A.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(A.anisotropyMap.value=u.anisotropyMap,t(u.anisotropyMap,A.anisotropyMapTransform))),A.specularIntensity.value=u.specularIntensity,A.specularColor.value.copy(u.specularColor),u.specularColorMap&&(A.specularColorMap.value=u.specularColorMap,t(u.specularColorMap,A.specularColorMapTransform)),u.specularIntensityMap&&(A.specularIntensityMap.value=u.specularIntensityMap,t(u.specularIntensityMap,A.specularIntensityMapTransform))}function g(A,u){u.matcap&&(A.matcap.value=u.matcap)}function m(A,u){let T=e.get(u).light;A.referencePosition.value.setFromMatrixPosition(T.matrixWorld),A.nearDistance.value=T.shadow.camera.near,A.farDistance.value=T.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function o0(i,e,t,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(T,M){let x=M.program;n.uniformBlockBinding(T,x)}function l(T,M){let x=s[T.id];x===void 0&&(g(T),x=f(T),s[T.id]=x,T.addEventListener("dispose",A));let I=M.program;n.updateUBOMapping(T,I);let b=e.render.frame;r[T.id]!==b&&(d(T),r[T.id]=b)}function f(T){let M=p();T.__bindingPointIndex=M;let x=i.createBuffer(),I=T.__size,b=T.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,I,b),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,x),x}function p(){for(let T=0;T<o;T++)if(a.indexOf(T)===-1)return a.push(T),T;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(T){let M=s[T.id],x=T.uniforms,I=T.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let b=0,R=x.length;b<R;b++){let C=Array.isArray(x[b])?x[b]:[x[b]];for(let v=0,y=C.length;v<y;v++){let E=C[v];if(h(E,b,v,I)===!0){let _=E.__offset,L=Array.isArray(E.value)?E.value:[E.value],N=0;for(let k=0;k<L.length;k++){let B=L[k],ee=m(B);typeof B=="number"||typeof B=="boolean"?(E.__data[0]=B,i.bufferSubData(i.UNIFORM_BUFFER,_+N,E.__data)):B.isMatrix3?(E.__data[0]=B.elements[0],E.__data[1]=B.elements[1],E.__data[2]=B.elements[2],E.__data[3]=0,E.__data[4]=B.elements[3],E.__data[5]=B.elements[4],E.__data[6]=B.elements[5],E.__data[7]=0,E.__data[8]=B.elements[6],E.__data[9]=B.elements[7],E.__data[10]=B.elements[8],E.__data[11]=0):(B.toArray(E.__data,N),N+=ee.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,_,E.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(T,M,x,I){let b=T.value,R=M+"_"+x;if(I[R]===void 0)return typeof b=="number"||typeof b=="boolean"?I[R]=b:I[R]=b.clone(),!0;{let C=I[R];if(typeof b=="number"||typeof b=="boolean"){if(C!==b)return I[R]=b,!0}else if(C.equals(b)===!1)return C.copy(b),!0}return!1}function g(T){let M=T.uniforms,x=0,I=16;for(let R=0,C=M.length;R<C;R++){let v=Array.isArray(M[R])?M[R]:[M[R]];for(let y=0,E=v.length;y<E;y++){let _=v[y],L=Array.isArray(_.value)?_.value:[_.value];for(let N=0,k=L.length;N<k;N++){let B=L[N],ee=m(B),H=x%I,le=H%ee.boundary,he=H+le;x+=le,he!==0&&I-he<ee.storage&&(x+=I-he),_.__data=new Float32Array(ee.storage/Float32Array.BYTES_PER_ELEMENT),_.__offset=x,x+=ee.storage}}}let b=x%I;return b>0&&(x+=I-b),T.__size=x,T.__cache={},this}function m(T){let M={boundary:0,storage:0};return typeof T=="number"||typeof T=="boolean"?(M.boundary=4,M.storage=4):T.isVector2?(M.boundary=8,M.storage=8):T.isVector3||T.isColor?(M.boundary=16,M.storage=12):T.isVector4?(M.boundary=16,M.storage=16):T.isMatrix3?(M.boundary=48,M.storage=48):T.isMatrix4?(M.boundary=64,M.storage=64):T.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",T),M}function A(T){let M=T.target;M.removeEventListener("dispose",A);let x=a.indexOf(M.__bindingPointIndex);a.splice(x,1),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function u(){for(let T in s)i.deleteBuffer(s[T]);a=[],s={},r={}}return{bind:c,update:l,dispose:u}}var ao=class{constructor(e={}){let{canvas:t=zh(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:p=!1,reversedDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let h;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");h=n.getContextAttributes().alpha}else h=a;let g=new Uint32Array(4),m=new Int32Array(4),A=null,u=null,T=[],M=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Gn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let x=this,I=!1;this._outputColorSpace=It;let b=0,R=0,C=null,v=-1,y=null,E=new dt,_=new dt,L=null,N=new He(0),k=0,B=t.width,ee=t.height,H=1,le=null,he=null,ye=new dt(0,0,B,ee),Le=new dt(0,0,B,ee),we=!1,ze=new us,Ve=!1,Z=!1,te=new mt,me=new V,De=new dt,_e={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ge=!1;function pt(){return C===null?H:1}let D=n;function tt(w,F){return t.getContext(w,F)}try{let w={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:f,failIfMajorPerformanceCaveat:p};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${ha}`),t.addEventListener("webglcontextlost",se,!1),t.addEventListener("webglcontextrestored",pe,!1),t.addEventListener("webglcontextcreationerror",ae,!1),D===null){let F="webgl2";if(D=tt(F,w),D===null)throw tt(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let Be,Re,Se,nt,Me,Fe,ct,ht,P,S,z,Y,$,X,q,K,ue,ne,J,re,fe,oe,ie,ge;function U(){Be=new TA(D),Be.init(),oe=new n0(D,Be),Re=new xA(D,Be,e,oe),Se=new e0(D,Be),Re.reversedDepthBuffer&&d&&Se.buffers.depth.setReversed(!0),nt=new CA(D),Me=new km,Fe=new t0(D,Be,Se,Me,Re,oe,nt),ct=new yA(x),ht=new EA(x),P=new Uf(D),ie=new mA(D,P),S=new wA(D,P,nt,ie),z=new IA(D,S,P,nt),J=new RA(D,Re,Fe),K=new vA(Me),Y=new Hm(x,ct,ht,Be,Re,ie,K),$=new a0(x,Me),X=new Gm,q=new Qm(Be),ne=new AA(x,ct,ht,Se,z,h,c),ue=new jm(x,z,Re),ge=new o0(D,nt,Re,Se),re=new gA(D,Be,nt),fe=new _A(D,Be,nt),nt.programs=Y.programs,x.capabilities=Re,x.extensions=Be,x.properties=Me,x.renderLists=X,x.shadowMap=ue,x.state=Se,x.info=nt}U();let j=new Yl(x,D);this.xr=j,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){let w=Be.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=Be.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(w){w!==void 0&&(H=w,this.setSize(B,ee,!1))},this.getSize=function(w){return w.set(B,ee)},this.setSize=function(w,F,G=!0){if(j.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}B=w,ee=F,t.width=Math.floor(w*H),t.height=Math.floor(F*H),G===!0&&(t.style.width=w+"px",t.style.height=F+"px"),this.setViewport(0,0,w,F)},this.getDrawingBufferSize=function(w){return w.set(B*H,ee*H).floor()},this.setDrawingBufferSize=function(w,F,G){B=w,ee=F,H=G,t.width=Math.floor(w*G),t.height=Math.floor(F*G),this.setViewport(0,0,w,F)},this.getCurrentViewport=function(w){return w.copy(E)},this.getViewport=function(w){return w.copy(ye)},this.setViewport=function(w,F,G,W){w.isVector4?ye.set(w.x,w.y,w.z,w.w):ye.set(w,F,G,W),Se.viewport(E.copy(ye).multiplyScalar(H).round())},this.getScissor=function(w){return w.copy(Le)},this.setScissor=function(w,F,G,W){w.isVector4?Le.set(w.x,w.y,w.z,w.w):Le.set(w,F,G,W),Se.scissor(_.copy(Le).multiplyScalar(H).round())},this.getScissorTest=function(){return we},this.setScissorTest=function(w){Se.setScissorTest(we=w)},this.setOpaqueSort=function(w){le=w},this.setTransparentSort=function(w){he=w},this.getClearColor=function(w){return w.copy(ne.getClearColor())},this.setClearColor=function(){ne.setClearColor(...arguments)},this.getClearAlpha=function(){return ne.getClearAlpha()},this.setClearAlpha=function(){ne.setClearAlpha(...arguments)},this.clear=function(w=!0,F=!0,G=!0){let W=0;if(w){let O=!1;if(C!==null){let ce=C.texture.format;O=ce===wa||ce===Ta||ce===Ea}if(O){let ce=C.texture.type,Ae=ce===yn||ce===ai||ce===fs||ce===ps||ce===ba||ce===Sa,Ee=ne.getClearColor(),xe=ne.getClearAlpha(),Pe=Ee.r,Ne=Ee.g,Ce=Ee.b;Ae?(g[0]=Pe,g[1]=Ne,g[2]=Ce,g[3]=xe,D.clearBufferuiv(D.COLOR,0,g)):(m[0]=Pe,m[1]=Ne,m[2]=Ce,m[3]=xe,D.clearBufferiv(D.COLOR,0,m))}else W|=D.COLOR_BUFFER_BIT}F&&(W|=D.DEPTH_BUFFER_BIT),G&&(W|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",se,!1),t.removeEventListener("webglcontextrestored",pe,!1),t.removeEventListener("webglcontextcreationerror",ae,!1),ne.dispose(),X.dispose(),q.dispose(),Me.dispose(),ct.dispose(),ht.dispose(),z.dispose(),ie.dispose(),ge.dispose(),Y.dispose(),j.dispose(),j.removeEventListener("sessionstart",Mn),j.removeEventListener("sessionend",hc),di.stop()};function se(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),I=!0}function pe(){console.log("THREE.WebGLRenderer: Context Restored."),I=!1;let w=nt.autoReset,F=ue.enabled,G=ue.autoUpdate,W=ue.needsUpdate,O=ue.type;U(),nt.autoReset=w,ue.enabled=F,ue.autoUpdate=G,ue.needsUpdate=W,ue.type=O}function ae(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function Q(w){let F=w.target;F.removeEventListener("dispose",Q),ve(F)}function ve(w){Ue(w),Me.remove(w)}function Ue(w){let F=Me.get(w).programs;F!==void 0&&(F.forEach(function(G){Y.releaseProgram(G)}),w.isShaderMaterial&&Y.releaseShaderCache(w))}this.renderBufferDirect=function(w,F,G,W,O,ce){F===null&&(F=_e);let Ae=O.isMesh&&O.matrixWorld.determinant()<0,Ee=Nu(w,F,G,W,O);Se.setMaterial(W,Ae);let xe=G.index,Pe=1;if(W.wireframe===!0){if(xe=S.getWireframeAttribute(G),xe===void 0)return;Pe=2}let Ne=G.drawRange,Ce=G.attributes.position,Xe=Ne.start*Pe,je=(Ne.start+Ne.count)*Pe;ce!==null&&(Xe=Math.max(Xe,ce.start*Pe),je=Math.min(je,(ce.start+ce.count)*Pe)),xe!==null?(Xe=Math.max(Xe,0),je=Math.min(je,xe.count)):Ce!=null&&(Xe=Math.max(Xe,0),je=Math.min(je,Ce.count));let At=je-Xe;if(At<0||At===1/0)return;ie.setup(O,W,Ee,G,xe);let st,it=re;if(xe!==null&&(st=P.get(xe),it=fe,it.setIndex(st)),O.isMesh)W.wireframe===!0?(Se.setLineWidth(W.wireframeLinewidth*pt()),it.setMode(D.LINES)):it.setMode(D.TRIANGLES);else if(O.isLine){let Ie=W.linewidth;Ie===void 0&&(Ie=1),Se.setLineWidth(Ie*pt()),O.isLineSegments?it.setMode(D.LINES):O.isLineLoop?it.setMode(D.LINE_LOOP):it.setMode(D.LINE_STRIP)}else O.isPoints?it.setMode(D.POINTS):O.isSprite&&it.setMode(D.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)as("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),it.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(Be.get("WEBGL_multi_draw"))it.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{let Ie=O._multiDrawStarts,ut=O._multiDrawCounts,Qe=O._multiDrawCount,qt=xe?P.get(xe).bytesPerElement:1,Wi=Me.get(W).currentProgram.getUniforms();for(let Zt=0;Zt<Qe;Zt++)Wi.setValue(D,"_gl_DrawID",Zt),it.render(Ie[Zt]/qt,ut[Zt])}else if(O.isInstancedMesh)it.renderInstances(Xe,At,O.count);else if(G.isInstancedBufferGeometry){let Ie=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,ut=Math.min(G.instanceCount,Ie);it.renderInstances(Xe,At,ut)}else it.render(Xe,At)};function We(w,F,G){w.transparent===!0&&w.side===Xt&&w.forceSinglePass===!1?(w.side=Pt,w.needsUpdate=!0,gr(w,F,G),w.side=zn,w.needsUpdate=!0,gr(w,F,G),w.side=Xt):gr(w,F,G)}this.compile=function(w,F,G=null){G===null&&(G=w),u=q.get(G),u.init(F),M.push(u),G.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(u.pushLight(O),O.castShadow&&u.pushShadow(O))}),w!==G&&w.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(u.pushLight(O),O.castShadow&&u.pushShadow(O))}),u.setupLights();let W=new Set;return w.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;let ce=O.material;if(ce)if(Array.isArray(ce))for(let Ae=0;Ae<ce.length;Ae++){let Ee=ce[Ae];We(Ee,G,O),W.add(Ee)}else We(ce,G,O),W.add(ce)}),u=M.pop(),W},this.compileAsync=function(w,F,G=null){let W=this.compile(w,F,G);return new Promise(O=>{function ce(){if(W.forEach(function(Ae){Me.get(Ae).currentProgram.isReady()&&W.delete(Ae)}),W.size===0){O(w);return}setTimeout(ce,10)}Be.get("KHR_parallel_shader_compile")!==null?ce():setTimeout(ce,10)})};let qe=null;function un(w){qe&&qe(w)}function Mn(){di.stop()}function hc(){di.start()}let di=new du;di.setAnimationLoop(un),typeof self<"u"&&di.setContext(self),this.setAnimationLoop=function(w){qe=w,j.setAnimationLoop(w),w===null?di.stop():di.start()},j.addEventListener("sessionstart",Mn),j.addEventListener("sessionend",hc),this.render=function(w,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),j.enabled===!0&&j.isPresenting===!0&&(j.cameraAutoUpdate===!0&&j.updateCamera(F),F=j.getCamera()),w.isScene===!0&&w.onBeforeRender(x,w,F,C),u=q.get(w,M.length),u.init(F),M.push(u),te.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),ze.setFromProjectionMatrix(te,mn,F.reversedDepth),Z=this.localClippingEnabled,Ve=K.init(this.clippingPlanes,Z),A=X.get(w,T.length),A.init(),T.push(A),j.enabled===!0&&j.isPresenting===!0){let ce=x.xr.getDepthSensingMesh();ce!==null&&wo(ce,F,-1/0,x.sortObjects)}wo(w,F,0,x.sortObjects),A.finish(),x.sortObjects===!0&&A.sort(le,he),Ge=j.enabled===!1||j.isPresenting===!1||j.hasDepthSensing()===!1,Ge&&ne.addToRenderList(A,w),this.info.render.frame++,Ve===!0&&K.beginShadows();let G=u.state.shadowsArray;ue.render(G,w,F),Ve===!0&&K.endShadows(),this.info.autoReset===!0&&this.info.reset();let W=A.opaque,O=A.transmissive;if(u.setupLights(),F.isArrayCamera){let ce=F.cameras;if(O.length>0)for(let Ae=0,Ee=ce.length;Ae<Ee;Ae++){let xe=ce[Ae];fc(W,O,w,xe)}Ge&&ne.render(w);for(let Ae=0,Ee=ce.length;Ae<Ee;Ae++){let xe=ce[Ae];uc(A,w,xe,xe.viewport)}}else O.length>0&&fc(W,O,w,F),Ge&&ne.render(w),uc(A,w,F);C!==null&&R===0&&(Fe.updateMultisampleRenderTarget(C),Fe.updateRenderTargetMipmap(C)),w.isScene===!0&&w.onAfterRender(x,w,F),ie.resetDefaultState(),v=-1,y=null,M.pop(),M.length>0?(u=M[M.length-1],Ve===!0&&K.setGlobalState(x.clippingPlanes,u.state.camera)):u=null,T.pop(),T.length>0?A=T[T.length-1]:A=null};function wo(w,F,G,W){if(w.visible===!1)return;if(w.layers.test(F.layers)){if(w.isGroup)G=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(F);else if(w.isLight)u.pushLight(w),w.castShadow&&u.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||ze.intersectsSprite(w)){W&&De.setFromMatrixPosition(w.matrixWorld).applyMatrix4(te);let Ae=z.update(w),Ee=w.material;Ee.visible&&A.push(w,Ae,Ee,G,De.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||ze.intersectsObject(w))){let Ae=z.update(w),Ee=w.material;if(W&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),De.copy(w.boundingSphere.center)):(Ae.boundingSphere===null&&Ae.computeBoundingSphere(),De.copy(Ae.boundingSphere.center)),De.applyMatrix4(w.matrixWorld).applyMatrix4(te)),Array.isArray(Ee)){let xe=Ae.groups;for(let Pe=0,Ne=xe.length;Pe<Ne;Pe++){let Ce=xe[Pe],Xe=Ee[Ce.materialIndex];Xe&&Xe.visible&&A.push(w,Ae,Xe,G,De.z,Ce)}}else Ee.visible&&A.push(w,Ae,Ee,G,De.z,null)}}let ce=w.children;for(let Ae=0,Ee=ce.length;Ae<Ee;Ae++)wo(ce[Ae],F,G,W)}function uc(w,F,G,W){let O=w.opaque,ce=w.transmissive,Ae=w.transparent;u.setupLightsView(G),Ve===!0&&K.setGlobalState(x.clippingPlanes,G),W&&Se.viewport(E.copy(W)),O.length>0&&mr(O,F,G),ce.length>0&&mr(ce,F,G),Ae.length>0&&mr(Ae,F,G),Se.buffers.depth.setTest(!0),Se.buffers.depth.setMask(!0),Se.buffers.color.setMask(!0),Se.setPolygonOffset(!1)}function fc(w,F,G,W){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;u.state.transmissionRenderTarget[W.id]===void 0&&(u.state.transmissionRenderTarget[W.id]=new Sn(1,1,{generateMipmaps:!0,type:Be.has("EXT_color_buffer_half_float")||Be.has("EXT_color_buffer_float")?ds:yn,minFilter:ri,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ze.workingColorSpace}));let ce=u.state.transmissionRenderTarget[W.id],Ae=W.viewport||E;ce.setSize(Ae.z*x.transmissionResolutionScale,Ae.w*x.transmissionResolutionScale);let Ee=x.getRenderTarget(),xe=x.getActiveCubeFace(),Pe=x.getActiveMipmapLevel();x.setRenderTarget(ce),x.getClearColor(N),k=x.getClearAlpha(),k<1&&x.setClearColor(16777215,.5),x.clear(),Ge&&ne.render(G);let Ne=x.toneMapping;x.toneMapping=Gn;let Ce=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),u.setupLightsView(W),Ve===!0&&K.setGlobalState(x.clippingPlanes,W),mr(w,G,W),Fe.updateMultisampleRenderTarget(ce),Fe.updateRenderTargetMipmap(ce),Be.has("WEBGL_multisampled_render_to_texture")===!1){let Xe=!1;for(let je=0,At=F.length;je<At;je++){let st=F[je],it=st.object,Ie=st.geometry,ut=st.material,Qe=st.group;if(ut.side===Xt&&it.layers.test(W.layers)){let qt=ut.side;ut.side=Pt,ut.needsUpdate=!0,dc(it,G,W,Ie,ut,Qe),ut.side=qt,ut.needsUpdate=!0,Xe=!0}}Xe===!0&&(Fe.updateMultisampleRenderTarget(ce),Fe.updateRenderTargetMipmap(ce))}x.setRenderTarget(Ee,xe,Pe),x.setClearColor(N,k),Ce!==void 0&&(W.viewport=Ce),x.toneMapping=Ne}function mr(w,F,G){let W=F.isScene===!0?F.overrideMaterial:null;for(let O=0,ce=w.length;O<ce;O++){let Ae=w[O],Ee=Ae.object,xe=Ae.geometry,Pe=Ae.group,Ne=Ae.material;Ne.allowOverride===!0&&W!==null&&(Ne=W),Ee.layers.test(G.layers)&&dc(Ee,F,G,xe,Ne,Pe)}}function dc(w,F,G,W,O,ce){w.onBeforeRender(x,F,G,W,O,ce),w.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),O.onBeforeRender(x,F,G,W,w,ce),O.transparent===!0&&O.side===Xt&&O.forceSinglePass===!1?(O.side=Pt,O.needsUpdate=!0,x.renderBufferDirect(G,F,W,O,w,ce),O.side=zn,O.needsUpdate=!0,x.renderBufferDirect(G,F,W,O,w,ce),O.side=Xt):x.renderBufferDirect(G,F,W,O,w,ce),w.onAfterRender(x,F,G,W,O,ce)}function gr(w,F,G){F.isScene!==!0&&(F=_e);let W=Me.get(w),O=u.state.lights,ce=u.state.shadowsArray,Ae=O.state.version,Ee=Y.getParameters(w,O.state,ce,F,G),xe=Y.getProgramCacheKey(Ee),Pe=W.programs;W.environment=w.isMeshStandardMaterial?F.environment:null,W.fog=F.fog,W.envMap=(w.isMeshStandardMaterial?ht:ct).get(w.envMap||W.environment),W.envMapRotation=W.environment!==null&&w.envMap===null?F.environmentRotation:w.envMapRotation,Pe===void 0&&(w.addEventListener("dispose",Q),Pe=new Map,W.programs=Pe);let Ne=Pe.get(xe);if(Ne!==void 0){if(W.currentProgram===Ne&&W.lightsStateVersion===Ae)return Ac(w,Ee),Ne}else Ee.uniforms=Y.getUniforms(w),w.onBeforeCompile(Ee,x),Ne=Y.acquireProgram(Ee,xe),Pe.set(xe,Ne),W.uniforms=Ee.uniforms;let Ce=W.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Ce.clippingPlanes=K.uniform),Ac(w,Ee),W.needsLights=Fu(w),W.lightsStateVersion=Ae,W.needsLights&&(Ce.ambientLightColor.value=O.state.ambient,Ce.lightProbe.value=O.state.probe,Ce.directionalLights.value=O.state.directional,Ce.directionalLightShadows.value=O.state.directionalShadow,Ce.spotLights.value=O.state.spot,Ce.spotLightShadows.value=O.state.spotShadow,Ce.rectAreaLights.value=O.state.rectArea,Ce.ltc_1.value=O.state.rectAreaLTC1,Ce.ltc_2.value=O.state.rectAreaLTC2,Ce.pointLights.value=O.state.point,Ce.pointLightShadows.value=O.state.pointShadow,Ce.hemisphereLights.value=O.state.hemi,Ce.directionalShadowMap.value=O.state.directionalShadowMap,Ce.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Ce.spotShadowMap.value=O.state.spotShadowMap,Ce.spotLightMatrix.value=O.state.spotLightMatrix,Ce.spotLightMap.value=O.state.spotLightMap,Ce.pointShadowMap.value=O.state.pointShadowMap,Ce.pointShadowMatrix.value=O.state.pointShadowMatrix),W.currentProgram=Ne,W.uniformsList=null,Ne}function pc(w){if(w.uniformsList===null){let F=w.currentProgram.getUniforms();w.uniformsList=xs.seqWithValue(F.seq,w.uniforms)}return w.uniformsList}function Ac(w,F){let G=Me.get(w);G.outputColorSpace=F.outputColorSpace,G.batching=F.batching,G.batchingColor=F.batchingColor,G.instancing=F.instancing,G.instancingColor=F.instancingColor,G.instancingMorph=F.instancingMorph,G.skinning=F.skinning,G.morphTargets=F.morphTargets,G.morphNormals=F.morphNormals,G.morphColors=F.morphColors,G.morphTargetsCount=F.morphTargetsCount,G.numClippingPlanes=F.numClippingPlanes,G.numIntersection=F.numClipIntersection,G.vertexAlphas=F.vertexAlphas,G.vertexTangents=F.vertexTangents,G.toneMapping=F.toneMapping}function Nu(w,F,G,W,O){F.isScene!==!0&&(F=_e),Fe.resetTextureUnits();let ce=F.fog,Ae=W.isMeshStandardMaterial?F.environment:null,Ee=C===null?x.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:Si,xe=(W.isMeshStandardMaterial?ht:ct).get(W.envMap||Ae),Pe=W.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,Ne=!!G.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),Ce=!!G.morphAttributes.position,Xe=!!G.morphAttributes.normal,je=!!G.morphAttributes.color,At=Gn;W.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(At=x.toneMapping);let st=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,it=st!==void 0?st.length:0,Ie=Me.get(W),ut=u.state.lights;if(Ve===!0&&(Z===!0||w!==y)){let zt=w===y&&W.id===v;K.setState(W,w,zt)}let Qe=!1;W.version===Ie.__version?(Ie.needsLights&&Ie.lightsStateVersion!==ut.state.version||Ie.outputColorSpace!==Ee||O.isBatchedMesh&&Ie.batching===!1||!O.isBatchedMesh&&Ie.batching===!0||O.isBatchedMesh&&Ie.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Ie.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Ie.instancing===!1||!O.isInstancedMesh&&Ie.instancing===!0||O.isSkinnedMesh&&Ie.skinning===!1||!O.isSkinnedMesh&&Ie.skinning===!0||O.isInstancedMesh&&Ie.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Ie.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Ie.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Ie.instancingMorph===!1&&O.morphTexture!==null||Ie.envMap!==xe||W.fog===!0&&Ie.fog!==ce||Ie.numClippingPlanes!==void 0&&(Ie.numClippingPlanes!==K.numPlanes||Ie.numIntersection!==K.numIntersection)||Ie.vertexAlphas!==Pe||Ie.vertexTangents!==Ne||Ie.morphTargets!==Ce||Ie.morphNormals!==Xe||Ie.morphColors!==je||Ie.toneMapping!==At||Ie.morphTargetsCount!==it)&&(Qe=!0):(Qe=!0,Ie.__version=W.version);let qt=Ie.currentProgram;Qe===!0&&(qt=gr(W,F,O));let Wi=!1,Zt=!1,_s=!1,ft=qt.getUniforms(),rn=Ie.uniforms;if(Se.useProgram(qt.program)&&(Wi=!0,Zt=!0,_s=!0),W.id!==v&&(v=W.id,Zt=!0),Wi||y!==w){Se.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),ft.setValue(D,"projectionMatrix",w.projectionMatrix),ft.setValue(D,"viewMatrix",w.matrixWorldInverse);let Vt=ft.map.cameraPosition;Vt!==void 0&&Vt.setValue(D,me.setFromMatrixPosition(w.matrixWorld)),Re.logarithmicDepthBuffer&&ft.setValue(D,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&ft.setValue(D,"isOrthographic",w.isOrthographicCamera===!0),y!==w&&(y=w,Zt=!0,_s=!0)}if(O.isSkinnedMesh){ft.setOptional(D,O,"bindMatrix"),ft.setOptional(D,O,"bindMatrixInverse");let zt=O.skeleton;zt&&(zt.boneTexture===null&&zt.computeBoneTexture(),ft.setValue(D,"boneTexture",zt.boneTexture,Fe))}O.isBatchedMesh&&(ft.setOptional(D,O,"batchingTexture"),ft.setValue(D,"batchingTexture",O._matricesTexture,Fe),ft.setOptional(D,O,"batchingIdTexture"),ft.setValue(D,"batchingIdTexture",O._indirectTexture,Fe),ft.setOptional(D,O,"batchingColorTexture"),O._colorsTexture!==null&&ft.setValue(D,"batchingColorTexture",O._colorsTexture,Fe));let an=G.morphAttributes;if((an.position!==void 0||an.normal!==void 0||an.color!==void 0)&&J.update(O,G,qt),(Zt||Ie.receiveShadow!==O.receiveShadow)&&(Ie.receiveShadow=O.receiveShadow,ft.setValue(D,"receiveShadow",O.receiveShadow)),W.isMeshGouraudMaterial&&W.envMap!==null&&(rn.envMap.value=xe,rn.flipEnvMap.value=xe.isCubeTexture&&xe.isRenderTargetTexture===!1?-1:1),W.isMeshStandardMaterial&&W.envMap===null&&F.environment!==null&&(rn.envMapIntensity.value=F.environmentIntensity),Zt&&(ft.setValue(D,"toneMappingExposure",x.toneMappingExposure),Ie.needsLights&&Bu(rn,_s),ce&&W.fog===!0&&$.refreshFogUniforms(rn,ce),$.refreshMaterialUniforms(rn,W,H,ee,u.state.transmissionRenderTarget[w.id]),xs.upload(D,pc(Ie),rn,Fe)),W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(xs.upload(D,pc(Ie),rn,Fe),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&ft.setValue(D,"center",O.center),ft.setValue(D,"modelViewMatrix",O.modelViewMatrix),ft.setValue(D,"normalMatrix",O.normalMatrix),ft.setValue(D,"modelMatrix",O.matrixWorld),W.isShaderMaterial||W.isRawShaderMaterial){let zt=W.uniformsGroups;for(let Vt=0,_o=zt.length;Vt<_o;Vt++){let pi=zt[Vt];ge.update(pi,qt),ge.bind(pi,qt)}}return qt}function Bu(w,F){w.ambientLightColor.needsUpdate=F,w.lightProbe.needsUpdate=F,w.directionalLights.needsUpdate=F,w.directionalLightShadows.needsUpdate=F,w.pointLights.needsUpdate=F,w.pointLightShadows.needsUpdate=F,w.spotLights.needsUpdate=F,w.spotLightShadows.needsUpdate=F,w.rectAreaLights.needsUpdate=F,w.hemisphereLights.needsUpdate=F}function Fu(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return b},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(w,F,G){let W=Me.get(w);W.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,W.__autoAllocateDepthBuffer===!1&&(W.__useRenderToTexture=!1),Me.get(w.texture).__webglTexture=F,Me.get(w.depthTexture).__webglTexture=W.__autoAllocateDepthBuffer?void 0:G,W.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,F){let G=Me.get(w);G.__webglFramebuffer=F,G.__useDefaultFramebuffer=F===void 0};let Ou=D.createFramebuffer();this.setRenderTarget=function(w,F=0,G=0){C=w,b=F,R=G;let W=!0,O=null,ce=!1,Ae=!1;if(w){let xe=Me.get(w);if(xe.__useDefaultFramebuffer!==void 0)Se.bindFramebuffer(D.FRAMEBUFFER,null),W=!1;else if(xe.__webglFramebuffer===void 0)Fe.setupRenderTarget(w);else if(xe.__hasExternalTextures)Fe.rebindTextures(w,Me.get(w.texture).__webglTexture,Me.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let Ce=w.depthTexture;if(xe.__boundDepthTexture!==Ce){if(Ce!==null&&Me.has(Ce)&&(w.width!==Ce.image.width||w.height!==Ce.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Fe.setupDepthRenderbuffer(w)}}let Pe=w.texture;(Pe.isData3DTexture||Pe.isDataArrayTexture||Pe.isCompressedArrayTexture)&&(Ae=!0);let Ne=Me.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Ne[F])?O=Ne[F][G]:O=Ne[F],ce=!0):w.samples>0&&Fe.useMultisampledRTT(w)===!1?O=Me.get(w).__webglMultisampledFramebuffer:Array.isArray(Ne)?O=Ne[G]:O=Ne,E.copy(w.viewport),_.copy(w.scissor),L=w.scissorTest}else E.copy(ye).multiplyScalar(H).floor(),_.copy(Le).multiplyScalar(H).floor(),L=we;if(G!==0&&(O=Ou),Se.bindFramebuffer(D.FRAMEBUFFER,O)&&W&&Se.drawBuffers(w,O),Se.viewport(E),Se.scissor(_),Se.setScissorTest(L),ce){let xe=Me.get(w.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+F,xe.__webglTexture,G)}else if(Ae){let xe=F;for(let Pe=0;Pe<w.textures.length;Pe++){let Ne=Me.get(w.textures[Pe]);D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0+Pe,Ne.__webglTexture,G,xe)}}else if(w!==null&&G!==0){let xe=Me.get(w.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,xe.__webglTexture,G)}v=-1},this.readRenderTargetPixels=function(w,F,G,W,O,ce,Ae,Ee=0){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let xe=Me.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Ae!==void 0&&(xe=xe[Ae]),xe){Se.bindFramebuffer(D.FRAMEBUFFER,xe);try{let Pe=w.textures[Ee],Ne=Pe.format,Ce=Pe.type;if(!Re.textureFormatReadable(Ne)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Re.textureTypeReadable(Ce)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=w.width-W&&G>=0&&G<=w.height-O&&(w.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+Ee),D.readPixels(F,G,W,O,oe.convert(Ne),oe.convert(Ce),ce))}finally{let Pe=C!==null?Me.get(C).__webglFramebuffer:null;Se.bindFramebuffer(D.FRAMEBUFFER,Pe)}}},this.readRenderTargetPixelsAsync=async function(w,F,G,W,O,ce,Ae,Ee=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let xe=Me.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Ae!==void 0&&(xe=xe[Ae]),xe)if(F>=0&&F<=w.width-W&&G>=0&&G<=w.height-O){Se.bindFramebuffer(D.FRAMEBUFFER,xe);let Pe=w.textures[Ee],Ne=Pe.format,Ce=Pe.type;if(!Re.textureFormatReadable(Ne))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Re.textureTypeReadable(Ce))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Xe=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,Xe),D.bufferData(D.PIXEL_PACK_BUFFER,ce.byteLength,D.STREAM_READ),w.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+Ee),D.readPixels(F,G,W,O,oe.convert(Ne),oe.convert(Ce),0);let je=C!==null?Me.get(C).__webglFramebuffer:null;Se.bindFramebuffer(D.FRAMEBUFFER,je);let At=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await Hh(D,At,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,Xe),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,ce),D.deleteBuffer(Xe),D.deleteSync(At),ce}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,F=null,G=0){let W=Math.pow(2,-G),O=Math.floor(w.image.width*W),ce=Math.floor(w.image.height*W),Ae=F!==null?F.x:0,Ee=F!==null?F.y:0;Fe.setTexture2D(w,0),D.copyTexSubImage2D(D.TEXTURE_2D,G,0,0,Ae,Ee,O,ce),Se.unbindTexture()};let zu=D.createFramebuffer(),Hu=D.createFramebuffer();this.copyTextureToTexture=function(w,F,G=null,W=null,O=0,ce=null){ce===null&&(O!==0?(as("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ce=O,O=0):ce=0);let Ae,Ee,xe,Pe,Ne,Ce,Xe,je,At,st=w.isCompressedTexture?w.mipmaps[ce]:w.image;if(G!==null)Ae=G.max.x-G.min.x,Ee=G.max.y-G.min.y,xe=G.isBox3?G.max.z-G.min.z:1,Pe=G.min.x,Ne=G.min.y,Ce=G.isBox3?G.min.z:0;else{let an=Math.pow(2,-O);Ae=Math.floor(st.width*an),Ee=Math.floor(st.height*an),w.isDataArrayTexture?xe=st.depth:w.isData3DTexture?xe=Math.floor(st.depth*an):xe=1,Pe=0,Ne=0,Ce=0}W!==null?(Xe=W.x,je=W.y,At=W.z):(Xe=0,je=0,At=0);let it=oe.convert(F.format),Ie=oe.convert(F.type),ut;F.isData3DTexture?(Fe.setTexture3D(F,0),ut=D.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(Fe.setTexture2DArray(F,0),ut=D.TEXTURE_2D_ARRAY):(Fe.setTexture2D(F,0),ut=D.TEXTURE_2D),D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,F.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,F.unpackAlignment);let Qe=D.getParameter(D.UNPACK_ROW_LENGTH),qt=D.getParameter(D.UNPACK_IMAGE_HEIGHT),Wi=D.getParameter(D.UNPACK_SKIP_PIXELS),Zt=D.getParameter(D.UNPACK_SKIP_ROWS),_s=D.getParameter(D.UNPACK_SKIP_IMAGES);D.pixelStorei(D.UNPACK_ROW_LENGTH,st.width),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,st.height),D.pixelStorei(D.UNPACK_SKIP_PIXELS,Pe),D.pixelStorei(D.UNPACK_SKIP_ROWS,Ne),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Ce);let ft=w.isDataArrayTexture||w.isData3DTexture,rn=F.isDataArrayTexture||F.isData3DTexture;if(w.isDepthTexture){let an=Me.get(w),zt=Me.get(F),Vt=Me.get(an.__renderTarget),_o=Me.get(zt.__renderTarget);Se.bindFramebuffer(D.READ_FRAMEBUFFER,Vt.__webglFramebuffer),Se.bindFramebuffer(D.DRAW_FRAMEBUFFER,_o.__webglFramebuffer);for(let pi=0;pi<xe;pi++)ft&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Me.get(w).__webglTexture,O,Ce+pi),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Me.get(F).__webglTexture,ce,At+pi)),D.blitFramebuffer(Pe,Ne,Ae,Ee,Xe,je,Ae,Ee,D.DEPTH_BUFFER_BIT,D.NEAREST);Se.bindFramebuffer(D.READ_FRAMEBUFFER,null),Se.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(O!==0||w.isRenderTargetTexture||Me.has(w)){let an=Me.get(w),zt=Me.get(F);Se.bindFramebuffer(D.READ_FRAMEBUFFER,zu),Se.bindFramebuffer(D.DRAW_FRAMEBUFFER,Hu);for(let Vt=0;Vt<xe;Vt++)ft?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,an.__webglTexture,O,Ce+Vt):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,an.__webglTexture,O),rn?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,zt.__webglTexture,ce,At+Vt):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,zt.__webglTexture,ce),O!==0?D.blitFramebuffer(Pe,Ne,Ae,Ee,Xe,je,Ae,Ee,D.COLOR_BUFFER_BIT,D.NEAREST):rn?D.copyTexSubImage3D(ut,ce,Xe,je,At+Vt,Pe,Ne,Ae,Ee):D.copyTexSubImage2D(ut,ce,Xe,je,Pe,Ne,Ae,Ee);Se.bindFramebuffer(D.READ_FRAMEBUFFER,null),Se.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else rn?w.isDataTexture||w.isData3DTexture?D.texSubImage3D(ut,ce,Xe,je,At,Ae,Ee,xe,it,Ie,st.data):F.isCompressedArrayTexture?D.compressedTexSubImage3D(ut,ce,Xe,je,At,Ae,Ee,xe,it,st.data):D.texSubImage3D(ut,ce,Xe,je,At,Ae,Ee,xe,it,Ie,st):w.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,ce,Xe,je,Ae,Ee,it,Ie,st.data):w.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,ce,Xe,je,st.width,st.height,it,st.data):D.texSubImage2D(D.TEXTURE_2D,ce,Xe,je,Ae,Ee,it,Ie,st);D.pixelStorei(D.UNPACK_ROW_LENGTH,Qe),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,qt),D.pixelStorei(D.UNPACK_SKIP_PIXELS,Wi),D.pixelStorei(D.UNPACK_SKIP_ROWS,Zt),D.pixelStorei(D.UNPACK_SKIP_IMAGES,_s),ce===0&&F.generateMipmaps&&D.generateMipmap(ut),Se.unbindTexture()},this.initRenderTarget=function(w){Me.get(w).__webglFramebuffer===void 0&&Fe.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?Fe.setTextureCube(w,0):w.isData3DTexture?Fe.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?Fe.setTexture2DArray(w,0):Fe.setTexture2D(w,0),Se.unbindTexture()},this.resetState=function(){b=0,R=0,C=null,Se.reset(),ie.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return mn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ze._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ze._getUnpackColorSpace()}};var Ht=Math.PI*2,{cos:Ft,sin:vt,tan:l0,PI:ys,round:oi,max:co,min:lo}=Math,Cn=new He(16777215),Fi=i=>i?.isColor?i:new He(i),Bi=(i,e)=>Fi(i).clone().multiplyScalar(e),xu=(i,e,t)=>Fi(i).clone().lerp(Fi(e),t),hn=([i,e,t],n)=>[i,e+n,t],c0={sunset:["#173c77","#608ed4","#ffaf82","#ffebbc","#a26460","#ad7692",.094],morning:["#18468d","#609bec","#ffe0ac","#fff6e8","#a1b7d5","#c2c0ca",.23],dusk:["#09103b","#343f87","#db748e","#ffb16c","#4b446b","#815188",.039],noon:["#064596","#318fe4","#9cd9fd","#fffde5","#afcae4","#ccd8ef",.58],night:["#030711","#0a1742","#384476","#dbe6ff","#212e52","#28365f",.31]},ho=["#e02331","#116ed2","#f98622","#0a956c","#e33528","#e74813","#1686ce","#a344e4","#006c9c","#e51b35"];function tn(i,e,t,n=!0){let s=document.createElement("canvas");s.width=i,s.height=e,t(s.getContext("2d"),i,e);let r=new Ti(s);return n&&(r.wrapS=r.wrapT=ss),r.colorSpace=It,r.anisotropy=4,r}function h0(i,e,t,n,s,r){let a=new Float32Array(e*t);for(let p=0;p<7;p++){let d=24<<p,h=6<<p,g=1.15*Math.pow(.6,p),m=new Float32Array(d*2),A=-2;for(let u=0;u<t;u++){let T=u/t*h,M=Math.floor(T),x=T-M;if(A!==M){if(A===-2)for(let b=0;b<d;b++)m[b]=n()-.5;else m.copyWithin(0,d);for(let b=d;b<d*2;b++)m[b]=n()-.5;A=M}let I=x*x*(3-2*x);for(let b=0;b<e;b++){let R=b/e*d,C=Math.floor(R),v=(C+1)%d,y=R-C,E=m[C]+(m[C+d]-m[C])*I,_=m[v]+(m[v+d]-m[v])*I;a[u*e+b]+=g*(E+(_-E)*y*y*(3-2*y))}}}let o=i.createImageData(e,t),c=document.createElement("canvas");c.width=e,c.height=t;let l=c.getContext("2d");l.fillStyle=s,l.fillRect(0,0,1,1);let f=l.getImageData(0,0,1,1).data;for(let p=0;p<a.length;p++){let d=Math.floor(p/e),h=a[p],g=co(0,lo(1,(a[lo(p+4*e,a.length-1)]-h)*4)),m=r?0:.25+g*.75;for(let A=0;A<3;A++)o.data[4*p+A]=f[A]*(1-m)+[255,241,226][A]*m;o.data[4*p+3]=lo(1,co(0,(h-.04)*3))*Math.pow(vt(ys*d/t),.65)*(r?100:181)}l.putImageData(o,0,0),i.drawImage(c,0,0,e,t)}function u0(i,e,t){let n=e.mood==="night",s=n||e.mood==="dusk",[r,a,o,c,l,f,p]=c0[e.mood],d=n?"#465689":e.mood==="noon"?"#c3dff4":o;i.background=new He(d),i.fog=new Xs(d,e.theme==="arch"?73e-5:.00118);let h=tn(2048,1024,(A,u,T)=>{let M=T*.5,x=A.createLinearGradient(0,M-386,0,M+5);if(x.addColorStop(0,r),x.addColorStop(.56,a),x.addColorStop(.89,n?f:o),x.addColorStop(1,n?o:c),A.fillStyle=x,A.fillRect(0,0,u,T),n){for(let v=0;v<1e3;v++)A.globalAlpha=t()*.65,A.fillStyle="#ffffff",A.fillRect(t()*u,t()*462,1+t(),1);A.globalAlpha=1}A.save(),A.translate(0,M-235),h0(A,u,233,t,l,n),A.restore();let I=e.theme==="arch"?.776:n?.782:e.index%2?.69:.805,b=u*I,R=M-p*u/Ht,C=(v,y,E)=>{let _=A.createRadialGradient(b,R,0,b,R,v);_.addColorStop(0,y),_.addColorStop(1,E),A.fillStyle=_,A.fillRect(b-v,R-v,v*2,v*2)};C(n?72:234,c+(n?"36":"9c"),c+"00"),C(46,c+"f6",c+"00"),A.fillStyle="#fffbe6",A.beginPath(),A.arc(b,R,n?7:9,0,Ht),A.fill()},!1);h.anisotropy=1;let g=new wt(new Qs(2e3,64,32),new xn({map:h,side:Pt,depthWrite:!1,fog:!1}));g.renderOrder=-5,g.onBeforeRender=(A,u,T)=>g.matrixWorld.copyPosition(T.matrixWorld),g.frustumCulled=!1,i.add(g),i.add(new js(s?12901631:16317183,s?6647946:11906203,s?1.64:1.95));let m=new er(s?14347263:e.mood==="sunset"?16769983:16774884,s?1.65:2.25);m.position.set(e.index%2?4:-4,6,-3),i.add(m)}var Ql=class{constructor(e,t={}){this.map=e,this.opts=t,this.pos=[],this.rgb=[],this.uv=[],this.indices=[]}quad(e,t,n,s,r=Cn,a=r,o=0,c=0,l=1,f=1){let p=this.pos.length/3;this.pos.push(...e,...t,...n,...s),this.indices.push(p,p+1,p+2,p,p+2,p+3);let d=Fi(r),h=Fi(a);this.rgb.push(d.r,d.g,d.b,d.r,d.g,d.b,h.r,h.g,h.b,h.r,h.g,h.b),this.map&&this.uv.push(o,c,l,c,l,f,o,f)}addTo(e){if(!this.pos.length)return;let t=new $t;t.setAttribute("position",new gt(this.pos,3)),t.setAttribute("color",new gt(this.rgb,3)),this.map&&t.setAttribute("uv",new gt(this.uv,2)),t.setIndex(this.indices);let n=new wt(t,new xn({side:Xt,vertexColors:!0,map:this.map||null,...this.opts}));this.update&&(n.onBeforeRender=this.update),e.add(n)}};function ot(i,[e,t,n],s,r,a,o,c=0,l=!1){let f=Ft(c)*s*.5,p=vt(c)*s*.5,d=vt(c)*a*.5,h=Ft(c)*a*.5,g=[[e-f+d,t,n+p+h],[e+f+d,t,n-p+h],[e+f-d,t,n-p-h],[e-f-d,t,n+p-h]],m=g.map(u=>hn(u,r)),A=[.87,.57,.72,.68];for(let u=0;u<4;u++){let T=(u+1)%4,M=A[u];i.quad(g[u],g[T],m[T],m[u],Bi(o,M*.81),Bi(o,M))}i.quad(...m,o),l&&i.quad(...g,Bi(o,.36))}function Yt(i,e,t,n,s,r=n){let a=new V(...t).sub(new V(...e)).normalize(),o=new V(Math.abs(a.y)>.85?1:0,Math.abs(a.y)>.85?0:1,0).cross(a).normalize(),c=new V().crossVectors(a,o),l=[],f=[];for(let p=0;p<4;p++){let d=o.clone().multiplyScalar(Ft(p*ys/2)).addScaledVector(c,vt(p*ys/2));l.push([e[0]+n*d.x,e[1]+n*d.y,e[2]+n*d.z]),f.push([t[0]+r*d.x,t[1]+r*d.y,t[2]+r*d.z])}for(let p=0;p<4;p++){let d=(p+1)%4;i.quad(l[p],l[d],f[d],f[p],Bi(s,[.69,.48,.74,1][p]))}}function cr(i,e,t,n,s){let r=i.getImageData(0,0,e,t);for(let a=0;a<r.data.length;a+=4){let o=(n()-.5)*s;for(let c=0;c<3;c++)r.data[a+c]+=o}i.putImageData(r,0,0)}function f0(i){return tn(1024,1024,(e,t,n)=>{let s=e.createLinearGradient(0,0,t,0);for(let[r,a]of[[0,"#797877"],[.035,"#68686b"],[.18,"#545458"],[.55,"#656569"],[.91,"#717075"],[.985,"#64656a"],[1,"#363942"]])s.addColorStop(r,a);e.fillStyle=s,e.fillRect(0,0,t,n);for(let r=0;r<3;r++){let a=oi((.19+.31*r)*t);r<2&&(e.fillStyle="#0c101640",e.fillRect(a+.15*t,0,2,n),e.fillStyle="#faf6f919",e.fillRect(a+.15*t+2,0,1,n));for(let o=0;o<60;o++){let c=(i()+i()-1)*100,l=i()*n,f=n*(.2+i()*.8);e.strokeStyle="rgba(20,19,28,"+(.016+i()*.043)+")",e.lineWidth=2+i()*14;let p=i()*24-12;for(let d=-1;d<=0;d++)for(let h of[-1,1]){let g=a+c+h*48,m=l+d*n;e.beginPath(),e.moveTo(g,m),e.quadraticCurveTo(g+p,m+.65*f,g+1.3*p,m+f),e.stroke()}}}for(let r=0;r<2100;r++)e.fillStyle=i()>.5?"#0c0a1a15":"#ede9e615",e.fillRect(i()*t,i()*n,1,i()*42);e.fillStyle="#efefed",e.fillRect(993,0,9,n),e.fillStyle="#ffd44b",e.fillRect(17,0,10,n),e.fillRect(33,0,5,n);for(let r of[349,667])e.fillStyle="#eeeedaad",e.fillRect(r,96,5,n*.255);cr(e,t,n,i,34)})}function d0(i,e){return tn(2048,80,(t,n,s)=>{t.fillStyle="#f5f2e8",t.fillRect(0,0,n,s);let r=ho[i.index],a=[["#141c32","#ffffff","FIRST RESPONSE CUP"],[r,"#ffffff",i.name.toUpperCase()],["#fbfcfa","#15274c","MILLSTADT EMS"],["#ffcc29","#111a30","DISTRICT 39"],["#f1f1ef","#192333",i.name.toUpperCase()],["#181f34","#f9e451","REDLINE EMS"]],o=n/a.length;for(let c=0;c<a.length;c++){let[l,f,p]=a[c];t.save(),t.translate(c*o,0),t.fillStyle=l,t.fillRect(0,0,o+1,s),t.fillStyle=f,t.font="italic 900 40px Arial, sans-serif",t.textAlign="center",t.fillText(p,o*.5,52,o-40),t.restore()}t.fillStyle="#00000030",t.fillRect(0,69,n,11),t.fillStyle="#02021255",t.fillRect(0,77,n,3);for(let c=0;c<150;c++)t.fillStyle="#00000026",t.fillRect(e()*n,48+e()*30,e()*56,1+e()*2);cr(t,n,s,e,10)})}function p0(){return tn(192,192,(i,e,t)=>{i.fillStyle="#525868",i.fillRect(0,0,4,t),i.fillRect(e-2,0,2,t),i.fillStyle="#b0aeb2",i.fillRect(3,0,1,t),i.fillStyle="#212334";for(let n=0;n<t;n+=48)i.fillRect(0,n,e,2);i.beginPath();for(let n=-e;n<e;n+=12)i.moveTo(n,0),i.lineTo(e+n,t),i.moveTo(n,t),i.lineTo(e+n,0);i.strokeStyle="#171e28a3",i.lineWidth=.8,i.stroke()})}function A0(i){return tn(512,512,(e,t,n)=>{e.fillStyle="#82aa4a",e.fillRect(0,0,t,n),e.fillStyle="#142f140e",e.fillRect(0,0,t/2,n);for(let s=0;s<7e3;s++)e.fillStyle=i()<.5?"#13290211":"#fffcc811",e.fillRect(i()*t,i()*n,4+i()*4,2+i()*12);cr(e,t,n,i,20)})}function m0(i){let{track:e,rand:t,color:n,point:s,solid:r,make:a}=i,{length:o,half:c}=e,l=Math.ceil(o/3),f=n(ho[e.index]),p=a(f0(t)),d=a(d0(e,t)),h=a(p0(),{transparent:!0,depthWrite:!1,forceSinglePass:!0}),g=a(A0(t));for(let M=0;M<l;M++){let C=function(v,y,E,_,L,N,k=N,B=0,ee=0,H=1){if(!B){v.quad(b(y,E),b(_,L),R(_,L),R(y,E),N,k);return}let le=oi(o/Math.abs(B));B>0?v.quad(b(y,E),b(_,L),R(_,L),R(y,E),N,k,ee,x*le,H,I*le):v.quad(b(y,E),R(y,E),R(_,L),b(_,L),N,k,-x*le,ee,-I*le,H)};var T=C;let x=M/l,I=(M+1)/l,b=s(o*x),R=s(o*I);if(C(p,-c,0,c,0,n(16777215),n(16777215),22),C(r,-c-4,0,-c,0,n(6316394)),C(r,-c-4.24,0,-c-4,0,n(16054260)),C(r,-c-5.65,0,-c-4.24,0,M%2?f:n(14474969)),C(g,-c-23,-.15,-c-5.65,0,n(16777215),n(16777215),15,0,2),C(r,-c-25,-10,-c-23,-.15,n(5209148)),C(d,c,0,c,1.22,n(13882323),n(16645629),-37),C(r,c,1.22,c+.47,1.22,n(16051684)),C(r,c+.47,1.22,c+.47,-1,n(9146e3)),C(h,c+.18,1.22,c+.18,5.15,Cn,Cn,-4.4),C(h,c+.18,5.15,c-.48,6,Cn,Cn,-4.4,0,.25),C(r,c-.48,5.99,c-.48,6.06,n(4146512)),C(r,c+.47,-.13,c+21,-.25,n(7960429)),C(r,c+21,-.25,c+28,-10,n(7244869)),M%5===0){let v=b(c+.12,1.11),y=b(c+.12,5.18);Yt(r,v,y,.11,n(5593190)),Yt(r,y,b(c-.49,6),.1,n(5593190))}}let m=oi(c*4),A=2*c/m;for(let M=0;M<4;M++){let x=s((M-2)*A),I=s((M-1)*A);for(let b=0;b<m;b++){let R=-c+b*A;r.quad(x(R,.026),x(R+A,.026),I(R+A,.026),I(R,.026),n((M+b)%2?16447981:1382436))}}let u=new wt(new wi(4e3,4e3),new xn({color:n(7444552)}));u.rotation.x=-ys/2,u.position.y=-8,i.scene.add(u)}function g0(i){let{track:e,rand:t,solid:n,make:s,point:r,color:a,late:o}=i,{length:c,half:l}=e,f=ho[e.index],p=s(tn(1024,384,(C,v,y)=>{let E=["#22374d","#1b3865","#434463","#b54042","#3d5165","#162535","#f8f3db",f,"#178dd3","#9ab6c4","#efb431","#f05338"];for(let _=0;_<23;_++){let L=_*16;C.fillStyle="#41485d",C.fillRect(0,L,v,16),C.fillStyle="#798699",C.fillRect(0,L,v,2);for(let N=0;N<100;N++){let k=10*N+t()*3;t()<.13||(C.fillStyle=E[Math.floor(t()*E.length)],C.fillRect(k,L+6,9,9),C.fillStyle=["#c69874","#e7b087","#8f614a"][Math.floor(t()*3)],C.fillRect(k+2,L+1,5,6),C.fillStyle=E[Math.floor(t()*E.length)],C.fillRect(k+1,L,7,3))}}for(let _=0;_<1024;_+=256){C.fillStyle="#9297a1",C.fillRect(_,0,29,y),C.fillStyle="#eef1f4",C.fillRect(_+13,0,3,y),C.fillStyle="#4b4b55";for(let L=0;L<y;L+=9)C.fillRect(_,L,29,2)}C.fillStyle="#2e3744",C.fillRect(0,y-16,v,16),cr(C,v,y,t,15)})),d=s(tn(1024,64,(C,v,y)=>{C.fillStyle="#111f34",C.fillRect(0,0,v,y),C.fillStyle=f,C.fillRect(0,0,v,9),C.fillRect(0,y-6,v,6),C.fillStyle="#ffffff",C.font="italic 900 41px Arial, sans-serif",C.textAlign="center",C.fillText(e.name.toUpperCase()+"   //   "+e.place.toUpperCase(),v/2,46,v-60)}));function h(C,v,y){let E=Math.ceil(v/6),_=l+5,L=l+26,N=a("#a5b5c5"),k=a("#505768"),B=a("#323948"),ee=r(C-v/2),H=r(C+v/2);for(let he of[ee,H])n.quad(he(_,-.25),he(_,3),he(L,16),he(L,-.25),k);for(let he=0;he<E;he++){let ye=he/E,Le=(he+1)/E,we=r(C+(ye-.5)*v),ze=r(C+(Le-.5)*v),Ve=oi(v/44);n.quad(we(_,-.23),ze(_,-.23),ze(_,3),we(_,3),B,k),p.quad(ze(_,3),we(_,3),we(L,16),ze(L,16),a(16777215),a(16777215),-Le*Ve,0,-ye*Ve,1),n.quad(we(L,-.25),ze(L,-.25),ze(L,16),we(L,16),k),n.quad(we(L,16),ze(L,16),ze(L,17),we(L,17),N),y&&(n.quad(we(_+3,23),we(L+4,20),ze(L+4,20),ze(_+3,23),B),d.quad(ze(_+3,23),we(_+3,23),we(_+3,25.5),ze(_+3,25.5),a(16777215),a(16777215),-Le*Ve,0,-ye*Ve,1),he%2===0&&(Yt(n,we(L,16),we(L,20.6),.53,N),Yt(n,we(L,17),we(_+4,22.94),.33,N)))}let le=co(2,oi(v/15));for(let he=0;he<le;he++){let Le=r(C+v*((he+.5)/le-.5))(L,y?20.7:17),we=hn(Le,7.4);Yt(n,Le,we,.16,N);let ze=[f,"#ffffff","#133477","#ffc634"][he%4];n.quad(hn(we,-2.2),[we[0]-3.5,we[1]-2.63,we[2]+1.4],[we[0]-3.5,we[1]-.4,we[2]+1.4],we,a(ze))}}let g=Math.min(e.spans[0].len,206),m=["farm","hills","tower"].includes(e.theme),A=!m&&e.theme!=="bridge";h(-g*.49,g*.95,A),h(g*(m?.27:.5),g*(m?.45:.91),A);for(let C of[.25,.49,.76])C===.25&&["arch","farm","hills","tower","bridge"].includes(e.theme)||C===.76&&m||h(C*c,Math.min(c*.13,m?98:192),e.index===9);let u=a("#f5eee0"),T=a("#15304b"),M=r(0);ot(n,M(l+2.4,.05),2.1,6,2.7,T),ot(n,M(l+.4,6),5,1.9,4.5,a(f),0,!0),ot(n,M(l+.4,7.9),5.01,.18,4.6,u),ot(n,M(l+.4,6.11),4.66,1.67,4.56,a("#182338"));let x=s(),I=i.race;x.update=(C,v,y,E,_)=>{_.color.set(I?.time===0?"#ff3136":I?.player.done?"#f6f6ff":"#62ff89")};for(let C=-1;C<=1;C++)ot(x,[l-2.15,6.67,C*1.16],.15,.66,.65,Cn),ot(x,[l+.4+C*1.35,6.56,2.29],.88,.78,.08,Cn);let b=o?s(tn(64,64,C=>{let v=C.createRadialGradient(32,32,0,32,32,32);v.addColorStop(0,"#f4fbfff8"),v.addColorStop(.28,"#e2efff84"),v.addColorStop(.57,"#a8cfff32"),v.addColorStop(1,"#83b1ef00"),C.fillStyle=v,C.fillRect(0,0,64,64)},!1),{transparent:!0,depthWrite:!1,blending:Ci,forceSinglePass:!0}):null,R=oi(c/59);for(let C=0;C<R;C++){let v=c*(C+.37)/R,y=r(v),E=e.at(v).yaw,_=y(l+3.1,-.25),L=hn(_,21);if(Yt(n,_,L,.3,a("#666f7f"),.18),ot(n,L,1,2.4,6.8,a("#3a4355"),E),b)for(let N of[E,E+ys/2]){let k=[L[0]-8*vt(N),L[1]-6,L[2]-8*Ft(N)],B=[L[0]+8*vt(N),L[1]-6,L[2]+8*Ft(N)];b.quad(k,B,hn(B,14),hn(k,14))}for(let N=-2;N<=2;N++){let k=y(l+2.54,21.04);k[0]+=1.31*N*vt(E),k[2]+=1.31*N*Ft(E),ot(n,k,.18,1.8,1.11,o?"#ffffff":"#eae5da",E)}}}function x0(i){let{track:e,color:t,solid:n,make:s,late:r}=i,{half:a}=e,o=ho[e.index],c=e.theme==="farm"||e.theme==="hills",l=Math.max(1,Math.floor(Math.min(c?76:170,e.spans[0].len-24)/16)),f=t("#c1c5cb"),p=t("#13223a");ot(n,[-a-15,.022,0],19,.03,l*32,f);let d=s(tn(1024,128,(b,R,C)=>{b.fillStyle="#192439",b.fillRect(0,0,R,C),b.fillStyle="#ffd72c",b.fillRect(0,0,26,C),b.fillRect(38,0,10,C),b.fillRect(R-26,0,26,C),b.fillRect(R-48,0,10,C),b.fillStyle="#ffffff",b.font="italic 900 78px Arial, sans-serif",b.textAlign="center",b.fillText("FIRST RESPONSE CUP",R/2,92,R-150)}));for(let b=-l;b<l;b++){let R=16*b+8,C=t([o,"#227edc","#e83635","#f0d434","#2c3644","#0d8967"][(b+l)%6]);ot(n,[-a-20,.04,R],8.8,3.9,15.9,f),ot(n,[-a-15.44,.14,R],.4,2.9,14.6,p),ot(n,[-a-19.5,3.88,R],11,.53,16,C),ot(n,[-a-11,.06,R+5.5],9,.03,.17,t("#eeeae0"));for(let v=-1;v<=1;v++)ot(n,[-a-15.18,.1,R+5*v],.33,3.8,.3,f);if(b%2===0){let v=-a-15.18;d.quad([v,4.34,R+8],[v,4.34,R-8],[v,6.34,R-8],[v,6.34,R+8],t(16777215))}ot(n,[-a-6.4,.08,R],.48,.74,16,b%2?t(15658734):t(o))}let h=i.race,g=b=>at[b][1].match(/[0-9][0-9A-Z]*/)?.[0]||b.slice(0,3).toUpperCase(),m=(b,R,C)=>{if(b.fillStyle="#09101b",b.fillRect(0,0,R,C),b.fillStyle=o,b.fillRect(0,0,R,65),b.fillStyle="#ffffff",b.font="italic 900 45px Arial",b.textAlign="center",b.fillText("CUP",64,49,112),b.font="bold 30px monospace",!h||h.order.length===1){b.fillText("LAP",64,156),b.font="bold 64px monospace",b.fillStyle="#ffd32e",b.fillText(String(Math.min((h?.player.lap||0)+1,h?.laps||1)),64,230,112),b.font="bold 28px monospace",b.fillStyle="#fff",b.fillText("OF "+(h?.laps||1),64,297,112);return}for(let[v,y]of h.order.entries()){let E=99+v*35;b.fillStyle=y===h.player?"#2f7734":"#09101b",b.fillRect(0,E-28,R,34),b.fillStyle="#e7eef5",b.fillText(String(v+1),23,E),b.fillStyle="#f4bd39",b.fillText(g(y.id),85,E,74)}},A=tn(128,512,m,!1),u=s(A),T=0,M="";h&&(u.update=()=>{if(h.time<T)return;T=h.time+.25;let b=h.order.map(R=>R.i).join("/")+"-"+h.player.lap;b!==M&&(M=b,m(A.image.getContext("2d"),128,512),A.needsUpdate=!0)});let x=-a-31,I=["bridge","farm","hills"].includes(e.theme)?6:-l*4.5;ot(n,[x,-8,I],2.8,15,2.8,f),ot(n,[x,7,I],6,24,6,p);for(let b=0;b<4;b++){let R=b*ys/2,C=x+3.03*vt(R),v=I+3.03*Ft(R),y=[C-3*Ft(R),7,v+3*vt(R)],E=[C+3*Ft(R),7,v-3*vt(R)];u.quad(y,E,hn(E,24),hn(y,24),r?Cn:t("#ffffff"))}}function vu(i,e){let{solid:t,rand:n,make:s,late:r,color:a,track:o}=i,c=s(tn(256,512,(f,p,d)=>{f.fillStyle="#435269",f.fillRect(0,0,p,d);for(let h=0;h<32;h++)for(let g=0;g<16;g++)f.fillStyle=r?n()<.35?"#ffd686":"#222b49":n()<.18?"#a6b8c6":"#627a92",f.fillRect(g*16+1,h*16+1,12,10)})),l=o.theme==="arch";for(let f=0;f<40;f++){let p=f*37-900,d=(n()*.68+.32)*(l?154:196)*(l&&p>-230&&p<24?.46:1),h=26+n()*43,g=26+n()*35,m=e-n()*170,A=a(["#768196","#597593","#576282","#857373"][f%4]);ot(t,[p,-10,m],h,d,g,A),f%4===0&&ot(t,[p,d-10,m],h*.68,13,g*.75,A),f%5===0&&Yt(t,[p,d-10,m],[p,d+19,m],1.05,A);let u=[p-h/2+2,-8,m+g/2+.12],T=[p+h/2-2,-8,m+g/2+.12];c.quad(u,T,hn(T,d-6),hn(u,d-6),r?Cn:A,r?Cn:A,0,0,h/60,d/120)}}function v0(i){let{solid:e}=i,t=-118,n=-695,s=196,r;for(let a=0;a<=80;a++){let o=a/40-1,c=2.64*o,l=t+s*.5*o,f=.2+s*(1-(Math.cosh(c)-1)/(Math.cosh(2.64)-1)),p=-2*2.64*Math.sinh(c)/(Math.cosh(2.64)-1),d=1/Math.hypot(1,p),h=(4.7+6.15*Math.abs(o)**2)*d,g=[[l-p*h,f+h,n-3],[l+p*h,f-h,n-3],[l+.12*h*p,f-.12*h,n+7.8]];if(r){let m=Math.exp(-((o+.37)**2)/.013)+.85*Math.exp(-((o-.79)**2)/.02);e.quad(r[0],g[0],g[2],r[2],xu("#d8e5ef","#fff8da",.3+m*.7)),e.quad(r[2],g[2],g[1],r[1],xu("#374863","#fefcf5",m*.84)),e.quad(r[1],g[1],g[0],r[0],"#96b5cc")}r=g}}function y0(i,e){let{track:t,solid:n,color:s}=i,r=s("#c1d1db");if(t.theme==="arch")vu(i,-812),v0(i);else if(t.theme==="city")vu(i,e-92);else if(t.theme==="bridge"){let a=s("#dbd8d0");ot(n,[-105,26,e],920,5,21,s("#7189a1"));for(let o of[-330,57]){let c=[o,160,e];for(let l of[-1,1]){Yt(n,[o,-8,e+32*l],c,6.8,a,3.5);for(let f=1;f<=11;f++){let p=o+l*16*f;Yt(n,[o,119+3*f,e],[p,30,e],1.1,a),ot(n,[p,31,e+7],2,2,2,"#ffb743")}}ot(n,[o-1.6,159,e],3.2,3.6,3.2,"#ff4433")}}else if(t.theme==="farm")for(let a=0;a<7;a++){let o=a*150-680,c=e-126*(a%2);Yt(n,[o,-8,c],[o,86,c],5,r,2.4);for(let l=0;l<3;l++){let f=a*1.66+l*Ht/3;Yt(n,[o,85,c+5],[o+50*Ft(f),85+50*vt(f),c+5],3.4,"#fbf7eb",.58)}}else if(t.theme==="mills")for(let a=0;a<7;a++){let o=-325+a*64,c=56+a%3*32;ot(n,[o,-8,e],58,48,46,s("#8d748b")),Yt(n,[o,38,e],[o,c+30,e],12,r,7);for(let l=0;l<3;l++)Yt(n,[o,c+6+l*8,e],[o,c+10+l*8,e],9,"#e34236");ot(n,[o,c+30,e],3,3,3,"#ff4136")}else if(t.theme==="tower"){let o=[[0,5],[9,4],[35,4],[36,9],[42,14],[54,14],[64,2],[68,.4]];for(let p=0;p<24;p++){let d=p*Ht/24,h=(p+1)*Ht/24,g=(m,A)=>[-55+o[m][1]*vt(A),o[m][0],e+65+o[m][1]*Ft(A)];for(let m=0;m<o.length-1;m++)n.quad(g(m,d),g(m,h),g(m+1,h),g(m+1,d),Bi(m===5?"#1f78bb":"#f7f8eb",.75+.25*Ft(d+.6)))}for(let p=-1;p<=1;p+=2)Yt(n,[-55+p*11,0,e+65],[-55+p*11,42,e+65],.88,r);let c=i.make(tn(512,96,(p,d,h)=>{p.fillStyle="#eff2fa",p.fillRect(0,0,d,h),p.fillStyle="#1755a1",p.font="bold 67px Arial",p.textAlign="center",p.fillText("MILLSTADT",256,72,468)})),l=[-69,44,e+79.1],f=[-41,44,e+79.1];c.quad(l,f,hn(f,6),hn(l,6))}}function M0(i){let{track:e,rand:t,point:n,solid:s,make:r,color:a}=i,{length:o,half:c}=e,l=0,f=r(tn(1024,192,(m,A,u)=>{for(let T=0;T<98;T++){let M=t()*A,x=52+t()*70,I=19+t()*22;m.fillStyle="#2b423b",m.fillRect(M-5,x,10,u-x);let R=e.index===8||e.index===9?["#552f21","#70462b","#a65431","#bf7934","#b49431"]:["#233a2e","#2e4b32","#435934","#59693a","#617e43"];for(let C=0;C<14;C++){let v=M+(t()-.5)*I*1.43,y=x+(t()-.5)*I*1.39,E=t()*.36*I+.25*I,_=Math.min(3,Math.floor(t()*3+(y<x?.9:0)));m.fillStyle=R[_],m.beginPath(),m.arc(v,y,E,0,Ht),m.fill();for(let L=0;L<15;L++){let N=t()*Ht,k=E*(.85+t()*.24);m.fillStyle=R[_+(vt(N)<0?1:0)],m.beginPath(),m.arc(v+Ft(N)*k,y+vt(N)*k,E*(.09+t()*.24),0,Ht),m.fill()}}}m.fillStyle="#374e32",m.fillRect(0,137,A,55),cr(m,A,u,t,18)}),{alphaTest:.46}),p=oi(o/15),d=e.theme==="hills",h=m=>(d?103:22)+(d?40:12)*(vt(m*Ht*5)+Ft(m*Ht*13)*.54+vt(m*Ht*21)*.22),g=a(d?"#41634d":"#667b60");for(let m=0;m<p;m++){let A=m/p,u=(m+1)/p,T=n(A*o),M=n(u*o);if(l=Math.min(l,T(0,0)[2]),s.quad(T(420,-15),M(420,-15),M(420,h(u)),T(420,h(A)),g,Bi(g,1.45)),d){let x=I=>42+20*(vt(I*Ht*7)+Ft(I*Ht*21)*.43+vt(I*Ht*61)*.12);s.quad(T(210,-15),M(210,-15),M(210,x(u)),T(210,x(A)),g,Bi(g,1.5))}for(let x=0;x<2;x++){let I=c+58+46*x,b=12+9*x+3*vt(A*Ht*11),R=oi(o/(x?127:99)),C=a(x?"#b4b4b2":"#ffffff");f.quad(T(I,-9),M(I,-9),M(I,b),T(I,b),C,C,A*R,0,u*R,1)}}y0(i,l-225)}function yu(i,e,t){let n=97845+e.index*137,s=()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296;u0(i,e,s);let r=[],a=(...d)=>{let h=new Ql(...d);return r.push(h),h},o=e.mood==="night"||e.mood==="dusk",c=e.mood==="night"?"#9daae0":e.mood==="dusk"?"#c6c1e0":e.mood==="sunset"?"#fff0e0":"#ffffff",l=d=>Fi(d).clone().multiply(Fi(c)),f=d=>{let{x:h,z:g,yaw:m,bank:A}=e.at(d),u=Ft(m),T=vt(m);return(M,x=0)=>[h+u*M,x+co(-e.half,lo(e.half,M))*l0(A),g-T*M]},p={scene:i,track:e,race:t,rand:s,make:a,solid:a(),point:f,color:l,late:o};m0(p),g0(p),x0(p),M0(p);for(let d of r)d.addTo(i)}var b0={millstadt:["3935","#242832"],f550:["F550","#21252c"],reserve:["3926","#10265a"],transit:["3925","#13295d"],braun:[at.braun[1].split(" ")[0].toUpperCase(),"#d64105"],green:["147","#113d30"],columbia:["COL","#073985"],dupo:["4C13","#761526"],mascoutah:["MAS","#65142e"],monroe:["MCO","#121a32"],ofallon:["4","#154196"],abbott:["813","#1a3972"],medstar:["MS","#811638"],mehlville:["1747","#181924"],highland:["1541","#600f14"],granite:["4443","#620924"],creve:["2397","#241826"],fenton:["FFD","#5c1323"],collinsville:["1242","#661024"],edwardsville:["1342","#481726"],university:["UCFD","#15172a"],stcharles:["9427","#101627"],metrowest:["3327","#0b2e96"],westcounty:["3517","#0b1938"],gerald:["GEMS","#13458c"],medic10:["10","#a90d23"],childrens:["NICU 5","#0b3472"],frontenac:["2917","#ad251d"],blackjack:["37","#101221"],francois:["5144","#0c44a2"],robertson:["RFD","#1d2230"],troy:["2043","#800017"],alton:["70","#0755a5"],christian:["8418","#092048"],cardinal:["CG","#9d0b23"],medic9:["9","#791529"],medic2:["2","#660921"]},S0={millstadt:[[165,53,396,204],[416,227,550,265],[732,229,821,322]],transit:[[365,84,613,131],[347,143,620,175],[819,233,908,261],[1001,282,1060,302]],reserve:[[286,52,542,90],[239,91,589,131],[233,141,523,184],[726,223,834,260]],braun:[[243,68,419,95],[239,157,434,187]],green:[[725,213,787,242]],columbia:[[201,39,494,110],[273,163,416,199],[217,227,515,249]],dupo:[[123,44,459,95],[40,253,131,280],[548,253,642,280]],mascoutah:[[135,66,404,161],[151,204,387,238]],monroe:[[163,24,511,56],[231,94,410,192],[186,236,312,253]],ofallon:[[258,73,436,160],[48,266,156,344]],abbott:[[254,64,535,165],[717,246,833,277],[899,229,950,248]],medstar:[[210,54,424,117],[700,249,849,270]],mehlville:[[148,28,420,178],[724,283,825,307]],highland:[[196,37,481,222],[378,244,495,262],[543,88,660,110],[903,211,985,236]],granite:[[123,58,362,194],[154,222,332,246],[567,72,644,92],[734,222,817,318]],creve:[[208,61,470,153],[570,67,637,90]],fenton:[[163,52,380,117],[215,135,411,172],[212,204,344,222]],collinsville:[[94,52,410,132],[139,163,355,226],[902,214,985,243]],edwardsville:[[159,58,404,132],[53,261,128,315],[373,319,514,337],[183,180,380,215],[555,70,654,103],[736,236,821,291]],university:[[150,94,453,199]],stcharles:[[151,40,542,134],[563,81,645,109],[357,250,506,278],[535,251,623,278]],metrowest:[[244,53,464,144],[217,158,490,185],[566,73,649,98],[349,210,451,253],[350,311,544,334]],westcounty:[[177,70,493,153],[550,55,630,81],[706,290,841,305]],gerald:[[146,50,416,185]],medic10:[[44,69,411,126],[422,227,538,321]],childrens:[[174,91,377,165],[231,187,334,205],[459,315,540,342],[713,224,829,247]],frontenac:[[135,44,503,111]],blackjack:[[196,55,486,103],[48,259,151,327]],francois:[[234,64,456,150],[876,208,975,232]],robertson:[[139,57,430,122],[37,263,135,315],[723,224,827,300]],troy:[[143,58,386,184],[49,279,118,320],[894,203,960,220]],alton:[[193,54,403,170],[187,214,409,243],[43,261,169,340],[407,280,529,341]],christian:[[252,62,492,201],[465,37,539,59],[422,222,647,251],[915,214,983,240]],cardinal:[[39,68,164,115],[715,258,863,305]],medic9:[[77,54,545,177],[44,225,214,259]],medic2:[[42,80,412,138],[433,232,533,327]]},Oi=1664,li=1024,nn="#101726",Rn="#cedbe7";function E0(i,e){let[t,n,s,r]=at[i],[a,o]=b0[i]||["EMS",nn],c=n.startsWith("Unit "),l=c?n.slice(5):n==="550 Concept"?"550":a,f=i==="millstadt"||i==="f550",p=document.createElement("canvas"),d=e?1:.5;p.width=Oi*d,p.height=li*d;let h=p.getContext("2d",{alpha:!1});h.scale(d,d),h.fillStyle=r,h.fillRect(0,0,Oi,li);let g=document.createElement("canvas");g.width=1100*d,g.height=470*d;let m=g.getContext("2d");m.scale(d,d),m.fillStyle=r,m.fillRect(0,0,1100,470),vr(m,i,0,i==="f550"?470:426,1100),h.drawImage(g,0,0,1100,470),h.save(),h.translate(0,476),h.scale(.8,.8),h.drawImage(g,0,0,1100,470);let A=c?[[139,82,520,171],[725,232,822,264]]:S0[i==="f550"?"millstadt":i]||[];for(let[E,_,L,N]of A){let k=L-E,B=N-_;h.save(),h.translate(L,_),h.scale(-1,1),h.drawImage(g,E*d,_*d,k*d,B*d,0,0,k,B),h.restore()}h.restore(),g.width=1;let u=(E,_,...L)=>{let N=h.createLinearGradient(0,E,0,E+_);return L.forEach((k,B)=>N.addColorStop(B/(L.length-1),k)),N},T=(E,_)=>u(E,_,"#fff","#71829b","#eef7ff","#5f6a79","#334256","#e9f3ff"),M=(E,_,L,N,k,B=0,ee=0,H=nn)=>{if(h.fillStyle=k,!B&&!ee){h.fillRect(E,_,L,N);return}h.beginPath(),h.roundRect?h.roundRect(E,_,L,N,B):h.rect(E,_,L,N),h.fill(),ee&&(h.lineWidth=ee,h.strokeStyle=H,h.stroke())};function x(E,_,L,N,k,B="#fff",ee=0,H=nn){h.font="italic 900 "+N+"px Arial, sans-serif",h.textAlign="center",h.textBaseline="middle",ee&&(h.lineWidth=ee,h.strokeStyle=H,h.strokeText(E,_,L,k)),h.fillStyle=B,h.fillText(E,_,L,k)}function I(E,_,L,N,k=!0){M(E,_,L,N,T(_,N),7,3),M(E+5,_+5,L-10,N-10,k?u(_,N,"#ffbc99","#ff1939","#8f021e"):u(_,N,"#e1faff","#369bff","#122a87"),4,2);for(let B=10;B<L-8;B+=9)M(E+B,_+N*.34,4,N*.28,"#fffbdfdd",1);M(E+8,_+7,L-16,2,"#ffffff9c")}function b(E,_,L){h.save(),h.translate(E,_),h.scale(L/50,L/50);let N=new Path2D("M-14 -48H14V-24L35 -36L49 -12L28 0L49 12L35 36L14 24V48H-14V24L-35 36L-49 12L-28 0L-49 -12L-35 -36L-14 -24Z");h.fillStyle=f?nn:"#104691",h.strokeStyle="#fff",h.lineWidth=4,h.fill(N),h.stroke(N),h.stroke(new Path2D("M0 -37V37M7 -27C-13 -36 -11 -17 3 -11C21 -4 -19 5 -3 14S0 24 -3 26")),h.restore()}function R(E,_,L,N){M(E,_,L,N,u(_,N,"#091728","#315579","#15335a","#0f192d"),12,10),h.save(),h.beginPath(),h.rect(E+2,_+2,L-4,N-4),h.clip(),h.transform(1,0,-.57,1,E+N*.38,_),M(0,0,L*.18,N,"#b4e3ff3b"),M(L*.22,0,L*.06,N,"#b9e8ff27"),M(L*.83,0,L*.45,N,"#ffffff0d"),h.restore(),M(E+8,_+4,L-16,2,"#c9deee75")}h.save(),h.translate(1110,6),M(0,0,548,546,r);let C=f?"#e6202e":r.startsWith("#fff")||i==="columbia"||i==="metrowest"?o:"#f8ed65";h.save(),h.beginPath(),h.rect(0,300,548,246),h.clip();for(let E=160;E<570;E+=88)h.beginPath(),h.moveTo(-2,E+142),h.lineTo(274,E),h.lineTo(550,E+142),h.strokeStyle=C,h.lineWidth=38,h.stroke();h.restore(),M(0,0,548,140,o),M(0,130,548,4,"#ffffffcd"),M(0,0,548,8,T(0,8)),x(t.toUpperCase(),274,99,43,499,"#fff",3);for(let E of[18,454])I(E,18,76,42,E===18);for(let E of[111,366])I(E,22,71,35,E===366);for(let E of[215,260,305])I(E,13,28,19);M(229,44,90,16,T(44,16),4,2),M(263,47,22,13,nn,4),M(52,148,444,390,"#00132b0a",6,5);for(let E of[61,283])M(E,156,204,372,"#ffffff09",5,2,"#fff9"),R(E+15,170,174,120),b(E+102,230,43),M(E+14,299,176,50,o,3,2,"#edf8ff"),E===61?x("AMBULANCE",E+102,327,28,156):x(l,E+102,328,43,154);M(271,150,7,391,nn),M(278,154,3,376,"#ffffffce"),M(286,361,36,85,T(361,85),4,3),M(292,369,24,68,nn,3),M(297,370,6,64,"#d6deeb");for(let E of[4,502]){M(E,159,42,80,T(159,80),7,3),I(E+2,165,38,66,E===4),M(E,335,42,169,T(335,169),5,3);for(let[_,L]of[[342,"#ff1638"],[396,"#ff911e"],[450,"#fff7de"]]){M(E+4,_,34,45,u(_,45,"#fffee5",L,"#591630"),5,2);for(let N=0;N<3;N++)M(E+10,_+9+N*11,22,4,"#fff7")}for(let _ of[154,278,472])M(E===4?45:482,_,21,41,T(_,41),3,2)}M(0,0,548,546,u(0,546,"#ffffff13","#fbffff00","#0a0c174a")),M(0,525,548,21,T(525,21)),M(0,0,7,546,Rn),M(541,0,7,546,Rn),h.restore(),h.save(),h.translate(6,786),h.scale(1,.45),M(0,0,870,500,r),M(0,0,870,500,u(0,500,"#7b858c42","#fff4","#ffffff08","#75869756"));for(let E of[8,481])M(0,E,870,8,"#212f4d88"),M(0,E+3,870,3,"#fff9");h.translate(310,250),h.rotate(Math.PI/2),x(l,0,0,187,394,"#fff",23,o),x(l,0,0,187,394,o,8,"#fff"),h.restore();for(let E of[609,710,811])for(let _=0;_<13;_++)M(E,855+6.75*_,48,4,"#06172e55",2);M(906,485,164,154,"#fff"),h.save(),h.translate(1110,564),M(0,0,548,452,r),M(0,0,548,86,o),x(t.toUpperCase(),274,50,46,455,"#fff",3),R(19,98,510,121);for(let E of[45,290])h.beginPath(),h.moveTo(E,211),h.lineTo(E+170,192),h.strokeStyle=nn,h.lineWidth=7,h.stroke();M(0,228,548,70,u(228,70,"#0003","#fff2","#fff7","#0003")),M(0,298,548,156,T(298,156)),M(101,306,346,120,nn,11,4);let v=s==="international"?14:0;if(v)for(let E=0;E<v;E++)M(111+E*24,311,10,108,Rn,3);else for(let E=0;E<5;E++)M(112,314+E*22,324,10,T(314+E*22,10),3);M(227,342,94,42,o,16,4,Rn),x(l,274,366,25,77);for(let E of[8,454]){M(E,308,86,106,nn,9),M(E+7,315,72,51,u(315,51,"#acdcff","#fff","#fff8ca"),4);for(let _=0;_<3;_++)M(E+14+_*20,321,11,39,"#fff");M(E+7,370,72,13,"#ff962c"),M(E+7,387,72,20,"#edfaff")}h.restore();for(let[E,_,L]of[[749,88,["#fff","#fff","#a3a3a3","#000"]],[930,80,["#fff","#694a44","#120700","#000"]]]){let N=h.createRadialGradient(981,E,0,981,E,_);L.forEach((k,B)=>N.addColorStop([0,.45,.81,1][B],k)),M(981-_,E-_,_*2,_*2,N)}let y=new Ti(p);return y.colorSpace=It,y.anisotropy=e?4:2,y}function Jl(){let i=[],e=[],t=[],n=[],s=new He;function r(o,c,l,f,p="#fff",d=974,h=542,g=0,m=0,A=1){let u=i.length/3;i.push(...o,...c,...l,...f),e.push(u,u+1,u+2,u,u+2,u+3),s.set(p).multiplyScalar(A);for(let T=0;T<4;T++)n.push(s.r,s.g,s.b);return t.push(d/Oi,1-h/li,(d+g)/Oi,1-h/li,(d+g)/Oi,1-(h+m)/li,d/Oi,1-(h+m)/li),u}function a(o){let c=new $t;return c.setIndex(e),c.setAttribute("position",new gt(i,3)),c.setAttribute("color",new gt(n,3)),c.setAttribute("uv",new gt(t,2)),new wt(c,new xn({side:Xt,vertexColors:!0,...o}))}return{quad:r,mesh:a,uv:t}}function Mu(i,e=!1){let[t,,n,s]=at[i],r=n==="international",a=i==="f550",o=n==="van",c=i==="transit",l=n==="braun"||n==="green",f=l||c,p=i==="cardinal"||i==="childrens",d=E0(i,e),h=new Fn;h.name=t+" "+at[i][1];let g=Jl(),{quad:m}=g,A=7.4/1100,u=q=>(550-q)*A,T=q=>(a?470-q:426-q)*A,M=c?1.06:l?1.12:1.26,x=f?M:r?1.17:1.09,I=f?47:25,b=u(I),R=l?45:14,C=f?710:669,v=T(354),y=T(R),E=M-.055,_="#0b1120",L="#657992",N="#ebf6ff",k=(q,K,ue,ne,J,re,...fe)=>m([q,ue,J],[K,ue,J],[K,ne,J],[q,ne,J],re,...fe);function B(q,K,ue,ne,J,re,fe){let oe=q-ne/2,ie=q+ne/2,ge=K+J/2,U=K-J/2,j=ue-re/2,se=ue+re/2;k(oe,ie,ge,U,se,fe,974,542,0,0,.75),k(oe,ie,ge,U,j,fe,974,542,0,0,.8),m([oe,ge,j],[ie,ge,j],[ie,ge,se],[oe,ge,se],fe);for(let pe of[oe,ie])m([pe,ge,j],[pe,ge,se],[pe,U,se],[pe,U,j],fe,974,542,0,0,.59);e&&m([oe,U,j],[ie,U,j],[ie,U,se],[oe,U,se],fe,974,542,0,0,.31)}function ee(q,K,ue=!1){let[ne,J,re,fe]=q,[oe,ie,ge,U]=K,j=f?346:ue?352:332;for(let se of[-1,1]){let pe=se*re,ae=se*ge,Q=se*fe,ve=se*U,Ue=a&&!ue?-16:0,We=se>0?1:.8,qe=se>0?0:476,un=m([pe,T(J),u(ne)],[ae,T(ie),u(oe)],[ve,T(248),u(oe)],[Q,T(248),u(ne)],"#fff",ne*We,qe+(J+Ue)*We,(oe-ne)*We,(248-J)*We,.92);g.uv[2*un+3]=1-(qe+(ie+Ue)*We)/li,m([Q,T(248),u(ne)],[ve,T(248),u(oe)],[ve,T(j),u(oe)],[Q,T(j),u(ne)],"#fff",ne*We,qe+(248+Ue)*We,(oe-ne)*We,(j-248)*We,.86)}}ee([I,R,E,M],[C,R,E,M],!0),m([-E,y,b],[-E,y,u(C)],[E,y,u(C)],[E,y,b],"#fff",8,788,866,221),m([-E,y,b],[E,y,b],[M,v,b],[-M,v,b],"#fff",1111,7,546,543,.95),B(0,v-.003,b+.06,M*2+.015,.13,.21,Rn),B(0,v-.095,b+.033,M*2-.06,.09,.27,_),B(0,v-.121,b+.17,1.48,.05,.16,L),B(0,v-.065,0,x*1.72,.26,6.86,_);for(let q of[-1,1])if(B(q*(M-.03),v+.022,(u(C)+b)/2,.048,.058,b-u(C),Rn),B(q*(E-.02),y+.012,(u(C)+b)/2,.043,.03,b-u(C),N),e){B(q*.99,v-.17,b-.38,.12,.1,.99,L),B(q*.99,v-.17,b+.12,.084,.069,.03,nn);for(let K of[.775,.46,.115])B(q*.88,v+K*(y-v),b+.021,.067,.17,.04,Rn)}e&&B(.145,v+(y-v)*.27,b+.04,.057,.221,.08,_);let he=u(C-136);B(0,y+.049,he,1.06,.099,.65,L),B(0,y+.099,he,1,.055,.59,N);for(let q=-3;q<=3;q++)B(q*.112,y+.13,he,.049,.012,.42,L);let ye=o?904:r?882:c?946:l?883:889,Le=o?790:r?814:c?760:l?807:776,we=o?105:r?62:c?22:l?110:122,ze=o||c?201:r?191:197,Ve=r?244:l?215:o?229:225,Z=l?1060:c?1056:1069,te=[[C,f?R:we,f?E:x-.13,x],[Le,we,x-.136,x],[ye,ze,x-.033,x],[Z,Ve,x-.065,x]];if(!f){k(M,-M,y,v,u(C),s,974,542,0,0,.69),k(E,-E,y,Math.max(T(we),y-.5),u(C)-.007,"#fff",1111,565,546,84),B(0,y-.035,u(C)-.068,1.89,.108,.17,_);for(let q=-2;q<3;q++)B(q*.364,y-.015,u(C)-.109,.335,.092,.123,q===0?N:q<0?"#fa2439":"#055aff")}for(let q=0;q<3;q++){let K=te[q],ue=te[q+1];ee(K,ue);let[ne,J,re]=K,[fe,oe,ie]=ue,ge=q===0?[s]:q===1?["#fff",1111,652,546,139]:["#fff",1111,793,546,66];m([re,T(J),u(ne)],[-re,T(J),u(ne)],[-ie,T(oe),u(fe)],[ie,T(oe),u(fe)],...ge)}let me=u(Z);k(x,-x,T(Ve),T(332),me,"#fff",1111,864,546,150),B(0,T(334),me-.041,x*2+.01,.158,.172,Rn),B(0,T(351),me+.046,x*1.91,.119,.195,_);for(let q of[-1,1])B(q*x,T(342),u(758),.17,.091,1.18,Rn),B(q*(x+.13),T(181),u(831),.41,.045,.084,_),B(q*(x+.26),T(176),u(831),.17,.33,.135,nn),e&&B(q*(x+.26),T(176),u(831)+.071,.138,.262,.02,"#6a94b4");if(l){B(0,y+.045,u(650),1.23,.09,.23,_);for(let q of[-1,1])B(.387*q,y+.128,u(650),.38,.14,.196,"#ed2130")}if(i==="millstadt"||a||i==="cardinal"||i==="creve"){let q=i==="millstadt"||a?Rn:_;for(let K of[-1,1])B(K*.658,T(281),me-.095,.055,.725,.091,q);B(0,T(231),me-.124,2.136,.055,.076,q),B(0,T(309),me-.139,2.136,.089,.098,q)}let De=p?213:c?277:i==="braun"?236:i==="green"?264:258,_e=o?944:c?925:i==="braun"?920:i==="green"?915:954,Ge=a?378:c?360:350,pt=(a?92:c?66:76)*A,D=e?24:12,tt=[];for(let q of[De,_e]){let K=u(q),ue=(q===De?M:x)+.015,ne=(re,fe,oe=pt)=>[fe,pt+Math.cos(re)*oe,K+Math.sin(re)*oe],J=pt/A*.94;for(let re of[-1,1]){let fe=re*ue,oe=fe-re*.321;B(re*(ue-.11),pt-.02,K+.59,.23,.38,.035,_);for(let ie=0;ie<D;ie++){let ge=ie*2*Math.PI/D,U=(ie+1)*2*Math.PI/D;m(ne(ge,fe),ne(U,fe),ne(U,oe),ne(ge,oe),ie%2?nn:"#151824");let j=m(ne(ge,fe),ne(U,fe),ne(U,fe,0),ne(ge,fe,0),"#fff",q,Ge,0,0,.92);for(let[se,pe]of[[j,ge],[j+1,U]])tt.push([se,q,J*Math.cos(pe),J*Math.sin(pe)]);m(ne(ge,oe),ne(U,oe),ne(U,oe,0),ne(ge,oe,0),_)}}}let Be=g.mesh({map:d}),Re=Be.geometry.attributes.uv;Re.setUsage(to);let Se=Jl(),nt=[];function Me(q,K,ue,ne,J,re){let fe=Se.quad([q-ne,K+ne,ue],[q+ne,K+ne,ue],[q+ne,K-ne,ue],[q-ne,K-ne,ue],J,901,850,160,160);nt.push([fe,re])}for(let q of[-1,1])Me(q*M*.823,y-.15,b+.026,.34,q<0?"#ff3722":"#229dff",q),Me(q*M*.91,v+(y-v)*.33,b+.03,.29,"#ff0d08",0),Me(q*x*.8,T(Ve)-.17,me-.021,.25,"#ffefd9",2);let Fe=Se.mesh({alphaMap:d,blending:Ci,transparent:!0,depthWrite:!1,forceSinglePass:!0}),ct=Fe.geometry.attributes.color,ht=ct.array.slice();ct.setUsage(to);let P=Jl();P.quad([-2,.014,-5],[2,.014,-5],[2,.014,5],[-2,.014,5],"#040913",893,661,176,176);let S=P.mesh({alphaMap:d,transparent:!0,opacity:.77,depthWrite:!1,forceSinglePass:!0});h.add(S,Be,Fe);let z,Y=0,$=-1,X=i.charCodeAt(0)/7;return h.userData.tick=(q,K,ue)=>{let ne=z==null?0:Math.max(0,Math.min(.12,q-z));if(z=q,K||$<0){Y=(Y-ne*K/pt)%(2*Math.PI);let fe=Math.cos(Y),oe=Math.sin(Y);for(let[ie,ge,U,j]of tt)Re.setXY(ie,(ge+U*oe-j*fe)/Oi,1-(Ge-U*fe-j*oe)/li);Re.needsUpdate=!0}let J=Math.floor((q+X)*6)%6,re=J+(ue?6:0);if(re!==$){$=re;for(let[fe,oe]of nt){let ie=oe===2?.45:oe===0?ue?1.85:.15:J===(oe===1?0:3)?1.58:0;for(let ge=fe*3;ge<fe*3+12;ge++)ct.array[ge]=ht[ge]*ie}ct.needsUpdate=!0}},h.userData.tick(0,0,!1),h}function Kl(i,e,t,n=0){let s=i.at(e);return new V(s.x+t*Math.cos(s.yaw),n+t*Math.tan(s.bank),s.z-t*Math.sin(s.yaw))}function bu(i,e,t){let n=document.createElement("canvas");i.replaceChildren(n);let s=n.getContext("webgl2",{antialias:!0,alpha:!1,powerPreference:"high-performance"});if(!s)return jl(n,e);let r=new ao({canvas:n,context:s,antialias:!0}),a=new Ys,o=new Ut(55,1,.14,3500),{track:c,player:l}=e;yu(a,c,e);let f=e.cars.map(x=>{let I=Mu(x.id,!x.i);return a.add(I),I}),p=0,d=0,h=0,g=Math.min(devicePixelRatio||1,1.75),m=0,A=0,u=!1;n.addEventListener("webglcontextlost",x=>{x.preventDefault(),u||t()});function T(x,I){if(u)return;let b=i.clientWidth,R=i.clientHeight;if(!R||!b)return;if(I&&e.time>1.2&&(A+=I,m++,A>2&&(m/A<39&&g>.72&&(g=Math.max(.72,g*.8),p=0),m=A=0)),p!==b||d!==R){p=b,d=R;let H=Math.min(g,Math.sqrt(245e4/(p*d)));r.setSize(Math.round(b*H),Math.round(R*H),!1),o.aspect=b/R}let C=o.aspect<.94;for(let H of e.cars){let le=f[H.i],he=c.at(H.s),ye=Ai(H.s,l.s,c.length);if(le.visible=!H.done&&Math.abs(ye)<440||!H.i,!le.visible)continue;le.position.copy(Kl(c,H.s,H.d,.075)),le.rotation.order="YXZ";let Le=Math.atan2(H.side,Math.max(H.v,18)),we=c.at(H.s+3).bank-c.at(H.s-3).bank;le.rotation.set(H.d*we/6+(H.brake?-.012:0),he.yaw-Le*.68,he.bank*.98-.002*H.side,"YXZ"),le.userData.tick(x,H.v,H.brake)}let{s:v,d:y,v:E,side:_}=l,L=h===2,N=h===1,k=N?18:L?12:C?16:14.3,B=Kl(c,v+(L?k:-k),y-_*.13,N?9.5:C?6.7:5.6),ee=Kl(c,v+(L?-12:N||C?13:14),y+_*.09,N?1.2:C?1.95:1.52);o.position.copy(B),o.position.y+=e.hit*Math.sin(x*109)*.16,o.lookAt(ee),o.rotateZ(c.at(v).bank*(L?-.37:.37)+Math.sin(x*85)*e.hit*.012),o.fov=(C?66:N?55:49)+E*.115+l.draft*3,o.updateProjectionMatrix(),r.render(a,o)}function M(){u=!0;let x=new Set;a.traverse(I=>{I.geometry&&x.add(I.geometry);for(let b of[I.material].flat())if(b){x.add(b);for(let R of Object.values(b))R?.isTexture&&x.add(R)}});for(let I of x)I.dispose();r.dispose(),r.forceContextLoss(),n.remove()}return{render:T,dispose:M,change(){return h=(h+1)%3,["Chase","High chase","Look back"][h]}}}function jl(i,e){let t=i.getContext("2d"),{track:n,player:s}=e;function r(a){let o=i.clientWidth,c=i.clientHeight;if(!o||!c)return;(i.width!==o||i.height!==c)&&(i.width=o,i.height=c);let l=Math.min(o/(n.half*2.9),c/67),f=n.at(s.s);t.setTransform(1,0,0,1,0,0),t.fillStyle=n.mood==="night"?"#1f382f":"#59833a",t.fillRect(0,0,o,c),t.translate(o*.5,c*.69),t.scale(l,l),t.rotate(-f.yaw),t.translate(-f.x,-f.z);function p(d,h,g,m=[]){t.beginPath();for(let A=-75;A<116;A+=1){let u=n.at(Math.floor(s.s)+A);t.lineTo(u.x+d*Math.cos(u.yaw),u.z-d*Math.sin(u.yaw))}t.strokeStyle=g,t.lineWidth=h,t.setLineDash(m),t.stroke()}p(0,2*n.half+1.4,"#ddd"),p(0,2*n.half,"#48494b");for(let d of[-1,1])p(d*n.half,.55,"#d93c28",[4,4]),p(d*n.half*.34,.15,"#eee",[3,7]);t.fillStyle="#fff",t.fillRect(-n.half,-.5,2*n.half,1);for(let d of e.cars){if(d.done&&d.i)continue;let h=n.at(d.s);t.save(),t.translate(h.x,h.z),t.rotate(h.yaw),t.translate(d.d,0),t.fillStyle="#111",t.fillRect(-1.43,-3.76,2.86,7.52),t.fillStyle=at[d.id][3],t.fillRect(-1.24,-3.65,2.48,7.3),t.fillStyle="#152333",t.fillRect(-1.18,-2.72,2.36,1.16),t.fillStyle=Math.sin(a*10+d.i)>0?"red":"#33adff",t.fillRect(-1.1,-1.4,2.2,.44),t.fillStyle="#143477",t.font="bold 1.6px sans-serif",t.textAlign="center",t.fillText("\u2731",0,1.8),d.i||(t.fillStyle="#ffde2a",t.beginPath(),t.moveTo(0,4.2),t.lineTo(1.3,6),t.lineTo(-1.3,6),t.fill()),t.restore()}}return{render:r,dispose:()=>i.remove(),flat:!0}}var uo=class{unlock(){if(!this.muted)try{if(!this.ctx){let e=this.ctx=new AudioContext;this.out=e.createGain(),this.out.gain.value=.3,this.out.connect(e.destination),this.engine=e.createGain(),this.engine.gain.value=0,this.engine.connect(this.out);let t=e.createBiquadFilter();t.frequency.value=440,t.Q.value=.45,t.connect(this.engine),this.motor=[1,2,3.015].map((o,c)=>{let l=e.createOscillator();return l.type=c?"triangle":"sawtooth",l.connect(t),l.start(),l});let n=e.createBuffer(1,e.sampleRate*2,e.sampleRate),s=n.getChannelData(0);for(let o=0;o<s.length;o++)s[o]=Math.random()*2-1;let r=e.createBufferSource();r.buffer=n,r.loop=!0,this.grit=e.createGain(),this.grit.gain.value=0;let a=e.createBiquadFilter();a.type="bandpass",a.frequency.value=1300,r.connect(a),a.connect(this.grit),this.grit.connect(this.out),r.start()}this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{})}catch{this.close()}}beep(e,t=.12){if(!this.ctx||this.muted)return;let n=this.ctx,s=n.createOscillator(),r=n.createGain(),a=n.currentTime;s.frequency.value=e,s.connect(r),r.connect(this.out),r.gain.setValueAtTime(.28,a),r.gain.exponentialRampToValueAtTime(.001,a+t),s.start(),s.stop(a+t)}update(e,t,n){if(!this.ctx)return;let s=this.ctx.currentTime,r=27+e.v*1.94-11*$l(e.v)+t*8;this.motor.forEach((a,o)=>a.frequency.setTargetAtTime(r*[1,2.01,3.016][o],s,.045)),this.engine.gain.setTargetAtTime(.13+.08*t+.035*e.draft,s,.04),this.grit.gain.setTargetAtTime(.035+e.v*.0025+.38*e.slip+n*2,s,.023),n>.55&&!this.impact&&this.beep(66,.18),this.impact=n>.5}quiet(){if(this.ctx)for(let e of[this.grit,this.engine])e.gain.setTargetAtTime(0,this.ctx.currentTime,.018)}close(){this.ctx?.close().catch(()=>{}),this.ctx=null}},$l=i=>1+[13,24,35,47,57].filter(e=>i>e).length;var Te=i=>document.getElementById(i),In=i=>Array.from(document.querySelectorAll(i)),fi=Object.keys(at),lt=new uo,fr=new Set,hr=new Map,rc=!!navigator.maxTouchPoints,ur=i=>String(i).padStart(2,"0"),zi=i=>ur(Math.floor(i/60))+":"+ur(Math.floor(i)%60)+"."+ur(Math.floor(i*100)%100),Su=i=>i.miles.toFixed(2)+" mi",T0=i=>Number.isInteger(i)&&Yn[i]||Yn[0],Eu="millstadt.cup.v1",kt={};try{kt=JSON.parse(localStorage.getItem("district39.arcade.first-response-cup."+(Eu)))||{}}catch{}var Tu=i=>fi.includes(i),w0=i=>i&&Number.isInteger(i.round)&&i.round>=0&&i.round<10&&Array.isArray(i.ids)&&i.ids.length===12&&new Set(i.ids).size===12&&i.ids.every(Tu)&&i.ids.every(e=>Number.isInteger(i.scores?.[e]))&&[0,1,2].includes(i.level),et=w0(kt.cup)?kt.cup:null,hi=Array.from({length:10},(i,e)=>Number.isFinite(kt.records?.[e])?kt.records[e]:null),Hi=Tu(kt.driver)?kt.driver:fi[0],So=T0(kt.track),_t=0,Ss=[0,1,2].includes(kt.level)?kt.level:1,Es=[1,3,5,10].includes(kt.laps)?kt.laps:3,Xn=typeof kt.auto=="boolean"?kt.auto:rc,be=null,sn=null,Ct="",Ts=window.district39ArcadeActive?.()===!1,go=!1,ui=0,ci=0,po=0,Ms=0,xo=0,tc=0,nc=0,ac=0,Ao=null,Vi=!1,fo=[],ec=0,vo=0,yo=0,Mo=0;lt.muted=kt.muted===!0;function dr(){try{localStorage.setItem("district39.arcade.first-response-cup."+(Eu),JSON.stringify({driver:Hi,track:So.index,level:Ss,laps:Es,auto:Xn,muted:lt.muted,cup:et,records:hi}))}catch{}}function bo(i,e){if(!i)return;let t=i.getContext("2d");t&&(t.clearRect(0,0,i.width,i.height),vr(t,e,0,i.height*.96,i.width))}var _0=Rc(()=>{bo(Te("portrait"),lc()),Ct==="fleet"&&In("[data-rig]").forEach(i=>bo(i.querySelector("canvas"),i.dataset.rig))});function oc(i,e,t){let n=i.getContext("2d");if(!n)return;let{width:s,height:r}=i;if(n.clearRect(0,0,s,r),!e.map){let m=Array.from({length:170},(b,R)=>e.at(e.length*R/170)),A=m.map(b=>b.x),u=m.map(b=>b.z),T=Math.min(...u),M=Math.max(...u),x=Math.min(...A),I=Math.max(...A);e.map={pts:m,lo:T,hi:M,left:x,right:I}}let{pts:a,lo:o,hi:c,left:l,right:f}=e.map,p=Math.min((s-50)/(c-o),(r-48)/(f-l)),d=m=>s*.5+((o+c)*.5-m.z)*p,h=m=>r*.5+(m.x-(f+l)*.5)*p;n.beginPath();for(let m of a)n.lineTo(d(m),h(m));n.closePath(),n.lineJoin="round",n.strokeStyle="#080a0fce",n.lineWidth=22,n.stroke(),n.strokeStyle="#fff",n.lineWidth=9,n.stroke();let g=a[0];n.fillStyle="#ed3325",n.fillRect(d(g)-6,h(g)-15,12,30);for(let m of t||[]){let A=e.at(m.s);n.beginPath(),n.arc(d(A),h(A),m.i?8:14,0,Math.PI*2),n.fillStyle=m.i?"#ed372e":"#ffde25",n.fill(),n.lineWidth=3,n.strokeStyle="#111",n.stroke()}}function lc(){return _t===1&&et?et.ids[0]:Hi}function Eo(){return _t===1?Yn[et?.round||0]:So}function bs(){let i=_t===1,e=Eo(),t=lc();for(let n of In("[data-mode]"))n.setAttribute("aria-pressed",Number(n.dataset.mode)===_t);Te("unit").textContent=at[t][1]+"  /  "+ur(fi.indexOf(t)+1)+" of "+fi.length,Te("service").textContent=at[t][0],Te("course").disabled=i,Te("truck").disabled=!!(i&&et),Te("venue").textContent=e.name,Te("spec").textContent=(i?"Round "+(e.index+1)+" of 10":e.shape)+"  /  "+Su(e),Te("location").textContent=e.index===0?"Gateway Regional   /   Madison, IL":"First Response Cup   /   "+e.place,Te("laps").textContent=(i?3:Es)+(!i&&Es===1?" lap":" laps"),Te("laps").disabled=i,Te("level").hidden=_t===2,Te("level").disabled=!!(i&&et),Te("level").textContent=["Rookie","Sport","Pro"][i&&et?et.level:Ss],Te("auto").textContent=Xn?"Auto gas":"Manual gas",Te("start").firstElementChild.textContent=i?et?"Resume cup":"Start cup":_t===2?"Start time trial":"Start race";for(let n of In('[data-action="sound"]'))n.setAttribute("aria-pressed",String(!lt.muted)),n.querySelector("use")?.setAttribute("href",lt.muted?"#muted":"#volume"),n.querySelector("svg")||(n.textContent=lt.muted?"Sound off":"Sound on");bo(Te("portrait"),t),oc(Te("circuit"),e)}function pr(i){In(".padFocus").forEach(e=>e.classList.remove("padFocus")),i&&(Vi&&i.classList.add("padFocus"),i.focus({preventScroll:!0}),i.scrollIntoView?.({block:"nearest",inline:"nearest"}))}function Gi(i,e,t,n="",s=!1){Ct||(Ao=document.activeElement),Ct=i,Te("home").inert=Te("race").inert=!0,Te("overlay").hidden=!1,Te("heading").textContent=e,Te("content").innerHTML=t,Te("actions").innerHTML=n,Te("content").scrollTop=0,Te("dismiss").hidden=i==="results",document.querySelector(".panel").classList.toggle("wide",s),pr(document.querySelector('#content [aria-pressed="true"],#actions .primary')||Te("dismiss"))}function ki(){Ct="",Te("overlay").hidden=!0,Te("home").inert=Te("race").inert=!1,Te("content").replaceChildren(),Te("actions").replaceChildren(),!be&&(Vi||!rc)&&pr(Ao?.isConnected&&Ao.tagName==="BUTTON"?Ao:Te("start")),ui=0}var Ot=(i,e,t=!1)=>'<button data-action="'+i+'" class="'+(t?"primary":"")+'">'+e+"</button>";function C0(){let i=fi.map(e=>'<button data-rig="'+e+'" aria-pressed="'+(e===Hi)+'"><canvas width="440" height="187"></canvas>'+at[e][0]+"<small>"+at[e][1]+"</small></button>");Gi("fleet","Choose your rig \xB7 "+fi.length,'<div class="grid">'+i.join("")+"</div>","",!0),In("[data-rig]").forEach(e=>bo(e.querySelector("canvas"),e.dataset.rig))}function R0(){let i=Yn.map(e=>'<button data-track="'+e.index+'" aria-pressed="'+(e===So)+'"><small>'+e.place+" \xB7 "+e.mood+'</small><canvas width="330" height="142"></canvas>'+e.name+"<small>"+e.shape+" \xB7 "+Su(e)+"</small><small>"+(hi[e.index]?"Best "+zi(hi[e.index]):"No lap yet")+"</small></button>");Gi("tracks","Choose a track",'<div class="grid">'+i.join("")+"</div>","",!0),In("[data-track]").forEach(e=>oc(e.querySelector("canvas"),Yn[+e.dataset.track]))}function I0(){Gi("help","How to race","<p><strong>Take the inside line.</strong> Your rig follows the oval. Steer to pass, and turn left through the banking to stay off the outside wall. Lift or brake before tight turns.</p><p><strong>Draft, then pass.</strong> Tuck in behind another rig until the blue bar fills. Pull out while the extra speed lasts.</p><p><strong>Touch</strong> Use the arrows and pedals. Auto gas holds the throttle until you brake.</p><p><strong>Keyboard</strong> Use the arrows or WASD. C switches cameras. P or Esc pauses.</p><p><strong>Controller</strong> Steer with the left stick. RT accelerates, LT brakes, Y changes cameras and Menu pauses. A selects and B returns.</p><p><strong>Cup series</strong> Race three laps on each track. First earns 25 points, second 20, third 16. The highest total wins. Progress saves between rounds on this device.</p>",Ot("dismiss","Got it",!0))}function ic(i,e){return i.map((t,n)=>'<div class="row '+(t===(be?.player.id??lc())?"you":"")+'"><i>'+ur(n+1)+"</i><span>"+at[t][0]+" \xB7 "+at[t][1]+"</span><b>"+e(t,n)+"</b></div>").join("")}function wu(){return[...et.ids].sort((i,e)=>et.scores[e]-et.scores[i]||et.ids.indexOf(i)-et.ids.indexOf(e))}function P0(){let i=wu();Gi("cup","Round "+(et.round+1)+" of 10",'<p class="summary">'+Eo().name+"</p>"+ic(i,e=>et.scores[e]+" pts"),Ot("run","Race next round",!0)+Ot("resetCup","New cup")+Ot("dismiss","Back"))}function L0(){if(_t===1&&et&&!be)return P0();if(_t===1&&!et){let i=Do(fi,Hi,Date.now());et={ids:i,round:0,level:Ss,scores:Object.fromEntries(i.map(e=>[e,0]))},dr()}sc()}function sc(i=!1){lt.unlock();let e=i?be.cars.map(n=>n.id):_t===1?et.ids:_t===2?[Hi]:Do(fi,Hi,Date.now()),t=Eo();ws(),ki(),sn?.dispose(),Te("home").hidden=!0,Te("race").hidden=!1,Te("count").textContent="",Te("notice").textContent="",Te("spotter").textContent="",be=new Mr(t,e,_t===1?3:Es,_t===1?et.level:Ss),ci=3,be.roll(ci),nc=0,ui=0,po=0,Ms=0,xo=0,tc=0;try{sn=bu(Te("view"),be,D0)}catch(n){console.error(n),_u()}Te("rankLabel").textContent=_t===2?"Best":"Pos",document.querySelector('[data-action="camera"]').hidden=!!sn.flat,Lu(),sn.render(0,0),ui=0}function _u(){let i=document.createElement("canvas");Te("view").replaceChildren(i),sn=jl(i,be),document.querySelector('[data-action="camera"]').hidden=!0}function D0(){!be||go||(Ar(),sn?.dispose(),_u(),sn.render(be.time,0))}function Cu(){ws(),lt.quiet(),sn?.dispose(),sn=null,be=null,Te("home").hidden=!1,Te("race").hidden=!0,ki(),bs(),Vi&&pr(Te("start"))}function U0(){lt.quiet(),ws();let i=Math.min(...be.player.times),e=be.track.index,t=!hi[e]||i<hi[e];t&&(hi[e]=i);let n=_t===2?"Time trial complete":be.position===1?"Race winner!":"Finished P"+be.position,s='<p class="summary">'+be.track.name+" \xB7 "+zi(be.player.done)+"</p><p>"+(t?"<strong>New best lap</strong>":"Best lap")+" &nbsp; "+zi(i)+"</p>",r=be.order.map(c=>c.id),a=_t===2?be.player.times.map((c,l)=>'<div class="row"><span>Lap '+(l+1)+"</span>"+zi(c)+"</div>").join(""):ic(r,()=>""),o=Ot("restart","Race again",!0)+Ot("home","Main menu");if(_t===1){let c=Lo[be.position-1];r.forEach((f,p)=>et.scores[f]+=Lo[p]);let l=wu();++et.round,a="<p>Round "+et.round+" \xB7 P"+be.position+" \xB7 +"+c+" points</p>"+ic(l,f=>et.scores[f]+" pts"),et.round>=Yn.length?(n=l[0]===be.player.id?"Cup champion!":"Cup finish \xB7 P"+(1+l.indexOf(be.player.id)),o=Ot("home","Main menu",!0),et=null):(n="Cup standings",o=Ot("run","Next \xB7 "+Eo().name,!0)+Ot("home","Save and exit"))}dr(),Gi("results",n,s+a,o)}function ws(){fr.clear(),hr.clear(),vo=yo=Mo=0;for(let i of In("[data-pedal]"))i.classList.remove("down")}function Ar(){!be||Ct||be.player.done||(ws(),lt.quiet(),Gi("pause","Race paused",'<p class="summary">'+be.track.name+"</p><p>Lap "+(be.player.lap+1)+" of "+be.laps+" \xB7 "+at[be.player.id][0]+"</p>",Ot("resume","Resume race",!0)+Ot("restart","Restart")+Ot("sound",lt.muted?"Sound off":"Sound on")+Ot("auto",Xn?"Auto gas":"Manual gas")+Ot("home","Main menu")))}function Ru(){return window.district39Back()}function Iu(){if(Ct==="results"){Cu();return}if(Ct){ki();return}be?Ar():Ru()}function cc(){sn?.change&&!Ct&&mo(sn.change(),1)}function N0(i){switch(i!=="sound"&&lt.unlock(),i){case"exit":return Ru();case"dismiss":case"resume":return ki();case"help":return I0();case"fleet":return C0();case"tracks":return R0();case"run":return sc();case"start":return L0();case"camera":return cc();case"restart":return sc(!0);case"level":Ss=(Ss+1)%3;break;case"laps":Es={1:3,3:5,5:10,10:1}[Es];break;case"pause":return Ar();case"home":return Cu();case"resetCup":return Gi("reset","Start a new cup?","<p>Your current points and round will be cleared.</p>",Ot("dismiss","Keep progress",!0)+Ot("erase","Clear cup"));case"erase":et=null,ki();break;case"sound":lt.muted=!lt.muted,lt.muted?lt.close():(lt.unlock(),lt.beep(660));break;case"auto":Xn=!Xn,Ct==="pause"&&(document.querySelector('#actions [data-action="auto"]').textContent=Xn?"Auto gas":"Manual gas");break}bs(),dr()}document.addEventListener("click",i=>{let e=i.target.closest("button");!e||e.disabled||Ts||(e.dataset.mode!==void 0?(_t=+e.dataset.mode,bs()):e.dataset.rig?(Hi=e.dataset.rig,ki(),bs(),dr()):e.dataset.track!==void 0?(So=Yn[+e.dataset.track],ki(),bs(),dr()):e.dataset.action&&N0(e.dataset.action))});for(let i of In("[data-pedal]")){i.addEventListener("pointerdown",e=>{Ct||!be||Ts||(e.preventDefault(),lt.unlock(),i.setPointerCapture?.(e.pointerId),hr.set(e.pointerId,i.dataset.pedal),i.classList.add("down"))});for(let e of["pointercancel","pointerup","lostpointercapture"])i.addEventListener(e,t=>{hr.delete(t.pointerId),[...hr.values()].includes(i.dataset.pedal)||i.classList.remove("down")});i.addEventListener("contextmenu",e=>e.preventDefault())}function B0(){let i=[...hr.values()],e=(r,a,o)=>Number(i.includes(r)||fr.has(a)||fr.has(o)),t=Math.max(Mo,e("brake","ArrowDown","KeyS")),n=t>.04?0:Math.max(yo,e("gas","ArrowUp","KeyW"),Number(Xn));return{steer:Et(e("right","ArrowRight","KeyD")-e("left","ArrowLeft","KeyA")+vo,-1,1),gas:n,brake:t}}function Pu(i,e){let t=In((Ct?"#overlay":"#home")+" button:not(:disabled)").filter(l=>l.offsetWidth&&!l.hidden);if(!t.length)return;let n=document.activeElement;if(!t.includes(n))return pr(Ct?t[0]:Te("start"));let s=l=>{let f=l.getBoundingClientRect();return[f.x+f.width/2,f.y+f.height/2]},[r,a]=s(n),o=1/0,c=null;for(let l of t){let[f,p]=s(l),d=(f-r)*i+(p-a)*e,h=Math.abs((f-r)*e-(p-a)*i);d>5&&d+2.8*h<o&&(c=l,o=d+2.8*h)}pr(c||n)}window.addEventListener("keydown",i=>{if(Ts||i.metaKey||i.ctrlKey||i.altKey)return;let e=i.code;if(e==="Escape"||e==="KeyP"&&be){i.preventDefault(),i.repeat||Iu();return}be&&!Ct?["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","KeyW","KeyS","KeyA","KeyD","Space","KeyC"].includes(e)&&(i.preventDefault(),fr.add(e),e==="KeyC"&&!i.repeat&&cc()):e.startsWith("Arrow")?(i.preventDefault(),Vi=!0,Pu((e==="ArrowRight")-(e==="ArrowLeft"),(e==="ArrowDown")-(e==="ArrowUp"))):(e==="Enter"||e==="Space")&&(i.preventDefault(),i.repeat||(document.activeElement?.tagName==="BUTTON"?document.activeElement:Te(Ct?"dismiss":"start")).click())});window.addEventListener("keyup",i=>fr.delete(i.code));window.addEventListener("pointerdown",()=>{Vi=!1,In(".padFocus").forEach(i=>i.classList.remove("padFocus"))},!0);function F0(i){let e;try{e=Array.from(navigator.getGamepads?.()||[]).find(a=>a&&a.connected!==!1)}catch{}if(!e){fo.length&&be&&!Ct&&Ar(),yo=Mo=vo=0,fo=[];return}let t=e.buttons.map(a=>a.pressed||a.value>.5),n=a=>t[a]&&!fo[a],s=e.axes[0]||0,r=e.axes[1]||0;if((t.some(Boolean)||Math.abs(s)+Math.abs(r)>.35)&&(Vi=!0),n(1)||n(9)&&be)Iu();else if(Ct||!be)if(n(0)){let a=document.activeElement;(a?.tagName==="BUTTON"?a:Ct?document.querySelector("#actions .primary")||Te("dismiss"):Te("start")).click()}else{let a=(t[15]||s>.5?1:0)-(t[14]||s<-.5?1:0),o=(t[13]||r>.5?1:0)-(t[12]||r<-.5?1:0);!a&&!o?ec=0:i>ec&&(Pu(a,a?0:o),ec=i+220)}else n(3)&&cc(),yo=e.buttons[7]?.value||0,Mo=e.buttons[6]?.value||0,vo=t[14]?-1:t[15]?1:Math.sign(s)*Math.max(0,(Math.abs(s)-.12)/.88);fo=t}function mo(i,e=1.5){xo=e,Te("notice").textContent=i}function Lu(){let i=be.player;Te("position").textContent=_t===2?hi[be.track.index]?zi(hi[be.track.index]):"\u2014":be.position+"/"+be.cars.length,Te("lap").textContent=Math.min(i.lap+1,be.laps)+"/"+be.laps,Te("clock").textContent=zi(i.done?i.times.at(-1):i.lapStart===null?0:be.time-i.lapStart),Te("speedo").textContent=Pc(i.v),Te("gear").textContent=$l(i.v),document.querySelector(".draft div").style.transform="scaleX("+i.draft+")";let e=be.cars.filter(s=>s!==i&&!s.done&&Math.abs(Ai(s.s,i.s,be.track.length))<7.7),t=e.some(s=>s.d<i.d),n=e.some(s=>s.d>i.d);Te("spotter").textContent=i.contact?"Contact":t&&n?"Three wide":t?"Inside":n?"Outside":i.slip>.6?"Lift off":i.following?"Drafting":i.draft>.04?"Slingshot":Xn?"Auto gas":"Manual",oc(Te("map"),be.track,[...be.cars].reverse())}function Du(i){if(go||(ac=requestAnimationFrame(Du),Ts||document.hidden)||(F0(i),!be||Ct))return;let e=ui?Math.min(.11,(i-ui)*.001):0;ui=i;let t=B0();if(ci>0){ci=Math.max(0,ci-e),be.roll(ci);let n=Math.ceil(ci);n!==nc&&(nc=n,Te("count").textContent=n||"GO!",lt.beep(n?480:960,n?.14:.32),n===3&&mo(be.track.name,1.8),n||mo(Xn?"Steer left through turns":rc?"Hold gas to race":Vi?"RT to accelerate":"Hold \u2191 or W to accelerate",2.3))}else if(be.player.done){if(tc+=e,tc>.92){U0();return}}else{for(po+=e;po>=1/120&&!be.player.done;)be.step(1/120,t),po-=1/120;be.time>.78&&(Te("count").textContent=""),be.player.lap>Ms&&(Ms=be.player.lap,be.player.done?(Te("count").textContent="Finish!",lt.beep(870,.4),Te("notice").textContent=""):(mo((Ms+1===be.laps?"Final lap  \xB7  ":"Lap "+Ms+"  \xB7  ")+zi(be.player.times[Ms-1]),2),lt.beep(720)))}xo-=e,xo<=0&&(Te("notice").textContent=""),lt.update(be.player,t.gas,be.hit),sn.render(3-ci+be.time,e),Lu()}function To(){ws(),Ar(),lt.quiet(),ui=0}window.addEventListener("blur",To);document.addEventListener("visibilitychange",()=>{document.hidden&&To()});window.addEventListener("district39lifecycle",i=>{Ts=!i.detail.active,Ts?To():ui=0});function Uu(){go||(go=!0,cancelAnimationFrame(ac),ws(),lt.close(),sn?.dispose(),_0())}window.addEventListener("district39arcadeexit",Uu);window.addEventListener("pagehide",i=>i.persisted?To():Uu());bs();ac=requestAnimationFrame(Du);})();
