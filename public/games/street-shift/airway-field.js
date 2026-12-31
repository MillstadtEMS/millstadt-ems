function Vi(n,e){let t=0,i="M0,"+e.at(-1)/10;for(let s=0;s<n;s++)for(let r=0;r<e.length;r+=2)t+=e[r],i+="L"+t*2/5+","+e[r+1]/10;return i}var ju={sinus:{bpm:80,label:"Sinus rhythm",path:Vi(4,[1,550,6,544,11,494,3,490,12,543,15,552,5,578,1,568,1,540,1,489,1,413,2,215,1,128,1,78,1,81,1,137,1,232,2,450,1,535,1,592,1,621,1,627,1,616,3,558,3,528,20,428,7,410,7,421,16,503,7,529,6,541,16,550,34,549,6,540,8,500,4,490,13,544,14,551,5,578,1,575,1,557,1,518,1,454,1,367,2,168,1,97,1,73,1,103,1,181,2,399,1,496,1,567,1,610,1,626,1,623,4,551,2,531,20,430,8,410,6,419,17,505,11,539,12,549,36,550,1,550])},tachy:{bpm:120,label:"Sinus tachycardia",path:Vi(12,[1,549,7,548,5,569,1,559,1,529,1,476,1,398,2,196,1,106,1,53,1,53,1,106,1,198,2,408,1,489,1,542,1,567,1,569,1,555,3,486,3,447,4,425,6,410,8,423,16,506,11,539,11,540,9,497,4,490,11,540,7,549,1,549])},brady:{bpm:50,label:"Sinus bradycardia",path:Vi(5,[1,550,41,546,5,530,7,494,3,490,12,543,15,552,5,578,1,569,1,541,1,490,1,414,2,217,1,130,1,80,1,83,1,140,1,236,2,455,1,540,1,598,1,628,1,635,1,626,3,573,2,554,17,519,19,424,6,410,8,424,19,519,7,538,8,547,103,550,1,550])},svt:{bpm:180,label:"SVT",path:Vi(6,[1,545,12,524,19,443,6,431,4,433,6,450,4,472,4,514,1,515,1,500,1,464,1,405,1,325,2,146,1,87,1,74,1,112,1,194,1,319,1,424,1,514,1,579,1,617,1,631,1,627,3,577,2,556,18,522,18,444,5,432,6,434,6,453,3,469,4,512,1,516,1,507,1,479,1,428,1,353,2,173,1,102,1,72,1,94,1,163,1,283,1,390,1,486,1,560,1,607,1,628,1,630,4,568,2,553,17,523,16,453,6,434,5,431,6,444,6,474,4,516,1,512,1,491,1,447,1,380,2,202,1,122,1,77,1,81,1,136,1,248,2,456,1,538,1,594,1,624,1,631,1,623,3,573,2,554,3,547,1,546])},af:{bpm:100,label:"Atrial fibrillation",path:Vi(1,[1,537,4,562,6,622,4,634,4,622,10,525,5,507,4,517,3,536,4,601,2,618,1,596,1,554,1,487,2,301,1,219,1,172,1,177,1,231,1,323,2,527,1,602,1,650,1,670,1,664,1,642,2,579,2,533,2,512,3,508,8,555,4,554,13,482,5,480,4,469,8,413,3,405,3,411,4,450,5,513,4,542,12,549,11,607,5,598,8,543,5,518,3,523,4,560,1,559,1,550,1,521,1,469,1,393,2,217,1,156,1,134,1,166,1,246,2,477,1,583,1,659,1,708,1,728,1,725,1,706,3,617,3,555,4,501,3,481,4,482,8,548,3,553,4,532,4,485,5,450,9,450,9,426,5,441,4,484,4,549,2,572,2,589,3,595,3,593,8,559,13,569,2,577,8,558,11,548,4,560,9,621,4,626,3,619,2,602,2,580,5,505,2,487,2,480,2,486,3,508,10,650,2,660,1,644,1,610,1,546,1,459,2,245,1,160,1,118,1,132,1,197,1,289,2,497,1,573,1,620,1,641,1,641,3,586,2,558,8,514,4,516,11,569,3,559,6,494,5,424,5,395,8,425,15,533,4,546,9,551,11,611,3,602,5,566,7,495,2,495,5,539,2,569,3,628,2,650,1,641,1,609,1,552,1,466,2,267,1,185,1,145,1,160,1,225,2,422,1,511,1,578,1,617,1,631,1,624,4,551,2,534,6,533,7,520,3,526,6,555,5,548,5,500,7,409,3,382,2,376,5,398,15,554,7,581,4,571,5,542,3,538,3,546,6,580,4,587,4,568,4,536,4,523,3,523,3,549,6,622,2,634,3,638,3,617,8,535,4,522,9,550,1,559,7,567,7,605,8,624,9,553,4,548,1,530,1,500,1,447,1,372,2,181,1,94,1,50,1,61,1,125,1,228,2,463,1,564,1,629,1,666,1,683,1,681,4,635,5,625,3,600,10,491,2,477,4,467,7,496,3,492,4,468,5,418,3,404,4,421,8,514,2,534,2,543,4,540,5,510,4,504,3,513,8,566,3,576,9,596,9,605,6,601,1,582,1,551,1,497,1,419,2,211,1,115,1,59,1,46,1,92,1,182,2,408,1,502,1,571,1,613,1,631,1,632,3,604,2,597,8,616,5,603,4,562,7,450,3,416,3,396,4,413,8,484,2,488,7,460,7,459,3,482,4,527,7,568,9,528,4,533,7,582,6,590,1,598,15,584,3,574,5,542,3,541,2,555,2,556,1,542,1,509,1,451,3,176,1,106,1,85,1,114,1,194,2,430,1,536,1,616,1,668,1,692,1,695,5,626,8,588,7,497,3,465,3,445,2,438,2,446,3,469,4,516,3,529,2,528,2,520,2,501,7,417,3,407,2,412,4,442,6,511,2,525,10,543,8,582,14,608,1,596,1,561,1,507,1,429,2,230,1,144,1,95,1,98,1,155,1,250,2,468,1,545,1,601,1,628,1,632,4,570,2,553,3,552,7,575,3,574,4,565,7,530,8,470,8,381,3,361,2,357,2,368,2,390,8,549,3,589,2,601,4,583,5,523,3,500,3,491,6,525,5,567,4,587,18,595,16,547,7,565,7,561,5,568,10,597,3,592,7,563,2,566,5,597,1,584,1,558,1,509,1,434,1,339,1,232,1,142,1,95,1,92,1,141,1,230,2,439,1,521,1,574,1,603,1,609,3,572,2,562,2,574,6,635,4,643,3,611,7,479,4,420,4,406,2,412,7,459,4,470,16,498,7,493,7,505,6,553,4,571,3,582,1,577,6,584,4,598,4,625,1,619,1,595,1,547,1,474,3,173,1,108,1,93,1,136,1,219,2,427,1,515,1,576,1,612,1,624,1,620,4,575,8,579,2,570,6,521,3,509,3,509,2,516,2,535,4,541,1,539])},vt:{bpm:160,label:"Ventricular tachycardia",path:Vi(4,[1,546,3,540,3,507,2,457,3,353,2,301,1,291,1,293,3,331,1,336,4,300,1,303,1,321,1,354,1,400,5,697,2,790,2,853,1,872,2,887,2,873,2,835,6,658,3,582,3,530,3,500,4,482,4,479,19,535,8,546,3,543,2,531,2,502,2,449,3,344,2,297,2,295,3,333,1,335,4,300,1,306,1,328,1,365,2,471,4,711,2,800,2,858,2,885,1,887,2,869,2,829,6,651,3,577,3,527,3,498,4,481,5,481,17,533,7,545,5,542,2,528,2,497,2,441,3,336,2,294,1,291,3,326,2,335,3,303,1,300,1,310,1,336,1,376,1,427,4,670,2,770,1,809,2,863,2,886,1,886,2,865,2,822,6,644,3,572,3,524,3,496,4,481,5,481,18,536,8,546,3,541,2,526,2,491,2,433,3,329,1,305,1,292,1,292,4,335,1,333,3,301,1,301,1,315,1,345,1,388,1,441,4,684,2,780,2,847,1,868,2,887,2,876,2,841,2,788,5,637,3,567,3,521,3,495,3,482,5,480,17,532,8,545,1,546])},vf:{bpm:null,label:"Ventricular fibrillation",path:Vi(1,[1,598,3,599,6,580,4,576,9,602,4,600,3,586,9,513,4,489,5,474,6,473,4,485,4,515,4,568,6,671,2,698,2,717,3,720,2,702,3,648,9,401,3,354,2,346,2,357,3,407,7,595,2,640,2,672,3,691,2,685,2,666,9,532,2,514,3,504,3,511,6,542,4,551,9,527,4,524,4,536,7,572,3,578,4,572,8,535,4,530,3,539,8,585,4,594,5,572,10,485,4,477,5,503,11,613,3,628,3,632,4,619,4,590,13,457,2,445,3,440,2,447,3,474,3,519,6,631,3,675,2,691,2,695,2,684,3,645,9,459,2,434,3,423,3,444,2,473,6,582,4,624,2,626,2,615,2,594,7,496,2,481,2,477,2,487,2,508,8,632,2,651,2,658,2,653,2,635,9,495,2,474,3,460,3,466,11,544,12,565,9,615,3,623,4,613,10,522,4,498,20,496,3,506,3,531,3,571,7,683,2,702,2,708,2,700,3,660,2,618,7,445,2,410,3,384,2,387,2,404,2,433,8,578,2,601,3,619,3,618,9,592,8,604,3,599,3,579,2,557,8,449,4,429,3,445,2,470,9,629,3,657,2,661,4,634,9,507,4,483,4,494,8,568,4,591,3,593,3,583,9,521,4,505,3,502,6,521,14,619,5,625,3,611,3,581,10,446,4,427,2,434,3,466,2,498,6,617,3,663,2,681,2,686,2,679,2,659,10,492,3,464,3,459,3,474,9,548,4,557,8,544,3,549,9,611,4,624,4,607,9,500,4,474,4,483,8,558,4,577,3,573,9,519,4,520,3,539,8,618,3,631,2,630,3,614,8,532,5,496,6,482,8,484,6,510,4,554,8,669,3,691,2,691,2,678,2,652,3,596,5,489,2,456,2,434,2,425,2,430,2,446,7,540,4,570,4,565,7,525,2,524,2,534,3,566,7,673,2,690,2,693,2,680,2,651,3,582,6,420,3,368,2,355,2,362,3,405,3,477,4,588,3,656,2,686,3,703,2,695,2,675,8,543,3,503,4,478,5,485,11,556,8,581,6,572,12,516,4,516,5,543,7,602,4,617,3,610,2,596,10,479,4,459,4,473,3,503,8,602,2,618,3,628,5,614,11,545,17,476,4,472,3,488,3,520,7,635,3,674,2,688,2,689,2,677,2,651,10,451,3,421,2,417,2,428,2,450,6,550,3,592,4,619,3,613,9,539,4,525,4,534,10,585,7,585,9,548,12,457,4,449,3,467,2,492,3,545,6,670,3,709,2,718,2,711,3,669,9,454,3,415,2,410,2,421,2,446,5,537,3,583,3,602,3,592,8,493,2,481,2,482,2,498,2,528,8,692,2,714,2,718,2,704,3,650,6,478,3,404,3,361,2,355,2,368,2,396,2,436,6,579,3,636,2,661,3,677,3,672,3,652,11,539,5,497,3,479,4,469,3,473,3,491,10,590,4,611,4,606,10,534,4,521,3,525,11,571,4,569,9,531,5,522,12,550,13,557,7,589,1,594])},asystole:{bpm:0,label:"Asystole",path:Vi(1,[1,550,25,550,1,551,246,551,1,550,75,550,1,549,63,549,1,548,64,548,1,547,91,547,1,546,122,546,1,547,82,547,1,548,52,548,1,549,44,549,1,550,42,550,1,551,41,551,1,552,44,552,1,553,52,553,1,554,79,554,1,555,115,555,1,554,82,554,1,553,54,553,1,552,47,552,1,551,46,551,1,550,12,550,1,550])}};function _a(n){let e=t=>t*t*(3-2*t);return n<.08?.86*e(n/.08):n<.55?.86+.14*(n-.08)/.47:n<.61?1-e((n-.55)/.06):0}var ep=6,Qx=2*ep;var tp=(n,e)=>n-e*Math.floor(n/e);function np(n,e){return e>0?tp(n*e/60,1):0}function nd(n,e,t,i=!1){if(!(e>0&&t>0))return 0;let s=np(n,e);return t*_a(s)*(i&&s<.55?.2+.8*s/.55:1)}function Ma(n,{w:e,h:t,time:i,span:s,sample:r,peak:o,missing:a="No sample"}){let l=o!=null,c=l?Math.max(60,Math.ceil(o/20)*20):1,h=Math.min(t*.126,e*.052),d=l?h*1.7:15,p=e-12,f=h*1.75,g=t-h*1.25,v="#ffcf59";n.fillStyle="#020708",n.fillRect(0,0,e,t),n.font="600 "+h+"px system-ui",n.textAlign="left",n.fillStyle=v,n.fillText(l?"EtCO\u2082   mmHg":"Exhaled CO\u2082",12,h*1.15),n.textAlign="right",n.fillStyle="#d0d9dc",n.fillText(s+" s",p,h*1.15);let u=Math.round(h*.85);n.font=u+"px system-ui";for(let T=0;T<=s;T++){let S=Math.round(d+(p-d)*T/s);n.fillStyle=T%3===0?"#26373c":"#142327",n.fillRect(S,f,1,g-f),(T===s||T===0||T===s/2)&&(n.fillStyle="#9eafb6",n.textAlign=T===0?"left":T===s?"right":"center",n.fillText(T===s?"0":String(T-s),S,t-5))}let m=l?c/20:3;for(let T=0;T<=m;T++){let S=Math.round(g-(g-f)*T/m);n.fillStyle="#243439",n.fillRect(d,S,p-d,1),l&&(n.fillStyle="#a8babf",n.textAlign="right",n.fillText(String(T*20),d-6,S+.32*u))}if(!r){n.fillStyle="#b5bec0",n.textAlign="center",n.font="600 "+h+"px system-ui",n.fillText(a,e/2,t*.57);return}n.strokeStyle=v,n.lineWidth=Math.max(2,Math.min(t*.02,e*.008)),n.lineJoin="round",n.beginPath();for(let T=d;T<=p;T++){let S=i-s*(p-T)/(p-d),b=g-(g-f)*Math.min(1,r(S)/c);T===d?n.moveTo(T,b):n.lineTo(T,b)}n.stroke()}var Zo=["Entry and exposure","Losing the view","Contamination","Guide control","Tube delivery"],ip=[["clear",0,6,1,0,"low","Low free edge","A curved edge appears before the opening. Trace the tongue to that edge, then lift from the pocket."],["teeth",2,7,.94,-1,"wall","Right wall crowds the view","The opening sits to the left of the bright wall. Recenter before moving deeper. A missing tooth changes the entry landmark."],["stones",-2,6,.93,1,"wall","White spot at entry","A pale tonsil finding is off the tongue\u2019s midline. Follow the moving tongue base until the curved edge comes into view."],["swelling",1,7,.87,-2,"low","Swollen tongue base","The wider tissue narrows the approach. A small posterior gap appears before both fold edges are clear."],["teeth",-1,8,.9,1,"deep","Long approach","Moving farther after the rim appears can carry it out of view. Recover the edge before trying to lift."],["clear",1,6,.83,-1,"partial","Partial exposure","Watch for the posterior landmarks under the rim. A partial view does not tell you whether the tube will follow the curve."],["swelling",-1,7,.84,0,"low","Broad overhang","The epiglottis hangs low over the opening. More blade depth and more lift change the view in different ways."],["clear",0,8,.98,2,"motion","Moving fold margins","Follow both fold edges while the gap changes width. Watch how a narrow slit opens again."],["stones",2,6,1,-1,"close","Folds fill the screen","The closer image magnifies detail but leaves less room to see the approaching tip. Back the view out slightly."],["teeth",-2,7,.88,2,"partial","Angled approach","Compare the pale left edge with the darker central gap. Line up the tube with the gap before advancing."],["clear",0,7,.89,0,"fold","Rim rolls out of sight","Watch how an extra forward movement after a partial lift can hide the rim."],["clear",0,7,.89,0,"recover","Edge first, opening second","Release the lift and ease back. The rim returns before the opening. Find the pocket again before lifting."],["swelling",1,6,.86,-1,"fold","Tissue fills the lens","Compare the last sliver of the rim with the featureless field that follows. Stop advancing when landmarks disappear."],["clear",-2,8,.92,1,"deep","Beyond the inlet","The larynx leaves the top of the field. The darker opening below it is a dangerous false target.",!0],["stones",1,7,.91,-1,"recover","Return from a close view","After withdrawal, identify the curved margin again. Seeing pale tissue alone does not establish orientation."],["swelling",2,8,.85,-2,"wall","Sidewall contact","On this approach the right wall fills the view. Adjust lateral position before interpreting what looks like a deep pocket."],["teeth",-1,6,.82,1,"fold","Forward movement after a partial lift","After a partial lift, advancing the blade can hide the edge. Compare that movement with continuing the lift."],["stones",0,6,.88,-1,"partial","Posterior landmarks only","Two posterior mounds appear before the vocal folds. Trace the free edge above them and avoid chasing the darker space behind them."],["swelling",1,8,.95,0,"motion","Slit or lost view","Both fold edges remain visible as the gap narrows. Contrast this with a view where the epiglottis itself disappears."],["teeth",0,7,.96,-2,"close","Too close to deliver","The pale underside dominates the view. Restore working distance so the tip and opening can be seen together."],["clear",0,6,.96,1,"blood","Blood before the rim","The first surge arrives along the tongue. Clear the field before relying on a fleeting edge."],["teeth",1,7,.94,-2,"pulse","Blood returns with compressions","Watch for blood returning between compressions. Compare one sweep with continuous suction."],["clear",-1,8,.88,1,"froth","Bubbles over the opening","As the bubble layer crosses the inlet, the brightest arc moves with the fluid. Recheck which edge remains after it clears."],["swelling",2,6,.87,-1,"froth","Froth against the wall","Fluid gathers at the edge of a crowded view. Restore visibility before correcting the off-center approach."],["stones",0,7,.91,2,"vomit","Emesis after seating","As the blade seats, emesis wells up from the esophageal inlet."],["swelling",-2,6,.89,1,"soil","Two sources in the field","Particulate material and red fluid obscure different parts of the field. A short sweep can leave a second surge behind it."],["teeth",-1,8,.98,-2,"late","Return during delivery","A visible bevel can disappear in a fresh surge. Stop the delivery motion until the tip and opening are both visible again.",!0],["clear",1,6,1,-1,"vomit","Clear view, sudden emesis","Compare suction already running with starting it after the view fills. A clear interval can be short."],["swelling",0,8,.84,2,"pulse","Narrow view during CPR","Cyclic blood return hides the posterior edge first. Follow the same points across successive compression cycles."],["clear",2,7,.93,0,"soil","Reaccumulation after a sweep","Watch the esophageal inlet after the sweep. Fluid returns while the blade stays still."],["clear",0,6,1,0,"guide","Blue tip at the inlet","Keep the angled tip in view as the guide approaches. The tube follows the guide through the opening."],["teeth",2,7,.91,-2,"guide","Guide misses left","A blue tip below the left edge needs a lateral correction. Re-establish a clear path before feeding the guide."],["clear",-1,8,.89,2,"guide","Guide sweeps past the target","The tip and the opening separate as the guide moves right. Withdraw the tip to the visible space and redirect."],["stones",1,6,.86,1,"pivot","Under a low rim","Watch the guide approach from the right. Its angle changes when the shaft pivots. A fixed grip can move the tip off line."],["swelling",-1,7,.94,-1,"moveGuide","Moving opening, steady guide","Follow the narrowing pale borders past the tip. Stop if the gap disappears. A moving gap needs a fresh check."],["teeth",0,8,.97,1,"rail","Tube follows the guide","As the wider tube follows, the view changes. Keep track of the guide and the tube as separate moving parts."],["clear",-2,6,.88,2,"rail","Bevel covers the lead","The tube edge hides part of the blue lead. A visible shaft by itself gives no information about where the tip went."],["stones",1,8,.92,-2,"pivot","Guide returns below the gap","The opening comes back above the guide. Adjust the tip while keeping the view still so the correction is visible."],["swelling",2,7,.87,1,"rail","Crowded railroading","The wider tube occupies more space than the guide. Stop at resistance and reassess the path.",!0],["clear",0,7,.85,-1,"moveGuide","Narrow approach above the tip","A small opening remains above the blue guide. Reassess the gap each time the tip moves."],["clear",0,6,.98,1,"shape","Distal bend","Compare the direction of the bevel with the shaft. Changing the bend moves the tip even with a stable view."],["teeth",2,7,.93,-2,"shaft","Shaft blocks the view","The full curve crosses the sight line. Compare the second approach with the shaft straight to the cuff."],["clear",-1,8,.88,2,"hockey","Bend at the cuff","Watch where the tube starts turning upward. Compare the tip height on the first and second approaches."],["stones",1,6,.97,0,"release","Thumb release","Track the wire inside the tube as it retreats. The unsupported tip changes direction while the outer tube remains in view."],["swelling",0,7,.92,-1,"soft","Free the distal tip","The shaped tube reaches the opening. Compare the contour of the leading section before and after the stylet backs out."],["clear",-2,8,.96,2,"shape","Clear view, wrong trajectory","Watch the tip move independently of the blade. A clear view alone does not align the tip.",!0],["teeth",1,7,.86,-1,"hockey","Tight turn under the edge","The first approach points below the gap. A different distal curve brings the tip into view beneath the rim."],["swelling",-1,6,.91,1,"release","Hold the tube as the wire moves","Compare movement of the connector end with the tube at the inlet. Keep control of the tube during release."],["stones",2,8,1,-2,"shaft","Preserve the line of sight","A large clear image is easy to lose behind the tube. Watch the right edge as the straighter shaft enters."],["clear",1,7,.89,1,"retry","Recover, then deliver","After a lost view, recover the free edge and pocket before returning to the tube. Verify placement separately after passage."]],ui=ip.map(([n,e,t,i,s,r,o,a,l=!1],c)=>({id:c+1,group:Math.floor(c/10),mouth:n,offset:e,seat:t,view:i,aim:s,event:r,title:o,pearl:a,guide:c>=30&&c<40,fluid:{blood:"blood",pulse:"blood",froth:"froth",vomit:"vomit",soil:"soil",late:"blood"}[r],fold:["fold","recover","retry"].includes(r),moving:["motion","moveGuide"].includes(r),release:["soft","release"].includes(r),seed:(c===11?11:c+1)*73,flatTrace:l}));function $o(n,{torso:e=0,head:t=0,learning:i=!1}={}){n.save(),n.lineJoin=n.lineCap="round",n.setLineDash([]);let s="#152e41",r="#ffc24a",o="#fff",a="#663729",l="#d99a73",c="#ac6248";function h(w,E,x,_=2){let R=new Path2D(w);E&&(n.fillStyle=E,n.fill(R)),x&&(n.strokeStyle=x,n.lineWidth=_,n.stroke(R))}let d=(w,E,x)=>h(w,null,E,x);function p(w,E,x=0){n.save(),n.translate(w,E),n.rotate(x)}function f(w,E,x,_,R,C){n.beginPath(),n.arc(w,E,x,0,Math.PI*2),n.fillStyle=_,n.fill(),R&&(n.strokeStyle=R,n.lineWidth=C,n.stroke())}n.fillStyle="#eef3f5",n.fillRect(0,0,900,500),h("M95 456H821L846 480H807L792 469H129L114 480H75Z","#627988",s),h("M60 427H846Q865 427 865 443T846 460H60Q35 460 35 443T60 427","#a1b4bf",s,3),d("M58 450H845",o,3);for(let w of[83,346,814])p(w,445),h("M-28 -7H28V13L18 21H-18L-28 13Z",s),f(0,6,8,"#b2c5cd"),f(0,6,4,"#425866"),n.restore();h("M498 441H700L678 467H518Z",r,s,3),d("M540 454H659",s,8),h("M53 408H845Q879 408 872 429Q870 443 854 443H53Q26 443 26 425T53 408",s),d("M45 430H858","#49677a",3),h("M32 421Q24 405 65 405H850Q873 405 872 419L812 417L771 424L699 417L421 421L389 418L181 421L132 417Z",o,"#6e8592");let g=210+12*e+19*t,v=316-95*e-58*t,u=392+37*e,m=228-65*e;function T(w,E,x,_,R=0,C=!1){if(_<.2)return;p(w,E),n.scale(1,_/30);let P=x-R;h(`M10 0Q-8 -4 1 -23Q5 -32 25 -31L${P} -31L${x} 0Z`,C?"#d1bb98":"#c2d2da","#6b818d"),h(`M12 -12Q2 -18 12 -26L${P} -30L${x-R*.5} -14L${P*.6} -17L${P*.5} -11Z`,C?"#fff6e4":"#fcfdfd"),d(`M12 -5Q21 -11 55 -8L${P*.8} -7M28 -26L33 -12M36 -26L41 -13`,C?"#ad9061":"#94aab6",2),n.restore()}for(let w=0;w<4;w++)T(54+5*w,408-w*24*e,643-85*w,24*e,67);for(let w=0;w<2;w++)T(96-w*5,408-95*e-w*32*t,296-39*w,32*t,46,!0);let S=-.08+.12*e+.13*t,b=(w,E)=>[g+E*Math.cos(S)+w*Math.sin(S),v+E*Math.sin(S)-w*Math.cos(S)];h(`M${b(-60,27)} C${b(-72,103)} ${u-62} ${408-94*e} ${u+15} ${408-69*e}L704 407H838V233L${u+90} ${m-42}Q${u+41} ${m-42} ${u} ${m-6} C${u-38} ${m+9} ${b(50,142)} ${b(65,84)}Z`,l,a),h(`M${b(-46,28)}Q${b(-47,101)} ${u-4} ${m+136}L${u+53} ${m+73}Q${u-54} ${m+65} ${b(34,83)}L${b(25,21)}Z`,"#ac6248b0"),d(`M${b(15,83)}Q${u-60} ${m+10} ${u+13} ${m+17}M${u-21} ${m+18}q20 9 47 5`,"#914d39"),d(`M${u-34} ${m+9}q28 -1 66 -25`,"#fac29a",5),p(g,v,S-Math.PI/2);let A=n.createLinearGradient(-55,25,104,-15);[c,l,"#efb38c",l].forEach((w,E)=>A.addColorStop(E/3,w)),h("M-60 48C-105 11 -100 -75 -58 -111C-14 -146 47 -125 69 -87Q78 -72 82 -40Q88 -22 82 -13Q78 -6 86 1L112 22Q121 33 103 34L93 35Q86 40 92 48Q98 54 90 59Q96 66 89 72Q81 75 88 85Q96 103 75 110Q50 118 17 102Q-2 93 -17 68",A,a,2.4),h("M22 100Q59 111 84 103Q65 124 22 106Q-5 95 -9 78Z","#99533988"),h("M88 46Q100 52 90 59Q98 65 88 72L70 60Z","#b95f52"),h("M94 55Q76 56 69 64Q85 60 91 65Z","#582c2a"),d("M90 66L83 65M91 95Q89 104 75 105M104 22L111 28","#ffd1a4",2.4),h("M96 31C74 43 72 17 82 16Q75 22 86 23Q96 22 96 31","#ad6047"),h("M101 31Q86 34 84 26Q89 23 101 31","#552e25"),d("M86 37Q73 39 67 53M71 68L66 64M68 3Q65 -15 58 -21","#bc7659",1.6),h("M80 -12Q71 -26 57 -19Q65 -4 78 -4Z","#bb7355"),d("M74 -16Q66 -12 63 -21M72 -14L71 -9","#452d28",2.3),h("M80 -19Q82 -37 47 -37Q66 -34 73 -22Z","#47302a"),d("M79 -45L75 -54M75 -43L72 -56","#c38363",1.2),h("M-41 58Q-94 29 -93 -46C-92 -111 -42 -145 26 -129Q72 -116 73 -75Q54 -83 39 -62L24 -66Q11 -61 18 -29L15 -4L5 -4L1 -28Q-39 -41 -28 6Z","#322b29","#291f1b");for(let w=0;w<24;w++){let E=w*3-70;d(`M${E} ${-62-w*2-w%4*5}q-12 28 ${-5+w%3} ${39+12*(w%3)}`,w%3?"#493c36":"#5a4c46",1.6)}h("M9 -19C7 -38 -29 -31 -28 -3Q-27 11 -15 23C-6 36 10 29 7 11",l,a),h("M4 -10Q-5 -26 -17 -13Q-24 -6 -11 17Q-9 8 -1 10Q9 8 4 -10","#a45339"),d("M-21 -2Q-19 -28 -1 -20M-12 -14Q-3 -11 -12 6L-13 11M2 14Q-3 18 -2 23","#f8bb90",3.5),f(0,0,4,a),n.restore();let M=u+36,y=m-27;if(h(`M${M} ${y} C${M+126} ${y-74} 580 ${144-31*e} 662 149Q777 121 849 200L853 400Q786 418 688 404L${u} ${407-77*e}Q${u-133} ${m+86} ${M} ${y}`,"#5a8392",s,3),p(M,y),h("M0 0Q-31 49 -66 83Q-46 87 -20 54L13 -5Z","#ccdde2",s),h("M18 10Q90 -23 159 -10Q85 -7 58 2L98 5L30 14L1 59Z","#94b2ba"),h("M-76 112Q-72 92 -43 75L-70 117Q-56 104 -37 101L-48 144Z","#446879"),h("M-9 46Q-58 135 66 154L175 165L174 81Q126 71 92 52Q28 10 -9 46Z","#345c70",s),h("M-3 50Q34 19 102 67Q29 44 8 82L70 74Q0 93 -20 110Q-24 78 -3 50","#7296a2"),d("M92 56Q121 96 77 154M101 61Q128 101 86 155","#bbd3da",3),n.restore(),h(`M548 ${157-41*e}Q562 ${135-42*e} 605 ${137-27*e}C679 ${133-11*e} 755 102 842 165Q859 176 857 207L865 393Q864 414 806 410Q746 403 685 407L508 ${405-44*e}Q461 ${402-46*e} 489 ${338-42*e}Q553 ${211-25*e} 548 ${157-41*e}`,"#dae4e6",s,2.5),h(`M509 ${302-37*e}Q639 222 652 180Q634 247 556 277Q656 239 759 244Q587 256 563 329L624 309Q541 357 527 ${390-43*e}L488 ${390-43*e}Z`,"#a6bcc4"),h(`M555 ${157-39*e}Q711 122 773 145Q619 150 556 ${218-42*e}Z M836 181Q772 215 688 206Q792 234 841 205Z M714 274Q831 293 844 383Q822 341 714 274`,o),d(`M550 ${167-43*e}Q651 ${129-30*e} 771 141M545 ${215-35*e}Q563 ${145-42*e} 536 ${258-43*e}M777 159Q732 158 679 185M587 370Q616 341 707 345`,"#94aeb9",3),i){let w=(E,x=4)=>{d(E,o,x+4),d(E,s,x)};n.setLineDash([12,9]),w(`M${g} ${v}H${u}V${m}`),n.setLineDash([]),w(`M${g} ${v}L52 ${v-31}V108M${u} ${m}V67H491`,3);for(let[E,x]of[[g,v],[u,m]])f(E,x,10,r,s,4);n.font="700 33px system-ui,sans-serif",n.textAlign="left",n.textBaseline="middle",n.fillStyle=s,n.fillText("Ear",26,83),n.fillText("Sternal notch",503,67)}n.restore()}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var Yc="169";var sp=0,id=1,rp=2;var af=1,ap=2,Pi=3,mi=0,bn=1,hn=2,$i=0,cr=1,sd=2,rd=3,ad=4,Jc=5,xs=100,op=101,lp=102,cp=103,hp=104,Kc=200,jc=201,dp=202,fp=203,Rl=204,Ll=205,up=206,pp=207,mp=208,gp=209,xp=210,vp=211,yp=212,bp=213,_p=214,Pl=0,Il=1,Dl=2,ur=3,Ul=4,Nl=5,kl=6,Ol=7,of=0,Mp=1,wp=2,Yi=0,Sp=1,Tp=2,Ap=3,Ep=4,Cp=5,Rp=6,Lp=7;var lf=300,pr=301,mr=302,Fl=303,Bl=304,wo=306,Yr=1e3,bs=1001,zl=1002,Nn=1003,Pp=1004;var wa=1005;var En=1006,Yo=1007;var _s=1008,cf=1008,Ni=1009,hf=1010,df=1011,Jr=1012,eh=1013,Ms=1014,Di=1015,ia=1016,th=1017,nh=1018,gr=1020,ff=35902,uf=1021,pf=1022,Wn=1023,mf=1024,gf=1025,hr=1026,xr=1027,xf=1028,ih=1029,vf=1030,sh=1031;var rh=1033,Xa=33776,qa=33777,Za=33778,$a=33779,Vl=35840,Hl=35841,Gl=35842,Wl=35843,Ql=36196,Xl=37492,ql=37496,Zl=37808,$l=37809,Yl=37810,Jl=37811,Kl=37812,jl=37813,ec=37814,tc=37815,nc=37816,ic=37817,sc=37818,rc=37819,ac=37820,oc=37821,Ya=36492,lc=36494,cc=36495,yf=36283,hc=36284,dc=36285,fc=36286;var Ka=2300,uc=2301,Jo=2302,od=2400,ld=2401,cd=2402;var Ip=3200,Dp=3201;var bf=0,Up=1,Zi="",Un="srgb",ts="srgb-linear",ah="display-p3",So="display-p3-linear",ja="linear",Et="srgb",eo="rec709",to="p3";var qs=7680;var hd=519,Np=512,kp=513,Op=514,_f=515,Fp=516,Bp=517,zp=518,Vp=519,dd=35044;var fd="300 es",Ui=2e3,no=2001,Ji=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let i=this._listeners;return i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let s=this._listeners[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let i=this._listeners[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},vn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],ud=1234567,Qr=Math.PI/180,Kr=180/Math.PI;function wr(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(vn[n&255]+vn[n>>8&255]+vn[n>>16&255]+vn[n>>24&255]+"-"+vn[e&255]+vn[e>>8&255]+"-"+vn[e>>16&15|64]+vn[e>>24&255]+"-"+vn[t&63|128]+vn[t>>8&255]+"-"+vn[t>>16&255]+vn[t>>24&255]+vn[i&255]+vn[i>>8&255]+vn[i>>16&255]+vn[i>>24&255]).toLowerCase()}function nn(n,e,t){return Math.max(e,Math.min(t,n))}function oh(n,e){return(n%e+e)%e}function Hp(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function Gp(n,e,t){return n!==e?(t-n)/(e-n):0}function Xr(n,e,t){return(1-t)*n+t*e}function Wp(n,e,t,i){return Xr(n,e,1-Math.exp(-t*i))}function Qp(n,e=1){return e-Math.abs(oh(n,e*2)-e)}function Xp(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function qp(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function Zp(n,e){return n+Math.floor(Math.random()*(e-n+1))}function $p(n,e){return n+Math.random()*(e-n)}function Yp(n){return n*(.5-Math.random())}function Jp(n){n!==void 0&&(ud=n);let e=ud+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Kp(n){return n*Qr}function jp(n){return n*Kr}function e1(n){return(n&n-1)===0&&n!==0}function t1(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function n1(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function i1(n,e,t,i,s){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+i)/2),h=o((e+i)/2),d=r((e-i)/2),p=o((e-i)/2),f=r((i-e)/2),g=o((i-e)/2);switch(s){case"XYX":n.set(a*h,l*d,l*p,a*c);break;case"YZY":n.set(l*p,a*h,l*d,a*c);break;case"ZXZ":n.set(l*d,l*p,a*h,a*c);break;case"XZX":n.set(a*h,l*g,l*f,a*c);break;case"YXY":n.set(l*f,a*h,l*g,a*c);break;case"ZYZ":n.set(l*g,l*f,a*h,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function or(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function Tn(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var lh={DEG2RAD:Qr,RAD2DEG:Kr,generateUUID:wr,clamp:nn,euclideanModulo:oh,mapLinear:Hp,inverseLerp:Gp,lerp:Xr,damp:Wp,pingpong:Qp,smoothstep:Xp,smootherstep:qp,randInt:Zp,randFloat:$p,randFloatSpread:Yp,seededRandom:Jp,degToRad:Kp,radToDeg:jp,isPowerOfTwo:e1,ceilPowerOfTwo:t1,floorPowerOfTwo:n1,setQuaternionFromProperEuler:i1,normalize:Tn,denormalize:or},ze=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(nn(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*i-o*s+e.x,this.y=r*s+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ot=class n{constructor(e,t,i,s,r,o,a,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c)}set(e,t,i,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],d=i[7],p=i[2],f=i[5],g=i[8],v=s[0],u=s[3],m=s[6],T=s[1],S=s[4],b=s[7],A=s[2],M=s[5],y=s[8];return r[0]=o*v+a*T+l*A,r[3]=o*u+a*S+l*M,r[6]=o*m+a*b+l*y,r[1]=c*v+h*T+d*A,r[4]=c*u+h*S+d*M,r[7]=c*m+h*b+d*y,r[2]=p*v+f*T+g*A,r[5]=p*u+f*S+g*M,r[8]=p*m+f*b+g*y,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-i*r*h+i*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],d=h*o-a*c,p=a*l-h*r,f=c*r-o*l,g=t*d+i*p+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/g;return e[0]=d*v,e[1]=(s*c-h*i)*v,e[2]=(a*i-s*o)*v,e[3]=p*v,e[4]=(h*t-s*l)*v,e[5]=(s*r-a*t)*v,e[6]=f*v,e[7]=(i*l-c*t)*v,e[8]=(o*t-i*r)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Ko.makeScale(e,t)),this}rotate(e){return this.premultiply(Ko.makeRotation(-e)),this}translate(e,t){return this.premultiply(Ko.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Ko=new ot;function Mf(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function io(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function s1(){let n=io("canvas");return n.style.display="block",n}var pd={};function Ja(n){n in pd||(pd[n]=!0,console.warn(n))}function r1(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}function a1(n){let e=n.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function o1(n){let e=n.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}var md=new ot().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),gd=new ot().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Br={[ts]:{transfer:ja,primaries:eo,luminanceCoefficients:[.2126,.7152,.0722],toReference:n=>n,fromReference:n=>n},[Un]:{transfer:Et,primaries:eo,luminanceCoefficients:[.2126,.7152,.0722],toReference:n=>n.convertSRGBToLinear(),fromReference:n=>n.convertLinearToSRGB()},[So]:{transfer:ja,primaries:to,luminanceCoefficients:[.2289,.6917,.0793],toReference:n=>n.applyMatrix3(gd),fromReference:n=>n.applyMatrix3(md)},[ah]:{transfer:Et,primaries:to,luminanceCoefficients:[.2289,.6917,.0793],toReference:n=>n.convertSRGBToLinear().applyMatrix3(gd),fromReference:n=>n.applyMatrix3(md).convertLinearToSRGB()}},l1=new Set([ts,So]),xt={enabled:!0,_workingColorSpace:ts,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(n){if(!l1.has(n))throw new Error(`Unsupported working color space, "${n}".`);this._workingColorSpace=n},convert:function(n,e,t){if(this.enabled===!1||e===t||!e||!t)return n;let i=Br[e].toReference,s=Br[t].fromReference;return s(i(n))},fromWorkingColorSpace:function(n,e){return this.convert(n,this._workingColorSpace,e)},toWorkingColorSpace:function(n,e){return this.convert(n,e,this._workingColorSpace)},getPrimaries:function(n){return Br[n].primaries},getTransfer:function(n){return n===Zi?ja:Br[n].transfer},getLuminanceCoefficients:function(n,e=this._workingColorSpace){return n.fromArray(Br[e].luminanceCoefficients)}};function dr(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function jo(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Zs,pc=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Zs===void 0&&(Zs=io("canvas")),Zs.width=e.width,Zs.height=e.height;let i=Zs.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),t=Zs}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=io("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=dr(r[o]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(dr(t[i]/255)*255):t[i]=dr(t[i]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},c1=0,so=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:c1++}),this.uuid=wr(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(el(s[o].image)):r.push(el(s[o]))}else r=el(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function el(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?pc.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var h1=0,On=class n extends Ji{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=bs,s=bs,r=En,o=_s,a=Wn,l=Ni,c=n.DEFAULT_ANISOTROPY,h=Zi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:h1++}),this.uuid=wr(),this.name="",this.source=new so(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new ze(0,0),this.repeat=new ze(1,1),this.center=new ze(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ot,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==lf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Yr:e.x=e.x-Math.floor(e.x);break;case bs:e.x=e.x<0?0:1;break;case zl:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Yr:e.y=e.y-Math.floor(e.y);break;case bs:e.y=e.y<0?0:1;break;case zl:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};On.DEFAULT_IMAGE=null;On.DEFAULT_MAPPING=lf;On.DEFAULT_ANISOTROPY=1;var Lt=class n{constructor(e=0,t=0,i=0,s=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*i+o[11]*s+o[15]*r,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],h=l[4],d=l[8],p=l[1],f=l[5],g=l[9],v=l[2],u=l[6],m=l[10];if(Math.abs(h-p)<.01&&Math.abs(d-v)<.01&&Math.abs(g-u)<.01){if(Math.abs(h+p)<.1&&Math.abs(d+v)<.1&&Math.abs(g+u)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let S=(c+1)/2,b=(f+1)/2,A=(m+1)/2,M=(h+p)/4,y=(d+v)/4,w=(g+u)/4;return S>b&&S>A?S<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(S),s=M/i,r=y/i):b>A?b<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),i=M/s,r=w/s):A<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),i=y/r,s=w/r),this.set(i,s,r,t),this}let T=Math.sqrt((u-g)*(u-g)+(d-v)*(d-v)+(p-h)*(p-h));return Math.abs(T)<.001&&(T=1),this.x=(u-g)/T,this.y=(d-v)/T,this.z=(p-h)/T,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},mc=class extends Ji{constructor(e=1,t=1,i={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Lt(0,0,e,t),this.scissorTest=!1,this.viewport=new Lt(0,0,e,t);let s={width:e,height:t,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:En,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);let r=new On(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);r.flipY=!1,r.generateMipmaps=i.generateMipmaps,r.internalFormat=i.internalFormat,this.textures=[];let o=i.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let i=0,s=e.textures.length;i<s;i++)this.textures[i]=e.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new so(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},ai=class extends mc{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},ro=class extends On{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Nn,this.minFilter=Nn,this.wrapR=bs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var gc=class extends On{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Nn,this.minFilter=Nn,this.wrapR=bs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ki=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,o,a){let l=i[s+0],c=i[s+1],h=i[s+2],d=i[s+3],p=r[o+0],f=r[o+1],g=r[o+2],v=r[o+3];if(a===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d;return}if(a===1){e[t+0]=p,e[t+1]=f,e[t+2]=g,e[t+3]=v;return}if(d!==v||l!==p||c!==f||h!==g){let u=1-a,m=l*p+c*f+h*g+d*v,T=m>=0?1:-1,S=1-m*m;if(S>Number.EPSILON){let A=Math.sqrt(S),M=Math.atan2(A,m*T);u=Math.sin(u*M)/A,a=Math.sin(a*M)/A}let b=a*T;if(l=l*u+p*b,c=c*u+f*b,h=h*u+g*b,d=d*u+v*b,u===1-a){let A=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=A,c*=A,h*=A,d*=A}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],h=i[s+3],d=r[o],p=r[o+1],f=r[o+2],g=r[o+3];return e[t]=a*g+h*d+l*f-c*p,e[t+1]=l*g+h*p+c*d-a*f,e[t+2]=c*g+h*f+a*p-l*d,e[t+3]=h*g-a*d-l*p-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(s/2),d=a(r/2),p=l(i/2),f=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=p*h*d+c*f*g,this._y=c*f*d-p*h*g,this._z=c*h*g+p*f*d,this._w=c*h*d-p*f*g;break;case"YXZ":this._x=p*h*d+c*f*g,this._y=c*f*d-p*h*g,this._z=c*h*g-p*f*d,this._w=c*h*d+p*f*g;break;case"ZXY":this._x=p*h*d-c*f*g,this._y=c*f*d+p*h*g,this._z=c*h*g+p*f*d,this._w=c*h*d-p*f*g;break;case"ZYX":this._x=p*h*d-c*f*g,this._y=c*f*d+p*h*g,this._z=c*h*g-p*f*d,this._w=c*h*d+p*f*g;break;case"YZX":this._x=p*h*d+c*f*g,this._y=c*f*d+p*h*g,this._z=c*h*g-p*f*d,this._w=c*h*d-p*f*g;break;case"XZY":this._x=p*h*d-c*f*g,this._y=c*f*d-p*h*g,this._z=c*h*g+p*f*d,this._w=c*h*d+p*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],d=t[10],p=i+a+d;if(p>0){let f=.5/Math.sqrt(p+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(i>a&&i>d){let f=2*Math.sqrt(1+i-a-d);this._w=(h-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>d){let f=2*Math.sqrt(1+a-i-d);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+d-i-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<Number.EPSILON?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(nn(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-s*a,this._w=o*h-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let i=this._x,s=this._y,r=this._z,o=this._w,a=o*e._w+i*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let f=1-t;return this._w=f*o+t*this._w,this._x=f*i+t*this._x,this._y=f*s+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),d=Math.sin((1-t)*h)/c,p=Math.sin(t*h)/c;return this._w=o*d+this._w*p,this._x=i*d+this._x*p,this._y=s*d+this._y*p,this._z=r*d+this._z*p,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},W=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(xd.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(xd.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*i),h=2*(a*t-r*s),d=2*(r*i-o*t);return this.x=t+l*c+o*d-a*h,this.y=i+l*h+a*c-r*d,this.z=s+l*d+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return tl.copy(this).projectOnVector(e),this.sub(tl)}reflect(e){return this.sub(tl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(nn(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},tl=new W,xd=new Ki,ws=class{constructor(e=new W(1/0,1/0,1/0),t=new W(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(ii.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(ii.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=ii.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,ii):ii.fromBufferAttribute(r,o),ii.applyMatrix4(e.matrixWorld),this.expandByPoint(ii);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Sa.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Sa.copy(i.boundingBox)),Sa.applyMatrix4(e.matrixWorld),this.union(Sa)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,ii),ii.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(zr),Ta.subVectors(this.max,zr),$s.subVectors(e.a,zr),Ys.subVectors(e.b,zr),Js.subVectors(e.c,zr),Hi.subVectors(Ys,$s),Gi.subVectors(Js,Ys),hs.subVectors($s,Js);let t=[0,-Hi.z,Hi.y,0,-Gi.z,Gi.y,0,-hs.z,hs.y,Hi.z,0,-Hi.x,Gi.z,0,-Gi.x,hs.z,0,-hs.x,-Hi.y,Hi.x,0,-Gi.y,Gi.x,0,-hs.y,hs.x,0];return!nl(t,$s,Ys,Js,Ta)||(t=[1,0,0,0,1,0,0,0,1],!nl(t,$s,Ys,Js,Ta))?!1:(Aa.crossVectors(Hi,Gi),t=[Aa.x,Aa.y,Aa.z],nl(t,$s,Ys,Js,Ta))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ii).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ii).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ai[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ai[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ai[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ai[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ai[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ai[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ai[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ai[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ai),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Ai=[new W,new W,new W,new W,new W,new W,new W,new W],ii=new W,Sa=new ws,$s=new W,Ys=new W,Js=new W,Hi=new W,Gi=new W,hs=new W,zr=new W,Ta=new W,Aa=new W,ds=new W;function nl(n,e,t,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){ds.fromArray(n,r);let a=s.x*Math.abs(ds.x)+s.y*Math.abs(ds.y)+s.z*Math.abs(ds.z),l=e.dot(ds),c=t.dot(ds),h=i.dot(ds);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var d1=new ws,Vr=new W,il=new W,jr=class{constructor(e=new W,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):d1.setFromPoints(e).getCenter(i);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Vr.subVectors(e,this.center);let t=Vr.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Vr,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(il.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Vr.copy(e.center).add(il)),this.expandByPoint(Vr.copy(e.center).sub(il))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},Ei=new W,sl=new W,Ea=new W,Wi=new W,rl=new W,Ca=new W,al=new W,ao=class{constructor(e=new W,t=new W(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ei)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ei.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ei.copy(this.origin).addScaledVector(this.direction,t),Ei.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){sl.copy(e).add(t).multiplyScalar(.5),Ea.copy(t).sub(e).normalize(),Wi.copy(this.origin).sub(sl);let r=e.distanceTo(t)*.5,o=-this.direction.dot(Ea),a=Wi.dot(this.direction),l=-Wi.dot(Ea),c=Wi.lengthSq(),h=Math.abs(1-o*o),d,p,f,g;if(h>0)if(d=o*l-a,p=o*a-l,g=r*h,d>=0)if(p>=-g)if(p<=g){let v=1/h;d*=v,p*=v,f=d*(d+o*p+2*a)+p*(o*d+p+2*l)+c}else p=r,d=Math.max(0,-(o*p+a)),f=-d*d+p*(p+2*l)+c;else p=-r,d=Math.max(0,-(o*p+a)),f=-d*d+p*(p+2*l)+c;else p<=-g?(d=Math.max(0,-(-o*r+a)),p=d>0?-r:Math.min(Math.max(-r,-l),r),f=-d*d+p*(p+2*l)+c):p<=g?(d=0,p=Math.min(Math.max(-r,-l),r),f=p*(p+2*l)+c):(d=Math.max(0,-(o*r+a)),p=d>0?r:Math.min(Math.max(-r,-l),r),f=-d*d+p*(p+2*l)+c);else p=o>0?-r:r,d=Math.max(0,-(o*p+a)),f=-d*d+p*(p+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(sl).addScaledVector(Ea,p),f}intersectSphere(e,t){Ei.subVectors(e.center,this.origin);let i=Ei.dot(this.direction),s=Ei.dot(Ei)-i*i,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,p=this.origin;return c>=0?(i=(e.min.x-p.x)*c,s=(e.max.x-p.x)*c):(i=(e.max.x-p.x)*c,s=(e.min.x-p.x)*c),h>=0?(r=(e.min.y-p.y)*h,o=(e.max.y-p.y)*h):(r=(e.max.y-p.y)*h,o=(e.min.y-p.y)*h),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(e.min.z-p.z)*d,l=(e.max.z-p.z)*d):(a=(e.max.z-p.z)*d,l=(e.min.z-p.z)*d),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Ei)!==null}intersectTriangle(e,t,i,s,r){rl.subVectors(t,e),Ca.subVectors(i,e),al.crossVectors(rl,Ca);let o=this.direction.dot(al),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Wi.subVectors(this.origin,e);let l=a*this.direction.dot(Ca.crossVectors(Wi,Ca));if(l<0)return null;let c=a*this.direction.dot(rl.cross(Wi));if(c<0||l+c>o)return null;let h=-a*Wi.dot(al);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ut=class n{constructor(e,t,i,s,r,o,a,l,c,h,d,p,f,g,v,u){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c,h,d,p,f,g,v,u)}set(e,t,i,s,r,o,a,l,c,h,d,p,f,g,v,u){let m=this.elements;return m[0]=e,m[4]=t,m[8]=i,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=l,m[2]=c,m[6]=h,m[10]=d,m[14]=p,m[3]=f,m[7]=g,m[11]=v,m[15]=u,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,i=e.elements,s=1/Ks.setFromMatrixColumn(e,0).length(),r=1/Ks.setFromMatrixColumn(e,1).length(),o=1/Ks.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let p=o*h,f=o*d,g=a*h,v=a*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=f+g*c,t[5]=p-v*c,t[9]=-a*l,t[2]=v-p*c,t[6]=g+f*c,t[10]=o*l}else if(e.order==="YXZ"){let p=l*h,f=l*d,g=c*h,v=c*d;t[0]=p+v*a,t[4]=g*a-f,t[8]=o*c,t[1]=o*d,t[5]=o*h,t[9]=-a,t[2]=f*a-g,t[6]=v+p*a,t[10]=o*l}else if(e.order==="ZXY"){let p=l*h,f=l*d,g=c*h,v=c*d;t[0]=p-v*a,t[4]=-o*d,t[8]=g+f*a,t[1]=f+g*a,t[5]=o*h,t[9]=v-p*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let p=o*h,f=o*d,g=a*h,v=a*d;t[0]=l*h,t[4]=g*c-f,t[8]=p*c+v,t[1]=l*d,t[5]=v*c+p,t[9]=f*c-g,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let p=o*l,f=o*c,g=a*l,v=a*c;t[0]=l*h,t[4]=v-p*d,t[8]=g*d+f,t[1]=d,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=f*d+g,t[10]=p-v*d}else if(e.order==="XZY"){let p=o*l,f=o*c,g=a*l,v=a*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=p*d+v,t[5]=o*h,t[9]=f*d-g,t[2]=g*d-f,t[6]=a*h,t[10]=v*d+p}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(f1,e,u1)}lookAt(e,t,i){let s=this.elements;return Hn.subVectors(e,t),Hn.lengthSq()===0&&(Hn.z=1),Hn.normalize(),Qi.crossVectors(i,Hn),Qi.lengthSq()===0&&(Math.abs(i.z)===1?Hn.x+=1e-4:Hn.z+=1e-4,Hn.normalize(),Qi.crossVectors(i,Hn)),Qi.normalize(),Ra.crossVectors(Hn,Qi),s[0]=Qi.x,s[4]=Ra.x,s[8]=Hn.x,s[1]=Qi.y,s[5]=Ra.y,s[9]=Hn.y,s[2]=Qi.z,s[6]=Ra.z,s[10]=Hn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],d=i[5],p=i[9],f=i[13],g=i[2],v=i[6],u=i[10],m=i[14],T=i[3],S=i[7],b=i[11],A=i[15],M=s[0],y=s[4],w=s[8],E=s[12],x=s[1],_=s[5],R=s[9],C=s[13],P=s[2],O=s[6],N=s[10],Q=s[14],F=s[3],oe=s[7],le=s[11],re=s[15];return r[0]=o*M+a*x+l*P+c*F,r[4]=o*y+a*_+l*O+c*oe,r[8]=o*w+a*R+l*N+c*le,r[12]=o*E+a*C+l*Q+c*re,r[1]=h*M+d*x+p*P+f*F,r[5]=h*y+d*_+p*O+f*oe,r[9]=h*w+d*R+p*N+f*le,r[13]=h*E+d*C+p*Q+f*re,r[2]=g*M+v*x+u*P+m*F,r[6]=g*y+v*_+u*O+m*oe,r[10]=g*w+v*R+u*N+m*le,r[14]=g*E+v*C+u*Q+m*re,r[3]=T*M+S*x+b*P+A*F,r[7]=T*y+S*_+b*O+A*oe,r[11]=T*w+S*R+b*N+A*le,r[15]=T*E+S*C+b*Q+A*re,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],d=e[6],p=e[10],f=e[14],g=e[3],v=e[7],u=e[11],m=e[15];return g*(+r*l*d-s*c*d-r*a*p+i*c*p+s*a*f-i*l*f)+v*(+t*l*f-t*c*p+r*o*p-s*o*f+s*c*h-r*l*h)+u*(+t*c*d-t*a*f-r*o*d+i*o*f+r*a*h-i*c*h)+m*(-s*a*h-t*l*d+t*a*p+s*o*d-i*o*p+i*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],d=e[9],p=e[10],f=e[11],g=e[12],v=e[13],u=e[14],m=e[15],T=d*u*c-v*p*c+v*l*f-a*u*f-d*l*m+a*p*m,S=g*p*c-h*u*c-g*l*f+o*u*f+h*l*m-o*p*m,b=h*v*c-g*d*c+g*a*f-o*v*f-h*a*m+o*d*m,A=g*d*l-h*v*l-g*a*p+o*v*p+h*a*u-o*d*u,M=t*T+i*S+s*b+r*A;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let y=1/M;return e[0]=T*y,e[1]=(v*p*r-d*u*r-v*s*f+i*u*f+d*s*m-i*p*m)*y,e[2]=(a*u*r-v*l*r+v*s*c-i*u*c-a*s*m+i*l*m)*y,e[3]=(d*l*r-a*p*r-d*s*c+i*p*c+a*s*f-i*l*f)*y,e[4]=S*y,e[5]=(h*u*r-g*p*r+g*s*f-t*u*f-h*s*m+t*p*m)*y,e[6]=(g*l*r-o*u*r-g*s*c+t*u*c+o*s*m-t*l*m)*y,e[7]=(o*p*r-h*l*r+h*s*c-t*p*c-o*s*f+t*l*f)*y,e[8]=b*y,e[9]=(g*d*r-h*v*r-g*i*f+t*v*f+h*i*m-t*d*m)*y,e[10]=(o*v*r-g*a*r+g*i*c-t*v*c-o*i*m+t*a*m)*y,e[11]=(h*a*r-o*d*r-h*i*c+t*d*c+o*i*f-t*a*f)*y,e[12]=A*y,e[13]=(h*v*s-g*d*s+g*i*p-t*v*p-h*i*u+t*d*u)*y,e[14]=(g*a*s-o*v*s-g*i*l+t*v*l+o*i*u-t*a*u)*y,e[15]=(o*d*s-h*a*s+h*i*l-t*d*l-o*i*p+t*a*p)*y,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+i,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,o){return this.set(1,i,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,d=a+a,p=r*c,f=r*h,g=r*d,v=o*h,u=o*d,m=a*d,T=l*c,S=l*h,b=l*d,A=i.x,M=i.y,y=i.z;return s[0]=(1-(v+m))*A,s[1]=(f+b)*A,s[2]=(g-S)*A,s[3]=0,s[4]=(f-b)*M,s[5]=(1-(p+m))*M,s[6]=(u+T)*M,s[7]=0,s[8]=(g+S)*y,s[9]=(u-T)*y,s[10]=(1-(p+v))*y,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements,r=Ks.set(s[0],s[1],s[2]).length(),o=Ks.set(s[4],s[5],s[6]).length(),a=Ks.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],si.copy(this);let c=1/r,h=1/o,d=1/a;return si.elements[0]*=c,si.elements[1]*=c,si.elements[2]*=c,si.elements[4]*=h,si.elements[5]*=h,si.elements[6]*=h,si.elements[8]*=d,si.elements[9]*=d,si.elements[10]*=d,t.setFromRotationMatrix(si),i.x=r,i.y=o,i.z=a,this}makePerspective(e,t,i,s,r,o,a=Ui){let l=this.elements,c=2*r/(t-e),h=2*r/(i-s),d=(t+e)/(t-e),p=(i+s)/(i-s),f,g;if(a===Ui)f=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===no)f=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,i,s,r,o,a=Ui){let l=this.elements,c=1/(t-e),h=1/(i-s),d=1/(o-r),p=(t+e)*c,f=(i+s)*h,g,v;if(a===Ui)g=(o+r)*d,v=-2*d;else if(a===no)g=r*d,v=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-p,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=v,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},Ks=new W,si=new Ut,f1=new W(0,0,0),u1=new W(1,1,1),Qi=new W,Ra=new W,Hn=new W,vd=new Ut,yd=new Ki,gi=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],d=s[2],p=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(nn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(p,c),this._z=0);break;case"YXZ":this._x=Math.asin(-nn(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(nn(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-nn(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(p,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(nn(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-nn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(p,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return vd.makeRotationFromQuaternion(e),this.setFromRotationMatrix(vd,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return yd.setFromEuler(this),this.setFromQuaternion(yd,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};gi.DEFAULT_ORDER="XYZ";var ea=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},p1=0,bd=new W,js=new Ki,Ci=new Ut,La=new W,Hr=new W,m1=new W,g1=new Ki,_d=new W(1,0,0),Md=new W(0,1,0),wd=new W(0,0,1),Sd={type:"added"},x1={type:"removed"},er={type:"childadded",child:null},ol={type:"childremoved",child:null},Cn=class n extends Ji{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:p1++}),this.uuid=wr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new W,t=new gi,i=new Ki,s=new W(1,1,1);function r(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ut},normalMatrix:{value:new ot}}),this.matrix=new Ut,this.matrixWorld=new Ut,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ea,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return js.setFromAxisAngle(e,t),this.quaternion.multiply(js),this}rotateOnWorldAxis(e,t){return js.setFromAxisAngle(e,t),this.quaternion.premultiply(js),this}rotateX(e){return this.rotateOnAxis(_d,e)}rotateY(e){return this.rotateOnAxis(Md,e)}rotateZ(e){return this.rotateOnAxis(wd,e)}translateOnAxis(e,t){return bd.copy(e).applyQuaternion(this.quaternion),this.position.add(bd.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(_d,e)}translateY(e){return this.translateOnAxis(Md,e)}translateZ(e){return this.translateOnAxis(wd,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ci.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?La.copy(e):La.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Hr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ci.lookAt(Hr,La,this.up):Ci.lookAt(La,Hr,this.up),this.quaternion.setFromRotationMatrix(Ci),s&&(Ci.extractRotation(s.matrixWorld),js.setFromRotationMatrix(Ci),this.quaternion.premultiply(js.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Sd),er.child=e,this.dispatchEvent(er),er.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(x1),ol.child=e,this.dispatchEvent(ol),ol.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ci.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ci.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ci),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Sd),er.child=e,this.dispatchEvent(er),er.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Hr,e,m1),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Hr,g1,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),d=o(e.shapes),p=o(e.skeletons),f=o(e.animations),g=o(e.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),p.length>0&&(i.skeletons=p),f.length>0&&(i.animations=f),g.length>0&&(i.nodes=g)}return i.object=s,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};Cn.DEFAULT_UP=new W(0,1,0);Cn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Cn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ri=new W,Ri=new W,ll=new W,Li=new W,tr=new W,nr=new W,Td=new W,cl=new W,hl=new W,dl=new W,fl=new Lt,ul=new Lt,pl=new Lt,vs=class n{constructor(e=new W,t=new W,i=new W){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),ri.subVectors(e,t),s.cross(ri);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){ri.subVectors(s,t),Ri.subVectors(i,t),ll.subVectors(e,t);let o=ri.dot(ri),a=ri.dot(Ri),l=ri.dot(ll),c=Ri.dot(Ri),h=Ri.dot(ll),d=o*c-a*a;if(d===0)return r.set(0,0,0),null;let p=1/d,f=(c*l-a*h)*p,g=(o*h-a*l)*p;return r.set(1-f-g,g,f)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Li)===null?!1:Li.x>=0&&Li.y>=0&&Li.x+Li.y<=1}static getInterpolation(e,t,i,s,r,o,a,l){return this.getBarycoord(e,t,i,s,Li)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Li.x),l.addScaledVector(o,Li.y),l.addScaledVector(a,Li.z),l)}static getInterpolatedAttribute(e,t,i,s,r,o){return fl.setScalar(0),ul.setScalar(0),pl.setScalar(0),fl.fromBufferAttribute(e,t),ul.fromBufferAttribute(e,i),pl.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(fl,r.x),o.addScaledVector(ul,r.y),o.addScaledVector(pl,r.z),o}static isFrontFacing(e,t,i,s){return ri.subVectors(i,t),Ri.subVectors(e,t),ri.cross(Ri).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ri.subVectors(this.c,this.b),Ri.subVectors(this.a,this.b),ri.cross(Ri).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,o,a;tr.subVectors(s,i),nr.subVectors(r,i),cl.subVectors(e,i);let l=tr.dot(cl),c=nr.dot(cl);if(l<=0&&c<=0)return t.copy(i);hl.subVectors(e,s);let h=tr.dot(hl),d=nr.dot(hl);if(h>=0&&d<=h)return t.copy(s);let p=l*d-h*c;if(p<=0&&l>=0&&h<=0)return o=l/(l-h),t.copy(i).addScaledVector(tr,o);dl.subVectors(e,r);let f=tr.dot(dl),g=nr.dot(dl);if(g>=0&&f<=g)return t.copy(r);let v=f*c-l*g;if(v<=0&&c>=0&&g<=0)return a=c/(c-g),t.copy(i).addScaledVector(nr,a);let u=h*g-f*d;if(u<=0&&d-h>=0&&f-g>=0)return Td.subVectors(r,s),a=(d-h)/(d-h+(f-g)),t.copy(s).addScaledVector(Td,a);let m=1/(u+v+p);return o=v*m,a=p*m,t.copy(i).addScaledVector(tr,o).addScaledVector(nr,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},wf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Xi={h:0,s:0,l:0},Pa={h:0,s:0,l:0};function ml(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var tt=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Un){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,xt.toWorkingColorSpace(this,t),this}setRGB(e,t,i,s=xt.workingColorSpace){return this.r=e,this.g=t,this.b=i,xt.toWorkingColorSpace(this,s),this}setHSL(e,t,i,s=xt.workingColorSpace){if(e=oh(e,1),t=nn(t,0,1),i=nn(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,o=2*i-r;this.r=ml(o,r,e+1/3),this.g=ml(o,r,e),this.b=ml(o,r,e-1/3)}return xt.toWorkingColorSpace(this,s),this}setStyle(e,t=Un){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Un){let i=wf[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=dr(e.r),this.g=dr(e.g),this.b=dr(e.b),this}copyLinearToSRGB(e){return this.r=jo(e.r),this.g=jo(e.g),this.b=jo(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Un){return xt.fromWorkingColorSpace(yn.copy(this),e),Math.round(nn(yn.r*255,0,255))*65536+Math.round(nn(yn.g*255,0,255))*256+Math.round(nn(yn.b*255,0,255))}getHexString(e=Un){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=xt.workingColorSpace){xt.fromWorkingColorSpace(yn.copy(this),t);let i=yn.r,s=yn.g,r=yn.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let d=o-a;switch(c=h<=.5?d/(o+a):d/(2-o-a),o){case i:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-i)/d+2;break;case r:l=(i-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=xt.workingColorSpace){return xt.fromWorkingColorSpace(yn.copy(this),t),e.r=yn.r,e.g=yn.g,e.b=yn.b,e}getStyle(e=Un){xt.fromWorkingColorSpace(yn.copy(this),e);let t=yn.r,i=yn.g,s=yn.b;return e!==Un?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Xi),this.setHSL(Xi.h+e,Xi.s+t,Xi.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Xi),e.getHSL(Pa);let i=Xr(Xi.h,Pa.h,t),s=Xr(Xi.s,Pa.s,t),r=Xr(Xi.l,Pa.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},yn=new tt;tt.NAMES=wf;var v1=0,Ss=class extends Ji{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:v1++}),this.uuid=wr(),this.name="",this.type="Material",this.blending=cr,this.side=mi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Rl,this.blendDst=Ll,this.blendEquation=xs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new tt(0,0,0),this.blendAlpha=0,this.depthFunc=ur,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=hd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=qs,this.stencilZFail=qs,this.stencilZPass=qs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==cr&&(i.blending=this.blending),this.side!==mi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Rl&&(i.blendSrc=this.blendSrc),this.blendDst!==Ll&&(i.blendDst=this.blendDst),this.blendEquation!==xs&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==ur&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==hd&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==qs&&(i.stencilFail=this.stencilFail),this.stencilZFail!==qs&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==qs&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},Ts=class extends Ss{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new tt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gi,this.combine=of,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Wt=new W,Ia=new ze,qt=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=dd,this.updateRanges=[],this.gpuType=Di,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Ia.fromBufferAttribute(this,t),Ia.applyMatrix3(e),this.setXY(t,Ia.x,Ia.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Wt.fromBufferAttribute(this,t),Wt.applyMatrix3(e),this.setXYZ(t,Wt.x,Wt.y,Wt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Wt.fromBufferAttribute(this,t),Wt.applyMatrix4(e),this.setXYZ(t,Wt.x,Wt.y,Wt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Wt.fromBufferAttribute(this,t),Wt.applyNormalMatrix(e),this.setXYZ(t,Wt.x,Wt.y,Wt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Wt.fromBufferAttribute(this,t),Wt.transformDirection(e),this.setXYZ(t,Wt.x,Wt.y,Wt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=or(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Tn(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=or(t,this.array)),t}setX(e,t){return this.normalized&&(t=Tn(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=or(t,this.array)),t}setY(e,t){return this.normalized&&(t=Tn(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=or(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Tn(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=or(t,this.array)),t}setW(e,t){return this.normalized&&(t=Tn(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Tn(t,this.array),i=Tn(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=Tn(t,this.array),i=Tn(i,this.array),s=Tn(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=Tn(t,this.array),i=Tn(i,this.array),s=Tn(s,this.array),r=Tn(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==dd&&(e.usage=this.usage),e}};var oo=class extends qt{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var lo=class extends qt{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var gt=class extends qt{constructor(e,t,i){super(new Float32Array(e),t,i)}},y1=0,Zn=new Ut,gl=new Cn,ir=new W,Gn=new ws,Gr=new ws,tn=new W,Vt=class n extends Ji{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:y1++}),this.uuid=wr(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Mf(e)?lo:oo)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new ot().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Zn.makeRotationFromQuaternion(e),this.applyMatrix4(Zn),this}rotateX(e){return Zn.makeRotationX(e),this.applyMatrix4(Zn),this}rotateY(e){return Zn.makeRotationY(e),this.applyMatrix4(Zn),this}rotateZ(e){return Zn.makeRotationZ(e),this.applyMatrix4(Zn),this}translate(e,t,i){return Zn.makeTranslation(e,t,i),this.applyMatrix4(Zn),this}scale(e,t,i){return Zn.makeScale(e,t,i),this.applyMatrix4(Zn),this}lookAt(e){return gl.lookAt(e),gl.updateMatrix(),this.applyMatrix4(gl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ir).negate(),this.translate(ir.x,ir.y,ir.z),this}setFromPoints(e){let t=[];for(let i=0,s=e.length;i<s;i++){let r=e[i];t.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new gt(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ws);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new W(-1/0,-1/0,-1/0),new W(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];Gn.setFromBufferAttribute(r),this.morphTargetsRelative?(tn.addVectors(this.boundingBox.min,Gn.min),this.boundingBox.expandByPoint(tn),tn.addVectors(this.boundingBox.max,Gn.max),this.boundingBox.expandByPoint(tn)):(this.boundingBox.expandByPoint(Gn.min),this.boundingBox.expandByPoint(Gn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new jr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new W,1/0);return}if(e){let i=this.boundingSphere.center;if(Gn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Gr.setFromBufferAttribute(a),this.morphTargetsRelative?(tn.addVectors(Gn.min,Gr.min),Gn.expandByPoint(tn),tn.addVectors(Gn.max,Gr.max),Gn.expandByPoint(tn)):(Gn.expandByPoint(Gr.min),Gn.expandByPoint(Gr.max))}Gn.getCenter(i);let s=0;for(let r=0,o=e.count;r<o;r++)tn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(tn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)tn.fromBufferAttribute(a,c),l&&(ir.fromBufferAttribute(e,c),tn.add(ir)),s=Math.max(s,i.distanceToSquared(tn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new qt(new Float32Array(4*i.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let w=0;w<i.count;w++)a[w]=new W,l[w]=new W;let c=new W,h=new W,d=new W,p=new ze,f=new ze,g=new ze,v=new W,u=new W;function m(w,E,x){c.fromBufferAttribute(i,w),h.fromBufferAttribute(i,E),d.fromBufferAttribute(i,x),p.fromBufferAttribute(r,w),f.fromBufferAttribute(r,E),g.fromBufferAttribute(r,x),h.sub(c),d.sub(c),f.sub(p),g.sub(p);let _=1/(f.x*g.y-g.x*f.y);isFinite(_)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(d,-f.y).multiplyScalar(_),u.copy(d).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(_),a[w].add(v),a[E].add(v),a[x].add(v),l[w].add(u),l[E].add(u),l[x].add(u))}let T=this.groups;T.length===0&&(T=[{start:0,count:e.count}]);for(let w=0,E=T.length;w<E;++w){let x=T[w],_=x.start,R=x.count;for(let C=_,P=_+R;C<P;C+=3)m(e.getX(C+0),e.getX(C+1),e.getX(C+2))}let S=new W,b=new W,A=new W,M=new W;function y(w){A.fromBufferAttribute(s,w),M.copy(A);let E=a[w];S.copy(E),S.sub(A.multiplyScalar(A.dot(E))).normalize(),b.crossVectors(M,E);let _=b.dot(l[w])<0?-1:1;o.setXYZW(w,S.x,S.y,S.z,_)}for(let w=0,E=T.length;w<E;++w){let x=T[w],_=x.start,R=x.count;for(let C=_,P=_+R;C<P;C+=3)y(e.getX(C+0)),y(e.getX(C+1)),y(e.getX(C+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new qt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let p=0,f=i.count;p<f;p++)i.setXYZ(p,0,0,0);let s=new W,r=new W,o=new W,a=new W,l=new W,c=new W,h=new W,d=new W;if(e)for(let p=0,f=e.count;p<f;p+=3){let g=e.getX(p+0),v=e.getX(p+1),u=e.getX(p+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,v),o.fromBufferAttribute(t,u),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(i,g),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,u),a.add(h),l.add(h),c.add(h),i.setXYZ(g,a.x,a.y,a.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(u,c.x,c.y,c.z)}else for(let p=0,f=t.count;p<f;p+=3)s.fromBufferAttribute(t,p+0),r.fromBufferAttribute(t,p+1),o.fromBufferAttribute(t,p+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),i.setXYZ(p+0,h.x,h.y,h.z),i.setXYZ(p+1,h.x,h.y,h.z),i.setXYZ(p+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)tn.fromBufferAttribute(e,t),tn.normalize(),e.setXYZ(t,tn.x,tn.y,tn.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,d=a.normalized,p=new c.constructor(l.length*h),f=0,g=0;for(let v=0,u=l.length;v<u;v++){a.isInterleavedBufferAttribute?f=l[v]*a.data.stride+a.offset:f=l[v]*h;for(let m=0;m<h;m++)p[g++]=c[f++]}return new qt(p,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,i);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,d=c.length;h<d;h++){let p=c[h],f=e(p,i);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,p=c.length;d<p;d++){let f=c[d];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone(t));let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],d=r[c];for(let p=0,f=d.length;p<f;p++)h.push(d[p].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let d=o[c];this.addGroup(d.start,d.count,d.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ad=new Ut,fs=new ao,Da=new jr,Ed=new W,Ua=new W,Na=new W,ka=new W,xl=new W,Oa=new W,Cd=new W,Fa=new W,zt=class extends Cn{constructor(e=new Vt,t=new Ts){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){Oa.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],d=r[l];h!==0&&(xl.fromBufferAttribute(d,e),o?Oa.addScaledVector(xl,h):Oa.addScaledVector(xl.sub(t),h))}t.add(Oa)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Da.copy(i.boundingSphere),Da.applyMatrix4(r),fs.copy(e.ray).recast(e.near),!(Da.containsPoint(fs.origin)===!1&&(fs.intersectSphere(Da,Ed)===null||fs.origin.distanceToSquared(Ed)>(e.far-e.near)**2))&&(Ad.copy(r).invert(),fs.copy(e.ray).applyMatrix4(Ad),!(i.boundingBox!==null&&fs.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,fs)))}_computeIntersections(e,t,i){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,p=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,v=p.length;g<v;g++){let u=p[g],m=o[u.materialIndex],T=Math.max(u.start,f.start),S=Math.min(a.count,Math.min(u.start+u.count,f.start+f.count));for(let b=T,A=S;b<A;b+=3){let M=a.getX(b),y=a.getX(b+1),w=a.getX(b+2);s=Ba(this,m,e,i,c,h,d,M,y,w),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=u.materialIndex,t.push(s))}}else{let g=Math.max(0,f.start),v=Math.min(a.count,f.start+f.count);for(let u=g,m=v;u<m;u+=3){let T=a.getX(u),S=a.getX(u+1),b=a.getX(u+2);s=Ba(this,o,e,i,c,h,d,T,S,b),s&&(s.faceIndex=Math.floor(u/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,v=p.length;g<v;g++){let u=p[g],m=o[u.materialIndex],T=Math.max(u.start,f.start),S=Math.min(l.count,Math.min(u.start+u.count,f.start+f.count));for(let b=T,A=S;b<A;b+=3){let M=b,y=b+1,w=b+2;s=Ba(this,m,e,i,c,h,d,M,y,w),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=u.materialIndex,t.push(s))}}else{let g=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let u=g,m=v;u<m;u+=3){let T=u,S=u+1,b=u+2;s=Ba(this,o,e,i,c,h,d,T,S,b),s&&(s.faceIndex=Math.floor(u/3),t.push(s))}}}};function b1(n,e,t,i,s,r,o,a){let l;if(e.side===bn?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,e.side===mi,a),l===null)return null;Fa.copy(a),Fa.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(Fa);return c<t.near||c>t.far?null:{distance:c,point:Fa.clone(),object:n}}function Ba(n,e,t,i,s,r,o,a,l,c){n.getVertexPosition(a,Ua),n.getVertexPosition(l,Na),n.getVertexPosition(c,ka);let h=b1(n,e,t,i,Ua,Na,ka,Cd);if(h){let d=new W;vs.getBarycoord(Cd,Ua,Na,ka,d),s&&(h.uv=vs.getInterpolatedAttribute(s,a,l,c,d,new ze)),r&&(h.uv1=vs.getInterpolatedAttribute(r,a,l,c,d,new ze)),o&&(h.normal=vs.getInterpolatedAttribute(o,a,l,c,d,new W),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let p={a,b:l,c,normal:new W,materialIndex:0};vs.getNormal(Ua,Na,ka,p.normal),h.face=p,h.barycoord=d}return h}var ki=class n extends Vt{constructor(e=1,t=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],d=[],p=0,f=0;g("z","y","x",-1,-1,i,t,e,o,r,0),g("z","y","x",1,-1,i,t,-e,o,r,1),g("x","z","y",1,1,e,i,t,s,o,2),g("x","z","y",1,-1,e,i,-t,s,o,3),g("x","y","z",1,-1,e,t,i,s,r,4),g("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new gt(c,3)),this.setAttribute("normal",new gt(h,3)),this.setAttribute("uv",new gt(d,2));function g(v,u,m,T,S,b,A,M,y,w,E){let x=b/y,_=A/w,R=b/2,C=A/2,P=M/2,O=y+1,N=w+1,Q=0,F=0,oe=new W;for(let le=0;le<N;le++){let re=le*_-C;for(let ue=0;ue<O;ue++){let be=ue*x-R;oe[v]=be*T,oe[u]=re*S,oe[m]=P,c.push(oe.x,oe.y,oe.z),oe[v]=0,oe[u]=0,oe[m]=M>0?1:-1,h.push(oe.x,oe.y,oe.z),d.push(ue/y),d.push(1-le/w),Q+=1}}for(let le=0;le<w;le++)for(let re=0;re<y;re++){let ue=p+re+O*le,be=p+re+O*(le+1),V=p+(re+1)+O*(le+1),J=p+(re+1)+O*le;l.push(ue,be,J),l.push(be,V,J),F+=6}a.addGroup(f,F,E),f+=F,p+=Q}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function vr(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function An(n){let e={};for(let t=0;t<n.length;t++){let i=vr(n[t]);for(let s in i)e[s]=i[s]}return e}function _1(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Sf(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:xt.workingColorSpace}var M1={clone:vr,merge:An},w1=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,S1=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Qn=class extends Ss{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=w1,this.fragmentShader=S1,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=vr(e.uniforms),this.uniformsGroups=_1(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},co=class extends Cn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ut,this.projectionMatrix=new Ut,this.projectionMatrixInverse=new Ut,this.coordinateSystem=Ui}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},qi=new W,Rd=new ze,Ld=new ze,cn=class extends co{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Kr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Qr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Kr*2*Math.atan(Math.tan(Qr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){qi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(qi.x,qi.y).multiplyScalar(-e/qi.z),qi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(qi.x,qi.y).multiplyScalar(-e/qi.z)}getViewSize(e,t){return this.getViewBounds(e,Rd,Ld),t.subVectors(Ld,Rd)}setViewOffset(e,t,i,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Qr*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},sr=-90,rr=1,xc=class extends Cn{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new cn(sr,rr,e,t);s.layers=this.layers,this.add(s);let r=new cn(sr,rr,e,t);r.layers=this.layers,this.add(r);let o=new cn(sr,rr,e,t);o.layers=this.layers,this.add(o);let a=new cn(sr,rr,e,t);a.layers=this.layers,this.add(a);let l=new cn(sr,rr,e,t);l.layers=this.layers,this.add(l);let c=new cn(sr,rr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===Ui)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===no)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,d=e.getRenderTarget(),p=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let v=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,o),e.setRenderTarget(i,2,s),e.render(t,a),e.setRenderTarget(i,3,s),e.render(t,l),e.setRenderTarget(i,4,s),e.render(t,c),i.texture.generateMipmaps=v,e.setRenderTarget(i,5,s),e.render(t,h),e.setRenderTarget(d,p,f),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},ho=class extends On{constructor(e,t,i,s,r,o,a,l,c,h){e=e!==void 0?e:[],t=t!==void 0?t:pr,super(e,t,i,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},vc=class extends ai{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new ho(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:En}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new ki(5,5,5),r=new Qn({name:"CubemapFromEquirect",uniforms:vr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:bn,blending:$i});r.uniforms.tEquirect.value=t;let o=new zt(s,r),a=t.minFilter;return t.minFilter===_s&&(t.minFilter=En),new xc(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t,i,s){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,s);e.setRenderTarget(r)}},vl=new W,T1=new W,A1=new ot,Ii=class{constructor(e=new W(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=vl.subVectors(i,t).cross(T1.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(vl),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||A1.getNormalMatrix(e),s=this.coplanarPoint(vl).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},us=new jr,za=new W,ta=class{constructor(e=new Ii,t=new Ii,i=new Ii,s=new Ii,r=new Ii,o=new Ii){this.planes=[e,t,i,s,r,o]}set(e,t,i,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Ui){let i=this.planes,s=e.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],h=s[5],d=s[6],p=s[7],f=s[8],g=s[9],v=s[10],u=s[11],m=s[12],T=s[13],S=s[14],b=s[15];if(i[0].setComponents(l-r,p-c,u-f,b-m).normalize(),i[1].setComponents(l+r,p+c,u+f,b+m).normalize(),i[2].setComponents(l+o,p+h,u+g,b+T).normalize(),i[3].setComponents(l-o,p-h,u-g,b-T).normalize(),i[4].setComponents(l-a,p-d,u-v,b-S).normalize(),t===Ui)i[5].setComponents(l+a,p+d,u+v,b+S).normalize();else if(t===no)i[5].setComponents(a,d,v,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),us.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),us.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(us)}intersectsSprite(e){return us.center.set(0,0,0),us.radius=.7071067811865476,us.applyMatrix4(e.matrixWorld),this.intersectsSphere(us)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(za.x=s.normal.x>0?e.max.x:e.min.x,za.y=s.normal.y>0?e.max.y:e.min.y,za.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(za)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Tf(){let n=null,e=!1,t=null,i=null;function s(r,o){t(r,o),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function E1(n){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,d=c.byteLength,p=n.createBuffer();n.bindBuffer(l,p),n.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=n.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=n.SHORT;else if(c instanceof Uint32Array)f=n.UNSIGNED_INT;else if(c instanceof Int32Array)f=n.INT;else if(c instanceof Int8Array)f=n.BYTE;else if(c instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:p,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:d}}function i(a,l,c){let h=l.array,d=l.updateRanges;if(n.bindBuffer(c,a),d.length===0)n.bufferSubData(c,0,h);else{d.sort((f,g)=>f.start-g.start);let p=0;for(let f=1;f<d.length;f++){let g=d[p],v=d[f];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++p,d[p]=v)}d.length=p+1;for(let f=0,g=d.length;f<g;f++){let v=d[f];n.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(n.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var xi=class n extends Vt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(i),l=Math.floor(s),c=a+1,h=l+1,d=e/a,p=t/l,f=[],g=[],v=[],u=[];for(let m=0;m<h;m++){let T=m*p-o;for(let S=0;S<c;S++){let b=S*d-r;g.push(b,-T,0),v.push(0,0,1),u.push(S/a),u.push(1-m/l)}}for(let m=0;m<l;m++)for(let T=0;T<a;T++){let S=T+c*m,b=T+c*(m+1),A=T+1+c*(m+1),M=T+1+c*m;f.push(S,b,M),f.push(b,A,M)}this.setIndex(f),this.setAttribute("position",new gt(g,3)),this.setAttribute("normal",new gt(v,3)),this.setAttribute("uv",new gt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},C1=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,R1=`#ifdef USE_ALPHAHASH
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
#endif`,L1=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,P1=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,I1=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,D1=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,U1=`#ifdef USE_AOMAP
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
#endif`,N1=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,k1=`#ifdef USE_BATCHING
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
#endif`,O1=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,F1=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,B1=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,z1=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,V1=`#ifdef USE_IRIDESCENCE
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
#endif`,H1=`#ifdef USE_BUMPMAP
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
#endif`,G1=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,W1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Q1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,X1=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,q1=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Z1=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,$1=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Y1=`#if defined( USE_COLOR_ALPHA )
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
#endif`,J1=`#define PI 3.141592653589793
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
} // validated`,K1=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,j1=`vec3 transformedNormal = objectNormal;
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
#endif`,e0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,t0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,n0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,i0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,s0="gl_FragColor = linearToOutputTexel( gl_FragColor );",r0=`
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
}`,a0=`#ifdef USE_ENVMAP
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
#endif`,o0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,l0=`#ifdef USE_ENVMAP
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
#endif`,c0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,h0=`#ifdef USE_ENVMAP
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
#endif`,d0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,f0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,u0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,p0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,m0=`#ifdef USE_GRADIENTMAP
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
}`,g0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,x0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,v0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,y0=`uniform bool receiveShadow;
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
#endif`,b0=`#ifdef USE_ENVMAP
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
#endif`,_0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,M0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,w0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,S0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,T0=`PhysicalMaterial material;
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
#endif`,A0=`struct PhysicalMaterial {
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
}`,E0=`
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
#endif`,C0=`#if defined( RE_IndirectDiffuse )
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
#endif`,R0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,L0=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,P0=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,I0=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,D0=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,U0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,N0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,k0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,O0=`#if defined( USE_POINTS_UV )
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
#endif`,F0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,B0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,z0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,V0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,H0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,G0=`#ifdef USE_MORPHTARGETS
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
#endif`,W0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Q0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,X0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,q0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Z0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Y0=`#ifdef USE_NORMALMAP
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
#endif`,J0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,K0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,j0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,em=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,tm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,nm=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,im=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,sm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,rm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,am=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,om=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,lm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,cm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,hm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,dm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,fm=`float getShadowMask() {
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
}`,um=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,pm=`#ifdef USE_SKINNING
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
#endif`,mm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,gm=`#ifdef USE_SKINNING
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
#endif`,xm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,vm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ym=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,bm=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,_m=`#ifdef USE_TRANSMISSION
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
#endif`,Mm=`#ifdef USE_TRANSMISSION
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
#endif`,wm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Sm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Tm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Am=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Em=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Cm=`uniform sampler2D t2D;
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
}`,Rm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Lm=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Pm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Im=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Dm=`#include <common>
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
}`,Um=`#if DEPTH_PACKING == 3200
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
}`,Nm=`#define DISTANCE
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
}`,km=`#define DISTANCE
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
}`,Om=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Fm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Bm=`uniform float scale;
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
}`,zm=`uniform vec3 diffuse;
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
}`,Vm=`#include <common>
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
}`,Hm=`uniform vec3 diffuse;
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
}`,Gm=`#define LAMBERT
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
}`,Wm=`#define LAMBERT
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
}`,Qm=`#define MATCAP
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
}`,Xm=`#define MATCAP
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
}`,qm=`#define NORMAL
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
}`,Zm=`#define NORMAL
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
}`,$m=`#define PHONG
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
}`,Ym=`#define PHONG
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
}`,Jm=`#define STANDARD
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
}`,Km=`#define STANDARD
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
}`,jm=`#define TOON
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
}`,e2=`#define TOON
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
}`,t2=`uniform float size;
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
}`,n2=`uniform vec3 diffuse;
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
}`,i2=`#include <common>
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
}`,s2=`uniform vec3 color;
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
}`,r2=`uniform float rotation;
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
}`,a2=`uniform vec3 diffuse;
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
}`,at={alphahash_fragment:C1,alphahash_pars_fragment:R1,alphamap_fragment:L1,alphamap_pars_fragment:P1,alphatest_fragment:I1,alphatest_pars_fragment:D1,aomap_fragment:U1,aomap_pars_fragment:N1,batching_pars_vertex:k1,batching_vertex:O1,begin_vertex:F1,beginnormal_vertex:B1,bsdfs:z1,iridescence_fragment:V1,bumpmap_pars_fragment:H1,clipping_planes_fragment:G1,clipping_planes_pars_fragment:W1,clipping_planes_pars_vertex:Q1,clipping_planes_vertex:X1,color_fragment:q1,color_pars_fragment:Z1,color_pars_vertex:$1,color_vertex:Y1,common:J1,cube_uv_reflection_fragment:K1,defaultnormal_vertex:j1,displacementmap_pars_vertex:e0,displacementmap_vertex:t0,emissivemap_fragment:n0,emissivemap_pars_fragment:i0,colorspace_fragment:s0,colorspace_pars_fragment:r0,envmap_fragment:a0,envmap_common_pars_fragment:o0,envmap_pars_fragment:l0,envmap_pars_vertex:c0,envmap_physical_pars_fragment:b0,envmap_vertex:h0,fog_vertex:d0,fog_pars_vertex:f0,fog_fragment:u0,fog_pars_fragment:p0,gradientmap_pars_fragment:m0,lightmap_pars_fragment:g0,lights_lambert_fragment:x0,lights_lambert_pars_fragment:v0,lights_pars_begin:y0,lights_toon_fragment:_0,lights_toon_pars_fragment:M0,lights_phong_fragment:w0,lights_phong_pars_fragment:S0,lights_physical_fragment:T0,lights_physical_pars_fragment:A0,lights_fragment_begin:E0,lights_fragment_maps:C0,lights_fragment_end:R0,logdepthbuf_fragment:L0,logdepthbuf_pars_fragment:P0,logdepthbuf_pars_vertex:I0,logdepthbuf_vertex:D0,map_fragment:U0,map_pars_fragment:N0,map_particle_fragment:k0,map_particle_pars_fragment:O0,metalnessmap_fragment:F0,metalnessmap_pars_fragment:B0,morphinstance_vertex:z0,morphcolor_vertex:V0,morphnormal_vertex:H0,morphtarget_pars_vertex:G0,morphtarget_vertex:W0,normal_fragment_begin:Q0,normal_fragment_maps:X0,normal_pars_fragment:q0,normal_pars_vertex:Z0,normal_vertex:$0,normalmap_pars_fragment:Y0,clearcoat_normal_fragment_begin:J0,clearcoat_normal_fragment_maps:K0,clearcoat_pars_fragment:j0,iridescence_pars_fragment:em,opaque_fragment:tm,packing:nm,premultiplied_alpha_fragment:im,project_vertex:sm,dithering_fragment:rm,dithering_pars_fragment:am,roughnessmap_fragment:om,roughnessmap_pars_fragment:lm,shadowmap_pars_fragment:cm,shadowmap_pars_vertex:hm,shadowmap_vertex:dm,shadowmask_pars_fragment:fm,skinbase_vertex:um,skinning_pars_vertex:pm,skinning_vertex:mm,skinnormal_vertex:gm,specularmap_fragment:xm,specularmap_pars_fragment:vm,tonemapping_fragment:ym,tonemapping_pars_fragment:bm,transmission_fragment:_m,transmission_pars_fragment:Mm,uv_pars_fragment:wm,uv_pars_vertex:Sm,uv_vertex:Tm,worldpos_vertex:Am,background_vert:Em,background_frag:Cm,backgroundCube_vert:Rm,backgroundCube_frag:Lm,cube_vert:Pm,cube_frag:Im,depth_vert:Dm,depth_frag:Um,distanceRGBA_vert:Nm,distanceRGBA_frag:km,equirect_vert:Om,equirect_frag:Fm,linedashed_vert:Bm,linedashed_frag:zm,meshbasic_vert:Vm,meshbasic_frag:Hm,meshlambert_vert:Gm,meshlambert_frag:Wm,meshmatcap_vert:Qm,meshmatcap_frag:Xm,meshnormal_vert:qm,meshnormal_frag:Zm,meshphong_vert:$m,meshphong_frag:Ym,meshphysical_vert:Jm,meshphysical_frag:Km,meshtoon_vert:jm,meshtoon_frag:e2,points_vert:t2,points_frag:n2,shadow_vert:i2,shadow_frag:s2,sprite_vert:r2,sprite_frag:a2},Ee={common:{diffuse:{value:new tt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ot},alphaMap:{value:null},alphaMapTransform:{value:new ot},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ot}},envmap:{envMap:{value:null},envMapRotation:{value:new ot},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ot}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ot}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ot},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ot},normalScale:{value:new ze(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ot},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ot}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ot}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ot}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new tt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new tt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ot},alphaTest:{value:0},uvTransform:{value:new ot}},sprite:{diffuse:{value:new tt(16777215)},opacity:{value:1},center:{value:new ze(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ot},alphaMap:{value:null},alphaMapTransform:{value:new ot},alphaTest:{value:0}}},pi={basic:{uniforms:An([Ee.common,Ee.specularmap,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.fog]),vertexShader:at.meshbasic_vert,fragmentShader:at.meshbasic_frag},lambert:{uniforms:An([Ee.common,Ee.specularmap,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.fog,Ee.lights,{emissive:{value:new tt(0)}}]),vertexShader:at.meshlambert_vert,fragmentShader:at.meshlambert_frag},phong:{uniforms:An([Ee.common,Ee.specularmap,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.fog,Ee.lights,{emissive:{value:new tt(0)},specular:{value:new tt(1118481)},shininess:{value:30}}]),vertexShader:at.meshphong_vert,fragmentShader:at.meshphong_frag},standard:{uniforms:An([Ee.common,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.roughnessmap,Ee.metalnessmap,Ee.fog,Ee.lights,{emissive:{value:new tt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:at.meshphysical_vert,fragmentShader:at.meshphysical_frag},toon:{uniforms:An([Ee.common,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.gradientmap,Ee.fog,Ee.lights,{emissive:{value:new tt(0)}}]),vertexShader:at.meshtoon_vert,fragmentShader:at.meshtoon_frag},matcap:{uniforms:An([Ee.common,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.fog,{matcap:{value:null}}]),vertexShader:at.meshmatcap_vert,fragmentShader:at.meshmatcap_frag},points:{uniforms:An([Ee.points,Ee.fog]),vertexShader:at.points_vert,fragmentShader:at.points_frag},dashed:{uniforms:An([Ee.common,Ee.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:at.linedashed_vert,fragmentShader:at.linedashed_frag},depth:{uniforms:An([Ee.common,Ee.displacementmap]),vertexShader:at.depth_vert,fragmentShader:at.depth_frag},normal:{uniforms:An([Ee.common,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,{opacity:{value:1}}]),vertexShader:at.meshnormal_vert,fragmentShader:at.meshnormal_frag},sprite:{uniforms:An([Ee.sprite,Ee.fog]),vertexShader:at.sprite_vert,fragmentShader:at.sprite_frag},background:{uniforms:{uvTransform:{value:new ot},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:at.background_vert,fragmentShader:at.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ot}},vertexShader:at.backgroundCube_vert,fragmentShader:at.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:at.cube_vert,fragmentShader:at.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:at.equirect_vert,fragmentShader:at.equirect_frag},distanceRGBA:{uniforms:An([Ee.common,Ee.displacementmap,{referencePosition:{value:new W},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:at.distanceRGBA_vert,fragmentShader:at.distanceRGBA_frag},shadow:{uniforms:An([Ee.lights,Ee.fog,{color:{value:new tt(0)},opacity:{value:1}}]),vertexShader:at.shadow_vert,fragmentShader:at.shadow_frag}};pi.physical={uniforms:An([pi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ot},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ot},clearcoatNormalScale:{value:new ze(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ot},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ot},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ot},sheen:{value:0},sheenColor:{value:new tt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ot},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ot},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ot},transmissionSamplerSize:{value:new ze},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ot},attenuationDistance:{value:0},attenuationColor:{value:new tt(0)},specularColor:{value:new tt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ot},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ot},anisotropyVector:{value:new ze},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ot}}]),vertexShader:at.meshphysical_vert,fragmentShader:at.meshphysical_frag};var Va={r:0,b:0,g:0},ps=new gi,o2=new Ut;function l2(n,e,t,i,s,r,o){let a=new tt(0),l=r===!0?0:1,c,h,d=null,p=0,f=null;function g(T){let S=T.isScene===!0?T.background:null;return S&&S.isTexture&&(S=(T.backgroundBlurriness>0?t:e).get(S)),S}function v(T){let S=!1,b=g(T);b===null?m(a,l):b&&b.isColor&&(m(b,1),S=!0);let A=n.xr.getEnvironmentBlendMode();A==="additive"?i.buffers.color.setClear(0,0,0,1,o):A==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||S)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function u(T,S){let b=g(S);b&&(b.isCubeTexture||b.mapping===wo)?(h===void 0&&(h=new zt(new ki(1,1,1),new Qn({name:"BackgroundCubeMaterial",uniforms:vr(pi.backgroundCube.uniforms),vertexShader:pi.backgroundCube.vertexShader,fragmentShader:pi.backgroundCube.fragmentShader,side:bn,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(A,M,y){this.matrixWorld.copyPosition(y.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),ps.copy(S.backgroundRotation),ps.x*=-1,ps.y*=-1,ps.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(ps.y*=-1,ps.z*=-1),h.material.uniforms.envMap.value=b,h.material.uniforms.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(o2.makeRotationFromEuler(ps)),h.material.toneMapped=xt.getTransfer(b.colorSpace)!==Et,(d!==b||p!==b.version||f!==n.toneMapping)&&(h.material.needsUpdate=!0,d=b,p=b.version,f=n.toneMapping),h.layers.enableAll(),T.unshift(h,h.geometry,h.material,0,0,null)):b&&b.isTexture&&(c===void 0&&(c=new zt(new xi(2,2),new Qn({name:"BackgroundMaterial",uniforms:vr(pi.background.uniforms),vertexShader:pi.background.vertexShader,fragmentShader:pi.background.fragmentShader,side:mi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=b,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.toneMapped=xt.getTransfer(b.colorSpace)!==Et,b.matrixAutoUpdate===!0&&b.updateMatrix(),c.material.uniforms.uvTransform.value.copy(b.matrix),(d!==b||p!==b.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,d=b,p=b.version,f=n.toneMapping),c.layers.enableAll(),T.unshift(c,c.geometry,c.material,0,0,null))}function m(T,S){T.getRGB(Va,Sf(n)),i.buffers.color.setClear(Va.r,Va.g,Va.b,S,o)}return{getClearColor:function(){return a},setClearColor:function(T,S=1){a.set(T),l=S,m(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(T){l=T,m(a,l)},render:v,addToRenderList:u}}function c2(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=p(null),r=s,o=!1;function a(x,_,R,C,P){let O=!1,N=d(C,R,_);r!==N&&(r=N,c(r.object)),O=f(x,C,R,P),O&&g(x,C,R,P),P!==null&&e.update(P,n.ELEMENT_ARRAY_BUFFER),(O||o)&&(o=!1,b(x,_,R,C),P!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(P).buffer))}function l(){return n.createVertexArray()}function c(x){return n.bindVertexArray(x)}function h(x){return n.deleteVertexArray(x)}function d(x,_,R){let C=R.wireframe===!0,P=i[x.id];P===void 0&&(P={},i[x.id]=P);let O=P[_.id];O===void 0&&(O={},P[_.id]=O);let N=O[C];return N===void 0&&(N=p(l()),O[C]=N),N}function p(x){let _=[],R=[],C=[];for(let P=0;P<t;P++)_[P]=0,R[P]=0,C[P]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:_,enabledAttributes:R,attributeDivisors:C,object:x,attributes:{},index:null}}function f(x,_,R,C){let P=r.attributes,O=_.attributes,N=0,Q=R.getAttributes();for(let F in Q)if(Q[F].location>=0){let le=P[F],re=O[F];if(re===void 0&&(F==="instanceMatrix"&&x.instanceMatrix&&(re=x.instanceMatrix),F==="instanceColor"&&x.instanceColor&&(re=x.instanceColor)),le===void 0||le.attribute!==re||re&&le.data!==re.data)return!0;N++}return r.attributesNum!==N||r.index!==C}function g(x,_,R,C){let P={},O=_.attributes,N=0,Q=R.getAttributes();for(let F in Q)if(Q[F].location>=0){let le=O[F];le===void 0&&(F==="instanceMatrix"&&x.instanceMatrix&&(le=x.instanceMatrix),F==="instanceColor"&&x.instanceColor&&(le=x.instanceColor));let re={};re.attribute=le,le&&le.data&&(re.data=le.data),P[F]=re,N++}r.attributes=P,r.attributesNum=N,r.index=C}function v(){let x=r.newAttributes;for(let _=0,R=x.length;_<R;_++)x[_]=0}function u(x){m(x,0)}function m(x,_){let R=r.newAttributes,C=r.enabledAttributes,P=r.attributeDivisors;R[x]=1,C[x]===0&&(n.enableVertexAttribArray(x),C[x]=1),P[x]!==_&&(n.vertexAttribDivisor(x,_),P[x]=_)}function T(){let x=r.newAttributes,_=r.enabledAttributes;for(let R=0,C=_.length;R<C;R++)_[R]!==x[R]&&(n.disableVertexAttribArray(R),_[R]=0)}function S(x,_,R,C,P,O,N){N===!0?n.vertexAttribIPointer(x,_,R,P,O):n.vertexAttribPointer(x,_,R,C,P,O)}function b(x,_,R,C){v();let P=C.attributes,O=R.getAttributes(),N=_.defaultAttributeValues;for(let Q in O){let F=O[Q];if(F.location>=0){let oe=P[Q];if(oe===void 0&&(Q==="instanceMatrix"&&x.instanceMatrix&&(oe=x.instanceMatrix),Q==="instanceColor"&&x.instanceColor&&(oe=x.instanceColor)),oe!==void 0){let le=oe.normalized,re=oe.itemSize,ue=e.get(oe);if(ue===void 0)continue;let be=ue.buffer,V=ue.type,J=ue.bytesPerElement,ye=V===n.INT||V===n.UNSIGNED_INT||oe.gpuType===eh;if(oe.isInterleavedBufferAttribute){let fe=oe.data,Ae=fe.stride,ge=oe.offset;if(fe.isInstancedInterleavedBuffer){for(let Ue=0;Ue<F.locationSize;Ue++)m(F.location+Ue,fe.meshPerAttribute);x.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=fe.meshPerAttribute*fe.count)}else for(let Ue=0;Ue<F.locationSize;Ue++)u(F.location+Ue);n.bindBuffer(n.ARRAY_BUFFER,be);for(let Ue=0;Ue<F.locationSize;Ue++)S(F.location+Ue,re/F.locationSize,V,le,Ae*J,(ge+re/F.locationSize*Ue)*J,ye)}else{if(oe.isInstancedBufferAttribute){for(let fe=0;fe<F.locationSize;fe++)m(F.location+fe,oe.meshPerAttribute);x.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=oe.meshPerAttribute*oe.count)}else for(let fe=0;fe<F.locationSize;fe++)u(F.location+fe);n.bindBuffer(n.ARRAY_BUFFER,be);for(let fe=0;fe<F.locationSize;fe++)S(F.location+fe,re/F.locationSize,V,le,re*J,re/F.locationSize*fe*J,ye)}}else if(N!==void 0){let le=N[Q];if(le!==void 0)switch(le.length){case 2:n.vertexAttrib2fv(F.location,le);break;case 3:n.vertexAttrib3fv(F.location,le);break;case 4:n.vertexAttrib4fv(F.location,le);break;default:n.vertexAttrib1fv(F.location,le)}}}}T()}function A(){w();for(let x in i){let _=i[x];for(let R in _){let C=_[R];for(let P in C)h(C[P].object),delete C[P];delete _[R]}delete i[x]}}function M(x){if(i[x.id]===void 0)return;let _=i[x.id];for(let R in _){let C=_[R];for(let P in C)h(C[P].object),delete C[P];delete _[R]}delete i[x.id]}function y(x){for(let _ in i){let R=i[_];if(R[x.id]===void 0)continue;let C=R[x.id];for(let P in C)h(C[P].object),delete C[P];delete R[x.id]}}function w(){E(),o=!0,r!==s&&(r=s,c(r.object))}function E(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:w,resetDefaultState:E,dispose:A,releaseStatesOfGeometry:M,releaseStatesOfProgram:y,initAttributes:v,enableAttribute:u,disableUnusedAttributes:T}}function h2(n,e,t){let i;function s(c){i=c}function r(c,h){n.drawArrays(i,c,h),t.update(h,i,1)}function o(c,h,d){d!==0&&(n.drawArraysInstanced(i,c,h,d),t.update(h,i,d))}function a(c,h,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,d);let f=0;for(let g=0;g<d;g++)f+=h[g];t.update(f,i,1)}function l(c,h,d,p){if(d===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)o(c[g],h[g],p[g]);else{f.multiDrawArraysInstancedWEBGL(i,c,0,h,0,p,0,d);let g=0;for(let v=0;v<d;v++)g+=h[v];for(let v=0;v<p.length;v++)t.update(g,i,p[v])}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function d2(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let y=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(y.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(y){return!(y!==Wn&&i.convert(y)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(y){let w=y===ia&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(y!==Ni&&i.convert(y)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&y!==Di&&!w)}function l(y){if(y==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";y="mediump"}return y==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=t.logarithmicDepthBuffer===!0,p=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control");if(p===!0){let y=e.get("EXT_clip_control");y.clipControlEXT(y.LOWER_LEFT_EXT,y.ZERO_TO_ONE_EXT)}let f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),u=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),m=n.getParameter(n.MAX_VERTEX_ATTRIBS),T=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),S=n.getParameter(n.MAX_VARYING_VECTORS),b=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),A=g>0,M=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reverseDepthBuffer:p,maxTextures:f,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:u,maxAttributes:m,maxVertexUniforms:T,maxVaryings:S,maxFragmentUniforms:b,vertexTextures:A,maxSamples:M}}function f2(n){let e=this,t=null,i=0,s=!1,r=!1,o=new Ii,a=new ot,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,p){let f=d.length!==0||p||i!==0||s;return s=p,i=d.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,p){t=h(d,p,0)},this.setState=function(d,p,f){let g=d.clippingPlanes,v=d.clipIntersection,u=d.clipShadows,m=n.get(d);if(!s||g===null||g.length===0||r&&!u)r?h(null):c();else{let T=r?0:i,S=T*4,b=m.clippingState||null;l.value=b,b=h(g,p,S,f);for(let A=0;A!==S;++A)b[A]=t[A];m.clippingState=b,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=T}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(d,p,f,g){let v=d!==null?d.length:0,u=null;if(v!==0){if(u=l.value,g!==!0||u===null){let m=f+v*4,T=p.matrixWorldInverse;a.getNormalMatrix(T),(u===null||u.length<m)&&(u=new Float32Array(m));for(let S=0,b=f;S!==v;++S,b+=4)o.copy(d[S]).applyMatrix4(T,a),o.normal.toArray(u,b),u[b+3]=o.constant}l.value=u,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,u}}function u2(n){let e=new WeakMap;function t(o,a){return a===Fl?o.mapping=pr:a===Bl&&(o.mapping=mr),o}function i(o){if(o&&o.isTexture){let a=o.mapping;if(a===Fl||a===Bl)if(e.has(o)){let l=e.get(o).texture;return t(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new vc(l.height);return c.fromEquirectangularTexture(n,o),e.set(o,c),o.addEventListener("dispose",s),t(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=e.get(a);l!==void 0&&(e.delete(a),l.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}var yr=class extends co{constructor(e=-1,t=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,o=i+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},lr=4,Pd=[.125,.215,.35,.446,.526,.582],ys=20,yl=new yr,Id=new tt,bl=null,_l=0,Ml=0,wl=!1,gs=(1+Math.sqrt(5))/2,ar=1/gs,Dd=[new W(-gs,ar,0),new W(gs,ar,0),new W(-ar,0,gs),new W(ar,0,gs),new W(0,gs,-ar),new W(0,gs,ar),new W(-1,1,-1),new W(1,1,-1),new W(-1,1,1),new W(1,1,1)],fo=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,i=.1,s=100){bl=this._renderer.getRenderTarget(),_l=this._renderer.getActiveCubeFace(),Ml=this._renderer.getActiveMipmapLevel(),wl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,i,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=kd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Nd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(bl,_l,Ml),this._renderer.xr.enabled=wl,e.scissorTest=!1,Ha(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===pr||e.mapping===mr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),bl=this._renderer.getRenderTarget(),_l=this._renderer.getActiveCubeFace(),Ml=this._renderer.getActiveMipmapLevel(),wl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:En,minFilter:En,generateMipmaps:!1,type:ia,format:Wn,colorSpace:ts,depthBuffer:!1},s=Ud(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ud(e,t,i);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=p2(r)),this._blurMaterial=m2(r,e,t)}return s}_compileMaterial(e){let t=new zt(this._lodPlanes[0],e);this._renderer.compile(t,yl)}_sceneToCubeUV(e,t,i,s){let a=new cn(90,1,t,i),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,p=h.toneMapping;h.getClearColor(Id),h.toneMapping=Yi,h.autoClear=!1;let f=new Ts({name:"PMREM.Background",side:bn,depthWrite:!1,depthTest:!1}),g=new zt(new ki,f),v=!1,u=e.background;u?u.isColor&&(f.color.copy(u),e.background=null,v=!0):(f.color.copy(Id),v=!0);for(let m=0;m<6;m++){let T=m%3;T===0?(a.up.set(0,l[m],0),a.lookAt(c[m],0,0)):T===1?(a.up.set(0,0,l[m]),a.lookAt(0,c[m],0)):(a.up.set(0,l[m],0),a.lookAt(0,0,c[m]));let S=this._cubeSize;Ha(s,T*S,m>2?S:0,S,S),h.setRenderTarget(s),v&&h.render(g,a),h.render(e,a)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=p,h.autoClear=d,e.background=u}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===pr||e.mapping===mr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=kd()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Nd());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new zt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;let l=this._cubeSize;Ha(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(o,yl)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Dd[(s-r-1)%Dd.length];this._blur(e,r-1,r,o,a)}t.autoClear=i}_blur(e,t,i,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,i,s,"latitudinal",r),this._halfBlur(o,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,d=new zt(this._lodPlanes[s],c),p=c.uniforms,f=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*ys-1),v=r/g,u=isFinite(r)?1+Math.floor(h*v):ys;u>ys&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${u} samples when the maximum is set to ${ys}`);let m=[],T=0;for(let y=0;y<ys;++y){let w=y/v,E=Math.exp(-w*w/2);m.push(E),y===0?T+=E:y<u&&(T+=2*E)}for(let y=0;y<m.length;y++)m[y]=m[y]/T;p.envMap.value=e.texture,p.samples.value=u,p.weights.value=m,p.latitudinal.value=o==="latitudinal",a&&(p.poleAxis.value=a);let{_lodMax:S}=this;p.dTheta.value=g,p.mipInt.value=S-i;let b=this._sizeLods[s],A=3*b*(s>S-lr?s-S+lr:0),M=4*(this._cubeSize-b);Ha(t,A,M,3*b,2*b),l.setRenderTarget(t),l.render(d,yl)}};function p2(n){let e=[],t=[],i=[],s=n,r=n-lr+1+Pd.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);t.push(a);let l=1/a;o>n-lr?l=Pd[o-n+lr-1]:o===0&&(l=0),i.push(l);let c=1/(a-2),h=-c,d=1+c,p=[h,h,d,h,d,d,h,h,d,d,h,d],f=6,g=6,v=3,u=2,m=1,T=new Float32Array(v*g*f),S=new Float32Array(u*g*f),b=new Float32Array(m*g*f);for(let M=0;M<f;M++){let y=M%3*2/3-1,w=M>2?0:-1,E=[y,w,0,y+2/3,w,0,y+2/3,w+1,0,y,w,0,y+2/3,w+1,0,y,w+1,0];T.set(E,v*g*M),S.set(p,u*g*M);let x=[M,M,M,M,M,M];b.set(x,m*g*M)}let A=new Vt;A.setAttribute("position",new qt(T,v)),A.setAttribute("uv",new qt(S,u)),A.setAttribute("faceIndex",new qt(b,m)),e.push(A),s>lr&&s--}return{lodPlanes:e,sizeLods:t,sigmas:i}}function Ud(n,e,t){let i=new ai(n,e,t);return i.texture.mapping=wo,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Ha(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function m2(n,e,t){let i=new Float32Array(ys),s=new W(0,1,0);return new Qn({name:"SphericalGaussianBlur",defines:{n:ys,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:ch(),fragmentShader:`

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
		`,blending:$i,depthTest:!1,depthWrite:!1})}function Nd(){return new Qn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ch(),fragmentShader:`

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
		`,blending:$i,depthTest:!1,depthWrite:!1})}function kd(){return new Qn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ch(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:$i,depthTest:!1,depthWrite:!1})}function ch(){return`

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
	`}function g2(n){let e=new WeakMap,t=null;function i(a){if(a&&a.isTexture){let l=a.mapping,c=l===Fl||l===Bl,h=l===pr||l===mr;if(c||h){let d=e.get(a),p=d!==void 0?d.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==p)return t===null&&(t=new fo(n)),d=c?t.fromEquirectangular(a,d):t.fromCubemap(a,d),d.texture.pmremVersion=a.pmremVersion,e.set(a,d),d.texture;if(d!==void 0)return d.texture;{let f=a.image;return c&&f&&f.height>0||h&&f&&s(f)?(t===null&&(t=new fo(n)),d=c?t.fromEquirectangular(a):t.fromCubemap(a),d.texture.pmremVersion=a.pmremVersion,e.set(a,d),a.addEventListener("dispose",r),d.texture):null}}}return a}function s(a){let l=0,c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:o}}function x2(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&Ja("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function v2(n,e,t,i){let s={},r=new WeakMap;function o(d){let p=d.target;p.index!==null&&e.remove(p.index);for(let g in p.attributes)e.remove(p.attributes[g]);for(let g in p.morphAttributes){let v=p.morphAttributes[g];for(let u=0,m=v.length;u<m;u++)e.remove(v[u])}p.removeEventListener("dispose",o),delete s[p.id];let f=r.get(p);f&&(e.remove(f),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function a(d,p){return s[p.id]===!0||(p.addEventListener("dispose",o),s[p.id]=!0,t.memory.geometries++),p}function l(d){let p=d.attributes;for(let g in p)e.update(p[g],n.ARRAY_BUFFER);let f=d.morphAttributes;for(let g in f){let v=f[g];for(let u=0,m=v.length;u<m;u++)e.update(v[u],n.ARRAY_BUFFER)}}function c(d){let p=[],f=d.index,g=d.attributes.position,v=0;if(f!==null){let T=f.array;v=f.version;for(let S=0,b=T.length;S<b;S+=3){let A=T[S+0],M=T[S+1],y=T[S+2];p.push(A,M,M,y,y,A)}}else if(g!==void 0){let T=g.array;v=g.version;for(let S=0,b=T.length/3-1;S<b;S+=3){let A=S+0,M=S+1,y=S+2;p.push(A,M,M,y,y,A)}}else return;let u=new(Mf(p)?lo:oo)(p,1);u.version=v;let m=r.get(d);m&&e.remove(m),r.set(d,u)}function h(d){let p=r.get(d);if(p){let f=d.index;f!==null&&p.version<f.version&&c(d)}else c(d);return r.get(d)}return{get:a,update:l,getWireframeAttribute:h}}function y2(n,e,t){let i;function s(p){i=p}let r,o;function a(p){r=p.type,o=p.bytesPerElement}function l(p,f){n.drawElements(i,f,r,p*o),t.update(f,i,1)}function c(p,f,g){g!==0&&(n.drawElementsInstanced(i,f,r,p*o,g),t.update(f,i,g))}function h(p,f,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,p,0,g);let u=0;for(let m=0;m<g;m++)u+=f[m];t.update(u,i,1)}function d(p,f,g,v){if(g===0)return;let u=e.get("WEBGL_multi_draw");if(u===null)for(let m=0;m<p.length;m++)c(p[m]/o,f[m],v[m]);else{u.multiDrawElementsInstancedWEBGL(i,f,0,r,p,0,v,0,g);let m=0;for(let T=0;T<g;T++)m+=f[T];for(let T=0;T<v.length;T++)t.update(m,i,v[T])}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function b2(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(r/3);break;case n.LINES:t.lines+=a*(r/2);break;case n.LINE_STRIP:t.lines+=a*(r-1);break;case n.LINE_LOOP:t.lines+=a*r;break;case n.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function _2(n,e,t){let i=new WeakMap,s=new Lt;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0,p=i.get(a);if(p===void 0||p.count!==d){let E=function(){y.dispose(),i.delete(a),a.removeEventListener("dispose",E)};p!==void 0&&p.texture.dispose();let f=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,v=a.morphAttributes.color!==void 0,u=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],T=a.morphAttributes.color||[],S=0;f===!0&&(S=1),g===!0&&(S=2),v===!0&&(S=3);let b=a.attributes.position.count*S,A=1;b>e.maxTextureSize&&(A=Math.ceil(b/e.maxTextureSize),b=e.maxTextureSize);let M=new Float32Array(b*A*4*d),y=new ro(M,b,A,d);y.type=Di,y.needsUpdate=!0;let w=S*4;for(let x=0;x<d;x++){let _=u[x],R=m[x],C=T[x],P=b*A*4*x;for(let O=0;O<_.count;O++){let N=O*w;f===!0&&(s.fromBufferAttribute(_,O),M[P+N+0]=s.x,M[P+N+1]=s.y,M[P+N+2]=s.z,M[P+N+3]=0),g===!0&&(s.fromBufferAttribute(R,O),M[P+N+4]=s.x,M[P+N+5]=s.y,M[P+N+6]=s.z,M[P+N+7]=0),v===!0&&(s.fromBufferAttribute(C,O),M[P+N+8]=s.x,M[P+N+9]=s.y,M[P+N+10]=s.z,M[P+N+11]=C.itemSize===4?s.w:1)}}p={count:d,texture:y,size:new ze(b,A)},i.set(a,p),a.addEventListener("dispose",E)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,t);else{let f=0;for(let v=0;v<c.length;v++)f+=c[v];let g=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",p.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",p.size)}return{update:r}}function M2(n,e,t,i){let s=new WeakMap;function r(l){let c=i.render.frame,h=l.geometry,d=e.get(l,h);if(s.get(d)!==c&&(e.update(d),s.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let p=l.skeleton;s.get(p)!==c&&(p.update(),s.set(p,c))}return d}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:o}}var uo=class extends On{constructor(e,t,i,s,r,o,a,l,c,h=hr){if(h!==hr&&h!==xr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&h===hr&&(i=Ms),i===void 0&&h===xr&&(i=gr),super(null,s,r,o,a,l,h,i,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=a!==void 0?a:Nn,this.minFilter=l!==void 0?l:Nn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Af=new On,Od=new uo(1,1),Ef=new ro,Cf=new gc,Rf=new ho,Fd=[],Bd=[],zd=new Float32Array(16),Vd=new Float32Array(9),Hd=new Float32Array(4);function Sr(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=Fd[s];if(r===void 0&&(r=new Float32Array(s),Fd[s]=r),e!==0){i.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(r,a)}return r}function Zt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function $t(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function To(n,e){let t=Bd[e];t===void 0&&(t=new Int32Array(e),Bd[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function w2(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function S2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Zt(t,e))return;n.uniform2fv(this.addr,e),$t(t,e)}}function T2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Zt(t,e))return;n.uniform3fv(this.addr,e),$t(t,e)}}function A2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Zt(t,e))return;n.uniform4fv(this.addr,e),$t(t,e)}}function E2(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Zt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),$t(t,e)}else{if(Zt(t,i))return;Hd.set(i),n.uniformMatrix2fv(this.addr,!1,Hd),$t(t,i)}}function C2(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Zt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),$t(t,e)}else{if(Zt(t,i))return;Vd.set(i),n.uniformMatrix3fv(this.addr,!1,Vd),$t(t,i)}}function R2(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Zt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),$t(t,e)}else{if(Zt(t,i))return;zd.set(i),n.uniformMatrix4fv(this.addr,!1,zd),$t(t,i)}}function L2(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function P2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Zt(t,e))return;n.uniform2iv(this.addr,e),$t(t,e)}}function I2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Zt(t,e))return;n.uniform3iv(this.addr,e),$t(t,e)}}function D2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Zt(t,e))return;n.uniform4iv(this.addr,e),$t(t,e)}}function U2(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function N2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Zt(t,e))return;n.uniform2uiv(this.addr,e),$t(t,e)}}function k2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Zt(t,e))return;n.uniform3uiv(this.addr,e),$t(t,e)}}function O2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Zt(t,e))return;n.uniform4uiv(this.addr,e),$t(t,e)}}function F2(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(Od.compareFunction=_f,r=Od):r=Af,t.setTexture2D(e||r,s)}function B2(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||Cf,s)}function z2(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||Rf,s)}function V2(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||Ef,s)}function H2(n){switch(n){case 5126:return w2;case 35664:return S2;case 35665:return T2;case 35666:return A2;case 35674:return E2;case 35675:return C2;case 35676:return R2;case 5124:case 35670:return L2;case 35667:case 35671:return P2;case 35668:case 35672:return I2;case 35669:case 35673:return D2;case 5125:return U2;case 36294:return N2;case 36295:return k2;case 36296:return O2;case 35678:case 36198:case 36298:case 36306:case 35682:return F2;case 35679:case 36299:case 36307:return B2;case 35680:case 36300:case 36308:case 36293:return z2;case 36289:case 36303:case 36311:case 36292:return V2}}function G2(n,e){n.uniform1fv(this.addr,e)}function W2(n,e){let t=Sr(e,this.size,2);n.uniform2fv(this.addr,t)}function Q2(n,e){let t=Sr(e,this.size,3);n.uniform3fv(this.addr,t)}function X2(n,e){let t=Sr(e,this.size,4);n.uniform4fv(this.addr,t)}function q2(n,e){let t=Sr(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Z2(n,e){let t=Sr(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function $2(n,e){let t=Sr(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Y2(n,e){n.uniform1iv(this.addr,e)}function J2(n,e){n.uniform2iv(this.addr,e)}function K2(n,e){n.uniform3iv(this.addr,e)}function j2(n,e){n.uniform4iv(this.addr,e)}function eg(n,e){n.uniform1uiv(this.addr,e)}function tg(n,e){n.uniform2uiv(this.addr,e)}function ng(n,e){n.uniform3uiv(this.addr,e)}function ig(n,e){n.uniform4uiv(this.addr,e)}function sg(n,e,t){let i=this.cache,s=e.length,r=To(t,s);Zt(i,r)||(n.uniform1iv(this.addr,r),$t(i,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||Af,r[o])}function rg(n,e,t){let i=this.cache,s=e.length,r=To(t,s);Zt(i,r)||(n.uniform1iv(this.addr,r),$t(i,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Cf,r[o])}function ag(n,e,t){let i=this.cache,s=e.length,r=To(t,s);Zt(i,r)||(n.uniform1iv(this.addr,r),$t(i,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||Rf,r[o])}function og(n,e,t){let i=this.cache,s=e.length,r=To(t,s);Zt(i,r)||(n.uniform1iv(this.addr,r),$t(i,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Ef,r[o])}function lg(n){switch(n){case 5126:return G2;case 35664:return W2;case 35665:return Q2;case 35666:return X2;case 35674:return q2;case 35675:return Z2;case 35676:return $2;case 5124:case 35670:return Y2;case 35667:case 35671:return J2;case 35668:case 35672:return K2;case 35669:case 35673:return j2;case 5125:return eg;case 36294:return tg;case 36295:return ng;case 36296:return ig;case 35678:case 36198:case 36298:case 36306:case 35682:return sg;case 35679:case 36299:case 36307:return rg;case 35680:case 36300:case 36308:case 36293:return ag;case 36289:case 36303:case 36311:case 36292:return og}}var yc=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=H2(t.type)}},bc=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=lg(t.type)}},_c=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],i)}}},Sl=/(\w+)(\])?(\[|\.)?/g;function Gd(n,e){n.seq.push(e),n.map[e.id]=e}function cg(n,e,t){let i=n.name,s=i.length;for(Sl.lastIndex=0;;){let r=Sl.exec(i),o=Sl.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Gd(t,c===void 0?new yc(a,n,e):new bc(a,n,e));break}else{let d=t.map[a];d===void 0&&(d=new _c(a),Gd(t,d)),t=d}}}var fr=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);cg(r,o,this)}}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&i.push(o)}return i}};function Wd(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var hg=37297,dg=0;function fg(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}function ug(n){let e=xt.getPrimaries(xt.workingColorSpace),t=xt.getPrimaries(n),i;switch(e===t?i="":e===to&&t===eo?i="LinearDisplayP3ToLinearSRGB":e===eo&&t===to&&(i="LinearSRGBToLinearDisplayP3"),n){case ts:case So:return[i,"LinearTransferOETF"];case Un:case ah:return[i,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",n),[i,"LinearTransferOETF"]}}function Qd(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),s=n.getShaderInfoLog(e).trim();if(i&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+fg(n.getShaderSource(e),o)}else return s}function pg(n,e){let t=ug(e);return`vec4 ${n}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function mg(n,e){let t;switch(e){case Sp:t="Linear";break;case Tp:t="Reinhard";break;case Ap:t="Cineon";break;case Ep:t="ACESFilmic";break;case Rp:t="AgX";break;case Lp:t="Neutral";break;case Cp:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Ga=new W;function gg(){xt.getLuminanceCoefficients(Ga);let n=Ga.x.toFixed(4),e=Ga.y.toFixed(4),t=Ga.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function xg(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Wr).join(`
`)}function vg(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function yg(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function Wr(n){return n!==""}function Xd(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function qd(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var bg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Mc(n){return n.replace(bg,Mg)}var _g=new Map;function Mg(n,e){let t=at[e];if(t===void 0){let i=_g.get(e);if(i!==void 0)t=at[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return Mc(t)}var wg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Zd(n){return n.replace(wg,Sg)}function Sg(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function $d(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}function Tg(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===af?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===ap?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Pi&&(e="SHADOWMAP_TYPE_VSM"),e}function Ag(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case pr:case mr:e="ENVMAP_TYPE_CUBE";break;case wo:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Eg(n){let e="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case mr:e="ENVMAP_MODE_REFRACTION";break}return e}function Cg(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case of:e="ENVMAP_BLENDING_MULTIPLY";break;case Mp:e="ENVMAP_BLENDING_MIX";break;case wp:e="ENVMAP_BLENDING_ADD";break}return e}function Rg(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:i,maxMip:t}}function Lg(n,e,t,i){let s=n.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=Tg(t),c=Ag(t),h=Eg(t),d=Cg(t),p=Rg(t),f=xg(t),g=vg(r),v=s.createProgram(),u,m,T=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Wr).join(`
`),u.length>0&&(u+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Wr).join(`
`),m.length>0&&(m+=`
`)):(u=[$d(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Wr).join(`
`),m=[$d(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",p?"#define CUBEUV_TEXEL_WIDTH "+p.texelWidth:"",p?"#define CUBEUV_TEXEL_HEIGHT "+p.texelHeight:"",p?"#define CUBEUV_MAX_MIP "+p.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Yi?"#define TONE_MAPPING":"",t.toneMapping!==Yi?at.tonemapping_pars_fragment:"",t.toneMapping!==Yi?mg("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",at.colorspace_pars_fragment,pg("linearToOutputTexel",t.outputColorSpace),gg(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Wr).join(`
`)),o=Mc(o),o=Xd(o,t),o=qd(o,t),a=Mc(a),a=Xd(a,t),a=qd(a,t),o=Zd(o),a=Zd(a),t.isRawShaderMaterial!==!0&&(T=`#version 300 es
`,u=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+u,m=["#define varying in",t.glslVersion===fd?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===fd?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let S=T+u+o,b=T+m+a,A=Wd(s,s.VERTEX_SHADER,S),M=Wd(s,s.FRAGMENT_SHADER,b);s.attachShader(v,A),s.attachShader(v,M),t.index0AttributeName!==void 0?s.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function y(_){if(n.debug.checkShaderErrors){let R=s.getProgramInfoLog(v).trim(),C=s.getShaderInfoLog(A).trim(),P=s.getShaderInfoLog(M).trim(),O=!0,N=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(O=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,v,A,M);else{let Q=Qd(s,A,"vertex"),F=Qd(s,M,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+_.name+`
Material Type: `+_.type+`

Program Info Log: `+R+`
`+Q+`
`+F)}else R!==""?console.warn("THREE.WebGLProgram: Program Info Log:",R):(C===""||P==="")&&(N=!1);N&&(_.diagnostics={runnable:O,programLog:R,vertexShader:{log:C,prefix:u},fragmentShader:{log:P,prefix:m}})}s.deleteShader(A),s.deleteShader(M),w=new fr(s,v),E=yg(s,v)}let w;this.getUniforms=function(){return w===void 0&&y(this),w};let E;this.getAttributes=function(){return E===void 0&&y(this),E};let x=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return x===!1&&(x=s.getProgramParameter(v,hg)),x},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=dg++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=A,this.fragmentShader=M,this}var Pg=0,wc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Sc(e),t.set(e,i)),i}},Sc=class{constructor(e){this.id=Pg++,this.code=e,this.usedTimes=0}};function Ig(n,e,t,i,s,r,o){let a=new ea,l=new wc,c=new Set,h=[],d=s.logarithmicDepthBuffer,p=s.reverseDepthBuffer,f=s.vertexTextures,g=s.precision,v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function u(x){return c.add(x),x===0?"uv":`uv${x}`}function m(x,_,R,C,P){let O=C.fog,N=P.geometry,Q=x.isMeshStandardMaterial?C.environment:null,F=(x.isMeshStandardMaterial?t:e).get(x.envMap||Q),oe=F&&F.mapping===wo?F.image.height:null,le=v[x.type];x.precision!==null&&(g=s.getMaxPrecision(x.precision),g!==x.precision&&console.warn("THREE.WebGLProgram.getParameters:",x.precision,"not supported, using",g,"instead."));let re=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,ue=re!==void 0?re.length:0,be=0;N.morphAttributes.position!==void 0&&(be=1),N.morphAttributes.normal!==void 0&&(be=2),N.morphAttributes.color!==void 0&&(be=3);let V,J,ye,fe;if(le){let it=pi[le];V=it.vertexShader,J=it.fragmentShader}else V=x.vertexShader,J=x.fragmentShader,l.update(x),ye=l.getVertexShaderID(x),fe=l.getFragmentShaderID(x);let Ae=n.getRenderTarget(),ge=P.isInstancedMesh===!0,Ue=P.isBatchedMesh===!0,Ve=!!x.map,_e=!!x.matcap,z=!!F,yt=!!x.aoMap,Le=!!x.lightMap,He=!!x.bumpMap,Ce=!!x.normalMap,Ze=!!x.displacementMap,Oe=!!x.emissiveMap,U=!!x.metalnessMap,L=!!x.roughnessMap,K=x.anisotropy>0,me=x.clearcoat>0,H=x.dispersion>0,k=x.iridescence>0,ie=x.sheen>0,$=x.transmission>0,se=K&&!!x.anisotropyMap,D=me&&!!x.clearcoatMap,G=me&&!!x.clearcoatNormalMap,Y=me&&!!x.clearcoatRoughnessMap,ee=k&&!!x.iridescenceMap,ae=k&&!!x.iridescenceThicknessMap,he=ie&&!!x.sheenColorMap,we=ie&&!!x.sheenRoughnessMap,Me=!!x.specularMap,Pe=!!x.specularColorMap,B=!!x.specularIntensityMap,xe=$&&!!x.transmissionMap,Z=$&&!!x.thicknessMap,j=!!x.gradientMap,ce=!!x.alphaMap,ve=x.alphaTest>0,Ge=!!x.alphaHash,nt=!!x.extensions,lt=Yi;x.toneMapped&&(Ae===null||Ae.isXRRenderTarget===!0)&&(lt=n.toneMapping);let We={shaderID:le,shaderType:x.type,shaderName:x.name,vertexShader:V,fragmentShader:J,defines:x.defines,customVertexShaderID:ye,customFragmentShaderID:fe,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:g,batching:Ue,batchingColor:Ue&&P._colorsTexture!==null,instancing:ge,instancingColor:ge&&P.instanceColor!==null,instancingMorph:ge&&P.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:Ae===null?n.outputColorSpace:Ae.isXRRenderTarget===!0?Ae.texture.colorSpace:ts,alphaToCoverage:!!x.alphaToCoverage,map:Ve,matcap:_e,envMap:z,envMapMode:z&&F.mapping,envMapCubeUVHeight:oe,aoMap:yt,lightMap:Le,bumpMap:He,normalMap:Ce,displacementMap:f&&Ze,emissiveMap:Oe,normalMapObjectSpace:Ce&&x.normalMapType===Up,normalMapTangentSpace:Ce&&x.normalMapType===bf,metalnessMap:U,roughnessMap:L,anisotropy:K,anisotropyMap:se,clearcoat:me,clearcoatMap:D,clearcoatNormalMap:G,clearcoatRoughnessMap:Y,dispersion:H,iridescence:k,iridescenceMap:ee,iridescenceThicknessMap:ae,sheen:ie,sheenColorMap:he,sheenRoughnessMap:we,specularMap:Me,specularColorMap:Pe,specularIntensityMap:B,transmission:$,transmissionMap:xe,thicknessMap:Z,gradientMap:j,opaque:x.transparent===!1&&x.blending===cr&&x.alphaToCoverage===!1,alphaMap:ce,alphaTest:ve,alphaHash:Ge,combine:x.combine,mapUv:Ve&&u(x.map.channel),aoMapUv:yt&&u(x.aoMap.channel),lightMapUv:Le&&u(x.lightMap.channel),bumpMapUv:He&&u(x.bumpMap.channel),normalMapUv:Ce&&u(x.normalMap.channel),displacementMapUv:Ze&&u(x.displacementMap.channel),emissiveMapUv:Oe&&u(x.emissiveMap.channel),metalnessMapUv:U&&u(x.metalnessMap.channel),roughnessMapUv:L&&u(x.roughnessMap.channel),anisotropyMapUv:se&&u(x.anisotropyMap.channel),clearcoatMapUv:D&&u(x.clearcoatMap.channel),clearcoatNormalMapUv:G&&u(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Y&&u(x.clearcoatRoughnessMap.channel),iridescenceMapUv:ee&&u(x.iridescenceMap.channel),iridescenceThicknessMapUv:ae&&u(x.iridescenceThicknessMap.channel),sheenColorMapUv:he&&u(x.sheenColorMap.channel),sheenRoughnessMapUv:we&&u(x.sheenRoughnessMap.channel),specularMapUv:Me&&u(x.specularMap.channel),specularColorMapUv:Pe&&u(x.specularColorMap.channel),specularIntensityMapUv:B&&u(x.specularIntensityMap.channel),transmissionMapUv:xe&&u(x.transmissionMap.channel),thicknessMapUv:Z&&u(x.thicknessMap.channel),alphaMapUv:ce&&u(x.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(Ce||K),vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!N.attributes.uv&&(Ve||ce),fog:!!O,useFog:x.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:x.flatShading===!0,sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:p,skinning:P.isSkinnedMesh===!0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:ue,morphTextureStride:be,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:x.dithering,shadowMapEnabled:n.shadowMap.enabled&&R.length>0,shadowMapType:n.shadowMap.type,toneMapping:lt,decodeVideoTexture:Ve&&x.map.isVideoTexture===!0&&xt.getTransfer(x.map.colorSpace)===Et,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===hn,flipSided:x.side===bn,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:nt&&x.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(nt&&x.extensions.multiDraw===!0||Ue)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return We.vertexUv1s=c.has(1),We.vertexUv2s=c.has(2),We.vertexUv3s=c.has(3),c.clear(),We}function T(x){let _=[];if(x.shaderID?_.push(x.shaderID):(_.push(x.customVertexShaderID),_.push(x.customFragmentShaderID)),x.defines!==void 0)for(let R in x.defines)_.push(R),_.push(x.defines[R]);return x.isRawShaderMaterial===!1&&(S(_,x),b(_,x),_.push(n.outputColorSpace)),_.push(x.customProgramCacheKey),_.join()}function S(x,_){x.push(_.precision),x.push(_.outputColorSpace),x.push(_.envMapMode),x.push(_.envMapCubeUVHeight),x.push(_.mapUv),x.push(_.alphaMapUv),x.push(_.lightMapUv),x.push(_.aoMapUv),x.push(_.bumpMapUv),x.push(_.normalMapUv),x.push(_.displacementMapUv),x.push(_.emissiveMapUv),x.push(_.metalnessMapUv),x.push(_.roughnessMapUv),x.push(_.anisotropyMapUv),x.push(_.clearcoatMapUv),x.push(_.clearcoatNormalMapUv),x.push(_.clearcoatRoughnessMapUv),x.push(_.iridescenceMapUv),x.push(_.iridescenceThicknessMapUv),x.push(_.sheenColorMapUv),x.push(_.sheenRoughnessMapUv),x.push(_.specularMapUv),x.push(_.specularColorMapUv),x.push(_.specularIntensityMapUv),x.push(_.transmissionMapUv),x.push(_.thicknessMapUv),x.push(_.combine),x.push(_.fogExp2),x.push(_.sizeAttenuation),x.push(_.morphTargetsCount),x.push(_.morphAttributeCount),x.push(_.numDirLights),x.push(_.numPointLights),x.push(_.numSpotLights),x.push(_.numSpotLightMaps),x.push(_.numHemiLights),x.push(_.numRectAreaLights),x.push(_.numDirLightShadows),x.push(_.numPointLightShadows),x.push(_.numSpotLightShadows),x.push(_.numSpotLightShadowsWithMaps),x.push(_.numLightProbes),x.push(_.shadowMapType),x.push(_.toneMapping),x.push(_.numClippingPlanes),x.push(_.numClipIntersection),x.push(_.depthPacking)}function b(x,_){a.disableAll(),_.supportsVertexTextures&&a.enable(0),_.instancing&&a.enable(1),_.instancingColor&&a.enable(2),_.instancingMorph&&a.enable(3),_.matcap&&a.enable(4),_.envMap&&a.enable(5),_.normalMapObjectSpace&&a.enable(6),_.normalMapTangentSpace&&a.enable(7),_.clearcoat&&a.enable(8),_.iridescence&&a.enable(9),_.alphaTest&&a.enable(10),_.vertexColors&&a.enable(11),_.vertexAlphas&&a.enable(12),_.vertexUv1s&&a.enable(13),_.vertexUv2s&&a.enable(14),_.vertexUv3s&&a.enable(15),_.vertexTangents&&a.enable(16),_.anisotropy&&a.enable(17),_.alphaHash&&a.enable(18),_.batching&&a.enable(19),_.dispersion&&a.enable(20),_.batchingColor&&a.enable(21),x.push(a.mask),a.disableAll(),_.fog&&a.enable(0),_.useFog&&a.enable(1),_.flatShading&&a.enable(2),_.logarithmicDepthBuffer&&a.enable(3),_.reverseDepthBuffer&&a.enable(4),_.skinning&&a.enable(5),_.morphTargets&&a.enable(6),_.morphNormals&&a.enable(7),_.morphColors&&a.enable(8),_.premultipliedAlpha&&a.enable(9),_.shadowMapEnabled&&a.enable(10),_.doubleSided&&a.enable(11),_.flipSided&&a.enable(12),_.useDepthPacking&&a.enable(13),_.dithering&&a.enable(14),_.transmission&&a.enable(15),_.sheen&&a.enable(16),_.opaque&&a.enable(17),_.pointsUvs&&a.enable(18),_.decodeVideoTexture&&a.enable(19),_.alphaToCoverage&&a.enable(20),x.push(a.mask)}function A(x){let _=v[x.type],R;if(_){let C=pi[_];R=M1.clone(C.uniforms)}else R=x.uniforms;return R}function M(x,_){let R;for(let C=0,P=h.length;C<P;C++){let O=h[C];if(O.cacheKey===_){R=O,++R.usedTimes;break}}return R===void 0&&(R=new Lg(n,_,x,r),h.push(R)),R}function y(x){if(--x.usedTimes===0){let _=h.indexOf(x);h[_]=h[h.length-1],h.pop(),x.destroy()}}function w(x){l.remove(x)}function E(){l.dispose()}return{getParameters:m,getProgramCacheKey:T,getUniforms:A,acquireProgram:M,releaseProgram:y,releaseShaderCache:w,programs:h,dispose:E}}function Dg(){let n=new WeakMap;function e(o){return n.has(o)}function t(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function Ug(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function Yd(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Jd(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function o(d,p,f,g,v,u){let m=n[e];return m===void 0?(m={id:d.id,object:d,geometry:p,material:f,groupOrder:g,renderOrder:d.renderOrder,z:v,group:u},n[e]=m):(m.id=d.id,m.object=d,m.geometry=p,m.material=f,m.groupOrder=g,m.renderOrder=d.renderOrder,m.z=v,m.group=u),e++,m}function a(d,p,f,g,v,u){let m=o(d,p,f,g,v,u);f.transmission>0?i.push(m):f.transparent===!0?s.push(m):t.push(m)}function l(d,p,f,g,v,u){let m=o(d,p,f,g,v,u);f.transmission>0?i.unshift(m):f.transparent===!0?s.unshift(m):t.unshift(m)}function c(d,p){t.length>1&&t.sort(d||Ug),i.length>1&&i.sort(p||Yd),s.length>1&&s.sort(p||Yd)}function h(){for(let d=e,p=n.length;d<p;d++){let f=n[d];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function Ng(){let n=new WeakMap;function e(i,s){let r=n.get(i),o;return r===void 0?(o=new Jd,n.set(i,[o])):s>=r.length?(o=new Jd,r.push(o)):o=r[s],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function kg(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new W,color:new tt};break;case"SpotLight":t={position:new W,direction:new W,color:new tt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new W,color:new tt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new W,skyColor:new tt,groundColor:new tt};break;case"RectAreaLight":t={color:new tt,position:new W,halfWidth:new W,halfHeight:new W};break}return n[e.id]=t,t}}}function Og(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ze};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ze};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ze,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var Fg=0;function Bg(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function zg(n){let e=new kg,t=Og(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new W);let s=new W,r=new Ut,o=new Ut;function a(c){let h=0,d=0,p=0;for(let E=0;E<9;E++)i.probe[E].set(0,0,0);let f=0,g=0,v=0,u=0,m=0,T=0,S=0,b=0,A=0,M=0,y=0;c.sort(Bg);for(let E=0,x=c.length;E<x;E++){let _=c[E],R=_.color,C=_.intensity,P=_.distance,O=_.shadow&&_.shadow.map?_.shadow.map.texture:null;if(_.isAmbientLight)h+=R.r*C,d+=R.g*C,p+=R.b*C;else if(_.isLightProbe){for(let N=0;N<9;N++)i.probe[N].addScaledVector(_.sh.coefficients[N],C);y++}else if(_.isDirectionalLight){let N=e.get(_);if(N.color.copy(_.color).multiplyScalar(_.intensity),_.castShadow){let Q=_.shadow,F=t.get(_);F.shadowIntensity=Q.intensity,F.shadowBias=Q.bias,F.shadowNormalBias=Q.normalBias,F.shadowRadius=Q.radius,F.shadowMapSize=Q.mapSize,i.directionalShadow[f]=F,i.directionalShadowMap[f]=O,i.directionalShadowMatrix[f]=_.shadow.matrix,T++}i.directional[f]=N,f++}else if(_.isSpotLight){let N=e.get(_);N.position.setFromMatrixPosition(_.matrixWorld),N.color.copy(R).multiplyScalar(C),N.distance=P,N.coneCos=Math.cos(_.angle),N.penumbraCos=Math.cos(_.angle*(1-_.penumbra)),N.decay=_.decay,i.spot[v]=N;let Q=_.shadow;if(_.map&&(i.spotLightMap[A]=_.map,A++,Q.updateMatrices(_),_.castShadow&&M++),i.spotLightMatrix[v]=Q.matrix,_.castShadow){let F=t.get(_);F.shadowIntensity=Q.intensity,F.shadowBias=Q.bias,F.shadowNormalBias=Q.normalBias,F.shadowRadius=Q.radius,F.shadowMapSize=Q.mapSize,i.spotShadow[v]=F,i.spotShadowMap[v]=O,b++}v++}else if(_.isRectAreaLight){let N=e.get(_);N.color.copy(R).multiplyScalar(C),N.halfWidth.set(_.width*.5,0,0),N.halfHeight.set(0,_.height*.5,0),i.rectArea[u]=N,u++}else if(_.isPointLight){let N=e.get(_);if(N.color.copy(_.color).multiplyScalar(_.intensity),N.distance=_.distance,N.decay=_.decay,_.castShadow){let Q=_.shadow,F=t.get(_);F.shadowIntensity=Q.intensity,F.shadowBias=Q.bias,F.shadowNormalBias=Q.normalBias,F.shadowRadius=Q.radius,F.shadowMapSize=Q.mapSize,F.shadowCameraNear=Q.camera.near,F.shadowCameraFar=Q.camera.far,i.pointShadow[g]=F,i.pointShadowMap[g]=O,i.pointShadowMatrix[g]=_.shadow.matrix,S++}i.point[g]=N,g++}else if(_.isHemisphereLight){let N=e.get(_);N.skyColor.copy(_.color).multiplyScalar(C),N.groundColor.copy(_.groundColor).multiplyScalar(C),i.hemi[m]=N,m++}}u>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Ee.LTC_FLOAT_1,i.rectAreaLTC2=Ee.LTC_FLOAT_2):(i.rectAreaLTC1=Ee.LTC_HALF_1,i.rectAreaLTC2=Ee.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=d,i.ambient[2]=p;let w=i.hash;(w.directionalLength!==f||w.pointLength!==g||w.spotLength!==v||w.rectAreaLength!==u||w.hemiLength!==m||w.numDirectionalShadows!==T||w.numPointShadows!==S||w.numSpotShadows!==b||w.numSpotMaps!==A||w.numLightProbes!==y)&&(i.directional.length=f,i.spot.length=v,i.rectArea.length=u,i.point.length=g,i.hemi.length=m,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.pointShadow.length=S,i.pointShadowMap.length=S,i.spotShadow.length=b,i.spotShadowMap.length=b,i.directionalShadowMatrix.length=T,i.pointShadowMatrix.length=S,i.spotLightMatrix.length=b+A-M,i.spotLightMap.length=A,i.numSpotLightShadowsWithMaps=M,i.numLightProbes=y,w.directionalLength=f,w.pointLength=g,w.spotLength=v,w.rectAreaLength=u,w.hemiLength=m,w.numDirectionalShadows=T,w.numPointShadows=S,w.numSpotShadows=b,w.numSpotMaps=A,w.numLightProbes=y,i.version=Fg++)}function l(c,h){let d=0,p=0,f=0,g=0,v=0,u=h.matrixWorldInverse;for(let m=0,T=c.length;m<T;m++){let S=c[m];if(S.isDirectionalLight){let b=i.directional[d];b.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(u),d++}else if(S.isSpotLight){let b=i.spot[f];b.position.setFromMatrixPosition(S.matrixWorld),b.position.applyMatrix4(u),b.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(u),f++}else if(S.isRectAreaLight){let b=i.rectArea[g];b.position.setFromMatrixPosition(S.matrixWorld),b.position.applyMatrix4(u),o.identity(),r.copy(S.matrixWorld),r.premultiply(u),o.extractRotation(r),b.halfWidth.set(S.width*.5,0,0),b.halfHeight.set(0,S.height*.5,0),b.halfWidth.applyMatrix4(o),b.halfHeight.applyMatrix4(o),g++}else if(S.isPointLight){let b=i.point[p];b.position.setFromMatrixPosition(S.matrixWorld),b.position.applyMatrix4(u),p++}else if(S.isHemisphereLight){let b=i.hemi[v];b.direction.setFromMatrixPosition(S.matrixWorld),b.direction.transformDirection(u),v++}}}return{setup:a,setupView:l,state:i}}function Kd(n){let e=new zg(n),t=[],i=[];function s(h){c.camera=h,t.length=0,i.length=0}function r(h){t.push(h)}function o(h){i.push(h)}function a(){e.setup(t)}function l(h){e.setupView(t,h)}let c={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function Vg(n){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new Kd(n),e.set(s,[a])):r>=o.length?(a=new Kd(n),o.push(a)):a=o[r],a}function i(){e=new WeakMap}return{get:t,dispose:i}}var Tc=class extends Ss{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ip,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Ac=class extends Ss{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},Hg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Gg=`uniform sampler2D shadow_pass;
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
}`;function Wg(n,e,t){let i=new ta,s=new ze,r=new ze,o=new Lt,a=new Tc({depthPacking:Dp}),l=new Ac,c={},h=t.maxTextureSize,d={[mi]:bn,[bn]:mi,[hn]:hn},p=new Qn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ze},radius:{value:4}},vertexShader:Hg,fragmentShader:Gg}),f=p.clone();f.defines.HORIZONTAL_PASS=1;let g=new Vt;g.setAttribute("position",new qt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new zt(g,p),u=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=af;let m=this.type;this.render=function(M,y,w){if(u.enabled===!1||u.autoUpdate===!1&&u.needsUpdate===!1||M.length===0)return;let E=n.getRenderTarget(),x=n.getActiveCubeFace(),_=n.getActiveMipmapLevel(),R=n.state;R.setBlending($i),R.buffers.color.setClear(1,1,1,1),R.buffers.depth.setTest(!0),R.setScissorTest(!1);let C=m!==Pi&&this.type===Pi,P=m===Pi&&this.type!==Pi;for(let O=0,N=M.length;O<N;O++){let Q=M[O],F=Q.shadow;if(F===void 0){console.warn("THREE.WebGLShadowMap:",Q,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;s.copy(F.mapSize);let oe=F.getFrameExtents();if(s.multiply(oe),r.copy(F.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/oe.x),s.x=r.x*oe.x,F.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/oe.y),s.y=r.y*oe.y,F.mapSize.y=r.y)),F.map===null||C===!0||P===!0){let re=this.type!==Pi?{minFilter:Nn,magFilter:Nn}:{};F.map!==null&&F.map.dispose(),F.map=new ai(s.x,s.y,re),F.map.texture.name=Q.name+".shadowMap",F.camera.updateProjectionMatrix()}n.setRenderTarget(F.map),n.clear();let le=F.getViewportCount();for(let re=0;re<le;re++){let ue=F.getViewport(re);o.set(r.x*ue.x,r.y*ue.y,r.x*ue.z,r.y*ue.w),R.viewport(o),F.updateMatrices(Q,re),i=F.getFrustum(),b(y,w,F.camera,Q,this.type)}F.isPointLightShadow!==!0&&this.type===Pi&&T(F,w),F.needsUpdate=!1}m=this.type,u.needsUpdate=!1,n.setRenderTarget(E,x,_)};function T(M,y){let w=e.update(v);p.defines.VSM_SAMPLES!==M.blurSamples&&(p.defines.VSM_SAMPLES=M.blurSamples,f.defines.VSM_SAMPLES=M.blurSamples,p.needsUpdate=!0,f.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new ai(s.x,s.y)),p.uniforms.shadow_pass.value=M.map.texture,p.uniforms.resolution.value=M.mapSize,p.uniforms.radius.value=M.radius,n.setRenderTarget(M.mapPass),n.clear(),n.renderBufferDirect(y,null,w,p,v,null),f.uniforms.shadow_pass.value=M.mapPass.texture,f.uniforms.resolution.value=M.mapSize,f.uniforms.radius.value=M.radius,n.setRenderTarget(M.map),n.clear(),n.renderBufferDirect(y,null,w,f,v,null)}function S(M,y,w,E){let x=null,_=w.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(_!==void 0)x=_;else if(x=w.isPointLight===!0?l:a,n.localClippingEnabled&&y.clipShadows===!0&&Array.isArray(y.clippingPlanes)&&y.clippingPlanes.length!==0||y.displacementMap&&y.displacementScale!==0||y.alphaMap&&y.alphaTest>0||y.map&&y.alphaTest>0){let R=x.uuid,C=y.uuid,P=c[R];P===void 0&&(P={},c[R]=P);let O=P[C];O===void 0&&(O=x.clone(),P[C]=O,y.addEventListener("dispose",A)),x=O}if(x.visible=y.visible,x.wireframe=y.wireframe,E===Pi?x.side=y.shadowSide!==null?y.shadowSide:y.side:x.side=y.shadowSide!==null?y.shadowSide:d[y.side],x.alphaMap=y.alphaMap,x.alphaTest=y.alphaTest,x.map=y.map,x.clipShadows=y.clipShadows,x.clippingPlanes=y.clippingPlanes,x.clipIntersection=y.clipIntersection,x.displacementMap=y.displacementMap,x.displacementScale=y.displacementScale,x.displacementBias=y.displacementBias,x.wireframeLinewidth=y.wireframeLinewidth,x.linewidth=y.linewidth,w.isPointLight===!0&&x.isMeshDistanceMaterial===!0){let R=n.properties.get(x);R.light=w}return x}function b(M,y,w,E,x){if(M.visible===!1)return;if(M.layers.test(y.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&x===Pi)&&(!M.frustumCulled||i.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,M.matrixWorld);let C=e.update(M),P=M.material;if(Array.isArray(P)){let O=C.groups;for(let N=0,Q=O.length;N<Q;N++){let F=O[N],oe=P[F.materialIndex];if(oe&&oe.visible){let le=S(M,oe,E,x);M.onBeforeShadow(n,M,y,w,C,le,F),n.renderBufferDirect(w,null,C,le,M,F),M.onAfterShadow(n,M,y,w,C,le,F)}}}else if(P.visible){let O=S(M,P,E,x);M.onBeforeShadow(n,M,y,w,C,O,null),n.renderBufferDirect(w,null,C,O,M,null),M.onAfterShadow(n,M,y,w,C,O,null)}}let R=M.children;for(let C=0,P=R.length;C<P;C++)b(R[C],y,w,E,x)}function A(M){M.target.removeEventListener("dispose",A);for(let w in c){let E=c[w],x=M.target.uuid;x in E&&(E[x].dispose(),delete E[x])}}}var Qg={[Pl]:Il,[Dl]:kl,[Ul]:Ol,[ur]:Nl,[Il]:Pl,[kl]:Dl,[Ol]:Ul,[Nl]:ur};function Xg(n){function e(){let B=!1,xe=new Lt,Z=null,j=new Lt(0,0,0,0);return{setMask:function(ce){Z!==ce&&!B&&(n.colorMask(ce,ce,ce,ce),Z=ce)},setLocked:function(ce){B=ce},setClear:function(ce,ve,Ge,nt,lt){lt===!0&&(ce*=nt,ve*=nt,Ge*=nt),xe.set(ce,ve,Ge,nt),j.equals(xe)===!1&&(n.clearColor(ce,ve,Ge,nt),j.copy(xe))},reset:function(){B=!1,Z=null,j.set(-1,0,0,0)}}}function t(){let B=!1,xe=!1,Z=null,j=null,ce=null;return{setReversed:function(ve){xe=ve},setTest:function(ve){ve?ye(n.DEPTH_TEST):fe(n.DEPTH_TEST)},setMask:function(ve){Z!==ve&&!B&&(n.depthMask(ve),Z=ve)},setFunc:function(ve){if(xe&&(ve=Qg[ve]),j!==ve){switch(ve){case Pl:n.depthFunc(n.NEVER);break;case Il:n.depthFunc(n.ALWAYS);break;case Dl:n.depthFunc(n.LESS);break;case ur:n.depthFunc(n.LEQUAL);break;case Ul:n.depthFunc(n.EQUAL);break;case Nl:n.depthFunc(n.GEQUAL);break;case kl:n.depthFunc(n.GREATER);break;case Ol:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}j=ve}},setLocked:function(ve){B=ve},setClear:function(ve){ce!==ve&&(n.clearDepth(ve),ce=ve)},reset:function(){B=!1,Z=null,j=null,ce=null}}}function i(){let B=!1,xe=null,Z=null,j=null,ce=null,ve=null,Ge=null,nt=null,lt=null;return{setTest:function(We){B||(We?ye(n.STENCIL_TEST):fe(n.STENCIL_TEST))},setMask:function(We){xe!==We&&!B&&(n.stencilMask(We),xe=We)},setFunc:function(We,it,Mt){(Z!==We||j!==it||ce!==Mt)&&(n.stencilFunc(We,it,Mt),Z=We,j=it,ce=Mt)},setOp:function(We,it,Mt){(ve!==We||Ge!==it||nt!==Mt)&&(n.stencilOp(We,it,Mt),ve=We,Ge=it,nt=Mt)},setLocked:function(We){B=We},setClear:function(We){lt!==We&&(n.clearStencil(We),lt=We)},reset:function(){B=!1,xe=null,Z=null,j=null,ce=null,ve=null,Ge=null,nt=null,lt=null}}}let s=new e,r=new t,o=new i,a=new WeakMap,l=new WeakMap,c={},h={},d=new WeakMap,p=[],f=null,g=!1,v=null,u=null,m=null,T=null,S=null,b=null,A=null,M=new tt(0,0,0),y=0,w=!1,E=null,x=null,_=null,R=null,C=null,P=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),O=!1,N=0,Q=n.getParameter(n.VERSION);Q.indexOf("WebGL")!==-1?(N=parseFloat(/^WebGL (\d)/.exec(Q)[1]),O=N>=1):Q.indexOf("OpenGL ES")!==-1&&(N=parseFloat(/^OpenGL ES (\d)/.exec(Q)[1]),O=N>=2);let F=null,oe={},le=n.getParameter(n.SCISSOR_BOX),re=n.getParameter(n.VIEWPORT),ue=new Lt().fromArray(le),be=new Lt().fromArray(re);function V(B,xe,Z,j){let ce=new Uint8Array(4),ve=n.createTexture();n.bindTexture(B,ve),n.texParameteri(B,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(B,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ge=0;Ge<Z;Ge++)B===n.TEXTURE_3D||B===n.TEXTURE_2D_ARRAY?n.texImage3D(xe,0,n.RGBA,1,1,j,0,n.RGBA,n.UNSIGNED_BYTE,ce):n.texImage2D(xe+Ge,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ce);return ve}let J={};J[n.TEXTURE_2D]=V(n.TEXTURE_2D,n.TEXTURE_2D,1),J[n.TEXTURE_CUBE_MAP]=V(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),J[n.TEXTURE_2D_ARRAY]=V(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),J[n.TEXTURE_3D]=V(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),r.setClear(1),o.setClear(0),ye(n.DEPTH_TEST),r.setFunc(ur),Le(!1),He(id),ye(n.CULL_FACE),z($i);function ye(B){c[B]!==!0&&(n.enable(B),c[B]=!0)}function fe(B){c[B]!==!1&&(n.disable(B),c[B]=!1)}function Ae(B,xe){return h[B]!==xe?(n.bindFramebuffer(B,xe),h[B]=xe,B===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=xe),B===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=xe),!0):!1}function ge(B,xe){let Z=p,j=!1;if(B){Z=d.get(xe),Z===void 0&&(Z=[],d.set(xe,Z));let ce=B.textures;if(Z.length!==ce.length||Z[0]!==n.COLOR_ATTACHMENT0){for(let ve=0,Ge=ce.length;ve<Ge;ve++)Z[ve]=n.COLOR_ATTACHMENT0+ve;Z.length=ce.length,j=!0}}else Z[0]!==n.BACK&&(Z[0]=n.BACK,j=!0);j&&n.drawBuffers(Z)}function Ue(B){return f!==B?(n.useProgram(B),f=B,!0):!1}let Ve={[xs]:n.FUNC_ADD,[op]:n.FUNC_SUBTRACT,[lp]:n.FUNC_REVERSE_SUBTRACT};Ve[cp]=n.MIN,Ve[hp]=n.MAX;let _e={[Kc]:n.ZERO,[jc]:n.ONE,[dp]:n.SRC_COLOR,[Rl]:n.SRC_ALPHA,[xp]:n.SRC_ALPHA_SATURATE,[mp]:n.DST_COLOR,[up]:n.DST_ALPHA,[fp]:n.ONE_MINUS_SRC_COLOR,[Ll]:n.ONE_MINUS_SRC_ALPHA,[gp]:n.ONE_MINUS_DST_COLOR,[pp]:n.ONE_MINUS_DST_ALPHA,[vp]:n.CONSTANT_COLOR,[yp]:n.ONE_MINUS_CONSTANT_COLOR,[bp]:n.CONSTANT_ALPHA,[_p]:n.ONE_MINUS_CONSTANT_ALPHA};function z(B,xe,Z,j,ce,ve,Ge,nt,lt,We){if(B===$i){g===!0&&(fe(n.BLEND),g=!1);return}if(g===!1&&(ye(n.BLEND),g=!0),B!==Jc){if(B!==v||We!==w){if((u!==xs||S!==xs)&&(n.blendEquation(n.FUNC_ADD),u=xs,S=xs),We)switch(B){case cr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case sd:n.blendFunc(n.ONE,n.ONE);break;case rd:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case ad:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",B);break}else switch(B){case cr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case sd:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case rd:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case ad:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",B);break}m=null,T=null,b=null,A=null,M.set(0,0,0),y=0,v=B,w=We}return}ce=ce||xe,ve=ve||Z,Ge=Ge||j,(xe!==u||ce!==S)&&(n.blendEquationSeparate(Ve[xe],Ve[ce]),u=xe,S=ce),(Z!==m||j!==T||ve!==b||Ge!==A)&&(n.blendFuncSeparate(_e[Z],_e[j],_e[ve],_e[Ge]),m=Z,T=j,b=ve,A=Ge),(nt.equals(M)===!1||lt!==y)&&(n.blendColor(nt.r,nt.g,nt.b,lt),M.copy(nt),y=lt),v=B,w=!1}function yt(B,xe){B.side===hn?fe(n.CULL_FACE):ye(n.CULL_FACE);let Z=B.side===bn;xe&&(Z=!Z),Le(Z),B.blending===cr&&B.transparent===!1?z($i):z(B.blending,B.blendEquation,B.blendSrc,B.blendDst,B.blendEquationAlpha,B.blendSrcAlpha,B.blendDstAlpha,B.blendColor,B.blendAlpha,B.premultipliedAlpha),r.setFunc(B.depthFunc),r.setTest(B.depthTest),r.setMask(B.depthWrite),s.setMask(B.colorWrite);let j=B.stencilWrite;o.setTest(j),j&&(o.setMask(B.stencilWriteMask),o.setFunc(B.stencilFunc,B.stencilRef,B.stencilFuncMask),o.setOp(B.stencilFail,B.stencilZFail,B.stencilZPass)),Ze(B.polygonOffset,B.polygonOffsetFactor,B.polygonOffsetUnits),B.alphaToCoverage===!0?ye(n.SAMPLE_ALPHA_TO_COVERAGE):fe(n.SAMPLE_ALPHA_TO_COVERAGE)}function Le(B){E!==B&&(B?n.frontFace(n.CW):n.frontFace(n.CCW),E=B)}function He(B){B!==sp?(ye(n.CULL_FACE),B!==x&&(B===id?n.cullFace(n.BACK):B===rp?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):fe(n.CULL_FACE),x=B}function Ce(B){B!==_&&(O&&n.lineWidth(B),_=B)}function Ze(B,xe,Z){B?(ye(n.POLYGON_OFFSET_FILL),(R!==xe||C!==Z)&&(n.polygonOffset(xe,Z),R=xe,C=Z)):fe(n.POLYGON_OFFSET_FILL)}function Oe(B){B?ye(n.SCISSOR_TEST):fe(n.SCISSOR_TEST)}function U(B){B===void 0&&(B=n.TEXTURE0+P-1),F!==B&&(n.activeTexture(B),F=B)}function L(B,xe,Z){Z===void 0&&(F===null?Z=n.TEXTURE0+P-1:Z=F);let j=oe[Z];j===void 0&&(j={type:void 0,texture:void 0},oe[Z]=j),(j.type!==B||j.texture!==xe)&&(F!==Z&&(n.activeTexture(Z),F=Z),n.bindTexture(B,xe||J[B]),j.type=B,j.texture=xe)}function K(){let B=oe[F];B!==void 0&&B.type!==void 0&&(n.bindTexture(B.type,null),B.type=void 0,B.texture=void 0)}function me(){try{n.compressedTexImage2D.apply(n,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function H(){try{n.compressedTexImage3D.apply(n,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function k(){try{n.texSubImage2D.apply(n,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function ie(){try{n.texSubImage3D.apply(n,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function $(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function se(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function D(){try{n.texStorage2D.apply(n,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function G(){try{n.texStorage3D.apply(n,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Y(){try{n.texImage2D.apply(n,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function ee(){try{n.texImage3D.apply(n,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function ae(B){ue.equals(B)===!1&&(n.scissor(B.x,B.y,B.z,B.w),ue.copy(B))}function he(B){be.equals(B)===!1&&(n.viewport(B.x,B.y,B.z,B.w),be.copy(B))}function we(B,xe){let Z=l.get(xe);Z===void 0&&(Z=new WeakMap,l.set(xe,Z));let j=Z.get(B);j===void 0&&(j=n.getUniformBlockIndex(xe,B.name),Z.set(B,j))}function Me(B,xe){let j=l.get(xe).get(B);a.get(xe)!==j&&(n.uniformBlockBinding(xe,j,B.__bindingPointIndex),a.set(xe,j))}function Pe(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),c={},F=null,oe={},h={},d=new WeakMap,p=[],f=null,g=!1,v=null,u=null,m=null,T=null,S=null,b=null,A=null,M=new tt(0,0,0),y=0,w=!1,E=null,x=null,_=null,R=null,C=null,ue.set(0,0,n.canvas.width,n.canvas.height),be.set(0,0,n.canvas.width,n.canvas.height),s.reset(),r.reset(),o.reset()}return{buffers:{color:s,depth:r,stencil:o},enable:ye,disable:fe,bindFramebuffer:Ae,drawBuffers:ge,useProgram:Ue,setBlending:z,setMaterial:yt,setFlipSided:Le,setCullFace:He,setLineWidth:Ce,setPolygonOffset:Ze,setScissorTest:Oe,activeTexture:U,bindTexture:L,unbindTexture:K,compressedTexImage2D:me,compressedTexImage3D:H,texImage2D:Y,texImage3D:ee,updateUBOMapping:we,uniformBlockBinding:Me,texStorage2D:D,texStorage3D:G,texSubImage2D:k,texSubImage3D:ie,compressedTexSubImage2D:$,compressedTexSubImage3D:se,scissor:ae,viewport:he,reset:Pe}}function jd(n,e,t,i){let s=qg(i);switch(t){case uf:return n*e;case mf:return n*e;case gf:return n*e*2;case xf:return n*e/s.components*s.byteLength;case ih:return n*e/s.components*s.byteLength;case vf:return n*e*2/s.components*s.byteLength;case sh:return n*e*2/s.components*s.byteLength;case pf:return n*e*3/s.components*s.byteLength;case Wn:return n*e*4/s.components*s.byteLength;case rh:return n*e*4/s.components*s.byteLength;case Xa:case qa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Za:case $a:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Hl:case Wl:return Math.max(n,16)*Math.max(e,8)/4;case Vl:case Gl:return Math.max(n,8)*Math.max(e,8)/2;case Ql:case Xl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case ql:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Zl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case $l:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Yl:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Jl:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Kl:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case jl:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case ec:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case tc:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case nc:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case ic:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case sc:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case rc:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case ac:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case oc:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Ya:case lc:case cc:return Math.ceil(n/4)*Math.ceil(e/4)*16;case yf:case hc:return Math.ceil(n/4)*Math.ceil(e/4)*8;case dc:case fc:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function qg(n){switch(n){case Ni:case hf:return{byteLength:1,components:1};case Jr:case df:case ia:return{byteLength:2,components:1};case th:case nh:return{byteLength:2,components:4};case Ms:case eh:case Di:return{byteLength:4,components:1};case ff:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}function Zg(n,e,t,i,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ze,h=new WeakMap,d,p=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(U,L){return f?new OffscreenCanvas(U,L):io("canvas")}function v(U,L,K){let me=1,H=Oe(U);if((H.width>K||H.height>K)&&(me=K/Math.max(H.width,H.height)),me<1)if(typeof HTMLImageElement<"u"&&U instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&U instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&U instanceof ImageBitmap||typeof VideoFrame<"u"&&U instanceof VideoFrame){let k=Math.floor(me*H.width),ie=Math.floor(me*H.height);d===void 0&&(d=g(k,ie));let $=L?g(k,ie):d;return $.width=k,$.height=ie,$.getContext("2d").drawImage(U,0,0,k,ie),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+H.width+"x"+H.height+") to ("+k+"x"+ie+")."),$}else return"data"in U&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+H.width+"x"+H.height+")."),U;return U}function u(U){return U.generateMipmaps&&U.minFilter!==Nn&&U.minFilter!==En}function m(U){n.generateMipmap(U)}function T(U,L,K,me,H=!1){if(U!==null){if(n[U]!==void 0)return n[U];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+U+"'")}let k=L;if(L===n.RED&&(K===n.FLOAT&&(k=n.R32F),K===n.HALF_FLOAT&&(k=n.R16F),K===n.UNSIGNED_BYTE&&(k=n.R8)),L===n.RED_INTEGER&&(K===n.UNSIGNED_BYTE&&(k=n.R8UI),K===n.UNSIGNED_SHORT&&(k=n.R16UI),K===n.UNSIGNED_INT&&(k=n.R32UI),K===n.BYTE&&(k=n.R8I),K===n.SHORT&&(k=n.R16I),K===n.INT&&(k=n.R32I)),L===n.RG&&(K===n.FLOAT&&(k=n.RG32F),K===n.HALF_FLOAT&&(k=n.RG16F),K===n.UNSIGNED_BYTE&&(k=n.RG8)),L===n.RG_INTEGER&&(K===n.UNSIGNED_BYTE&&(k=n.RG8UI),K===n.UNSIGNED_SHORT&&(k=n.RG16UI),K===n.UNSIGNED_INT&&(k=n.RG32UI),K===n.BYTE&&(k=n.RG8I),K===n.SHORT&&(k=n.RG16I),K===n.INT&&(k=n.RG32I)),L===n.RGB_INTEGER&&(K===n.UNSIGNED_BYTE&&(k=n.RGB8UI),K===n.UNSIGNED_SHORT&&(k=n.RGB16UI),K===n.UNSIGNED_INT&&(k=n.RGB32UI),K===n.BYTE&&(k=n.RGB8I),K===n.SHORT&&(k=n.RGB16I),K===n.INT&&(k=n.RGB32I)),L===n.RGBA_INTEGER&&(K===n.UNSIGNED_BYTE&&(k=n.RGBA8UI),K===n.UNSIGNED_SHORT&&(k=n.RGBA16UI),K===n.UNSIGNED_INT&&(k=n.RGBA32UI),K===n.BYTE&&(k=n.RGBA8I),K===n.SHORT&&(k=n.RGBA16I),K===n.INT&&(k=n.RGBA32I)),L===n.RGB&&K===n.UNSIGNED_INT_5_9_9_9_REV&&(k=n.RGB9_E5),L===n.RGBA){let ie=H?ja:xt.getTransfer(me);K===n.FLOAT&&(k=n.RGBA32F),K===n.HALF_FLOAT&&(k=n.RGBA16F),K===n.UNSIGNED_BYTE&&(k=ie===Et?n.SRGB8_ALPHA8:n.RGBA8),K===n.UNSIGNED_SHORT_4_4_4_4&&(k=n.RGBA4),K===n.UNSIGNED_SHORT_5_5_5_1&&(k=n.RGB5_A1)}return(k===n.R16F||k===n.R32F||k===n.RG16F||k===n.RG32F||k===n.RGBA16F||k===n.RGBA32F)&&e.get("EXT_color_buffer_float"),k}function S(U,L){let K;return U?L===null||L===Ms||L===gr?K=n.DEPTH24_STENCIL8:L===Di?K=n.DEPTH32F_STENCIL8:L===Jr&&(K=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):L===null||L===Ms||L===gr?K=n.DEPTH_COMPONENT24:L===Di?K=n.DEPTH_COMPONENT32F:L===Jr&&(K=n.DEPTH_COMPONENT16),K}function b(U,L){return u(U)===!0||U.isFramebufferTexture&&U.minFilter!==Nn&&U.minFilter!==En?Math.log2(Math.max(L.width,L.height))+1:U.mipmaps!==void 0&&U.mipmaps.length>0?U.mipmaps.length:U.isCompressedTexture&&Array.isArray(U.image)?L.mipmaps.length:1}function A(U){let L=U.target;L.removeEventListener("dispose",A),y(L),L.isVideoTexture&&h.delete(L)}function M(U){let L=U.target;L.removeEventListener("dispose",M),E(L)}function y(U){let L=i.get(U);if(L.__webglInit===void 0)return;let K=U.source,me=p.get(K);if(me){let H=me[L.__cacheKey];H.usedTimes--,H.usedTimes===0&&w(U),Object.keys(me).length===0&&p.delete(K)}i.remove(U)}function w(U){let L=i.get(U);n.deleteTexture(L.__webglTexture);let K=U.source,me=p.get(K);delete me[L.__cacheKey],o.memory.textures--}function E(U){let L=i.get(U);if(U.depthTexture&&U.depthTexture.dispose(),U.isWebGLCubeRenderTarget)for(let me=0;me<6;me++){if(Array.isArray(L.__webglFramebuffer[me]))for(let H=0;H<L.__webglFramebuffer[me].length;H++)n.deleteFramebuffer(L.__webglFramebuffer[me][H]);else n.deleteFramebuffer(L.__webglFramebuffer[me]);L.__webglDepthbuffer&&n.deleteRenderbuffer(L.__webglDepthbuffer[me])}else{if(Array.isArray(L.__webglFramebuffer))for(let me=0;me<L.__webglFramebuffer.length;me++)n.deleteFramebuffer(L.__webglFramebuffer[me]);else n.deleteFramebuffer(L.__webglFramebuffer);if(L.__webglDepthbuffer&&n.deleteRenderbuffer(L.__webglDepthbuffer),L.__webglMultisampledFramebuffer&&n.deleteFramebuffer(L.__webglMultisampledFramebuffer),L.__webglColorRenderbuffer)for(let me=0;me<L.__webglColorRenderbuffer.length;me++)L.__webglColorRenderbuffer[me]&&n.deleteRenderbuffer(L.__webglColorRenderbuffer[me]);L.__webglDepthRenderbuffer&&n.deleteRenderbuffer(L.__webglDepthRenderbuffer)}let K=U.textures;for(let me=0,H=K.length;me<H;me++){let k=i.get(K[me]);k.__webglTexture&&(n.deleteTexture(k.__webglTexture),o.memory.textures--),i.remove(K[me])}i.remove(U)}let x=0;function _(){x=0}function R(){let U=x;return U>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+U+" texture units while this GPU supports only "+s.maxTextures),x+=1,U}function C(U){let L=[];return L.push(U.wrapS),L.push(U.wrapT),L.push(U.wrapR||0),L.push(U.magFilter),L.push(U.minFilter),L.push(U.anisotropy),L.push(U.internalFormat),L.push(U.format),L.push(U.type),L.push(U.generateMipmaps),L.push(U.premultiplyAlpha),L.push(U.flipY),L.push(U.unpackAlignment),L.push(U.colorSpace),L.join()}function P(U,L){let K=i.get(U);if(U.isVideoTexture&&Ce(U),U.isRenderTargetTexture===!1&&U.version>0&&K.__version!==U.version){let me=U.image;if(me===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(me.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{be(K,U,L);return}}t.bindTexture(n.TEXTURE_2D,K.__webglTexture,n.TEXTURE0+L)}function O(U,L){let K=i.get(U);if(U.version>0&&K.__version!==U.version){be(K,U,L);return}t.bindTexture(n.TEXTURE_2D_ARRAY,K.__webglTexture,n.TEXTURE0+L)}function N(U,L){let K=i.get(U);if(U.version>0&&K.__version!==U.version){be(K,U,L);return}t.bindTexture(n.TEXTURE_3D,K.__webglTexture,n.TEXTURE0+L)}function Q(U,L){let K=i.get(U);if(U.version>0&&K.__version!==U.version){V(K,U,L);return}t.bindTexture(n.TEXTURE_CUBE_MAP,K.__webglTexture,n.TEXTURE0+L)}let F={[Yr]:n.REPEAT,[bs]:n.CLAMP_TO_EDGE,[zl]:n.MIRRORED_REPEAT},oe={[Nn]:n.NEAREST,[Pp]:n.NEAREST_MIPMAP_NEAREST,[wa]:n.NEAREST_MIPMAP_LINEAR,[En]:n.LINEAR,[Yo]:n.LINEAR_MIPMAP_NEAREST,[_s]:n.LINEAR_MIPMAP_LINEAR},le={[Np]:n.NEVER,[Vp]:n.ALWAYS,[kp]:n.LESS,[_f]:n.LEQUAL,[Op]:n.EQUAL,[zp]:n.GEQUAL,[Fp]:n.GREATER,[Bp]:n.NOTEQUAL};function re(U,L){if(L.type===Di&&e.has("OES_texture_float_linear")===!1&&(L.magFilter===En||L.magFilter===Yo||L.magFilter===wa||L.magFilter===_s||L.minFilter===En||L.minFilter===Yo||L.minFilter===wa||L.minFilter===_s)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(U,n.TEXTURE_WRAP_S,F[L.wrapS]),n.texParameteri(U,n.TEXTURE_WRAP_T,F[L.wrapT]),(U===n.TEXTURE_3D||U===n.TEXTURE_2D_ARRAY)&&n.texParameteri(U,n.TEXTURE_WRAP_R,F[L.wrapR]),n.texParameteri(U,n.TEXTURE_MAG_FILTER,oe[L.magFilter]),n.texParameteri(U,n.TEXTURE_MIN_FILTER,oe[L.minFilter]),L.compareFunction&&(n.texParameteri(U,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(U,n.TEXTURE_COMPARE_FUNC,le[L.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(L.magFilter===Nn||L.minFilter!==wa&&L.minFilter!==_s||L.type===Di&&e.has("OES_texture_float_linear")===!1)return;if(L.anisotropy>1||i.get(L).__currentAnisotropy){let K=e.get("EXT_texture_filter_anisotropic");n.texParameterf(U,K.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(L.anisotropy,s.getMaxAnisotropy())),i.get(L).__currentAnisotropy=L.anisotropy}}}function ue(U,L){let K=!1;U.__webglInit===void 0&&(U.__webglInit=!0,L.addEventListener("dispose",A));let me=L.source,H=p.get(me);H===void 0&&(H={},p.set(me,H));let k=C(L);if(k!==U.__cacheKey){H[k]===void 0&&(H[k]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,K=!0),H[k].usedTimes++;let ie=H[U.__cacheKey];ie!==void 0&&(H[U.__cacheKey].usedTimes--,ie.usedTimes===0&&w(L)),U.__cacheKey=k,U.__webglTexture=H[k].texture}return K}function be(U,L,K){let me=n.TEXTURE_2D;(L.isDataArrayTexture||L.isCompressedArrayTexture)&&(me=n.TEXTURE_2D_ARRAY),L.isData3DTexture&&(me=n.TEXTURE_3D);let H=ue(U,L),k=L.source;t.bindTexture(me,U.__webglTexture,n.TEXTURE0+K);let ie=i.get(k);if(k.version!==ie.__version||H===!0){t.activeTexture(n.TEXTURE0+K);let $=xt.getPrimaries(xt.workingColorSpace),se=L.colorSpace===Zi?null:xt.getPrimaries(L.colorSpace),D=L.colorSpace===Zi||$===se?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,L.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,L.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,L.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,D);let G=v(L.image,!1,s.maxTextureSize);G=Ze(L,G);let Y=r.convert(L.format,L.colorSpace),ee=r.convert(L.type),ae=T(L.internalFormat,Y,ee,L.colorSpace,L.isVideoTexture);re(me,L);let he,we=L.mipmaps,Me=L.isVideoTexture!==!0,Pe=ie.__version===void 0||H===!0,B=k.dataReady,xe=b(L,G);if(L.isDepthTexture)ae=S(L.format===xr,L.type),Pe&&(Me?t.texStorage2D(n.TEXTURE_2D,1,ae,G.width,G.height):t.texImage2D(n.TEXTURE_2D,0,ae,G.width,G.height,0,Y,ee,null));else if(L.isDataTexture)if(we.length>0){Me&&Pe&&t.texStorage2D(n.TEXTURE_2D,xe,ae,we[0].width,we[0].height);for(let Z=0,j=we.length;Z<j;Z++)he=we[Z],Me?B&&t.texSubImage2D(n.TEXTURE_2D,Z,0,0,he.width,he.height,Y,ee,he.data):t.texImage2D(n.TEXTURE_2D,Z,ae,he.width,he.height,0,Y,ee,he.data);L.generateMipmaps=!1}else Me?(Pe&&t.texStorage2D(n.TEXTURE_2D,xe,ae,G.width,G.height),B&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,G.width,G.height,Y,ee,G.data)):t.texImage2D(n.TEXTURE_2D,0,ae,G.width,G.height,0,Y,ee,G.data);else if(L.isCompressedTexture)if(L.isCompressedArrayTexture){Me&&Pe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,xe,ae,we[0].width,we[0].height,G.depth);for(let Z=0,j=we.length;Z<j;Z++)if(he=we[Z],L.format!==Wn)if(Y!==null)if(Me){if(B)if(L.layerUpdates.size>0){let ce=jd(he.width,he.height,L.format,L.type);for(let ve of L.layerUpdates){let Ge=he.data.subarray(ve*ce/he.data.BYTES_PER_ELEMENT,(ve+1)*ce/he.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Z,0,0,ve,he.width,he.height,1,Y,Ge,0,0)}L.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Z,0,0,0,he.width,he.height,G.depth,Y,he.data,0,0)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,Z,ae,he.width,he.height,G.depth,0,he.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Me?B&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,Z,0,0,0,he.width,he.height,G.depth,Y,ee,he.data):t.texImage3D(n.TEXTURE_2D_ARRAY,Z,ae,he.width,he.height,G.depth,0,Y,ee,he.data)}else{Me&&Pe&&t.texStorage2D(n.TEXTURE_2D,xe,ae,we[0].width,we[0].height);for(let Z=0,j=we.length;Z<j;Z++)he=we[Z],L.format!==Wn?Y!==null?Me?B&&t.compressedTexSubImage2D(n.TEXTURE_2D,Z,0,0,he.width,he.height,Y,he.data):t.compressedTexImage2D(n.TEXTURE_2D,Z,ae,he.width,he.height,0,he.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Me?B&&t.texSubImage2D(n.TEXTURE_2D,Z,0,0,he.width,he.height,Y,ee,he.data):t.texImage2D(n.TEXTURE_2D,Z,ae,he.width,he.height,0,Y,ee,he.data)}else if(L.isDataArrayTexture)if(Me){if(Pe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,xe,ae,G.width,G.height,G.depth),B)if(L.layerUpdates.size>0){let Z=jd(G.width,G.height,L.format,L.type);for(let j of L.layerUpdates){let ce=G.data.subarray(j*Z/G.data.BYTES_PER_ELEMENT,(j+1)*Z/G.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,j,G.width,G.height,1,Y,ee,ce)}L.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,G.width,G.height,G.depth,Y,ee,G.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,ae,G.width,G.height,G.depth,0,Y,ee,G.data);else if(L.isData3DTexture)Me?(Pe&&t.texStorage3D(n.TEXTURE_3D,xe,ae,G.width,G.height,G.depth),B&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,G.width,G.height,G.depth,Y,ee,G.data)):t.texImage3D(n.TEXTURE_3D,0,ae,G.width,G.height,G.depth,0,Y,ee,G.data);else if(L.isFramebufferTexture){if(Pe)if(Me)t.texStorage2D(n.TEXTURE_2D,xe,ae,G.width,G.height);else{let Z=G.width,j=G.height;for(let ce=0;ce<xe;ce++)t.texImage2D(n.TEXTURE_2D,ce,ae,Z,j,0,Y,ee,null),Z>>=1,j>>=1}}else if(we.length>0){if(Me&&Pe){let Z=Oe(we[0]);t.texStorage2D(n.TEXTURE_2D,xe,ae,Z.width,Z.height)}for(let Z=0,j=we.length;Z<j;Z++)he=we[Z],Me?B&&t.texSubImage2D(n.TEXTURE_2D,Z,0,0,Y,ee,he):t.texImage2D(n.TEXTURE_2D,Z,ae,Y,ee,he);L.generateMipmaps=!1}else if(Me){if(Pe){let Z=Oe(G);t.texStorage2D(n.TEXTURE_2D,xe,ae,Z.width,Z.height)}B&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,Y,ee,G)}else t.texImage2D(n.TEXTURE_2D,0,ae,Y,ee,G);u(L)&&m(me),ie.__version=k.version,L.onUpdate&&L.onUpdate(L)}U.__version=L.version}function V(U,L,K){if(L.image.length!==6)return;let me=ue(U,L),H=L.source;t.bindTexture(n.TEXTURE_CUBE_MAP,U.__webglTexture,n.TEXTURE0+K);let k=i.get(H);if(H.version!==k.__version||me===!0){t.activeTexture(n.TEXTURE0+K);let ie=xt.getPrimaries(xt.workingColorSpace),$=L.colorSpace===Zi?null:xt.getPrimaries(L.colorSpace),se=L.colorSpace===Zi||ie===$?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,L.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,L.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,L.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,se);let D=L.isCompressedTexture||L.image[0].isCompressedTexture,G=L.image[0]&&L.image[0].isDataTexture,Y=[];for(let j=0;j<6;j++)!D&&!G?Y[j]=v(L.image[j],!0,s.maxCubemapSize):Y[j]=G?L.image[j].image:L.image[j],Y[j]=Ze(L,Y[j]);let ee=Y[0],ae=r.convert(L.format,L.colorSpace),he=r.convert(L.type),we=T(L.internalFormat,ae,he,L.colorSpace),Me=L.isVideoTexture!==!0,Pe=k.__version===void 0||me===!0,B=H.dataReady,xe=b(L,ee);re(n.TEXTURE_CUBE_MAP,L);let Z;if(D){Me&&Pe&&t.texStorage2D(n.TEXTURE_CUBE_MAP,xe,we,ee.width,ee.height);for(let j=0;j<6;j++){Z=Y[j].mipmaps;for(let ce=0;ce<Z.length;ce++){let ve=Z[ce];L.format!==Wn?ae!==null?Me?B&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ce,0,0,ve.width,ve.height,ae,ve.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ce,we,ve.width,ve.height,0,ve.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Me?B&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ce,0,0,ve.width,ve.height,ae,he,ve.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ce,we,ve.width,ve.height,0,ae,he,ve.data)}}}else{if(Z=L.mipmaps,Me&&Pe){Z.length>0&&xe++;let j=Oe(Y[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,xe,we,j.width,j.height)}for(let j=0;j<6;j++)if(G){Me?B&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,Y[j].width,Y[j].height,ae,he,Y[j].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,we,Y[j].width,Y[j].height,0,ae,he,Y[j].data);for(let ce=0;ce<Z.length;ce++){let Ge=Z[ce].image[j].image;Me?B&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ce+1,0,0,Ge.width,Ge.height,ae,he,Ge.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ce+1,we,Ge.width,Ge.height,0,ae,he,Ge.data)}}else{Me?B&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,ae,he,Y[j]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,we,ae,he,Y[j]);for(let ce=0;ce<Z.length;ce++){let ve=Z[ce];Me?B&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ce+1,0,0,ae,he,ve.image[j]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ce+1,we,ae,he,ve.image[j])}}}u(L)&&m(n.TEXTURE_CUBE_MAP),k.__version=H.version,L.onUpdate&&L.onUpdate(L)}U.__version=L.version}function J(U,L,K,me,H,k){let ie=r.convert(K.format,K.colorSpace),$=r.convert(K.type),se=T(K.internalFormat,ie,$,K.colorSpace);if(!i.get(L).__hasExternalTextures){let G=Math.max(1,L.width>>k),Y=Math.max(1,L.height>>k);H===n.TEXTURE_3D||H===n.TEXTURE_2D_ARRAY?t.texImage3D(H,k,se,G,Y,L.depth,0,ie,$,null):t.texImage2D(H,k,se,G,Y,0,ie,$,null)}t.bindFramebuffer(n.FRAMEBUFFER,U),He(L)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,me,H,i.get(K).__webglTexture,0,Le(L)):(H===n.TEXTURE_2D||H>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&H<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,me,H,i.get(K).__webglTexture,k),t.bindFramebuffer(n.FRAMEBUFFER,null)}function ye(U,L,K){if(n.bindRenderbuffer(n.RENDERBUFFER,U),L.depthBuffer){let me=L.depthTexture,H=me&&me.isDepthTexture?me.type:null,k=S(L.stencilBuffer,H),ie=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,$=Le(L);He(L)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,$,k,L.width,L.height):K?n.renderbufferStorageMultisample(n.RENDERBUFFER,$,k,L.width,L.height):n.renderbufferStorage(n.RENDERBUFFER,k,L.width,L.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,ie,n.RENDERBUFFER,U)}else{let me=L.textures;for(let H=0;H<me.length;H++){let k=me[H],ie=r.convert(k.format,k.colorSpace),$=r.convert(k.type),se=T(k.internalFormat,ie,$,k.colorSpace),D=Le(L);K&&He(L)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,D,se,L.width,L.height):He(L)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,D,se,L.width,L.height):n.renderbufferStorage(n.RENDERBUFFER,se,L.width,L.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function fe(U,L){if(L&&L.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,U),!(L.depthTexture&&L.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!i.get(L.depthTexture).__webglTexture||L.depthTexture.image.width!==L.width||L.depthTexture.image.height!==L.height)&&(L.depthTexture.image.width=L.width,L.depthTexture.image.height=L.height,L.depthTexture.needsUpdate=!0),P(L.depthTexture,0);let me=i.get(L.depthTexture).__webglTexture,H=Le(L);if(L.depthTexture.format===hr)He(L)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,me,0,H):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,me,0);else if(L.depthTexture.format===xr)He(L)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,me,0,H):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,me,0);else throw new Error("Unknown depthTexture format")}function Ae(U){let L=i.get(U),K=U.isWebGLCubeRenderTarget===!0;if(L.__boundDepthTexture!==U.depthTexture){let me=U.depthTexture;if(L.__depthDisposeCallback&&L.__depthDisposeCallback(),me){let H=()=>{delete L.__boundDepthTexture,delete L.__depthDisposeCallback,me.removeEventListener("dispose",H)};me.addEventListener("dispose",H),L.__depthDisposeCallback=H}L.__boundDepthTexture=me}if(U.depthTexture&&!L.__autoAllocateDepthBuffer){if(K)throw new Error("target.depthTexture not supported in Cube render targets");fe(L.__webglFramebuffer,U)}else if(K){L.__webglDepthbuffer=[];for(let me=0;me<6;me++)if(t.bindFramebuffer(n.FRAMEBUFFER,L.__webglFramebuffer[me]),L.__webglDepthbuffer[me]===void 0)L.__webglDepthbuffer[me]=n.createRenderbuffer(),ye(L.__webglDepthbuffer[me],U,!1);else{let H=U.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,k=L.__webglDepthbuffer[me];n.bindRenderbuffer(n.RENDERBUFFER,k),n.framebufferRenderbuffer(n.FRAMEBUFFER,H,n.RENDERBUFFER,k)}}else if(t.bindFramebuffer(n.FRAMEBUFFER,L.__webglFramebuffer),L.__webglDepthbuffer===void 0)L.__webglDepthbuffer=n.createRenderbuffer(),ye(L.__webglDepthbuffer,U,!1);else{let me=U.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,H=L.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,H),n.framebufferRenderbuffer(n.FRAMEBUFFER,me,n.RENDERBUFFER,H)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function ge(U,L,K){let me=i.get(U);L!==void 0&&J(me.__webglFramebuffer,U,U.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),K!==void 0&&Ae(U)}function Ue(U){let L=U.texture,K=i.get(U),me=i.get(L);U.addEventListener("dispose",M);let H=U.textures,k=U.isWebGLCubeRenderTarget===!0,ie=H.length>1;if(ie||(me.__webglTexture===void 0&&(me.__webglTexture=n.createTexture()),me.__version=L.version,o.memory.textures++),k){K.__webglFramebuffer=[];for(let $=0;$<6;$++)if(L.mipmaps&&L.mipmaps.length>0){K.__webglFramebuffer[$]=[];for(let se=0;se<L.mipmaps.length;se++)K.__webglFramebuffer[$][se]=n.createFramebuffer()}else K.__webglFramebuffer[$]=n.createFramebuffer()}else{if(L.mipmaps&&L.mipmaps.length>0){K.__webglFramebuffer=[];for(let $=0;$<L.mipmaps.length;$++)K.__webglFramebuffer[$]=n.createFramebuffer()}else K.__webglFramebuffer=n.createFramebuffer();if(ie)for(let $=0,se=H.length;$<se;$++){let D=i.get(H[$]);D.__webglTexture===void 0&&(D.__webglTexture=n.createTexture(),o.memory.textures++)}if(U.samples>0&&He(U)===!1){K.__webglMultisampledFramebuffer=n.createFramebuffer(),K.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,K.__webglMultisampledFramebuffer);for(let $=0;$<H.length;$++){let se=H[$];K.__webglColorRenderbuffer[$]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,K.__webglColorRenderbuffer[$]);let D=r.convert(se.format,se.colorSpace),G=r.convert(se.type),Y=T(se.internalFormat,D,G,se.colorSpace,U.isXRRenderTarget===!0),ee=Le(U);n.renderbufferStorageMultisample(n.RENDERBUFFER,ee,Y,U.width,U.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+$,n.RENDERBUFFER,K.__webglColorRenderbuffer[$])}n.bindRenderbuffer(n.RENDERBUFFER,null),U.depthBuffer&&(K.__webglDepthRenderbuffer=n.createRenderbuffer(),ye(K.__webglDepthRenderbuffer,U,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(k){t.bindTexture(n.TEXTURE_CUBE_MAP,me.__webglTexture),re(n.TEXTURE_CUBE_MAP,L);for(let $=0;$<6;$++)if(L.mipmaps&&L.mipmaps.length>0)for(let se=0;se<L.mipmaps.length;se++)J(K.__webglFramebuffer[$][se],U,L,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+$,se);else J(K.__webglFramebuffer[$],U,L,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+$,0);u(L)&&m(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ie){for(let $=0,se=H.length;$<se;$++){let D=H[$],G=i.get(D);t.bindTexture(n.TEXTURE_2D,G.__webglTexture),re(n.TEXTURE_2D,D),J(K.__webglFramebuffer,U,D,n.COLOR_ATTACHMENT0+$,n.TEXTURE_2D,0),u(D)&&m(n.TEXTURE_2D)}t.unbindTexture()}else{let $=n.TEXTURE_2D;if((U.isWebGL3DRenderTarget||U.isWebGLArrayRenderTarget)&&($=U.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture($,me.__webglTexture),re($,L),L.mipmaps&&L.mipmaps.length>0)for(let se=0;se<L.mipmaps.length;se++)J(K.__webglFramebuffer[se],U,L,n.COLOR_ATTACHMENT0,$,se);else J(K.__webglFramebuffer,U,L,n.COLOR_ATTACHMENT0,$,0);u(L)&&m($),t.unbindTexture()}U.depthBuffer&&Ae(U)}function Ve(U){let L=U.textures;for(let K=0,me=L.length;K<me;K++){let H=L[K];if(u(H)){let k=U.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:n.TEXTURE_2D,ie=i.get(H).__webglTexture;t.bindTexture(k,ie),m(k),t.unbindTexture()}}}let _e=[],z=[];function yt(U){if(U.samples>0){if(He(U)===!1){let L=U.textures,K=U.width,me=U.height,H=n.COLOR_BUFFER_BIT,k=U.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ie=i.get(U),$=L.length>1;if($)for(let se=0;se<L.length;se++)t.bindFramebuffer(n.FRAMEBUFFER,ie.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+se,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,ie.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+se,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,ie.__webglMultisampledFramebuffer),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ie.__webglFramebuffer);for(let se=0;se<L.length;se++){if(U.resolveDepthBuffer&&(U.depthBuffer&&(H|=n.DEPTH_BUFFER_BIT),U.stencilBuffer&&U.resolveStencilBuffer&&(H|=n.STENCIL_BUFFER_BIT)),$){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,ie.__webglColorRenderbuffer[se]);let D=i.get(L[se]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,D,0)}n.blitFramebuffer(0,0,K,me,0,0,K,me,H,n.NEAREST),l===!0&&(_e.length=0,z.length=0,_e.push(n.COLOR_ATTACHMENT0+se),U.depthBuffer&&U.resolveDepthBuffer===!1&&(_e.push(k),z.push(k),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,z)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,_e))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),$)for(let se=0;se<L.length;se++){t.bindFramebuffer(n.FRAMEBUFFER,ie.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+se,n.RENDERBUFFER,ie.__webglColorRenderbuffer[se]);let D=i.get(L[se]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,ie.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+se,n.TEXTURE_2D,D,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ie.__webglMultisampledFramebuffer)}else if(U.depthBuffer&&U.resolveDepthBuffer===!1&&l){let L=U.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[L])}}}function Le(U){return Math.min(s.maxSamples,U.samples)}function He(U){let L=i.get(U);return U.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&L.__useRenderToTexture!==!1}function Ce(U){let L=o.render.frame;h.get(U)!==L&&(h.set(U,L),U.update())}function Ze(U,L){let K=U.colorSpace,me=U.format,H=U.type;return U.isCompressedTexture===!0||U.isVideoTexture===!0||K!==ts&&K!==Zi&&(xt.getTransfer(K)===Et?(me!==Wn||H!==Ni)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",K)),L}function Oe(U){return typeof HTMLImageElement<"u"&&U instanceof HTMLImageElement?(c.width=U.naturalWidth||U.width,c.height=U.naturalHeight||U.height):typeof VideoFrame<"u"&&U instanceof VideoFrame?(c.width=U.displayWidth,c.height=U.displayHeight):(c.width=U.width,c.height=U.height),c}this.allocateTextureUnit=R,this.resetTextureUnits=_,this.setTexture2D=P,this.setTexture2DArray=O,this.setTexture3D=N,this.setTextureCube=Q,this.rebindTextures=ge,this.setupRenderTarget=Ue,this.updateRenderTargetMipmap=Ve,this.updateMultisampleRenderTarget=yt,this.setupDepthRenderbuffer=Ae,this.setupFrameBufferTexture=J,this.useMultisampledRTT=He}function $g(n,e){function t(i,s=Zi){let r,o=xt.getTransfer(s);if(i===Ni)return n.UNSIGNED_BYTE;if(i===th)return n.UNSIGNED_SHORT_4_4_4_4;if(i===nh)return n.UNSIGNED_SHORT_5_5_5_1;if(i===ff)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===hf)return n.BYTE;if(i===df)return n.SHORT;if(i===Jr)return n.UNSIGNED_SHORT;if(i===eh)return n.INT;if(i===Ms)return n.UNSIGNED_INT;if(i===Di)return n.FLOAT;if(i===ia)return n.HALF_FLOAT;if(i===uf)return n.ALPHA;if(i===pf)return n.RGB;if(i===Wn)return n.RGBA;if(i===mf)return n.LUMINANCE;if(i===gf)return n.LUMINANCE_ALPHA;if(i===hr)return n.DEPTH_COMPONENT;if(i===xr)return n.DEPTH_STENCIL;if(i===xf)return n.RED;if(i===ih)return n.RED_INTEGER;if(i===vf)return n.RG;if(i===sh)return n.RG_INTEGER;if(i===rh)return n.RGBA_INTEGER;if(i===Xa||i===qa||i===Za||i===$a)if(o===Et)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Xa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===qa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Za)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===$a)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Xa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===qa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Za)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===$a)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Vl||i===Hl||i===Gl||i===Wl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Vl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Hl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Gl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Wl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Ql||i===Xl||i===ql)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Ql||i===Xl)return o===Et?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===ql)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Zl||i===$l||i===Yl||i===Jl||i===Kl||i===jl||i===ec||i===tc||i===nc||i===ic||i===sc||i===rc||i===ac||i===oc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Zl)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===$l)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Yl)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Jl)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Kl)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===jl)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ec)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===tc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===nc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===ic)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===sc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===rc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===ac)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===oc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Ya||i===lc||i===cc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Ya)return o===Et?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===lc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===cc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===yf||i===hc||i===dc||i===fc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Ya)return r.COMPRESSED_RED_RGTC1_EXT;if(i===hc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===dc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===fc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===gr?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var Ec=class extends cn{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},kn=class extends Cn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Yg={type:"move"},qr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new kn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new kn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new W,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new W),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new kn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new W,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new W),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let v of e.hand.values()){let u=t.getJointPose(v,i),m=this._getHandJoint(c,v);u!==null&&(m.matrix.fromArray(u.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=u.radius),m.visible=u!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],p=h.position.distanceTo(d.position),f=.02,g=.005;c.inputState.pinching&&p>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&p<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Yg)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new kn;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},Jg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Kg=`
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

}`,Cc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,i){if(this.texture===null){let s=new On,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!=i.depthNear||t.depthFar!=i.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Qn({vertexShader:Jg,fragmentShader:Kg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new zt(new xi(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Rc=class extends Ji{constructor(e,t){super();let i=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,d=null,p=null,f=null,g=null,v=new Cc,u=t.getContextAttributes(),m=null,T=null,S=[],b=[],A=new ze,M=null,y=new cn;y.layers.enable(1),y.viewport=new Lt;let w=new cn;w.layers.enable(2),w.viewport=new Lt;let E=[y,w],x=new Ec;x.layers.enable(1),x.layers.enable(2);let _=null,R=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(V){let J=S[V];return J===void 0&&(J=new qr,S[V]=J),J.getTargetRaySpace()},this.getControllerGrip=function(V){let J=S[V];return J===void 0&&(J=new qr,S[V]=J),J.getGripSpace()},this.getHand=function(V){let J=S[V];return J===void 0&&(J=new qr,S[V]=J),J.getHandSpace()};function C(V){let J=b.indexOf(V.inputSource);if(J===-1)return;let ye=S[J];ye!==void 0&&(ye.update(V.inputSource,V.frame,c||o),ye.dispatchEvent({type:V.type,data:V.inputSource}))}function P(){s.removeEventListener("select",C),s.removeEventListener("selectstart",C),s.removeEventListener("selectend",C),s.removeEventListener("squeeze",C),s.removeEventListener("squeezestart",C),s.removeEventListener("squeezeend",C),s.removeEventListener("end",P),s.removeEventListener("inputsourceschange",O);for(let V=0;V<S.length;V++){let J=b[V];J!==null&&(b[V]=null,S[V].disconnect(J))}_=null,R=null,v.reset(),e.setRenderTarget(m),f=null,p=null,d=null,s=null,T=null,be.stop(),i.isPresenting=!1,e.setPixelRatio(M),e.setSize(A.width,A.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(V){r=V,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(V){a=V,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(V){c=V},this.getBaseLayer=function(){return p!==null?p:f},this.getBinding=function(){return d},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(V){if(s=V,s!==null){if(m=e.getRenderTarget(),s.addEventListener("select",C),s.addEventListener("selectstart",C),s.addEventListener("selectend",C),s.addEventListener("squeeze",C),s.addEventListener("squeezestart",C),s.addEventListener("squeezeend",C),s.addEventListener("end",P),s.addEventListener("inputsourceschange",O),u.xrCompatible!==!0&&await t.makeXRCompatible(),M=e.getPixelRatio(),e.getSize(A),s.renderState.layers===void 0){let J={antialias:u.antialias,alpha:!0,depth:u.depth,stencil:u.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,J),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),T=new ai(f.framebufferWidth,f.framebufferHeight,{format:Wn,type:Ni,colorSpace:e.outputColorSpace,stencilBuffer:u.stencil})}else{let J=null,ye=null,fe=null;u.depth&&(fe=u.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,J=u.stencil?xr:hr,ye=u.stencil?gr:Ms);let Ae={colorFormat:t.RGBA8,depthFormat:fe,scaleFactor:r};d=new XRWebGLBinding(s,t),p=d.createProjectionLayer(Ae),s.updateRenderState({layers:[p]}),e.setPixelRatio(1),e.setSize(p.textureWidth,p.textureHeight,!1),T=new ai(p.textureWidth,p.textureHeight,{format:Wn,type:Ni,depthTexture:new uo(p.textureWidth,p.textureHeight,ye,void 0,void 0,void 0,void 0,void 0,void 0,J),stencilBuffer:u.stencil,colorSpace:e.outputColorSpace,samples:u.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1})}T.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),be.setContext(s),be.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function O(V){for(let J=0;J<V.removed.length;J++){let ye=V.removed[J],fe=b.indexOf(ye);fe>=0&&(b[fe]=null,S[fe].disconnect(ye))}for(let J=0;J<V.added.length;J++){let ye=V.added[J],fe=b.indexOf(ye);if(fe===-1){for(let ge=0;ge<S.length;ge++)if(ge>=b.length){b.push(ye),fe=ge;break}else if(b[ge]===null){b[ge]=ye,fe=ge;break}if(fe===-1)break}let Ae=S[fe];Ae&&Ae.connect(ye)}}let N=new W,Q=new W;function F(V,J,ye){N.setFromMatrixPosition(J.matrixWorld),Q.setFromMatrixPosition(ye.matrixWorld);let fe=N.distanceTo(Q),Ae=J.projectionMatrix.elements,ge=ye.projectionMatrix.elements,Ue=Ae[14]/(Ae[10]-1),Ve=Ae[14]/(Ae[10]+1),_e=(Ae[9]+1)/Ae[5],z=(Ae[9]-1)/Ae[5],yt=(Ae[8]-1)/Ae[0],Le=(ge[8]+1)/ge[0],He=Ue*yt,Ce=Ue*Le,Ze=fe/(-yt+Le),Oe=Ze*-yt;if(J.matrixWorld.decompose(V.position,V.quaternion,V.scale),V.translateX(Oe),V.translateZ(Ze),V.matrixWorld.compose(V.position,V.quaternion,V.scale),V.matrixWorldInverse.copy(V.matrixWorld).invert(),Ae[10]===-1)V.projectionMatrix.copy(J.projectionMatrix),V.projectionMatrixInverse.copy(J.projectionMatrixInverse);else{let U=Ue+Ze,L=Ve+Ze,K=He-Oe,me=Ce+(fe-Oe),H=_e*Ve/L*U,k=z*Ve/L*U;V.projectionMatrix.makePerspective(K,me,H,k,U,L),V.projectionMatrixInverse.copy(V.projectionMatrix).invert()}}function oe(V,J){J===null?V.matrixWorld.copy(V.matrix):V.matrixWorld.multiplyMatrices(J.matrixWorld,V.matrix),V.matrixWorldInverse.copy(V.matrixWorld).invert()}this.updateCamera=function(V){if(s===null)return;let J=V.near,ye=V.far;v.texture!==null&&(v.depthNear>0&&(J=v.depthNear),v.depthFar>0&&(ye=v.depthFar)),x.near=w.near=y.near=J,x.far=w.far=y.far=ye,(_!==x.near||R!==x.far)&&(s.updateRenderState({depthNear:x.near,depthFar:x.far}),_=x.near,R=x.far);let fe=V.parent,Ae=x.cameras;oe(x,fe);for(let ge=0;ge<Ae.length;ge++)oe(Ae[ge],fe);Ae.length===2?F(x,y,w):x.projectionMatrix.copy(y.projectionMatrix),le(V,x,fe)};function le(V,J,ye){ye===null?V.matrix.copy(J.matrixWorld):(V.matrix.copy(ye.matrixWorld),V.matrix.invert(),V.matrix.multiply(J.matrixWorld)),V.matrix.decompose(V.position,V.quaternion,V.scale),V.updateMatrixWorld(!0),V.projectionMatrix.copy(J.projectionMatrix),V.projectionMatrixInverse.copy(J.projectionMatrixInverse),V.isPerspectiveCamera&&(V.fov=Kr*2*Math.atan(1/V.projectionMatrix.elements[5]),V.zoom=1)}this.getCamera=function(){return x},this.getFoveation=function(){if(!(p===null&&f===null))return l},this.setFoveation=function(V){l=V,p!==null&&(p.fixedFoveation=V),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=V)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(x)};let re=null;function ue(V,J){if(h=J.getViewerPose(c||o),g=J,h!==null){let ye=h.views;f!==null&&(e.setRenderTargetFramebuffer(T,f.framebuffer),e.setRenderTarget(T));let fe=!1;ye.length!==x.cameras.length&&(x.cameras.length=0,fe=!0);for(let ge=0;ge<ye.length;ge++){let Ue=ye[ge],Ve=null;if(f!==null)Ve=f.getViewport(Ue);else{let z=d.getViewSubImage(p,Ue);Ve=z.viewport,ge===0&&(e.setRenderTargetTextures(T,z.colorTexture,p.ignoreDepthValues?void 0:z.depthStencilTexture),e.setRenderTarget(T))}let _e=E[ge];_e===void 0&&(_e=new cn,_e.layers.enable(ge),_e.viewport=new Lt,E[ge]=_e),_e.matrix.fromArray(Ue.transform.matrix),_e.matrix.decompose(_e.position,_e.quaternion,_e.scale),_e.projectionMatrix.fromArray(Ue.projectionMatrix),_e.projectionMatrixInverse.copy(_e.projectionMatrix).invert(),_e.viewport.set(Ve.x,Ve.y,Ve.width,Ve.height),ge===0&&(x.matrix.copy(_e.matrix),x.matrix.decompose(x.position,x.quaternion,x.scale)),fe===!0&&x.cameras.push(_e)}let Ae=s.enabledFeatures;if(Ae&&Ae.includes("depth-sensing")){let ge=d.getDepthInformation(ye[0]);ge&&ge.isValid&&ge.texture&&v.init(e,ge,s.renderState)}}for(let ye=0;ye<S.length;ye++){let fe=b[ye],Ae=S[ye];fe!==null&&Ae!==void 0&&Ae.update(fe,J,c||o)}re&&re(V,J),J.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:J}),g=null}let be=new Tf;be.setAnimationLoop(ue),this.setAnimationLoop=function(V){re=V},this.dispose=function(){}}},ms=new gi,jg=new Ut;function e3(n,e){function t(u,m){u.matrixAutoUpdate===!0&&u.updateMatrix(),m.value.copy(u.matrix)}function i(u,m){m.color.getRGB(u.fogColor.value,Sf(n)),m.isFog?(u.fogNear.value=m.near,u.fogFar.value=m.far):m.isFogExp2&&(u.fogDensity.value=m.density)}function s(u,m,T,S,b){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(u,m):m.isMeshToonMaterial?(r(u,m),d(u,m)):m.isMeshPhongMaterial?(r(u,m),h(u,m)):m.isMeshStandardMaterial?(r(u,m),p(u,m),m.isMeshPhysicalMaterial&&f(u,m,b)):m.isMeshMatcapMaterial?(r(u,m),g(u,m)):m.isMeshDepthMaterial?r(u,m):m.isMeshDistanceMaterial?(r(u,m),v(u,m)):m.isMeshNormalMaterial?r(u,m):m.isLineBasicMaterial?(o(u,m),m.isLineDashedMaterial&&a(u,m)):m.isPointsMaterial?l(u,m,T,S):m.isSpriteMaterial?c(u,m):m.isShadowMaterial?(u.color.value.copy(m.color),u.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(u,m){u.opacity.value=m.opacity,m.color&&u.diffuse.value.copy(m.color),m.emissive&&u.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(u.map.value=m.map,t(m.map,u.mapTransform)),m.alphaMap&&(u.alphaMap.value=m.alphaMap,t(m.alphaMap,u.alphaMapTransform)),m.bumpMap&&(u.bumpMap.value=m.bumpMap,t(m.bumpMap,u.bumpMapTransform),u.bumpScale.value=m.bumpScale,m.side===bn&&(u.bumpScale.value*=-1)),m.normalMap&&(u.normalMap.value=m.normalMap,t(m.normalMap,u.normalMapTransform),u.normalScale.value.copy(m.normalScale),m.side===bn&&u.normalScale.value.negate()),m.displacementMap&&(u.displacementMap.value=m.displacementMap,t(m.displacementMap,u.displacementMapTransform),u.displacementScale.value=m.displacementScale,u.displacementBias.value=m.displacementBias),m.emissiveMap&&(u.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,u.emissiveMapTransform)),m.specularMap&&(u.specularMap.value=m.specularMap,t(m.specularMap,u.specularMapTransform)),m.alphaTest>0&&(u.alphaTest.value=m.alphaTest);let T=e.get(m),S=T.envMap,b=T.envMapRotation;S&&(u.envMap.value=S,ms.copy(b),ms.x*=-1,ms.y*=-1,ms.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(ms.y*=-1,ms.z*=-1),u.envMapRotation.value.setFromMatrix4(jg.makeRotationFromEuler(ms)),u.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,u.reflectivity.value=m.reflectivity,u.ior.value=m.ior,u.refractionRatio.value=m.refractionRatio),m.lightMap&&(u.lightMap.value=m.lightMap,u.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,u.lightMapTransform)),m.aoMap&&(u.aoMap.value=m.aoMap,u.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,u.aoMapTransform))}function o(u,m){u.diffuse.value.copy(m.color),u.opacity.value=m.opacity,m.map&&(u.map.value=m.map,t(m.map,u.mapTransform))}function a(u,m){u.dashSize.value=m.dashSize,u.totalSize.value=m.dashSize+m.gapSize,u.scale.value=m.scale}function l(u,m,T,S){u.diffuse.value.copy(m.color),u.opacity.value=m.opacity,u.size.value=m.size*T,u.scale.value=S*.5,m.map&&(u.map.value=m.map,t(m.map,u.uvTransform)),m.alphaMap&&(u.alphaMap.value=m.alphaMap,t(m.alphaMap,u.alphaMapTransform)),m.alphaTest>0&&(u.alphaTest.value=m.alphaTest)}function c(u,m){u.diffuse.value.copy(m.color),u.opacity.value=m.opacity,u.rotation.value=m.rotation,m.map&&(u.map.value=m.map,t(m.map,u.mapTransform)),m.alphaMap&&(u.alphaMap.value=m.alphaMap,t(m.alphaMap,u.alphaMapTransform)),m.alphaTest>0&&(u.alphaTest.value=m.alphaTest)}function h(u,m){u.specular.value.copy(m.specular),u.shininess.value=Math.max(m.shininess,1e-4)}function d(u,m){m.gradientMap&&(u.gradientMap.value=m.gradientMap)}function p(u,m){u.metalness.value=m.metalness,m.metalnessMap&&(u.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,u.metalnessMapTransform)),u.roughness.value=m.roughness,m.roughnessMap&&(u.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,u.roughnessMapTransform)),m.envMap&&(u.envMapIntensity.value=m.envMapIntensity)}function f(u,m,T){u.ior.value=m.ior,m.sheen>0&&(u.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),u.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(u.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,u.sheenColorMapTransform)),m.sheenRoughnessMap&&(u.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,u.sheenRoughnessMapTransform))),m.clearcoat>0&&(u.clearcoat.value=m.clearcoat,u.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(u.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,u.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(u.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,u.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(u.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,u.clearcoatNormalMapTransform),u.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===bn&&u.clearcoatNormalScale.value.negate())),m.dispersion>0&&(u.dispersion.value=m.dispersion),m.iridescence>0&&(u.iridescence.value=m.iridescence,u.iridescenceIOR.value=m.iridescenceIOR,u.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],u.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(u.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,u.iridescenceMapTransform)),m.iridescenceThicknessMap&&(u.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,u.iridescenceThicknessMapTransform))),m.transmission>0&&(u.transmission.value=m.transmission,u.transmissionSamplerMap.value=T.texture,u.transmissionSamplerSize.value.set(T.width,T.height),m.transmissionMap&&(u.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,u.transmissionMapTransform)),u.thickness.value=m.thickness,m.thicknessMap&&(u.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,u.thicknessMapTransform)),u.attenuationDistance.value=m.attenuationDistance,u.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(u.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(u.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,u.anisotropyMapTransform))),u.specularIntensity.value=m.specularIntensity,u.specularColor.value.copy(m.specularColor),m.specularColorMap&&(u.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,u.specularColorMapTransform)),m.specularIntensityMap&&(u.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,u.specularIntensityMapTransform))}function g(u,m){m.matcap&&(u.matcap.value=m.matcap)}function v(u,m){let T=e.get(m).light;u.referencePosition.value.setFromMatrixPosition(T.matrixWorld),u.nearDistance.value=T.shadow.camera.near,u.farDistance.value=T.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function t3(n,e,t,i){let s={},r={},o=[],a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(T,S){let b=S.program;i.uniformBlockBinding(T,b)}function c(T,S){let b=s[T.id];b===void 0&&(g(T),b=h(T),s[T.id]=b,T.addEventListener("dispose",u));let A=S.program;i.updateUBOMapping(T,A);let M=e.render.frame;r[T.id]!==M&&(p(T),r[T.id]=M)}function h(T){let S=d();T.__bindingPointIndex=S;let b=n.createBuffer(),A=T.__size,M=T.usage;return n.bindBuffer(n.UNIFORM_BUFFER,b),n.bufferData(n.UNIFORM_BUFFER,A,M),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,S,b),b}function d(){for(let T=0;T<a;T++)if(o.indexOf(T)===-1)return o.push(T),T;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function p(T){let S=s[T.id],b=T.uniforms,A=T.__cache;n.bindBuffer(n.UNIFORM_BUFFER,S);for(let M=0,y=b.length;M<y;M++){let w=Array.isArray(b[M])?b[M]:[b[M]];for(let E=0,x=w.length;E<x;E++){let _=w[E];if(f(_,M,E,A)===!0){let R=_.__offset,C=Array.isArray(_.value)?_.value:[_.value],P=0;for(let O=0;O<C.length;O++){let N=C[O],Q=v(N);typeof N=="number"||typeof N=="boolean"?(_.__data[0]=N,n.bufferSubData(n.UNIFORM_BUFFER,R+P,_.__data)):N.isMatrix3?(_.__data[0]=N.elements[0],_.__data[1]=N.elements[1],_.__data[2]=N.elements[2],_.__data[3]=0,_.__data[4]=N.elements[3],_.__data[5]=N.elements[4],_.__data[6]=N.elements[5],_.__data[7]=0,_.__data[8]=N.elements[6],_.__data[9]=N.elements[7],_.__data[10]=N.elements[8],_.__data[11]=0):(N.toArray(_.__data,P),P+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,R,_.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function f(T,S,b,A){let M=T.value,y=S+"_"+b;if(A[y]===void 0)return typeof M=="number"||typeof M=="boolean"?A[y]=M:A[y]=M.clone(),!0;{let w=A[y];if(typeof M=="number"||typeof M=="boolean"){if(w!==M)return A[y]=M,!0}else if(w.equals(M)===!1)return w.copy(M),!0}return!1}function g(T){let S=T.uniforms,b=0,A=16;for(let y=0,w=S.length;y<w;y++){let E=Array.isArray(S[y])?S[y]:[S[y]];for(let x=0,_=E.length;x<_;x++){let R=E[x],C=Array.isArray(R.value)?R.value:[R.value];for(let P=0,O=C.length;P<O;P++){let N=C[P],Q=v(N),F=b%A,oe=F%Q.boundary,le=F+oe;b+=oe,le!==0&&A-le<Q.storage&&(b+=A-le),R.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),R.__offset=b,b+=Q.storage}}}let M=b%A;return M>0&&(b+=A-M),T.__size=b,T.__cache={},this}function v(T){let S={boundary:0,storage:0};return typeof T=="number"||typeof T=="boolean"?(S.boundary=4,S.storage=4):T.isVector2?(S.boundary=8,S.storage=8):T.isVector3||T.isColor?(S.boundary=16,S.storage=12):T.isVector4?(S.boundary=16,S.storage=16):T.isMatrix3?(S.boundary=48,S.storage=48):T.isMatrix4?(S.boundary=64,S.storage=64):T.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",T),S}function u(T){let S=T.target;S.removeEventListener("dispose",u);let b=o.indexOf(S.__bindingPointIndex);o.splice(b,1),n.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function m(){for(let T in s)n.deleteBuffer(s[T]);o=[],s={},r={}}return{bind:l,update:c,dispose:m}}var br=class{constructor(e={}){let{canvas:t=s1(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1}=e;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=o;let f=new Uint32Array(4),g=new Int32Array(4),v=null,u=null,m=[],T=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Un,this.toneMapping=Yi,this.toneMappingExposure=1;let S=this,b=!1,A=0,M=0,y=null,w=-1,E=null,x=new Lt,_=new Lt,R=null,C=new tt(0),P=0,O=t.width,N=t.height,Q=1,F=null,oe=null,le=new Lt(0,0,O,N),re=new Lt(0,0,O,N),ue=!1,be=new ta,V=!1,J=!1,ye=new Ut,fe=new Ut,Ae=new W,ge=new Lt,Ue={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ve=!1;function _e(){return y===null?Q:1}let z=i;function yt(I,X){return t.getContext(I,X)}try{let I={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Yc}`),t.addEventListener("webglcontextlost",j,!1),t.addEventListener("webglcontextrestored",ce,!1),t.addEventListener("webglcontextcreationerror",ve,!1),z===null){let X="webgl2";if(z=yt(X,I),z===null)throw yt(X)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(I){throw console.error("THREE.WebGLRenderer: "+I.message),I}let Le,He,Ce,Ze,Oe,U,L,K,me,H,k,ie,$,se,D,G,Y,ee,ae,he,we,Me,Pe,B;function xe(){Le=new x2(z),Le.init(),Me=new $g(z,Le),He=new d2(z,Le,e,Me),Ce=new Xg(z),He.reverseDepthBuffer&&Ce.buffers.depth.setReversed(!0),Ze=new b2(z),Oe=new Dg,U=new Zg(z,Le,Ce,Oe,He,Me,Ze),L=new u2(S),K=new g2(S),me=new E1(z),Pe=new c2(z,me),H=new v2(z,me,Ze,Pe),k=new M2(z,H,me,Ze),ae=new _2(z,He,U),G=new f2(Oe),ie=new Ig(S,L,K,Le,He,Pe,G),$=new e3(S,Oe),se=new Ng,D=new Vg(Le),ee=new l2(S,L,K,Ce,k,p,l),Y=new Wg(S,k,He),B=new t3(z,Ze,He,Ce),he=new h2(z,Le,Ze),we=new y2(z,Le,Ze),Ze.programs=ie.programs,S.capabilities=He,S.extensions=Le,S.properties=Oe,S.renderLists=se,S.shadowMap=Y,S.state=Ce,S.info=Ze}xe();let Z=new Rc(S,z);this.xr=Z,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let I=Le.get("WEBGL_lose_context");I&&I.loseContext()},this.forceContextRestore=function(){let I=Le.get("WEBGL_lose_context");I&&I.restoreContext()},this.getPixelRatio=function(){return Q},this.setPixelRatio=function(I){I!==void 0&&(Q=I,this.setSize(O,N,!1))},this.getSize=function(I){return I.set(O,N)},this.setSize=function(I,X,te=!0){if(Z.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}O=I,N=X,t.width=Math.floor(I*Q),t.height=Math.floor(X*Q),te===!0&&(t.style.width=I+"px",t.style.height=X+"px"),this.setViewport(0,0,I,X)},this.getDrawingBufferSize=function(I){return I.set(O*Q,N*Q).floor()},this.setDrawingBufferSize=function(I,X,te){O=I,N=X,Q=te,t.width=Math.floor(I*te),t.height=Math.floor(X*te),this.setViewport(0,0,I,X)},this.getCurrentViewport=function(I){return I.copy(x)},this.getViewport=function(I){return I.copy(le)},this.setViewport=function(I,X,te,ne){I.isVector4?le.set(I.x,I.y,I.z,I.w):le.set(I,X,te,ne),Ce.viewport(x.copy(le).multiplyScalar(Q).round())},this.getScissor=function(I){return I.copy(re)},this.setScissor=function(I,X,te,ne){I.isVector4?re.set(I.x,I.y,I.z,I.w):re.set(I,X,te,ne),Ce.scissor(_.copy(re).multiplyScalar(Q).round())},this.getScissorTest=function(){return ue},this.setScissorTest=function(I){Ce.setScissorTest(ue=I)},this.setOpaqueSort=function(I){F=I},this.setTransparentSort=function(I){oe=I},this.getClearColor=function(I){return I.copy(ee.getClearColor())},this.setClearColor=function(){ee.setClearColor.apply(ee,arguments)},this.getClearAlpha=function(){return ee.getClearAlpha()},this.setClearAlpha=function(){ee.setClearAlpha.apply(ee,arguments)},this.clear=function(I=!0,X=!0,te=!0){let ne=0;if(I){let q=!1;if(y!==null){let Se=y.texture.format;q=Se===rh||Se===sh||Se===ih}if(q){let Se=y.texture.type,Re=Se===Ni||Se===Ms||Se===Jr||Se===gr||Se===th||Se===nh,Ne=ee.getClearColor(),ke=ee.getClearAlpha(),Xe=Ne.r,$e=Ne.g,Fe=Ne.b;Re?(f[0]=Xe,f[1]=$e,f[2]=Fe,f[3]=ke,z.clearBufferuiv(z.COLOR,0,f)):(g[0]=Xe,g[1]=$e,g[2]=Fe,g[3]=ke,z.clearBufferiv(z.COLOR,0,g))}else ne|=z.COLOR_BUFFER_BIT}X&&(ne|=z.DEPTH_BUFFER_BIT,z.clearDepth(this.capabilities.reverseDepthBuffer?0:1)),te&&(ne|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z.clear(ne)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",j,!1),t.removeEventListener("webglcontextrestored",ce,!1),t.removeEventListener("webglcontextcreationerror",ve,!1),se.dispose(),D.dispose(),Oe.dispose(),L.dispose(),K.dispose(),k.dispose(),Pe.dispose(),B.dispose(),ie.dispose(),Z.dispose(),Z.removeEventListener("sessionstart",on),Z.removeEventListener("sessionend",dt),_t.stop()};function j(I){I.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),b=!0}function ce(){console.log("THREE.WebGLRenderer: Context Restored."),b=!1;let I=Ze.autoReset,X=Y.enabled,te=Y.autoUpdate,ne=Y.needsUpdate,q=Y.type;xe(),Ze.autoReset=I,Y.enabled=X,Y.autoUpdate=te,Y.needsUpdate=ne,Y.type=q}function ve(I){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",I.statusMessage)}function Ge(I){let X=I.target;X.removeEventListener("dispose",Ge),nt(X)}function nt(I){lt(I),Oe.remove(I)}function lt(I){let X=Oe.get(I).programs;X!==void 0&&(X.forEach(function(te){ie.releaseProgram(te)}),I.isShaderMaterial&&ie.releaseShaderCache(I))}this.renderBufferDirect=function(I,X,te,ne,q,Se){X===null&&(X=Ue);let Re=q.isMesh&&q.matrixWorld.determinant()<0,Ne=Si(I,X,te,ne,q);Ce.setMaterial(ne,Re);let ke=te.index,Xe=1;if(ne.wireframe===!0){if(ke=H.getWireframeAttribute(te),ke===void 0)return;Xe=2}let $e=te.drawRange,Fe=te.attributes.position,ut=$e.start*Xe,pt=($e.start+$e.count)*Xe;Se!==null&&(ut=Math.max(ut,Se.start*Xe),pt=Math.min(pt,(Se.start+Se.count)*Xe)),ke!==null?(ut=Math.max(ut,0),pt=Math.min(pt,ke.count)):Fe!=null&&(ut=Math.max(ut,0),pt=Math.min(pt,Fe.count));let St=pt-ut;if(St<0||St===1/0)return;Pe.setup(q,ne,Ne,te,ke);let ln,mt=he;if(ke!==null&&(ln=me.get(ke),mt=we,mt.setIndex(ln)),q.isMesh)ne.wireframe===!0?(Ce.setLineWidth(ne.wireframeLinewidth*_e()),mt.setMode(z.LINES)):mt.setMode(z.TRIANGLES);else if(q.isLine){let Be=ne.linewidth;Be===void 0&&(Be=1),Ce.setLineWidth(Be*_e()),q.isLineSegments?mt.setMode(z.LINES):q.isLineLoop?mt.setMode(z.LINE_LOOP):mt.setMode(z.LINE_STRIP)}else q.isPoints?mt.setMode(z.POINTS):q.isSprite&&mt.setMode(z.TRIANGLES);if(q.isBatchedMesh)if(q._multiDrawInstances!==null)mt.renderMultiDrawInstances(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount,q._multiDrawInstances);else if(Le.get("WEBGL_multi_draw"))mt.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let Be=q._multiDrawStarts,Bt=q._multiDrawCounts,ft=q._multiDrawCount,mn=ke?me.get(ke).bytesPerElement:1,zi=Oe.get(ne).currentProgram.getUniforms();for(let gn=0;gn<ft;gn++)zi.setValue(z,"_gl_DrawID",gn),mt.render(Be[gn]/mn,Bt[gn])}else if(q.isInstancedMesh)mt.renderInstances(ut,St,q.count);else if(te.isInstancedBufferGeometry){let Be=te._maxInstanceCount!==void 0?te._maxInstanceCount:1/0,Bt=Math.min(te.instanceCount,Be);mt.renderInstances(ut,St,Bt)}else mt.render(ut,St)};function We(I,X,te){I.transparent===!0&&I.side===hn&&I.forceSinglePass===!1?(I.side=bn,I.needsUpdate=!0,ni(I,X,te),I.side=mi,I.needsUpdate=!0,ni(I,X,te),I.side=hn):ni(I,X,te)}this.compile=function(I,X,te=null){te===null&&(te=I),u=D.get(te),u.init(X),T.push(u),te.traverseVisible(function(q){q.isLight&&q.layers.test(X.layers)&&(u.pushLight(q),q.castShadow&&u.pushShadow(q))}),I!==te&&I.traverseVisible(function(q){q.isLight&&q.layers.test(X.layers)&&(u.pushLight(q),q.castShadow&&u.pushShadow(q))}),u.setupLights();let ne=new Set;return I.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let Se=q.material;if(Se)if(Array.isArray(Se))for(let Re=0;Re<Se.length;Re++){let Ne=Se[Re];We(Ne,te,q),ne.add(Ne)}else We(Se,te,q),ne.add(Se)}),T.pop(),u=null,ne},this.compileAsync=function(I,X,te=null){let ne=this.compile(I,X,te);return new Promise(q=>{function Se(){if(ne.forEach(function(Re){Oe.get(Re).currentProgram.isReady()&&ne.delete(Re)}),ne.size===0){q(I);return}setTimeout(Se,10)}Le.get("KHR_parallel_shader_compile")!==null?Se():setTimeout(Se,10)})};let it=null;function Mt(I){it&&it(I)}function on(){_t.stop()}function dt(){_t.start()}let _t=new Tf;_t.setAnimationLoop(Mt),typeof self<"u"&&_t.setContext(self),this.setAnimationLoop=function(I){it=I,Z.setAnimationLoop(I),I===null?_t.stop():_t.start()},Z.addEventListener("sessionstart",on),Z.addEventListener("sessionend",dt),this.render=function(I,X){if(X!==void 0&&X.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(b===!0)return;if(I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),X.parent===null&&X.matrixWorldAutoUpdate===!0&&X.updateMatrixWorld(),Z.enabled===!0&&Z.isPresenting===!0&&(Z.cameraAutoUpdate===!0&&Z.updateCamera(X),X=Z.getCamera()),I.isScene===!0&&I.onBeforeRender(S,I,X,y),u=D.get(I,T.length),u.init(X),T.push(u),fe.multiplyMatrices(X.projectionMatrix,X.matrixWorldInverse),be.setFromProjectionMatrix(fe),J=this.localClippingEnabled,V=G.init(this.clippingPlanes,J),v=se.get(I,m.length),v.init(),m.push(v),Z.enabled===!0&&Z.isPresenting===!0){let Se=S.xr.getDepthSensingMesh();Se!==null&&jt(Se,X,-1/0,S.sortObjects)}jt(I,X,0,S.sortObjects),v.finish(),S.sortObjects===!0&&v.sort(F,oe),Ve=Z.enabled===!1||Z.isPresenting===!1||Z.hasDepthSensing()===!1,Ve&&ee.addToRenderList(v,I),this.info.render.frame++,V===!0&&G.beginShadows();let te=u.state.shadowsArray;Y.render(te,I,X),V===!0&&G.endShadows(),this.info.autoReset===!0&&this.info.reset();let ne=v.opaque,q=v.transmissive;if(u.setupLights(),X.isArrayCamera){let Se=X.cameras;if(q.length>0)for(let Re=0,Ne=Se.length;Re<Ne;Re++){let ke=Se[Re];Bi(ne,q,I,ke)}Ve&&ee.render(I);for(let Re=0,Ne=Se.length;Re<Ne;Re++){let ke=Se[Re];Vn(v,I,ke,ke.viewport)}}else q.length>0&&Bi(ne,q,I,X),Ve&&ee.render(I),Vn(v,I,X);y!==null&&(U.updateMultisampleRenderTarget(y),U.updateRenderTargetMipmap(y)),I.isScene===!0&&I.onAfterRender(S,I,X),Pe.resetDefaultState(),w=-1,E=null,T.pop(),T.length>0?(u=T[T.length-1],V===!0&&G.setGlobalState(S.clippingPlanes,u.state.camera)):u=null,m.pop(),m.length>0?v=m[m.length-1]:v=null};function jt(I,X,te,ne){if(I.visible===!1)return;if(I.layers.test(X.layers)){if(I.isGroup)te=I.renderOrder;else if(I.isLOD)I.autoUpdate===!0&&I.update(X);else if(I.isLight)u.pushLight(I),I.castShadow&&u.pushShadow(I);else if(I.isSprite){if(!I.frustumCulled||be.intersectsSprite(I)){ne&&ge.setFromMatrixPosition(I.matrixWorld).applyMatrix4(fe);let Re=k.update(I),Ne=I.material;Ne.visible&&v.push(I,Re,Ne,te,ge.z,null)}}else if((I.isMesh||I.isLine||I.isPoints)&&(!I.frustumCulled||be.intersectsObject(I))){let Re=k.update(I),Ne=I.material;if(ne&&(I.boundingSphere!==void 0?(I.boundingSphere===null&&I.computeBoundingSphere(),ge.copy(I.boundingSphere.center)):(Re.boundingSphere===null&&Re.computeBoundingSphere(),ge.copy(Re.boundingSphere.center)),ge.applyMatrix4(I.matrixWorld).applyMatrix4(fe)),Array.isArray(Ne)){let ke=Re.groups;for(let Xe=0,$e=ke.length;Xe<$e;Xe++){let Fe=ke[Xe],ut=Ne[Fe.materialIndex];ut&&ut.visible&&v.push(I,Re,ut,te,ge.z,Fe)}}else Ne.visible&&v.push(I,Re,Ne,te,ge.z,null)}}let Se=I.children;for(let Re=0,Ne=Se.length;Re<Ne;Re++)jt(Se[Re],X,te,ne)}function Vn(I,X,te,ne){let q=I.opaque,Se=I.transmissive,Re=I.transparent;u.setupLightsView(te),V===!0&&G.setGlobalState(S.clippingPlanes,te),ne&&Ce.viewport(x.copy(ne)),q.length>0&&In(q,X,te),Se.length>0&&In(Se,X,te),Re.length>0&&In(Re,X,te),Ce.buffers.depth.setTest(!0),Ce.buffers.depth.setMask(!0),Ce.buffers.color.setMask(!0),Ce.setPolygonOffset(!1)}function Bi(I,X,te,ne){if((te.isScene===!0?te.overrideMaterial:null)!==null)return;u.state.transmissionRenderTarget[ne.id]===void 0&&(u.state.transmissionRenderTarget[ne.id]=new ai(1,1,{generateMipmaps:!0,type:Le.has("EXT_color_buffer_half_float")||Le.has("EXT_color_buffer_float")?ia:Ni,minFilter:_s,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:xt.workingColorSpace}));let Se=u.state.transmissionRenderTarget[ne.id],Re=ne.viewport||x;Se.setSize(Re.z,Re.w);let Ne=S.getRenderTarget();S.setRenderTarget(Se),S.getClearColor(C),P=S.getClearAlpha(),P<1&&S.setClearColor(16777215,.5),S.clear(),Ve&&ee.render(te);let ke=S.toneMapping;S.toneMapping=Yi;let Xe=ne.viewport;if(ne.viewport!==void 0&&(ne.viewport=void 0),u.setupLightsView(ne),V===!0&&G.setGlobalState(S.clippingPlanes,ne),In(I,te,ne),U.updateMultisampleRenderTarget(Se),U.updateRenderTargetMipmap(Se),Le.has("WEBGL_multisampled_render_to_texture")===!1){let $e=!1;for(let Fe=0,ut=X.length;Fe<ut;Fe++){let pt=X[Fe],St=pt.object,ln=pt.geometry,mt=pt.material,Be=pt.group;if(mt.side===hn&&St.layers.test(ne.layers)){let Bt=mt.side;mt.side=bn,mt.needsUpdate=!0,cs(St,te,ne,ln,mt,Be),mt.side=Bt,mt.needsUpdate=!0,$e=!0}}$e===!0&&(U.updateMultisampleRenderTarget(Se),U.updateRenderTargetMipmap(Se))}S.setRenderTarget(Ne),S.setClearColor(C,P),Xe!==void 0&&(ne.viewport=Xe),S.toneMapping=ke}function In(I,X,te){let ne=X.isScene===!0?X.overrideMaterial:null;for(let q=0,Se=I.length;q<Se;q++){let Re=I[q],Ne=Re.object,ke=Re.geometry,Xe=ne===null?Re.material:ne,$e=Re.group;Ne.layers.test(te.layers)&&cs(Ne,X,te,ke,Xe,$e)}}function cs(I,X,te,ne,q,Se){I.onBeforeRender(S,X,te,ne,q,Se),I.modelViewMatrix.multiplyMatrices(te.matrixWorldInverse,I.matrixWorld),I.normalMatrix.getNormalMatrix(I.modelViewMatrix),q.onBeforeRender(S,X,te,ne,I,Se),q.transparent===!0&&q.side===hn&&q.forceSinglePass===!1?(q.side=bn,q.needsUpdate=!0,S.renderBufferDirect(te,X,ne,q,I,Se),q.side=mi,q.needsUpdate=!0,S.renderBufferDirect(te,X,ne,q,I,Se),q.side=hn):S.renderBufferDirect(te,X,ne,q,I,Se),I.onAfterRender(S,X,te,ne,q,Se)}function ni(I,X,te){X.isScene!==!0&&(X=Ue);let ne=Oe.get(I),q=u.state.lights,Se=u.state.shadowsArray,Re=q.state.version,Ne=ie.getParameters(I,q.state,Se,X,te),ke=ie.getProgramCacheKey(Ne),Xe=ne.programs;ne.environment=I.isMeshStandardMaterial?X.environment:null,ne.fog=X.fog,ne.envMap=(I.isMeshStandardMaterial?K:L).get(I.envMap||ne.environment),ne.envMapRotation=ne.environment!==null&&I.envMap===null?X.environmentRotation:I.envMapRotation,Xe===void 0&&(I.addEventListener("dispose",Ge),Xe=new Map,ne.programs=Xe);let $e=Xe.get(ke);if($e!==void 0){if(ne.currentProgram===$e&&ne.lightsStateVersion===Re)return kr(I,Ne),$e}else Ne.uniforms=ie.getUniforms(I),I.onBeforeCompile(Ne,S),$e=ie.acquireProgram(Ne,ke),Xe.set(ke,$e),ne.uniforms=Ne.uniforms;let Fe=ne.uniforms;return(!I.isShaderMaterial&&!I.isRawShaderMaterial||I.clipping===!0)&&(Fe.clippingPlanes=G.uniform),kr(I,Ne),ne.needsLights=en(I),ne.lightsStateVersion=Re,ne.needsLights&&(Fe.ambientLightColor.value=q.state.ambient,Fe.lightProbe.value=q.state.probe,Fe.directionalLights.value=q.state.directional,Fe.directionalLightShadows.value=q.state.directionalShadow,Fe.spotLights.value=q.state.spot,Fe.spotLightShadows.value=q.state.spotShadow,Fe.rectAreaLights.value=q.state.rectArea,Fe.ltc_1.value=q.state.rectAreaLTC1,Fe.ltc_2.value=q.state.rectAreaLTC2,Fe.pointLights.value=q.state.point,Fe.pointLightShadows.value=q.state.pointShadow,Fe.hemisphereLights.value=q.state.hemi,Fe.directionalShadowMap.value=q.state.directionalShadowMap,Fe.directionalShadowMatrix.value=q.state.directionalShadowMatrix,Fe.spotShadowMap.value=q.state.spotShadowMap,Fe.spotLightMatrix.value=q.state.spotLightMatrix,Fe.spotLightMap.value=q.state.spotLightMap,Fe.pointShadowMap.value=q.state.pointShadowMap,Fe.pointShadowMatrix.value=q.state.pointShadowMatrix),ne.currentProgram=$e,ne.uniformsList=null,$e}function Xs(I){if(I.uniformsList===null){let X=I.currentProgram.getUniforms();I.uniformsList=fr.seqWithValue(X.seq,I.uniforms)}return I.uniformsList}function kr(I,X){let te=Oe.get(I);te.outputColorSpace=X.outputColorSpace,te.batching=X.batching,te.batchingColor=X.batchingColor,te.instancing=X.instancing,te.instancingColor=X.instancingColor,te.instancingMorph=X.instancingMorph,te.skinning=X.skinning,te.morphTargets=X.morphTargets,te.morphNormals=X.morphNormals,te.morphColors=X.morphColors,te.morphTargetsCount=X.morphTargetsCount,te.numClippingPlanes=X.numClippingPlanes,te.numIntersection=X.numClipIntersection,te.vertexAlphas=X.vertexAlphas,te.vertexTangents=X.vertexTangents,te.toneMapping=X.toneMapping}function Si(I,X,te,ne,q){X.isScene!==!0&&(X=Ue),U.resetTextureUnits();let Se=X.fog,Re=ne.isMeshStandardMaterial?X.environment:null,Ne=y===null?S.outputColorSpace:y.isXRRenderTarget===!0?y.texture.colorSpace:ts,ke=(ne.isMeshStandardMaterial?K:L).get(ne.envMap||Re),Xe=ne.vertexColors===!0&&!!te.attributes.color&&te.attributes.color.itemSize===4,$e=!!te.attributes.tangent&&(!!ne.normalMap||ne.anisotropy>0),Fe=!!te.morphAttributes.position,ut=!!te.morphAttributes.normal,pt=!!te.morphAttributes.color,St=Yi;ne.toneMapped&&(y===null||y.isXRRenderTarget===!0)&&(St=S.toneMapping);let ln=te.morphAttributes.position||te.morphAttributes.normal||te.morphAttributes.color,mt=ln!==void 0?ln.length:0,Be=Oe.get(ne),Bt=u.state.lights;if(V===!0&&(J===!0||I!==E)){let Qe=I===E&&ne.id===w;G.setState(ne,I,Qe)}let ft=!1;ne.version===Be.__version?(Be.needsLights&&Be.lightsStateVersion!==Bt.state.version||Be.outputColorSpace!==Ne||q.isBatchedMesh&&Be.batching===!1||!q.isBatchedMesh&&Be.batching===!0||q.isBatchedMesh&&Be.batchingColor===!0&&q.colorTexture===null||q.isBatchedMesh&&Be.batchingColor===!1&&q.colorTexture!==null||q.isInstancedMesh&&Be.instancing===!1||!q.isInstancedMesh&&Be.instancing===!0||q.isSkinnedMesh&&Be.skinning===!1||!q.isSkinnedMesh&&Be.skinning===!0||q.isInstancedMesh&&Be.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Be.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Be.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Be.instancingMorph===!1&&q.morphTexture!==null||Be.envMap!==ke||ne.fog===!0&&Be.fog!==Se||Be.numClippingPlanes!==void 0&&(Be.numClippingPlanes!==G.numPlanes||Be.numIntersection!==G.numIntersection)||Be.vertexAlphas!==Xe||Be.vertexTangents!==$e||Be.morphTargets!==Fe||Be.morphNormals!==ut||Be.morphColors!==pt||Be.toneMapping!==St||Be.morphTargetsCount!==mt)&&(ft=!0):(ft=!0,Be.__version=ne.version);let mn=Be.currentProgram;ft===!0&&(mn=ni(ne,X,q));let zi=!1,gn=!1,Or=!1,Dt=mn.getUniforms(),et=Be.uniforms;if(Ce.useProgram(mn.program)&&(zi=!0,gn=!0,Or=!0),ne.id!==w&&(w=ne.id,gn=!0),zi||E!==I){He.reverseDepthBuffer?(ye.copy(I.projectionMatrix),a1(ye),o1(ye),Dt.setValue(z,"projectionMatrix",ye)):Dt.setValue(z,"projectionMatrix",I.projectionMatrix),Dt.setValue(z,"viewMatrix",I.matrixWorldInverse);let Qe=Dt.map.cameraPosition;Qe!==void 0&&Qe.setValue(z,Ae.setFromMatrixPosition(I.matrixWorld)),He.logarithmicDepthBuffer&&Dt.setValue(z,"logDepthBufFC",2/(Math.log(I.far+1)/Math.LN2)),(ne.isMeshPhongMaterial||ne.isMeshToonMaterial||ne.isMeshLambertMaterial||ne.isMeshBasicMaterial||ne.isMeshStandardMaterial||ne.isShaderMaterial)&&Dt.setValue(z,"isOrthographic",I.isOrthographicCamera===!0),E!==I&&(E=I,gn=!0,Or=!0)}if(q.isSkinnedMesh){Dt.setOptional(z,q,"bindMatrix"),Dt.setOptional(z,q,"bindMatrixInverse");let Qe=q.skeleton;Qe&&(Qe.boneTexture===null&&Qe.computeBoneTexture(),Dt.setValue(z,"boneTexture",Qe.boneTexture,U))}q.isBatchedMesh&&(Dt.setOptional(z,q,"batchingTexture"),Dt.setValue(z,"batchingTexture",q._matricesTexture,U),Dt.setOptional(z,q,"batchingIdTexture"),Dt.setValue(z,"batchingIdTexture",q._indirectTexture,U),Dt.setOptional(z,q,"batchingColorTexture"),q._colorsTexture!==null&&Dt.setValue(z,"batchingColorTexture",q._colorsTexture,U));let Tt=te.morphAttributes;if((Tt.position!==void 0||Tt.normal!==void 0||Tt.color!==void 0)&&ae.update(q,te,mn),(gn||Be.receiveShadow!==q.receiveShadow)&&(Be.receiveShadow=q.receiveShadow,Dt.setValue(z,"receiveShadow",q.receiveShadow)),ne.isMeshGouraudMaterial&&ne.envMap!==null&&(et.envMap.value=ke,et.flipEnvMap.value=ke.isCubeTexture&&ke.isRenderTargetTexture===!1?-1:1),ne.isMeshStandardMaterial&&ne.envMap===null&&X.environment!==null&&(et.envMapIntensity.value=X.environmentIntensity),gn&&(Dt.setValue(z,"toneMappingExposure",S.toneMappingExposure),Be.needsLights&&qo(et,Or),Se&&ne.fog===!0&&$.refreshFogUniforms(et,Se),$.refreshMaterialUniforms(et,ne,Q,N,u.state.transmissionRenderTarget[I.id]),fr.upload(z,Xs(Be),et,U)),ne.isShaderMaterial&&ne.uniformsNeedUpdate===!0&&(fr.upload(z,Xs(Be),et,U),ne.uniformsNeedUpdate=!1),ne.isSpriteMaterial&&Dt.setValue(z,"center",q.center),Dt.setValue(z,"modelViewMatrix",q.modelViewMatrix),Dt.setValue(z,"normalMatrix",q.normalMatrix),Dt.setValue(z,"modelMatrix",q.matrixWorld),ne.isShaderMaterial||ne.isRawShaderMaterial){let Qe=ne.uniformsGroups;for(let st=0,Nt=Qe.length;st<Nt;st++){let Xt=Qe[st];B.update(Xt,mn),B.bind(Xt,mn)}}return mn}function qo(I,X){I.ambientLightColor.needsUpdate=X,I.lightProbe.needsUpdate=X,I.directionalLights.needsUpdate=X,I.directionalLightShadows.needsUpdate=X,I.pointLights.needsUpdate=X,I.pointLightShadows.needsUpdate=X,I.spotLights.needsUpdate=X,I.spotLightShadows.needsUpdate=X,I.rectAreaLights.needsUpdate=X,I.hemisphereLights.needsUpdate=X}function en(I){return I.isMeshLambertMaterial||I.isMeshToonMaterial||I.isMeshPhongMaterial||I.isMeshStandardMaterial||I.isShadowMaterial||I.isShaderMaterial&&I.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return y},this.setRenderTargetTextures=function(I,X,te){Oe.get(I.texture).__webglTexture=X,Oe.get(I.depthTexture).__webglTexture=te;let ne=Oe.get(I);ne.__hasExternalTextures=!0,ne.__autoAllocateDepthBuffer=te===void 0,ne.__autoAllocateDepthBuffer||Le.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),ne.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(I,X){let te=Oe.get(I);te.__webglFramebuffer=X,te.__useDefaultFramebuffer=X===void 0},this.setRenderTarget=function(I,X=0,te=0){y=I,A=X,M=te;let ne=!0,q=null,Se=!1,Re=!1;if(I){let ke=Oe.get(I);if(ke.__useDefaultFramebuffer!==void 0)Ce.bindFramebuffer(z.FRAMEBUFFER,null),ne=!1;else if(ke.__webglFramebuffer===void 0)U.setupRenderTarget(I);else if(ke.__hasExternalTextures)U.rebindTextures(I,Oe.get(I.texture).__webglTexture,Oe.get(I.depthTexture).__webglTexture);else if(I.depthBuffer){let Fe=I.depthTexture;if(ke.__boundDepthTexture!==Fe){if(Fe!==null&&Oe.has(Fe)&&(I.width!==Fe.image.width||I.height!==Fe.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");U.setupDepthRenderbuffer(I)}}let Xe=I.texture;(Xe.isData3DTexture||Xe.isDataArrayTexture||Xe.isCompressedArrayTexture)&&(Re=!0);let $e=Oe.get(I).__webglFramebuffer;I.isWebGLCubeRenderTarget?(Array.isArray($e[X])?q=$e[X][te]:q=$e[X],Se=!0):I.samples>0&&U.useMultisampledRTT(I)===!1?q=Oe.get(I).__webglMultisampledFramebuffer:Array.isArray($e)?q=$e[te]:q=$e,x.copy(I.viewport),_.copy(I.scissor),R=I.scissorTest}else x.copy(le).multiplyScalar(Q).floor(),_.copy(re).multiplyScalar(Q).floor(),R=ue;if(Ce.bindFramebuffer(z.FRAMEBUFFER,q)&&ne&&Ce.drawBuffers(I,q),Ce.viewport(x),Ce.scissor(_),Ce.setScissorTest(R),Se){let ke=Oe.get(I.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+X,ke.__webglTexture,te)}else if(Re){let ke=Oe.get(I.texture),Xe=X||0;z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,ke.__webglTexture,te||0,Xe)}w=-1},this.readRenderTargetPixels=function(I,X,te,ne,q,Se,Re){if(!(I&&I.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ne=Oe.get(I).__webglFramebuffer;if(I.isWebGLCubeRenderTarget&&Re!==void 0&&(Ne=Ne[Re]),Ne){Ce.bindFramebuffer(z.FRAMEBUFFER,Ne);try{let ke=I.texture,Xe=ke.format,$e=ke.type;if(!He.textureFormatReadable(Xe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!He.textureTypeReadable($e)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}X>=0&&X<=I.width-ne&&te>=0&&te<=I.height-q&&z.readPixels(X,te,ne,q,Me.convert(Xe),Me.convert($e),Se)}finally{let ke=y!==null?Oe.get(y).__webglFramebuffer:null;Ce.bindFramebuffer(z.FRAMEBUFFER,ke)}}},this.readRenderTargetPixelsAsync=async function(I,X,te,ne,q,Se,Re){if(!(I&&I.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ne=Oe.get(I).__webglFramebuffer;if(I.isWebGLCubeRenderTarget&&Re!==void 0&&(Ne=Ne[Re]),Ne){let ke=I.texture,Xe=ke.format,$e=ke.type;if(!He.textureFormatReadable(Xe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!He.textureTypeReadable($e))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(X>=0&&X<=I.width-ne&&te>=0&&te<=I.height-q){Ce.bindFramebuffer(z.FRAMEBUFFER,Ne);let Fe=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,Fe),z.bufferData(z.PIXEL_PACK_BUFFER,Se.byteLength,z.STREAM_READ),z.readPixels(X,te,ne,q,Me.convert(Xe),Me.convert($e),0);let ut=y!==null?Oe.get(y).__webglFramebuffer:null;Ce.bindFramebuffer(z.FRAMEBUFFER,ut);let pt=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await r1(z,pt,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,Fe),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,Se),z.deleteBuffer(Fe),z.deleteSync(pt),Se}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(I,X=null,te=0){I.isTexture!==!0&&(Ja("WebGLRenderer: copyFramebufferToTexture function signature has changed."),X=arguments[0]||null,I=arguments[1]);let ne=Math.pow(2,-te),q=Math.floor(I.image.width*ne),Se=Math.floor(I.image.height*ne),Re=X!==null?X.x:0,Ne=X!==null?X.y:0;U.setTexture2D(I,0),z.copyTexSubImage2D(z.TEXTURE_2D,te,0,0,Re,Ne,q,Se),Ce.unbindTexture()},this.copyTextureToTexture=function(I,X,te=null,ne=null,q=0){I.isTexture!==!0&&(Ja("WebGLRenderer: copyTextureToTexture function signature has changed."),ne=arguments[0]||null,I=arguments[1],X=arguments[2],q=arguments[3]||0,te=null);let Se,Re,Ne,ke,Xe,$e;te!==null?(Se=te.max.x-te.min.x,Re=te.max.y-te.min.y,Ne=te.min.x,ke=te.min.y):(Se=I.image.width,Re=I.image.height,Ne=0,ke=0),ne!==null?(Xe=ne.x,$e=ne.y):(Xe=0,$e=0);let Fe=Me.convert(X.format),ut=Me.convert(X.type);U.setTexture2D(X,0),z.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,X.flipY),z.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,X.premultiplyAlpha),z.pixelStorei(z.UNPACK_ALIGNMENT,X.unpackAlignment);let pt=z.getParameter(z.UNPACK_ROW_LENGTH),St=z.getParameter(z.UNPACK_IMAGE_HEIGHT),ln=z.getParameter(z.UNPACK_SKIP_PIXELS),mt=z.getParameter(z.UNPACK_SKIP_ROWS),Be=z.getParameter(z.UNPACK_SKIP_IMAGES),Bt=I.isCompressedTexture?I.mipmaps[q]:I.image;z.pixelStorei(z.UNPACK_ROW_LENGTH,Bt.width),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,Bt.height),z.pixelStorei(z.UNPACK_SKIP_PIXELS,Ne),z.pixelStorei(z.UNPACK_SKIP_ROWS,ke),I.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,q,Xe,$e,Se,Re,Fe,ut,Bt.data):I.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,q,Xe,$e,Bt.width,Bt.height,Fe,Bt.data):z.texSubImage2D(z.TEXTURE_2D,q,Xe,$e,Se,Re,Fe,ut,Bt),z.pixelStorei(z.UNPACK_ROW_LENGTH,pt),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,St),z.pixelStorei(z.UNPACK_SKIP_PIXELS,ln),z.pixelStorei(z.UNPACK_SKIP_ROWS,mt),z.pixelStorei(z.UNPACK_SKIP_IMAGES,Be),q===0&&X.generateMipmaps&&z.generateMipmap(z.TEXTURE_2D),Ce.unbindTexture()},this.copyTextureToTexture3D=function(I,X,te=null,ne=null,q=0){I.isTexture!==!0&&(Ja("WebGLRenderer: copyTextureToTexture3D function signature has changed."),te=arguments[0]||null,ne=arguments[1]||null,I=arguments[2],X=arguments[3],q=arguments[4]||0);let Se,Re,Ne,ke,Xe,$e,Fe,ut,pt,St=I.isCompressedTexture?I.mipmaps[q]:I.image;te!==null?(Se=te.max.x-te.min.x,Re=te.max.y-te.min.y,Ne=te.max.z-te.min.z,ke=te.min.x,Xe=te.min.y,$e=te.min.z):(Se=St.width,Re=St.height,Ne=St.depth,ke=0,Xe=0,$e=0),ne!==null?(Fe=ne.x,ut=ne.y,pt=ne.z):(Fe=0,ut=0,pt=0);let ln=Me.convert(X.format),mt=Me.convert(X.type),Be;if(X.isData3DTexture)U.setTexture3D(X,0),Be=z.TEXTURE_3D;else if(X.isDataArrayTexture||X.isCompressedArrayTexture)U.setTexture2DArray(X,0),Be=z.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}z.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,X.flipY),z.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,X.premultiplyAlpha),z.pixelStorei(z.UNPACK_ALIGNMENT,X.unpackAlignment);let Bt=z.getParameter(z.UNPACK_ROW_LENGTH),ft=z.getParameter(z.UNPACK_IMAGE_HEIGHT),mn=z.getParameter(z.UNPACK_SKIP_PIXELS),zi=z.getParameter(z.UNPACK_SKIP_ROWS),gn=z.getParameter(z.UNPACK_SKIP_IMAGES);z.pixelStorei(z.UNPACK_ROW_LENGTH,St.width),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,St.height),z.pixelStorei(z.UNPACK_SKIP_PIXELS,ke),z.pixelStorei(z.UNPACK_SKIP_ROWS,Xe),z.pixelStorei(z.UNPACK_SKIP_IMAGES,$e),I.isDataTexture||I.isData3DTexture?z.texSubImage3D(Be,q,Fe,ut,pt,Se,Re,Ne,ln,mt,St.data):X.isCompressedArrayTexture?z.compressedTexSubImage3D(Be,q,Fe,ut,pt,Se,Re,Ne,ln,St.data):z.texSubImage3D(Be,q,Fe,ut,pt,Se,Re,Ne,ln,mt,St),z.pixelStorei(z.UNPACK_ROW_LENGTH,Bt),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,ft),z.pixelStorei(z.UNPACK_SKIP_PIXELS,mn),z.pixelStorei(z.UNPACK_SKIP_ROWS,zi),z.pixelStorei(z.UNPACK_SKIP_IMAGES,gn),q===0&&X.generateMipmaps&&z.generateMipmap(Be),Ce.unbindTexture()},this.initRenderTarget=function(I){Oe.get(I).__webglFramebuffer===void 0&&U.setupRenderTarget(I)},this.initTexture=function(I){I.isCubeTexture?U.setTextureCube(I,0):I.isData3DTexture?U.setTexture3D(I,0):I.isDataArrayTexture||I.isCompressedArrayTexture?U.setTexture2DArray(I,0):U.setTexture2D(I,0),Ce.unbindTexture()},this.resetState=function(){A=0,M=0,y=null,Ce.reset(),Pe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ui}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=e===ah?"display-p3":"srgb",t.unpackColorSpace=xt.workingColorSpace===So?"display-p3":"srgb"}};var _r=class extends Cn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new gi,this.environmentIntensity=1,this.environmentRotation=new gi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var po=class extends On{constructor(e=null,t=1,i=1,s,r,o,a,l,c=Nn,h=Nn,d,p){super(null,o,a,l,c,h,s,r,d,p),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var mo=class extends On{constructor(e,t,i,s,r,o,a,l,c){super(e,t,i,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},oi=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)i=this.getPoint(o/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let i=this.getLengths(),s=0,r=i.length,o;t?o=t:o=e*i[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=i[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===o)return s/(r-1);let h=i[s],p=i[s+1]-h,f=(o-h)/p;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=t||(o.isVector2?new ze:new W);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t){let i=new W,s=[],r=[],o=[],a=new W,l=new Ut;for(let f=0;f<=e;f++){let g=f/e;s[f]=this.getTangentAt(g,new W)}r[0]=new W,o[0]=new W;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),d=Math.abs(s[0].y),p=Math.abs(s[0].z);h<=c&&(c=h,i.set(1,0,0)),d<=c&&(c=d,i.set(0,1,0)),p<=c&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(nn(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(a,g))}o[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(nn(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(f=-f);for(let g=1;g<=e;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],f*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},go=class extends oi{constructor(e=0,t=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(e,t=new ze){let i=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),p=l-this.aX,f=c-this.aY;l=p*h-f*d+this.aX,c=p*d+f*h+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Lc=class extends go{constructor(e,t,i,s,r,o){super(e,t,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function hh(){let n=0,e=0,t=0,i=0;function s(r,o,a,l){n=r,e=a,t=-3*r+3*o-2*a-l,i=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,d){let p=(o-r)/c-(a-r)/(c+h)+(a-o)/h,f=(a-o)/h-(l-o)/(h+d)+(l-a)/d;p*=h,f*=h,s(o,a,p,f)},calc:function(r){let o=r*r,a=o*r;return n+e*r+t*o+i*a}}}var Wa=new W,Tl=new hh,Al=new hh,El=new hh,li=class extends oi{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new W){let i=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(Wa.subVectors(s[0],s[1]).add(s[0]),c=Wa);let d=s[a%r],p=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Wa.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Wa),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(d),f),v=Math.pow(d.distanceToSquared(p),f),u=Math.pow(p.distanceToSquared(h),f);v<1e-4&&(v=1),g<1e-4&&(g=v),u<1e-4&&(u=v),Tl.initNonuniformCatmullRom(c.x,d.x,p.x,h.x,g,v,u),Al.initNonuniformCatmullRom(c.y,d.y,p.y,h.y,g,v,u),El.initNonuniformCatmullRom(c.z,d.z,p.z,h.z,g,v,u)}else this.curveType==="catmullrom"&&(Tl.initCatmullRom(c.x,d.x,p.x,h.x,this.tension),Al.initCatmullRom(c.y,d.y,p.y,h.y,this.tension),El.initCatmullRom(c.z,d.z,p.z,h.z,this.tension));return i.set(Tl.calc(l),Al.calc(l),El.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new W().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function ef(n,e,t,i,s){let r=(i-e)*.5,o=(s-t)*.5,a=n*n,l=n*a;return(2*t-2*i+r+o)*l+(-3*t+3*i-2*r-o)*a+r*n+t}function n3(n,e){let t=1-n;return t*t*e}function i3(n,e){return 2*(1-n)*n*e}function s3(n,e){return n*n*e}function Zr(n,e,t,i){return n3(n,e)+i3(n,t)+s3(n,i)}function r3(n,e){let t=1-n;return t*t*t*e}function a3(n,e){let t=1-n;return 3*t*t*n*e}function o3(n,e){return 3*(1-n)*n*n*e}function l3(n,e){return n*n*n*e}function $r(n,e,t,i,s){return r3(n,e)+a3(n,t)+o3(n,i)+l3(n,s)}var Pc=class extends oi{constructor(e=new ze,t=new ze,i=new ze,s=new ze){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new ze){let i=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set($r(e,s.x,r.x,o.x,a.x),$r(e,s.y,r.y,o.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ic=class extends oi{constructor(e=new W,t=new W,i=new W,s=new W){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new W){let i=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set($r(e,s.x,r.x,o.x,a.x),$r(e,s.y,r.y,o.y,a.y),$r(e,s.z,r.z,o.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Dc=class extends oi{constructor(e=new ze,t=new ze){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ze){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ze){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Uc=class extends oi{constructor(e=new W,t=new W){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new W){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new W){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Nc=class extends oi{constructor(e=new ze,t=new ze,i=new ze){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new ze){let i=t,s=this.v0,r=this.v1,o=this.v2;return i.set(Zr(e,s.x,r.x,o.x),Zr(e,s.y,r.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},xo=class extends oi{constructor(e=new W,t=new W,i=new W){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new W){let i=t,s=this.v0,r=this.v1,o=this.v2;return i.set(Zr(e,s.x,r.x,o.x),Zr(e,s.y,r.y,o.y),Zr(e,s.z,r.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},kc=class extends oi{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ze){let i=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],d=s[o>s.length-3?s.length-1:o+2];return i.set(ef(a,l.x,c.x,h.x,d.x),ef(a,l.y,c.y,h.y,d.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new ze().fromArray(s))}return this}},c3=Object.freeze({__proto__:null,ArcCurve:Lc,CatmullRomCurve3:li,CubicBezierCurve:Pc,CubicBezierCurve3:Ic,EllipseCurve:go,LineCurve:Dc,LineCurve3:Uc,QuadraticBezierCurve:Nc,QuadraticBezierCurve3:xo,SplineCurve:kc});var vo=class n extends Vt{constructor(e=[new ze(0,-.5),new ze(.5,0),new ze(0,.5)],t=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:i,phiLength:s},t=Math.floor(t),s=nn(s,0,Math.PI*2);let r=[],o=[],a=[],l=[],c=[],h=1/t,d=new W,p=new ze,f=new W,g=new W,v=new W,u=0,m=0;for(let T=0;T<=e.length-1;T++)switch(T){case 0:u=e[T+1].x-e[T].x,m=e[T+1].y-e[T].y,f.x=m*1,f.y=-u,f.z=m*0,v.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case e.length-1:l.push(v.x,v.y,v.z);break;default:u=e[T+1].x-e[T].x,m=e[T+1].y-e[T].y,f.x=m*1,f.y=-u,f.z=m*0,g.copy(f),f.x+=v.x,f.y+=v.y,f.z+=v.z,f.normalize(),l.push(f.x,f.y,f.z),v.copy(g)}for(let T=0;T<=t;T++){let S=i+T*h*s,b=Math.sin(S),A=Math.cos(S);for(let M=0;M<=e.length-1;M++){d.x=e[M].x*b,d.y=e[M].y,d.z=e[M].x*A,o.push(d.x,d.y,d.z),p.x=T/t,p.y=M/(e.length-1),a.push(p.x,p.y);let y=l[3*M+0]*b,w=l[3*M+1],E=l[3*M+0]*A;c.push(y,w,E)}}for(let T=0;T<t;T++)for(let S=0;S<e.length-1;S++){let b=S+T*e.length,A=b,M=b+e.length,y=b+e.length+1,w=b+1;r.push(A,M,w),r.push(y,w,M)}this.setIndex(r),this.setAttribute("position",new gt(o,3)),this.setAttribute("uv",new gt(a,2)),this.setAttribute("normal",new gt(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.points,e.segments,e.phiStart,e.phiLength)}};var As=class n extends Vt{constructor(e=1,t=1,i=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],p=[],f=[],g=0,v=[],u=i/2,m=0;T(),o===!1&&(e>0&&S(!0),t>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new gt(d,3)),this.setAttribute("normal",new gt(p,3)),this.setAttribute("uv",new gt(f,2));function T(){let b=new W,A=new W,M=0,y=(t-e)/i;for(let w=0;w<=r;w++){let E=[],x=w/r,_=x*(t-e)+e;for(let R=0;R<=s;R++){let C=R/s,P=C*l+a,O=Math.sin(P),N=Math.cos(P);A.x=_*O,A.y=-x*i+u,A.z=_*N,d.push(A.x,A.y,A.z),b.set(O,y,N).normalize(),p.push(b.x,b.y,b.z),f.push(C,1-x),E.push(g++)}v.push(E)}for(let w=0;w<s;w++)for(let E=0;E<r;E++){let x=v[E][w],_=v[E+1][w],R=v[E+1][w+1],C=v[E][w+1];e>0&&(h.push(x,_,C),M+=3),t>0&&(h.push(_,R,C),M+=3)}c.addGroup(m,M,0),m+=M}function S(b){let A=g,M=new ze,y=new W,w=0,E=b===!0?e:t,x=b===!0?1:-1;for(let R=1;R<=s;R++)d.push(0,u*x,0),p.push(0,x,0),f.push(.5,.5),g++;let _=g;for(let R=0;R<=s;R++){let P=R/s*l+a,O=Math.cos(P),N=Math.sin(P);y.x=E*N,y.y=u*x,y.z=E*O,d.push(y.x,y.y,y.z),p.push(0,x,0),M.x=O*.5+.5,M.y=N*.5*x+.5,f.push(M.x,M.y),g++}for(let R=0;R<s;R++){let C=A+R,P=_+R;b===!0?h.push(P,P+1,C):h.push(P+1,P,C),w+=3}c.addGroup(m,w,b===!0?1:2),m+=w}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Es=class n extends Vt{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,h=[],d=new W,p=new W,f=[],g=[],v=[],u=[];for(let m=0;m<=i;m++){let T=[],S=m/i,b=0;m===0&&o===0?b=.5/t:m===i&&l===Math.PI&&(b=-.5/t);for(let A=0;A<=t;A++){let M=A/t;d.x=-e*Math.cos(s+M*r)*Math.sin(o+S*a),d.y=e*Math.cos(o+S*a),d.z=e*Math.sin(s+M*r)*Math.sin(o+S*a),g.push(d.x,d.y,d.z),p.copy(d).normalize(),v.push(p.x,p.y,p.z),u.push(M+b,1-S),T.push(c++)}h.push(T)}for(let m=0;m<i;m++)for(let T=0;T<t;T++){let S=h[m][T+1],b=h[m][T],A=h[m+1][T],M=h[m+1][T+1];(m!==0||o>0)&&f.push(S,b,M),(m!==i-1||l<Math.PI)&&f.push(b,A,M)}this.setIndex(f),this.setAttribute("position",new gt(g,3)),this.setAttribute("normal",new gt(v,3)),this.setAttribute("uv",new gt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var $n=class n extends Vt{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let o=[],a=[],l=[],c=[],h=new W,d=new W,p=new W;for(let f=0;f<=i;f++)for(let g=0;g<=s;g++){let v=g/s*r,u=f/i*Math.PI*2;d.x=(e+t*Math.cos(u))*Math.cos(v),d.y=(e+t*Math.cos(u))*Math.sin(v),d.z=t*Math.sin(u),a.push(d.x,d.y,d.z),h.x=e*Math.cos(v),h.y=e*Math.sin(v),p.subVectors(d,h).normalize(),l.push(p.x,p.y,p.z),c.push(g/s),c.push(f/i)}for(let f=1;f<=i;f++)for(let g=1;g<=s;g++){let v=(s+1)*f+g-1,u=(s+1)*(f-1)+g-1,m=(s+1)*(f-1)+g,T=(s+1)*f+g;o.push(v,u,T),o.push(u,m,T)}this.setIndex(o),this.setAttribute("position",new gt(a,3)),this.setAttribute("normal",new gt(l,3)),this.setAttribute("uv",new gt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var ji=class n extends Vt{constructor(e=new xo(new W(-1,-1,0),new W(-1,1,0),new W(1,1,0)),t=64,i=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:i,radialSegments:s,closed:r};let o=e.computeFrenetFrames(t,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new W,l=new W,c=new ze,h=new W,d=[],p=[],f=[],g=[];v(),this.setIndex(g),this.setAttribute("position",new gt(d,3)),this.setAttribute("normal",new gt(p,3)),this.setAttribute("uv",new gt(f,2));function v(){for(let S=0;S<t;S++)u(S);u(r===!1?t:0),T(),m()}function u(S){h=e.getPointAt(S/t,h);let b=o.normals[S],A=o.binormals[S];for(let M=0;M<=s;M++){let y=M/s*Math.PI*2,w=Math.sin(y),E=-Math.cos(y);l.x=E*b.x+w*A.x,l.y=E*b.y+w*A.y,l.z=E*b.z+w*A.z,l.normalize(),p.push(l.x,l.y,l.z),a.x=h.x+i*l.x,a.y=h.y+i*l.y,a.z=h.z+i*l.z,d.push(a.x,a.y,a.z)}}function m(){for(let S=1;S<=t;S++)for(let b=1;b<=s;b++){let A=(s+1)*(S-1)+(b-1),M=(s+1)*S+(b-1),y=(s+1)*S+b,w=(s+1)*(S-1)+b;g.push(A,M,w),g.push(M,y,w)}}function T(){for(let S=0;S<=t;S++)for(let b=0;b<=s;b++)c.x=S/t,c.y=b/s,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new n(new c3[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};var es=class extends Ss{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new tt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new tt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=bf,this.normalScale=new ze(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function Qa(n,e,t){return!n||!t&&n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function h3(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var Mr=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=t[++i],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}o=i,i=0;break t}break n}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=i[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Oc=class extends Mr{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:od,endingEnd:od}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case ld:r=e,a=2*t-i;break;case cd:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case ld:o=e,l=2*i-t;break;case cd:o=1,l=i+s[1]-s[0];break;default:o=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,d=this._offsetNext,p=this._weightPrev,f=this._weightNext,g=(i-t)/(s-t),v=g*g,u=v*g,m=-p*u+2*p*v-p*g,T=(1+p)*u+(-1.5-2*p)*v+(-.5+p)*g+1,S=(-1-f)*u+(1.5+f)*v+.5*g,b=f*u-f*v;for(let A=0;A!==a;++A)r[A]=m*o[h+A]+T*o[c+A]+S*o[l+A]+b*o[d+A];return r}},Fc=class extends Mr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(i-t)/(s-t),d=1-h;for(let p=0;p!==a;++p)r[p]=o[c+p]*d+o[l+p]*h;return r}},Bc=class extends Mr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},ci=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Qa(t,this.TimeBufferType),this.values=Qa(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Qa(e.times,Array),values:Qa(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Bc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Fc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Oc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ka:t=this.InterpolantFactoryMethodDiscrete;break;case uc:t=this.InterpolantFactoryMethodLinear;break;case Jo:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ka;case this.InterpolantFactoryMethodLinear:return uc;case this.InterpolantFactoryMethodSmooth:return Jo}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<e;)++r;for(;o!==-1&&i[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&h3(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Jo,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let d=a*i,p=d-i,f=d+i;for(let g=0;g!==i;++g){let v=t[d+g];if(v!==t[p+g]||v!==t[f+g]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let d=a*i,p=o*i;for(let f=0;f!==i;++f)t[p+f]=t[d+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};ci.prototype.TimeBufferType=Float32Array;ci.prototype.ValueBufferType=Float32Array;ci.prototype.DefaultInterpolation=uc;var Cs=class extends ci{constructor(e,t,i){super(e,t,i)}};Cs.prototype.ValueTypeName="bool";Cs.prototype.ValueBufferType=Array;Cs.prototype.DefaultInterpolation=Ka;Cs.prototype.InterpolantFactoryMethodLinear=void 0;Cs.prototype.InterpolantFactoryMethodSmooth=void 0;var zc=class extends ci{};zc.prototype.ValueTypeName="color";var Vc=class extends ci{};Vc.prototype.ValueTypeName="number";var Hc=class extends Mr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)Ki.slerpFlat(r,0,o,c-a,o,c,l);return r}},yo=class extends ci{InterpolantFactoryMethodLinear(e){return new Hc(this.times,this.values,this.getValueSize(),e)}};yo.prototype.ValueTypeName="quaternion";yo.prototype.InterpolantFactoryMethodSmooth=void 0;var Rs=class extends ci{constructor(e,t,i){super(e,t,i)}};Rs.prototype.ValueTypeName="string";Rs.prototype.ValueBufferType=Array;Rs.prototype.DefaultInterpolation=Ka;Rs.prototype.InterpolantFactoryMethodLinear=void 0;Rs.prototype.InterpolantFactoryMethodSmooth=void 0;var Gc=class extends ci{};Gc.prototype.ValueTypeName="vector";var Wc=class{constructor(e,t,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,p=c.length;d<p;d+=2){let f=c[d],g=c[d+1];if(f.global&&(f.lastIndex=0),f.test(h))return g}return null}}},d3=new Wc,Qc=class{constructor(e){this.manager=e!==void 0?e:d3,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};Qc.DEFAULT_MATERIAL_NAME="__DEFAULT";var bo=class extends Cn{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new tt(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},_o=class extends bo{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Cn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new tt(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Cl=new Ut,tf=new W,nf=new W,Xc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ze(512,512),this.map=null,this.mapPass=null,this.matrix=new Ut,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ta,this._frameExtents=new ze(1,1),this._viewportCount=1,this._viewports=[new Lt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;tf.setFromMatrixPosition(e.matrixWorld),t.position.copy(tf),nf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(nf),t.updateMatrixWorld(),Cl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Cl),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(Cl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var qc=class extends Xc{constructor(){super(new yr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},na=class extends bo{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Cn.DEFAULT_UP),this.updateMatrix(),this.target=new Cn,this.shadow=new qc}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var dh="\\[\\]\\.:\\/",f3=new RegExp("["+dh+"]","g"),fh="[^"+dh+"]",u3="[^"+dh.replace("\\.","")+"]",p3=/((?:WC+[\/:])*)/.source.replace("WC",fh),m3=/(WCOD+)?/.source.replace("WCOD",u3),g3=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",fh),x3=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",fh),v3=new RegExp("^"+p3+m3+g3+x3+"$"),y3=["material","materials","bones","map"],Zc=class{constructor(e,t,i){let s=i||Rt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},Rt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(f3,"")}static parseTrackName(e){let t=v3.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);y3.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=i(a.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Rt.Composite=Zc;Rt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Rt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Rt.prototype.GetterByBindingType=[Rt.prototype._getValue_direct,Rt.prototype._getValue_array,Rt.prototype._getValue_arrayElement,Rt.prototype._getValue_toArray];Rt.prototype.SetterByBindingTypeAndVersioning=[[Rt.prototype._setValue_direct,Rt.prototype._setValue_direct_setNeedsUpdate,Rt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Rt.prototype._setValue_array,Rt.prototype._setValue_array_setNeedsUpdate,Rt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Rt.prototype._setValue_arrayElement,Rt.prototype._setValue_arrayElement_setNeedsUpdate,Rt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Rt.prototype._setValue_fromArray,Rt.prototype._setValue_fromArray_setNeedsUpdate,Rt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Yx=new Float32Array(1);var sf=new Ut,Mo=class{constructor(e,t,i=0,s=1/0){this.ray=new ao(e,t),this.near=i,this.far=s,this.camera=null,this.layers=new ea,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return sf.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(sf),this}intersectObject(e,t=!0,i=[]){return $c(e,this,i,t),i.sort(rf),i}intersectObjects(e,t=!0,i=[]){for(let s=0,r=e.length;s<r;s++)$c(e[s],this,i,t);return i.sort(rf),i}};function rf(n,e){return n.distance-e.distance}function $c(n,e,t,i){let s=!0;if(n.layers.test(e.layers)&&n.raycast(e,t)===!1&&(s=!1),s===!0&&i===!0){let r=n.children;for(let o=0,a=r.length;o<a;o++)$c(r[o],e,t,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Yc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Yc);var ra=new W;function Yn(n,e,t,i,s,r){let o=2*Math.PI*s/4,a=Math.max(r-2*s,0),l=Math.PI/4;ra.copy(e),ra[i]=0,ra.normalize();let c=.5*o/(o+a),h=1-ra.angleTo(n)/l;return Math.sign(ra[t])===1?h*c:a/(o+a)+c+c*(1-h)}var Tr=class extends ki{constructor(e=1,t=1,i=1,s=2,r=.1){if(s=s*2+1,r=Math.min(e/2,t/2,i/2,r),super(1,1,1,s,s,s),s===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let a=new W,l=new W,c=new W(e,t,i).divideScalar(2).subScalar(r),h=this.attributes.position.array,d=this.attributes.normal.array,p=this.attributes.uv.array,f=h.length/6,g=new W,v=.5/s;for(let u=0,m=0;u<h.length;u+=3,m+=2)switch(a.fromArray(h,u),l.copy(a),l.x-=Math.sign(l.x)*v,l.y-=Math.sign(l.y)*v,l.z-=Math.sign(l.z)*v,l.normalize(),h[u+0]=c.x*Math.sign(a.x)+l.x*r,h[u+1]=c.y*Math.sign(a.y)+l.y*r,h[u+2]=c.z*Math.sign(a.z)+l.z*r,d[u+0]=l.x,d[u+1]=l.y,d[u+2]=l.z,Math.floor(u/f)){case 0:g.set(1,0,0),p[m+0]=Yn(g,l,"z","y",r,i),p[m+1]=1-Yn(g,l,"y","z",r,t);break;case 1:g.set(-1,0,0),p[m+0]=1-Yn(g,l,"z","y",r,i),p[m+1]=1-Yn(g,l,"y","z",r,t);break;case 2:g.set(0,1,0),p[m+0]=1-Yn(g,l,"x","z",r,e),p[m+1]=Yn(g,l,"z","x",r,i);break;case 3:g.set(0,-1,0),p[m+0]=1-Yn(g,l,"x","z",r,e),p[m+1]=1-Yn(g,l,"z","x",r,i);break;case 4:g.set(0,0,1),p[m+0]=1-Yn(g,l,"x","y",r,e),p[m+1]=1-Yn(g,l,"y","x",r,t);break;case 5:g.set(0,0,-1),p[m+0]=Yn(g,l,"x","y",r,e),p[m+1]=1-Yn(g,l,"y","x",r,t);break}}};var{PI:kt,sin:qe,cos:sn,exp:b3,abs:Yt,pow:Lf,sqrt:xh}=Math,vi=kt*2,Ps=n=>Math.max(0,Math.min(1,n)),Is=(n,e,t)=>n+t*(e-n);function Gt(n){return n=Ps(n),n*n*(3-2*n)}var Ie=(n,e=0)=>b3(-n*n-e*e),Jn=(n,e,t)=>[Is(n[0],e[0],t),Is(n[1],e[1],t),Is(n[2],e[2],t)],Ht=([n,e,t],i)=>[n*i,e*i,t*i],Ao=[216,157,125],Pf=[211,131,106],_3=[125,65,50],M3=[170,79,74],aa=[56,40,32],Ls=[[-16.9,.05,-9,-9.3],[-16.6,2.15,-6.6,-12.1],[-15.8,4.15,-4.4,-14.4],[-14.4,5.8,-2.45,-16.6],[-12.8,6.83,-1.62,-17.82],[-11,7.45,-1.3,-18.56],[-9.4,7.46,-1.17,-18.81],[-7.75,7.1,-1.8,-18.63],[-6.05,7.46,-1.29,-18.16],[-4,7.17,-1.33,-17.08],[-2,6.55,-.98,-15.72],[0,6.33,-.86,-13.59],[1.7,5.83,-1.02,-11.7],[3,5.21,-.57,-9.24],[4.4,3.8,-1.1,-7.5],[5.32,2.12,-2.2,-6],[5.68,.08,-4,-4.1]];function uh(n){let e=0;for(;e<Ls.length-2&&Ls[e+1][0]<n;)e++;let t=Ls[Math.max(e-1,0)],i=Ls[e],s=Ls[e+1],r=Ls[Math.min(e+2,Ls.length-1)],o=s[0]-i[0],a=Ps((n-i[0])/o),l=1-a;return[1,2,3].map(c=>Is(i[c],s[c],Gt(a))+a*l*o*(l*(s[c]-t[c])/(s[0]-t[0])-a*(r[c]-i[c])/(r[0]-i[0])))}function ph(n,e,t=uh(n)){let[i,s,r]=t,o=sn(e);return[i*qe(e),n,(s+r)*.5+(s-r)*.5*(o>0?o*(1.19-.19*o*o):o)]}function Eo(n){return-7.34-.38*((n-3.14)/1.59)**2}function mh(n){return-9.02-.45*Ie((n-4)/1.44)+.38*Ie((n-5.72)/.94)}function If(n,e,t){let i=Yt(n),s=(i-3.14)/1.65,r=e-Eo(i),o=Ie(s*1.04),a=e-mh(i);return t+=.52*Ie((i-3.26)/2.35,a/.64)-.56*Ie(s*.78,(r+.2)/1.25),t+=.73*Ie(s*1.14,(r+.41)/.65)-.135*o*Ie(r/.115)+.28*Ie(s,(r-.24)/.43)-.14*Ie(s,(r+.95)/.15),t+=.45*Ie((i-4.11)/1.96,(e+5.14)/1.86)-.17*Ie((i-5.7)/1.29,(e+2)/1.66),t+=.54*Ie(n/1.44,(e+8.4)/1.56)+1.28*Ie(n/.99,(e+6.1)/2.58),t+=2.02*Ie(n/1.04,(e+4.37)/1.06)+1.31*Ie((i-1.27)/.54,(e+4.02)/.67),t+=.38*Ie(n/.34,(e+3.63)/.45)-.32*Ie((i-.83)/.37,(e+3.68)/.23)-.11*Ie((i-1.86)/.18,(e+4.18)/.62),t+=.42*Ie(n/3.05,(e+1.31)/2.19)+.57*Ie(n/2.03,(e-2.91)/1.09),t-=.115*Ie((i-2.3-.43*(e+2.6))/.22,(e+1.83)/1.66),t+=.085*Ie((i-.36)/.2,(e+2.66)/.78)-.17*Ie(n/1.43,(e-.39)/.33),t}function w3(n,e){let t=Yt(n),i=(t-3.14)/1.63,s=e-Eo(t),r=Jn(Ao,Pf,.82*Ie((t-4)/2.54,(e+4.78)/1.86)+.67*Ie(n/2,(e+4.2)/1.22));return r=Jn(r,[138,79,62],.54*Ie(i*.73,(s+.33)/1.41)+.24*Ie(n/1.96,(e+3.51)/.42)),r=Jn(r,_3,.45*Ie(i,(s+.94)/.155)+.34*Ie(i,(s-.79)/.24)+.26*Ie((t-2.3-.43*(e+2.6))/.19,(e+1.83)/1.66)),r=Jn(r,[88,37,33],.95*Ie((t-.83)/.43,(e+3.68)/.21)),r=Jn(r,[98,84,76],(.24*Gt((e+2.66)/4.1)+.13*Ie((t-1.25)/1.75,(e+2.15)/.36))*(.94+.16*qe(67*t-81*e))),r=Jn(r,[70,41,35],.25*Ie((t-1.84)/.23,(e+4.1)/.69)+.17*Ie(n/1.42,(e-.52)/.29)),r=Ht(r,1-.045*Ie((s-1.31)/.15,i-.36)-.035*Ie((e+10.46+.06*sn(3*t))/.14,t/3)),Ht(r,1+.027*qe(152.54*n+191.56*e)*sn(e*56.67*n))}function gh(n,e,t){let i=Yt(n),s=i/2.91,r=xh(Math.max(0,1-s*s)),o=.067*Ie((i-.62)/.46)-.085*Ie(n/.4),a=-1.05+.105*s*s+o*(1-t)+e*.008*r;return[n,a+t*((e<0?-1.21:3.48)*r+.23*s*s),.13-.97*s*s-t*(e>0?.54:.11)]}function S3(n,e,t,i,s){let r=n*2-1,o=kt*r*(.61+.39*r*r),[a,,l]=ph(i,o,t),c=Yt(a),h=Gt(sn(o)*1.9),d=h?Is(l,If(a,i,l),h):l,p=Yt(i+1.05),f=s?Ao:Jn(Ht(Ao,.83),w3(a,i),h),g=e>0?Gt((i+1.05)/4.25):0,v=Gt((3.48-c)/1.8)*h,[,u,m]=gh(Math.min(c,2.91),e,s),T=(e<0?.63+.22*Ie((c-.68)/.51):.86)*xh(Math.max(0,1-(c/3.05)**2)),S=p/Math.max(.01,T),b=Gt((3.03-c)/.76)*h,A=e>0?1.89*s*Gt((i+1.05)/2.8):0,M=(u+1.05)*Gt((e<0?2.18-p:3.7-p)/(e<0?2.18:3.7))*Gt((5.37-c)/2.46)*h,y=i+M+A*(1-.85*v*Ie(p/3))+s*g*.22,w=Is(d-.7*s*g,m,b*Ie(p/1.18))+.305*b*Ie((S-.45)/.54)-.35*s*v*Ie((p-1.1)/.88)*(e>0?1:0);if(s)return[[a,y,w]];let E=Jn([102,43,41],Jn(M3,[214,124,114],e>0?.45:.08),Gt(S/.42));return[[a,y,w],Jn(f,E,Gt((1.24-S)/.36)*Gt((3.09-c)/.44)*h)]}function Df(){let n=new kn;n.name="Adult airway trainer";let e=new tt,t=new es({vertexColors:!0,side:hn,roughness:.67}),i=new ze(90,90),s=new ze(90,90),r={value:0};t.onBeforeCompile=A=>{Object.assign(A.uniforms,{grasp:{value:i},hand:{value:s},tipLight:r}),A.vertexShader=`uniform vec2 grasp, hand; uniform float tipLight;
`+A.vertexShader.replace("#include <project_vertex>",`
        #include <project_vertex>
        vec2 press = (transformed.xy-hand)*vec2(.18,.24);
        vec2 lift = (transformed.xy-grasp)*vec2(.23,.13);
        vec2 lcd = (transformed.xy-grasp-vec2(1.,10.))*vec2(.134,.165);
        vec3 lips = (transformed-vec3(0.,.1,-1.))*vec3(.32,.38,.28);
        vColor.rgb *= 1. - .43*exp(-dot(press,press));
        vColor.rgb *= 1. - .42*exp(-dot(lift,lift)) - .39*exp(-dot(lcd,lcd));
        vColor.rgb += tipLight*vec3(.135,.072,.055)*exp(-dot(lips,lips));
      `)};function o(A,M,y){A?i.set(A.position.x+1.4,A.position.y+1.2):i.set(90,90),M?s.set(M.position.x+1.1,M.position.y+.52):s.set(90,90),r.value=A?qe(y*kt):0}let a=[],l=[],c=[],h=[];function d(A,M,y,w=!1){let E=a.length/3;for(let x=0;x<=M;x++)for(let _=0;_<=A;_++){let R=_/A,C=x/M,[P,O]=y(R,C,0);if(a.push(...P),w&&l.push(...y(R,C,1)[0]),e.setRGB(O[0]/255,O[1]/255,O[2]/255,Un),c.push(e.r,e.g,e.b),_<A&&x<M){let N=E+x*(A+1)+_;h.push(N,N+1,N+A+1,N+1,N+A+2,N+A+1)}}}function p(A){let M=new Vt,y=E=>new gt(E,3);M.setIndex(h),l.length&&(M.setAttribute("position",y(l)),M.computeVertexNormals(),M.morphAttributes.position=[M.attributes.position],M.morphAttributes.normal=[M.attributes.normal],M.deleteAttribute("normal")),M.setAttribute("position",y(a)),M.setAttribute("color",y(c)),M.computeVertexNormals();let w=new zt(M,t);return w.name=A,w.receiveShadow=!0,n.add(w),a=[],l=[],c=[],h=[],w}for(let A of[-1,1]){let M=A<0?113:51,y=Array.from({length:M+1},(w,E)=>{let x=E/M,_=-1.05+(A<0?-15.85:6.73)*x*(.68+.32*x);return[uh(_),_]});d(144,M,(w,E,x)=>S3(w,A,...y[Math.round(E*M)],x),!0),d(56,16,(w,E,x)=>{let _=2.91*qe(kt*(w-.5)),[,R,C]=gh(_,A,x);return[[_*(1+.09*qe(E*kt)),R+A*1.25*qe(E*kt)-E*.16,C-E*6.95],Jn([134,58,54],[34,9,15],Gt(E*2.2))]},!0)}d(32,28,(A,M)=>{let y=(A-.5)*6.94,w=(M-.5)*8,E=Ie((Yt(y)-1.88-.26*w)/.6,(w+.42)/1.96);return[[y,w,-4.87+.88*E+.85*Ie((w+2)/1.23)],Ht([156,62,61],.21+.57*E+.62*Ie((w+2.3)/1.46))]},!0),d(20,14,(A,M)=>{let y=.29*xh(1-M**4);return[[y*qe(vi*A),-2.41+M*1.61,-4.16+.39*M+y*sn(vi*A)],Ht([159,54,50],.63+.25*sn(vi*A))]},!0);for(let A of[-1,1]){d(12,10,(M,y,w)=>{let[,E,x]=gh(2.91,A,w),_=qe(kt*y);return[[A*(2.78+.46*_),E+(M-.5)*4.8*_,x-5.42*y-.45],Ht([106,39,41],1-.59*y)]},!0);for(let M of[-1,1])for(let y=0;y<4;y++){let w=[.425,1.18,1.82,2.25][y],E=[.43,.334,.346,.34][y],x=[0,.21,.69,1.32][y],_=R=>Math.sign(R)*Lf(Yt(R),.44);d(14,10,(R,C,P)=>{let O=kt*(C-.5),N=vi*R,Q=_(sn(O)*qe(N)),F=_(qe(O)),oe=_(sn(O)*sn(N)),le=A<0?1.01:1.11,re=-1.05+(A<0?-.61:3.05)*P,ue=Jn([168,127,93],[249,237,210],Gt((.77-F)/1.22));return[[M*(w+Q*E),re+A*(.47*(1+F)+.12*y),-le-x+oe*.37-Q*.15*y-P*(A>0?.44:0)],Ht(ue,(.65+.35*Gt(oe+.49))*(1-x*.31))]},!0)}}d(44,28,(A,M,y)=>{let w=(A-.5)*5.27,E=-1.12-3.92*M;return[[w,-.83+y*2.5-.89*qe(M*kt)+.083*w*w+.1*Ie(w/.24)+.94*Ie(M/.17),E-y*.53-.17*w*w],Ht([194,85,79],(.83+.34*qe(kt*M))*Ie(M*.94,w*.26)*(1+.08*qe(w*37)*qe(M*123)))]},!0);let f=p("Face, dental arches and mobile jaw");function g(A,M,y,w){let E=uh(M),x=ph(M,Math.asin(A/E[0]),E)[2];return[[A,M,If(A,M,x)+y],w]}for(let A of[-1,1]){d(38,4,(M,y)=>{let w=1.56+M*3.45,E=Eo(w)+.18*(y-.5)*qe(kt*M);return g(A*w,E,.051,Ht([49,27,22],1+.5*y))});for(let M=0;M<22;M++)d(3,1,(y,w)=>{let E=M/22,x=1.91+E*2.89+.1*y+w*.032;return g(A*x,Eo(x)+y*(.12+.067*qe(M*2.1)),.06,Ht(aa,1+.31*qe(M*12)))});d(32,5,(M,y)=>{let w=1.14+M*4.48,E=mh(w)+.6*(y-.5)*qe(kt*M)**.43;return g(A*w,E,.033,Ht(aa,1.2+.6*Yt(y*2-1)+.26*qe(43*M)))});for(let M=0;M<49;M++)d(4,1,(y,w)=>{let E=M/49,x=1.22+E*4.2+.31*y,_=mh(x)+(.32-.61*y)*qe(kt*E)**.42+.044*qe(M*32)+w*.043;return g(A*x,_,.05,Ht(aa,1+.41*qe(M*12)))});d(20,6,(M,y)=>{let w=.4+M*.87,E=-3.64+.29*(y-.5)*qe(kt*M)-.22*M;return g(A*w,E,.04,[64,29,25])}),d(44,18,(M,y)=>{let w=vi*M,E=7.49+y*(1.16-.28*qe(w))*sn(w),x=-6.62+2.94*y*qe(w),_=-7.77+.33*(E-7.49)-.37*qe(w)*y+.68*Ie((y-.79)/.145)+.44*Ie((y-.44)/.14)-.46*Ie(y/.3);return[[A*E,x,_],Ht(Pf,.78+.2*Ie((y-.8)/.16)-.3*Ie(y/.35))]})}function v(A,M,y){let w=Gt((Yt(A)-.71)/.69),E=Gt((Yt(A)-1.62)/.45),x=-12.87-.64*qe(A*3.65)**2+5.52*w+4.62*E+.075*qe(A*39),_=Is(x,-16.87,M),[R,,C]=ph(_,A),P=y*(.32+.74*Gt(M*4));return[R+qe(A)*P,_-P*M,Math.max(-19,C+sn(A)*P)]}d(140,23,(A,M)=>{let y=(A-.5)*vi;return[v(y,M,.43+.15*qe(4*y+M*3)),Ht(aa,1+.18*qe(23*y)*sn(9*M)+.21*qe(y*61))]});for(let A=0;A<262;A++){let M=A*2.39996%vi-kt,y=.51+.12*qe(M*4)+.05*sn(A*4);d(9,1,(w,E)=>{let x=M-.23*w+.017*E*qe(kt*w),_=.62*w+.16*(qe(13*A)+1)-.019;return[v(x,_,y),Ht(aa,1.14+.6*qe(A*54))]})}let u=p("Hair, closed eyes and ears");d(72,38,(A,M,y)=>{let w=vi*(A-.5),E=-1.8+M*23,x=Gt((E-4)/12),_=5.77+.46*qe(kt*M)+3.25*x,R=-10.73+(5.73+4.19*x)*sn(w)+.63*Ie(w/.42,(E-7)/1.89)+.54*Ie((Yt(w)-.53+.028*(E-8))/.16,(E-8)/5),C=.56+.41*Gt((E-1)/5.6)-.12*Ie(w/.5,(E-12.41)/2.7);return[[_*qe(w),E,Math.max(-18.92,R)-y*3*x],Ht(Ao,C)]},!0);let m=p("Neck"),T=[68,80,94];function S(A,M,y){let w=7.34+5.12*(1-sn(A))+10.79*Lf(Math.max(0,1-Yt(A)/.38),1.35),E=22.75*qe(A)*(1-.09*M-.16*Ie(M/.11)),x=w+M*48,_=Ie((Yt(E)-15.78-.125*(x-17))/.35),R=-10.45+10.81*sn(A)+.91*qe(kt*M)+y+.52*qe(.92*E+.44*x)*Ie((x-18)/9)+.27*qe(.93*Yt(E)-.63*x+.6*sn(E*.51))*Ie((Yt(E)-14)/7,(x-16)/12)+1.32*Ie((Yt(E)-7.95)/4.2,(x-24)/6)-4.5*Ie(M/.075)*Gt((Yt(A)-.12)/.31)-.49*_;return[E,x,Math.max(-18.95,R)]}d(124,45,(A,M)=>{let y=vi*(A-.5),w=S(y,M,0),[E,x]=w;return[w,Ht(T,(1+.031*qe(A*731)*sn(M*253))*(1-.24*Ie((Yt(E)-15.78-.125*(x-17))/.31)))]}),d(124,12,(A,M)=>{let y=vi*(A-.5),[w,E,x]=S(y,0,0),_=Ie(y/.26);return[[w*(1-.21*M*M),E-M*(1.84-1.77*_)+1.37*M**2,Math.max(-18.95,x-6.44*M**1.5)],Ht(T,1-.43*M)]});for(let A of[-1,1])d(40,6,(M,y)=>{let w=A*M*.425,[E,x,_]=S(w,0,.14);return[[E+A*.76*y,x+.24*y,_+.47*qe(y*kt)],Ht([41,45,52],1+.33*qe(kt*y))]}),d(40,2,(M,y)=>{let w=A*M*.372,[E,x,_]=S(w,0,.21);return[[E+A*.11*y,x+.12*y,_+.1*qe(y*kt)],Ht([139,139,136],.79+.27*qe(117*M))]});d(6,72,(A,M)=>{let[y,w,E]=S((A-.5)*.038,M,.1);return[[y,w,E+.12*qe(kt*A)],Ht([31,37,42],1+(Yt(A-.5)<.09?.86+.31*qe(121*M):0))]});let b=p("Shirt");return{group:n,contact:o,pose(A,M=0,y=0,w=0){b.rotation.x=-.087*Ps(M)+.039*Ps(w),f.morphTargetInfluences[0]=Ps(A);let E=Ps(M),x=Ps(y);f.rotation.x=u.rotation.x=.105*x,m.morphTargetInfluences[0]=x,m.rotation.x=-.087*E,b.position.z=-3*x}}}var{sin:dn,cos:hi,PI:la,abs:Ds,exp:T3}=Math,Ar=2*la,Kn=2107698,Er=12569039,vh=15067361,Uf=16758555,A3=1518657,jn=(n,e)=>T3(-n*n-e*e),oa=(n,e)=>(1-.8*jn(n/10.5,(e+7)/14))*(1-.67*jn(n/23,(e-17)/12));function Nf(n){let e=new kn,t=[];e.name="Airway setting / "+n;let i=237,s=()=>((i=Math.imul(i,1664525)+1013904223|0)>>>0)/4294967296;function r(g,v){if(g.index||g.setIndex(Array.from({length:g.attributes.position.count},(u,m)=>m)),g.deleteAttribute("uv"),v!==void 0){let u=new Float32Array(g.attributes.position.count*3),m=new tt(v);for(let T=0;T<u.length;T+=3)m.toArray(u,T);g.setAttribute("color",new qt(u,3))}t.push(g)}function o(g,v={}){let u=new es({vertexColors:!0,roughness:.77,...v}),m=new Vt,T=t.reduce((w,E)=>w+E.attributes.position.count,0),S=new(T>65535?Uint32Array:Uint16Array)(t.reduce((w,E)=>w+E.index.count,0)),b=["position","normal","color"];for(let w of b)m.setAttribute(w,new qt(new Float32Array(3*T),3));let A=0,M=0;for(let w of t){for(let E of b)m.attributes[E].array.set(w.attributes[E].array,3*A);for(let E of w.index.array)S[M++]=A+E;A+=w.attributes.position.count}m.setIndex(new qt(S,1));let y=new zt(m,u);y.name=g,y.receiveShadow=!0,e.add(y);for(let w of t)w.dispose();t.length=0}function a(g,v,u,m,T,S,b,A=0,M=0){let y=A?new Tr(m,T,S,1,A):new ki(m,T,S);r(y.rotateZ(M).translate(g,v,u),b)}function l(g,v,u,m,T,S,b=!1){let A=new As(m,m,T,24);b&&A.rotateX(la/2),r(A.translate(g,v,u),S)}function c(g,v,u,m=!1){let T=new li(g.map(S=>new W(...S)),m);r(new ji(T,g.length*4,v,8,m),u)}function h(g,v,u,m,T,S){let b=new xi(g,v,u,m),A=b.attributes.position,M=new Float32Array(A.count*3),y=new tt;for(let w=0;w<A.count;w++){let E=A.getX(w),x=A.getY(w),[_,R,C=T]=S(E,x);A.setZ(w,_),y.set(C).multiplyScalar(R*(.93+.14*s())).toArray(M,w*3)}b.setAttribute("color",new qt(M,3)),b.computeVertexNormals(),r(b)}return n==="grass"?p():n==="bed"?f():d(),e;function d(){h(126,164,104,96,4543328,(u,m)=>[-25,.81-.36*jn((Ds(u)-26)/5,m/51)+.1*hi(u)]),a(0,23,-22.6,54,116,5,A3,1.9),h(49,158,64,160,15656917,(u,m)=>{let T=.19*dn(.9*u+dn(m*.31))+.11*dn(m*1.4+u*.6);return[-19.57+T,oa(u,m)*(.86+.34*T-.62*jn((u-19)/5,(m+1)/14))]}),a(-2,-3,-19,31,38,1.1,1324633,.55),h(30,37,62,76,2913437,(u,m)=>{let T=u-2,S=m-3,b=Math.max(Ds(u)/15,Ds(m)/18.5),A=Math.min(1,7*(1-b))*(1-.9*jn(T/8,(S+8)/11)),M=.06*hi(4*u+.37*m)+.11*dn(.33*u+.72*m);return[-18.35+A*(1.27+M),oa(T,S)*(.87+M+.21*A)]}),t.at(-1).translate(-2,-3,0);for(let u of[-1,1]){let m=u*25.2;l(m,15,-15.2,1.37,72,Uf),l(u*26.6,21,-20,1.18,83,Er);for(let T of[-16,5,29])a(m,T,-15.1,3.75,4.6,4,Kn,.8),l(m,T,-13.1,.77,.22,Er,!0),l(m,T,-12.94,.31,.13,5265761,!0);a(m,-5,-13.84,1.35,9,.28,16773038,.12),a(m,4,-12.88,1.45,2.8,.41,13516584,.18)}for(let u of[-1,1]){let m=u*25.2;for(let T=0;T<6;T++)a(m,3.05+T*.37,-12.625,1.32,.09,.075,8857377,.035);for(let T of[-12.6,1.6,8.5])l(m,T,-15.2,1.44,.43,12154129);for(let T=0;T<10;T++)a(m,-9+T*.88,-13.665,.91,.095,.05,16762455)}let g=18.9,v=-14.7;l(g,1.5,v,4.68,12,Er),r(new Es(4.62,24,12).translate(g,-4.5,v),31062),l(g,-3.8,v,4.72,3.3,31062),l(g,-9,v,1.47,3,13739094),l(g,-12,v,1.68,4,Er),l(g,-14.7,v,2.14,1.7,Kn);for(let u=0;u<16;u++){let m=Ar*u/16;l(g+2.09*hi(m),-14.7,v+2.09*dn(m),.145,1.54,3488323)}for(let u of[1.1,6.55])a(g+1.72,u,v+4.51,1.52,2.3,.58,Er,.17),a(g+1.72,u,v+4.84,1.19,1.31,.13,Kn,.04);for(let u of[1.1,6.55])l(g,u,v,4.8,2,Kn);l(g,-11.7,v+1.7,2.22,1.42,Kn,!0),l(g,-11.7,v+2.46,1.86,.22,vh,!0);for(let u=-4;u<=4;u++){let m=u*.53;a(g+1.48*dn(m),-11.7+1.48*hi(m),v+2.59,.12,.47,.05,u<-2?13840929:Kn,0,-m)}a(g+.35,-11.3,v+2.65,.16,1.7,.12,Kn,0,-.72),c([[17,-12,-13],[14,-12,-15],[11,-16,-17],[3,-20,-17],[-9,-18,-17],[-12,-10,-16],[-14,1,-16],[-23,10,-15]],.24,8571557),o("Cot, head pad and oxygen")}function p(){let g=(x,_)=>oa(x,_)*(1-.7*jn((x+18)/6,_/14)-.57*jn((x-28)/10,(_+6)/17));h(116,164,86,100,4477482,(x,_)=>[-19.3+.23*dn(x*.53)*hi(_*.6),g(x,_)*(.7+.31*hi(x*.35+_*.76))]);let v=[],u=[],m=[],T=new tt,S=[6590529,8035909,5663791,9743178,4879663,9082187,13413746];for(let x=0;x<4100;x++){let _=102*(s()-.5),R=106*s()-30;if(Ds(_)<7&&R>-16&&R<12||Ds(_)<19&&R>=12)continue;let C=g(_,R)*(.72+.26*dn(_*.21+R*.13)+s()*.46),P=1-.86*jn((_+16.7)/5,(R+13)/6);for(let O=0;O<4;O++){let N=Ar*s(),Q=hi(N),F=dn(N),oe=.07+.16*s(),le=(1.1+s()*3.65)*P,re=-19.55,ue=v.length/3,be=_+Q*.36*le,V=R+F*.36*le;v.push(_-F*oe,R+Q*oe,re,_+F*oe,R-Q*oe,re,be+F*oe*.57,V-Q*oe*.57,re+le*.68,be-F*oe*.57,V+Q*oe*.57,re+le*.68,_+Q*le*.95,R+F*le*.95,re+le);let J=S[Math.floor(s()*6.16)];for(let ye of[.32,.32,.88,.88,1.26])T.set(J).multiplyScalar(C*ye).toArray(u,u.length);m.push(ue,ue+1,ue+2,ue,ue+2,ue+3,ue+3,ue+2,ue+4)}}let b=new Vt;b.setAttribute("position",new gt(v,3)),b.setAttribute("color",new gt(u,3)),b.setIndex(m),b.computeVertexNormals(),r(b),o("Meadow",{side:hn});let A=12791850;a(-33,1,-16,18,37,5,5249050,2);for(let x of[-42,-24])a(x,1,-12,2,37,13,A,.92);for(let x of[-16.8,18.8])a(-33,x,-12,18,2,13,A,.92);a(-23,1,-9,1.1,34,3.2,13424073,.49);for(let x of[-12,0,12])a(-23.6,x,-12,2.9,2.6,14,Kn,.36),a(-32,x,-11,14,1,7,8989222,.4);for(let x=0;x<3;x++){let _=-7+x*5;l(-32,_,-10,2.25,5,vh,!0),l(-32,_,-7.4,.86,.2,7233880,!0)}for(let x=0;x<4;x++)a(-28,-10+x*5,-10,3.1,3.8,6,x%2?4816035:vh,.6,.15);a(32,-3,-14,19,33,10,Uf,1.8),a(32,-3,-12,19.2,32.9,.67,Kn,.26);for(let x=0;x<5;x++)a(32,-15+x*6,-8.83,16,1.29,.87,16032279,.4);for(let x of[-14,8])a(22.7,x,-11,2.4,4.2,5,Kn,.53);c([[22,-9,-11],[18,-9,-11],[17,-7,-11],[17,1,-11],[18,3,-11],[22,3,-11]],.83,Kn);let M=-16.7,y=-13.2,w=t.length,E=[[1.25,-8],[2,-7.25],[3.8,-5.4],[4.3,-3.7],[4.46,0],[4.3,3.55],[3.82,4.77],[1.65,7.42],[1.22,8]];r(new vo(E.map(([x,_])=>new ze(x,_)),32).translate(M,0,y),2395331);for(let x=-4;x<=4;x++)r(new $n(4.49-.013*x*x,.085,5,32).rotateX(la/2).translate(M,x*.81,y),5812175);for(let x of[-1,1])l(M,8.1*x,y,1.83,1.8,14872561),l(M,9.22*x,y,1.46,.92,2713755);l(M,-11.35,y,1.72,3.8,Er),l(M,-12,y,1.36,5.3,7122122,!0),l(M,-12,y+2.9,1.16,.62,2650028,!0),c(Array.from({length:24},(x,_)=>{let R=Ar*_/24;return[M+(4.2+.89*dn(R))*hi(R),-13+5.25*dn(R),-17.98]}),.68,13493993,!0);for(let x=w;x<t.length;x++)t[x].translate(0,-1,0);o("Rescue bag, hard case and BVM",{roughness:.55}),r(new Es(1,26,12,0,Ar,0,la/2).scale(4.27,4.73,5.3).rotateX(la/2).translate(M,-14,-17.98),13037294),o("Mask dome",{transparent:!0,opacity:.39,depthWrite:!1,roughness:.2})}function f(){h(116,164,116,164,14734262,(v,u)=>{let m=.56*dn(v*.39+dn(u*.26))+.32*hi(v*.22-u*.34)+.16*dn(v*.63+u*.62),T=Ds(v)%12,S=Ds(u)%12,b=T<3,A=S<3,M=T===5||S===5?12351066:b&&A?1783365:b||A?5468794:13615523,y=jn(((v+2)/22)**5,((u+5)/16)**5),w=jn(((v-25)/9)**4,((u+5)/12)**4);return[-19.45+m*(1-.8*w),oa(v,u)*(.9+.22*m)*(1-.54*y)*(1-.6*w),M]}),a(-2,-5,-19.3,42,30,2,12170666,.98),h(42,30,104,78,16117731,(v,u)=>{let m=v-2,T=u-5,S=(1-(v/21)**6)*(1-(u/15)**6),b=Math.pow(Math.max(0,S),.6)*(1-.99*jn(m/9,(T+6)/10)),A=.4*dn(v*1.7+.24*u)*hi(.23*u)+.38*dn(u*.99+v*.26);return[-18.1+b*(3.3+A)-.94*jn(m/8,(T+7)/9),oa(m,T)*(.95+.13*A)]}),t.at(-1).translate(-2,-5,0),c([[-22,-19,-17.9],[-12,-19.7,-17.8],[9,-19.7,-17.8],[18,-19,-17.9],[18.87,-10,-18],[18,9,-18],[5,9.7,-17.8],[-21,9.1,-17.81],[-22.9,2,-17.8]],.16,13879994,!0);for(let v of[0,2.8])a(27,-5,-19.1+v,14,20.5,.35,9388080,.16);a(27,-5,-17.7,13.6,19.7,2.49,15850675,.3),a(20.4,-5,-17.7,1.1,20.3,3.22,6893351,.54),a(22,-5,-16.1,.19,20,.11,14134625),a(25,-16,-17.9,.6,4,.14,11830068,.06,.22);let g=Array.from({length:24},(v,u)=>[2.12*hi(Ar*u/24),2.63*dn(Ar*u/24)]);for(let v of[-1,1])c(g.map(([u,m])=>[26+u,-5+3.31*v+m,-15.19]),.174,4533022,!0),c([[26,-5+6*v,-15.19],[26.3,-5+6.4*v,-15.59],[25,-5-3*v,-15.9],[23,-5-4.6*v,-15.99]],.127,Kn);c([[26,-4.32,-15.19],[26.8,-5,-14.99],[26,-5.68,-15.19]],.134,5518632),o("Pillow, plaid cover and reading glasses")}}var je=n=>Math.min(1,Math.max(0,n)),de=n=>(n=je(n),n*n*(3-2*n));var E3=Math.hypot(1,.4),C3=1.4,yh=.262/E3,bh=(n,e=0)=>Math.max(0,.875-n)*.4*(1-je(e)),Co=n=>Math.max(-1,Math.min(1,n||0))*C3;function Us(n,e){let t=de(n/.09)*(1-de(e/.16)),i=je((n-.09)/.91),s=(i<.16?i*i/.32:i-.08)/.92;return{reach:t,jaw:s}}function Ro(n,e=0){return e>0?-5.313+22.6*e:3.687-3.044*de((n-.119)/.499)-1.146*de((n-.61)/.246)-4.81*de((n-.853)/.147)}var kf=[["cot","Stretcher"],["grass","Outdoors"],["bed","Bedroom"]];var fn=(...n)=>new W(...n),Lo=fn(0,0,1);function rn(n){let e=new kn;return n.add(e),e}function vt(n,e=.54,t=0){return new es({color:n,roughness:e,metalness:t})}function _n(n,e,t,i=0,s=0,r=0){let o=new zt(e,t);return o.position.set(i,s,r),n.add(o),o}function Oi(n,e,t,i,s){return _n(n,new Tr(...t,2,i),s,...e)}function Xn(n,e,t,i){let s=_n(n,new Es(1,20,14),i,...e);return s.scale.set(...t),s}function Ns(n,e,t,i,s=22){return _n(n,new ji(new li(e.map(r=>fn(...r))),s,t,12,!1),i)}function Qt(n,e,t,i,s,r=i){let o=fn(...e),a=fn(...t),l=a.clone().sub(o),c=_n(n,new As(r,i,l.length(),22),s);return c.position.copy(o.lerp(a,.5)),c.quaternion.setFromUnitVectors(fn(0,1,0),l.normalize()),c}function di(n,e,t,i){let s=Ns(n,e,t,i,24),r=s.geometry.attributes.position,o=s.geometry.parameters.path;for(let a=0;a<=24;a++){let l=a/24,c=o.getPointAt(l),h=(1-.136*l-.062*Math.exp(-(((l-.58)/.033)**2)))*(l>.86?Math.sqrt(1-((l-.86)/.14)**2):1);for(let d=0;d<=12;d++){let p=a*13+d,f=fn().fromBufferAttribute(r,p).lerp(c,1-h);r.setXYZ(p,f.x,f.y,f.z)}}return s.geometry.computeVertexNormals(),s}function R3(n){let e=vt(6338790,.4),t=vt(3574197,.56),i=vt(1332293,.88),s=vt(1065273,.9),r=rn(n),o=rn(n),a=rn(n);function l(d,p){let f=rn(d);f.position.set(3.5*p,-2,.32),f.quaternion.setFromUnitVectors(Lo,fn(p*.57,-.79,.19).normalize()),Qt(f,[0,0,-.58],[0,0,6],2.42,e,2.98),Xn(f,[0,0,-.63],[2.45,2.38,1.45],e);let g=new As(5.42,3.8,27,32,68,!0),v=g.attributes.position;for(let u=0;u<v.count;u++){let m=v.getY(u)+13.5,T=v.getX(u),S=v.getZ(u),b=Math.atan2(T,S),A=.31*Math.sin(2.1*m+1.26*Math.cos(b*2)+.42*Math.sin(b*4))*Math.exp(-.19*m),M=.09*Math.sin(9*b+.31*m)+.14*Math.sin(b*4-.6*m),y=1+(A+M)/4;v.setXYZ(u,T*y,m,S*y)}g.computeVertexNormals(),_n(f,g,i,0,0,4).rotation.x=Math.PI*.5;for(let u=0;u<4;u++){let m=_n(f,new $n(3.13+.125*u,.072,5,36),s,0,0,2.63+.54*u);m.rotation.x=.026}Qt(f,[0,0,2.3],[0,0,5],3.06,i,3.58);for(let[u,m,T,S]of[[1.93,2.99,.1,t],[2.17,3.04,.08,e],[2.34,3.1,.09,i],[4.9,3.86,.26,i],[7,4.06,.39,i]]){let b=_n(f,new $n(m,T,6,30),S,0,0,u);b.rotation.y=.06*Math.sin(u*2)}}l(r,-1),l(o,1),l(a,1),Xn(r,[-2.48,-.37,.07],[2.84,3.61,1.94],e).rotation.z=-.46;for(let d=0;d<4;d++){let p=2.25-d*1.42;di(r,[[-3.1,p-.5,-.4],[-1,p,-1.47],[1.2,p,-1.21],[1.96,p-.15,-.08],[1.37,p-.48,1.17]],.82-.043*d,e)}di(r,[[-3.74,-1.84,.4],[-2.29,-.55,1.47],[-.64,1.28,2.02],[.37,2.66,1.84]],1.1,e),Xn(o,[3.56,-.6,-.07],[2.73,3.54,1.67],e).rotation.z=.48;for(let d=0;d<4;d++){let p=2.04-1.45*d,f=.64*d;di(o,[[4.4,p-.4,-.25],[f+1.55,p,-1.28],[f-.28,p+.13,-1],[f-1,p+.52,.07],[f-.83,p+.39,1.04]],.86-d*.043,e)}di(o,[[4,-2.7,.58],[2.29,-1.18,1.42],[.61,.6,1.47],[-.4,1.72,.91]],1.03,e),Xn(a,[4,-.32,1.49],[3.33,3.45,1.48],e);let c=rn(a),h=rn(a);c.position.set(3.78,-.3,1.3),h.position.set(3.84,.6,1.18),di(c,[[0,0,.5],[-1.83,.2,1.17],[-4.1,.24,.72],[-5.8,-.42,-.25]],.97,e),di(h,[[0,0,-.2],[-2.32,-.55,-.5],[-4.34,-1.35,-.84],[-5.97,-1.9,-.54]],.78,e);for(let d=0;d<3;d++){let p=d*1.33;di(a,[[2.3+p,-.85,1.28],[1.92+p,-2.49,1.88],[2.64+p,-3.48,1.23],[3.18+p,-2.93,.27]],.75,e)}return{left:r,right:o,opening:a,scissor(d){c.rotation.z=-.56*d,h.rotation.z=.185*d,c.rotation.y=-.09*d}}}function L3(n){let e=rn(n),t=vt(10400445,.28,.36),i=vt(2307405,.33,.12),s=vt(1121064,.37),r=vt(8756905,.4);Oi(e,[0,0,0],[3.1,10,2.58],1.02,i),Oi(e,[0,4.7,0],[2.78,2.23,2.24],.45,s),Oi(e,[0,-4.29,-.4],[3.29,2.06,2.82],.48,r);for(let f=0;f<4;f++)Oi(e,[-1.42,-2.64+f,0],[.38,.23,1.85],.1,s);let o=rn(e);o.position.set(.22,9.51,.37),Qt(e,[-2,5.25,.48],[2,5.25,.48],.84,s);for(let f of[-1,1]){Qt(e,[f*1.94,5.25,.48],[f*2.12,5.25,.48],.63,t);for(let g of[-4.88,4.76])Xn(o,[f*5.69,g,.71],[.11,.11,.13],r)}Oi(o,[0,0,0],[12.35,10.28,1.55],.76,i),Oi(o,[0,0,.61],[11.82,9.75,.54],.28,s);for(let f=0;f<3;f++)Oi(o,[6.18,1.64-1.65*f,-.06],[.3,1.16,.77],.11,r);let a=_n(o,new xi(8.66,8.66),new Ts({color:1053981}),0,.16,.91);Xn(o,[5.49,4.08,.93],[.137,.137,.077],new Ts({color:7139248}));let l=rn(e);l.position.set(0,-4.16,-1.11);let c=Array.from({length:31},(f,g)=>{let v=g/30;return[0,1.17*v+3.1*v*v,-12.8*v]}),h=[];for(let f=0;f<=30;f++){let g=f/30,[,v,u]=c[f],m=1.25-.53*g;h.push(-m,v,u,m,v,u,-m,v-.98*(1-g)-.1,u)}let d=new Vt,p=[];d.setAttribute("position",new gt(h,3));for(let f=0;f<90;f+=3)p.push(f,f+1,f+3,f+1,f+4,f+3,f,f+3,f+2,f+2,f+3,f+5);return d.setIndex(p),d.computeVertexNormals(),t.side=hn,_n(l,d,t),Qt(l,[-.72,4.27,-12.8],[.72,4.27,-12.8],.13,t),Ns(l,c.map(([f,g,v],u)=>[1.24-.53*u/30,g,v]),.089,t),Ns(l,c.slice(0,23).map(([f,g,v])=>[-.35,g-.29,v]),.32,i),Xn(l,[-.35,c[22][1]-.29,c[22][2]],[.28,.28,.17],s),{handle:e,monitor:o,glass:a}}function P3(n){let e=rn(n),t=rn(n),i=new li([fn(.79,.05,-9),fn(.87,-.13,1),fn(2.6,.46,7),fn(6,2,10.8),fn(12,6.6,14.3),fn(20,13,18),fn(25,32,16)]);i.arcLengthDivisions=130;let s=vt(556492,.31),r=vt(1124664),o=vt(12774381,.25);o.transparent=!0,o.opacity=.63;let a=vt(1591670),l=vt(4356001),c=(m,T,S)=>{let b=new ji(i,96,T,12,!1),A=_n(m,b,S);return A.frustumCulled=!1,b},h=c(e,.248,s),d=c(t,.516,o),p=_n(t,new ji(new li(i.points.map(m=>m.clone().add(fn(.11,0,.48)))),96,.042,10,!1),a),f=Array.from({length:10},(m,T)=>_n(e,new $n(.25,.023,6,16),r)),g=rn(t);Qt(g,[0,0,-.61],[0,0,.65],.77,l),Qt(g,[0,0,-.18],[0,0,.08],.92,vt(7846100)),Qt(g,[0,0,.64],[0,0,1.08],.65,vt(9753564));let v=Array.from({length:9},(m,T)=>_n(t,new $n(.516,.031,5,14,1.2),r)),u=c(t,.116,vt(8556694,.28,.28));return(m,T)=>{let S=m.misplaced||m.bougie||0,b=m.tube||0,A=m.drift||m.aim||0;if(e.visible=S>.001,t.visible=b>.001,T.right.visible=!!(e.visible||t.visible),!T.right.visible)return;let M=b?.965*(1-de(b/.26)):0,y=m.pull||0,w=y?de((y-.16)/.84):.97*(1-de(S/.32)),E=(C,P,O)=>{let N=Math.floor(P*96);C.setDrawRange(N*72,Math.max(0,Math.ceil(O*96)-N)*72)};E(h,w,1),E(d,M,.97-b*.35),E(p.geometry,M,.97-b*.35);let x=(C,P)=>{C.position.copy(i.getPointAt(P)),C.quaternion.setFromUnitVectors(Lo,i.getTangentAt(P))},_=.97-b*.35;x(g,_),E(u,m.stylet&&!S?Math.max(M+.019,de((y-.16)/.84)):1,Math.min(1,_+.043)),v.forEach((C,P)=>{let O=.363+P*.026-.195*b;C.visible=O>M+.026&&O<_,C.visible&&x(C,O)}),f.forEach((C,P)=>{let O=.1+P*.085-.18*S+.24*y;C.visible=O>w&&O<1,C.visible&&x(C,O)}),e.rotation.z=t.rotation.z=-.17*A;let R=b?.42+(S?.31*de(b/.083):.51)*(1-de((b-.079)/.38))-.04*b:.42+.51*(1-de(S/.54));T.right.position.copy(i.getPointAt(R)).applyAxisAngle(Lo,-.17*A),T.right.rotation.set(0,-.12,-.5-.17*A)}}function I3(n){let e=rn(n),t=vt(14935790,.25),i=vt(14872561,.3),s=vt(2180436),r=vt(2124968,.4),o=vt(12242391,.34),l=Ns(e,[[0,0,-8],[0,.11,-2],[0,0,1],[.46,.04,3.8],[1.8,.27,6],[4,.74,8],[7,1,10]],.482,t,32).geometry,{position:c}=l.attributes;for(let p=0;p<=32;p++){let f=l.parameters.path.getPointAt(p/32),g=1+.42*de((p/32-.38)/.62);for(let v=0;v<=12;v++){let u=13*p+v,m=fn().fromBufferAttribute(c,u).lerp(f,1-g);c.setXYZ(u,m.x,m.y,m.z)}}l.computeVertexNormals(),_n(e,new $n(.406,.076,8,22),i,0,0,-8),Qt(e,[0,0,-7.995],[0,0,-7.9],.33,s);for(let p of[-1,1])Xn(e,[p*.47,.02,-7.12],[.045,.142,.244],s);let h=[5.1,.85,8.8];Qt(e,h,[9.2,1.21,11.5],.66,t,.695),Qt(e,[8.8,1.17,11.23],[10.1,1.31,12.11],.76,r);for(let p=0;p<5;p++)_n(e,new $n(.754,.049,5,20),r,8.93+.232*p,1.18+.025*p,11.32+.157*p).quaternion.setFromUnitVectors(Lo,fn(1.3,.14,.88).normalize());return Qt(e,[9.92,1.29,12.01],[10.87,1.37,12.64],.55,i),Ns(e,[[10.65,1.34,12.51],[13.1,1.5,13.8],[16,1.4,14.3],[24,-2,14],[42,-11,6]],.56,o),(p,f,g,v)=>{if(e.visible=!v&&g>.001&&!p.oxygenating,!e.visible)return;let u=je(p.parked??p.salad??0),m=de(g/.68),T=1-m,S=(p.sweep||0)*Math.PI,b=Math.sin(S)*(1-u),A=Math.sin(2*S)*b;if(e.rotation.set(.06+.08*u,.17*T+.34*u,-.13-2.03*u+.16*A,"ZXY"),e.position.set(32*T+1.22-3.16*u+.94*A,-.28-.54*u+.49*b-1.87*T,10.2*T-1.49*(1-T)*u),!f.right.visible){let M=de((u-.65)/.28);f.right.visible=M<1,f.right.position.set(...h).applyQuaternion(e.quaternion).add(e.position),f.right.position.x+=36*M,f.right.position.z+=5.4*M,f.right.rotation.set(0,-.12,-.53-.31*u)}}}function D3(n){let e=rn(n),t=vt(15399162,.32),i=vt(12971249,.2);i.transparent=!0,i.opacity=.26,i.depthWrite=!1;let s=vt(3574462,.52),r=vt(2250370,.51),o=Array.from({length:26},(f,g)=>{let v=g/25*Math.PI*2;return[(4.02+.93*Math.sin(v))*Math.cos(v),-.87+5.52*Math.sin(v),-.5+.65*Math.sin(v)**2]});Ns(e,o,.63,t,54),Xn(e,[0,-.87,0],[4.03,5.39,4.31],i),Qt(e,[0,-.55,3.56],[0,-.55,6.32],1.48,t),Qt(e,[0,-.55,6.34],[0,-.55,6.71],1.09,r),Qt(e,[.9,-.55,5.78],[8,-.55,5.78],1.21,t),Xn(e,[0,-.55,6.86],[1.1,1.1,.38],r),Qt(e,[3.3,-.55,5.78],[4.5,-.55,5.78],1.43,r);let a=rn(e);a.position.set(14.9,-.55,5.78),Xn(a,[0,0,0],[8.62,4.46,4.46],s);for(let f=-5;f<=5;f++)_n(a,new $n(4.46*Math.sqrt(1-(f*.1)**2),.085,5,28),t,f*.862,0,0).rotation.y=Math.PI*.5;Qt(e,[22,-.55,5.78],[25,-.55,5.78],1.54,t),Ns(e,[[24,-.55,5.78],[26.4,-2,4.42],[27,-13,3],[25,-24,1],[30,-36,-6]],.28,s);let l=vt(6863585,.45),c=vt(1529673,.82);for(let f of[-1,1]){let g=rn(e);g.scale.x=f,Qt(g,[5.8,-4,2.8],[17,-29,14],2.88,c,5.92),Qt(g,[4.7,-2.2,2.55],[6.2,-5.32,3.04],2.49,l,2.88),Xn(g,[4.52,-.94,2.55],[2.28,3.58,1.48],l).rotation.z=.22,di(g,[[4.12,-1.78,2.88],[2.71,-.74,3.47],[2.1,1.2,3.7],[1.68,3.05,2.79]],1.08,l);for(let v=0;v<4;v++){let u=4.71+v*.47,m=5.68-v*1.48;di(g,[[u,-.55-v*.48,2.73],[u+.88,m-2.4,1.69],[u+1.09,m-1.34,-1.62],[u-.26,m-.33,-4.12],[u-1.5,m,-5.24]],.75-v*.036,l)}}let h=rn(e),d=vt(1981529,.83),p=vt(5021905,.46);Qt(h,[20.4,4.9,10],[38.2,19,7.4],3.43,d,5.36),Xn(h,[17.78,2.13,9.76],[4.23,3.16,1.68],p).rotation.z=.38,di(h,[[18.9,2.22,10.5],[16.57,3.26,9.57],[14.55,3.37,8.66],[12.46,3.09,7.97]],1.04,p);for(let f=0;f<4;f++){let g=13.14+f*1.54,v=.39*Math.abs(f-1.5);di(h,[[g+.45,1.94,10],[g,-.88,10.4-v],[g-.21,-3.36,9.64-v],[g-.46,-4.94,7.68-v],[g-.77,-4.97,6.22]],.84-f*.041,p)}return(f,g)=>{if(e.visible=!!f.oxygenating&&!f.tube&&!f.suction&&!f.blade,!e.visible)return;let v=je(f.breath||0),u=f.mask?.leak?1:0;e.rotation.y=.178*u,e.position.z=.77*u,a.scale.set(1,1-.255*v,1-.195*v),g.opening.visible=!1,g.left.visible=g.right.visible=!1,h.position.set(0,.52*v,-.83*v)}}function Of(n="cot"){let e=document.createElement("canvas"),t=e.getContext("webgl2",{alpha:!1,antialias:!0,preserveDrawingBuffer:!0});if(!t)return null;let i=new br({canvas:e,context:t,antialias:!0});i.setSize(800,800,!1);let s=new _r,r=new cn(42,1,.35,220),o=new na(n==="grass"?16773080:16774891,2);o.position.set(-18,-9,20);let a=new na(n==="bed"?16762518:13887226,.88);a.position.set(15,22,8),s.add(new _o(16777215,8754851,1.19),o,a),s.background=new tt(4805975);let l=Df(),c=rn(s);s.add(Nf(n)),c.add(l.group);let h=vt(n==="bed"?13946819:6458020,.89),d=Oi(s,[0,-6.8,-19],[22,24,2],.94,h),p=Oi(s,[0,6,-19],[39,42,2],.91,h),f=p.geometry.attributes.position;for(let _=0;_<f.count;_++){let R=1-.84*de((f.getY(_)+4)/25);f.setZ(_,(f.getZ(_)+1)*R-1)}p.geometry.computeVertexNormals();let g=R3(c),v=L3(c),u=P3(c),m=I3(c),T,S=new mo(document.createElement("canvas"));S.colorSpace=Un,S.minFilter=En,S.generateMipmaps=!1,v.glass.material.map=S;let b=S.image;b.width=b.height=512;let A=b.getContext("2d");function M(){A.fillStyle="#142536",A.fillRect(0,0,512,512)}M();let y=!1,w=!1;function E(_,R){if(w||t.isContextLost())return null;let C=R.torso||0,P=R.head||0,O=C*4+P*3;c.position.z=O,p.visible=C>.01,p.scale.z=2*C,p.position.z=-19+2*C,d.visible=P>.01,d.scale.z=1.5*P,d.position.z=-19+4*C+1.5*P;let N=R.blade||0,Q=N,F=.8*de(Q/.41)+.2*de((Q-.32)/.33),oe=R.turn||0,le=de((N-.64)/.36),re=R.overdeep||0,{jaw:ue}=Us(R.jaw??1,Q),be=je(Math.max(R.suction||0,R.salad||0))*de((ue-.72)/.26),V=de((R.jaw??1)/.12)*(1-de(Q/.107))*(1-de(be/.36));l.pose(R.oxygenating?.29:ue,C,P,(R.breath||0)*(R.mask?.leak?.13:1));let J=!!R.ramping,ye=R.rampLook??(J?1:0);g.opening.visible=!J&&V>0&&!R.withdraw&&!(R.tube>0||R.bougie>0||R.misplaced>0),g.opening.position.set(2.05+31*Math.max(1-V,ye),.02,.14+5.12*(1-V)),g.scissor(ue);let fe=1-de((Q-.007)/.153),Ae=J||R.withdraw>=.999||R.oxygenating;v.handle.visible=g.left.visible=!Ae,v.handle.position.set(-.48-14.45*fe+.96*oe,-.26+1.36*fe+2.73*F+1.48*le-1.76*re,17.22-13.62*F+1.22*le-2.1*re),v.handle.rotation.set(-.055+.16*fe+.121*F,-.84*fe-.129*oe,-.09-.28*fe+.16*oe),v.monitor.rotation.y=.35*fe,v.monitor.rotation.x=.38-.18*fe,v.handle.position.x-=26*Math.max(ye,de(((R.withdraw||0)-.87)/.127)),g.left.position.copy(v.handle.position),g.left.rotation.copy(v.handle.rotation),u(R,g),m(R,g,be,!!J),R.oxygenating&&(T??=D3(c)),T?.(R,g),l.contact(v.handle.visible?v.handle:null,g.opening.visible?g.opening:g.right.visible?g.right:null,F);let ge=de(Q/.7);if(r.position.set(ye*14.7+.69*oe-.55*fe,-30+4*ge,63+O-8.3*ge+2.35*fe-ye*O*.64),r.lookAt(.6*oe,1.42+1.25*ge+2.15*fe*(1-ye),O-ye*O*.46),_&&!J&&!R.exterior&&Q>=.2){let Ue=_.width/_.height;v.glass.scale.set(Math.min(1.22,Ue),Math.min(1,1.22/Ue),1),A.drawImage(_,0,0,512,512),y=!0,S.needsUpdate=!0}else y&&(v.glass.scale.set(1,1,1),M(),y=!1,S.needsUpdate=!0);return v.glass.material.color.set(16777215),i.render(s,r),e}function x(){if(w)return;w=!0;let _=new Set;s.traverse(R=>{R.geometry&&_.add(R.geometry);for(let C of[].concat(R.material||[]))C.map&&_.add(C.map),_.add(C)}),_.forEach(R=>R.dispose()),i.dispose(),i.forceContextLoss()}return{render:E,dispose:x}}var _h=[["Dental injury during laryngoscopy","https://pmc.ncbi.nlm.nih.gov/articles/PMC9731933/"],["IARC \xB7 Anatomy of the oropharynx","https://www.ncbi.nlm.nih.gov/books/NBK611818/?report=printable"],["StatPearls \xB7 Epiglottic vallecula","https://www.ncbi.nlm.nih.gov/sites/books/NBK538223/?report=reader"],["Vocal fold anatomy","https://pmc.ncbi.nlm.nih.gov/articles/PMC4263806/"],["PUMA \xB7 Recognising oesophageal intubation","https://associationofanaesthetists-publications.onlinelibrary.wiley.com/doi/full/10.1111/anae.15817"],["Tonsil size and throat width \xB7 Table 1","https://pmc.ncbi.nlm.nih.gov/articles/PMC10297212/"]],Po={teeth:["Incisors","The blade can damage the upper front teeth if it pivots against them during the lift.",0],vallecula:["Vallecula","This pocket lies between the tongue base and the epiglottis. A seated curved blade can lift the epiglottis indirectly.",2],tongue:["Tongue","Moving the base of the tongue forward helps expose the vocal cords.",2],uvula:["Uvula","This small piece of tissue hangs from the soft palate. It helps locate the center of the mouth as the blade enters.",1],tonsil:["Palatine tonsil","The tonsils sit on either side of the throat. Enlarged tonsils can leave less room for the blade and tube.",5],epiglottis:["Epiglottis","This flap just beyond the tongue can hide the airway opening. Lifting it can reveal the vocal cords.",2],folds:["True vocal folds","These are the vocal cords. Their inner edges frame the opening the tube passes through.",3],glottis:["Glottic opening","The tube passes through this gap between the vocal cords to enter the windpipe.",4],arytenoids:["Arytenoids","These two bumps mark the back of the airway opening. A tube entering the windpipe passes in front of them.",4],esophagus:["Esophageal inlet","This opening leads to the stomach and can look like the airway. Sustained exhaled CO\u2082 on waveform capnography helps rule out a tube in the esophagus.",4],blade:["Laryngoscope blade","The blade lifts the epiglottis to reveal the vocal cords. The Macintosh lifts from a pocket at the tongue base, while the Miller lifts the flap directly.",2]};var ca="http://www.w3.org/2000/svg";function Io(n,e=900,t=600){let i=document.createElement("div");i.className="aw-map",n.before(i),i.append(n);let s=document.createElement("div"),r=document.createElement("div"),o=document.createElementNS(ca,"svg"),a=document.createElement("div");o.setAttribute("viewBox","0 0 "+e+" "+t),o.setAttribute("preserveAspectRatio","none"),o.setAttribute("aria-hidden","true"),s.className=r.className="aw-keyline",a.className="aw-reading",a.setAttribute("role","status"),a.hidden=!0,i.prepend(s),i.append(o,r);let l=i.closest(".sk-grid")?.querySelector(".aw-description");l?l.prepend(a):i.after(a);let c="",h="",d="",p="",f=[];function g(u){if(c!==u){c=u;for(let{b:m,g:T}of f){let S=m.dataset.region===u;T.setAttribute("opacity",!u||S?"1":".32"),m.setAttribute("aria-pressed",String(S))}if(a.hidden=!u,a.replaceChildren(),u){let[m,T,S]=Po[u],b=document.createElement("strong"),A=document.createElement("small");if(b.textContent=m,A.textContent=_h[S][0],document.body.hasAttribute("data-sources")){let M=document.createElement("a");M.href=_h[S][1],M.target="_blank",M.rel="noopener noreferrer",M.textContent=A.textContent,A.replaceChildren(M)}a.append(b,document.createTextNode(" "+T),A)}}}function v(u,m){let T=document.createElement("button"),S=document.createElementNS(ca,"g");T.type="button",T.dataset.region=m,T.textContent={glottis:"Glottis",folds:"Vocal folds",tonsil:"Tonsil",blade:"Blade",esophagus:"Esophagus"}[m]||Po[m][0],T.setAttribute("aria-pressed","false"),T.onpointerenter=A=>{A.pointerType==="mouse"&&g(m)},T.onpointerleave=A=>{A.pointerType==="mouse"&&document.activeElement!==T&&g(h)},T.onfocus=()=>g(m),T.onblur=A=>{a.contains(A.relatedTarget)||g(h)},T.onclick=()=>{h=h===m?"":m,g(h)};let b=["#172234","#fff4b2"].map((A,M)=>{let y=document.createElementNS(ca,"g");y.setAttribute("stroke",A),y.setAttribute("fill","none"),y.setAttribute("stroke-width",String((M?3.3:7)*e/900)),y.setAttribute("stroke-linecap","round"),y.setAttribute("stroke-linejoin","round");let w=document.createElementNS(ca,"path"),E=document.createElementNS(ca,"circle");return y.append(w,E),S.append(y),{line:w,circle:E}});u.append(T),o.append(S),f.push({b:T,g:S,strokes:b})}return(u,m=!0)=>{let T=m?u.filter(([y,w,E])=>Po[y]&&w>6&&w<e-6&&E>6&&E<t-6).slice(0,6):[],S=[[],[]];for(let y of T)S[+(y[2]>=t*.49&&y[0]!=="glottis")].push(y);for(let[y,w]of[[0,1],[1,0]])S[y].length>3&&(S[y].sort((E,x)=>y?x[2]-E[2]:E[2]-x[2]),S[w].push(...S[y].splice(3)));S.forEach(y=>y.sort((w,E)=>w[1]-E[1]));let b=m?S.map(y=>y.map(w=>w[0]).join(" ")).join("|"):"off";if(p!==b){let y=T.some(w=>w[0]===h)?h:"";p=b,d="",h="",g(""),f=[],s.replaceChildren(),r.replaceChildren(),o.replaceChildren(),i.classList.toggle("aw-marked",m);for(let w=0;w<2;w++)for(let[E]of S[w])v(w?r:s,E);y&&(h=y,g(y))}let A=S.flat().map(y=>y.slice(1).map(Math.round).join(",")).join("|");if(d===A)return;d=A;let M=0;S.forEach((y,w)=>y.forEach(([,E,x,_],R)=>{let C=f[M++].strokes,P=(R+.5)/y.length*e,O=w?t:0,N=Math.atan2(x-O,E-P),Q=E-_*Math.cos(N),F=x-_*Math.sin(N),oe=Math.min(e*.022,Math.hypot(Q-P,F-O)*.78),le="M"+Q+" "+F+" L"+P+" "+O+" M"+(P+oe*Math.cos(N-.51))+" "+(O+oe*Math.sin(N-.51))+" L"+P+" "+O+" L"+(P+oe*Math.cos(N+.51))+" "+(O+oe*Math.sin(N+.51));for(let{line:re,circle:ue}of C)re.setAttribute("d",le),ue.setAttribute("cx",E),ue.setAttribute("cy",x),ue.setAttribute("r",_)}))}}var Do;function Mh(){if(Do)return Do;let n=256,e=n*n,t=142109,i=()=>(t=Math.imul(1664525,t)+1013904223>>>0)/4294967296,s=(c,h)=>(c&255)+((h&255)<<8),r=new Uint8Array(e);function o(c,h,d,p,f,g){let v=0,u=p*(.45+i()*.3);for(let m=0;m<p;m++){v=v*.87+(i()-.5)*.059,d+=v+.031*Math.sin(1.6*m),c+=.72*Math.cos(d),h+=.72*Math.sin(d);let T=f*(1-m/p*.86)*(g===2?Math.min(1,(m+3)/19):1);for(let S=Math.floor(c)-1;S<=c+2;S++)for(let b=Math.floor(h)-1;b<=h+2;b++){let A=s(S,b),M=Math.max(0,1-((c-S)**2+(h-b)**2)/(T+.63)**2);r[A]=Math.max(r[A],Math.min(255,Math.round(M*278*T)))}g&&m===Math.floor(u)&&o(c,h,d+(i()<.5?1:-1)*(.33+.51*i()),p*.57,f*.62,g-1)}}for(let c=0;c<38;c++)o(i()*n,i()*n,i()*6.283,41+i()*99,.55+.67*i(),2);let a=new Uint8Array(e*4),l=new Uint8Array(e);for(let c=0;c<e;c++)l[c]=i()*256;for(let c=0;c<n;c++)for(let h=0;h<n;h++){let d=s(h,c),p=d*4,f=0;for(let g=-2;g<=2;g++)for(let v=-2;v<=2;v++)f+=r[s(h+g,c+v)];a[p]=r[d],a[p+1]=Math.min(255,f/12),a[p+2]=128+(l[s(h+1,c)]-l[s(h-1,c)]>>1),a[p+3]=128+(l[s(h,c+1)]-l[s(h,c-1)]>>1)}return Do=a,Do}var ks;function Ff(n){if(!ks){let e=Mh();ks=document.createElement("canvas"),ks.width=ks.height=256;let t=ks.getContext("2d"),i=t.createImageData(256,256),s=i.data;for(let r=0;r<e.length;r+=4){let o=e[r]*.24+e[r+1]*.13+(e[r+2]-128)*.17,a=o>0;s[r]=a?122:255,s[r+1]=a?34:238,s[r+2]=a?58:214,s[r+3]=Math.abs(o)}t.putImageData(i,0,0),ks=t.canvas}return n.createPattern(ks,"repeat")}function Bf(){return Vf(Mh(),256)}function zf(){let e=new Uint8Array(65536),t=76315,i=()=>(t=Math.imul(1664525,t)+1013904223>>>0)/4294967296;for(let s=0;s<e.length;s++)e[s]=i()*256;return Vf(e,128)}function Vf(n,e){let t=new po(n,e,e,Wn);return t.wrapS=t.wrapT=Yr,t.generateMipmaps=!0,t.minFilter=cf,t.magFilter=En,t.needsUpdate=!0,t}function ei(n,e){return new Qn({side:hn,vertexColors:!0,uniforms:{...n,kind:{value:e}},vertexShader:`
      varying vec3 pos,vc,eye,norm;
      varying vec2 sheet;
      void main(){
        pos=(modelMatrix*vec4(position,1.)).xyz;vc=color;sheet=uv;
        vec4 p=modelViewMatrix*vec4(position,1.);
        eye=p.xyz;norm=normalMatrix*normal;
        gl_Position=projectionMatrix*p;
      }`,fragmentShader:`
      varying vec3 pos,vc,eye,norm;
      varying vec2 sheet;
      uniform vec3 lightPoint,tip,leafEdge;
      uniform sampler2D grain,mucosaMap;
      uniform float effects,kind,noisePhase;
      float bell(float x){return exp(-x*x);}
      void main(){
        vec3 base=vc;
        vec3 n=normalize(norm);
        vec3 v=normalize(-eye);
        if(dot(n,v)<0.)n=-n;
        vec3 lamp=(viewMatrix*vec4(lightPoint,1.)).xyz;
        vec3 l=normalize(lamp-eye);
        float dist=length(lamp-eye);
        float detail=0.;
        float shade=1.;
        if(kind>3.5){
          // Matte nitrile, with a fine pebbled surface and diffuse key.
          vec3 grit=texture2D(grain,sheet*vec2(1.5,2.3)).rgb-.5;
          n=normalize(n+effects*.057*grit);
          vec3 key=normalize(vec3(-.52,.61,.8));
          float k=.48+.54*max(0.,dot(n,key));
          float spec=pow(max(0.,dot(n,normalize(key+v))),28.);
          vec3 glove=base*k+vec3(.162,.184,.188)*spec+.038*grit;
          glove+=vec3(.061,.13,.166)*pow(1.-abs(dot(n,v)),3.);
          gl_FragColor=vec4(glove,clamp(-eye.z/20.,0.,1.));
          return;
        }
        if(kind<.5){
          // Fine stippling, broad translucent mottling and bifurcating
          // capillary traces. The grain remains fixed when motion is reduced.
          vec2 p=pos.xy+vec2(.417,.73)*pos.z+noisePhase;
          vec3 a=texture2D(grain,p*.038).rgb-.5;
          vec3 b=texture2D(grain,p*.144).rgb-.5;
          vec3 c=texture2D(grain,p*.426).rgb-.5;
          // Leaf and fold coordinates deform with their meshes. Protect
          // the pale medial edges from the neighbouring vascular wash.
          bool folds=kind>.1;
          bool leaf=kind<-.5&&kind> -1.5;
          float cord=folds?(1.-smoothstep(.314,.392,min(sheet.x,1.-sheet.x)))*
            (1.-smoothstep(.06,.157,sheet.y)):0.;
          vec2 mapUV=leaf?sheet*vec2(1.68,.73):folds?sheet*vec2(3.,1.325):
            kind< -3.5?sheet*vec2(1.35,2.7):p*.45;
          vec4 net=texture2D(mucosaMap,mapUV+noisePhase);
          float vessel=(net.r*.41+net.g*.132)*(1.-cord);
          vec3 wash=vec3(.047,.088,.07)*a.x+.045*b.y+.029*c.z;
          base+=effects*(wash-vessel*vec3(.067,.188,.122));
          vec3 d=effects*(.072*a+.055*b+.043*c+vec3(net.ba-.5,0.)*.12);
          n=normalize(n+d);detail=c.y*effects;
          if(folds){
            // The bevel is an optical edge on the existing contact planes.
            float edge=bell((sheet.y-.031)*35.);
            float channel=bell((sheet.y-.151)*22.);
            float band=sin(sheet.y*397.+sin(sheet.x*68.)*.56+a.z*.85);
            base+=cord*(vec3(.009,.047,.078)+vec3(.016,.021,.026)*band);
            shade*=.621+.379*smoothstep(0.,.045,sheet.y);
            shade*=1.-.294*channel*(1.-smoothstep(.322,.437,min(sheet.x,1.-sheet.x)));
            base+=vec3(.046,.043,.038)*edge;
            // Light falls into the creases at the posterior mounds.
            float crease=pos.y+1.22+.078*sin(5.1*pos.x);
            shade*=1.-.18*bell(crease*9.)*bell((abs(pos.x)-.74)*2.95);
          }
          // Local contact dimming under the leaf and along the tube.
          if(kind<-1.5){
            // Enamel has a softer rolloff than the adjacent wet mucosa.
            // Fine detail travels with mouth UVs as the jaw opens.
            vec2 st=sheet;
            vec3 h=texture2D(grain,st*vec2(4.,1.5)+noisePhase).xyz-.5;
            vec3 f=texture2D(grain,st*vec2(1.,.273)+noisePhase).xyz-.5;
            if(kind< -5.5){
              base=vc+vec3(.04,.031,.028)*a.x;
              n=normalize(n-d+effects*.019*f);
              shade*=.86+.14*smoothstep(11.,12.9,pos.z);
            }else if(kind< -4.5){
              base=vc+effects*(a*.043+.043*b.z+.058*f.x+.035*h.x);
              n=normalize(n+effects*.053*h);
            }else if(kind< -3.5){
              float grains=effects*smoothstep(.38,.68,st.y);
              f=texture2D(grain,st*vec2(1.65,4.57)+noisePhase).xyz-.5;
              h=texture2D(grain,st*vec2(3.46,8.91)+noisePhase).xyz-.5;
              float groove=bell((st.x-.498+.004*a.y)*81.);
              base+=grains*(.099*f.x+.07*h.y-.102*groove);
              n=normalize(n+grains*(.232*f+.175*h));
            }else if(kind> -2.5){
              float crease=bell(sin(st.x*389.5575+1.53*st.y+f.x*3.46)*2.7);
              base+=effects*(.062*f.x+.029*h.z-.054*crease);
              n=normalize(n+effects*(.051*h+.142*f));
              shade*=.66+.34*smoothstep(.01,.268,st.y);
            }
          }else if(kind<-.5){
            // Fine vessels are attached to the moving leaf. A raised rounded
            // margin retains a continuous moist highlight at different angles.
            float s=sheet.x,t=sheet.y*.833333;
            float edge=bell((t-.638)*6.15)*bell((s-.5)*2.18);
            base+=effects*edge*vec3(.028,.041,.022);
            // Longitudinal striae and broken highlights travel with the
            // curved margin, including when the camera stops or reverses.
            vec2 q=vec2(s*1.75,t*.65)+noisePhase;
            vec3 mucosa=texture2D(grain,q*.163).rgb-.5;
            float ridge=sin(67.*s+5.*t+2.4*sin(13.*s+6.*t)+mucosa.y);
            base+=effects*(vec3(.065,.108,.084)*mucosa.x+.027*ridge);
            n=normalize(n+effects*(.105*mucosa+vec3(.037*ridge,0.,0.)));
            detail+=.45*mucosa.z;
            shade-=.19*bell((t-.269)*6.);
          }else{
            float sy=leafEdge.y-pos.y-.296*pos.x*pos.x;
            shade-=.362*bell((sy-.056)*3.19)*bell(pos.x*.841)*smoothstep(.14,.891,leafEdge.z-pos.z);
            shade-=.11*bell((sy+.327)*4.3)*bell(pos.x*.698)*smoothstep(.07,.69,leafEdge.z-pos.z);
          }
          float dz=tip.z-pos.z;
          shade-=.36*bell(length(pos.xy-tip.xy)*2.18)*smoothstep(-.12,.27,dz);
          shade*=1.-.254*smoothstep(.13,1.46,-pos.z);
        }
        float incidence=max(dot(l,n),0.);
        float shine=max(dot(n,normalize(l+v)),0.);
        float attenuation=1.27/(1.+.015*dist*dist);
        float beam=.68+.32*smoothstep(.67,.997,-normalize(eye).z);
        float direct=clamp(attenuation*beam,.105,1.16);
        vec3 col=base*(vec3(.316,.199,.18)+direct*(.296+.49*incidence));
        if(kind>2.5){
          float u=sheet.x,d=sheet.y*8.;
          float f=abs(dot(v,n));
          float rim=pow(1.-f,3.);
          float gleam=bell((f-.74)*19.)+.55*bell((f-.34)*28.);
          float a=.4+.31*rim;
          if(base.x>1.5){
            base.x=.81;
            a=.17+.38*rim+.42*step(.453,abs(sheet.y-.5));
          }else{
            float stripe=1.-smoothstep(.012,.019,abs(u-.278));
            float mark=min(abs(d-.658),min(abs(d-1.866),abs(d-2.033)));
            float line=1.-smoothstep(.032,.049,mark);
            float tick=abs(fract((d-.23)*4.)-.5);
            if(d>2.2&&tick<.057&&(abs(u-.382)<.047||fract(d-.6)<.05))line=1.;
            base=mix(base,vec3(.018,.247,.753),stripe);
            base=mix(base,vec3(.017,.04,.061),line);
            a+=.56*max(line,stripe);
          }
          col=base*(.81+.18*incidence)+vec3(.88,.978,1.)*(.21*rim+.41*gleam+.46*pow(shine,68.));
          gl_FragColor=vec4(col,min(1.,a+.18*gleam));
          return;
        }else if(kind>.5){
          col=base*(.49+.464*incidence);
          col+=vec3(.37,.397,.42)*pow(shine,34.);
          col+=vec3(.108,.139,.15)*pow(1.-abs(dot(n,v)),2.);
        }else{
          vec3 sheen=vec3(1.,.926,.839)*direct;
          float wet=kind< -5.5?.54:kind< -4.5?.11:kind< -3.5?1.03:.92;
          col+=wet*effects*sheen*(.081*pow(shine,21.)+(.27+detail*.381)*pow(shine,122.)
            +.51*pow(shine,532.)*smoothstep(-.18,.245,detail));
          if(kind<-.5&&kind> -1.5)col+=effects*sheen*bell((sheet.y*.833333-.665)*11.)*(.071+detail*.082);
          col+=vec3(.054,.03,.019)*direct*(1.-incidence);
          // Diffuse warm bounce over the illuminated supraglottic tissue.
          float scatter=smoothstep(-.31,.72,pos.z)*(.74+.26*sin(pos.x*2.1-pos.y));
          col+=vec3(.039,.064,.042)*scatter*(.84-.36*incidence);
          if(kind<-.5)col+=vec3(.039,.057,.042)*bell((sheet.y*.833333-.627)*6.8);
          float outside=smoothstep(13.4,17.46,lightPoint.z);
          float openLight=smoothstep(6.17,13.32,pos.z);
          float shadow=mix(.212,1.,openLight);
          shadow*=1.-.343*smoothstep(.86,1.94,abs(pos.x))*(1.-smoothstep(11.55,13.23,pos.z));
          if(kind< -1.5&&kind> -2.5)shadow+=.029;
          if(kind< -2.5&&kind> -3.5)shadow*=.64;
          if(kind< -5.5)shadow*=.867+.089*smoothstep(0.,.18,sheet.y)-.274*smoothstep(.47,.85,sheet.y);
          if(kind< -3.5&&kind> -4.5)shadow+=.094;
          if(kind<.5&&kind>-.5&&outside>.01)shadow+=.091*bell((pos.z-10.31)*1.94);
          if(kind>-.5){
            // The lamp grazes the first rings. The deeper bore stays dim.
            float sub=smoothstep(.002,.28,-pos.z);
            float bounce=sub*exp(min(0.,pos.z)*.42)*(.51+.49*smoothstep(-.49,.56,pos.y));
            col+=bounce*(base*vec3(.42,.401,.428)+vec3(.082,.048,.042));
          }
          col*=shade*mix(vec3(1.),vec3(shadow+.042,shadow,shadow+.022),outside);
          // Roll the shoulder into warm highlights before the 8-bit target
          // clips each channel. This preserves texture under the lamp.
          vec3 peak=max(col-.828,vec3(0.));
          col-=peak*peak/(peak+.191);
        }
        // Alpha carries linear eye depth for the optical focus pass.
        gl_FragColor=vec4(col,clamp(-eye.z/20.,0.,1.));
      }`})}function Hf(n){let e=new Qn({depthTest:!1,depthWrite:!1,uniforms:{field:{value:n},optics:{value:new Lt},orientation:{value:3}},vertexShader:`
      varying vec2 xy;
      void main(){xy=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
      varying vec2 xy;
      uniform sampler2D field;
      uniform vec4 optics;
      uniform float orientation;
      // Small, repeatable variations in reflected and transmitted light.
      float cell(vec2 p){
        vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
        h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
      float plume(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(cell(i),cell(i+vec2(1.,0.)),f.x),
                   mix(cell(i+vec2(0.,1.)),cell(i+1.),f.x),f.y)-.5;
      }
      float bubbles(vec2 p){
        vec2 i=floor(p);
        float v=cell(i);
        vec2 delta=fract(p)-.5+(vec2(cell(i+.34),cell(i+.8))-.5)*.61;
        delta.y*=1.23;
        float radius=.043+.124*v*v;
        float r=length(delta)/radius;
        float glint=length(delta/radius-vec2(-.39,.65));
        return (.186-.15*smoothstep(.13,.87,r))*(-1.+smoothstep(.82,1.,r))
             +.57*(1.-smoothstep(.0,.37,abs(r-.92)))*(.47+delta.y/radius*.43)
             +.88*(1.-smoothstep(.05,.49,glint));
      }
      void main(){
        vec2 p=2.*xy-1.;
        vec4 sample0=texture2D(field,xy);
        float dz=abs(sample0.a*20.-optics.z);
        // Resolve jagged silhouettes at the rim and blade with the same
        // four-tap focus kernel. Keep detail sharp inside each surface.
        float edgeAA=smoothstep(.36,.93,fwidth(sample0.r)+fwidth(sample0.g));
        float blur=max(optics.w*smoothstep(.96,4.45,dz)*.004,edgeAA*fwidth(xy.x)*.82);
        vec2 x=vec2(blur,0.),y=x.yx;
        vec3 c=sample0.rgb;
        if(blur>.0005)c=.25*c+.1875*(texture2D(field,xy+x).rgb+texture2D(field,xy-x).rgb
          +texture2D(field,xy+y).rgb+texture2D(field,xy-y).rgb);
        float amount=optics.x,t=optics.y;
        if(amount>.001){
          float edge=.505-1.415*(1.-amount)+.021*sin(t)+.044*sin(6.74*p.x+.31*t)+.05*p.x*p.x;
          float depth=edge-p.y;
          float cover=smoothstep(-.003,.008,depth)*smoothstep(0.,.26,amount);
          if(cover>.001){
            // Surface follows the same edge used by the landmark mask.
            // Deeper folds move more slowly than the thin layer up top.
            vec2 flow=vec2(p.x,depth);
            flow.x+=.05*sin(.58*t-depth*4.)+.023*sin(p.x*6.9+.4*t);
            flow.y+=.041*sin(8.5*p.x-.47*t)+.018*sin(19.*p.x+.69*t);
            vec2 q=flow*vec2(3.7,8.6)+vec2(0.,.26*sin(t*.89));
            float body=plume(q)+.62*plume(q*2.146)+.34*plume(q*4.95)+.19*plume(q*12.218);
            vec3 film=mix(vec3(.92,.72,.579),vec3(.296,.071,.078),smoothstep(-.15,1.04,depth));
            film+=vec3(.296,.289,.247)*body;
            film+=vec3(.164,.147,.111)*(1.-smoothstep(.0,.072,abs(body-.39)));
            vec2 froth=vec2(flow.x,depth+.019*sin(7.*p.x-.47*t));
            film+=vec3(.878,.794,.709)*(bubbles(froth*4.18)+.65*bubbles(froth*10.83+.51));
            float glint=.56+.24*sin(p.x*17.+t)+.21*sin(p.x*41.-t);
            film+=vec3(.77,.89,1.)*glint*(1.-smoothstep(.003,.018,abs(depth-.011)));
            film-=.13*(1.-smoothstep(.0,.014,abs(depth-.025)));
            c=mix(c,film,cover*(.89+.11*smoothstep(.0,.23,depth)));
          }
        }
        // A modest optical falloff keeps the walls visible near the
        // corners without distorting marker and contact coordinates.
        float falloff=.57*smoothstep(.56,1.275,length(p));
        c*=1.-falloff*vec3(.94,1.,1.04);
        if(orientation<2.){
          float a=.211*orientation;
          vec2 m=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
          if(m.y>.884&&m.y<.926&&abs(m.x)<m.y-.884)c=vec3(.854,1.,.947);
        }
        gl_FragColor=vec4(c,1.);
      }`});return new zt(new xi(2,2),e)}var{sin:pe,cos:Ye,PI:bt,exp:k3,abs:Jt}=Math,Ot=2*bt,Je=(n,e,t)=>n+(e-n)*t,Te=n=>k3(-n*n),un=(...n)=>new W(...n),da=[.955,.556,.476],Sh=[.693,.274,.256],O3=[1,.886,.742],wt=(n,e,t)=>[Je(n[0],e[0],t),Je(n[1],e[1],t),Je(n[2],e[2],t)],Fi=(n,e)=>[n[0]*e,n[1]*e,n[2]*e];function F3(n,e){let t=new Vt,i=(n+1)*(e+1),s=[];for(let[r,o]of[["position",3],["color",3],["uv",2]])t.setAttribute(r,new qt(new Float32Array(i*o),o));for(let r=0;r<=e;r++)for(let o=0;o<=n;o++){let a=r*(n+1)+o;t.attributes.uv.setXY(a,o/n,r/e),o<n&&r<e&&s.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}return t.setIndex(s),t}function Mn(n,e,t=!1){let i=n.geometry,{position:s,color:r,uv:o}=i.attributes;for(let a=0;a<s.count;a++){let[l,c,h,d,p,f]=e(o.getX(a),o.getY(a));s.setXYZ(a,l,c,h),t&&r.setXYZ(a,d,p,f)}s.needsUpdate=!0,t&&(r.needsUpdate=!0),i.computeVertexNormals(),i.computeBoundingSphere()}function Fn(n,e,t){let{uv:i,position:s}=n.geometry.attributes,r=0,o=1/0;for(let a=0;a<i.count;a++){let l=(i.getX(a)-e)**2+(i.getY(a)-t)**2;l<o&&(o=l,r=a)}return()=>un().fromBufferAttribute(s,r).applyMatrix4(n.matrixWorld)}function B3(n,e){if(n<.375||n>.625){let i=n<.375?1:-1,s=Math.min(n,1-n)/.375,r=Je(.875,-.65,s)-.081*Te(s/.105)+.048*de((s-.899)/.101);return[i*bh(r,e)*(1-.173*de((s-.858)/.142))*(1-Te(s/.058)),r]}let t=(n-.375)/.25;return[(1-2*t)*bh(-.65+.048,e)*.827,-.65+.048-.119*pe(bt*t)]}function Wf(n,e){let[t,i]=B3(n,e),s=i- -.2,r=de((Jt(s)-.25)/.49);return[t-.079*s*r,i+.091*t*r]}function Th(n,e,t,i,s,r=0){if(r){let ye=n-.5,fe=e-.321;n-=.57*r*ye*Te(ye/.144)*Te(fe/.151)*de(e/.24)*de((1-e)/.34)}let[o,a]=Wf(n,t),l=n*Ot,c=Je(o,3.33*pe(l),e),h=Je(a,3.32*Ye(l),e),d=Jt(c),p=Math.min(n,1-n),f=pe(l),g=1-de((p-.328)/.062),v=(ye,fe)=>Te((e-ye)/fe),u=d-(.712-.303*t+.047*f),m=h+.855+.061*f-.159*u,T=(u/(.444+.018*f))**2+((m-.174*u)/(.339-.021*f))**2,S=Te(T*.765),b=Te((d-(.524-.287*t))/.186)*Te((h+.798+.058*f)/.232),A=Te((d-1.038)/.221)*Te((h+.523-.066*c)/.264),M=Te((d-1.329+.169*h*h+.044*c)/.231)*Te((h+.127)/.89),y=g*v(.233+.014*f,.093),w=v(.384+.025*pe(6*l),.086)*g,E=.01*s+.026*pe(14*n+4*e)+.016*pe(61*n+12*e),x=g*v(.054,.077),_=(1-g)*v(.118,.047)*Te(c/.472),R=r*Te((c+.095)/.449),C=h+1.645-.229*c*c+.029*pe(5*c)+R*(.06*pe(8*c)+.042),P=Te(C/(.027+.179*i+.084*R))*Te((d/.679)**2),O=Te((C+.02)/(.215+.222*i))*Te(c/.954),N=Te((d-1.907)/.293)*Te((h-.04)/1.227),Q=de((h-.914)/.59)*Te(c/1.423),F=.334+.521*Te(T*.77)+.178*b-.091*f-.053*pe(7*h+2.591*c),le=.105*Te((C+.381)/.172)*Te(c/1.38)+.057*Te((C+.692)/.144)*Te(c/1.83)-.533*Q+E+.067*x+.216*y+.306*w+.291*S+.148*b+.325*A+.087*_+.339*M+.153*O-.122*P-.32*N-.099*v(.139,.044)*g+.452*e*e+1.254*de((e-.575)/.44)+.104*pe(l*11+e)*de((e-.45)/.33),re=r*de((1-e)/.34)*Te((h+1.55)/.589)*(.084*Te((C+.202)/.138)+.057*Te((C-.153)/.098)+.036*pe(15*c+6*h+.483*pe(11*h))-.158*P),ue=Je(le+re,F,1-de((T-.344)/1.622))*de(e/.047),be=wt(Sh,da,je(.53+.175*pe(11*e+.32*f)+.115*Ye(4*l)+.098*pe(14*l+e)+.12*y+.04*c)),V=wt(wt(be,[.981,.53,.455],je(.376*S+.292*b+.25*w+.287*_+.148*O+.236*M)),O3,g*(1-de((e-.038)/.107))*.87),J=.043*pe(7*c+3*h)*Ye(11*h-2*c)+.022*pe(19*c+8*h);return[c,h,ue,...Fi(V,1+J-.819*P-.354*N-.32*v(.15,.043)*g)]}function Gf(n,e,t){let[i,s]=Wf(n,t),r=n*Ot,o=de(e*8),a=je(.5+.5*Ye(e*95))*(.32+.68*de(.5+Ye(r))),l=(.744-.073*a)*(1-de((e-.951)/.049));return[Je(i,l*pe(r),o),Je(s,l*Ye(r)-.124-.3*e,o),-e*8.36,...Fi([.71,.365,.334],(.514+.59*a)*(.68+.32*o)*(1-.76*e))]}function z3(n,e,t,i){let s=(n-.5)*3.763,r=pe(s),o=1-Ye(s),a=de((o-.597)/.761),l=(e-.638)*bt,c=Ye(l),h=pe(l),d=1-de(e/.41),p=de((e-.848)/.152),f=(1-t)*(1-a),g=1.301+.149*h+.052*d,v=.971-.369*o,u=l*1.64,m=pe(u),T=Ye(u),S=-.249-.107*T+.365*m+.021*pe(4*s+.81)+.062*Ye(2.617*s),b=Je(g,S,f),A=r*(1.137+.22*o+(.192*h+.073*c)*(1-.68*a))+.015*pe(s*3+e*bt)+.042*(1-d),M=Je(v,b,1-d)-(.514*o+.662*o*o)*(1-d)*(1-.387*f)+.073*r+.031*o*h+.021*pe(5*s+.213)*c-.037*Te(s/.251)*f,y=Je(.271+.861*c,.983+.573*T,f)*(1-.391*a)-.457*d-.199*p-.217*o*o+.054*pe(3*s-.21)+.016*Ye(9*s+4*e),w=pe(13*s+2*e)+.48*pe(27*s-4*e),E=Te((e-.646+.013*w)/.137)*(1-.941*de((o-.29)/.674)),x=Te((s-.08)/.54),_=Te((Jt(s+.05)-.79)/.36),R=de((e-.286)/.31)*(1-a),C=R*(.357*_-.394*x+.082*pe(5*s+.73))*(1-.95*t),P=wt([.631,.217,.19],[.921,.55,.397],je(.932*c+.144*a)),O=wt(P,[.961,.661,.498],je(.73*E+.073*pe(7*s+1.8*e)*c)),N=wt(O,[.87,.501,.407],de((o-.661)/.467)),Q=i*de(e/.378)*(1-.56*a),F=E*.012*w;return[A*(1+.317*Q+.042*R+.45*de((Jt(s)-.96)/.85)),M-1.159*Q+F+C,y+.688*Q+.73*F-1.23*de((Jt(s)-1.08)/.7)+.025*pe(5*s)*R*t+R*(.121*x-.163*_+.036*pe(s*7+1.7*e)),...Fi(N,1+.026*w-.16*Te((e-.442)/.091))]}function V3(n,e,t){let i=2*n-1,[s,r,o,a,l,c]=t,h=de((Jt(i)-.72)/.28),d=Je(s,3.14*i,de(e))+1.129*i*pe(bt*e)+.78*i*h*pe(bt*e),p=d-.084-.123*pe(4*e)-.098*pe(7*e),f=Te(p/(.122+.039*e)),g=Te((Jt(p)-.56)/.387),v=Je(r,2.63-.13*i*i,e)+.076*f*pe(bt*e)+.031*pe(9*d)*pe(5*e),u=Je(o,2.247-1.037*i*i,e)+pe(bt*e)*(.263*f-.315*g-.225-1.119*i**4+.21*Te((Jt(i)-.758)/.12))+.073*pe(7*d+.27)*pe(4.92*e),m=wt([.713,.336,.306],[1,.719,.613],je(.414+.284*f+.108*e-.144*g+.128*pe(5*d)));return[d,v,u,...wt([a,l,c],m,de(e/.208))]}function H3(n,e,t,i,s){let r=n*2-1,o=.94+11.586*e-1.423*r*r*de((e-.657)/.343),a=t*(.59+.159*pe(bt*e)),l=(2.232-.087*de((e-.732)/.268))*r-a,h=1.944-2.483*de(e/.338)+.714*de((e-.641)/.359)+1.301*e**11+.129*Te((e-.645)/.173)*Te((t-.301)/.256)+(.797-1.034*de((e-.78)/.22))*r*r+.07*Te(r/.079)+.043*pe(5*e+4*r)+.051*pe(23*e+4*r)*Te((e-.172)/.15)+(.804*t+.284*i)*Te((e-.24)/.381)+.28*a*r,d=de((e-.816)/.184),p=r+.012*pe(e*18),f=-.059+.682*r*r+.061*Te(p/.064)+1.306*d**1.41+.036*pe(11*e+5*r)+.037*pe(3*r+2*e)-.637*(1-s),g=de((o-6.38)/2.34)*(1-t);return[l,Je(h,f,g),o-g*(.295+.917*d*d),...wt([.784,.298,.347],[.992,.556,.537],je(.292+.53*e+.131*pe(12*r+6*e)-.221*Te(r/.05)))]}function G3(n,e){let t=n*Ot,i=e*11.54+1.521,s=de((i-9)/3.4),r=3.148-.839*de(i/5)-.22*s+.066*Ye(t*7+.89*i)+.04*pe(t*5-i),o=Te((t-bt)/.74)*Te((i-8.39)/1.889),a=(r-.654*de(i/8.5))*Ye(t)+.413*o+.04*pe(14*i)*o,l=wt([.652,.225,.251],[.969,.524,.458],je(.45+.225*Ye(7*t+.57*i)+.146*pe(4*t-1.267*i)+.177*o));if(e>.151)return[r*pe(t),a,i-1.127*de((e-.86)/.14),...l];let[c,h,d,...p]=Th(n,1,0,0,0),f=de(e/.151);return[Je(c,r*pe(t),f),Je(h,a,f),i+(d-1.521)*(1-f),...wt(p,l,f)]}function W3(){let n=new _r,e=new cn(56,1,.062,36);n.background=new tt(1444371);let t={grain:{value:zf()},mucosaMap:{value:Bf()},lightPoint:{value:un()},leafEdge:{value:un()},tip:{value:un()},effects:{value:1},noisePhase:{value:0}},i=ei(t,-1),s=ei(t,0),r=ei(t,1),o=ei(t,2),a=[],l=(H,k,ie=s,$=n)=>{let se=new zt(k,ie);return se.name=H,$.add(se),a.push(se),se};function c(H,k,ie,$,se,D){let G=l(H,F3(k,ie),se,D);return $&&Mn(G,$,!0),G}c("Oral cavity and soft palate",96,95,G3);let h=[],d=[],p=ei(t,-6),f=(H,k,ie,$,se)=>{let D=c(H,k,ie,null,ei(t,se));return h.push([D,$]),D},g=ei(t,4),v=["Right index","Right thumb"].map(H=>c(H,32,52,null,g));function u(H,k){for(let he of v)he.visible=k>0;if(!k)return;let ie=1-k,[$,se]=T(-.654,12.23,H),D=de((H-.09)/.64),G=de((H-.065)/.245),Y=ie*2.23,ee=ie*.84+.735*(1-de(H/.31));function ae(he,we,Me){let Pe=new li(Me.map(xe=>un(...xe))),B=[];for(let xe=0;xe<=52;xe++){let Z=xe/52,j=Pe.getPoint(Z),ce=Pe.getTangent(Z),ve=un(0,1,0).cross(ce).normalize(),Ge=ce.clone().cross(ve).normalize(),nt=je(Z/.244),lt=Math.sqrt(nt*(2-nt)),We=we?.471:.396,it=lt*(we?.405:.324)*(1-.069*Te((Z-.344)/.061)+.041*Te((Z-We)/.078)+.064*Te((Z-.188)/.087)+.228*de((Z-.61)/.39));B.push({p:j,a:ve,b:Ge,r:it,hinge:We})}Mn(he,(xe,Z)=>{let{p:j,a:ce,b:ve,r:Ge,hinge:nt}=B[Math.round(Z*52)],lt=Ot*xe,We=Ye(lt),it=pe(lt),Mt=Z-nt+.019*We+.008*pe(3*lt),on=Te(Mt/.017)+.61*Te((Mt+.041)/.012)+.52*Te((Mt-.047)/.016),dt=Te((Z-.216)/.117)*Te((it-(we?-.28:.25))/.58)*Math.max(0,-We),_t=Ge*(1-.069*on+.044*dt+.007*pe(23*lt+Z*6)*Te(Mt/.146)),jt=We*_t,Vn=it*_t*(.795+.158*Z),Bi=1-.242*on+.092*dt-.266*Te((Z-.471)/.17)*+!we;return[j.x+jt*ce.x+Vn*ve.x+Y,j.y+jt*ce.y+Vn*ve.y-.23*ie,j.z+jt*ce.z+Vn*ve.z+ee,...Fi([.102,.478,.677],Bi)]},!0)}ae(v[0],!1,[[.821,-.66+.006*D,13.04-.526*G],[1.119,-.515+.018*D,13.18-.34*G],[1.477,-.173,13.488],[1.786,.203,13.929],[2.208,.556,14.273],[2.97,.427,14.59]]),ae(v[1],!0,[[.394,$+.146-.154*G,se+1.156-.94*G],[.535,$+.229-.421*D,13.715-.376*G],[.822,-.071+.431*D,14.285],[1.304,-.428+.205*D,14.623],[1.862,-.813+.172*D,14.707],[2.869,-.982,14.853]])}let m=6.88;function T(H,k,ie){let $=.267*ie,se=H+.79,D=k-m;return[-.79+se*Ye($)+D*pe($)+.16*ie*ie,m+D*Ye($)-se*pe($)+.085*ie*ie]}function S(H,k){let ie=pe(H),$=Ye(H),se=Jt($),D=$>0,G=Te((Jt(ie)-.21)/.176),Y=(2.096-.176*k)*ie+.021*pe(5*H),ee=-.52+.245*k+.023*ie+.032*pe(3.24*ie)+$*(D?-.01+1.605*k:-.01+1.093*k)+.063*(.64-G)*se**6;return[Y,ee,13.454-.694*ie*ie-(D?.263*k*se:0),$,ie,se,G]}f("Lips",120,26,(H,k,ie)=>{let $=Ot*H,[se,D,G,Y,ee,ae,he]=S($,ie),we=Y>0,Me=bt*(.063+k*.928),B=(we?.498:.347+.164*he)*(1.04-.125*ie)*(.358+.642*ae),xe=.5-.5*Ye(Me),Z=pe(156*$+.74*pe(29*$)+2*k)*.006,j=pe(Me)*(.188+.079*ae)+Z,ce=se+ee*(.12*xe+.072*(1-ae)),ve=D+B*xe*Y,Ge=G+j-.367*(1-de(k/.389))-.063*k,nt=wt([.35,.068,.084],[.798,.354,.32],je(.18+.6*ae+.254*xe-.435*(1-de(k/.36))+.063*pe(15*$)));return[ce,ve,Ge,...nt]},-2),f("Perioral surface",120,25,(H,k,ie)=>{let $=H*Ot,[se,D,G,Y,ee,ae,he]=S($,ie),[we,Me,Pe]=h[0][1](H,1,ie),B=6.68*k**1.79,xe=Te((Jt(ee)-.165)/.099)*Te((B-.326)/.49),Z=Te((B-.146)/.308)*Te(ae/.204),j=de(B/.07),ce=wt([.61,.237,.213],[.897,.567,.419],je(.12+.64*j-.6*Z+.052*Ye(7*$)));return[we+ee*B,Me+Y*B,Pe-.159*B-.155*Z*j+(.157*(Y<0?xe:0)-.124*Te((B-.574)/.328)*ae)*j,...ce]},-5),f("Labial mucosa",96,12,(H,k,ie)=>{let $=Ye(Ot*H),se=pe(Ot*H),[D,G,Y]=h[0][1](H,0,ie),ee=pe(bt*k)*(.08+.306*se*se),ae=2.048+.032*pe(3*$+.253);return[Je(D,ae*se,k)-se*ee,Je(G,1.66*$,k)-$*ee,Je(Y,11.12,k),...Fi([.763,.257,.235],1.08-.39*k)]},-3);for(let H of[!1,!0])for(let k of[-1,1]){let ie=.002;for(let $=0;$<6;$++){let se=(H?[.347,.363,.403,.424,.455,.499]:[.521,.411,.427,.419,.45,.506])[$],D=(ie+se/2)/1.682;ie+=se+.006;let G=k*1.682*pe(D),Y=12.737-(H?.265:0)-1.996*(1-Ye(D)),ee=H?1:-1,ae=-.681+ee*(.021+.054*pe($*3+k)*.34)+.082*(1-Ye(D))+.026*pe(3.2*k+$),he=(H?.54:.682)-.035*$,we=c("Dentition",22,14,(Me,Pe)=>{let B=Ot*Me,xe=Ye(B),Z=pe(B),j=$<3?.163:.225,ce=de(Pe/.107)**.23,ve=(1-.088*Pe*Pe-.096*(1-de(Pe/.196)))*ce,Ge=($===2?.116:$>2?.055:.012)*xe*xe,nt=.529*se*Math.sign(Z)*Jt(Z)**.63*ve,lt=ee*(he*Pe-Ge*ce*(1-Pe)**2+.011*pe(2*B)*ce),We=ce*j*Math.sign(xe)*Jt(xe)**.65*(.88+.137*pe(Pe*bt)-.419*Te(Pe/.107)),it=wt([1,.972,.87],[.616,.395,.264],je(.045+.359*Pe*Pe+.33*Jt(Z)**5+.047*$+.033*pe(k*2.12+3.91*$)+.049*Te((Pe-.13)/.069)));return[nt,lt,We,...it]},p);we.rotation.order="YXZ",we.position.set(G,ae,Y),we.rotation.y=k*D,we.rotation.z=.049*pe(k+1.763*$)+ee*k*.018*$,H&&d.push([we,ae,Y])}}for(let H of[-1,1]){f(H===1?"Mandibular gingiva":"Maxillary gingiva",64,12,(k,ie,$)=>{let se=(k-.5)*3.1,D=1.838*pe(se),G=H===1,Y=(G?31.8:20.63)*se+(G?-1.01:1.67)*se*se*se,ee=Te(pe(.5*Y)/.52),ae=.024-.077*ee+.007*pe(se*4),he=-.685+H*((G?.396:.491)+ae+.803*ie)+.099*(1-Ye(se)),we=12.945-1.966*(1-Ye(se))+.035*ee+.059*pe(bt*ie)-.662*ie*ie-(G?.262:0);return[D,...G?T(he,we,$):[he,we],...wt([.942,.476,.415],[.444,.093,.118],je(.124+.68*ie+.407*Jt(se)))]},-3);for(let k=0;k<2;k++)c("Palatal arch",24,32,(ie,$)=>{let se=Ot*ie,D=pe($*1.56),G=.17+.143*D+.032*pe(12*$);return[H*(.089+(1.208+.253*k)*D+G*Ye(se)),-1.138+2.453*$**2+.058*k,9.661-.405*k+.426*$+G*pe(se),...wt(Sh,da,.406+.215*pe(se))]})}c("Uvula",28,30,(H,k)=>{let ie=Ot*H,$=(.179+.327*(1-de(k/.466))+.034*Te((k-.79)/.213))*Math.sqrt(1-k**10);return[.084*pe(k*3.58)+$*Ye(ie),-1.331+1.041*k,10.092+.096*Ye(k*4)+$*pe(ie),...wt(Sh,da,.24+.297*k+.146*pe(ie))]}),c("Soft palate margin",56,30,(H,k)=>{let ie=Ot*H,$=2*k-1;return[1.828*$,-1.213+1.341*$*$+.573*pe(ie),9.415+.573*Ye(ie)+.163*$*$,...Fi(da,.71+.143*Ye(ie))]});for(let H of[-1,1])c("Buccal fold",32,34,(k,ie)=>{let $=2*k-1,se=$*1.648,D=ie*bt,Y=1.932-(pe(D)*(.556-.327*$*$)+.056*pe(4.82*se+4*D+H*.812)*pe(D)**2)+.27*$*$+.096*pe(2.3*se+D),ee=8.807+3.35*ie-.43*$*$,ae=Te((se+.142-.18*pe(D*1.46))/.15);return[H*Y,se,ee,...Fi(da,.697+.082*Ye(8*$+H)-.097*ae+.102*pe(2*D))]});let b=a.filter(H=>H.name==="Uvula"||H.name==="Soft palate margin"||H.name==="Palatal arch"),A=c("Tongue base",80,82,null,ei(t,-4));function M(H){for(let[k,ie]of h)Mn(k,($,se)=>ie($,se,H),!0);for(let[k,ie,$]of d){let[se,D]=T(ie,$,H);k.position.y=se,k.position.z=D,k.rotation.x=-.267*H}}let y=ei(t,.25),w=c("Vocal folds, arytenoids and posterior inlet",96,67,(H,k)=>Th(H,k,0,0,0),y),E=c("Subglottis and trachea",96,86,(H,k)=>Gf(H,k,0)),x=c("Epiglottis",72,30,null,i),_=c("Vallecular recess",72,29);function R(H,k,ie,$){let se=[];Mn(x,(ae,he)=>{let we=z3(ae,he*30/36,H,k);if($){let Me=$*de(he/.67)*Te((ae-.5)/.35);we[1]-=.52*Me,we[2]-=.46*Me}return he===1&&se.push(we),we},ie),Mn(_,(ae,he)=>V3(ae,he,se[Math.round(ae*72)]),!0);let D=x.geometry.attributes.normal,G=_.geometry.attributes.normal,Y=un(),ee=un();for(let ae=0;ae<73;ae++){let he=ae+2190;Y.fromBufferAttribute(D,he),ee.fromBufferAttribute(G,ae),Y.dot(ee)<0&&ee.negate(),Y.add(ee).normalize(),D.setXYZ(he,Y.x,Y.y,Y.z),G.setXYZ(ae,Y.x,Y.y,Y.z)}}let C=new kn;n.add(C),C.add(e);let P=c("Blade and flange",24,30,null,r,C),O=c("Blade rim",16,12,null,r,C),N=Fn(x,.389,.5),Q=Fn(_,.5,12/29),F=Fn(_,.5,0),oe=un(-.188,1.399,-3.166);function le(H,k,ie,$=-1){let se=un(-.406,1.08,-3.92);ie&&(x.updateMatrixWorld(!0),se.lerp(C.worldToLocal(N()),ie));let D=(1-H)*(1-k),G=(Y,ee)=>{let ae=1-de((ee-.39)/.54),he=ae*de((-Y-.81)/.1),we=Y-.162*ae*de((-Y-.92)/.08),Me=.057*Y*Y+.009*Y-.015*Te((Y+.78)/.09),Pe=.097*Y*Y+.081*Y**8,B=.047*Y*Y-.072*Te((Y+.836)/.138)+.012*Y;if($>=0){let it=de($/.14),Mt=de(($-.044)/.156),on=.602-.211*ee+.062*pe(bt*ee),dt=-.945+.803*ee+Y*on-.548*(1-it),_t=.51+1.34*(1-it)+.81*(1-ee)**3+.122*ee**7+B,jt=-.284+.185*ee-.075*pe(bt*ee)+we*(.395+.028*ee+.014*pe(bt*ee))-.59*(1-it),Vn=.51+1.34*(1-it)+.81*(1-ee)**2+.124*ee**4+Me-.157*he;return[Je(dt,jt,D),Je(_t,Vn,D),-.42-ee*(1.85+4.667*Mt)+Je(.159*Y*Y,Pe,D)*ee]}let xe=-.796+.608*ee+we*(.636-.203*ee),Z=.516+.591*ee+.292*ee**4+Me-.143*he,j=-.22-2.946*ee+Pe*ee,ce=-.932+.705*ee+Y*(.723-.244*ee+.031*pe(bt*ee)),ve=.594+.677*ee+.374*ee**5+1.318*B,Ge=-.22-3.621*ee+.245*ee**4+.194*Y*Y*ee,nt=Je(-.566,se.x,ee)+Y*(.259-.044*ee),lt=Je(.527,se.y-.048,ee)+.027*Y*Y,We=Je(-.22,se.z,ee)+.134*Y**4*ee;return[Je(Je(xe,ce,H),nt,k),Je(Je(Z,ve,H),lt,k),Je(Je(j,Ge,H),We,k)]};Mn(P,(Y,ee)=>{let ae=2*Y-1,he;if(D){let Z=Te((ae+.5-.11*ee)/.176),j=Te((ae+.915)/.047),ce=Te((ae-.91)/.049)+j+.45*Te((ae+.23)/.067),ve=.432+.249*Ye(5*ae+.66*ee)+.94*Z+ce+.19*Te((ae-.6)/.24)-.36*Te((ae+.83)/.061)-.24*Te((ae+.98)/.03);if(he=wt([.127,.152,.163],[1.05,1.105,1.125],ve),D===1)return[...G(ae,ee),...he]}let we=Te((Jt(ae)-.935)/.062),Me=Te((ae+.747)/.067),Pe=wt([.041,.061,.082],[.736,.826,.903],je(.064+.037*Ye(8*ae)+.045*ee+.682*we+.503*Me+.19*Te((ee-.931)/.013))),B=wt([.242,.385,.468],[.93,.99,1],.56+.247*pe(7*ae)+.17*Ye(13*ae)),xe=wt(Pe,B,k);return[...G(ae,ee),...D?wt(xe,he,D):xe]},!0),Mn(O,(Y,ee)=>{let ae=Ot*ee,he=Y*2-1,[we,Me,Pe]=G(he,1),B=Je(.048+.018*H,.058*Math.sqrt(Math.max(0,1-he**14)),D),xe=Fi(wt([.234,.314,.366],[.936,.954,.958],k),.74+.251*Ye(ae-.665)),Z=.45+.351*Ye(ae-.6)+.36*Te((ae-.53)/.21)+.12*pe(6*he);return[we,Me+B*pe(ae),Pe+B*Ye(ae),...wt(xe,Fi([.949,1,1.02],Z),D)]},!0)}let re=ei(t,3),ue=ei(t,2);ue.side=bn,Object.assign(re,{transparent:!0,side:mi,blending:Jc,blendSrcAlpha:Kc,blendDstAlpha:jc});let be=c("Endotracheal tube",32,128,null,re),V=c("Tube bore",32,128,null,ue),J=c("Murphy eye",24,4,null,o),ye=c("Cuff",48,24,null,re);ye.renderOrder=1;for(let H of[be,V]){let k=H.geometry;k.setIndex(Array.from(k.index.array).filter((ie,$)=>{let se=Math.floor($/6),D=se%32,G=se>>5;return D<10||D>=16||G<3||G>=9}))}let fe=c("Bevel and lumen",32,6,null,o),Ae=c("Stylet",12,40,null,r),ge=c("Bougie",16,152,null,o),Ve=[[()=>{let H=72*(.459+.099*z.turn),k=Math.floor(H),ie=23*73+k,$=x.geometry.attributes.position,se=H-k;return un().fromBufferAttribute($,ie).lerp(un().fromBufferAttribute($,ie+1),se).lerp(un().fromBufferAttribute($,ie+73),.071).applyMatrix4(x.matrixWorld)},Fn(x,.648,23/30),Fn(x,.324,23/30)],[Fn(w,.745,.058),Fn(w,.206,.055),Fn(w,.85,.045)],[()=>un(.009,.014,.093)],[Fn(w,.39,.134),Fn(w,.611,.134)],[Fn(w,.5,.318),Fn(w,.518,.318),Fn(w,.482,.318)]],_e={},z,yt,Le;function He(H={},k=H,{time:ie=0,seed:$=1,effects:se=!0}={}){let{blade:D=0,turn:G=0,tube:Y=0,manual:ee=!1,aim:ae=0,closure:he=0,stylet:we=!1,cuffed:Me=!1,posterior:Pe=!1,soil:B=0,reduced:xe=!1,breath:Z=0}=k,j=k.sequence?je(k.misplaced||0):0,ce=j||je(k.bougie||0),ve=!!k.flexTip,Ge=lh.clamp(k.flex||0,-1,1),nt=lh.clamp(k.drift||0,-1,1),lt=ce?je(k.roll||0):0,We=je(k.straight||0),it=je(k.hyper||0)*(1-We),Mt=je(k.mismatch||0),on=ce?je(k.pivot||0):0,dt=je(!ee&&Y>0?1:D),_t=je(he),jt=j?de((j-.28)/.38):k.route??(Pe?de((Y-.54)/.2):0),Vn=je(k.fold||0),Bi=je(Math.max(Number(k.obscured||0),Vn)),In=de((dt-.64)/.36),cs=(1-Bi)*de((dt-.192)/.461),ni=k.sequence?1-de((dt-.653)/.087):1-de((dt-.557)/.089),Xs=xe?0:pe(ie*.0028)*.008+.025*Z,kr=je(k.jaw??1),{jaw:Si,reach:qo}=k.oral?Us(kr,dt):{jaw:kr,reach:0},en=!!k.sequence,I=en&&Y>0?0:qo,X=en?je(k.pull||0):0,te=en?je(k.fill||0):+!!Me;(_e.hand!==I||_e.jaw!==Si)&&u(Si,I),_e.jaw!==Si&&M(Si),(_e.jaw!==Si||_e.sweep!==cs||_e.lift!==In)&&Mn(A,(et,Tt)=>H3(et,Tt,cs,In,Si),!0);let ne=de((dt-.121)/.204);for(let et of b)et.position.y=-1.119*ne,et.name==="Palatal arch"&&(et.scale.x=1+.336*ne);P.visible=O.visible=dt>0,(_e.lift!==In||_e.rested!==ni||_e.fold!==Vn)&&R(In,ni,_e.lift==null,Vn);let q=de(je(k.overdeep||0)*de((dt-.72)/.28)),Se=de((q-.42)/.58);(_e.closed!==_t||_e.route!==jt||_e.pressure!==Se)&&Mn(w,(et,Tt)=>Th(et,Tt,_t,jt,0,Se),!0),_e.closed!==_t&&Mn(E,(et,Tt)=>Gf(et,Tt,_t)),E.scale.y=w.scale.y=1+.226*Xs,_.rotation.x=x.rotation.x=Xs,A.position.y=.58*Xs-(en?1.37:1.04)*Bi,t.leafEdge.value.set(0,1.506*In-.305-1.159*ni,1.544-.412*In+.688*ni),t.effects.value=+se,t.noisePhase.value=pe($*57)*.461;let Re=je(k.near||0)*de((dt-.573)/.312)*(1-q),Ne=1-dt,ke=5-1.537*Re-3.62*q+11.87*Ne**1.523+4.311*(1-de((dt-.19)/.33))-3.326*(1-de(dt/.32)),Xe=Co(G)*(1-.73*q)*de(dt/.27),$e=.51*pe(dt*bt)*de((dt-.218)/.221),Fe=-.607*pe(dt*bt)*de((dt-.229)/.23)-.184*(1-In),ut=Fe+.32*Re-1.71*q+.096*(1-de(dt/.28)),pt=en&&(k.exterior??dt<.2);if(pt?(C.position.set(0,-.088,17.855),C.lookAt(0,-.272,22.855)):(C.position.set($e+.137*Xe,ut,ke),C.lookAt($e+.137*Xe-Xe,Fe+ut+.637*ni*de((dt-.35)/.13),ke+5)),C.rotateZ((pt?0:.211*G-.063*pe(bt*dt))+pe($*4.13)*.009),en&&!pt&&!We&&!it){C.rotateX(-.314*Bi);let et=de((dt-.505)/.151);if(et){_.updateMatrixWorld(!0);let Tt=Q().lerp(F(),je(k.closeFit||0)).sub(oe.clone().applyQuaternion(C.quaternion));if(Tt.z+=.061,C.position.lerp(Tt,et),q){let st=1-(1-je(k.overdeep))**1.65;C.position.x-=.19*st,C.position.y-=2.53*st,C.position.z-=.23*st+.91*Se,C.rotateX(-.112*st+.045*Se)}}}C.updateMatrixWorld(!0),t.lightPoint.value.set(-.158,.082,-.176).applyMatrix4(C.matrixWorld);let St=We*de((dt-.795)/.14)*(1-q)*(1-Re);(_e.hyper!==it||_e.straight!==We||St||_e.contact||pt||_e.exterior)&&le(it,We,St,pt?k.entryDepth??dt:-1),be.visible=V.visible=fe.visible=J.visible=ye.visible=Y>0,ge.visible=ce>0,Ae.visible=be.visible&&!!we&&!ge.visible;let ln=Je(3.371,.753,je(Y/.54))-.512*de((Y-.54)/.24)-3.91*de((Y-.738)/.262),mt=Co(ae),Be=Je(-.2,-1.546,jt),Bt=et=>{if(en){let xn=Math.max(Math.min(et,3.43)-.553,0)**2,Dn=de((et-1.39)/2.02),Ti=de((et-4.22)/6.65),Fr=de((et-12.77)/3.25);return j?[Je(.197*xn,1.19,Dn)-.36*Ti+2*Fr,Je(-1.644-.148*xn,-1.63,Dn)+1.18*Ti]:[Je(.169*xn,1.11,Dn)-.286*Ti+2.08*Fr,Je(-.2-.125*xn,-.44,Dn)+.285*Ti-.399*Fr]}let Tt=Math.max(et-.553,0)**2,Qe=de((et-.39)/2.933),st=ce?(k.useBougie?Co(nt):.913*nt)*(1-de((-et-.513)/.948)):mt,Nt=st*(1-Qe)+.169*Tt,Xt=Je(Be,-.2,Qe)-.125*Tt;if(it&&!ce){let xn=Math.max(et-1.121,0),Dn=.508*xn*xn,Ti=.918+.118*(et-1.34);return[Je(Nt,Je(.141*Tt,.229+.401*(et-1.34),Mt)+st*(1-Qe),it),Je(Xt,Je(Be,-.2,Qe)-Je(Dn,Ti,Mt),it)]}let qn=on*(1-de((et-.426)/2.674));return[Nt+.303*qn,Xt-.974*qn]},ft=(et,Tt,Qe=1)=>{let st=Ot*et+lt*bt/2,Nt=Tt*8+(en?13.2*je((Tt-.33)/.67)**1.55:0),Xt=ln+Nt+.318*Ye(Ot*et)*Qe*je(1-Nt/.58),[qn,xn]=Bt(Xt);return[qn+yh*Qe*Ye(st),xn+yh*Qe*pe(st),Xt]},mn=j?3.98-3.89*de(j/.78)-1.94*de((j-.66)/.34):Ro(ce,k.useBougie&&en?X:0),zi=(j?.204*(1-de((j-.39)/.28)):ve?.571*Ge:.277)*(Y?de((ln-mn-.29)/.58):1),gn=et=>{let[Tt,Qe]=Bt(et),st=et-mn,Nt=zi*(1-de((st-.041)/(ve?.709:.457)));return[Tt,Qe+Nt,et]},Or=_e.error!==j||_e.tube!==Y||_e.demo!==en||_e.reach!==ce||_e.drift!==nt||_e.flex!==Ge||_e.flexTip!==ve||_e.route!==jt||_e.pivot!==on;ge.visible&&Or&&Mn(ge,(et,Tt)=>{let Qe=Math.round(Tt*152),st=Ot*et,Nt=ve?.128:.12,Xt=Qe<=6?Nt*(1-Ye(bt*Qe/12)):Qe<=38?Je(Nt,1.029,(Qe-6)/32):1.029+(Qe-38)*.078+(en?14.1*je((Qe-91)/61)**1.55:0),qn=Nt*(Qe<=6?pe(bt*Qe/12):1),[xn,Dn,Ti]=gn(mn+Xt),Fr=Qe>=40&&((Qe-40)%12===0||Qe===42),Ju=ve&&Xt<.749,Ku=Fr?[.029,.073,.113]:Ju?Qe===26?[.104,.286,.253]:wt([.731,.963,.096],[.996,.904,.331],.44+.43*Ye(st)):ve?[.156,.439,.482]:wt([.023,.301,.813],[.198,.771,1],.46+.433*pe(st));return[xn+qn*Ye(st),Dn+qn*pe(st),Ti,...Ku]},!0);let Dt=_e.demo!==en||_e.pull!==X||_e.fill!==te||_e.tube!==Y||_e.route!==jt||_e.aim!==ae||_e.stylet!==we||_e.cuffed!==Me||_e.roll!==lt||!!_e.reach!=!!ce||ce&&_e.drift!==nt||_e.pivot!==on||_e.hyper!==it||_e.mismatch!==Mt;if(be.visible&&Dt){let et=(Qe,st)=>ft((13+2.84*Ye(Qe))/32,(6+2.81*pe(Qe))/128,st);for(let Qe of[be,V])Mn(Qe,(st,Nt)=>{let Xt=32*st-13,qn=128*Nt-6,xn=Qe===V,Dn=xn?.754:1;return[...Math.max(Jt(Xt),Jt(qn))===3?et(Math.round(Math.atan2(qn,Xt)*24/Ot)*Ot/24,Dn):ft(st,Nt,Dn),...xn?[.128,.213,.268]:[.891,.957,.976]]},!0);let Tt=Qe=>wt([.992,1,1],[.154,.267,.301],de(Qe));Mn(J,(Qe,st)=>[...et(Ot*Qe,1-.246*st),...Tt(st)],!0),Mn(fe,(Qe,st)=>[...ft(Qe,-.002*pe(bt*st),.877+.123*Ye(bt*st)),...Tt(st)],!0),Mn(ye,(Qe,st)=>{let Nt=Ye(9*Ot*Qe+.79*pe(7*st)+st*2),Xt=1.013+pe(bt*st)**.53*Je(.097+.059*Nt,.84+.018*Nt,te);return[...ft(Qe,.091+.132*st,Xt),2,.894,.939]},!0),Ae.visible&&Mn(Ae,(Qe,st)=>{let Nt=bt/2*je(st/.125),Xt=ln+(en?.4+21.35*X:.216)-.064*Ye(Nt)+(en?20:5)*Math.max(0,st-.125),[qn,xn]=Bt(Xt),Dn=.064*pe(Nt);return[qn+Dn*Ye(Ot*Qe),xn+Dn*pe(Ot*Qe),Xt,.913,.783,.491]},!0)}return t.tip.value.copy(be.visible?un(...ft(.25,0,0)):ce?un(...gn(mn)):un(99,99,99)),_e={jaw:Si,hand:I,fold:Vn,exterior:pt,demo:en,error:j,pull:X,fill:te,sweep:cs,lift:In,rested:ni,closed:_t,route:jt,aim:ae,tube:Y,stylet:we,cuffed:Me,roll:lt,reach:ce,flex:Ge,flexTip:ve,drift:nt,pressure:Se,pivot:on,hyper:it,mismatch:Mt,straight:We,contact:St},z={soil:je(B),drift:xe?0:ie*.0019,closed:_t,view:dt,manual:ee&&!en,turn:G,beyond:q,focus:ke-8.438*(1-cs)-1.74*(1-In)-2.015*(1-de(dt/.26))},yt=null,Le=void 0,n.updateMatrixWorld(!0),z}let Ce=Fn(x,32/72,19/30);function Ze(){let H=Ve[4][0]().project(e),k=Ce().project(e);return[300*(1+H.x),300*(1-H.y),300*(1-k.y)]}let Oe=new Mo;function U(H,k,ie=[]){let{view:$,closed:se,soil:D,drift:G}=z;if($<=.345||k===2&&se>.95||k===4&&z.beyond>.68)return null;let Y=H(),ee=Y.clone().project(e);if(Math.hypot(ee.x,ee.y)>.892||Jt(ee.z)>1||D>.025&&ee.y<.505-1.415*(1-D)+.101+.021*pe(G))return null;Oe.setFromCamera(ee,e),Oe.far=k===2?1/0:Oe.ray.origin.distanceTo(Y)+.004;let ae=Oe.intersectObjects(a.filter(he=>he.visible&&!ie.includes(he)),!1)[0];if(k===0){if(ae?.object!==x)return null}else if(k===2?ae?.object!==E:!ae||ae.distance<Oe.far-.046)return null;return[300*(1+ee.x),300*(1-ee.y)]}function L(){if(Le!==void 0)return Le;Le=null;for(let H of Ve[0]){let k=U(H,0,[w,E]);if(k){Le=k;break}}return Le}function K(){return yt||(yt=Ve.map((H,k)=>{let ie=null;if(k===0)ie=L();else for(let $ of H)if(ie=U($,k),ie)break;return{visible:!!ie,point:ie}}),yt)}function me(){for(let H of a)H.geometry.dispose();p.dispose(),g.dispose(),A.material.dispose();for(let[H]of h)H.material.dispose();y.dispose(),t.mucosaMap.value.dispose(),i.dispose(),s.dispose(),r.dispose(),o.dispose(),re.dispose(),ue.dispose(),t.grain.value.dispose()}return{scene:n,camera:e,setPose:He,epiglottis:L,landmarks:K,esophagealSource:Ze,dispose:me}}function Qf(n){let e,t,i,s,r=!1,o=!1,a=c=>{c.preventDefault(),r=!0};function l(){o||(o=!0,n?.removeEventListener?.("webglcontextlost",a),t?.dispose(),s?.dispose(),i?.geometry.dispose(),i?.material.dispose(),e?.dispose(),r||e?.forceContextLoss?.())}try{let p=function(f,g,v={}){if(o||r||h.isContextLost())return null;try{(s.width!==n.width||s.height!==n.height)&&(e.setSize(n.width,n.height,!1),s.setSize(n.width,n.height));let u=t.setPose(f,g,v);e.setRenderTarget(s),e.render(t.scene,t.camera);let m=i.material.uniforms;return m.optics.value.set(u.soil,u.drift,u.focus,+(v.effects!==!1)),m.orientation.value=u.manual&&u.view>0?u.turn:3,e.setRenderTarget(null),e.render(i,d),r||h.isContextLost()?null:{image:n,get esophagealSource(){return t.esophagealSource()},get epiglottis(){return t.epiglottis()},get landmarks(){return t.landmarks()}}}catch{return r=!0,null}},c=!n?.parentNode,h=n?.getContext?.("webgl2",{alpha:!1,antialias:!1,powerPreference:"low-power",preserveDrawingBuffer:c});if(!h||!h.getParameter||h.isContextLost())return null;e=new br({canvas:n,context:h,alpha:!1,antialias:!1,preserveDrawingBuffer:c}),n.addEventListener("webglcontextlost",a),e.debug.onShaderError=()=>{r=!0},t=W3(),s=new ai(n.width,n.height,{depthBuffer:!0}),i=Hf(s.texture);let d=new yr(-1,1,1,-1,0,2);return{render:p,landmarks:t.landmarks,dispose:l}}catch{return l(),null}}function Xf(n=Qf){let e,t=!1;function i(r,o){if(t)return null;if(!e){let l=document.createElement("canvas"),c=globalThis.innerWidth||600;l.width=l.height=c<510?448:608,e=n(l)}let a=e?.render({},r,{time:r.time*1e3,seed:o});return a||(s(),null)}function s(){e?.dispose(),e=null,t=!0}return{render:i,dispose:s}}var Q3={entry:17,blade:20,turn:24,near:17,overdeep:17,obscured:20,fold:16,aim:25,drift:25,roll:20,pivot:20,bougie:19,tube:16,stylet:16,hyper:17,mismatch:21,parked:10};function qf(n){let e={...n},t={};function i(s,r,o=!1){for(let a of Object.keys(s)){let l=Q3[a],c=Number(s[a]);if(!l||o){e[a]=c,t[a]=0;continue}let h=e[a]-c,d=t[a]||0;if(Math.abs(h)<1e-4&&Math.abs(d)<.002){e[a]=c,t[a]=0;continue}let p=d+l*h,f=Math.exp(-r*l),g=c+(h+p*r)*f;(g-c)*h<=0?(e[a]=c,t[a]=0):(e[a]=Math.max(Math.min(c,e[a]),Math.min(Math.max(c,e[a]),g)),t[a]=(d-l*p*r)*f)}return e}return{frame:e,move:i}}function Zf(n,e,t,i=0,s=1){let r=e==="teeth",o=e==="swelling",a=i%2,l=t*t*(3-2*t),c=381+a*701,h=()=>(c=Math.imul(c,1664525)+1013904223>>>0)/4294967296,d=(w,E,x)=>{let _=typeof w=="string"?new Path2D(w):w;return x?(n.lineWidth=x,n.strokeStyle=E,n.stroke(_)):(n.fillStyle=E,n.fill(_)),_};function p(w,E,x,_,R,C=0){n.beginPath(),n.ellipse(w,E,x,_,C,0,7),n.fillStyle=R,n.fill()}function f(w,E){return E.forEach((x,_)=>w.addColorStop(_/(E.length-1),x)),w}let g=(w,E,x,..._)=>f(n.createRadialGradient(w,E,0,w,E,x),_),v=(w,E,x,_,...R)=>f(n.createLinearGradient(w,E,x,_),R),u="#fff6e698",m="#702b44",T="#e8877c",S="#ffba99",b="#341729",A=w=>{for(let E of[-1,1])n.save(),n.scale(E,1),w(E),n.restore()};n.save(),n.setTransform(n.canvas.width/900,0,0,n.canvas.height/600,0,0),n.translate(450,300),n.lineCap=n.lineJoin="round";let M=1+(r?.25:.57)*l;n.scale(M,M),n.translate(a*9,r?62*l:22*l),a&&n.transform(.955,.026,-.023,1.04,0,0),n.fillStyle=g(0,0,590,b,"#2f1520","#973446",T),n.fillRect(-600,-450,1200,900),p(0,-22,184,147,g(5,-62,157,"#a84853","#722b3b","#381427","#1b101b"));for(let w=0;w<50;w++)p(146*h()-73,80*h()-69,h()*6,h()*3,"#fe8a8430");A(w=>{d("M270 -283Q343 -119 292 32Q228 128 256 264L550 346V-416Z",v(270,-18,482,8,b,"#843e54","#c95f6c","#fb9c86","#a74457")),d("M346 -109Q390 -2 341 109","#fbc69459",9),d("M333 -131Q356 -65 352 -5","#69233d85",6),d("M92 -103Q209 -136 275 -60Q224 2 219 120L97 101Q186 17 92 -103",v(119,-80,212,-23,"#56203a",T,"#9c3549",b)),n.save(),n.translate(146+w*6+a*3,-7+a*10),n.scale(o?2.15:1,o?1.6:1);let E=d("M-41 -21C-53 -54 -21 -89 6 -80Q56 -61 40 -12Q50 27 25 61Q-13 83 -40 39Q-52 21 -41 -21",g(-19,-18,79,o?"#fb7964":"#ee9c84","#bc5360",m,b));n.clip(E);for(let x=0;x<29;x++){let _=h()*82-40,R=h()*105-59;p(_,R,8+h()*6,6+h()*7,g(_,R-5,16,"#ffb69968","#ae264d16","#68112876")),p(_-5,R-6,2,1.1,"#ffdab655")}for(let[x,_]of[[-14,-37],[4,22],[-23,2],[13,-13]])if(x+=h()*12-5,_+=h()*9,p(x,_,9,5,"#682336",-.52),d(`M${x-8} ${_+4}q10 6 19 -7`,"#ffc69c6e",2),e==="stones"&&h()>.24){for(let R=0;R<5;R++){let C=x+h()*9-5,P=_+h()*8-5;p(C,P,5+h()*3,4+h()*2,g(C,P-3,10,"#fffae2","#f5de9d","#ad8250"))}p(x-2,_-3,3,1.7,u)}n.restore()}),d("M-268 82Q-194 34 -177 -58Q-153 -118 -61 -93Q2 -94 78 -90C179 -82 109 13 271 88Q344 -144 369 -264H-363Z",g(0,-132,304,"#ed9782","#cc6668","#914252","#502034",b)),A(w=>{n.transform(1,.025*w,0,1,0,0),d("M31 -111Q136 -121 182 -63C209 -14 194 29 240 54L220 86C154 55 183 -42 112 -79Q77 -97 31 -93Z",v(185,-42,143,-15,"#b55c63",S,T,m)),d("M126 -93Q169 -73 186 -16",u,3);for(let E=0;E<10;E++){let x=16+h()*109,_=-121-h()*45;d(`M${x} ${_}q18 1 35 14l19 -1m-28 -4l11 16`,"#aa3f575c",1.1)}}),n.save(),n.translate(a?-10:5,-102),n.rotate((a?-.14:.06)+.073*Math.sin(5*t)),n.scale(o?1.52:1,o?1.22:a?.79:1),d("M-59 10C-10 -6 -42 80 -6 85C26 94 17 40 27 24Q31 6 60 12Q18 -29 -59 10",g(-7,29,66,S,T,"#b04d56","#e48273")),d("M-11 37Q-13 56 -8 62",u,5),p(-7,69,4,3,"#fff7eb"),n.restore();let y=1-s;n.save(),n.translate(0,(a?-12:4)+16*l-(o?32:0)-139*y),n.scale(1+.024*y,1-.3*y),n.save(),n.clip(d("M-334 101Q-207 12 -101 21Q-56 19 4 29Q208 0 330 105L258 214Q-2 303 -273 209Z",g(0,137,280,"#ffc099",a?"#dd7973":"#ed877b","#ae4c59",m))),d("M-20 28Q1 44 5 131Q8 58 28 25Z","#9d354d55");for(let w=0;w<690;w++){let E=h()*554-277,x=h()*189+13;p(E,x,1+h()*3,.8+h()*1.6,w%3?"#9c355029":"#fff9d854")}for(let w=0;w<9;w++)p(h()*265-125,114+h()*36,1+h()*10,1+h()*2,u);n.restore(),n.restore();for(let w of[1,-1])n.save(),n.scale(1,w),w<0&&(n.translate(0,282*y),n.scale(.97,.91)),d("M-429 -245Q-200 -341 14 -331Q243 -337 429 -245Q372 -62 310 -102Q247 -195 18 -189Q-207 -195 -310 -102Q-372 -62 -429 -245Z",g(0,-295,364,"#ed857d","#f5a687","#b14e5d","#70293c")),A(E=>{let x=0;for(let _=0;_<6;_++){let R=(w>0?[82,62,57,48,40,31]:[60,56,55,49,42,36])[_],C=(w>0?108:88)-6*_;if(x+=R/2,n.save(),n.translate(x,-243+x*x*.00118+h()*8),n.rotate(.095*h()-.047+75e-5*x+a*.04*E),n.scale(R/78,C/100),r&&(w>0?_===a&&E===-1||_===2-a&&E===1:E===1&&_===0||_===3&&E===-1))d("M-42 13Q-16 30 36 12L44 46Q0 59 -44 42Z",v(0,15,0,48,"#bf575b00","#e6897c","#ffab8b","#773043"));else{p(1,2,47,35,g(0,2,47,"#5e2736","#93334e","#e0817166","#e0817100"));let P="M-38 7Q-36 -17 -7 -18Q25 -19 35 -3Q43 29 37 69"+(_===2?"Q0 119 -34 72":"Q38 79 3 78Q-37 83 -37 67")+"Q-42 39 -38 7Z";d(P,v(-40,27,40,21,"#9d7866",a?"#ddc29c":"#ebd9bd","#fff9e6","#e6d4b9","#886454")),d(P,v(0,-19,0,83,"#9b56378a","#cc9a571f","#ffffff00","#bbcaed5e")),d("M-38 19Q-32 -11 -8 -13Q18 -17 36 10Q34 -24 -1 -23Q-37 -23 -38 19Z",v(0,-23,0,16,"#e7897d","#df756d","#9a3950")),d("M-32 0Q-23 -14 -11 -16","#ffd1ac9c",2),d("M-23 13Q-15 1 -9 1","#fffce3a8",4),d("M-26 21L-24 54",u,3),d("M14 1Q24 23 20 54M-5 35L-4 62","#ffc2864d",1.4),p(19,17,6,3,u),p(10,21,2,2,u),d("M-33 58Q5 68 35 57","#fffde62e",5)}n.restore(),x+=R/2}}),n.restore();if(A(()=>{d("M-13 -301C278 -309 365 -238 395 -10C390 155 269 304 -14 301L-18 417H560V-400H-13Z",g(0,0,555,b,b,m,"#8d3546","#cf5960",T,m)),d("M-25 -327C310 -320 376 -185 398 16C381 177 244 310 -26 326","#a7475366",32),d("M398 16Q393 74 367 116","#ffcfb67d",4),d("M384 -55Q380 -111 350 -148","#ffcfb678",3)}),s<1){let w=(P,O)=>P*y+O*s,E=w(286,395),x=w(-127,-10),_=new Path2D;_.rect(-560,-430,1120,860);let R=[];for(let P of[-1,1]){let O=P<0,N=w(-143,O?-301:301),Q=w(92,O?278:269),F=w(-159,O?-309:304),oe=w(204,O?365:390),le=w(-120,O?-238:155),re=new Path2D;re.moveTo(-E,x),re.bezierCurveTo(-oe,le,-Q,F,0,N),re.bezierCurveTo(Q,F,oe,le,E,x),O?(_.moveTo(-E,x),_.bezierCurveTo(-oe,le,-Q,F,0,N),_.bezierCurveTo(Q,F,oe,le,E,x)):(_.bezierCurveTo(oe,le,Q,F,0,N),_.bezierCurveTo(-Q,F,-oe,le,-E,x),_.closePath());let ue=new Path2D(re),be=P*(O?68:86),V=N+be*(O?.82:1);ue.bezierCurveTo(oe+31*s,le+be*.64,Q*.92,F+be,0,V),ue.bezierCurveTo(-Q*.92,F+be,-oe-31*s,le+be*.64,-E,x),R.push({edge:re,lip:ue,cy:N,h:be,ax:Q,ay:F,bx:oe,by:le})}n.save(),n.globalAlpha=Math.min(1,y*8),n.fillStyle=g(0,x,592,"#ac584c","#efab8a","#d28a6c","#81463e"),n.fill(_,"evenodd");let C=R[1].cy+97;n.save(),n.translate(0,C),n.scale(1,.24),p(0,0,204,204,g(0,0,204,"#6d2738a6","#ac504982","#a85c4200")),n.restore();for(let{edge:P,lip:O,cy:N,h:Q,ax:F,ay:oe,bx:le,by:re}of R){d(O,g(0,N,382,"#ed9280","#ce625e","#963846","#581a2f")),n.save(),n.clip(O);for(let ue=60;ue>0;ue-=6)d(P,"#67152922",ue*1.7);d(P,"#55162dcc",12),d(P,"#410f24",4);for(let ue=-20;ue<=20;ue++){let be=Math.abs(ue)*.032,V=1-be,J=Math.sign(ue)*(3*V*V*be*F+3*V*be*be*le+be*be*be*E),ye=V*V*V*N+3*V*V*be*oe+3*V*be*be*re+be*be*be*x+Q*(.36+.24*h()),fe=J*.037;d("M"+J+" "+ye+"q"+fe+" "+Q*.12+" "+fe*1.4+" "+Q*.33,"#75203330",h()*1.5+.65),p(J,ye,1+h()*3,1+h()*1.6,"#ffdab832",.15*ue)}p(-65,N+Q*.51,49,3,"#ffcfaa6e",.04),p(-123,N+Q*.51,5,3,"#fff4dc7a"),n.restore()}A(()=>p(E,x,62,48,g(E,x,46,"#55162dc9","#862e3370","#862e3300"))),n.restore()}n.fillStyle=g(0,0,638,"#2e0b1e00","#2e0b1e00","#2e0b1e0a","#2e0b1e5a","#180619c4"),n.fillRect(-590,-390,1180,780),n.restore()}var{sin:ht,cos:yi,exp:X3,abs:fa,PI:ns}=Math,pa=2*ns,No=n=>Math.max(0,Math.min(1,n)),Ct=n=>(n=No(n),n*n*(3-2*n)),Fs=n=>X3(-n*n),$f={soil:["#db9871","#a35135","#732816","#401216","#8a0b14"],blood:["#d44637","#a51321","#730519","#3a0310","#530008"],vomit:["#eac29a","#c28b52","#8a5129","#55221e","#97441a"],froth:["#fffaf1","#f9d8ce","#cb8081","#6c323d","#b84f58"],mucus:["#f4d8b5","#c18b6d","#894337","#541d1f","#c5765c"]};function q3(n){let e=(n|0)+15732;return()=>(e=Math.imul(e,1664525)+1013904223>>>0)/4294967296}var Yf;function Z3(){let n=(f,g=f)=>{let v=document.createElement("canvas");return v.width=f,v.height=g,v.getContext("2d")},e=q3(372),t=n(128),i=t.createRadialGradient(62,63,6,64,64,63);for(let[f,g]of[[0,"#e8988500"],[.65,"#8c413824"],[.79,"#5225276f"],[.9,"#fffafaab"],[.95,"#f9c7aac0"],[1,"#5b1e2a00"]])i.addColorStop(f,g);t.fillStyle=i,t.fillRect(0,0,128,128);for(let[f,g,v,u,m,T]of[[40,24,19,6.5,-.5,"#ffffffd8"],[23,42,5,4,-.5,"#fff"],[92,99,15,5,-.55,"#ffe1d7bd"],[52,18,9,3,-.5,"#fff"]])t.beginPath(),t.ellipse(f,g,v,u,m,0,pa),t.fillStyle=T,t.fill();let s=512,r=256,o=n(s,r),a=o.createImageData(s,r),l=a.data,c=Float32Array.from({length:65536},()=>e()-.5),h=(f,g)=>c[f&255|(g&255)<<8];function d(f,g){let v=Math.floor(f),u=Math.floor(g),m=Ct(f-v),T=Ct(g-u);return(h(v,u)*(1-m)+h(v+1,u)*m)*(1-T)+(h(v,u+1)*(1-m)+h(v+1,u+1)*m)*T}for(let f=0;f<r;f++)for(let g=0;g<s;g++){let v=(f*s+g)*4,u=g*.024,m=(f+9*ht(g*.046+f*.026)+4*yi(.098*g-f*.063))*.065,T=d(u,m)+.6*d(2.1*u,2.3*m)+.32*d(u*5,m*5)+.14*d(u*12,m*12),S=Fs((T-.392)*16)*Ct(T*2)*.36;l[v]=T>0?255:44,l[v+1]=T>0?174+S*160:4,l[v+2]=T>0?123+S*233:10,l[v+3]=Math.min(235,fa(T)*165+S*244+13*e())}o.putImageData(a,0,0);let p=Array.from({length:330},(f,g)=>({x:(e()-.5)*1e3,d:e()**2*540,r:1.3+e()**4*13,phase:e()*pa,k:e(),s:e(),i:g}));return{texture:o.canvas,foam:t.canvas,flecks:p}}function Os(n,e){return e.forEach((t,i)=>n.addColorStop(i/(e.length-1),t)),n}function ua(n,e,t,i){n.strokeStyle=t,n.lineWidth=i,n.stroke(e)}function $3(n,e=0,t=0,i=0){let s=Ct(n),r=Ct(t),o=pa*e,a=ht(o)*ht(ns*e),l=-78+197*a*(1-r)-71*r,c=147-83*ht(ns*e)*(1-r)+22*r+i*12;return{x:l-(1-s)*442,y:c+(1-s)*206,angle:-.24*(1-s)+.2*a*(1-r),level:s}}var ko=n=>n==="vomit"||n==="soil";function Y3({x:n,y:e,margin:t=-1/0,hidden:i=!1,oral:s=!1},r,o,a,l,c){i||=t>e,e=Math.max(e,t+11);let h=No(r),d=a*2.16+o*4.4,p=1+.052*ht(d)+.08*l,f=10+(s?480:674)*h**.79,g=(3+(s?131:559)*h*(.56+.44*Ct(h/.38)))*p,v=(3+(s?569:406)*h**1.27)*p,u=n-f,m=n+f,T=.6+Math.min(1,h*3)*14;function S(y,w){let E=(y-n)/f,x=E*.6+.4*ht(a+1.2*o),_=yi(5*E+x+d*.32)*.09+ht(E*11-d*.54)*.047,R=.39*Fs(E/.28)*(1-Ct(h/.59)),C=(1-E*E)**.47*(1+_+.09*x-(w?R:.16)),P=T*(.68*ht(E*23-d)+.46*ht(E*41+d)+.18*yi(E*97+3*d));return Math.max(0,C*((w?g:v)+P))}let b=y=>fa(y-n)>=f?1/0:e-S(y,!0),A=y=>fa(y-n)>=f?-1/0:e+S(y,!1),M=b;if(c?.level){let y=Ct((c.y+68-b(c.x))/105)*Ct((A(c.x)+64-c.y)/84),w=64*Ct(c.level)*y;M=E=>fa(E-n)>=f?1/0:Math.min(e,b(E)+w*Fs((E-c.x)/69))}return Object.assign(M,{left:u,right:m,bottom:A,x:n,y:e,radius:f,rise:g,depth:v,level:r,hidden:i,oral:s})}function Jf(n,e,t,i){return[e,e-i,e+i].some(s=>t+i>=n(s)&&(!n.bottom||t-i<=n.bottom(s)))}function Uo({kind:n,level:e,seed:t=0,time:i=0,beat:s=0,inlet:r=null,origin:o}){if(ko(n))return Y3(o||{x:0,y:175},e,i,t,s,r);let a=n==="froth",l=e,c=yi(t*17)*.68,h=292-424*l-118*Ct(l/.46)-34*s+(a?-34:0),d=f=>h-49*(f/450)**2+13*ht(f*.013+i*2+c)+7*ht(.036*f-i*2.47)+4*ht(.077*f+i*3.51+c);if(!r?.level)return d;let p=Ct(r.level)*64*Ct((r.y+68-d(r.x))/105);return f=>d(f)+p*Fs((f-r.x)/69)-p*.16*Fs((fa(f-r.x)-82)/38)}function Ah({suction:n,sweep:e,parked:t,beat:i,...s}){let r=$3(n,e,t,i);if(ko(s.kind)&&s.origin&&r.level){let h=Ct(t||0),d=r.level*(h+(1-h)*Ct(1-s.level/.34));r.x+=(s.origin.x-45-r.x)*d;let p=Math.max(s.origin.y,(s.origin.margin??-1/0)+11)-8;r.y+=(Math.min(259,p)-r.y)*d}let o=Uo({...s,beat:i,inlet:r}),a=r.level*(1-Ct(t||0))*Ct(s.level/.18);if(!a)return{inlet:r,edge:o};let l=Uo({...s,beat:i});if(l.bottom){let h=No((r.x-l.x)/l.radius*.5+.5)*2-1,d=l.x+h*l.radius*.82;r.x+=(d-r.x)*a;let p=Math.max(l.left+.1,Math.min(l.right-.1,r.x)),f=Math.min(l.y,l(p)+64*Ct(r.level)+13),g=l.bottom(p);return r.y+=(Math.max(f,Math.min(g,r.y))-r.y)*a,{inlet:r,edge:Uo({...s,beat:i,inlet:r})}}let c=Math.max(0,l(r.x)+64*Ct(r.level)+13-r.y);return r.y+=c*a,{inlet:r,edge:Uo({...s,beat:i,inlet:r})}}function J3(n,e,t,i,s){n.save(),t%2&&n.scale(-1,1);let r=-314+13*ht(e*1.31),o=s(t%2?-r:r),a=new Path2D;a.moveTo(-468,-336),a.bezierCurveTo(-397,-150,r-95,-175,r-20,-68),a.quadraticCurveTo(r+9,-26,r-6,o+(i?58:-18));for(let[l,c]of[[73,"#80192429"],[55,"#a30b2033"],[32,"#7507166b"],[19,"#ee423941"]])ua(n,a,c,l);ua(n,a,i?"#ff8b774a":"#fa94754a",2);for(let l=0;l<10;l++){let c=(e*.64+l*.237)%1,h=-330+(o+331)*c,d=-453+(r+420)*Ct(c*1.28)+ht(l*58)*15;n.fillStyle="#ffd0b38a",n.beginPath(),n.ellipse(d,h,1.1,1.4+5*ht(ns*c),-.26,0,pa),n.fill()}n.restore()}function ma(n,e,t,i,s=0,r=null,o=1){if(!$f[e]||o<=.001)return;Yf??=Z3();let{texture:a,foam:l,flecks:c}=Yf,h=$f[e],d=i,p=e==="blood",f=e==="froth",g=e==="soil",v=!!t.bottom,u=t(t.x??0),m=r?.level||0,T=new Path2D,S=v?t.left:-505,b=v?t.right:505;if(v){if(b<-505||S>505)return;T.moveTo(S,t.y);let y=Math.max(48,Math.ceil((b-S)/5));for(let w=1;w<y;w++){let E=S+2*t.radius*w/y;T.lineTo(E,t(E))}T.lineTo(b,t.y);for(let w=y-1;w>0;w--){let E=S+2*t.radius*w/y;T.lineTo(E,t.bottom(E))}}else{T.moveTo(S,830);for(let y=S;y<=b;y+=5)T.lineTo(y,t(y));T.lineTo(b,830)}T.closePath(),n.save(),n.lineCap="round",n.lineJoin="round",n.globalAlpha*=Ct(o*(v?26:6)),(g||p)&&J3(n,d,s,p,g?()=>t.y:t),ua(n,T,v?"#40091a28":"#40091a44",13);let A=v?Math.max(110,t.rise+t.depth):348;n.fillStyle=Os(n.createLinearGradient(0,u-48,0,u+A),h.slice(0,4)),f&&(n.globalAlpha*=.8),v&&(n.globalAlpha*=.74+.26*Ct(o/.38)),n.fill(T),n.clip(T);let M=n.globalAlpha;if(n.globalAlpha=M*(f?.45:p?.52:.86),v){let y=2*t.radius+190,w=A+250;n.drawImage(a,t.x-y/2+14*ht(.7*d),t.y-t.rise-110+9*ht(d*3),y,w);for(let E=0;E<7;E++){let x=(d*.87+E/7)%1,_=(.12+.37*x)*t.radius+10,R=(.14+.47*x)*t.rise+10;n.save(),n.translate(t.x+t.radius*.65*x*ht(d*.88+11*E),t.y-x*.8*t.rise),n.rotate(ht(E*31+d)*.68),n.scale(_,R),n.globalAlpha=M*ht(x*ns)*.84,n.fillStyle=Os(n.createRadialGradient(0,0,.04,0,0,1),["#7c391e67","#cb882b49","#ffe5b75c","#f6c67300"]),n.fillRect(-1,-1,2,2),n.restore()}}else n.drawImage(a,-583+23*ht(.7*d),u-115+6*ht(d*3),1148,759);if(n.globalAlpha=M,g||p){n.globalAlpha=M*.63;for(let y=0;y<7;y++){let w=s%2?1:-1,E=w*(y<3?332-y*83:-180-(y-4)*78)+25*ht(y*2+d*.96);if(E<=S||E>=b)continue;let x=t(E)+21+47*(y%4)+20*ht(.81*d+y);n.save(),n.translate(E,x),n.rotate(.52*ht(d*.86+y)),n.scale(1.84,.86),n.fillStyle=Os(n.createRadialGradient(0,0,5,0,0,94),[h[4]+"dc","#b9071c77","#85031000"]),n.fillRect(-98,-98,196,196),n.restore()}n.globalAlpha=M}n.fillStyle=Os(n.createLinearGradient(-470,0,470,0),["#300819be","#4509142a","#ffdda72b","#59071d31","#300719b5"]),n.fillRect(-508,-500,1016,1310),v&&(n.globalAlpha=M*.56);for(let[y,w]of[[21,"#f5d0ab32"],[9,"#ffa8824d"],[4.3,"#75203193"],[2.1,"#ffe6c5cd"]])ua(n,T,w,y);for(let y of c){if(!f&&y.i>(p?111:197))break;let w=.64+y.s*1.12,E=y.x+9*ht(y.phase+d*w)+11*yi(y.x*.024+d),x=v?t.y:t(E)+y.d+4*yi(y.phase+d*w*2),_=y.r*(y.i%3===1?1.5:1.14),R=1;if(v){let C=(d*w*.53+y.k)%1,P=(.017+C**.68)*t.radius;if(E=t.x+P*(.95*y.x/500+.09*ht(8*C+y.phase)),E<=S||E>=b)continue;let O=.88+.2*ht(y.phase),N=y.s<(t.oral?.78:.19)?t.bottom(E):t(E);x=t.y+(N-t.y)*O*C**.81,R=Math.min(1,C*14,(1-C)*8),_*=(.29+.92*Ct(o*3))*(.58+1.5*C)}if(f){let C=y.i%13;E=ht(C*7.14+s)*390+E*.226+14*yi(d+C),x=t(E)+y.d*.6,_*=1.64+y.k}if(m){let C=r.x-E,P=r.y-x,O=Fs(C/162)*Fs(P/151)*m,N=(d*w*.96+y.k)%1,Q=O*Ct(N);E+=C*Q-P*.24*ht(N*ns)*O,x+=P*Q+C*.24*ht(N*ns)*O,_*=1-Q*.76,R*=1-O*(1-Math.min(1,8*N,8*(1-N)))}if(n.globalAlpha=M*R*(.4+.54*y.s),!p&&!f&&e!=="mucus"&&y.i%3===1){n.save(),n.translate(E,x),n.rotate(y.phase+.38*ht(d+y.i));let C=Os(n.createRadialGradient(-_*.26,-_*.35,.1,0,0,_),["#ffeece","#daa65e","#592510bc"]);n.fillStyle=C,n.beginPath(),n.moveTo(-_,.04*_),n.bezierCurveTo(-_,-.86*_,.15*_,-.53*_,.74*_,-.27*_),n.bezierCurveTo(1.31*_,.6*_,.36*_,.73*_,-_,.04*_),n.fill(),n.restore()}else{let C=_*(.66+.27*y.k);if(n.drawImage(l,E-_,x-C,2*_,2*C),f&&_>8)for(let P=1;P<9;P++){let O=_*(.42+.27*ht(P));n.drawImage(l,E+ht(P*2.4+y.i)*_-O*.5,x+yi(P*2.4+y.i)*C-O*.5,O,O)}}}n.globalAlpha=M;for(let y=Math.max(-461,S+5);y<Math.min(457,b-5);y+=7){let w=t(y),E=yi(y*.051+d*1.53)+.4*ht(y*.27-d*4.24);E>.24&&(n.fillStyle="#fff6e5",n.globalAlpha=M*No(E-.16),n.beginPath(),n.ellipse(y,w+4.3,4+3*E,1.85,Math.atan((t(y+4)-w)/4),0,pa),n.fill())}if(v&&!t.hidden){n.save(),n.translate(t.x,t.y),n.scale(Math.min(1,t.radius/75),Math.min(1,t.rise/50)),n.globalAlpha=M*(1-Ct((o-.09)/.62))*.83;let y=new Path2D("M-67 2 C-28 -13 -10 4 13 -4 T69 -8 C27 11 -38 17 -67 2");n.fillStyle=Os(n.createLinearGradient(0,-9,0,11),["#ffdea750","#884724a0","#782914c4","#fff7de6e"]),n.fill(y),ua(n,new Path2D("M-54 4 Q-36 8 -3 8 M6 7 Q36 5 57 -4"),"#ffecbe8a",2),n.restore()}if(m){let{x:y,y:w}=r;n.globalAlpha=M*m,n.fillStyle=Os(n.createRadialGradient(y,w,7,y,w,79),["#20020eee","#550b195e","#26000000"]),n.fillRect(y-82,w-82,164,164);for(let E=0;E<18;E++){let x=(d*1.84+E*.327)%1,_=113*(1-x)**1.54,R=E*7+.92*x,C=1.5+3*(1-x);n.globalAlpha=M*m*ht(ns*x),n.drawImage(l,y+_*yi(R)-C,w+_*.72*ht(R)-C,C*2,C*2)}}n.restore()}var an=n=>Math.max(0,Math.min(1,n)),ct=n=>(n=an(n),n*n*(3-2*n)),bi=[-1,1];function eu(n){n.lineJoin=n.lineCap="round";function e(l,c,h){return typeof l=="string"&&(l=new Path2D(l)),h?(n.lineWidth=h,n.strokeStyle=c,n.stroke(l)):(n.fillStyle=c,n.fill(l)),l}function t(l,c,h,d,p,f=0){let g=new Path2D;return g.ellipse(l,c,h,d,f,0,Math.PI*2),e(g,p)}function i(l,c){return c.forEach((h,d)=>l.addColorStop(d/(c.length-1),h)),l}let s=(l,c,h,...d)=>i(n.createRadialGradient(l,c,0,l,c,h),d),r=(l,c,h,d,...p)=>i(n.createLinearGradient(l,c,h,d),p),o;function a(l,c=1){o??=Ff(n),n.save(),n.globalAlpha*=c,e(l,o),n.restore()}return{paint:e,oval:t,light:s,shade:r,surface:a}}function K3(n,e){n.width=n.height=640;let t=n.getContext("2d"),{paint:i,oval:s,light:r,shade:o}=eu(t);t.scale(.8,.8),t.translate(400,400),t.fillStyle=r(-12,0,423,"#ffbe99","#d97c79","#7d3848","#281523"),t.fillRect(-400,-400,800,800),i("M-400 202 Q-228 52 -57 143 Q9 163 111 120 Q247 68 400 165 V400 H-400Z",o(0,130,5,320,"#82364a","#e78884","#ffb395","#de756e","#843648"));for(let l of bi)t.save(),t.scale(l,1),l<0&&t.transform(1,.035,-.024,1,0,0),i("M93 -186 Q172 -216 262 -77 Q327 127 93 168 Q146 44 117 -70Z",r(198,47,157,"#281425","#60243a","#a34d5c","#ec8178")),i("M172 -179 Q256 -45 231 44 C217 116 182 150 157 165 C299 92 353 190 400 222 V-235Z",o(189,13,337,43,"#81394a","#da7a77","#ffb394","#e68477","#9e495d")),i("M198 -117 Q294 43 177 130","#ffd4aa66",5),i("M255 -152 Q311 -37 277 69","#ffebc473",3),i("M293 86 Q300 129 352 177","#86294755",3),i("M103 -163 C216 -158 207 -70 186 12 Q171 84 112 131 L64 95 Q167 32 103 -163Z",o(120,-38,195,-16,"#6e3042","#c76a72","#ffb391","#ee8076","#994152")),i("M160 -121 Q206 -51 144 65","#ffeddb77",3),i("M202 190 Q146 215 55 219","#ffdda977",3),t.restore();s(0,-9,141,145,r(2,11,143,"#090406","#170709","#2e0b11","#651825","#9a3639"));for(let l=0;l<5;l++){let c=20+l*14,h=new Path2D;h.ellipse(2,10,c*.91,c,-.04,2.76,6.72),i(h,o(0,10-c,0,10+c/4,"#e08f7950","#c8756b32","#c78a7100"),2+l*1.15),i(h,o(0,10-c,0,10+c/4,"#f19c832a","#ec7d6c25","#a3674f00"),.9)}let a=()=>(e=Math.imul(e,1664525)+1013904223>>>0)/4294967296;for(let l=0;l<42;l++){let c=l%2?1:-1,h=c*(177+a()*136),d=a()*384-192;t.save(),t.translate(h,d),t.rotate((a()-.5)*1.4),t.scale(c*(.5+a()*.42),.4+a()*.74),i("M0 0 Q-10 13 2 31 T3 60 M1 27 Q14 38 11 51","#78334351",1.4),i("M4 32 Q-9 44 -8 54 M10 46 L19 57","#ac425750",.9),t.restore()}for(let l=0;l<1900;l++){let c=620*a()-310,h=620*a()-310;c*c+h*h<11300||(t.fillStyle=l%2?"#4e27372b":"#ffdec138",t.fillRect(c,h,1+a()*4,a()*2.5))}for(let l=0;l<39;l++){let c=a()*6.28,h=167+a()*124;s(h*Math.cos(c),h*Math.sin(c),.6+a()*1.8,1+a()*4,"#fff4d993",c)}}function j3(n,{paint:e,oval:t,shade:i,light:s}){n.save(),n.translate(0,660),n.fillStyle=i(0,-340,0,324,"#843648","#dc776f","#ac4d5b","#eb9383","#a74b59"),n.fillRect(-570,-340,1140,820),n.fillStyle=s(-24,18,340,"#862c46","#e9877cd6","#ffbd9600"),n.fillRect(-570,-340,1140,820),e("M-421 -200 C-199 -115 -177 -191 13 -136 S280 -149 427 -202 C317 12 207 115 42 74 Q-99 27 -191 47 C-302 65 -388 -71 -421 -200Z",i(28,-145,-9,64,"#df807600","#ffbf9daf","#fcaa95","#c55f67","#8c3a4e")),e("M-178 53 C-93 8 -76 -29 -24 -22 C30 -17 65 46 163 -9 Q107 83 42 68 Q-48 25 -178 53Z",s(-12,15,151,"#461d30","#6b263b","#a64957")),e("M-354 72 Q-192 96 -74 29 C-10 -8 50 98 180 2 Q290 -59 400 -36 C185 -13 200 166 6 166 Q-196 192 -354 72Z",i(-10,15,1,173,"#9f4255","#f49683","#ffb39a","#cb667000")),e("M-183 68 Q-88 14 -50 16 C14 19 56 80 164 16","#f7aa938c",7),e("M-151 67 Q-63 27 -38 40 T42 65","#ffe4bc96",5),e("M-147 -33 C-57 -137 27 -9 101 -56","#ffc9a79c",6),e("M-192 -68 Q-101 -148 -24 -98 M-122 -109 Q-133 -133 -126 -150 M169 176 Q106 119 65 140 M135 150 L169 136","#922f4640",2);for(let r=0;r<28;r++)t(214*Math.sin(r*2.82),112*Math.cos(r*4.65),1+r%5,1+r%2,"#fff0c96b",Math.sin(r));n.restore()}function ex(n,{paint:e,oval:t,light:i,shade:s,surface:r},o,a,l,c){let h=71*(1-o)*(1+.05*a);if(n.save(),n.translate(0,163+(c?.stretch||0)),c){n.save(),n.globalAlpha=ct(c.depth/.52),t(-7,0,137,98,i(-5,-9,88,"#9a3646","#bc534ad0","#ed907900")),c.stretch&&(n.save(),n.globalAlpha=c.stretch/68,e("M-103 -75 Q-46 -31 -21 -52 Q4 -76 39 -57 Q89 -27 104 -56 L97 16 H-107Z",s(0,-65,7,8,"#a74d5300","#f8a17e","#7f2c31","#b55746","#ec917700")),e("M-35 -40 Q-10 -69 31 -55 M-56 -41 Q-33 -49 -29 -57","#ffe6bd60",2),e("M-93 36 C-46 27 -39 62 -8 47 Q48 27 96 53 Q11 39 -7 60 Q-25 72 -93 36Z",s(3,26,2,58,"#8b293800","#b34d47","#fca68900")),n.restore()),e("M-108 5 Q-62 -37 -12 -21 T97 -21 C67 8 24 4 3 1 Q-45 -5 -108 5Z",s(-2,-29,1,5,"#95334100","#e48274","#f6ab8d","#8c3440")),e("M-103 7 C-63 13 -44 5 2 9 Q48 12 97 -7 Q61 33 -3 32 Q-65 35 -103 7Z",s(2,5,-1,34,"#812a37","#d77565","#f8b394","#be595400")),e("M-38 18 Q-4 19 21 16 T66 4 M-34 -9 Q-19 -12 -7 -10","#ffe2c39a",2),e("M-63 58 Q-42 31 18 46 M-34 41 L-23 32 M8 42 Q24 32 19 25","#b6484940",.9);for(let p=0;p<33;p++)t(67*Math.sin(p*3.9),26+8*Math.cos(p*2.9),.4+p%3,.38,"#ffe5cd57",-.1);n.restore()}n.scale(1,(9+26*l)/16),e("M-92 6 C-23 -22 28 12 91 -13 C50 13 -21 27 -92 6Z",i(1,4,82,"#180609","#5d1b20","#992e32")),e("M-70 17 Q-36 21 -5 14 T68 4","#e9988779",2),n.restore();for(let p of bi){n.save(),n.scale(p,1),n.transform(1,.018*p,-.017*p,1,0,p*2);let f=h+1,g="M-1 -111 C"+.24*f+" -67 "+.8*f+" 22 "+f+" 64";e(g+" Q84 90 149 98 Q185 -101 0 -137Z",s(46-o*46,-15,136-o*64,-54,"#cb8b7d","#984839","#692627","#b74646","#d17769")),e(g+" Q"+(f+12)+" 61 "+(f+16)+" 48 C"+(f+10)+" 1 "+(.33*f+27)+" -75 0 -116Z",s(f*.49,-12,f*.49+28,-12-f*.17,"#fff8dd","#f9ebd5","#efd6bb","#d7a28e","#9f5450")),e(g,s(0,-115,0,58,"#a15e48","#fff2d5","#fffdf2","#efc3ab"),1.6);let v=120-42*o,u="M8 -126 C"+v+" -153 "+(v+81)+" -32 "+(v+19)+" 75 Q"+(f+39)+" 89 "+(f+21)+" 43 C"+(f+12)+" -3 "+(f*.55+22)+" -79 8 -126Z";e(u,s(f*.59+14,0,v+52,-52,"#632327","#b15048","#e78e78","#e8a28b","#b45145","#722627")),r(u),n.save(),n.translate(2.6,.3),e(g,s(0,-94,0,64,"#ffe0c400","#fffcf2b5","#fffff6aa","#fff3df00"),1.85),n.translate(3,.21),e(g,s(0,-88,0,37,"#a8735400","#bd80612b","#bc785300"),1.2),n.restore(),e("M48 -94 C"+(v-38)+" -75 "+(v-18)+" -27 "+(v-21)+" -1",s(0,-79,0,3,"#fff1d200","#ffdac674","#ffeeda00"),3),n.translate(-34*o,p*3);let m="M60 60 C88 36 93 5 121 -1 C160 -7 176 31 148 95 C133 127 99 157 55 140 C12 130 6 96 21 79 Q39 64 60 60Z";e(m,i(83,68,104,"#eab195","#e2947b","#cb6558","#ae4d46","#90342f")),r(m,.85),t(107,30,42,46,i(106,28,45,"#f59c82a2","#c75f5700")),n.save(),n.clip(new Path2D(m)),t(95,112,59,33,i(95,115,48,"#7a242f4f","#ad444400"),-.54),n.restore(),t(72,79,70,54,i(65,69,47,"#ffe0bdac","#f6ac8899","#dc7e5900")),e("M25 93 C52 47 93 42 119 73",s(30,94,112,57,"#ffcd9700","#fff6dc97","#feeeb200"),4),e("M113 29 Q117 17 140 14 M117 23 L121 12 M99 99 Q120 112 124 119","#862a2752",1.2),t(61,65,6,2.4,"#fffbefe8",-.43),t(52,68,2.7,2,"#fffaf0f5"),t(69,63,1.55,1.4,"#fffdf6b5"),t(132,30,4.1,1.7,"#ffecdfaf",-.67),n.restore()}o>.8&&e("M0 -105 Q.7 9 0 79","#904c47",3*ct((o-.8)*5));let d="M-70 75 Q-46 69 -16 74 Q26 71 58 75 C44 89 48 108 70 133 Q3 160 -68 131 Q-35 95 -70 75Z";e(d,s(0,72,0,141,"#712326","#ca6f5d","#da806a","#b75a4c","#7f2828")),r(d);for(let p of bi)n.save(),n.scale(p,1),t(48,102,41,39,i(45,101,40,"#da7a61","#e1856840","#f6a27800")),e("M18 137 Q54 135 72 112",s(31,131,66,111,"#57192000","#90192e42","#720d1500"),4),n.restore();e("M-34 88 Q-14 80 8 84 M14 83 L23 84 M27 84 L33 85","#ffc3ae89",2),t(-6,84,5.1,1.1,"#ffdfcea9",-.04)}var Oo="M-293 -421 C-263 -254 -199 -89 -115 -17 Q-104 -7 -91 -5 Q-50 4 -11 -10 Q-2 -13 -4 -22 C-20 -115 -33 -253 -30 -421Z",Kf="M-302 -421 C-243 -253 -190 -95 -129 -23 Q-116 -7 -98 -5 Q-32 7 34 -13 Q49 -17 46 -33 C20 -137 20 -274 44 -421Z";function Fo(n){let e=ct((n-.33)/.33),t=ct((n-.64)/.36),i=221*(1-t)+122*(1-ct((n-.557)/.089))-212*(1+.26*(1-t)),s=ct((n-.41)/.25);return[66*(1-e)-11-6*t,(-386+354*ct(n/.33))*(1-s)+(i+15-22*t)*s]}function tx(n,{paint:e,oval:t,light:i,shade:s,surface:r},o,a,l,c,h,d,p,f){let g=ct(o/.33),v=ct((o-.33)/.33),u=ct((o-.64)/.36),m=1-ct((o-.557)/.089),T=221*(1-u)+122*m-6*p,S=1+.26*(1-u),b=ct((o-.28)/.19),A=ct(h/.68),M=ct((h-.56)/.44);M&&n.translate(0,-340*M),n.save(),n.translate(0,T),n.scale(1,S),n.globalAlpha=b,e("M-108 -530 C-102 -366 -234 -251 -174 -67 C-105 -99 -89 -158 0 -145 C97 -152 121 -91 168 -83 C229 -246 107 -353 121 -530Z",s(-188,-173,184,-177,"#713145","#532237","#a65656","#e48d7a","#8f3849","#522136","#763447"));for(let E of bi)n.save(),n.scale(E,1),e("M175 -71 C214 -243 136 -310 135 -483 Q103 -279 151 -129Z",s(133,-212,203,-225,"#82415100","#df8a756e","#ec847b00")),e("M171 -117 Q183 -183 150 -287","#ffe1c035",3),n.restore();e("M-52 -197 Q-34 -267 6 -316 Q55 -262 52 -191Z",s(-40,-247,44,-246,"#71324400","#ffbb9d","#78324100")),n.restore(),n.save(),n.translate(-233*v-30*u,-180*v-100*u+36);let y=e("M-446 -520 H342 Q327 -82 200 53 C160 133 77 167 -96 158 Q-302 135 -446 46Z",i(-79,10,367,"#ffb699","#ed9686","#c56069","#82354b","#4c1931"));r(y,.7),e("M-66 105 Q-21 60 -36 -140","#893e533e",5),e("M-29 133 Q96 141 161 61","#ffc9ab94",6);for(let E=0;E<58;E++)t(Math.sin(E*2.64)*164-34,Math.cos(E*.42)*121,2+E%4,1+E%3,"#ffdfb848");n.restore();function w(E=!0){let[x,_]=Fo(o);n.save(),f&&(n.translate(0,f.offset),n.scale(1/f.zoom,1/f.zoom)),n.translate(x+18*l,_+l*(55+65*c)+A*113+6*p),n.scale(1-.65*l,1);let R=1+.39*a;E&&!M&&d?.("blade",-52*R,-23,12),n.scale(R,1);let C=f?ct(f.depth/.25):0;if(n.save(),n.globalAlpha*=1-C,t(-31,6,116,31,i(-29,6,95,"#300714cb","#4d102254","#4d102200"),-.12),n.restore(),!l&&!a){n.clip(new Path2D(Oo)),e(Oo,s(-167,-76,-15,-118,"#536169","#becbd0","#e8eff1","#9eaab0","#617078","#839195")),e("M-293 -421 C-244 -216 -191 -88 -110 -13 L-90 -7 C-163 -117 -193 -236 -219 -421Z",s(-184,-94,-132,-116,"#273239","#ccd9dd","#708089","#263138","#49585f")),e("M-264 -407 C-220 -207 -182 -112 -106 -15","#d6e3e9",3.4),e("M-191 -421 C-172 -224 -111 -74 -84 -13 L-69 -10 Q-135 -181 -143 -421Z","#f4feff68"),e("M-53 -404 C-52 -266 -33 -101 -12 -18 L-5 -21 Q-38 -250 -30 -421Z","#f7ffff9e"),e("M-117 -20 Q-58 -1 -3 -21 L-1 3 L-99 4Z",s(-60,-15,-60,0,"#43525c","#d8e0e3","#95a4ab","#34454e")),e("M-110 -16 Q-57 0 -8 -16","#fbffff",2.5),e("M-96 -6 Q-53 3 -13 -9","#435159",2),n.restore();return}let P=l?["#444d54","#e7edf0","#748894","#dbe6ec","#85929a"]:["#1b2a36","#546775","#354a58","#314351","#596d7a"];n.save(),n.clip(new Path2D(Kf)),e(Kf,s(-150,-73,36,-116,...P)),e("M-301 -421 C-226 -205 -167 -58 -119 -14 L-91 -7 C-179 -155 -183 -249 -201 -421Z",s(-156,-94,-97,-112,"#0e1823","#9babb5","#475863","#1b2830")),e("M-209 -200 Q-165 -78 -118 -16","#bac7cf",3),e("M-176 -385 C-152 -222 -116 -136 -90 -77 Q-46 -58 43 -84 L90 -380Z","#19273530"),e("M-103 -79 Q-48 -61 48 -85","#73848f",2),e("M-132 -18 Q-50 2 54 -26 L57 9 L-134 14Z",s(-41,-23,-38,5,"#8b9aa3","#44525e","#697881","#314152")),e("M-125 -16 Q-46 1 49 -24","#b9c6cd",2.8),e("M-80 -11 Q-49 -10 -32 -13","#f5fcff",2),e("M23 -250 Q22 -121 44 -30","#8297a2",3),n.restore(),n.restore()}if(f||w(),n.save(),n.translate(0,T),n.scale(1,S),A){let E=94*A;e("M-172 -69 C-140 -185 142 -190 165 -83 Q95 "+(-72+E)+" 0 "+(-112+E)+" Q-116 "+(-79+E)+" -172 -69Z",s(0,-124,0,-110+E,"#6b2a39","#bb5955","#ea9582","#803244")),e("M-105 "+(-104+E*.87)+" Q-70 "+(-90+E)+" -22 "+(-112+E),"#ffdbb4ac",4),n.translate(0,-54*A),n.scale(1,1-.62*A)}if(M||d?.("epiglottis",-100,-154,10),b>0){n.globalAlpha=b,e("M-178 -48 C-190 -103 -145 -186 -73 -195 C-25 -201 -5 -184 27 -189 C94 -204 166 -150 171 -75 Q164 -55 148 -73 C113 -122 64 -117 8 -115 C-73 -119 -124 -99 -151 -55 Q-167 -21 -178 -48Z",s(-1,-188,7,-100,"#8d4140","#eaa58b","#da8674","#8a3233","#50131d"));let x="M-175 -52 C-187 -129 -131 -198 -62 -211 C-22 -219 -3 -197 27 -201 C92 -212 155 -157 170 -86 C156 -69 141 -114 101 -125 C63 -137 9 -126 -43 -132 C-129 -132 -165 -21 -175 -52Z";e(x,i(-35,-196,188,"#ffdbc1","#f6c4aa","#dc8f78","#a54847","#621828")),r(x,.9),n.save(),n.clip(new Path2D(x)),t(14,-142,172,43,i(8,-107,111,"#91392d99","#863b2f00"),-.085),e("M-174 -92 C-115 -215 -76 -156 -28 -158 S60 -194 122 -147",s(-115,0,124,0,"#a0242000","#ab322a36","#9b393231","#7b2b2500"),2),e("M-76 -173 Q-46 -160 -35 -140 M-47 -155 Q-47 -147 -41 -142 M85 -162 Q106 -152 115 -119 M-80 -192 Q-64 -196 -45 -181","#a0443638",1.3),e("M-142 -150 C-104 -211 -45 -206 -12 -195 S40 -206 68 -192",s(-148,-118,70,-195,"#fcb59f20","#fff1c9ba","#fff5d966","#d7917300"),5),e("M-104 -186 Q-82 -199 -66 -199 M-58 -200 L-48 -199 M-34 -197 L-24 -193 M45 -192 Q56 -194 71 -188","#fff9e9c9",2),e("M-20 -138 Q27 -136 64 -142","#ffe9d55c",2.3),n.restore(),t(-89,-192,8,2.4,"#fff4e7e3",-.37),t(-78,-196,3,1.9,"#fffefae8"),t(97,-173,4,1.7,"#ffede3a6",.57)}if(n.restore(),f&&w(),(c||A)&&(n.save(),n.globalAlpha=c||ct(A*4),c&&t(-38,T-103,35,12,"#40182d91"),w(!1),n.restore()),M){n.translate(0,422-434*M),e("M-460 960 V67 C-354 46 -281 -122 -96 -82 Q59 -39 139 -74 Q323 -133 460 36 V960Z",i(45,360,485,"#ffb598","#e4877b","#c56169","#893e53","#472035")),e("M-268 -2 Q-206 -81 -109 -60 Q21 -18 131 -53 Q227 -89 311 -34","#ffad8757",8),e("M154 -20 C112 48 210 140 137 290 M144 256 Q184 211 197 183 M-184 265 Q-156 327 -187 399","#8a3c4559",4),e("M-79 40 Q-95 234 -8 563 M-88 148 Q-57 197 -54 281","#8c394938",4),e("M142 487 Q169 350 126 223","#ffd3a446",9);for(let E=0;E<80;E++)t(260*Math.sin(1.6*E),267+284*Math.cos(.82*E),2+E%5,2,"#ffddc02d",E)}}function jf(n,{paint:e,oval:t,shade:i},s,r,o,a,l,c,h,d,p){let f=s+.22*(1-Math.exp(-18*s))*(1-ct((s-.06)/.67)),g=(c?1:d)*.32*ct(s/.5)*(1-ct((s-.54)/.46)),v=1-1.12*f-.27*ct((f-.54)/.37)-g,u=Math.max(0,v),m=h?0:d*(1-r),T=m*p,S=15+159*r+74*T,b=145-84*r+133*m-11*T,A=34+104*r-72*m+402*T,M=h?112*h.drift:145*l,y=h?.pivot||0,w=V=>{let J=an((V-.16)/.68),ye=y*(1-ct(J)),fe=-6*y*J*(1-J)/.68,Ae=A*V+(364-A)*V*V+M*(1-V*V)+23*ye,ge=S+b*V+(356-S-b)*V*V+68*ye,Ue=Math.atan2(b+2*(356-S-b)*V+68*fe,A+2*(364-A-M)*V+23*fe),Ve=33+44*V;return{x:Ae,b:ge,nx:Math.sin(Ue)*Ve,ny:-Math.cos(Ue)*Ve,angle:Ue,r:Ve}},E=s?Array.from({length:16},(V,J)=>w(u+(1-u)*J/15)):null;function x(V,J,ye,fe=E){let Ae=new Path2D;for(let ge=0;ge<fe.length;ge++){let Ue=fe[ge];Ae.lineTo(Ue.x+V*Ue.nx,Ue.b+V*Ue.ny)}for(let ge=fe.length-1;ge>=0;ge--){let Ue=fe[ge];Ae.lineTo(Ue.x+J*Ue.nx,Ue.b+J*Ue.ny)}Ae.closePath(),e(Ae,ye)}if(h){let{reach:V,flexTip:J,flex:ye}=h,fe=1-.805*ct((V-.12)/.498)-.195*ct((V-.61)/.246)-.58*ct((V-.853)/.147),Ae=Math.max(0,fe),ge=J?.2:.12,Ue=(s>0?0:J?48*ye:26)*(1-ct((V-.64)/.21)),Ve=He=>{let Ce=w(He),Ze=Ue*an(1-(He-fe)/ge)**2;return Ce.x+=.37*Ze,Ce.b-=Ze,Ce},_e=He=>{let Ce=Ve(He),Ze=Ve(He+.001),Oe=Math.atan2(Ze.b-Ce.b,Ze.x-Ce.x),U=Ce.r*(J?.36:.325);return{u:He,x:Ce.x,b:Ce.b,nx:U*Math.sin(Oe),ny:-U*Math.cos(Oe),r:U}},z=Array.from({length:33},(He,Ce)=>_e(Ae+(1-Ae)*(Ce/32)**1.45)),yt=J&&fe+ge>0?"#dff23e":J?"#307e8c":"#1984db",Le=z[0];if(n.save(),n.translate(-3,5),x(-1.18,1.18,"#1b0a254f",z),n.restore(),t(Le.x,Le.b,Le.r,Le.r,"#0d344c"),x(-1,1,"#0d344c",z),x(-.77,.87,J?"#307e8c":"#1984db",z),x(-.63,.19,J?"#76c6bd":"#4cb9ff",z),J&&fe+ge>0){let He=fe+ge,Ce=z.filter(Ze=>Ze.u<He);Ce.push(_e(He)),x(-.91,.91,"#dff23e",Ce),x(-.82,-.37,"#f9ff92",Ce)}t(Le.x,Le.b,.81*Le.r,.81*Le.r,yt),t(Le.x-2,Le.b-2,.37*Le.r,.23*Le.r,"#f2ffffb8"),x(-.5,-.31,"#f2ffffbd",z);for(let He of[.24,.27,.49,.71,.93,1.15,1.37]){let Ce=fe+He;Ce>0&&Ce<1&&x(-1,1,"#102c46d9",[_e(Ce),_e(Ce+.011)])}if(fe<0&&(n.save(),n.globalAlpha=ct(-fe/.19),t(Le.x,Le.b,Le.r,Le.r,"#101623b0"),n.restore()),!s)return}let _=E[0],R=_.r,C=ct((.08-v)/.16),P=(h?.roll||0)*Math.PI/2,O=Math.cos(P),N=Math.sin(P),Q=(.78*O-.32*N)*(1-C);for(let V of E){let J=Q*(1-ct(Math.hypot(V.x-_.x,V.b-_.b)/(2*R))),{nx:ye,ny:fe}=V;V.nx-=J*fe,V.ny+=J*ye}if(n.save(),n.translate(-6,9),x(-1.05,1.05,"#250d232c"),n.restore(),x(-1,1,h?"#effff83d":"#f1fffaa3"),x(-.98,-.77,"#405d7188"),x(.74,.97,"#42576c77"),x(-.91,-.85,"#f8ffffac"),x(.91,.99,"#f8ffffd2"),x(-.78,.75,"#c3d6dc46"),o&&!h){let V=typeof o=="number"?Math.min(1,u+.1+.9*(1-o)):v+.1,J=[w(Math.max(0,V)),...E.filter((ye,fe)=>u+(1-u)*fe/15>V)];x(-.17,.16,"#455661ae",J),x(-.08,.05,"#edf5efd0",J)}let F=.51*O-.74*N;x(F-.077,F+.077,"#12629cd9"),x(F-.064,F-.027,"#79d7ffc7");for(let V=1;V<=9;V++)x(-.43-V*.03,-.43+V*.03,"#fffffc28");x(-.49,-.44,"#fffffff2"),x(.07,.12,"#ffffff94");let oe=v-.19*ct((s-.54)/.46),le=oe+.115;if(le>0){let V=w(le),J=.62*O-.68*N;n.save(),n.translate(V.x-J*V.nx,V.b-J*V.ny),n.rotate(V.angle),n.scale(V.r,V.r),t(0,0,.42,.236,i(0,-.21,0,.21,"#7895a0","#d9ebe9","#ffffff")),t(0,0,.36,.174,i(0,-.17,0,.17,"#182938","#364755","#8e7679")),n.restore()}let re=oe+.205,ue=re+.29;if(ue>0){let V=Array.from({length:16},(J,ye)=>{let fe=Math.max(0,re)+(ue-Math.max(0,re))*ye/15,Ae=w(fe),ge=an((fe-re)/.29),Ue=1+.23*Math.sin(Math.PI*ge)**.55;return Ae.nx*=Ue,Ae.ny*=Ue,Ae});x(-1,1,"#e4f6ff68",V);for(let J of bi){x(J*.96,J,"#f7ffffd9",V),x(J*.82,J*.94,"#4689b066",V);for(let ye of[.22,.63]){let fe=V.map((Ae,ge)=>{let Ue=J*(ye+.065*Math.sin(ge*.47+ye*7));return{...Ae,x:Ae.x+Ue*Ae.nx,b:Ae.b+Ue*Ae.ny}});x(-.063,0,"#365c794c",fe),x(0,.047,"#ffffffcd",fe)}}for(let J of[re,ue])J>0&&x(-1.02,1.02,"#eaffffcb",[w(J),w(J+.009)])}for(let V of[.53,.57,.74,.84,.94,1.04,1.14,1.24]){let J=oe+V;if(J<0||J>1)continue;let ye=V<.6;x(ye?-.99:-.77,ye?.99:-.38,"#162330e8",[w(J),w(J+(ye?.016:.006))])}let be=w(oe+.62);if(n.save(),n.translate(be.x,be.b),n.rotate(be.angle),n.fillStyle="#162330",n.font="bold "+be.r*.39+"px sans-serif",n.fillText("ETT",0,.15*be.r),n.restore(),n.save(),n.translate(_.x,_.b),n.rotate(_.angle),C<1){n.save(),n.globalAlpha=1-C,n.scale(R,R),n.transform(1,0,-Q,1,0,0);let V=new Path2D;V.ellipse(0,0,.49,1,0,0,Math.PI*2),V.moveTo(.38,0),V.ellipse(0,0,.38,.79,0,0,Math.PI*2),n.fillStyle=i(-.5,0,.5,0,"#e8ffff","#90acb3","#e8efed","#ffffff"),n.fill(V,"evenodd"),h&&(n.globalAlpha*=.38),t(0,0,.38,.79,i(-.4,0,.4,0,"#b6c7c7","#514d5d","#131b28","#263443","#72969d")),n.restore()}C>0&&(n.globalAlpha=C,e("M2 -33 Q-38 -33 -35 1 Q-31 33 3 33 L44 36 V-36Z",i(-35,0,42,0,"#151727","#417385","#b3dce100"))),n.restore()}function nx(n,{paint:e,oval:t,light:i,shade:s},r,o,a,l){n.fillStyle=s(-300,0,300,0,"#0a1b2e","#376180","#1d3954","#376180","#0a1b2e"),n.fillRect(-300,-300,600,600);for(let c of bi)n.save(),n.scale(c,1),e("M269 -300 H291 V300 H269Z",s(269,0,291,0,"#294258","#d2ebef","#516a81","#0d2a3f")),e("M218 -300 Q173 -30 230 300","#143149",7),e("M210 -300 Q165 -30 222 300","#537898",3),n.restore();r>0&&(n.save(),n.translate(0,-17*r),n.globalAlpha=r,e("M-176 -160 Q-166 -230 0 -210 Q168 -223 174 -160 L172 34 Q0 73 -180 34Z",s(0,-209,0,61,"#5b96b2","#cce5eb","#f4fafa","#85b3c1","#457491")),e("M-160 28 Q-31 53 160 31","#d2f3ff9f",3),n.restore()),n.save(),n.translate(0,-7*a),n.scale(1+a*.024,1+a*.012),e("M-72 -22 L-73 50 Q-84 82 -192 104 Q-264 118 -256 300 H256 Q264 118 192 104 Q85 82 72 50 L72 -22Z",s(-260,0,260,0,"#a26355","#e5a880","#ffd2a5","#e5a880","#9f5d51"));for(let c of bi)n.save(),n.scale(c,1),e("M0 107 C35 118 85 67 159 97 Q242 116 214 279 L196 327 H0Z",i(92,169,165,"#ffd4aa","#f4b689","#ce886c","#8c5149")),e("M22 104 Q95 80 169 109","#af675968",9),e("M18 110 Q95 95 169 111","#ffe5bf85",5),e("M12 164 Q38 182 142 177 Q192 171 196 119","#bc7a6277",2.5),e("M180 105 Q200 117 211 180 L257 274 V319 H168 Q208 174 180 105Z",s(172,101,262,116,"#136384","#3894b8","#133a5c")),n.restore();e("M-260 199 Q-48 249 260 199 V317 H-260Z",s(0,210,0,315,"#2e7697","#52a5b8","#1f607b")),e("M-260 213 Q-48 263 260 213","#c3faff91",3),e("M-6 246 H6 V257 H17 V269 H6 V280 H-6 V269 H-17 V257 H-6Z","#c7f9fc"),e("M-72 11 Q-34 96 0 86 Q34 96 72 11 V-47 H-72Z",s(0,9,0,94,"#613733","#b57762","#f6bc8f")),e("M-49 48 Q0 78 49 48","#a5655266",3),n.restore(),n.save(),n.translate(0,-97-30*r),n.scale(1,1-.054*r);for(let c of bi)t(c*106,0,17,32,i(c*110,2,30,"#a36053","#e6a375","#ffcc9e")),t(c*109,1,7,17,"#ab7058");e("M-108 5 Q-140 -151 0 -155 Q140 -151 108 5 Q103 58 45 116 Q0 142 -45 116 Q-103 58 -108 5Z",i(-17,-62,197,"#ffe1b3","#f7c495","#e4a476","#ae685b","#7d423b")),e("M-105 -86 Q0 -112 105 -86","#85534964",2);for(let c of bi)n.save(),n.scale(c,1),t(48,-17,45,30,i(43,-17,43,"#a96555","#df9770","#f1b88800")),e("M16 -23 Q44 -47 83 -22","#fdd2a4a3",6),t(47,-11,27,10,s(48,-22,48,-4,"#bd7860","#fad0a4","#c58264")),e("M21 -10 Q49 5 77 -13","#734539",3),t(55,30,49,35,i(52,23,49,"#ffce9d","#e9997366","#ba6b5f00")),n.restore();e("M-12 -23 Q-11 -2 -23 12 Q-34 29 0 33 Q34 29 23 12 Q11 -2 12 -23Z",s(-24,9,24,9,"#ad6754","#efb180","#ffdbac","#e8a074","#9c594d"));for(let c of bi)t(c*13,27,7,4,"#985647",-.2*c);if(t(0,70,39,19,"#c27861"),t(0,68,35,11+8*o,"#603737"),e("M-20 83 Q0 90 20 83","#f8b49095",3),l){n.save(),n.translate(0,44);let c="M-33 -52 Q0 -86 33 -52 L76 25 Q78 71 0 69 Q-78 71 -76 25Z";e(c,"#194361aa",22),e(c,"#b6f1f7dd",15),e(c,i(-25,-29,98,"#e3ffff66","#5dcadd55","#287a95ac")),e("M-28 -51 Q-64 4 -64 26","#f6ffffe3",6),e("M64 27 Q57 50 8 55","#f1fffcaa",4),n.rotate(.73),e("M-176 -19 H-9 V20 H-176Z",s(0,-19,0,20,"#167396","#c7f5ff","#469ec3","#235d80"));for(let h=-121;h<-43;h+=7)e("M"+h+" -18 v36","#1c6784",3);n.save(),n.scale(1,1-a*.37),e("M-102 -29 Q-112 -73 -229 -74 Q-363 -74 -380 -27 V27 Q-363 74 -229 74 Q-112 73 -102 29Z",s(0,-75,0,75,"#095795","#169ed1","#32c5ee","#1599cf","#09568d","#133552"));for(let h=-322;h<-154;h+=18)e("M"+h+" -50 q30 50 0 100","#c5f7ff57",4);n.restore(),t(0,0,34,34,"#32789c"),t(0,0,29,29,"#e6fbfc"),t(0,0,22,22,"#679fbb"),t(0,0,17,17,i(-6,-9,28,"#daffff","#4988a7","#0e3453")),n.restore()}else if(o){n.save(),n.translate((1-o)*194,0);let c="M368 169 Q265 141 166 103 Q115 68 16 68";e(c,"#286383",19),e(c,"#b8e5ed",14),e("M315 148 L138 89","#136789",32),e("M315 148 L138 89","#47aace",23),t(18,67,11,10,"#daf8ff"),t(24,67,4,3,"#2d6c88"),n.restore()}n.restore()}function ix(n,e){let t=e*.0019,i=.505-1.415*(1-n)+.021*Math.sin(t);return s=>-300*(i+.044*Math.sin(6.74*s/300+.31*t)+.05*(s/300)**2)}function sx(n,e,t,i,s){let r=ix(e,t);ma(n,"mucus",r,t*.001,i,s,e)}function Bo(n,e=1,t){let i=t??(globalThis.innerWidth<500?456:600);n.width=n.height=i;let s=n.getContext("2d",{alpha:!1}),r=eu(s);s.scale(i/600,i/600);let o=r.light(300,300,411,"#110d1f00","#13081a00","#10091b0c","#0f051656","#050714ed"),a,l;return function(h,{blade:d=0,tube:p=0,posterior:f=!1,route:g=f?ct((p-.54)/.2):0,closure:v=0,stylet:u=!1,cuffed:m=!1,positioned:T=0,suction:S=0,oxygenating:b=!1,breath:A=0,reduced:M=!1,manual:y=!1,turn:w=0,aim:E=0,soil:x=0,bougie:_=0,flexTip:R=!1,flex:C=0,drift:P=0,roll:O=0,near:N=0,overdeep:Q=0,sequence:F=!1,closeFit:oe=0,misplaced:le=0,pivot:re=0,hyper:ue=0,mismatch:be=0,straight:V=0,obscured:J=!1,fold:ye=0,marker:fe}={},Ae=null,ge=!1,Ue=null){let Ve=!y&&p>0?1:d,_e=M?+(Ve>0):ct(Ve/.27),z=x&&_e&&!M?Math.floor(h/33):0;if(!(!fe&&!ge&&!l?.overlay&&!Ae&&!l?.depth&&l&&l.fold===ye&&l.obscured===J&&l.view===Ve&&l.tube===p&&l.route===g&&l.manual===y&&l.turn===w&&l.aim===E&&l.soil===x&&l.drift===P&&l.filmStep===z&&l.near===N&&l.bougie===_&&l.flexTip===R&&l.flex===C&&l.roll===O&&l.overdeep===Q&&l.sequence===F&&l.closeFit===oe&&l.misplaced===le&&l.pivot===re&&l.hyper===ue&&l.mismatch===be&&l.straight===V&&l.closure===v&&l.stylet===u&&l.cuffed===m&&l.reduced===M&&l.breath===A&&(_e===1||l.positioned===T&&l.suction===S&&l.oxygenating===b))){if(l={overlay:ge,fold:ye,depth:!!Ae,obscured:J,view:Ve,tube:p,route:g,sequence:F,closeFit:oe,misplaced:le,closure:v,stylet:u,cuffed:m,reduced:M,breath:A,positioned:T,suction:S,oxygenating:b,manual:y,turn:w,aim:E,soil:x,filmStep:z,bougie:_,flexTip:R,flex:C,drift:P,roll:O,near:N,overdeep:Q,pivot:re,hyper:ue,mismatch:be,straight:V},s.save(),s.translate(300,300),_e<1&&nx(s,r,+T,+S,b?A:0,b&&!S),_e>0){if(_e<1&&(s.beginPath(),s.arc(0,(-29-34*T)*(1-_e),432*_e,0,Math.PI*2),s.clip()),Ae){s.drawImage(Ae,-300,-300,600,600),s.restore();return}a||(a=document.createElement("canvas"),K3(a,e)),s.save();let yt=M?0:Math.sin(Math.PI*Ve),Le=M||_?0:Math.sin(Math.PI*p),He=an(N)*ct((Ve-.573)/.312);s.translate(24*yt-5*Le,21*(1-Ve)-10*yt+4*Le+32*He),s.rotate(.022*Math.sin(e)-yt*.067+Le*.012);let Ce=(.87+.23*Ve+.024*Le)*(1+.44*He);if(s.scale(Ce,Ce),s.save(),w){let k=w*(.18+.82*Ve);s.translate(-98*k,0),s.rotate(-.23*k),s.scale(1+.12*k*k,1)}let Ze=an(Q)*ct((Ve-.57)/.31),Oe=68*ct((Ze-.49)/.51),U=F&&Ze?{depth:Ze,stretch:Oe,zoom:1+2.24*Ze*Ze,offset:172*(1-(1-Ze)**1.65)+Oe}:null;U?(s.scale(U.zoom,U.zoom),s.translate(0,-U.offset)):Ze&&s.translate(0,-660*Ze),s.drawImage(a,-400,-400,800,800),Ze&&!U&&j3(s,r);let L=U?an(le):0;ex(s,r,an(v),A,L?ct((L-.58)/.29):g*ct((p-.31)/.35),U);let K=an(ue)*(1-an(V)),me=an(V)*ct((Ve-.795)/.14)*(1-Ze)*(1-He),H=fe&&((...k)=>fe(s.getTransform(),...k));if(H?.("inlet",0,0,0),J<1&&tx(s,r,Ve,K,an(V),me,ye,H,F?an(oe):0,U),J){s.save(),s.translate(0,-610*(1-an(+J))),r.paint("M-386 -435 H383 V-54 C332 238 85 232 -54 228 Q-322 218 -386 -74Z",r.light(-70,0,354,"#ffb699","#ed9686","#c56069","#82354b","#4c1931")),r.paint("M-15 141 Q16 83 -9 -226","#893e533e",6),r.paint("M-41 203 Q130 212 217 160","#ffc9ab94",5);for(let k=0;k<133;k++)r.oval(Math.sin(k*2.64)*233,Math.cos(k*.42)*167,2+k%4,1+k%3,"#ffdfb848");s.restore()}if(L){let k=12*(1-ct((L-.67)/.17));s.translate(0,163+Oe-174+5+k),jf(s,r,0,1,!1,!1,0,!0,{reach:L,drift:0},0,0),s.globalAlpha=ct((L-.79)/.11),r.oval(0,174,27,27,r.light(0,174,27,"#1b0709","#1b0709d6","#1b070900"))}if(s.restore(),p>0||_>0){let k=_>0?{reach:an(_),flexTip:R,flex:Math.max(-1,Math.min(1,C)),drift:Math.max(-1,Math.min(1,P)),roll:an(O),pivot:an(re)}:null;jf(s,r,p,g,u,m,E,y,k,K,an(be))}s.fillStyle=r.light(-40-58*yt+32*Le,28-67*Ve,370,"#ffead11c","#fff3dc08","#8a33400b","#2e0c223b"),s.fillRect(-400,-400,800,800),s.restore(),x&&sx(s,x,z*33,e,Ue),y&&(s.rotate(-.23*w*(.18+.82*Ve)),r.paint("M-13 -277H13L0 -265Z","#dcfff3ce"))}s.restore(),s.fillStyle=o,s.fillRect(0,0,600,600)}}}function pn(n){return n=Math.max(0,Math.min(1,n)),n*n*(3-2*n)}function rx(n,e,t,i,s){let r=1-t;if(r>=1)return;let o=282*(1-e)-149,a=(o+146)/2,l=(h,d,p=0)=>{let f=new Path2D(h);p?(n.strokeStyle=d,n.lineWidth=p,n.stroke(f)):(n.fillStyle=d,n.fill(f))},c=(h,d)=>{let p=n.createLinearGradient(0,h,0,d);return["#124576","#307eb7","#5babe0","#3388c8","#1b65a7","#123f6a"].forEach((f,g)=>p.addColorStop(g/5,f)),p};n.save(),n.scale(-1,-1),i%2&&n.transform(.955,.026,-.023,1.04,-9,0),n.translate(432*r,-54*r),n.lineJoin=n.lineCap="round",n.save(),n.translate(360,a),l("M7 -111Q20 -147 74 -135L293 -88V136L98 175Q-11 170 -30 44Z",c(-152,179));for(let h=2;h>=0;h--)n.save(),n.translate(52+24*h,-128+53*h),n.rotate(.26),l("M98 -29L-6 -40Q-49 -45 -56 -9L-60 17Q-61 42 -27 44L95 39Z",c(-45,45)),l("M-47 -8Q-41 -33 -13 -32M-15 24Q2 4 -8 -19","#b4edff77",3),n.restore();n.restore();for(let h of[!1,!0]){let d=h?109:s==="teeth"&&i%2?161:111,p=h?o-9*(1-e):146+9*(1-e),f=(h?372:387)-d,g=a+(h?87:-89)-p;n.save(),n.translate(d,p),n.rotate(Math.atan2(g,f)),n.scale(Math.hypot(f,g)/300,h?1.2:1);let v=h?"M-29 2C-28 -30 5 -34 41 -32Q74 -39 96 -33C182 -19 214 -71 295 -63Q348 -56 361 -7Q360 56 266 65C203 66 182 43 124 38Q72 31 36 35Q-28 39 -29 2Z":"M-30 0Q-31 -30 10 -31L71 -34Q88 -39 107 -35L161 -41Q184 -47 200 -43L292 -45Q340 -45 345 -5Q346 35 311 38Q213 44 171 33L91 36Q73 36 58 32L5 31Q-30 29 -30 0Z";l(v,"#10253f52",12),l(v,c(-38,h?58:35)),l("M-18 -12Q-9 -26 26 -23L47 -19Q45 6 34 11Q-12 18 -18 -12Z","#bce5ff36"),l("M-15 -12Q-6 -23 17 -21M60 -21Q76 -31 92 -22M117 -23L143 -25","#c8f5ff87",3),l("M62 22Q75 8 70 -13M70 24Q86 11 78 -10M80 24Q89 21 95 11M167 18Q178 10 176 -13M174 22Q191 4 187 -17","#0d497889",2),l("M72 17Q78 5 76 1M167 8L170 -9","#d6f7ff80",2),n.restore()}n.restore()}function Eh(n,e=0,t="clear"){let i=n.getContext("2d"),s=()=>document.createElement("canvas"),r=s(),o=s();r.width=1350,r.height=900;let a=-1,l=Bo(o,e,Math.min(900,Math.max(600,n.width))),c=new Path2D(Oo),h=.27,d=Math.sin(Math.PI*h),p=(.87+.23*h)*1.5,f=.022*Math.sin(e)-d*.067,[g,v]=Fo(h),u=s();u.width=900,u.height=600;let m=u.getContext("2d");return function(S,b=0,A=1,M=!1){let{jaw:y,reach:w}=Us(A,S),E=Math.min(1,Math.max(0,S)),x=pn((E-.04)/.42),R=(pn((E-.035)/.36)-1)*252,C=h+(1-h)*pn((E-.37)/.63);if(E>0&&l(1e3*b,{blade:C,closure:t==="swelling"?.39:e?.15:.045,breath:Math.sin(b*3)*pn((C-.62)/.22)}),i.save(),i.scale(n.width/900,n.height/600),E<.401){a!==y&&(Zf(r.getContext("2d"),t,0,e,y),a=y);let P=1+1.15*x+.76*x*x;if(i.save(),i.translate(450-P*46*x,300+P*74*x),i.scale(-P,-P),i.drawImage(r,-450,-300,900,600),w>0&&!M&&rx(i,y,w,e,t),i.restore(),M){let O=new Path2D("M461 313 Q545 308 654 333 L1000 410");i.lineCap="round";for(let[N,Q]of[[32,"#284651"],[29,"#acd2df"],[20,"#739aac"],[8,"#315877"],[3,"#abd3e5"]])i.lineWidth=N,i.strokeStyle=Q,i.stroke(O)}if(!E){i.restore();return}if(i.save(),i.translate(450+36*d,300+R+1.5*(21*(1-h)-10*d)),i.rotate(f),i.scale(p,p),i.translate(g,v),i.clip(c),i.setTransform(n.width/900,0,0,n.height/600,0,0),i.drawImage(o,0,-150+R,900,900),i.restore(),E>.19){m.clearRect(0,0,900,600),m.drawImage(o,0,-150+R,900,900);let O=pn((E-.19)/.24),N=-115+960*O,Q=10+155*(1-pn((E-.255)/.055)),F=m.createRadialGradient(330,-837,837+N-Q,330,-837,837+N+Q);F.addColorStop(0,"#000"),F.addColorStop(1,"rgba(0,0,0,0)"),m.globalCompositeOperation="destination-in",m.fillStyle=F,m.fillRect(0,0,900,600),m.globalCompositeOperation="source-over",i.drawImage(u,0,0)}}else i.drawImage(o,0,-150,900,900);i.restore()}}function tu(n,e,t,i){let s=.27+.73*pn((n-.37)/.63),r=Math.sin(Math.PI*s),o=(.87+.23*s)*1.5,a=.022*Math.sin(e)-r*.067,[l,c]=[o*Math.cos(a),o*Math.sin(a)];return{x:36*r+l*t-c*i,y:1.5*(21*(1-s)-10*r)+252*(pn((n-.035)/.36)-1)+c*t+l*i,scale:o}}function Ch(n,e=0){let t=Math.max(0,Math.min(1,n)),i=pn((t-.19)/.21),{x:s,y:r}=tu(t,e,0,168),o=pn((t-.04)/.42),a=1+1.15*o+.76*o*o;return{x:i*s-(1-i)*a*(46*o+9*(e%2)),y:i*r+(1-i)*a*(74*o+2),hidden:t<.66}}function Rh(n,e=0,t="clear"){let i=Math.min(1,Math.max(0,n)),s=[],r=(b,A,M,y)=>{A>=y&&A<900-y&&M>=y&&M<600-y&&s.push([b,A,M,y])},o=pn((i-.04)/.42),a=1+1.15*o+.76*o*o,l=-115+960*pn((i-.19)/.24),c=10+155*(1-pn((i-.255)/.055)),h=(b,A)=>Math.hypot(b-330,A+837)-837-l;if(i<.401){let b=e%2,A=t==="swelling",M=(y,w,E,x)=>{let _=450-a*(46*o+(b?9+.955*w-.023*E:w)),R=300+a*(74*o-(b?.026*w+1.04*E:E));(i<=.19||h(_,R)>c+x*a)&&r(y,_,R,x*a)};t!=="teeth"&&M("teeth",-36,-191,15),M("tongue",63,92,26),M("uvula",b?-5:2,A?-48:b?-64:-53,13),M("tonsil",A?104:130,A?-39:-27,13)}let d=.27+.73*pn((i-.37)/.63),p=(b,A,M,y)=>{let{x:w,y:E,scale:x}=tu(i,e,A,M),_=450+w,R=300+E;(b==="blade"||i>=.401||h(_,R)<-c-y*x)&&r(b,_,R,y*x)},f=pn((d-.33)/.33),g=pn((d-.64)/.36),v=1-pn((d-.557)/.089),u=221*(1-g)+122*v,m=1+.26*(1-g),[T,S]=Fo(d);if(i>0&&d<.67&&p("blade",T-52,S-23,15),d<.6&&p("tongue",-88-233*f-30*g,40-180*f-100*g,25),d>=.47&&p("epiglottis",-36,u-169*m,14),d>.64){let b=t==="swelling"?.39:e?.15:.045,A=u-105*m;A<2&&(p("folds",-((1-b)*48+14),24,8),p("glottis",0,15,14)),A<70&&p("arytenoids",86-32*b,94,21),A<139&&p("esophagus",0,168,8)}return s}var Iv=[0,7,19,29,38,58,67,74,84].map(n=>n/7);var Lh=n=>Math.max(0,Math.min(1,n));var Cr={r:54,bend:1030,taper:43,angle:-.77,arc:.92},zo={r:33,bend:2110,taper:26,angle:-.31,arc:.43},nu={r:13.5,bend:354,taper:4,angle:-.8,arc:.8},ax={r:9,bend:570,taper:4,angle:-.32,arc:.32};function Ph(n,e,t,i,s){let{r,bend:o,taper:a,angle:l,arc:c}=e;n.save(),n.rotate(l);let h=Math.PI/2,d=Math.hypot(o-r,a),p=Math.hypot(o+r,a),f=n.createRadialGradient(a,-o,d,-a,-o,p);for(let[b,A]of[[0,"#68717d"],[.05,"#cad6dc"],[.12,"#e5e9f1"],[.2,"#f7f7f9"],[.26,"#dee4ed"],[.32,"#c3ccd9"],[.53,"#edeef6"],[.77,"#b9bec7"],[.89,"#888796"],[.96,"#c1bfcd"],[1,"#585761"]])f.addColorStop(b,A);let g=new Path2D;if(g.arc(-a,-o,p,h-Math.atan2(a,o+r),h+c),g.arc(a,-o,d,h+c,h+Math.atan2(a,o-r),!0),g.closePath(),e===Cr||e===zo){let b=n.createRadialGradient(-r,.3*r,.45*r,-r,.3*r,r*2.46);b.addColorStop(0,"#2d0b16af"),b.addColorStop(1,"#38121d00"),n.fillStyle=b,n.fillRect(-4*r,-3*r,6*r,6*r)}n.fillStyle=f,n.fill(g),n.save(),n.clip(g);let v=n.globalAlpha;if(i>0){n.lineCap="round",n.strokeStyle=t,n.lineWidth=r*.92,n.globalAlpha=v*i*.29,n.beginPath(),n.arc(0,-o,o,h,h+c),n.stroke();for(let b=0;b<9;b++){let A=(s*1.73+b*.317)%1;n.globalAlpha=v*i*.33*Math.sin(Math.PI*A),n.strokeStyle=b%3?t:"#fffaf5",n.lineWidth=r*(.042+.09*(b%2)),n.beginPath(),n.arc(0,-o,o+r*.26*Math.sin(b*8),h+.4*A,h+.4*A+.035),n.stroke()}n.globalAlpha=v}let u=n.createLinearGradient(0,0,-r*8,0);u.addColorStop(0,"#da988448"),u.addColorStop(.28,"#fffee927"),u.addColorStop(1,e===Cr||e===zo?"#67333b45":"#8791a415"),n.fillStyle=u,n.fill(g),n.lineWidth=r*.033,n.strokeStyle="#ffffffe0",n.beginPath(),n.arc(0,-o,o-.62*r,h,h+c),n.stroke(),n.restore();let m=(b,A,M,y,w)=>{n.beginPath(),n.ellipse(b*r,A*r,M*r,y*r,0,0,Math.PI*2),n.fillStyle=w,n.fill()};if(e===Cr||e===nu)for(let b of[-1,1])n.save(),n.rotate(.084),m(-1.82,.68*b,.412,.188,"#fbfbfd"),m(-1.83,.68*b-.014,.376,.168,"#646273"),m(-1.78,.68*b-.028,.31,.134,"#363441"),n.restore();let T=n.createLinearGradient(0,-r,0,r);["#fffcf9","#b6b6bf","#e4dfe3","#fff5ec","#797886"].forEach((b,A)=>T.addColorStop(A/4,b)),m(0,0,.417,1.015,"#777784"),m(0,0,.4,.987,T);let S=n.createRadialGradient(-r*.14,0,0,0,0,r*.705);S.addColorStop(0,"#170f16"),S.addColorStop(.75,"#322837"),S.addColorStop(1,"#635968"),m(0,0,.286,.705,S),i>0&&(n.globalAlpha=v*i*.86,m(-.006,.05,.235,.558,t),n.globalAlpha*=.65,m(-.055,.25+.07*Math.sin(s*12),.072,.134,"#fff3de")),n.restore()}function iu(n,e,t=0,i=0,s=!0,r=!1){if(!(e<.01)){if(n.save(),n.translate(t-370*(1-e),i+176*(1-e)),n.rotate(-.23*(1-e)),n.translate(-94,191),r)Ph(n,s?Cr:zo);else{let o=s?nu:ax,{arc:a,bend:l,r:c,taper:h}=o,d=c+h*Math.sin(a),p=l*(1-Math.cos(a)),f=n.createLinearGradient(0,p-d,0,p+d);if(["#7b8593","#ffffff","#bcc5d1","#e6e8ed","#716d7d"].forEach((g,v)=>f.addColorStop(v/4,g)),n.lineCap="butt",n.lineWidth=d*2,n.strokeStyle=f,n.beginPath(),n.moveTo(-451,p),n.lineTo(-l*Math.sin(a)+4,p),n.stroke(),Ph(n,o),s){let g=n.createLinearGradient(0,p-19,0,p+19);["#144b77","#5fa6cb","#176692","#083a71"].forEach((v,u)=>g.addColorStop(u/3,v)),n.fillStyle=g,n.fillRect(-484,p-19,49,38),n.fillStyle="#17385983";for(let v=0;v<6;v++)n.fillRect(-481+v*8,p-18,2,36);n.fillStyle=f,n.fillRect(-554,p-12,70,24)}}n.restore()}}function su(n,e,t,i,s,r=!0,o=null){let{x:a,y:l,angle:c,level:h}=e;if(h<.01)return;let d=t==="blood"?"#790819":t==="soil"?"#934127":t==="froth"?"#fff1e9":"#c7834b",p=r?Cr:zo,f=i>.005?Lh(i*7)*h:0;if(o&&f){let g=p.r*.53,v=u=>Lh((l+g-o(u))/(2*g))*Lh(((o.bottom?.(u)??1/0)+g-l)/(2*g));f*=.5*v(a)+.25*(v(a-g*.68)+v(a+g*.68))}n.save(),n.translate(a,l),n.rotate(c),Ph(n,p,d,f,s),n.restore()}function ox(n,e,t,i){if(n.level<.01)return!1;let{r:s,bend:r,taper:o,angle:a}=Cr,l=a+n.angle,c=e-n.x,h=t-n.y,d=c*Math.cos(l)+h*Math.sin(l),p=h*Math.cos(l)-c*Math.sin(l);return d>0?(d/(s*.42+i))**2+(p/(s+i))**2<=1:Math.hypot(d-o,p+r)+i>=Math.hypot(r-s,o)&&Math.hypot(d+o,p+r)-i<=Math.hypot(r+s,o)}function ru(n,e,t,i){return n.filter(([,s,r,o])=>{let a=s-450,l=r-300;return ox(e,a,l,o+3)?!1:i<=.005?!0:!Jf(t,a,l,o+6)})}var ga=["D grip","Kiwi","Preload"],Dh=["Straight to cuff","Hockey stick","Thumb release"],Bs=n=>(ga.includes(n)?"Bougie":"Stylet")+" ("+n+")",Vo=n=>n.guide?"D grip":n.release?"Thumb release":n.event==="hockey"?"Hockey stick":n.group===4?"Straight to cuff":"D grip",Rn=n=>Math.max(0,Math.min(1,n));function zs(n,e){return(n.mouth==="swelling"?.22:.075)+(n.moving?.76:.16)*(.5-.5*Math.cos(e*(n.moving?3.2:2.3)))}function is(n,e){return{depth:0,offset:n.offset,aim:n.aim,lift:0,identified:!1,loss:"",resolved:!1,guide:ga.includes(e.tool),tool:e.tool,delivery:0,released:!1,salad:e.salad,sweep:0,wet:0,suction:0,time:0,flowTime:0,beat:0,flag:!1,note:"",faults:[],stops:0,restarts:0,checkpoint:0}}function Rr(n,e,t){e.time+=t;let i={blood:3,pulse:3,soil:4,vomit:n.seat,late:50,froth:5}[n.event];n.fluid&&(e.depth>=i||n.event==="late"&&e.delivery>0)&&(e.flag=!0),e.sweep=Math.max(0,e.sweep-t);let s=e.salad||e.sweep>0;if(e.suction=Rn(e.suction+(s?1:-1)*t*3),!e.flag)return;e.flowTime+=t,e.beat=n.event==="pulse"?Math.sin(Math.PI*e.time/.6)**6:0;let o=e.flowTime%(n.event==="soil"?3.4:5)<1.28?.86:.024+e.beat*.68;e.wet=Rn(e.wet+(o-1.24*e.suction)*t)}function _i(n,e){let t=e.depth,i=e.loss,s=e.guide,r=e.delivery,o=t>=n.seat?1:.825*Rn((t-3)/(n.seat-4)),a=i==="close",l=i==="deep",c=i==="fold",h=c?.675:l?.92:.27+.39*o+Math.max(0,n.view-.66)*e.lift/2,d=s?[0,.59,1,1,1][r]:0,p=(s?[0,0,0,.44,1]:[0,.435,.58,.95,1])[r],f=/^(shape|shaft|hockey)$/.test(n.event)&&!e.resolved&&!s;return{entry:Rn(t/3)*.41,blade:h,turn:e.offset*.34,overdeep:l?.61:0,near:+a,fold:+c,obscured:i==="wall",closure:zs(n,e.time),time:e.time,aim:e.aim*.33,drift:e.aim*.4,roll:n.event==="pivot"&&e.aim?.74:0,pivot:n.event==="pivot"&&e.aim?.48:0,bougie:d,tube:p,stylet:s||e.released?0:1,hyper:f?.9:s?0:e.tool==="Hockey stick"?.67:.25,mismatch:+f,suction:e.suction,beat:e.beat,wet:e.wet,sweep:e.sweep>0?1-e.sweep/1.65:0,parked:e.salad?e.suction:0}}var Ih={fold:"The blade moved forward and the rim folded out of sight.",wall:"The sidewall fills the lens. Recheck the last visible landmark.",close:"The inlet fills the monitor. There is no room to track the tip.",deep:"The blade has passed the inlet. Do not aim at the deeper opening."};function au(n,e){return e.wet>.32?e.salad||e.sweep>0?"Hold while suction clears the view.":"The view is obscured. Stop and suction.":e.loss?Ih[e.loss]+" Ease back and reassess.":e.delivery===4?"The tube has passed the opening. Placement is still unconfirmed.":e.delivery?e.aim?"The tip is "+(e.aim<0?"left":"right")+" of the opening. Move the tip "+(e.aim<0?"right":"left")+" while holding the blade steady.":e.delivery===1&&n.moving&&zs(n,e.time)>.72?"The gap has narrowed. Hold until the tip and path are visible.":e.guide?["","Keep the tip in sight. Pass the bougie only through the opening.","Feed the tube over the bougie.","Keep the bougie steady as the tube advances."][e.delivery]:!e.resolved&&/^(shape|shaft|hockey)$/.test(n.event)?"The tube points below the gap. Withdraw the tube to reshape it.":e.delivery===1?"Advance only with the tip and opening in view.":e.released?"Advance the tube while maintaining control.":"The tip is through. Free the stylet while holding the tube.":e.depth<3?["Look in the mouth. Bring the curved blade past the lips.","Watch the incisors. Keep them clear as the blade enters.","Follow the tongue and switch your attention to the monitor."][e.depth]:e.offset?"The blade is off center. Steer "+(e.offset<0?"right.":"left."):e.depth<n.seat-1?"Walk down the tongue in short advances. Watch for the curved free edge.":e.identified?e.depth<n.seat?"Seat the Mac tip in the middle of the vallecula, between the tongue base and epiglottis.":e.lift<2?e.lift?"Keep the epiglottis above the opening and the arytenoid notch below. Lift without advancing.":"Lift up and away. Tension on the hyoepiglottic ligament raises the epiglottis.":"Look in the mouth to introduce the "+(e.guide?"bougie":"tube")+" from the right, then return to the monitor.":"Tap the epiglottis in the view or identify it with the control below."}function ou(n,e){if(e.delivery===4)return"verify";if(e.wet>.32)return e.salad||e.sweep>0?"":"sweep";if(e.loss)return"back";let t=i=>i<0?"right":"left";if(e.delivery){if(e.aim)return t(e.aim);if(e.delivery===1){if(zs(n,e.time)>.72)return"";if(!e.guide&&!e.resolved&&/^(shape|shaft|hockey)$/.test(n.event))return"reshape"}return!e.guide&&e.delivery===2&&!e.released?"release":"pass"}return e.depth>=3&&e.offset?t(e.offset):e.depth===n.seat-1&&!e.identified?"rim":e.depth<n.seat?"advance":e.lift<2?"lift":"pass"}function fi(n,e,t){let i=r=>(e.note=r,e.stops++,e.faults.includes(r)||e.faults.push(r),!1),s=r=>(e.loss=r,e.lift=0,e.identified=!1,i(Ih[r]));if(e.note="",t==="salad")return e.salad=!e.salad,!0;if(t==="sweep")return e.sweep=1.65,!0;if(t==="reset"){let{faults:r,stops:o,restarts:a,checkpoint:l}=e;return Object.assign(e,is(n,e),{faults:r,stops:o,checkpoint:l,restarts:a+1,note:"Attempt stopped. Crew reassessed oxygenation and the backup plan."}),!0}if(t==="back")return e.delivery?(e.delivery=0,e.released=!1,!0):e.loss?(e.depth=e.loss==="wall"?Math.max(0,e.depth-1):n.seat-1,e.loss="",e.lift=0,e.identified=!1,!0):(e.lift?e.lift--:e.depth=Math.max(0,e.depth-1),e.depth<n.seat-1&&(e.identified=!1),!0);if(e.wet>.32)return i("Landmarks obscured by fluid. Pause and suction.");if(e.loss)return i(Ih[e.loss]);if(t==="left"||t==="right"){let o=function(){return e[r]=Math.max(-2,Math.min(2,e[r]+(t==="left"?-1:1))),!0},r=e.delivery?"aim":"offset";return e.delivery>=2||e.lift?e.delivery===1?o():i("Release the lift before steering the blade."):o()}if(e.delivery)return t==="reshape"&&!e.guide&&e.delivery===1?(e.delivery=0,e.resolved=!0,e.note="Tube withdrawn and reshaped. Check the new trajectory.",!0):t==="release"&&!e.guide&&e.delivery===2?(e.released=!0,!0):t!=="pass"||e.delivery===4?!1:e.aim?i("Tip beside the opening. Stop and redirect."):e.delivery===1&&!e.guide&&!e.resolved&&/^(shape|shaft|hockey)$/.test(n.event)?i("Tip caught below the opening. Withdraw the tube and revise the bend."):e.delivery===1&&zs(n,e.time)>.72?i("Gap too narrow to track the tip. Reassess."):!e.guide&&e.delivery===2&&!e.released?i("Stylet still engaged. Hold the tube and release the stylet."):(e.delivery+=!e.guide&&e.delivery===2?2:1,!0);if(t==="advance"){if(e.depth>=4&&e.offset)return s("wall");if(e.depth===n.seat&&e.lift===1){if(n.fold)return s("fold");if(n.event==="close")return s("close")}return e.depth>=n.seat||e.depth===n.seat-1&&!e.identified?s("deep"):(e.depth++,!0)}return t==="wrong"?i("That point is outside the visible free edge. Trace the curved rim."):t==="rim"?e.depth!==n.seat-1||e.offset?i("Find and center the free edge first."):(e.identified=!0,!0):t==="lift"?e.offset||!e.identified||e.depth!==n.seat?i("The tip is outside the pocket. Lifting here fails to expose the opening."):e.lift===2?s("close"):(e.lift++,!0):t==="rock"?i("The blade pivots toward the upper incisors. Release the pressure."):t==="pass"?e.lift!==2?i("No clear delivery path. Recheck the rim, blade position and lift."):(e.delivery=1,n.event==="late"&&!e.salad&&(e.flag=!0,e.wet=.61),!0):!1}var Uh=new WeakMap;function Lr(n){if(Uh.has(n))return Uh.get(n);let e=is(n,{tool:Vo(n),salad:!1}),t=[_i(n,e)],i,s,r=!1;function o(f=1){for(let g=0;g<f;g++){for(let v=0;v<12;v++)Rr(n,e,1/30);t.push(_i(n,e))}}function a(f){if(fi(n,e,f),o(),e.flag&&!r){if(r=!0,o(2),s=t.length-1,["soil","blood","pulse"].includes(n.event))for(fi(n,e,"sweep"),o(4);e.wet<.8;)o();for(fi(n,e,"salad");e.wet>.02;)o()}}function l(f){let g=Math.abs(e[f]);for(let v=0;v<g;v++)a(e[f]>0?"left":"right")}for(let f=0;f<3;f++)a("advance");n.event==="wall"&&(a("advance"),a("advance"),s=t.length-1,o(),a("back")),l("offset");for(let f=e.depth;f<n.seat-1;f++)a("advance");i=t.length-1,n.event==="deep"&&(a("advance"),s=t.length-1,o(),a("back"));function c(){a("rim"),a("advance"),a("lift")}c();let h=[];if(n.fold){let f={...e,faults:[]};h.push(_i(n,f));for(let g of["advance","back","rim","advance","lift","lift"])fi(n,f,g),g!=="rim"&&(Rr(n,f,.4),h.push(_i(n,f)))}if((n.fold||n.event==="close")&&(a("advance"),s=t.length-1,o(),n.event!=="fold"&&(a("back"),c())),n.event!=="fold"){if(a("lift"),o(),s??=t.length-1,a("pass"),n.guide&&(s=t.length-1,o(2)),l("aim"),t.at(-1).mismatch&&(s=t.length-1,a("reshape"),a("pass")),n.moving)for(;zs(n,e.time)>.72;)o();a("pass"),n.release&&o(),a(e.guide?"pass":"release"),a("pass")}o();let d=t.length-1,p={edge:h,duration:e.time,exposure:i/d,example:s/d,samples:t};return Uh.set(n,p),p}function Nh(n,e){let{samples:t}=Lr(n);return cu(n,t,Rn(e)*(t.length-1))}function lu(n,e){let t=Rn(e);return cu(n,Lr(n).edge,t<=.4?t/.4:t<=.64?1+(t-.4)/.24:2+(t-.64)/.12)}function cu(n,e,t){let i=Math.floor(t),s=e[i],r=e[i+1]||s,o=t-i,a=o*o*(3-2*o),l={};for(let c in s)l[c]=c==="time"?s[c]+o*(r[c]-s[c]):+s[c]+a*(r[c]-s[c]);return l.closure=zs(n,l.time),l.beat=n.event==="pulse"?Math.sin(l.time*Math.PI/.6)**6:0,l}var lx=["epiglottis","folds","glottis","arytenoids","esophagus"];function Ho(n){let e=Rn((n.entry-.31)/.1);return .27*Rn(n.entry/.41)+Math.max(0,n.blade-.27)*e*e*(3-2*e)}function Pr(n,e,t,i){let s=n.getContext("2d"),r,o,a;return l=>{let{entry:c,time:h,blade:d,fold:p=0,near:f=0,overdeep:g=0,wet:v=0,suction:u=0,beat:m=0,closure:T,tube:S,bougie:b}=l,A=[],M=14*m,y=ko(e.fluid),w,E=(C,P,O,N,Q)=>{if(P==="inlet"&&y&&(w={x:(C.c*168+C.e)*900/o.width-450,y:(C.d*168+C.f)*900/o.height-450+M}),P==="epiglottis"&&w&&(w.margin=(C.f-C.d*115)*900/o.height-450+M),!t||c<.41)return;function F(oe,le,re,ue){let be=(C.a*le+C.c*re+C.e)*900/o.width,V=(C.b*le+C.d*re+C.f)*900/o.height-150+M;be>ue&&V>ue&&be<900-ue&&V<600-ue&&A.push([oe,be,V,ue])}if(!(v>.24||p>.12||l.obscured||g>.05))if(P==="inlet"){if(d>=.46&&d<.56&&F("tongue",-161,-28,20),d>=.636&&d<=.7&&F("vallecula",68,14,16),S>.15||b>.3)return;d>.792&&T<.65&&F("glottis",0,33,16),d>.857&&F("folds",-(51*(1-T)+12),25,15),d>.76&&f<.45&&F("arytenoids",85-32*T,89,19)}else(P!=="epiglottis"||d>=.555)&&F(P,O,N,Q*1.65)},x=i?.({...l,blade:Ho(l),oral:!0,manual:!0,breath:Math.sin(h*2.2)},e.seed);if(n.dataset&&(n.dataset.feed=x?"3d":"illustrated"),s.save(),s.scale(n.width/900,n.height/600),x){if(s.drawImage(x.image,0,-150+M,900,900),y){let[C,P,O]=x.esophagealSource;w={x:C*1.5-450,y:P*1.5-450+M,margin:O*1.5-450+M}}t&&v<=.24&&p<=.12&&!l.obscured&&g<=.05&&Ho(l)>.345&&x.landmarks.forEach(({point:C,visible:P},O)=>{if(!P)return;let N=C[0]*1.5,Q=C[1]*1.5-150+M,F=O?17:25;N>F&&N<900-F&&Q>F&&Q<600-F&&A.push([lx[O],N,Q,F])})}else c<.41&&(s.save(),s.setTransform(1,0,0,1,0,0),r??=Eh(n,e.seed,e.mouth),r(c,h,l.jaw??1),s.restore(),(l.jaw??1)===1&&c<.34&&A.push(...Rh(c,e.seed,e.mouth))),c>.34&&(o??=document.createElement("canvas"),a??=Bo(o,e.seed,n.width),a(h*1e3,{...l,manual:!0,breath:Math.sin(h*2.2),marker:y||t&&c>=.41?E:null}),s.save(),s.globalAlpha=Rn((c-.34)/.07),s.drawImage(o,0,-150+M,900,900),s.restore());if(y&&c<.41){let C=Ch(c,e.seed),P=Rn((c-.34)/.07);w?w={x:C.x+P*(w.x-C.x),y:C.y+P*(w.y-C.y),hidden:!0}:w=C}let{inlet:_,edge:R}=Ah({kind:e.fluid,level:v,time:h,seed:e.seed,beat:m,origin:w,suction:u,sweep:l.sweep,parked:l.parked});s.translate(450,300),v>.001&&ma(s,e.fluid,R,h,e.seed,_,v),u&&su(s,_,e.fluid,v,h,!0,R),s.restore(),t?.(ru(A,_,R,v))}}var hu=14.508928571428571,xa=60/hu,Vs=1.66,du=xa-Vs,Go=448/61,cx=5+Go;function fu(n,e){let t=1/e,i=t+52,s=a=>(1-Math.exp(-t*a))/t-(1-Math.exp(-i*a))/i,r=448/s(n),o=a=>.06*r*(Math.exp(-t*a)-Math.exp(-i*a));return{volume:a=>r*s(a),flow:o,peak:o(Math.log(i/t)/(i-t))}}var uu=.536,pu=fu(Vs,.605),mu=fu(du,uu),gu=n=>n<Vs?5+(Go+2.1*Math.exp(-8*n))*(1-Math.exp(-31*n)):5+Go*Math.exp(-26*(n-Vs));function xu(n){let e=n-xa*Math.floor(n/xa),t=e<Vs,i=t?pu:mu,s=t?e:e-Vs;return{pressure:gu(e),flow:(t?1:-1)*i.flow(s),volume:t?i.volume(s):448-i.volume(s)}}var kh=0,vu=0;for(let n=0;n<1e3;n++){let e=gu(n*xa/1e3);kh=Math.max(kh,e),vu+=e}var rt=Object.freeze({tidal:448,minute:6.5,peep:5,ibw:66,period:xa,ti:Vs,te:du,rate:Math.round(hu),peak:Math.round(kh),mean:Math.round(vu/1e3),plateau:Math.round(cx),delta:Math.round(Go),compliance:61,deadSpace:152,rcExp:uu,inspFlow:pu.peak,expFlow:mu.peak});var _u=[["%MinVol",100,"%"],["PEEP/CPAP",rt.peep,"cmH\u2082O"],["Oxygen",50,"%"],["Plimit",30,"cmH\u2082O"],["Flow trigger","5.0","l/min"]],hx=[["P-ramp",70,"ms"],["ETS",25,"%"],["Sigh","Off",""]],dx=[["Sex","Male",""],["Height",170,"cm"],["IBW",rt.ibw,"kg"]],yu=[[["Pressure","cmH\u2082O",5,40,rt.peak],["ExpMinVol","l/min",4,9.5,rt.minute],["fTotal","b/min",0,40,rt.rate],["Vt","ml",260,800,rt.tidal]],[["PetCO\u2082","mmHg",30,60,40],["SpO\u2082","%",90,"Off",99],["Pulse","/min",50,140,97],["Oxygen","%",45,55,50]]],fx=`
.t1-console{margin:8px 0;container-type:inline-size;font:500 14px/1.25 system-ui,sans-serif;font-variant-numeric:tabular-nums}
.t1-console *{box-sizing:border-box}
.t1-console [hidden]{display:none!important}
.t1-console .tc-nav{display:flex;gap:3px}
:is(#d39-field,.d39-t1) .t1-console .tc-nav button{flex:1;min-height:46px;min-width:44px;padding:6px 2px;margin:0;cursor:pointer;border-radius:0;background:#45494b;color:white;border:1px solid #9ea5a8;font:650 16px/1.2 system-ui,sans-serif}
:is(#d39-field,.d39-t1) .t1-console .tc-nav :is([aria-expanded=true],[aria-pressed=true]){color:#101112;background:#fff;border-color:#323537;border-bottom:4px solid #242526;padding-bottom:3px}
:is(#d39-field,.d39-t1) .t1-console .tc-nav button:focus-visible{outline:3px solid currentColor;outline-offset:-5px}
.t1-console .tc-panel{background:#eee;color:#111;padding:6px}
.t1-console .tc-panel small{font:500 14px/1.2 system-ui,sans-serif;color:#212427;letter-spacing:0;text-transform:none}
.t1-console .tc-head{display:flex;justify-content:space-between;gap:8px;padding:3px 3px 8px}
.t1-console .tc-values{display:flex;flex-wrap:wrap;justify-content:space-evenly;row-gap:14px;padding:14px 0 8px}
.t1-console .tc-metric{flex:0 0 33.33%;text-align:center;display:grid;justify-items:center;align-content:start;gap:5px;font-weight:650}
.t1-console .tc-value{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:1px;font-size:22px;line-height:1.1}
.t1-console .tc-dial{grid-row:1;background:#fff;border:5px solid #979b9d;border-radius:50%;width:78px;height:78px}
.t1-console .tc-gauges{display:grid;grid-template-columns:repeat(2,1fr);gap:14px 0;padding:10px 0}
.t1-console .tc-gauge{display:grid;justify-items:center;gap:4px}
.t1-console .tc-limit{background:#fff;border:3px solid #979b9d;border-radius:50%;width:45px;height:45px;display:grid;place-items:center;font-size:16px}
.t1-console .tc-bar{position:relative;background:#75797c;height:62px;width:16px}
.t1-console .tc-mark{position:absolute;height:6px;border:1px solid #202325;background:#fff;left:-3px;right:-3px;transform:translateY(50%)}
.t1-console .tc-now{position:absolute;right:100%;margin-right:4px;font-size:16px;line-height:1;transform:translateY(50%)}
.t1-console .tc-apnea{text-align:center;padding:7px 0 3px;border-top:1px solid #969ca0}
@container (min-width:390px){.t1-console .tc-gauges{grid-template-columns:repeat(4,1fr)}}
@container (min-width:420px){
  .t1-console .tc-controls{display:grid;grid-template-columns:100px 1fr}
  .t1-console .tc-controls .tc-head{grid-column:1/3}
  .t1-console .tc-controls .tc-nav{flex-direction:column;align-self:start}
  .t1-console .tc-basic{display:grid;grid-template-columns:repeat(3,1fr);padding:8px 0;gap:4px}
  .t1-console .tc-basic .tc-metric:nth-child(-n+3){grid-column:3}
  .t1-console .tc-basic .tc-metric:nth-child(4){grid-row:2;grid-column:1}
  .t1-console .tc-basic .tc-metric:last-child{grid-row:3;grid-column:2}
}
@container (max-width:264px){.t1-console .tc-metric{flex-basis:50%}}
`;function Oh(n,e=!1){return'<div class="tc-values'+(n===_u?" tc-basic":"")+'">'+n.map(([t,i,s])=>`<div class="tc-metric"><span>${t}</span><div class="tc-value${e?" tc-dial":""}">${i}${s?"<small>"+s+"</small>":""}</div></div>`).join("")+"</div>"}function bu(n){return'<div class="tc-gauges">'+n.map(([e,t,i,s,r])=>{let o=(r-i)/((s==="Off"?100:s)-i)*100;return`<div class="tc-gauge" role="img" aria-label="${e} ${r} ${t}. Low ${i}. High ${s}.">
      <b>${e}</b><small>${t}</small>
      <span class="tc-limit">${s}</span><div class="tc-bar"><i class="tc-mark" style="bottom:${o}%"></i>
      <b class="tc-now" style="bottom:${o}%">${r}</b></div><span class="tc-limit">${i}</span></div>`}).join("")+"</div>"}function Mu(n){if(!n)return;let e=[["Basic","More","Patient"],["Limits 1","Limits 2"]],t=[[Oh(_u,!0),Oh(hx,!0),Oh(dx)],[bu(yu[0])+'<div class="tc-apnea">Apnea <b>20 s</b></div>',bu(yu[1])]];n.innerHTML=`<style>${fx}</style><div class="t1-console">
    <div class="tc-nav" role="group" aria-label="Monitor panels">
    <button type="button" aria-expanded="false">Controls</button>
    <button type="button" aria-expanded="false">Alarms</button></div>
    <div class="tc-panel" hidden>
      <div class="tc-head"><b>ASV</b><small>Simulation \xB7 Read only</small></div>
      <div class="tc-nav" role="group" aria-label="Panel pages"></div>
      <div class="tc-page"></div>
    </div></div>`;let i=n.querySelector(".tc-panel"),s=i.querySelector(".tc-nav"),r=i.querySelector(".tc-page"),o=n.querySelectorAll("[aria-expanded]"),a=[0,0];return o.forEach((l,c)=>{l.onclick=()=>{let h=l.getAttribute("aria-expanded")!=="true";if(o.forEach(f=>f.setAttribute("aria-expanded",String(h&&l===f))),i.hidden=!h,!h)return;i.classList.toggle("tc-controls",c===0),s.innerHTML=e[c].map(f=>'<button type="button">'+f+"</button>").join("");let d=s.querySelectorAll("button");function p(f){a[c]=f,d.forEach((g,v)=>g.setAttribute("aria-pressed",String(f===v))),r.innerHTML=t[c][f]}d.forEach((f,g)=>{f.onclick=()=>p(g)}),p(a[c])}}),()=>n.replaceChildren()}var Hs="cmH\u2082O",Tu="b/min",Wo="l/min",va=[["Ppeak",rt.peak,Hs],["ExpMinVol",rt.minute,Wo],["VTE",rt.tidal,"ml"],["fTotal",rt.rate,Tu]],Au=[["%MinVol",100,"%"],["PEEP/CPAP",rt.peep,Hs],["Oxygen",50,"%"]],wu=["General 1","General 2","General 3","CO\u2082","SpO\u2082"],Fh=[[va[0],["Pmean",rt.mean,Hs],["PEEP",rt.peep,Hs],Au[2],va[2],va[3],va[1],["I:E","1:"+(rt.te/rt.ti).toFixed(1),""],["Vt/IBW",(rt.tidal/rt.ibw).toFixed(1),"ml/kg"]],[["TI",rt.ti.toFixed(2),"s"],["TE",rt.te.toFixed(2),"s"],["MVSpont","0.00",Wo],["fSpont",0,Tu],["Insp Flow",rt.inspFlow.toFixed(1),Wo],["Exp Flow",rt.expFlow.toFixed(1),Wo],["VTI",rt.tidal,"ml"],["VLeak",0,"%"]],[["Rinsp",10,"cmH\u2082O/(l/s)"],["AutoPEEP","0.1",Hs],["Cstat",rt.compliance.toFixed(1),"ml/cmH\u2082O"],["RCexp",rt.rcExp.toFixed(2),"s"],["Pplateau",rt.plateau,Hs],["\u0394P",rt.delta,Hs]],[["VDaw",rt.deadSpace,"ml"],["PetCO\u2082",40,"mmHg"],["FetCO\u2082","5.6","%"],["Vtalv",rt.tidal-rt.deadSpace,"ml"]],[["SpO\u2082",99,"%"],["Pulse",97,"bpm"]]],Su=n=>n.map(([e,t,i])=>`<div><span>${e}</span><b>${t}</b><small>${i}</small></div>`).join(""),ux=`
.hm-display{container-type:inline-size;background:#050606;color:#fff;font:600 14px/1.12 Arial,sans-serif;font-variant-numeric:tabular-nums}
.hm-display *{box-sizing:border-box;min-width:0}
.hm-mode{display:flex;align-items:center;gap:9px;padding:4px 6px;border-bottom:2px solid #080808;background:#232323}
.hm-mode strong{font-size:21px;color:white}
.hm-mode span{font-size:13px;color:#ccc;margin-right:auto}
.hm-stage{display:grid;position:relative;grid-template-columns:max(73px,20%) 1fr max(72px,18%);grid-template-rows:100%;height:clamp(300px,56cqw,380px)}
:is(#d39-field,.d39-t1) .hm-stage canvas{display:block;position:static;inset:auto;grid-column:auto;grid-row:auto;min-height:0;min-width:0;max-height:100%;width:100%;height:100%;aspect-ratio:auto;pointer-events:none;z-index:auto}
.hm-main,.hm-settings,.hm-values{display:grid;grid-auto-rows:1fr}
.hm-main,.hm-settings{background:#252525}
.hm-main div,.hm-settings div,.hm-values div{display:grid;justify-items:center;align-content:center;gap:1px}
.hm-main div{border-bottom:2px solid #080808;justify-items:end;padding-right:6%}
.hm-main b{order:-1}
.hm-main span,.hm-settings span,.hm-values span{font-size:clamp(12px,2.55cqw,16px)}
.hm-main b,.hm-values b{font-size:clamp(29px,6.4cqw,44px);font-weight:600;line-height:1}
.hm-display small{font-size:clamp(11px,2.15cqw,14px);font-weight:500;letter-spacing:0;text-transform:none;line-height:1.15}
.hm-settings span{font-size:clamp(11px,2.25cqw,14px);order:2}
.hm-settings b{border:4px solid #eee;display:grid;text-align:center;place-content:center;font-size:clamp(21px,4.5cqw,30px);width:clamp(60px,13cqw,85px);aspect-ratio:1;border-radius:50%;margin-bottom:4px}
.hm-window{position:absolute;inset:0 0 0 20%;background:#e3e5e7;color:#13181d;display:grid;grid-template-rows:auto minmax(0,1fr);padding:4px;overflow:hidden}
.hm-window[hidden]{display:none}
.hm-tabs{display:grid;grid-template-columns:repeat(3,1.15fr) .86fr .86fr}
:is(#d39-field,.d39-t1) .hm-display button{font:700 clamp(12px,2.8cqw,16px)/1.15 Arial,sans-serif;padding:3px 1px;margin:0;min-height:46px;min-width:0;color:#111;background:#bdc3c7;border:1px solid #70777e;border-radius:0;white-space:normal;cursor:pointer}
:is(#d39-field,.d39-t1) .hm-mode button{padding-inline:12px;font-size:15px;background:#e1e4e6}
:is(#d39-field,.d39-t1) .hm-display button:is([aria-selected=true],[aria-expanded=true]){background:#ffda75;color:#121519;border-color:#4b4530}
:is(#d39-field,.d39-t1) .hm-display button:focus-visible{outline:3px solid #175286;outline-offset:-4px}
.hm-values{grid-template-columns:repeat(3,1fr);min-height:0;overflow:hidden}
:is(#d39-field,.d39-t1) .hm-display .hm-values :is(small,span,b){color:#13181d;opacity:1;letter-spacing:normal;text-shadow:none}
:is(#d39-field,.d39-t1) .hm-display .hm-values small{color:#37434b;font-weight:600;font-size:clamp(11px,2.15cqw,14px);text-transform:none}
:is(#d39-field,.d39-t1) .hm-display .hm-main small,:is(#d39-field,.d39-t1) .hm-display .hm-settings small{color:#ebf1f6}
.hm-values[data-co2]{grid-template-rows:minmax(0,1fr) auto auto;min-height:0}
:is(#d39-field,.d39-t1) .hm-values[data-co2] canvas{grid-column:1/-1;grid-row:1;min-height:0;align-self:stretch}
.hm-values[data-co2] div{display:flex;align-items:baseline;justify-content:center;gap:5px;padding:6px 0;flex-wrap:wrap}
.hm-values[data-co2] b{font-size:clamp(20px,4cqw,30px)}
.hm-values div{border:solid #b1b7bb;border-width:0 1px 1px 0;gap:3px}
.hm-values b{font-size:clamp(24px,5cqw,32px)}
@container (max-width:490px){.hm-window{left:0}}
`;function px(n,e){let t=n.canvas.width/2,i=n.canvas.height/2,s=(i-18)/3,r=Math.min(14,Math.max(11,t/22));n.setTransform(2,0,0,2,0,0),n.fillStyle="#050606",n.fillRect(0,0,t,i);let o=24,a=t-8,l=a-o,c=(f,g,v,u)=>{n.beginPath(),n.moveTo(f,g),n.lineTo(v,u),n.stroke()},h=e%10,d=e-h,p=[];for(let f=0;f<=l;f+=.5){let g=f*10/l;p.push(g>h&&g<h+.2?null:xu(d+g-(g>h?10:0)))}n.font=r+"px Arial, sans-serif";for(let f=0;f<3;f++){let g=f*s+r+12,v=(f+1)*s-7,u=f===1?(g+v)/2:v,m=["#ffe502","#fe61dc","#75f07a"][f];n.fillStyle=m,n.textAlign="left",n.fillText(["Paw  cmH2O","Flow  l/min","Volume  ml"][f],6,f*s+r+4),n.lineWidth=1,n.strokeStyle="#717577",c(o,g,o,v),c(o,u,a,u),n.textAlign="right",n.fillStyle="#d5d8d9",n.font="11px Arial, sans-serif",n.fillText(["40","75","800"][f],o-3,g+4),n.fillText("0",o-3,u+4),f===1?n.fillText("\u221275",o-3,v):n.fillText(f?"400":"20",o-3,(g+u)/2+4),n.strokeStyle="#81898e";for(let S=0;S<=10;S++){let b=o+l*S/10;c(b,u,b,u+4),f===2&&S%2===0&&n.fillText(S+(S===10?"s":""),b+6,v+17)}n.strokeStyle=m,n.lineWidth=1.9,n.lineJoin="round",n.beginPath();let T=!0;for(let S=0;S<p.length;S++){let b=p[S],A=S/2;if(!b){T=!0;continue}let M=f===0?b.pressure/40:f===1?b.flow/150:b.volume/800,y=u-M*(v-g);T?n.moveTo(o+A,y):n.lineTo(o+A,y),T=!1}n.stroke(),n.font=r+"px Arial, sans-serif"}}function Eu(n){n.innerHTML=`<style>${ux}</style>
    <div class="hm-display">
      <div class="hm-mode"><strong>ASV</strong><span>Simulation</span><button type="button" aria-expanded="false">Monitoring</button></div>
      <div class="hm-stage">
        <div class="hm-main">${Su(va)}</div>
        <canvas role="img" aria-label="Simulated airway pressure, flow and volume over ten seconds"></canvas>
        <div class="hm-settings">${Au.map(([y,w,E])=>`<div><span>${y}</span><b>${w}<small>${E}</small></b></div>`).join("")}</div>
        <div class="hm-window" hidden>
          <div class="hm-tabs" role="tablist" aria-label="Monitoring">${wu.map(y=>'<button role="tab" type="button">'+y+"</button>").join("")}</div>
          <div class="hm-values" role="tabpanel"></div>
        </div>
      </div>
    </div><div data-t1-console></div>`;let e=y=>n.querySelector(y),t=n.ownerDocument.defaultView,i=Mu(e("[data-t1-console]")),s=e(".hm-display"),r=e(".hm-window"),o=e(".hm-mode button"),a=e(".hm-values"),l=Array.from(e(".hm-tabs").children),c=0,h,d=!1,p=-100,f,g=Fh[3][1][1];function v(y){let w=y-Math.floor(y/rt.period)*rt.period;return w<rt.ti?0:g*_a((w-rt.ti)*.61/rt.te)}function u(y){c=y,l.forEach((w,E)=>{w.setAttribute("aria-selected",String(E===y)),w.tabIndex=E===y?0:-1}),a.toggleAttribute("data-co2",y===3),a.innerHTML=(y===3?'<canvas role="img" aria-label="Simulated exhaled carbon dioxide over twelve seconds"></canvas>':"")+Su(Fh[y]),f=a.querySelector("canvas"),a.setAttribute("aria-label",wu[y]),a.style.gridTemplateColumns="repeat("+Math.min(y===3?2:3,Fh[y].length)+",1fr)"}function m(y){r.hidden=!y,o.setAttribute("aria-expanded",String(y)),o.textContent=y?"Close":"Monitoring",y?u(c):o.focus()}function T(y){y.target===o&&m(r.hidden);let w=l.indexOf(y.target);w>=0&&u(w)}function S(y){r.hidden||(y.key==="Escape"?(y.preventDefault(),y.stopPropagation(),m(!1)):l.includes(y.target)&&["ArrowLeft","ArrowRight"].includes(y.key)&&(y.preventDefault(),u((c+(y.key==="ArrowRight"?1:4))%5),l[c].focus()))}s.addEventListener("click",T),s.addEventListener("keydown",S);let b=e(".hm-stage canvas"),A=t?.matchMedia?.("(prefers-reduced-motion: reduce)").matches;function M(y){if(!d){if(y-p>39&&!n.ownerDocument.hidden){let w=r.hidden?b:f,E=(w?.clientWidth||0)*2,x=(w?.clientHeight||0)*2;if(E&&x){(w.width!==E||w.height!==x)&&(w.width=E,w.height=x);let _=w.getContext?.("2d"),R=A?3.3:y/1e3;_&&w===b?px(_,R):_&&Ma(_,{w:E,h:x,time:R,span:12,sample:v,peak:g})}p=y}h=t?.requestAnimationFrame?.(M)}}return h=t?.requestAnimationFrame?.(M),()=>{d||(d=!0,h!=null&&t?.cancelAnimationFrame?.(h),s.removeEventListener("click",T),s.removeEventListener("keydown",S),i?.())}}var Bh=[["power","External power","Connected"],["battery","Battery check","Charged"],["oxygen","High-pressure O\u2082","Connected"],["limb","Coaxial circuit + expiratory valve","Attached"],["adapter","EtCO\u2082 adapter","Attached"],["sensor","Flow sensor + lines","Attached"],["filter","HME filter","Attached"]],Cu=[["preop","Power-on self-test and alarm check passed. Circuit disconnected from the patient.","Preop check"],["leak","Keep the patient end clear.","Tightness (leak test)"],["open","Disconnect patient. The patient end must be open for this prompt.","Verify open end"],["block","Block breathing circuit.","Block the opening"],["clear","Leak test passed.","Release the opening"],["flow","Leak test passed. Prepare for flow sensor calibration.","Flow sensor"],["flip","Connect the calibration adapter and reverse the assembly.","Attach adapter & flip 180\xB0"],["restore","Return the sensor to its original position.","Flip back & remove adapter"],["profile","Leak test and flow calibration passed. Select the group for this case.","Adult/Ped."]],Gs=[["sex","Sex","Male",["Male","Female"]],["height","Height","170",[155,160,165,170,175],"cm"],["mode","Mode","ASV",["ASV","PCV+","SPONT"]],["minvol","%MinVol","100",[80,90,100,110,120],"%"],["peep","PEEP/CPAP","5",[3,5,8,10],"cmH\u2082O"],["o2","Oxygen","50",[30,40,50,60,80,100],"%"]],zh=[["Ppeak","cmH\u2082O","5 \u2013 40",rt.peak],["ExpMinVol","L/min","4 \u2013 9.5",rt.minute],["fTotal","b/min","0 \u2013 40",rt.rate],["Vt","mL","260 \u2013 800",rt.tidal],["Apnea","s","20"],["PetCO\u2082","mmHg","30 \u2013 60","40"],["SpO\u2082","%","90 \u2013 Off","99"],["Pulse","/min","50 \u2013 140"],["Oxygen","%","45 \u2013 55"]],ti=(n,e,t=!1,i=!1)=>'<button type="button" data-t1="'+n+'"'+(t?' class="t1-go"':"")+(i?" disabled":"")+">"+e+"</button>";function Ru(n,e){let t=e===7,i=s=>n[s]?"#fff":"#637894";return`<svg class="t1-rig" viewBox="0 0 420 104" aria-hidden="true" fill="none" stroke-width="2">
    <g stroke="#fff"><path d="M8 25h65l8 9v59H4V34zM16 25V13h44v12M14 36h47v36H14z"/>
    <circle cx="68" cy="83" r="5"/><path d="M14 83h34"/></g>
    <path stroke="#f59e0b" stroke-width="4" d="${n.power?"M20 43h11":""}${n.battery?"M33 43h10":""}${n.oxygen?"M45 43h10":""}"/>
    <g stroke="${i("limb")}"><path d="M81 54h22l12 12h92M81 78h22l12-12" stroke-width="15"/>
    <path stroke="#0f223d" stroke-width="11" d="M81 54h22l12 12h92M81 78h22l12-12"/>
    <path d="M121 66h81" stroke-width="14" stroke-dasharray="2 4"/></g>
    <g stroke="${i("adapter")}"><path d="M207 58h13V47h27v36h-27V74h-13zM247 58h15v16h-15M233 47V33h-39"/></g>
    <g transform="${t?"translate(643 0) scale(-1 1)":""}">
    <g stroke="${i("sensor")}"><path d="M262 58h11l6-5h19l7 5h12v16h-12l-7 5h-19l-6-5h-11z"/>
    <path d="M283 53V40h5v13M294 53V40h5v13"/></g>
    <g stroke="${i("filter")}"><path d="M317 58h13l8-12h20l9 12h14v16h-14l-9 12h-20l-8-12h-13zM340 46v40m5-40v40m5-40v40m5-40v40"/></g></g>
    <path stroke="${i("sensor")}" d="M81 38H85V16H${t?346:296}V40"/>
    <path stroke="${n.sensor?"#74c5f9":"#637894"}" stroke-width="3" d="M81 44H91V23H${t?357:285}V40"/>
    ${e===4?'<path stroke="#f59e0b" stroke-width="7" d="M385 49v34"/>':""}
    ${t?'<path stroke="#f59e0b" d="M262 55h7v22h-7z"/>':""}
  </svg>`}var mx=`
.d39-t1{--t1-teal:#194d67;--t1-line:#7997a4;--t1-active:#7ac469;box-sizing:border-box;width:100%;max-width:890px;margin:auto;background:#222;color:#fff;font:500 16px/1.3 Arial,Helvetica,sans-serif;font-variant-numeric:tabular-nums;text-align:left;container-type:inline-size}
.d39-t1 *{box-sizing:border-box;min-width:0}
.d39-t1 .t1-head,.d39-t1 .t1-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between}
.d39-t1 .t1-head{padding:7px 13px;font-size:15px;border-bottom:1px solid #7a7a7a}
.d39-t1 .t1-head b{font-size:22px}
.d39-t1 .t1-head small{color:#eee;font-size:14px}
.d39-t1 .t1-layout{display:grid;grid-template-columns:minmax(0,1fr) max(102px,17%)}
.d39-t1 .t1-panel{display:grid;align-content:start;gap:10px;background:var(--t1-teal);padding:clamp(10px,2.1cqw,18px)}
.d39-t1 .t1-alert{display:flex;text-align:center;justify-content:center;align-items:center;gap:12px;color:#000;background:#f5e838;padding:9px 12px;line-height:1.18}
.d39-t1 .t1-alert svg{flex:none}
.d39-t1 .t1-alert b{font-size:24px;font-weight:500;display:flex;align-items:center;gap:14px;justify-content:center}
.d39-t1 .t1-alert time{font-weight:500;font-size:20px;display:block;margin:3px}
.d39-t1 .t1-profile{border:2px solid #688ea3}
.d39-t1 .t1-profile strong{font-size:19px;font-weight:500}
.d39-t1 .t1-profile span{display:grid;align-content:center;color:#101510;background:white;width:74px;height:74px;border-radius:50%;border:5px solid #aaa}
.d39-t1 .t1-profile small{display:block;font-size:14px;line-height:1}
.d39-t1 .t1-profile>div{display:flex;gap:15px;align-items:center}
.d39-t1 .t1-profile>div + strong{font-size:16px}
.d39-t1 .t1-rail [data-t1-read]{display:block;font-weight:500}
.d39-t1 .t1-rail{display:flex;flex-direction:column;gap:14px;justify-content:space-evenly;align-items:center;text-align:center;padding:10px 2px;font-weight:700}
.d39-t1 .t1-rail b,.d39-t1 .t1-rail small{display:block;font-size:14px;line-height:1.1;color:white}
.d39-t1 .t1-rail span{display:grid;align-content:center;line-height:1;margin:4px auto;width:68px;height:68px;border:5px solid #bbb;border-radius:50%;color:#fff;background:#222;font-size:25px}
.d39-t1 .t1-profile{text-align:center;display:grid;gap:12px;justify-items:center;font-size:22px;padding:18px 0}
.d39-t1 .t1-profile b{font-size:19px;color:#101510;background:var(--t1-active);padding:12px 25px}
.d39-t1 .t1-note{font-size:15px;color:#e3edf4}
.d39-t1 .t1-title{font-size:19px;font-weight:700}
.d39-t1 progress{width:100%;accent-color:var(--t1-active)}
.d39-t1 .t1-rig{display:block;width:100%;max-width:420px;height:auto;margin:auto}
.d39-t1 .t1-actions button{flex:auto}
:is(#d39-field,.d39-t1) .t1-panel button[data-t1],:is(#d39-field,.d39-t1) .t1-panel select[data-t1-field]{appearance:auto;min-height:46px;min-width:44px;max-width:100%;padding:6px 10px;margin:0;background:#e2e2e2;color:#111;border:1px solid #aaa;border-radius:3px;box-shadow:none;cursor:pointer;font:650 16px/1.22 Arial,Helvetica,sans-serif;white-space:normal;touch-action:manipulation}
:is(#d39-field,.d39-t1) .t1-panel select[data-t1-field]{width:100%;background:#fff;padding-inline:6px;color-scheme:light}
:is(#d39-field,.d39-t1) .t1-panel button[data-t1].t1-go,:is(#d39-field,.d39-t1) .t1-panel select[data-t1-field]:focus,:is(#d39-field,.d39-t1) .t1-panel .t1-list button[aria-pressed=true]{color:#101510;background:var(--t1-active);border-color:#83ce6a}
:is(#d39-field,.d39-t1) .t1-panel button[data-t1]:disabled{opacity:1;color:#dbe5ec;background:#314655;border-color:#738997;cursor:default}
:is(#d39-field,.d39-t1) .t1-panel button[data-t1]:enabled:hover,.d39-t1 :is(button,select):focus-visible{outline:3px solid #fff;outline-offset:1px}
.d39-t1 .t1-list{display:grid;gap:4px}
:is(#d39-field,.d39-t1) .t1-panel .t1-list button{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;text-align:left;background:#183a4b;color:white;border-color:var(--t1-line)}
:is(#d39-field,.d39-t1) .t1-panel .t1-list button span{font-size:14px}
.d39-t1 .t1-row{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.8fr) minmax(95px,1fr);gap:5px;align-items:center;border-top:1px solid var(--t1-line);padding:4px 0}
.d39-t1 .t1-row:first-child{font-size:14px;color:#d3e0ec}
.d39-t1 .t1-row small{display:block;text-transform:none;letter-spacing:normal;font-size:13px;color:#e7edf4}
.d39-t1 .t1-row b{font-size:18px}
.d39-t1 .t1-row [aria-invalid=true]{outline:3px solid #e88704;outline-offset:-3px}
.d39-t1 [data-t1-feedback]:empty{display:none}
.d39-t1 [data-t1-feedback]{color:#ffef83}
.d39-t1 .t1-tests>div,.d39-t1 .t1-limits>div>div{display:flex;align-items:center;justify-content:space-between;gap:6px;border-top:1px solid var(--t1-line);padding:7px 0}
.d39-t1 .t1-tests b{font-size:15px;text-align:right}
.d39-t1 .t1-limits{background:#eee;color:#111;padding:10px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:16px}
.d39-t1 .t1-limits>div>b{display:block;padding:5px 0;color:#111}
.d39-t1 .t1-limits small{font-size:13px}
@container (max-width:480px){
.d39-t1 .t1-layout{display:flex;flex-direction:column}
.d39-t1 .t1-rail{flex-direction:row;padding:7px 0;gap:0}
.d39-t1 .t1-rail span{width:52px;height:52px;font-size:19px;margin:2px auto;border-width:3px}
.d39-t1 .t1-rail small,.d39-t1 .t1-rail b{font-size:12px}
.d39-t1 .t1-alert{gap:8px;font-size:15px}
.d39-t1 .t1-row{font-size:15px;overflow-wrap:anywhere}
.d39-t1 .t1-head{font-size:14px;padding:4px 9px}
.d39-t1 .t1-head small{font-size:12px}
}
`;function Lu(n,e,{confirmed:t,learning:i,done:s,back:r}){let o=e;o.page||Object.assign(o,{page:"rig",parts:{},step:0,values:{},ready:!1,started:!1,running:!1}),!t&&o.connected&&Object.assign(o,{page:"standby",connected:!1,running:!1,started:!1});let a,l,c,h=!1;n.innerHTML="<style>"+mx+'</style><div class="d39-t1" aria-label="HAMILTON-T1 simulation" role="region"></div>';let d=n.lastElementChild,p=()=>Bh.every(([R])=>o.parts[R]),f=()=>Gs.every(([R,,C])=>o.values[R]===C),g=R=>'<div class="t1-title" role="heading" aria-level="3" tabindex="-1">'+R+"</div>",v=R=>i?'<div class="t1-note">'+R+"</div>":"",u=(R,C,P=!1)=>'<div class="t1-actions">'+ti("back","Back")+ti(R,C,!0,P)+"</div>",m=R=>"<div>"+R.map(C=>'<div class="t1-row">'+C.map(P=>"<div>"+P+"</div>").join("")+"</div>").join("")+"</div>",T=()=>m([["Monitor","Limits","Reading"],...zh.slice(0,3).map(([R,C,P,O])=>[R+"<small>"+C+"</small>",P,"<b>"+O+"</b>"])]);function S(){return'<div class="t1-rail">'+Gs.slice(3).map(([R,C,,,P])=>'<div><span><strong data-t1-read="'+R+'">'+(o.values[R]||"\u2014")+"</strong><small>"+P+"</small></span><b>"+C+"</b></div>").join("")+"</div>"}let b=()=>'<div class="t1-profile"><strong>Adult/Ped.</strong><div><b>'+Gs[0][2]+"</b><span>"+Gs[1][2]+"<small>cm</small></span></div><strong>Patient height</strong></div>",A='<div class="t1-alert"><div><b><svg viewBox="0 0 42 40" width="42" height="40" aria-hidden="true"><path d="M21 4L40 37H2Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M21 14v12m0 3v3" stroke="currentColor" stroke-width="4"/></svg>Standby</b><time></time>No ventilation delivered to the patient.</div></div>',M=R=>'<div class="t1-tests">'+[["Tightness (leak test)",R>=4?"Passed":R===1?"Ready":R>1?"Testing":"Pending"],["Flow sensor",R>=8?"Calibrated":R===5?"Ready":R>5?"Calibrating":"Pending"],["O\u2082 cell","Current"],["CO\u2082 sensor","External monitor"]].map(([C,P])=>"<div><span>"+C+"</span><b>"+P+"</b></div>").join("")+"</div>",y=(R,C)=>"<div><b>Limits "+R+"</b>"+C.map(([P,O,N])=>"<div><span>"+(P==="Ppeak"?"Pressure":P)+" <small>"+O+"</small></span><b>"+N+"</b></div>").join("")+"</div>",w=()=>'<div class="t1-limits">'+y(1,zh.slice(0,5))+y(2,zh.slice(5))+"</div>";function E(R=!1){c?.(),c=void 0,clearTimeout(a),clearInterval(l);let C=o.page,P=o.parts,O;if(C==="rig")O=g("Power and circuit")+Ru(P)+v("Connect the blue line to the blue port and the clear line to the white port.")+'<div class="t1-list">'+Bh.map(([F,oe,le])=>'<button type="button" data-t1="'+F+'" aria-pressed="'+!!P[F]+'">'+oe+"<span>"+(P[F]?le:F==="battery"?"Check":"Connect")+"</span></button>").join("")+"</div>"+u("power-on","Power on",!p());else if(C==="tests"){let[F,oe,le]=Cu[o.step];O=g(o.step?"System / Tests & calib":"Preop check")+(o.step?M(o.step):"")+Ru(P,o.step)+"<div>"+oe+"</div>"+u(F,le)+ti("rig","Change circuit")}else C==="order"?O=g("Adult/Ped. practice order")+v("Match the case using Modes and Controls. ASV is the only mode simulated.")+m([["Control","Order","Your entry"],...Gs.map(([F,oe,le,re,ue])=>[oe+(ue?"<small>"+ue+"</small>":""),"<b>"+le+"</b>",'<select data-t1-field="'+F+'" aria-label="'+oe+(ue?" in "+ue:"")+'"><option value="">Select</option>'+re.map(be=>"<option"+(o.values[F]===String(be)?" selected":"")+">"+be+"</option>").join("")+"</select>"])])+u("apply","Confirm settings")+ti("rig","Change circuit"):C==="alarms"?O=g("Alarm limits")+w()+'<div class="t1-note">Plimit is 30 cmH\u2082O. The high pressure alarm is set to 40 cmH\u2082O.</div>'+u("review","Confirm alarm review")+ti("edit","Edit controls"):C==="standby"?O=b()+'<div class="t1-note">'+(t?o.connected?"Circuit connected to confirmed tube.":"Tube confirmed. Circuit disconnected.":"Return after tube confirmation to connect and start.")+"</div>"+(t?o.connected?u("start","Start ventilation"):u("connect","Connect to confirmed tube"):u("leave","Leave in standby"))+(o.connected?ti("disconnect","Disconnect circuit"):ti("edit","Edit controls")):C==="breaths"?(O=g("ASV test breaths")+'<div role="status">Time is accelerated. Breath <span data-t1-breath>'+o.breath+'</span> of 3</div><progress max="3" value="'+o.breath+'" aria-label="Simulated test breaths"></progress>'+u("wait","Reassessment pending",!0),a=setTimeout(function F(){if(!h){if(o.breath===3){o.page="recheck",E(!0);return}d.querySelector("[data-t1-breath]").textContent=String(++o.breath),d.querySelector("progress").value=o.breath,a=setTimeout(F,1e3)}},1e3)):C==="recheck"?O=g("ASV reassessment")+T()+'<div class="t1-title">Which reading is outside the listed limits?</div><div class="t1-actions">'+ti("pressure","Ppeak")+ti("volume","ExpMinVol")+ti("rate","fTotal")+ti("within","None")+'</div><div class="t1-actions">'+ti("back","Back")+"</div>":C==="finished"&&(O=g("Reassessed on ASV")+T()+u("return","Return to case"));let N=C!=="rig"&&!o.running,Q='<div class="t1-panel">'+(N?A:"")+O+'<div role="status" data-t1-feedback></div></div>';if(d.innerHTML='<div class="t1-head"><b>'+(C==="rig"?"Power off":"ASV")+"</b><small>Fictional adult exercise</small><span>HAMILTON-T1</span></div>"+(N?'<div class="t1-layout">'+Q+S()+"</div>":Q),N){o.standbyAt??=Date.now();let F=d.querySelector("time"),oe=()=>{let le=Math.floor((Date.now()-o.standbyAt)/1e3);F.textContent=[Math.floor(le/3600),Math.floor(le/60)%60,le%60].map(re=>String(re).padStart(2,"0")).join(":")};oe(),l=setInterval(oe,1e3)}else delete o.standbyAt;if(C==="breaths"||C==="recheck"){let F=d.ownerDocument.createElement("div");d.firstElementChild.after(F),c=Eu(F)}R&&d.querySelector(".t1-title")?.focus({preventScroll:o.running})}function x(R){let C=R.target.dataset.t1Field;if(o.page!=="order"||!Gs.some(([O])=>O===C))return;o.values[C]=R.target.value;let P=d.querySelector('[data-t1-read="'+C+'"]');P&&(P.textContent=o.values[C]||"\u2014"),R.target.removeAttribute("aria-invalid"),d.querySelector("[data-t1-feedback]").textContent=""}function _(R){let C=R.target.closest("[data-t1]");if(!C||C.disabled||h)return;let P=C.dataset.t1,O=N=>{d.querySelector("[data-t1-feedback]").textContent=N};if(P==="back")return r();if(o.page==="rig"){if(Bh.some(([N])=>N===P)){o.parts[P]=!o.parts[P],E(),d.querySelector('[data-t1="'+P+'"]').focus({preventScroll:!0});return}if(P!=="power-on"||!p())return;o.page="tests"}else if(P==="rig"&&!o.running)o.step=0,o.ready=!1,o.page="rig";else if(o.page==="tests"&&P===Cu[o.step][0])P==="profile"?o.page="order":o.step++;else if(P==="edit"&&!o.running&&!o.connected)o.ready=!1,o.page="order";else if(o.page==="order"&&P==="apply"){if(!f()){for(let[N,,Q]of Gs)d.querySelector('[data-t1-field="'+N+'"]').setAttribute("aria-invalid",String(o.values[N]!==Q));return d.querySelector("[aria-invalid=true]").focus(),O("Check the marked entries against the fictional order.")}o.page="alarms"}else if(o.page==="alarms"&&P==="review"&&f())o.ready=!0,o.page="standby";else if(o.page==="standby"&&o.ready&&f()){if(P==="leave"&&!t)return s();if(!t)return;if(P==="connect"||P==="disconnect")o.connected=P==="connect";else if(P==="start"&&o.connected)o.running=!0,o.page="breaths",o.breath=1;else return}else return o.page==="recheck"&&o.running&&t?P!=="within"?O("Compare each reading with the low and high limits."):(o.started=!0,o.page="finished",E(),s()):o.page==="finished"&&P==="return"&&t?s():void 0;E(!0)}return d.addEventListener("change",x),d.addEventListener("click",_),E(),()=>{h=!0,c?.(),c=void 0,clearTimeout(a),clearInterval(l),d.removeEventListener("change",x),d.removeEventListener("click",_)}}function Qo(n,e,t=0){let i=Math.max(0,Math.min(1,t)),s=i*i*(3-2*i);function r(f,g,v,u,...m){let T=n.createLinearGradient(f,g,v,u);return m.forEach((S,b)=>T.addColorStop(b/(m.length-1),S)),T}let o="#155473",a="#d9f7ff",l="#67c2eb",c="#318abe",h="#135780";function d(f,g,v=o,u=1){let m=new Path2D(f);g&&(n.fillStyle=g,n.fill(m)),v&&(n.strokeStyle=v,n.lineWidth=u,n.stroke(m))}function p(f,g="#15547799",v=1){d(f,null,g,v)}if(n.save(),n.lineCap=n.lineJoin="round",e)n.translate(72,49),n.rotate(.35*s),n.translate(-72,-49),d("M81 69C88 50 77 32 66 21Q60 14 50 12C34 8 22 -7 9 -12Q-4 -17 -14 -13C-26 -9 -24 4 -17 11Q-10 19 2 21L21 31Q29 36 33 53C38 71 66 92 81 69",r(31,-1,2,41,"#b7e9ff",l,"#4eafde",c,h),null),p("M48 78Q59 84 68 80M49 67Q63 76 78 67","#1d6e9e77"),p("M81 69C88 50 77 32 66 21Q60 14 50 12C34 8 22 -7 9 -12Q-4 -17 -14 -13C-26 -9 -24 4 -17 11Q-10 19 2 21L21 31Q29 36 33 53C36 67 45 71 51 75",o),d("M-15 -9Q-6 -16 6 -9L13 -3Q5 7 -8 6Q-17 3 -15 -9Z","#d1f7ff55",null),p("M13 17Q16 6 24 3M18 16Q20 10 27 9M33 41Q46 57 57 58M37 43L47 48"),p("M-16 -7Q-11 -13 0 -10M8 -8L17 -2M23 14Q26 9 31 10M57 17Q73 24 77 41",a,1.6);else{d("M32 146Q36 125 24 100C4 83 -9 58 -14 27Q-18 -5 6 -20C31 -42 63 -25 73 0C83 22 88 56 81 79Q78 97 100 129Q72 148 32 146Z",r(14,88,82,68,c,l,"#95d9f3",c)),d("M28 110Q58 109 82 90L85 95Q60 115 29 116Q24 113 28 110Z",r(30,112,81,95,c,a,l,h)),p("M33 123Q57 120 73 108M42 125L56 121M34 141Q66 141 95 125"),p("M34 119Q61 116 81 100M38 143Q65 142 90 130",a);for(let f=2;f>=0;f--)n.save(),n.translate(10*f-7,19*f+8),n.rotate(-.19*f),n.scale(1-.11*f,1-.09*f),d("M42 12Q38 0 27 -4C18 -5 7 -2 -4 -7C-19 -11 -29 1 -23 15Q-19 24 -10 26L17 34Q37 39 44 26Q47 19 42 12Z",r(12,-7,6,32,h,c,l,"#91daf8",c,h)),p("M9 3Q1 10 1 17M13 5Q7 8 6 15M18 27Q20 30 28 29"),p("M-20 13Q-17 20 -9 21M7 18L11 10",a,1.5),n.restore();n.translate(7*s,-8*s),d(`M62 20Q74 -7 52 -28L25 -48Q13 -56 2 -52L-25 -41Q-39 -35 -40 -20C-41 ${-5-7*s} -41 ${8-19*s} -32 ${10-19*s}Q-21 ${13-20*s} -16 ${1-16*s}Q-14 ${-8-15*s} -10 ${-17-8*s}L6 -22Q16 -7 24 8Q56 24 62 20`,r(-17,-47,2,6,a,l,c,h),null),p("M-40 -20Q-39 -35 -25 -41L2 -52Q13 -56 25 -48L52 -28M4 -23Q-1 -29 -9 -30M-27 -17L-35 -20"),p("M-35 -23Q-33 -36 -22 -37L-16 -39M5 -48Q14 -51 21 -45",a,2)}n.restore()}var Vh=[["D grip","The tube forms the D. The back end of the bougie returns to the Murphy eye, leaving a long lead in front of the tube."],["Preload","The tube follows the shaft. The free end continues past the connector."],["Kiwi","The free end curves back from the connector to the hand holding the tube."],["Short-lead loop","The larger return loop leaves less bougie in front of the tube in this setup."],["Open hold","The guide rests between the fingers with a broad curve along the shaft."],["Looped hold","The hand holds both sections of the bare guide together."],["Thumb tension","The thumb holds the long end upright as the angled tip turns up."],["Hang loose","The hand holds the tube and guide together. The lower fingers control the bend in the exposed guide."]],gx=405,Ln=820,Ir=[378,300,169,93,0,0,0,236],xx=[258,481,343,139,392,208,259,273],Pu=(n,e)=>Math.atan2(e[1]-n[1],e[0]-n[0]),vx=n=>Math.atan2(Math.sin(n),Math.cos(n));function yx(n,e,t){let i=[t[0]],s=[0];for(let r=1;r<t.length;r++){let o=t[r-2]||t[0],a=t[r-1],l=t[r],c=t[r+1]||l;for(let h=1;h<=48;h++){let d=h/48,p=1-d,f=a.map((v,u)=>v+(l[u]-v)*d*d*(3-2*d)+.5*d*p*((l[u]-o[u])*p-(c[u]-v)*d)),g=i.at(-1);s.push(s.at(-1)+Math.hypot(f[0]-g[0],f[1]-g[1])),i.push(f)}}for(let r=0,o=1;r<e;r++){let a=(r+.5)*s.at(-1)/e;for(;o<s.length-1&&s[o]<a;)o++;let l=n.at(-1)??0;n.push(l+vx(Pu(i[o-1],i[o])-l))}}function bx(n){let e=[],t=(i,...s)=>yx(e,i-e.length,s);if(Ir[n]){let i=n===7?58:14;t(Ir[n],[0,0],[Math.min(32,Ir[n]*.45),i*.64],[Ir[n]*.72,i],[Ir[n],0]),n===0?(t(783,[0,0],[78,-36],[95,-118],[46,-169],[-18,-165],[-44,-100],[-15,-30]),t(Ln,[0,0],[18,17],[30,24])):n===1?t(Ln,[0,0],[151,-39],[253,-142],[263,-261],[216,-411]):n===2?(t(574,[0,0],[125,10],[267,-8],[324,-64],[326,-141],[302,-177]),t(Ln,[0,0],[-68,-10],[-110,51],[-104,186])):n===3?(t(498,[0,0],[100,-23],[172,-132],[161,-222],[114,-244]),t(Ln,[0,0],[-64,47],[-111,186],[-83,291])):(t(641,[0,0],[61,-89],[64,-181],[-11,-260],[-111,-291]),t(Ln,[0,0],[-88,-3],[-164,12]))}else n===4?t(Ln,[0,0],[175,51],[405,42],[762,-94]):n===5?t(Ln,[0,0],[57,182],[198,313],[327,277],[350,133],[258,63],[133,109],[82,185]):t(Ln,[0,0],[157,112],[256,117],[299,-46],[238,-401]);return e}var _x=Vh.map((n,e)=>bx(e));function Mx(n,e){let t=[[0,0]],i=_x[n];for(let s=0;s<Ln;s++){let r=s/Ln,o=t[s],a=.29-.89*r,l=i[s]*(1-e)+e*a;s<32&&(l+=(1-s/32)*.47+.28),t.push([o[0]+Math.cos(l),o[1]+Math.sin(l)])}return t}function Iu(n,e,t){let i=Mx(e,t),s=Ir[e],r=s+gx,o=xx[e],a=0,l=0,c=0,h=0;for(let[S,b]of i)a=Math.min(a,S),l=Math.max(l,S),c=Math.min(c,b),h=Math.max(h,b);let d=i[o][0],p=i[o][1];a=Math.min(a,d-80),l=Math.max(l,d+130),c=Math.min(c,p-70),h=Math.max(h,p+160);let f=900,g=600,v=Math.min(1.26,844/(l-a),525/(h-c));n.save(),n.setTransform(n.canvas.width/f,0,0,n.canvas.height/g,0,0),n.fillStyle="#eff3f5",n.fillRect(0,0,f,g),n.translate(f/2,g/2-10),n.scale(v,v),n.translate(-(l+a)/2,-(h+c)/2);let u=(S,b)=>{n.save(),n.translate(...i[S]),n.rotate(Pu(i[Math.max(0,S-2)],i[Math.min(Ln,S+2)])),b(),n.restore()},m=(S,b,A,M,y=0)=>{n.beginPath(),n.moveTo(i[S][0],i[S][1]+y);for(let w=S+2;w<b;w+=2)n.lineTo(i[w][0],i[w][1]+y);n.lineTo(i[b][0],i[b][1]+y),n.lineWidth=A,n.strokeStyle=M,n.stroke()},T=S=>{n.save(),n.translate(d,p),n.rotate(e===6?-.43:-.14),n.scale(1.1,1.1),Qo(n,S,t),n.restore()};if(T(!1),n.lineCap="round",n.lineJoin="round",s&&(u(s+265,()=>{n.beginPath(),n.moveTo(0,0),n.bezierCurveTo(-25,-5,-27,-39,-111,-42),n.lineWidth=2.8,n.strokeStyle="#718b99",n.stroke(),n.translate(-110,-42),n.fillStyle="#b5cbdb",n.strokeStyle="#506e83",n.lineWidth=1.6,n.beginPath(),n.ellipse(-21,0,24,8,0,0,7),n.fill(),n.stroke(),n.fillStyle="#476780",n.fillRect(-62,-4,21,8),n.fillStyle="#d8e7ef",n.fillRect(-53,-6,9,12),n.fillStyle="#f8ffff",n.fillRect(-32,-5,22,2)}),n.lineCap="butt",m(s,r,17,"#425f70"),m(s,r,14,"#abc5d1"),m(s,r,11,"#e7f2f5")),n.lineCap="round",m(0,Ln,10.5,"#114769"),m(0,Ln,8.5,"#0281ad"),m(0,Ln,2.4,"#65d7ef",-2),s){n.lineCap="butt",m(s,r-12,13,"#d8eff649"),m(s+2,r-22,1.8,"#ffffffd6",-5);for(let S=s+96;S<r-32;S+=13)u(S,()=>{n.fillStyle="#15394e",n.fillRect(0,-8,1.5,(S-s-96)%65?4:9)});u(s,()=>{n.lineWidth=2,n.strokeStyle="#527485",n.fillStyle="#d8e8eebb";let S=new Path2D("M-8 7 L4 -8 H31 V8 H-8Z");n.fill(S),n.stroke(S),n.beginPath(),n.ellipse(13,1,6,3.6,0,0,7),n.fillStyle="#1c6485",n.fill(),n.stroke()}),u(s+53,()=>{let S=new Path2D("M-28 -7 Q-20 -17 -7 -13 L9 -14 Q23 -15 30 -7 L30 8 Q24 16 9 13 L-9 16 Q-24 15 -28 7Z");n.fillStyle="#e5f4f898",n.strokeStyle="#657f9077",n.lineWidth=2,n.fill(S),n.stroke(S),n.strokeStyle="#fff",n.stroke(new Path2D("M-20 -8 L-6 -11 13 -10 M-9 12 L15 9"))}),u(r,()=>{n.fillStyle="#c8dce6dc",n.strokeStyle="#355572",n.lineWidth=1.8;for(let[S,b,A,M]of[[-30,-9,13,18],[-19,-14,18,28],[-22,-17,5,34]])n.fillRect(S,b,A,M),n.strokeRect(S,b,A,M);n.fillStyle="#fff",n.fillRect(-15,-10,12,3)}),e===0&&m(r,Ln,8.5,"#087da8")}T(!0),n.restore()}function ss(n,e,t){let i=Math.max(0,Math.min(1,(n-e)/(t-e)));return i*i*(3-2*i)}function wx(n,e){let t=n===0,i=n>1,s=n===3?92*ss(e,.54,1):0,r=i?66*ss(e,.12,n===3?.53:.8):0,o=82+r+s,a=719-s,l=t?ss(e,.46,.95):1,c=t?ss(e,.15,.47):1,h=n===1?30+34*ss(e,.08,.92):30,d=[[a,286]],p=[0];for(let f=1;f<=632;f++){let g=632-f,v=(1-ss(e,0,.38))*(t?.51:0)*f/632+l*h*Math.PI/180*(1-ss(g,104,149))*(1-.7*ss(o,103,168)),[u,m]=d[f-1];d.push([u-Math.cos(v),m-Math.sin(v)]),p.push(v)}return{points:d.reverse(),angles:p.reverse(),wireStart:o,connector:a,hook:c,pull:r,release:i}}function Hh(n,e,t){let{points:i,angles:s,wireStart:r,connector:o,hook:a,pull:l,release:c}=wx(e,t),h=(y,w)=>{n.save(),n.translate(...i[y]),n.rotate(s[y]),w(),n.restore()},d="#36596a",p="#fafdff",f="#0f223d";function g(y,w,E=d,x=2){let _=new Path2D(y);w&&(n.fillStyle=w,n.fill(_)),E&&(n.strokeStyle=E,n.lineWidth=x,n.stroke(_))}function v(y,w,E){n.strokeStyle=E,n.lineWidth=w,n.stroke(y)}let u=(y,w,E=0)=>{let x=new Path2D;for(let _=y;_<=w;_++){let R=i[_][0]-Math.sin(s[_])*E,C=i[_][1]+Math.cos(s[_])*E;_===y?x.moveTo(R,C):x.lineTo(R,C)}return x},m=o+r-82+20;n.save(),n.setTransform(n.canvas.width/900,0,0,n.canvas.height/600,0,0),n.fillStyle="#eff3f5",n.fillRect(0,0,900,600),n.lineJoin=n.lineCap="round",c&&(n.save(),n.translate(586,286),n.scale(1.92,1.92),Qo(n,!1),n.restore()),h(342,()=>{g("M0 9C-27 32 4 118 -162 136",null,"#829eab",4),g("M-162 136 Q-172 117 -199 125 L-218 130 V142 L-196 148 Q-168 150 -162 136Z","#b8d6df"),g("M-218 129H-244V143H-218Z M-228 126H-224V146H-228Z","#eef6fa"),g("M-189 129L-174 131",null,p,3)}),n.lineCap="butt";let T=u(12,632);v(T,30,d),v(T,25,"#b2d3df"),v(T,19,"#edf6f8"),h(0,()=>{g("M-2 13L17 -14H50V14H-2Z","#cce6ee"),g("M2 12L18 -12",null,p,3),n.beginPath(),n.ellipse(28,2,10,6,-.15,0,7),n.fillStyle="#547180",n.fill(),n.strokeStyle=d,n.stroke()}),n.lineCap="round";let S=u(Math.round(r),632);S.lineTo(m,286);for(let y=1,w=m,E=286;y<=93;y++){let x=a*Math.min(1,y/31)*1.57;w+=Math.cos(x),E+=Math.sin(x),S.lineTo(w,E)}v(S,13,"#64331c"),v(S,9,"#bc6024"),n.save(),n.translate(0,-2),v(S,2.5,"#ffe0af"),n.restore(),v(u(44,620,-9),2.5,p);for(let y=170;y<574;y+=19)h(y,()=>{n.fillStyle=f,n.fillRect(-1,-14,2,(y-170)%95?6:12)});if(h(84,()=>{g("M-38 -14 Q-36 -26 -15 -22 L17 -23 Q36 -28 41 -14 L41 14 Q30 24 11 23 L-8 21 Q-31 29 -38 14Z","#edfaff4d","#6c8c9a"),g("M-31 -16Q-25 -21 -9 -18L18 -19M-22 20L16 17 24 19",null,p,3)}),h(632,()=>{g("M-41 -17H-21V-24H0V24H-21V17H-41Z M-29 -29H-22V29H-29Z","#d6e5eca8"),g("M-18 -17H-4M-39 -12H-31",null,p,4)}),c){g("M509 249 Q513 231 538 235 C563 242 560 281 569 299 Q566 317 543 317 Q518 317 512 291Z","#77c7e9","#155473"),g("M516 260Q519 243 539 243 M532 308Q551 312 557 302",null,"#c8f5ff",4),g("M525 275Q537 270 550 273 M525 279L539 277",null,"#296c93",2);let y=m+17,w=l/66,E=341-20*w,x=n.createLinearGradient(675,355,737,412);x.addColorStop(0,"#a5e3fa"),x.addColorStop(.6,"#57b6e4"),x.addColorStop(1,"#2d86b3"),g("M617 385 C660 367 680 305 "+(y-45)+" "+(E-22)+" Q"+y+" "+(E-33)+" "+y+" "+E+" C"+y+" "+(E+22)+" "+(y-28)+" "+(E+21)+" "+(y-43)+" "+(E+37)+" C737 407 743 451 704 469 Q674 484 650 457",x,"#155473",2),g("M"+(y-55)+" "+(E-4)+"q10 6 8 22m-14 -9q7 3 7 15M653 408q30 13 45 6 M679 455Q722 447 726 404",null,"#307a9d",2),g("M"+(y-40)+" "+(E-13)+"q18 -7 27 1M641 378Q666 355 680 350",null,"#dcf8ff",4)}n.font="600 26px system-ui, sans-serif",n.fillStyle=f;let b=(y,w,E,x,_)=>{n.fillText(y,w,E),g("M"+(w+12)+" "+(E+13)+" L"+(w+12)+" "+(E+30)+" L"+x+" "+_,null,"#526f7f",2),n.beginPath(),n.arc(x,_,5,0,7),n.fillStyle=f,n.fill()},[A,M]=i[Math.round(r)];b("Stylet tip",Math.max(38,A-18),62,A,M),b(c?"Thumb release":"Connector",560,88,c?m+19:o-16,c?320:262),n.restore()}var Kt=(n,e,t="")=>`<g id="vent-${n}" transform="${t}" stroke-linecap="round" stroke-linejoin="round">${e}</g>`,At=(n,e="none",t="none",i=1)=>`<path d="${n}" fill="${e}" stroke="${t}" stroke-width="${i}"/>`,Ft=(n,e,t,i,s,r="none",o=1)=>`<ellipse cx="${n}" cy="${e}" rx="${t}" ry="${i}" fill="${s}" stroke="${r}" stroke-width="${o}"/>`,Dr=(n,e)=>Array.from({length:n},(t,i)=>e(i)).join(""),wi="#fff",rs="#566779",wn="#96a8b3",Mi="#e6f0f2",Ws="#c8d8e1",Pt=(n,e,t)=>At(n,"none",t,e),ya=(n,e)=>Pt(n,e,wn)+Pt(n,e*.74,Mi)+Pt(n,e*.41,Ws)+Pt(n,e*.13,wi),Gh=(n,e,t)=>`translate(450 300) scale(${t}) translate(${-n} ${-e})`;function Sx(n){let e=Dr(6,t=>`<g transform="translate(${t*1.6} ${t*4}) rotate(${-15+t*2} 240 138)">${ya("M146 156C110 81 182 21 245 29C367 39 379 174 299 202C246 224 167 211 146 156Z",8)}</g>`);return Kt("sampling",Kt("coil",e+Pt("M277 32L322 53 319 76 299 69 265 55Z",2,wn)+At("M277 32L322 53 319 76 299 69 265 55Z","#f7fafd")+Pt("M280 38L309 52M301 69L305 60",2,wi))+Kt("sample-tail",ya("M51 209C12 76 194 -4 275 35M176 243C302 287 366 203 349 125",5))+Kt("orange-lock",At("M-10 0Q0 -5 10 0L11 24 8 28V50H-8V28L-11 24Z","#f57100","#bc4b02")+At("M-9 3L-2 2V25L-7 24Z","#ffab36")+Pt("M6 3V23M-9 36H9M-9 41H9M-9 46H9",2,"#d74d00")+Pt("M-5 3V24M-4 30V45",2,"#ffca74")+Ft(0,51,8,4,"#ff8612","#c34a03")+Ft(0,51,5,2,"#a73905"),"translate(52 202) rotate(-19) scale(1.25)")+Kt("adapter",At("M-18 0H18V50L26 60V108H-26V60L-18 50Z",Mi,wn,2)+Ft(0,0,18,6,wi,wn)+Ft(0,0,14,4,Ws)+At("M-16 1L-10 3V50L-16 63V106H-24V60L-16 48Z M15 3L15 52 23 63V103H19V64L12 52V4Z",Ws)+Pt("M-6 10V48L-10 64V96M6 11V44M12 65V99",4,wi)+Ft(0,60,25,7,"none",wn)+Ft(0,108,26,11,Mi,rs,1.5)+Ft(0,108,21,8,Ws,wn)+Ft(0,110,18,6,wi)+At("M14 41H37V53H14ZM24 38H28V56H24Z",Ws,wn)+Pt("M17 44H34",2,wi),"translate(148 192) rotate(7)"),Gh(202-n*49,167+n*77,1.79+n*1.78))}function Tx(n){let e=Math.sin(Math.PI*n)**2,t="M101 244L209 234Q248 243 268 221L308 182Q339 150 407 143Q498 125 525 213Q544 301 467 343Q429 363 368 345L274 320L261 307L189 336L116 349Z",i=Dr(6,s=>At(`M${211+s*19} 212q-4 -35 25 -58l48 -17 9 64 -79 49Z`,"#45494c","#20262b",2)+Pt(`M${217+s*19} 219q-5 -42 22 -61l36 -13`,5,"#767c81"));return Kt("compressor",Kt("bellows",i,`translate(0 ${e*97}) scale(1 ${1-e*.46})`)+Kt("lower-shell",At(t,"#c3c8cb",rs,2)+At("M247 292L362 321Q426 344 483 298L475 328Q434 362 366 338L270 310Z","#9ca3a8"))+Kt("upper-shell",At("M202 228Q242 223 263 188Q278 155 307 143Q359 123 404 133Q481 132 509 186L494 219L279 256L202 246Z","#f8fbfc",wn)+At("M319 155Q353 128 406 136L399 148Z M472 148L488 160L479 160Z","#32383c")+Pt("M259 211Q289 155 350 150L390 145",5,wi),`rotate(${9*e} 208 237)`)+Kt("valve-body",At("M95 253L219 234Q253 242 277 215Q359 174 460 165C540 171 542 288 461 324Q429 343 356 321L255 295L144 341L99 332Z","#f7f8f9",wn)+At("M251 257Q299 219 406 202Q384 248 396 303L274 271Z","#dfe3e6","#c2c7ca",4)+Pt("M265 254Q305 226 393 207",6,"#b2b9c1")+Dr(5,s=>Ft(462,254,44-s*6,56-s*8,["#64696e","#c3c6c8","#393c40","#10171c","#828789"][s],rs))+Ft(458,271,14,16,"#f0f1ed","#242c34",2)+Pt("M443 244L475 248M462 219L451 237",3,"#aaaeb0"))+Kt("clear-ports",At("M108 326L192 317L202 360L184 365V391L151 396V366L124 362Z",Mi,wn)+At("M176 333L209 322L237 342L215 376L186 353Z",Mi,wn)+Ft(154,345,45,18,Ws,wn)+Ft(170,392,18,5,Mi,wn)+Ft(228,361,35,31,Mi,wn)+Ft(242,369,25,31,wi,wn,2)+Ft(242,369,20,26,Mi,Ws,3))+Kt("dial",Ft(163,236,74,16,Mi,rs)+At("M97 169Q108 151 199 158L212 218Q191 245 105 230Z","#123b86","#0e2858",2)+Dr(7,s=>Pt(`M${105+s*15} 177l6 50`,4,"#0a275c"))+Ft(152,165,54,11,"#112c5d")+Ft(154,164,45,8,"#79c652")+At("M114 165L160 163L185 170L140 172Z","#ffd023")+At("M160 163L195 165L184 170L159 169Z","#db3036"))+Kt("outlet",At("M48 234L82 223Q112 224 129 288Q140 351 77 360Z","#0c2a60","#18263f")+Dr(6,s=>Pt(`M${88+s*(11-s)*1.45} ${238+s*18}l-20 6`,13,["#5ab84a","#d82b31","#2b91d1","#fff","#f1c91e","#fff"][s]))+Ft(61,299,39,62,"#081b43","#193777",4)+Ft(57,299,24,34,"#0f1824","#eef4f4",4)+At("M36 280L58 275L76 308L45 302Z",Mi,rs)),Gh(275,262,1.56))}function Ax(n){let e="M105 87Q36 148 42 234C54 353 179 373 299 357";return Kt("tube",Kt("tube-body",ya(e,15)+Pt(e,2,"#a18e70")+Dr(31,i=>{let s=.29+.02*i,r=1-s,o=42*r**3+162*r*r*s+537*r*s*s+299*s**3,a=234*r**3+1059*r*r*s+1119*r*s*s+357*s**3,l=Math.atan2(119*r*r+40*r*s-16*s*s,12*r*r+250*s*r+120*s*s)*180/Math.PI;return`<path d="M0 -7V${i%5?-3:3}" stroke="#313334" stroke-width="1.6" transform="translate(${o} ${a}) rotate(${l})"/>`})+Ft(102,90,6,4,"#625952")+Ft(94,101,3,4,wn))+Kt("cuff",At("M41 174Q42 168 52 171L67 180Q62 192 60 212L49 222L25 216Q23 204 32 190Z","#e5d8b9","#97846f")+Pt("M45 174Q40 187 39 215",9,"#c8bb9e")+Pt("M30 211Q32 189 44 175M58 183Q48 193 47 210",3,wi))+Kt("tube-connector",At("M276 348L318 342L321 362L280 368ZM276 335L286 334L292 378L282 379Z","#efe7c9","#9f9886")+Pt("M294 350L313 348",3,wi))+Kt("pilot-line",ya("M300 358C451 345 311 165 326 39Q326 -1 309 41L234 228",5)+ya("M190 230C-5 329 169 62 204 56",4))+Kt("pilot",Pt("M214 227L267 85Q288 33 210 56",11,"#173d87")+Pt("M211 225L263 84Q281 40 211 58",2,"#73a5dc")+At("M193 64L219 45L233 60L208 79Z","#c5b486",rs)+At("M180 215L198 192L217 197L234 179L250 181L234 222L230 246L180 230Z","#508fc9",rs)+At("M197 227L227 234L217 254L192 244Z","#3e4b61",rs)+Pt("M181 222L232 233",8,"#eee5c9")+Pt("M206 196L191 213M238 188L223 213",3,"#c6e1f8")),Gh(203-n*102,199-n*45,1.46+n*n*1.87))}var Wh=[["line","Sampling line","Follow the clear coil from the orange connector to the side port on the clear adapter.",Sx],["bellows","Bellows resuscitator","Watch the upper lever compress and release the folds behind the blue dial.",Tx],["cuffed","Cuffed tube","The close-up shows the cuff, the bevel and the opening near the tip.",Ax]];var Du=n=>n*n*(3-2*n),Xh=n=>+n.toFixed(3),Pn=(n,e,t="none",i=1,s=1)=>`<path d="${n}" fill="${e}" stroke="${t}" stroke-width="${i}" opacity="${s}"/>`,It=(n,e,t,i)=>Pn(n,"none",e,t,i),zn=(n,e,t="")=>`<g id="${n}" transform="${t}" stroke-linecap="round" stroke-linejoin="round">${e}</g>`,Uu=(n,e,t,i=1)=>`<text x="${e}" y="${t}" font-size="${i}" text-anchor="middle" fill="#273e47" font-family="Arial,sans-serif">${n}</text>`,Bn="#fff",Xo="#59717b";function Qh(n,e,t,i,s,r){let o=Du(n),a=1-Du(Math.min(1,2.7*n));return[...e.keys()].sort((l,c)=>+(l===t)-+(c===t)).map(l=>{let c=l===t;if(!c&&!a)return"";let[h,d,p,f]=e[l],g=c?o:0,v=(u,m)=>Xh(u+(m-u)*g);return`<g opacity="${c?1:Xh(a)}" transform="translate(${v(h,450)} ${v(d,300)}) rotate(${v(f,s)}) scale(${v(p,i)})">${r(l)}</g>`}).join("")}var Nu=[[222,130,1.02,-8,"#f57a12"],[670,126,.96,-8,"#df2520"],[221,332,.86,-8,"#7637bf"],[649,319,.8,-8,"#ffcf18"],[176,514,.7,-8,"#008154"],[493,510,.57,-8,"#242a2c"],[763,507,.43,-8,"#f18c9c"]];function Ex(n){let e="oral-"+n,t=Nu[n][4],i="M-177 80C-173 -22 -87 -96 13 -60C42 -50 57 -34 97 -36L168 -39Q181 -40 177 -73",s="M-177 80C-173 -22 -87 -96 13 -60C42 -50 57 -34 97 -36L168 -39L177 18L102 20Q57 24 12 0C-62 -37 -124 8 -138 88Z",r="M-167 70Q-164 40 -159 39L-141 44Q-144 58 -147 74ZM-154 23Q-149 5 -134 -10L-120 2L-138 30ZM-119 -23Q-106 -36 -86 -41L-80 -25L-107 -9ZM-70 -47Q-53 -52 -34 -48L-36 -29L-65 -29ZM-19 -46Q-4 -43 15 -34L6 -16L-23 -26Z";return zn(e,zn(e+"-channel",`<g fill-rule="evenodd">${Pn(s+r,t,"#202b3740",2)}${Pn(s+r,"#141f32","none",0,.22)}</g>`+It(r,"#fff7",2.4))+zn(e+"-rails",It(i,t,13)+It(i,Bn,3.4,.46)+Pn("M-171 91C-154 -1 -78 -44 8 -4Q58 21 103 16L164 13Q187 13 188 48L179 50Q176 28 163 28L100 30Q59 34 10 10C-60 -24 -126 3 -144 95Z",t,"#17212c40",2)+It("M-165 86C-145 1 -74 -38 5 1Q57 24 104 21L165 18Q182 18 184 44",Bn,3,.52)+It("M-151 89C-136 10 -75 -26 0 6",Bn,2,.22))+zn(e+"-flange",Pn("M166 -37Q175 -40 172 -72L181 -76L192 43L181 48Q178 20 160 16Z",t)+It("M180 -74L190 41",Bn,3,.62)+It("M174 -34L180 12","#301800",4,.27)))}var ku=Array.from({length:9},(n,e)=>[73+93*e,223,.76+e*.033,4-e*.95]);ku.push([410,501,.89,90]);function Cx(n){let e=n===9,t="nasal-"+n,i=e?"#075b88":"#8598a3",s=e?"#108cc3":"#dce6ea",r="M-29 -166C17 -69 35 60 -31 166",o=e?38:22+n*1.7;return zn(t,zn(t+"-lumen",It(r,i,o+2)+It(r,s,o)+It(r,Bn,o*.58,e?.14:.55)+It("M-35 -157C6 -64 27 54 -35 158",Bn,3,.69)+It("M-23 -155C18 -69 36 57 -22 155","#083749",2,.16))+zn(t+"-flange",Pn("M-64 -172Q-36 -197 3 -194Q9 -187 6 -180Q-14 -160 -55 -157Q-64 -160 -64 -172Z",s,i,2)+Pn("M-63 -172Q-45 -191 1 -194Q-26 -172 -63 -172",Bn,"none",0,.6)+It("M-45 -174L-18 -185",i,6,.73))+zn(t+"-bevel",Pn("M-51 162Q-49 151 -26 157Q-7 161 -11 170Q-13 181 -35 176Q-53 172 -51 162",s,i,1.6)+Pn("M-46 162Q-42 155 -24 161Q-4 171 -24 173Q-46 172 -46 162",e?"#063656":"#81939a")+It("M-45 164Q-44 159 -34 161",Bn,2,.61),`translate(-31 166) scale(${Xh(o/40)}) translate(31 -166)`)+zn(t+"-size",Uu(e?"I.D. 7.0 mm":20+n*2,0,6,e?17:16),e?"translate(-7 -90) rotate(-104)":"translate(-6 -94) rotate(74)"))}var qh=[[82,313,.68,-14,"#efb5c6","1"],[203,305,.8,-14,"#9ca8eb","1.5"],[336,301,.89,-14,"#a9b1ba","2"],[478,299,.97,-14,"#e5e4e3","2.5"],[634,290,1.09,-14,"#c6dd54","3"],[795,289,1.15,-14,"#18a891","4"]];function Rx(n){let e="supraglottic-"+n,t=qh[n][4];return zn(e,zn(e+"-seal",Pn("M-52 -128C-51 -167 -22 -208 0 -211C28 -211 53 -162 52 -118L49 -81Q43 -59 10 -55Q-31 -52 -45 -83Z","#27a893","#207668",2.2)+Pn("M-43 -129Q-30 -189 2 -193Q35 -185 44 -132L39 -96H-39Z","#167065")+It("M-43 -147Q-29 -191 -2 -201Q20 -199 35 -170",Bn,5,.48))+zn(e+"-connector",Pn("M-26 125H26V202Q0 209 -26 201Z","#68767b","#3c4b52",2)+It("M-15 130V200","#dbe4e7",9)+It("M14 130V200","#344146",9)+It("M-24 199H23",Bn,2,.6))+zn(e+"-body",Pn("M-41 -148Q-27 -175 0 -173Q26 -173 40 -145L47 15L46 72Q43 96 35 116L35 137H-35V114Q-47 85 -47 59Z",t,Xo,1.8,.93)+It("M-4 -146Q-2 -167 13 -147L17 132","#233543",26,.17)+It("M-26 -139L-30 67L-20 127",Bn,12,.38)+It("M27 -135L33 70L26 127",Bn,6,.47)+Pn("M-22 -142Q-4 -160 15 -144L20 -104Q-1 -98 -20 -104Z","#1b4e58",Xo,2,.65)+It("M-20 -106L-16 -140Q-6 -151 7 -144",Bn,2,.63)+Pn("M-46 125Q0 132 46 125V140Q0 148 -46 140Z",t,Xo,1.4)+It("M-44 130Q0 137 42 130",Bn,3,.54))+zn(e+"-size",It("M-28 -55H28M-27 10H28",Xo,2)+Uu(qh[n][5],0,-4,39)))}var Ou=[["opa","Oral airways","The colored rails run from the flared mouthpiece to the curved tip. Open slots separate the two sides.",n=>Qh(n,Nu,4,2,-12,Ex)],["npa","Nasal airways","The clear set shows sizes 20 through 36. The blue tube has a flared rim, a beveled opening and a 7.0 mm marking.",n=>Qh(n,ku,9,2.12,81,Cx)],["sga","Supraglottic airways","Each airway has a molded seal, a size mark on the body and a connector at the opposite end.",n=>Qh(n,qh,5,1.9,-69,Rx)]];var Zh=[...ga,...Dh],Ur=["Fit MAC blade","Power on","BVM + oxygen","Backup SGA","Monitor + CO\u2082","Test suction"],Lx=["Seat the Macintosh blade on the handle and check the latch.","Check the light and screen before use.","Check the oxygen supply, mask seal and bag function.","Keep the backup supraglottic airway within reach.","Set up monitoring and the waveform capnography line.","Connect the catheter and check for suction."];function Px(n,e){return`<defs>
    <linearGradient id="vl-grip">
      <stop stop-color="#141d24"/><stop offset=".22" stop-color="#40505a"/><stop offset=".32" stop-color="#253039"/><stop offset=".71" stop-color="#0a1016"/><stop offset=".97" stop-color="#27343d"/><stop offset="1" stop-color="#697781"/>
    </linearGradient>
    <linearGradient id="vl-shell" x2=".17" y2="1">
      <stop stop-color="#53616c"/><stop offset=".18" stop-color="#202b34"/><stop offset=".8" stop-color="#0b1117"/><stop offset="1" stop-color="#37424d"/>
    </linearGradient>
    <linearGradient id="vl-steel" x1="0" y1="0" x2=".1" y2="1">
      <stop stop-color="#9ca7ad"/><stop offset=".34" stop-color="#e8edee"/><stop offset=".58" stop-color="#a6b2b8"/><stop offset=".91" stop-color="#53616a"/><stop offset="1" stop-color="#c6cfd5"/>
    </linearGradient>
    <linearGradient id="vl-edge">
      <stop stop-color="#c0c8cc"/><stop offset=".32" stop-color="#63707b"/><stop offset=".62" stop-color="#f5f7f7"/><stop offset=".85" stop-color="#93a1aa"/><stop offset="1" stop-color="#e4e7e8"/>
    </linearGradient>
  </defs>
  <g transform="translate(10 -4) scale(.98)" stroke-linejoin="round">
    <path d="M290 115l95-19 23 78-14 64-77-3z" fill="url(#vl-grip)" stroke="#0d141d" stroke-width="4"/>
    <path d="M264 85l25-32q6-10 21-10l272-19 11 9 24 134-14 12-287 21q-9 1-15-14z" fill="url(#vl-grip)" stroke="#101923" stroke-width="5"/>
    <path d="M294 55L584 35l22 134-282 20q-8 1-10-10z" fill="#111921" stroke="#64727b" stroke-width="3"/>
    <path d="M316 68l253-17 17 102-251 18z" fill="${e?"#596c72":"#070b0e"}"/>
    <path d="M318 69l186-12-171 91z" fill="#acc1d0" opacity=".09"/>
    <circle cx="588" cy="143" r="4" fill="${e?"#81ebb1":"#344453"}"/>
    <path d="M304 219q-12-14-37-17l25-30q10 31 30 30l90-8-8 34z" fill="url(#vl-shell)" stroke="#101923" stroke-width="4"/>
    <path d="M310 217h88l-3 49h-83z" fill="#82929c" stroke="#111e28" stroke-width="5"/>
    <g transform="translate(0 ${55*(1-n)})">
      <path d="M294 224q44-14 117-6l-4 29-6 11-8 141q-2 20-16 23l-5 41h-58l-3-39q-17-9-16-28l5-142z" fill="url(#vl-grip)" stroke="#0c141b" stroke-width="4"/>
      <path d="M305 253l-5 142q0 14 7 19M311 227q55-10 87-5" fill="none" stroke="#8a979e" stroke-width="3"/>
      <path d="M296 389l96 1m-94 14h91" stroke="#0f171e" stroke-width="5"/>
      <path d="M305 426h84c106 43 228 48 356-17q12-6 16 6l-1 7C606 518 459 546 305 486z" fill="url(#vl-steel)" stroke="#36434b" stroke-width="4"/>
      <path d="M311 429h76c113 45 236 46 361-17" fill="none" stroke="#fafcfc" stroke-width="4"/>
      <path d="M306 478c155 61 319 19 440-65q8-6 15 1t-4 15c-136 87-298 122-451 63z" fill="url(#vl-edge)" stroke="#35414a" stroke-width="3"/>
      <path d="M313 481c149 56 321 11 436-66q5-3 8 0" fill="none" stroke="#fafbfb" stroke-width="3"/>
      <path d="M307 432h75c82 34 169 43 242 27l6 27c-70 17-179 21-256-9l-67-7z" fill="url(#vl-shell)" stroke="#1b252e" stroke-width="3"/>
      <path d="M316 439h66q120 49 230 28" fill="none" stroke="#687a85" stroke-width="3"/>
      <path d="M371 462c94 35 178 28 212 22" stroke="#35454f" stroke-width="5" fill="none"/>
      <circle cx="341" cy="453" r="17" fill="url(#vl-steel)" stroke="#0c151c" stroke-width="3"/>
      <path d="M333 454h16" stroke="#3d4d55" stroke-width="3"/>
      <g transform="translate(615 457) rotate(-14)">
        <rect width="18" height="34" rx="6" fill="#0a1015" stroke="#525f68" stroke-width="2"/>
        <rect x="5" y="3" width="10" height="13" rx="5" fill="#344e5f" stroke="#76848e" stroke-width="1.5"/>
        <ellipse cx="11" cy="8" rx="2.4" ry="3.4" fill="#c6d9e5"/>
        <rect x="4" y="20" width="11" height="10" rx="3" fill="${e?"#fff2bb":"#59707d"}"/>
      </g>
    </g>
  </g>`}function Fu(n,e,{learning:t,done:i,back:s}){let r=e.checks??=Ur.map(()=>!1);Zh.includes(e.tool)||(e.tool=Zh[0]),e.salad=!!e.salad;let o=(b,A)=>'<optgroup label="'+b+'">'+A.map(M=>'<option value="'+M+'">'+Bs(M)+"</option>").join("")+"</optgroup>";n.innerHTML=`<style>
  #d39-field .kit-layout{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,345px),1fr));gap:14px;align-items:center}
  #d39-field .kit-stage{display:grid;place-items:center;min-width:0;background:#eff3f5}
  #d39-field .kit-stage>*{display:block;width:100%;max-width:100%;min-width:0;height:clamp(148px,27dvh,335px);object-fit:contain}
  #d39-field .kit-layout p{margin:6px 0;line-height:1.25}
  #d39-field .kit-controls [data-check][aria-pressed=true]::before{content:'';display:inline-block;width:10px;height:5px;border:solid currentColor;border-width:0 0 2px 2px;transform:translateY(-3px) rotate(-45deg);margin-right:6px}
  #d39-field .kit-controls{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;min-width:0}
  #d39-field .kit-controls button{grid-column:span 3}
  #d39-field .kit-controls :is([data-check],label:first-of-type){grid-column:span 2}
  #d39-field .kit-controls :is(button,select){width:100%;min-width:0;min-height:46px;box-sizing:border-box;margin:0;padding:6px;font-size:clamp(14px,2vw,17px)}
  #d39-field .kit-controls label{color:#ffda75;font-weight:700;display:grid;grid-column:span 4;gap:4px;font-size:14px;min-width:0}
  #d39-field .kit-controls button[disabled]{opacity:.65}
  #d39-field .kit-caption{display:flex;gap:10px;align-items:center;justify-content:space-between;background:#142d40;padding:5px 9px}
  #d39-field .kit-caption button{min-height:44px;margin:0}
  #d39-field .kit-controls h2{grid-column:1/-1;margin:0 0 4px}
  @media(max-width:370px){
    #d39-field .kit-controls{gap:5px}
    #d39-field .kit-controls :is(button,select){padding:4px}
  }
  @media(max-width:730px) and (max-height:720px){
    #d39-field .kit-layout{gap:5px}
    #d39-field .kit-layout>div:first-child{display:grid;grid-template-columns:3fr 2fr}
    #d39-field .kit-stage>*{height:clamp(114px,20dvh,140px)}
    #d39-field .kit-caption{flex-direction:column;justify-content:center;font-size:14px;padding:4px;text-align:center}
    #d39-field .kit-caption button{width:100%}
    #d39-field .kit-layout p{grid-column:1/-1}
  }
  </style>
  <div class="kit-layout"><div>
    <div class="kit-stage" role="img"></div>
    <div class="kit-caption"><strong aria-live="polite"></strong><button type="button">Replay</button></div>
    ${t?'<p aria-live="polite"></p>':""}
  </div><div class="kit-controls">
    <h2>Equipment check</h2>
    ${Ur.map((b,A)=>`<button type="button" data-check="${A}">${b}</button>`).join("")}
    <label>Suction<select name="suction"><option>Standard</option><option>SALAD</option></select></label>
    <label>Delivery aid<select name="aid">${o("Bougie",ga)+o("Stylet",Dh)}</select></label>
    <button type="button" data-exit>Back</button><button type="button" disabled class="primary">Continue</button>
  </div></div>`;let a=b=>n.querySelector(".kit-layout "+b),l=a(".kit-stage"),c=a("[name=aid]"),h=a("[name=suction]"),d=a(".primary"),p=[...n.querySelectorAll(".kit-controls [data-check]")];c.value=e.tool,h.selectedIndex=+e.salad;let f=new AbortController,g=(b,A,M)=>b.addEventListener(A,M,{signal:f.signal}),v,u=0;function m(){cancelAnimationFrame(v),f.abort()}function T(){p.forEach((A,M)=>A.setAttribute("aria-pressed",String(r[M])));let b=Ur.filter((A,M)=>r[M]).length;d.disabled=b<Ur.length,d.textContent=d.disabled?b+" / "+Ur.length+" checked":"Continue"}function S(b,A=!0){u=b,cancelAnimationFrame(v);let M=Zh.indexOf(e.tool),y=[0,2,1][M],w=b===6?Bs(e.tool):b===5?e.salad?"DuCanto suction catheter":"Standard suction tip":Ur[b];l.setAttribute("aria-label",b<2?"Video laryngoscope with a Macintosh blade. "+w:w),a("strong").textContent=w,t&&(a("p").textContent=b!==6?Lx[b]:M<3?Vh[y][1]:["Watch the shaft straighten to the cuff.","The bend forms near the cuff. The wire stays inside the tube.","Watch the thumb lift the wire at the connector."][M-3]),l.innerHTML=b>=5?'<canvas width="900" height="600"></canvas>':'<svg viewBox="0 0 900 600" stroke-linecap="round" stroke-linejoin="round"></svg>';let E=l.firstElementChild,x=E.getContext?.("2d");function _(N){if(b===6)M<3?Iu(x,y,1-N):M===5?Hh(x,2,N):Hh(x,0,M===3?.46*N:.46+.54*N);else if(b===5){if(x.clearRect(0,0,900,600),x.save(),x.translate(85,-102),x.scale(1.49,1.49),iu(x,1,566,0,e.salad),x.restore(),r[5]&&N<1)for(let Q=0;Q<5;Q++){let F=(N*2+Q/5)%1;x.fillStyle="#147888",x.beginPath(),x.arc(851-F*63,106+F*77,8-F*5,0,Math.PI*2),x.fill()}}else E.innerHTML=b<2?Px(b===0?N:+r[0],r[1]&&(b!==1||N>.35)):(b===2?Wh[1]:b===3?Ou[2]:Wh[0])[3](N)}if(!A||globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches){_(b===0&&!r[0]?0:1);return}let R=performance.now(),C=b===6?1850:1050,P=-100;function O(N){let Q=Math.min(1,Math.max(0,(N-R)/C));(N-P>=32||Q===1)&&(_(Q*Q*(3-2*Q)),P=N),Q<1&&(v=requestAnimationFrame(O))}O(R)}return p.forEach((b,A)=>g(b,"click",()=>{r[A]=!0,T(),S(A)})),g(c,"change",()=>{e.tool=c.value,S(6)}),g(h,"change",()=>{e.salad=!!h.selectedIndex,S(5)}),g(a(".kit-caption button"),"click",()=>S(u,u!==0||r[0])),g(a("[data-exit]"),"click",()=>{m(),s()}),g(d,"click",()=>{d.disabled||(e.ready=!0,m(),i())}),T(),S(6,!1),m}function Bu(n){return{id:n.id,arrest:n.event==="pulse",step:"plan",history:[],notice:"",seconds:0,mask:{seal:!1,leak:!1,oxygen:!1,monitor:!1,peep:!1,breath:0},led:!1,parked:!1,cleared:!1,repeat:!1,flat:!1,spill:["soil","vomit"].includes(n.event),changes:0,guide:!0,attempts:0}}var De=(n,e,t,i,s)=>({id:n,label:e,next:t,why:i,apply:s}),Sn=(n,e,t,i,s="")=>({heading:n,prompt:e,options:t,ref:i,art:s}),as=(n,e,t)=>Sn(n,e,t,"42, 426, 435\u2013436","mask"),ba=(n,e,t)=>Sn(n,e,t,"42\u201344, 428\u2013430","suction"),os=(n,e,t,i="")=>Sn(n,e,t,"15, 44, 430",i),$h=(n,e,t)=>Sn(n,e,t,"15, 45\u201346"),Ix=n=>n.guide?"bougie":"stylet",Yh=180;function zu(n,e){if(!(n.step!=="timer"||!Number.isFinite(e)||e<=0)){if(!n.mask.seal||n.mask.leak){n.seconds=0;return}n.seconds=Math.min(Yh,n.seconds+e),n.seconds>=Yh-1e-9&&(n.seconds=Yh,n.step=n.repeat?"change":"gear")}}function Jh(n){switch(n.step){case"plan":return Sn("Brief the crew",n.arrest?"Adult in cardiac arrest. CPR and defibrillation take priority. You have a partner and a second crew.":"Adult with a pulse. Breaths are shallow and infrequent. A partner is assisting. You have a second crew and no suspected neck injury.",[De("plan","Assign roles and call out the backup plan","backup","Name who manages the mask, monitors trends and calls a stop. Keep help available."),De("scope","Start with the scope",null,"The crew needs an oxygenation plan before a tube attempt.")],"15, 37\u201344");case"backup":return Sn("Prepare for a lost airway","Use eye and respiratory protection. Assess airway difficulty, including HEAVEN factors. What stays within reach?",[De("tube","Scope and one tube",null,"That leaves no way to oxygenate if the view is lost."),De("rescue","BVM, suction, adjuncts and rescue airway kit","monitor","Test suction. Stage the i-gel and surgical rescue kit. Identify and mark emergency airway landmarks.")],"15, 41\u201343, 425");case"monitor":return Sn("Assign a monitor",n.arrest?"CPR continues. Keep the defibrillator available.":"Your partner is supporting breathing. Check perfusion as well as oxygenation.",[De("monitor","ECG, BP, pulse, SpO\u2082, waveform CO\u2082 and IV/IO","Ramp","Assign continuous monitoring. Check the pleth signal and use an inline CO\u2082 adapter with the bag.",()=>n.mask.monitor=!0),De("sat","Use the saturation alone",null,"SpO\u2082 can lag. It does not measure ventilation or blood pressure.")],"15, 39, 42\u201343, 425");case"effort":return as("Support breathing",n.arrest?"The crew is doing CPR. Ventilation is inadequate.":"Breathing remains inadequate. Your partner can squeeze the bag.",[De("passive","Use only a nonrebreather",null,"A reservoir mask alone cannot deliver assisted breaths. With adequate effort SWIL also describes noninvasive support."),De("bag","Inspect and size the bag and mask","oxygen","Check the valve and fit. Keep suction and airway adjuncts ready.")]);case"oxygen":return as("Oxygen and reservoir","The reservoir is empty. Inline waveform CO\u2082 is available.",[De("connect",n.arrest?"Connect O\u2082 at 15 L/min and check reservoir fill":"Check BVM reservoir and separate nasal O\u2082 at 15 L/min each","open",n.arrest?"Use maximal oxygen during CPR.":"Add a separate nasal cannula at 15 L/min for this preoxygenation plan.",()=>n.mask.oxygen=!0),De("sample","Run high flow through the CO\u2082 sampling line",null,"Keep the oxygen supply separate from the sampling line.")]);case"open":return as("Open the airway","The head is supported. Check the mouth for fluid or obstruction.",[De("open","Open the airway, clear as needed and assess for an adjunct","seal","Recheck patency and consider a correctly sized OPA or NPA when appropriate."),De("press","Push the mask down harder",null,"Pressure on the soft tissues can worsen obstruction. Reposition and lift the jaw.")]);case"seal":return as("Fit the mask","You have both hands free. Your partner has the bag.",[De("single","Hold the mask with one hand",null,"A one-person grip is an alternative when alone. Here a partner can squeeze the bag."),De("ev","Use a two-person EV grip","breath","Lift the jaw and face into the mask. Keep both thumbs on the mask and keep pressure off the soft tissues.",()=>{n.mask.seal=!0,n.mask.leak=!1})]);case"breath":return as("Check chest rise","Give one assisted breath. Watch the chest and listen at the seal.",[De("gentle","Squeeze gently over 1\u20132 seconds, then release","Breath","Check the seal, chest movement and exhaled CO\u2082 before the next breath."),De("force","Empty the entire bag quickly",null,"A forceful breath can inflate the stomach. Watch the manometer and use just enough volume for chest rise.")]);case"leak":return as("Air escapes at the cheek","The chest barely moves. The CO\u2082 signal is intermittent.",[De("more","Increase the bag pressure",null,"Higher pressure will not restore the seal. Check position and fit first."),De("reseat","Reopen the airway, lift the jaw and reseat the mask","breath","Repeat the breath and look for improvement. A leak also affects PEEP and the CO\u2082 reading.",()=>{n.mask.leak=!1,n.mask.seal=!0,n.repaired=!0})]);case"peep":return as("Chest rise and exhaled CO\u2082",n.arrest?"The seal holds. Coordinate breaths with CPR.":"The seal holds. No gastric distention. For this adult, give 10 breaths/min and watch the manometer.",[De("peep","Set PEEP to 5 cm H\u2082O and reassess",n.arrest?"gear":"timer","SWIL describes PEEP of 5\u201310 cm H\u2082O. Keep bag pressure below 20 cm H\u2082O unless clinically needed. Reassess position, rate and force if the stomach distends.",()=>{n.mask.peep=!0,n.seconds=0}),De("pop","Override the pressure relief valve",null,"There is no indication to defeat the pressure limit here. Avoid excessive pressure and volume.")]);case"timer":return as("Preoxygenation","Good pleth. SpO\u2082 96%. Your partner continues BVM support. Maintain at least 94% for 3 minutes in this planned case.",[De("early","Proceed now",null,"SpO\u2082 is at target. The interval is still short."),De("leak","Simulate a lost seal","leak","The seal is lost and SpO\u2082 falls to 92%. Restore ventilation and restart the interval.",()=>{n.seconds=0,n.mask.leak=!0,n.mask.seal=!1})]);case"gear":return Sn("Reassess the plan",n.arrest?"Ventilation is supported during CPR. The airway lead has selected a crash attempt without interrupting compressions.":"SpO\u2082 held at 96% for 3 minutes. The adult still cannot protect the airway. The credentialed team has selected intubation. Continue assisted breaths during setup.",[De("gear","Check the Mac, tube sizes, cuff syringe, holder and backup","Kit","Use a working scope, test suction and prepare an alternative tube size. The T1 standby setup is specific to this exercise.")],"15, 39, 42, 425");case"crash":return Sn("Crash airway","CPR is underway. Your partner is managing compressions and defibrillation.",[De("induce","Use the routine induction sequence",null,"SWIL excludes sedatives and paralytics during cardiac arrest."),De("cpr","Continue CPR and proceed without induction drugs","Scope","Keep compressions and defibrillation the priority. Stop if the attempt interferes with resuscitation.")],"39, 43");case"bp":return Sn("Before induction","BP 88/56. SpO\u2082 96% with assisted breaths. The team has IV access.",[De("bp","Hold induction, address low BP and repeat vitals","induction","Maintain ventilation. The credentialed team treats hypotension per protocol before induction."),De("push","Induce while pressure is low",null,"Oxygenation improved but hypotension persists. Address both before this planned attempt.")],"15, 42\u201343");case"induction":return Sn("Medication cross-check","Repeat BP 118/76, HR 84, SpO\u2082 96%. Document pre-attempt vitals. The authorized team is using RSI.",[De("paralyze","Paralyze before sedation takes effect",null,"Paralysis provides no sedation or pain relief."),De("sedate","Check drugs and doses, then verify effective sedation","effect","Check credentials and contraindications with the team. Dosing is outside this exercise.")],"15, 42\u201343");case"effect":return Sn("Ready for the attempt?","Sedation is effective. The credentialed clinician has given the ordered paralytic.",[De("wait","Review bailout criteria and verify full effect","Scope","Recheck vitals. Stop for falling saturation, a significant heart rate drop in this case, arrest or a bailout call."),De("start","Insert as soon as the syringe is empty",null,"Administration and clinical effect occur at different times.")],"42\u201343, 427\u2013428");case"lead":return ba("Mouth open","Macintosh in the left hand. Suction in the right. Which instrument enters first?",[De("mac","Insert the blade first",null,"Lead with suction to clear the path ahead of the camera."),De("lead","Lead with the rigid suction catheter","clear","Sweep under direct vision ahead of the Mac. Keep suction working.",()=>n.led=!0)]);case"clear":return ba("The mouth is clear","There is no continuous return at the mouth right now.",[De("clear","Remove suction and follow the tongue","Resume","Keep suction ready. Reassess the view as the blade advances."),De("park","Park for ongoing emesis",null,"There is no ongoing emesis here. Reassess if contamination returns.")]);case"fluid":return ba("The view is filling","Landmarks are obscured. The blade is still in place.",[De("sweep","Hold the blade and suction under vision",n.spill?"returning":"Resume","Clear the lens path and reassess before advancing.",()=>n.cleared=!0),De("blind","Pass the guide by feel",null,"The opening is hidden. Stop advancing and clear the view.")]);case"returning":return ba("SALAD","Fluid wells up again from behind the larynx. One sweep did not keep the airway clear.",[De("remove","Remove suction and advance immediately",null,"Fluid is still entering. You would lose the view again."),De("park","Move the DuCanto left of the blade and park at the esophageal inlet","parked","Maintain suction under vision. The catheter stays to the left, freeing the right hand for delivery.",()=>n.parked=!0)]);case"parked":return ba("Ongoing suction","The catheter is parked. Recheck the inlet and the space for the tube.",[De("resume","Return to the scope","Resume","Continue suction while fluid returns. Check the tube for contamination before ventilation.")]);case"decline":return Sn("Your partner calls a stop","SpO\u2082 is falling from 96% to 95% with a good signal. The opening is coming into view.",[De("race","Try to pass before it falls further",null,"The oximeter lags. Stop before SpO\u2082 falls below 94% on this planned attempt."),De("stop","Stop and restore oxygenation","Stop","Declining oxygenation takes priority over the view. Reassess heart rate, BP and the rescue plan.")],"42\u201344, 428");case"rescue":return Sn("Attempt stopped",n.flat?"No sustained CO\u2082. The tube is unconfirmed. Call for help and check the circuit immediately.":"Call for assistance. Resume basic airway support and check oxygenation.",[De("retry","Repeat the same pass immediately",null,"Reestablish oxygenation first. Review the reason for stopping."),De("rescue",n.flat?"Remove the unconfirmed tube and resume mask ventilation":"Open the airway and resume two-person BVM","Rescue","Reassess mask ventilation. If inadequate, escalate to the failed-airway pathway without waiting for another attempt.")],"39\u201344");case"change":return Sn("Reassess before another attempt","Oxygenation has recovered. Recheck vitals, position and crew readiness. What will change?",[De("same","Repeat with no change",null,"The first approach failed. Change operator, technique, equipment or positioning."),De("change","Switch operators and recheck the plan","Retry","This is the second planned attempt. If unsuccessful, move to rescue support.",()=>n.changes++)],"44");case"failed":return Sn("Rescue airway","The tube attempt has ended. The backup crew takes over ventilation.",[De("failed","Call for help, assess BVM and follow the failed-airway plan","End","Consider an appropriate rescue airway and urgent transport per protocol. This exercise ends before further invasive procedures.")],"39\u201341, 44");case"cuff":return os("Keep the scope in place","The cuff is beyond the cords. Hold the tube and maintain the view.",[De("out","Remove the blade",null,"Keep the tube in view until the cuff and guide are managed."),De("inflate","Inflate the cuff just enough to seal","guide","Maintain tube control. Check cuff pressure when equipment is available.")]);case"guide":return os("Hold the tube","The cuff is sealed. The scope is still in position.",[De("remove","Remove the "+Ix(n)+" while holding the tube","adapter","Watch for displacement. Check the lumen for contamination and suction as indicated.")]);case"adapter":return os("First breath","The guide is out. The tube is still unconfirmed.",[De("adapter","Attach BVM with inline waveform CO\u2082, then ventilate","wave","Check the trace from the first breath and keep monitoring."),De("later","Wait until transport to attach capnography",null,"Visualization alone cannot establish tube position. Attach waveform CO\u2082 before the first breath.")]);case"wave":return os("Read the waveform","What does the trace show over consecutive breaths?",[De("present","Sustained exhaled CO\u2082",n.flat?null:"stomach",n.flat?"The trace is flat. The earlier view cannot confirm placement.":"Exhaled CO\u2082 persists. Check air entry and depth."),De("absent","No sustained CO\u2082",n.flat?"Stop":null,n.flat?"Placement remains unconfirmed. Do not secure or start the ventilator.":"The trace persists across breaths. Recheck the waveform.")],"wave");case"stomach":return os("Assess air entry","The CO\u2082 waveform persists. Where do you listen first?",[De("lungs","Right lung only",null,"One-sided air entry cannot rule out a tube that is too deep."),De("stomach","Listen over the epigastrium","left","Check for gastric sounds before comparing both lungs.")]);case"left":return os("No gastric sounds","Assess the chest while your partner ventilates.",[De("left","Listen to the left lung","right","Compare both sides for air entry and chest movement.")]);case"right":return os("Air entry on the left","The left chest rises with each breath.",[De("right","Listen on the right and compare chest rise","secure","Air entry and chest movement are bilateral. Check the tube mark.")]);case"secure":return os("Control the tube","The waveform persists and both sides rise. Assess need for gastric decompression. Record the tube mark.",[De("secure",n.parked?"Withdraw the Mac and suction, then secure the ETT":"Withdraw the Mac and secure the ETT","post","Hold the tube throughout. Keep the pilot line clear of the holder and recheck placement."),De("release","Let go to reach the holder",null,"Have a partner bring the holder. Maintain control until the tube is secured.")]);case"post":return $h("After placement",n.arrest?"The crew reports return of a pulse. Reassess the patient and post-arrest plan.":"The adult has a pulse. Check post-intubation BP, pulse, SpO\u2082 and continuous waveform CO\u2082.",[De("quiet","Assume a motionless patient is comfortable",null,"Paralysis can hide pain or awareness. Assess and treat both."),De("post","Recheck vitals, address instability and plan analgesia and sedation","Confirmed","For this patient with a pulse, assess analgesia and sedation. Document BP every 5 minutes and RASS every 10 minutes.")]);case"move":return $h("After a move","The patient has been moved. What needs another check?",[De("move","Recheck tube mark, waveform, chest rise, lung sounds and vitals","handoff","Recheck after every move. Continue waveform CO\u2082 and pulse oximetry through transport."),De("strap","Check the straps only",null,"The tube can shift during movement even if the holder is intact.")]);case"handoff":return $h("Give report","Include indication, attempts, equipment, tube mark, confirmation, medications, ventilation and trends.",[De("report","Review the call","Summary","Report changes after movement, the response to treatment and ongoing needs.")]);default:throw new Error("Unknown airway task "+n.step)}}function Vu(n,e){let t=Jh(n),i=t.options.find(s=>s.id===e);if(i&&(n.history.push({question:t.heading,context:t.prompt,answer:i.label,reason:i.why,ref:t.ref,correct:!!i.next}),n.history.length>96&&n.history.shift(),n.notice=i.next?"":i.why,!!i.next)){if(i.apply?.(),/^[A-Z]/.test(i.next))return i.next;n.step=i.next}}var Dx="#0d1b2b",Hu="#f4f8fa",Ux="#8fe2d1",Nx="#ffda80";function kx(n){n.lineCap="round",n.lineJoin="round";function e(o,a,l,c=1){let h=new Path2D(o);return a&&(n.fillStyle=a,n.fill(h)),l&&(n.lineWidth=c,n.strokeStyle=l,n.stroke(h)),h}function t(o,a,...l){let c=n.createLinearGradient(0,o,0,a);return l.forEach((h,d)=>c.addColorStop(d/(l.length-1),h)),c}function i(o,a,l,c){n.fillStyle=c,n.beginPath(),n.arc(o,a,l,0,Math.PI*2),n.fill()}function s(o,a,l,c=17,h=Hu,d=500,p="left"){n.fillStyle=h,n.font=d+" "+c+"px Arial, sans-serif",n.textAlign=p,n.fillText(o,a,l)}function r(o,a,l,c,h,d=Hu){let p=l<h?7:-22;e("M"+a+" "+(l+p)+" L"+a+" "+(.42*l+.58*h)+" L"+c+" "+h,null,"#07101a",3.3),e("M"+a+" "+(l+p)+" L"+a+" "+(.42*l+.58*h)+" L"+c+" "+h,null,d,1.4),i(c,h,4,"#0b1720"),i(c,h,2.4,d),s(o,a,l,18,d,600,"center")}return{path:e,wash:t,dot:i,label:s,call:r}}function Ox(n,e){let{path:t,wash:i,call:s}=kx(n),r=e.tube,a=164-(3.371-2.618*Math.min(1,r/.54)-.512*de((r-.54)/.24)-3.91*de((r-.738)/.262))*54;t("M0 68 H432 V197 H0Z","#210d12");for(let l of[1,-1]){n.save(),n.translate(0,133),n.scale(1,l),t("M0 66 Q42 63 87 45 Q117 37 135 21 C145 14 169 12 187 23 Q197 30 221 31 H432 V65 H98 L11 93Z",i(14,78,"#f5ad92","#db7768","#ab4847","#783139")),t("M98 44 Q138 10 164 16 Q183 19 196 29 C178 24 150 19 129 37Z","#ffdfbd");for(let c=0;c<10;c++){let h=215+c*23;t(`M${h} 58 v-21 q8 -12 18 -2 v21 q-9 4 -18 2Z`,i(28,58,"#f7b397","#cf8b79","#a85d5b"),"#7a3a3a",.9),t(`M${h+4} 39 q6 -9 11 -3`,null,"#ffddbb",1.6)}n.restore()}if(r>0){if(n.save(),n.translate(a,133),t("M-1200 -13 L-14 -13 Q-5 -13 14 12 Q14 13 12 13 H-1200Z",i(-13,13,"#f3fafb","#92afb9","#284053","#9cc0cb","#e1edef"),"#e4f6f5"),!e.useBougie&&e.pull<1){let h=-21-1153*e.pull;t(`M-1200 -3 H${h} q5 3 0 6 H-1200Z`,i(-3,3,"#fff4c1","#f8bd4c","#ae6520"))}t("M-1200 7 H3",null,"#155e90",2);for(let h=0;h<13;h++){let d=-108-h*19;t(`M${d} -12 v${h%3===0?9:5}`,null,"#152c38",h<2?3:1.5)}t("M-12 -12 L13 12",null,"#ffffff",2),t("M-26 -5 a6 4 0 1 0 12 0 a6 4 0 1 0 -12 0","#252228","#e2e9e5");let c=15+16*e.fill;for(let h of[1,-1])n.save(),n.scale(1,h),t(`M-101 12 C-94 12 -94 ${c} -83 ${c} H-56 C-44 ${c} -45 12 -39 12Z`,i(11,c+3,"#658a9eaa","#c9eef2aa","#f8ffffde"),"#c4f8f2",1.3),t(`M-88 ${c-2} q13 -1 29 0`,null,"#f2ffff",1.2),n.restore();n.restore()}if(e.useBougie&&e.bougie>0){let l=164-54*Ro(e.bougie,e.pull),c=10*(1-de((a-l+58)/36));if(l>0){let h=`M-6 133 H${l-26} Q${l-9} 133 ${l} ${133-c}`;t(h,null,"#08477b",12.5),t(h,null,"#2ca7eb",9),t(h,null,"#83ddff",1.9);for(let d=l-58;d>0;d-=44)t(`M${d} 128 v10`,null,"#092b49",3);s("Bougie",65,250,Math.min(83,l-2),l<104?133-c:133,"#6cd2ff")}}s("Vocal folds",122,31,156,116),!e.useBougie&&e.pull<1&&a-21-1153*e.pull>15&&s("Stylet",67,250,Math.min(81,a-23-1153*e.pull),133,Nx),a>111?s("Cuff",Math.max(178,a-53),250,a-70,148+16*e.fill,Ux):s("Trachea",325,250,313,173)}function Gu(n,e,t,i){let s=n.getContext("2d"),r=de(i),o=t==="adapter"?r:0;s.save(),s.setTransform(n.width/432,0,0,n.height/270,0,0),s.fillStyle=Dx,s.fillRect(0,0,432,270),Ox(s,{tube:1,useBougie:e,bougie:e?1-o:0,fill:t==="guide"?r:t==="cuff"?0:1,pull:o}),s.restore()}function Wu(n,{seal:e=!1,breath:t=0,leak:i=!1,oxygen:s=!1,monitor:r=!1,peep:o=!1}={}){let a=n.getContext("2d"),l=Math.max(0,Math.min(1,t)),c=e||i,h=e&&!i?l:0,d="#263e4d",p="#774539",f="#105378",g="#429fd1",v="#8dd1ec",u="#2178a6",m="#fafdfc",T=P=>c?i&&P>0?.48:0:1,S=(P,O,N=0)=>{a.save(),a.translate(P,O),a.rotate(N)};function b(P,O,N,Q=2.4){let F=new Path2D(P);O&&(a.fillStyle=O,a.fill(F)),N&&(a.lineWidth=Q,a.strokeStyle=N,a.stroke(F))}let A=(P,O,N=2)=>b(P,null,O,N);function M(P,O,N,Q,F,oe,le=2){a.beginPath(),a.ellipse(P,O,N,Q,0,0,Math.PI*2),a.fillStyle=F,a.fill(),oe&&(a.strokeStyle=oe,a.lineWidth=le,a.stroke())}function y(P,O,N,...Q){let F=a.createRadialGradient(P,O,0,P,O,N);return Q.forEach((oe,le)=>F.addColorStop(le/(Q.length-1),oe)),F}function w(P){for(let O of[-1,1])a.save(),a.scale(O,1),P(O),a.restore()}a.save(),a.setTransform(n.width/900,0,0,n.height/540,0,0),a.lineJoin=a.lineCap="round",a.fillStyle="#e5edf0",a.fillRect(0,0,900,540),S(528,0),b("M-236 361L-225 36Q-221 14 -189 12L206 13Q230 16 232 45L245 365Q238 397 206 395L-199 400Q-240 399 -236 361Z","#fdfbf2","#a8b6ba"),A("M-216 59L-225 344Q-225 389 -192 388L210 383Q236 383 234 354L221 59","#c1cbc9",3),w(P=>{b("M207 91Q101 165 80 137L176 205L116 190Q163 258 221 293Q203 290 151 268L211 343L132 309L164 381H0V88Z","#dbdcd6");let O=T(P);S(58*O,-31*O,-.07*O),b("M179 -19L195 72L108 104L60 -26Z","#20485a",d),A("M164 0L187 63L120 91","#487285",6),a.restore()}),b("M-81 258Q-65 358 -134 382L-248 456L5 533L222 433L120 375Q67 355 78 257Z",y(14,397,119,"#f2b48e","#d98863","#995740"),p),b("M-78 266L71 284C66 367 103 377 118 383L65 381L44 419Q42 376 17 367Q-16 366 -40 362L-71 417L-64 345Z","#883e3569"),A("M-84 357Q-58 393 -44 403M-38 416Q-17 404 4 412M66 354L38 411","#af664c",3),S(0,-16*h),a.scale(1+.035*h,1),b("M-344 596Q-327 456 -254 426C-203 404 -152 400 -100 375Q-32 460 98 374C164 402 209 401 262 427Q334 463 362 596Z","#466780",d,3),w(()=>{b("M74 422L253 437L171 452L275 481Q145 460 81 478L5 498L2 456Z","#567c94"),b("M214 436Q272 434 299 590H318Q279 450 214 436M63 453L191 429L75 468L146 466L69 485L155 518L32 489Z","#284a619c"),A("M221 447Q256 459 274 528M99 418L159 411M46 474Q104 491 141 496","#82a1b2",3)}),b("M-108 379L-91 367Q-6 438 90 367L112 380Q56 454 -2 447Q-69 447 -108 379Z","#263f51",d),A("M-101 379Q-6 496 105 378","#7496a9",4),a.restore(),S(0,e?-7:5),w(()=>{b("M101 191C135 168 143 202 130 221L119 255Q105 263 101 250Z","#da8f70",p),b("M111 212Q116 186 128 204Q130 215 119 224Q113 248 108 234Z","#ab5945")}),b("M-108 178Q-124 44 -31 34Q78 16 105 103Q116 137 104 208Q100 267 82 301L48 341Q29 356 -2 355Q-37 355 -60 330L-89 291Q-108 251 -108 178Z",y(-17,193,176,"#ffcca1","#e6a47c","#ad6147"),p,3),b("M-102 212Q-107 181 -116 149C-133 60 -65 15 1 22Q85 17 110 95C126 134 106 165 105 212L94 193L93 147Q74 119 69 87Q54 67 2 81L-28 77Q-66 67 -79 105Q-80 122 -94 148L-95 190Z","#4b352d","#402d28"),b("M-109 144C-120 82 -72 32 -15 31Q-81 54 -84 101L-78 67Q-106 90 -109 144M-45 65Q1 21 63 51Q-7 38 -45 65M-15 69Q53 36 87 95Q60 65 -15 69","#785343"),A("M-74 74Q-33 31 7 42M-99 108Q-92 76 -63 55M12 53Q57 43 73 66","#92715b",2.5),w(()=>{b("M17 160Q35 135 71 151L84 161Q57 150 24 166Z","#684230"),b("M16 174Q49 143 79 173Q46 194 16 174Z","#ac6448"),b("M18 178Q47 155 75 178Q54 191 18 178Z","#e19978"),A("M19 179Q40 188 73 178L78 175","#422c28",3.6),A("M23 191Q45 199 67 188M32 239Q50 245 57 268","#ba7255"),M(55,224,44,46,y(55,224,45,"#ca59485c","#cf635200"))}),b("M-12 185Q-10 208 -24 219C-37 238 -14 236 -3 242Q7 244 17 236Q40 232 20 215L14 196Q8 227 2 226Q-10 227 -12 185Z","#b7674e"),M(-6,219,17,12,"#efb38b"),A("M-20 231Q-15 227 -10 232M11 232Q17 228 21 231","#733e30",4),b("M-44 274Q-12 255 0 264Q13 258 42 273Q20 302 -11 294Q-27 294 -44 274Z","#ae5648","#904236"),b("M-40 274Q-10 267 1 270Q18 266 38 274Q6 297 -40 274Z","#52272a"),A("M-21 286Q-3 294 18 286","#e79880",3),b("M-70 306Q-4 370 66 308Q37 351 3 351Q-43 351 -70 306Z","#9c523f7f"),A("M-22 322Q-1 314 20 320","#f6bf9a",5),a.restore(),S(c?0:9,c?0:-16,i?-.035:0);let _="M-21 172Q0 143 22 173C37 191 56 210 73 241Q98 295 61 306C25 319 -31 317 -61 306Q-105 291 -67 227Z";c||A("M-75 281C-67 324 60 339 79 281","#704136a8",13),i&&b("M8 314Q70 339 91 286L77 245Q81 305 8 314Z","#542d2b"),b(_,"#bde6e844","#486976",17),A(_,"#e2f5f0cf",13),A(_,"#b1d1d4be",6),b("M-62 250L-24 184Q0 162 27 187L61 242Q81 287 44 295Q-15 307 -55 287Z","#d9f7ec24","#fbffffad",3),A("M-72 256Q-51 188 -12 165M-57 301Q-29 313 23 310M26 184L51 218","#ffffffdf",4),b("M-33 208L-47 263Q-39 250 -25 237L-13 241L-6 225Z","#e0f8f886"),A("M24 240Q36 250 43 274M37 284L54 282","#f7fffba3",4),M(0,220,37,29,"#6b9caaab","#3e758b",3),M(0,220,29,21,"#d9f2ecb8","#e9ffff",3),a.restore(),w(P=>{let O=T(P);S(55*O,-30*O,-.07*O),b("M109 56L185 33Q185 94 173 125L178 207Q166 251 136 255L72 195Q78 123 109 56Z",g,f),b("M102 59L185 28L190 43Q149 51 101 76Z",v,f),A("M114 85Q148 70 183 69M127 88L165 79M156 103L175 90",u);for(let[N,Q]of["M161 209Q194 265 156 290L139 301","M142 205Q161 266 134 295L110 316","M117 208C129 261 119 299 78 326","M96 202C98 234 99 270 82 294Q74 305 51 315"].entries()){let F=24+N*3;A(Q,f,F+4),A(Q,u,F),S(-3,-3),A(Q,g,F-7),a.restore()}b("M98 95Q88 114 83 130C72 160 69 170 50 198L26 237C19 255 22 275 39 275Q56 277 63 256L81 218Q94 198 103 209L113 222L171 225Q184 228 177 186Q173 104 154 88Z",g),A("M98 95Q88 114 83 130C72 160 69 170 50 198L26 237C19 255 22 275 39 275Q56 277 63 256L81 219M173 125L178 207Q178 222 181 234",f,2.6),A("M89 271Q85 292 58 306M113 276Q108 297 85 311M135 278L118 297M159 277L143 291",v,4),A("M76 293L85 301M73 297L77 302M96 307L103 311M123 293L132 299M148 288L153 291M85 253L94 250M114 265L126 267M142 253L150 256M165 244L174 247",u,2.4),b("M110 149Q107 158 96 186Q73 219 60 259Q53 274 38 273Q57 256 59 228L70 196Z",u),A("M40 231L68 184M46 220L35 253M98 191Q110 169 117 137M132 208L131 175M151 205L149 161",v,5),A("M31 227Q40 224 52 232M34 222L49 225M80 202L90 175M107 206Q118 204 123 211M134 218Q141 213 149 221",u),A("M32 248Q26 259 38 265","#bae1ed",3),a.restore()}),r&&(A("M28 188C155 253 177 135 253 187S300 335 410 335","#664f2b",8),A("M28 188C155 253 177 135 253 187S300 335 410 335","#ffd658",4.8)),b("M-23 123H23L25 214Q0 232 -25 214Z","#aacdd2",d),b("M-18 135H-7V218H-18Z","#eaf5f3"),b("M11 153H22V211H11Z","#548392"),r&&(b("M-29 175H27V183H43V194H28V204H-29Z","#ffcf55",d),a.fillStyle="#362f28",a.font="bold 19px system-ui",a.textAlign="center",a.fillText("CO\u2082",-1,196),b("M33 180H44L47 195H32Z","#66552a",d,1.6)),b("M-136 104H86V149H-133Z","#6eabb6",d),A("M-126 111H74","#c6ebef",7),A("M-127 141H83","#41788b",8);for(let P of[-109,-96,-59,45,69])b(`M${P} 100h9v53h-9z`,"#b4d5da",d);if(b("M-34 113V156Q-5 181 33 158V112Z","#6ca1af",d),M(0,131,44,35,"#5b8b96",d,3),M(0,123,45,36,"#e2f2f4",d,3),M(0,123,36,28,"#76acb5","#477080",2),M(0,123,29,23,"#f6f2de"),M(0,124,15,12,"#b0c8c2","#618c8b"),M(-12,106,9,3,m),b("M80 99H99V155H80Z","#95c8cc",d),M(99,127,9,28,"#36667b",d),o){b("M96 102H124L136 91H175V161H137L123 151H96Z","#d2e4e5",d),A("M107 116L113 137L119 116L125 137L131 116L137 137L143 116","#496c7e",3),A("M99 108H134M101 145H136",m,4),b("M144 90H180Q195 123 181 164H144Q150 133 144 90Z","#1c7085",d);for(let P=99;P<158;P+=10)A(`M152 ${P}h27`,"#76bfcc",4);b("M137 112H191V140H137Z","#164967"),a.fillStyle=m,a.font="bold 18px system-ui",a.textAlign="center",a.fillText("PEEP",164,133)}if(a.restore(),(i||!e)&&l>.01){S(597,298),a.globalAlpha=Math.min(1,3*l);for(let P=-1;P<=1;P++){S(2,4*P,.35*P);let O=`M0 0Q${24+20*l} 9 ${41+59*l} -9`;A(O,"#255062",7),A(O,m,4),a.restore()}a.restore()}S(68,126),s&&(A("M-16 24C-69 101 19 181 -93 285","#265c4f",11),A("M-16 24C-69 101 19 181 -93 285","#58be87",7),A("M-16 24C-69 101 19 181 -93 285","#afebbd",2)),b("M-24 38V-7Q-24 -22 -8 -22H69V22H23V38Z","#8fb0ba",d),b("M-18 20V-5Q-18 -16 -6 -16H63V-7H-8V20Z","#d0edec"),b("M-29 31H29V57H-29Z","#2d6573",d),b("M-27 43H29V52H-27Z","#62969d"),s&&(b("M-26 22H26V53H-26Z","#1f534b"),a.fillStyle=m,a.font="bold 21px system-ui",a.textAlign="center",a.fillText("O\u2082",0,44)),S(0,53,.25*-1),s?(b("M-22 0C-76 51 -71 213 -59 266L-64 289Q-8 301 57 291L53 267Q65 166 47 57L22 0Z","#f9fafa","#617e88"),b("M-21 11Q-55 65 -55 137L-50 241L-24 95L-9 128L-6 14L5 117L18 73Q50 216 14 258L43 226L54 279L50 204Q61 59 16 6Z","#d2e3e5"),A("M-58 278Q-8 284 54 280M-48 258L-30 205M50 261L26 233M41 136L17 22","#96adb4")):(b("M-19 1L-28 91L-9 163L-22 222L-11 278L31 270L19 218L32 148L22 95L34 60L17 0Z","#d8e8eb","#617e88"),A("M-10 10L10 76L0 146L14 124L4 195L-12 229L13 249M26 64L-9 27M23 265L-4 221M-13 81L-3 105","#f8fdfd",6),A("M-20 16L0 72L-6 129M15 38L10 129L22 154L3 196L12 248M-11 269L18 265","#859fa7")),a.restore(),a.restore(),S(251,126);let R=32*l;b(`M-164 -159L-45 -148L29 -85L57 ${65-R}Q26 ${120-R} -72 ${84-R}L-106 -41Z`,u,f);for(let P of[-145,125])b(`M${P} -29h28v58h-28Z`,"#267585",d),A(`M${P+3} -21h21`,"#8ebcc0",5),A(`M${P+7} 23h18`,"#165569",5);let C=`M-130 -24C-109 -51 -104 -72 -74 -72C-46 -72 -33 ${R-85} -7 ${R-85}C31 ${R-85} 43 -77 73 -72Q106 -67 138 -25V25Q104 72 69 74C39 76 34 ${83-R} -3 ${83-R}C-33 ${83-R} -50 77 -76 72Q-109 67 -130 24Z`;b(C,y(-12,-83,161,"#a6f2e4","#49bdb4","#0b7c7a","#145858"),d,3),a.save(),a.clip(new Path2D(C));for(let P=-6;P<=6;P++){let O=P*14,N=P*2;A(`M${O} -91Q${O-N} 3 ${O} 94`,"#115e696b",5),A(`M${O-2} -91Q${O-N-2} 3 ${O-2} 94`,"#b4f8e1a6",2.5)}A("M-121 -27Q-87 -61 -75 -59M84 -54Q114 -38 123 -24","#cbfff3",6),A("M-115 13Q-105 41 -92 55M103 48L114 33","#589c93",4),a.restore();for(let P=3;P>=0;P--)S(-59+34*P,80-R*(1-Math.abs(1.5-P)*.16)-9*Math.abs(1.5-P),.15-.13*P),b("M-18 -21Q-25 -53 -7 -63Q10 -69 15 -48L19 -6Q15 21 -9 18Q-20 16 -18 -21Z",g,f),b("M11 -50L16 -14Q19 13 0 16L-10 13Q6 9 6 -9Z",u),A("M-12 -26Q-19 -48 -4 -56",v,5),A("M-13 -27Q-3 -22 12 -26M-8 -19L5 -19M-10 -4L10 -8",u),a.restore();S(-4,-80+R,.05),b("M-120 -55L-80 -86L-16 -41L35 -11Q48 5 30 18Q17 26 3 19L-62 1L-92 11Z",g,f),b("M-98 -4L-67 -13L-7 7Q13 21 36 10Q21 25 12 19L-61 0L-90 9Z",u),A("M-72 -40Q-37 -31 18 -3M16 -5Q34 -2 29 5",v,5),A("M-22 -17L-32 -1M-16 -14L-24 -4M-55 -16L-80 -22",u),a.restore(),b("M-186 -150L-86 -166L-62 -118Q-97 -88 -147 -72Z","#26475a",d),A("M-151 -80Q-96 -98 -67 -125","#648697",5),a.restore(),a.restore()}function Qu(n,{position:e,blade:t,wet:i,flow:s}){let r=n.getContext("2d"),o=(p,f,g,v=1)=>{let u=new Path2D(p);f&&(r.fillStyle=f,r.fill(u)),g&&(r.strokeStyle=g,r.lineWidth=v,r.stroke(u))},a=(p,f,g)=>o(p,null,f,g),l=(p,f,g)=>{r.fillStyle="#172d41",r.font="600 32px system-ui",r.fillText(p,f,g)},c="#e5a98c",h="#dc8783",d="#843840";r.save(),r.lineCap="round",r.lineJoin="round",r.fillStyle="#edf4f4",r.fillRect(0,0,900,540),o("M222 34 Q200 74 186 113 C181 144 218 166 206 192 Q207 226 265 208 L324 188 Q400 180 431 239 Q464 314 518 298 L600 278 L891 281 L891 34 Z",c,"#9c6654",3),o("M199 136 C226 100 285 97 327 140 Q400 117 443 198 Q460 246 499 275 L473 283 L269 182 Q230 160 199 174Z",h,d,3),o("M207 188 C239 149 366 138 409 207 S463 312 526 309 Q522 350 473 346 Q379 252 281 219 Q232 206 207 221Z","#c86568",d,3),a("M253 194 Q341 166 395 228 T485 325","#f8ab99",9),o("M202 211 Q204 240 228 242 L244 212 L240 199Z","#fff7df","#866766",3),o("M183 338 Q178 363 204 378 Q195 420 160 416 Q111 397 85 423 Q118 448 160 451 Q198 469 313 469 L470 498 L891 505 L891 437 C648 438 534 447 453 409 C415 367 344 339 262 358 Z",c,"#9c6654",3),o("M183 339 Q193 326 252 334 Q356 338 425 385 L416 408 Q332 367 257 382 Q186 380 183 339Z",h,d,3),o("M210 354 Q209 330 221 318 L240 319 L246 351Z","#fff7df","#866766",3),o("M427 406 Q458 437 535 420 Q609 417 891 422 L891 459 Q605 453 527 450 Q451 451 417 417Z",h,d,3),a("M440 421 Q485 439 560 435 L891 438","#733645",9),o("M553 291 L891 291 L891 399 L635 403 Q574 408 551 384 Q533 369 496 380 L490 366 Q543 317 553 291Z","#ecada6",d,3),o("M553 309 L891 309 L891 383 Q650 378 589 387 Q539 352 509 371 Q515 323 553 309Z","#763344",null);for(let p=639;p<=869;p+=44)a("M"+p+" 303 q12 -30 25 0","#a76c60",13),a("M"+p+" 302 q12 -26 25 0","#f4d8be",9),a("M"+p+" 389 q12 15 25 0","#f4d8be",9);if(o("M558 316 C518 310 487 358 447 348 C398 331 442 372 466 371 Q500 376 560 333Z","#de8580",d,3),i){r.save(),r.globalAlpha=.5+.5*i,a("M877 438 Q565 435 496 432 Q397 419 336 370","#a9762f",10),o("M458 428 Q410 396 353 365 T224 329 L317 330 Q386 332 430 368 Q490 412 532 425Z","#b38138");for(let p=0;p<24*i;p++){let f=238+p*8,g=327+.017*(f-235)**1.63;r.beginPath(),r.arc(f,g,6+p%5,0,2*Math.PI),r.fillStyle=p%3?"#bc8842":"#f1c988",r.fill()}r.restore()}if(t&&(o("M24 224 Q237 202 350 233 Q406 255 481 322 Q489 335 471 336 Q403 281 341 264 Q218 248 24 270Z","#6f8999","#284154",4),a("M28 252 Q249 228 345 253 Q408 269 475 328","#d5e4e9",8),l("Mac",32,189)),e!=="out"){let p=e==="park",f=p?"M12 300 Q279 257 397 354 Q481 439 559 433 L639 435":"M12 300 Q291 252 391 352 L423 380";r.save(),r.lineCap="butt";for(let[g,v]of[["#264455",36],["#f3f6fb",30],["#afc6cf",23]])a(f,g,v);s&&(r.setLineDash([18,13]),a(f,"#995825",8),r.setLineDash([])),r.translate(p?639:423,p?435:380),r.rotate(p?.025:.72);for(let[g,v,u,m]of[[0,7,17,"#f8fbff"],[0,5,12,s&&i?"#874824":"#243c54"],[-30,6,3,"#243c54"]])r.beginPath(),r.ellipse(g,g?-9:0,v,u,0,0,Math.PI*2),r.fillStyle=m,r.fill();r.restore(),l("Suction",22,347)}l("Tongue",270,89),l("Trachea",669,254),l("Esophagus",652,494),r.restore()}var Xu=n=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(Math.floor(n%60)).padStart(2,"0"),Fx={mask:"Two providers ventilating an adult with a bag and mask",suction:"Side view of the suction catheter and curved Macintosh blade"},Bx=(n,e)=>e.art==="mask"?"Mask ventilation":e.art==="suction"?"Suction":["plan","backup","monitor"].includes(n.step)?"Crew setup":["gear","crash","bp","induction","effect"].includes(n.step)?"Preparation":["decline","rescue","change","failed"].includes(n.step)?"Reassessment":["post","move","handoff"].includes(n.step)?"Transfer":"Tube checks",qu=n=>n.step==="breath"?n.repaired?"Seal adjusted. Check the next breath.":"The mask is in place.":"";function Zu(n,e,{animate:t,go:i,graph:s,learning:r,reduced:o,intervention:a}){let l=Jh(e),c=e.step==="timer",h=e.pumping,d=r&&["cuff","guide","adapter"].includes(e.step),p=d?"delivery":l.art,f=p==="wave",g=d?"Technique illustration of cuff and guide position. Placement is unconfirmed.":f?e.flat?"Flat trace through consecutive breaths":"Repeated CO\u2082 waves with ventilation":Fx[p],v=p&&!c?'<div class="f-screen"><canvas width="900" height="'+(f?248:540)+'" aria-label="'+g+'"></canvas>'+(d?'<p class="f-sub">Technique illustration. Placement unconfirmed.</p>':"")+"</div>":"",u=r?"<details><summary>Why this step?</summary><p>"+(c?"Check the signal, seal and perfusion. Uncontrolled contamination or imminent airway closure require a different plan.":l.options.find(E=>E.next).why)+'</p><p class="f-sub">SWIL, March 2026 collection, pp. '+l.ref+"</p></details>":"";n.innerHTML='<div class="f-procedure '+(v?"f-grid":"f-center")+'">'+v+'<div class="f-controls"><div class="f-tag">SWIL call '+e.id+(r?" / "+Bx(e,l):"")+'</div><h2 tabindex="-1">'+l.heading+"</h2><p>"+l.prompt+"</p>"+(c?'<label class="f-interval">Time at target (30\xD7)<span class="f-timer">'+Xu(e.seconds)+' / 03:00</span><progress max="180" value="'+e.seconds+'"></progress></label>':"")+'<div class="f-msg'+(e.notice?" f-warn":"")+'" role="status" '+(!e.notice&&!qu(e)&&!h?"hidden":"")+">"+(e.notice?r?e.notice:"Reassess before continuing.":h?"Ventilating\u2026":qu(e))+'</div><div class="f-options">'+l.options.map(E=>'<button type="button" data-act="do-'+E.id+'" '+(h?"disabled":"")+">"+E.label+"</button>").join("")+"</div>"+u+"</div></div>";let m=E=>n.querySelector(E);m("h2").focus({preventScroll:!0});let T=m("canvas"),S=T&&a?.(T),b=!1,A,M=S&&document.createElement("canvas");S&&(M.width=900,M.height=540,A=document.createElement("button"),A.type="button",A.textContent="Show diagram",m(".f-options").after(A),A.onclick=()=>{b=!b,y()});let y;function w(E){return(_,R=0)=>{y=()=>x(_,0),x(_,R)};function x(_,R){let C=S?.(_,R);if(!C||b){if(E(M||T,_),M){let O=T.getContext("2d");O.fillStyle="#0e1d2a",O.fillRect(0,0,900,T.height),O.drawImage(M,0,(T.height-540)/2)}T.dataset&&(T.dataset.feed="diagram"),T.setAttribute("aria-label",g)}if(!A)return;A.hidden=!C;let P=T.height===600;C&&!b&&T.setAttribute("aria-label",P?"Scope view of fluid and suction":p==="mask"?"Head-end view of mask and chest":"Head-end view of suction at the mouth"),A.textContent=b?P?"Show scope":"Show patient":"Show diagram"}}if(d){let E=_=>Gu(T,e.guide,e.step,_),x=0;E(o?1:0),!o&&e.step!=="cuff"&&t(_=>{x<1&&E(Math.min(1,x+=_))})}else if(p==="mask"){let E=w((x,_)=>Wu(x,{...e.mask,breath:_}));if(T&&E(0),h)t(x=>{e.breathTime+=x;let _=Math.min(1,e.breathTime/1.6);o||E(Math.sin(Math.PI*_)),(_===1||o)&&(e.pumping=!1,e.mask.leak=!e.repaired,e.mask.leak&&(e.mask.seal=!1),i(e.mask.leak?"leak":"peep"))});else if(c){let x=m(".f-timer"),_=m("progress");t(R=>{if(zu(e,R*30),e.step!=="timer"){e.notice="",i(e.step);return}x.textContent=Xu(e.seconds)+" / 03:00",_.value=e.seconds})}}else if(p==="suction"){let E=e.parked?"park":e.step==="lead"||e.step==="fluid"?"out":"sweep",x=["fluid","returning","parked"].includes(e.step)?1:0,_=w((C,P)=>Qu(C,{position:E,blade:x,flow:E!=="out",wet:e.step==="fluid"?.9:e.step==="returning"?.15+.7*Math.min(1,P):e.parked?.1:0})),R=o?1:0;_(R),x&&S?o?_(1,e.step==="returning"?4.4:2):t(C=>_(R+=C,C)):["clear","returning"].includes(e.step)&&!o&&t(C=>{R<1&&_(R+=C,C)})}else if(f){let E=0,x=T.getContext("2d");s(x,!e.flat,E),o||t(_=>s(x,!e.flat,E+=_))}}function Kh(n){let e=[];for(let t of n.history){let i=e.at(-1);(!i||i.context!==t.context||i.complete)&&(i={...t,answers:""},e.push(i));let s=t.correct?i.answers?"Correction":"Your choice":"Blocked";i.answers+="<p><b>"+s+"</b><br>"+t.answer+"</p><p>"+t.reason+"</p>",i.complete=t.correct}return'<details><summary>Review your decisions</summary><ol class="f-decisions">'+e.map(t=>"<li><b>"+t.question+"</b><p>"+t.context+"</p>"+t.answers+'<span class="f-sub">SWIL pp. '+t.ref+"</span></li>").join("")+"</ol></details>"}var $u=`
#d39-field{--f-ink:#102337;--f-line:#577188;--f-white:#eff6fc;--f-yellow:#ffda75;--f-green:#94e2ca;box-sizing:border-box;overflow:auto;margin:0;background:var(--f-ink);color:#fff;font:500 16px/1.4 system-ui,sans-serif;letter-spacing:0;text-align:left;border:none;border-radius:0;box-shadow:none;padding:0;overscroll-behavior:contain;touch-action:manipulation;color-scheme:dark;min-height:100dvh}
dialog#d39-field{inset:0;width:100%;max-width:none;height:100dvh;max-height:100dvh}
#d39-field *{box-sizing:border-box;min-width:0}
/* Override the district's full-viewport driving canvas for every exercise. */
#d39-field canvas{position:static;inset:auto;display:block;max-width:100%;height:auto;touch-action:manipulation}
#d39-field [hidden]{display:none!important}
#d39-field .f-page{--edge:clamp(12px,3vw,34px);--cap:12px;position:relative;max-width:1120px;margin:auto;padding:max(var(--cap),env(safe-area-inset-top)) max(var(--edge),env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) max(var(--edge),env(safe-area-inset-left))}
#d39-field :is(button,select){min-height:46px;max-width:100%;margin:0;border:1px solid #819aaf;box-shadow:none;border-radius:2px;padding:9px 14px;background:#172f45;color:white;font:650 16px/1.2 system-ui,sans-serif;cursor:pointer;touch-action:manipulation;white-space:normal;text-transform:none;letter-spacing:0}
#d39-field select{appearance:auto;width:100%;color:#0e2537;background:white;padding:9px}
#d39-field .f-controls>select:not([name]){white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media(max-width:765px){
 #d39-field .f-controls>select:not([name]){white-space:normal;min-height:3.8em;padding:5px 8px}
}
#d39-field option,#d39-field optgroup{color:var(--f-ink);background:white}
#d39-field button:disabled{opacity:.56;cursor:default}
#d39-field button.primary,#d39-field button[aria-pressed=true]{background:var(--f-green);color:#082b29;border-color:var(--f-green)}
@media(hover:hover){#d39-field button:enabled:hover{border-color:white;text-decoration:underline;text-underline-offset:4px}}
#d39-field :focus-visible{outline:3px solid var(--f-yellow);outline-offset:2px}
#d39-field :is(h1,h2,p){color:inherit;text-transform:none;letter-spacing:0;margin:0}
#d39-field h1{font-size:clamp(18px,2.1vw,24px);line-height:1.25}
#d39-field h2{font-size:clamp(18px,2.1vw,25px);line-height:1.18}
#d39-field p{font-size:16px;line-height:1.44}
#d39-field :is(a,summary){color:#ffdf8e;text-underline-offset:3px}
#d39-field summary{padding:12px 0;cursor:pointer}
#d39-field a{display:inline-block;padding:7px 0}
#d39-field .f-top,#d39-field .f-inline{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#d39-field .f-top{justify-content:space-between;gap:8px;border-bottom:1px solid var(--f-line);padding-bottom:12px;margin-bottom:18px}
#d39-field .f-brand{margin-right:auto}
#d39-field .f-tag,#d39-field .f-brand div{font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--f-yellow)}
#d39-field .f-grid{display:grid;grid-template-columns:minmax(0,1.68fr) minmax(315px,1fr);align-items:start;gap:clamp(16px,3vw,32px)}
#d39-field .f-controls{display:grid;gap:12px;align-content:start}
#d39-field .f-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
#d39-field .f-actions button{padding:7px}
#d39-field .f-stack{display:grid;gap:7px}
#d39-field .f-stack>*{width:100%}
#d39-field .f-controls hr{width:100%;margin:2px 0;border:none;border-top:1px solid var(--f-line)}
#d39-field .f-screen{width:100%;margin:auto;max-width:calc(145dvh - 228px)}
#d39-field .f-screen canvas{display:block;width:100%;height:auto;touch-action:manipulation}
#d39-field .f-cameras{display:flex;align-items:center;gap:6px;margin-bottom:8px;flex-wrap:wrap}
#d39-field .f-cameras :is(button,select){flex:1 0 auto;width:auto;padding:7px 9px}
#d39-field .f-provider{max-width:max(220px,calc(100dvh - 172px));margin:auto}
#d39-field .aw-map{position:relative;padding:0}
#d39-field .aw-map.aw-marked{padding:46px 0}
#d39-field .aw-map>svg{position:absolute;inset:46px 0 0;width:100%;height:calc(100% - 92px);pointer-events:none}
#d39-field .aw-keyline{display:flex;position:absolute;left:0;top:0;width:100%;gap:4px}
#d39-field .aw-keyline:last-child{top:auto;bottom:0}
#d39-field .aw-keyline button{flex:1;min-height:46px;font-size:14px;padding:4px 1px;border:0;color:#fff0b0;background:#193951}
#d39-field .aw-keyline button[aria-pressed=true]{color:#12263d;background:#ffdf8e}
#d39-field .aw-reading{padding:12px;background:#f6f3e8;color:var(--f-ink);font-size:15px}
#d39-field .aw-reading small{display:block;margin-top:4px}
#d39-field .aw-reading a{color:#17436a;padding:0}
#d39-field .f-sub,#d39-field .f-foot{font-size:14px;color:#ccdae6}
#d39-field .f-foot{border-top:1px solid var(--f-line);margin-top:18px;padding-top:12px}
#d39-field .f-msg{border-left:3px solid var(--f-yellow);padding:2px 0 2px 12px}
#d39-field .f-msg:empty{display:none}
#d39-field .f-warn{color:#ffdf95}
#d39-field input[type=range]{width:100%;margin:0;min-height:44px;accent-color:var(--f-green);cursor:pointer;touch-action:pan-y}
#d39-field .f-inline input{flex:1}
#d39-field .f-timer{font:600 15px ui-monospace,monospace;color:var(--f-white)}
#d39-field .f-center{max-width:680px;margin:auto}
#d39-field .f-edge canvas{display:block;width:100%;height:auto;margin:6px 0}
#d39-field .f-edge p{min-height:3em}
#d39-field .f-pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#d39-field .f-pair canvas{width:100%}
#d39-field .f-pair p{font-size:14px;margin-top:4px}
#d39-field .f-mobile{display:none}
@media(max-width:765px),(max-height:470px) and (max-width:680px){
#d39-field .f-grid{grid-template-columns:100%;gap:12px}
#d39-field .f-controls{gap:9px}
#d39-field .f-top{margin-bottom:12px;padding-bottom:8px}
#d39-field .f-screen{max-width:560px}
#d39-field .f-provider{max-width:max(204px,40dvh)}
#d39-field .f-cameras :is(button,select){font-size:15px;padding:7px}
#d39-field .f-inline{gap:5px}
#d39-field .f-top button{font-size:14px;padding:7px}
#d39-field .f-mobile{display:block}
#d39-field .f-tag{font-size:12px}
#d39-field .f-brand div{font-size:11px}
#d39-field .f-top .f-brand{width:100%;display:flex;align-items:center;justify-content:space-between}
#d39-field .f-top .f-inline{flex:1}
#d39-field .f-top .f-inline>*{flex:1}
#d39-field .f-actions button{font-size:15px}
#d39-field .f-controls p{font-size:15px}
}
@media(max-width:765px) and (min-height:500px){
#d39-field .f-grid:has(.f-cameras){display:flex;flex-direction:column}
#d39-field .f-grid:has(.f-cameras) .f-controls{width:100%}
#d39-field .f-screen:has(.f-cameras){margin:0 auto;max-width:min(560px,calc(95dvh - 168px));background:var(--f-ink)}
#d39-field .f-grid:not(.f-live) .f-screen:has(.f-cameras):not(:has(.aw-reading:not([hidden]))){position:sticky;top:0;z-index:1;padding:4px 0}
}
@media(min-width:766px) and (max-height:610px){
#d39-field .f-screen{position:sticky;top:4px;max-width:calc(150dvh - 165px)}
#d39-field .f-screen:has(.f-cameras){margin:0 auto;max-width:max(270px,calc(150dvh - 252px))}
#d39-field .f-provider{max-width:max(190px,calc(100dvh - 156px))}
}

#d39-field .f-procedure .f-interval{display:grid;grid-template-columns:1fr auto;align-items:center;gap:2px 8px;font-size:14px}
#d39-field .f-procedure .f-interval progress{grid-column:1 / -1}
#d39-field .f-procedure .f-options{display:grid;gap:8px}
#d39-field .f-procedure .f-options button{text-align:left;padding-inline:12px}
#d39-field .f-procedure .f-msg:not(.f-warn){color:var(--f-green);border-color:currentColor}
#d39-field .f-procedure progress{display:block;width:100%;height:18px;accent-color:var(--f-green)}
/* Leave room for both landmark rows when they are in use. Only a still
   preview can collapse unused space without shifting a live touch target. */
#d39-field .f-grid:has([data-act=procedure]) .aw-keyline:empty{display:none}
#d39-field .f-grid:has([data-act=procedure]) .aw-marked{
 --above:46px;--below:46px;padding:var(--above) 0 var(--below)
}
#d39-field .f-grid:has([data-act=procedure]) .aw-marked:has(>.aw-keyline:first-child:empty){--above:0px}
#d39-field .f-grid:has([data-act=procedure]) .aw-marked:has(>.aw-keyline:last-child:empty){--below:0px}
#d39-field .f-grid:has([data-act=procedure]) .aw-marked>svg{top:var(--above);height:calc(100% - var(--above) - var(--below))}
@media(max-width:440px){
 #d39-field .f-start button{font-size:15px;padding:5px 7px}
 #d39-field .f-grid:has([data-act=procedure]) .f-screen{max-width:clamp(216px,calc(140dvh - 514px),100%)}
}
@media(orientation:landscape) and (max-width:765px) and (max-height:470px){
 #d39-field .f-grid:has([data-act=procedure]){grid-template-columns:44% 1fr}
 #d39-field .f-grid:has([data-act=procedure]) .f-screen{margin:0 auto;position:sticky;top:5px}
}
#d39-field .f-procedure .f-screen{margin:0 auto}
#d39-field .f-procedure h2:focus{outline:none}
#d39-field .f-procedure .f-timer{font-size:20px}
#d39-field .f-decisions{padding-inline-start:24px}
#d39-field .f-decisions li{border-top:1px solid var(--f-line);padding-block:10px}
#d39-field .f-decisions p{margin-block:6px}
@media(max-width:765px) and (max-height:620px){
 #d39-field .f-procedure .f-screen{max-width:270px}
 #d39-field .f-procedure .f-controls{gap:6px}
 #d39-field .f-procedure button{padding:6px 9px;font-size:15px}
}
@media(orientation:landscape) and (max-height:470px){
 #d39-field .f-procedure .f-controls{gap:6px}
 #d39-field .f-procedure.f-center .f-options{grid-template-columns:1fr 1fr}
 #d39-field .f-procedure.f-grid{grid-template-columns:40% 1fr}
 #d39-field .f-procedure .f-screen{position:sticky;top:4px}
}
/* Keep the operator's left/right and stop targets in reach as prompts change. */
#d39-field .f-context{display:flex;align-items:center;justify-content:space-between;gap:4px}
#d39-field .f-suction{color:var(--f-green);font-size:14px;font-weight:700;white-space:nowrap}
#d39-field .f-live .f-actions{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
#d39-field .f-live .f-actions button{padding:6px 4px;font-size:15px;min-height:52px}
#d39-field .f-live .f-actions :is([data-act=pass],[data-act=reset]){grid-column:span 2}
#d39-field .f-live .f-actions:has([data-act=salad]:not([hidden])) [data-act=reset]{grid-column:auto}
#d39-field .f-live .f-actions :is([data-act=verify],[data-act=advance]:has(~[data-act=pass][hidden])){grid-column:1 / -1}
#d39-field .f-live .f-actions:has([data-act=rim][hidden]) [data-act=pass],
#d39-field .f-live .f-actions:has([data-act=left][hidden]) [data-act=back],
#d39-field .f-live .f-actions :is([data-act=reshape],[data-act=release]),
#d39-field .f-live .f-actions:has([data-act=sweep][hidden]) [data-act=reset]{grid-column:1 / -1}
#d39-field .f-live button[data-act=reset]{border-color:#f2b1a3;color:#ffd9ce;background:#402930}
#d39-field .f-live .f-msg{min-height:4.65em;display:flex;align-items:center}
#d39-field .f-live .f-actions button:active:enabled,#d39-field .f-controls button:active:enabled{background:#fff;color:var(--f-ink);border-color:white}
#d39-field .f-ramp-copy h2{margin-bottom:6px}
#d39-field .f-supports label{display:grid;align-items:center;grid-template-columns:6.8em 1fr;gap:6px}
#d39-field .f-supports input{margin:0}
#d39-field .f-ramp .f-cameras{display:grid;grid-template-columns:auto auto 1fr}
#d39-field .f-ramp .f-cameras select{width:100%}
#d39-field .f-page:has(.f-ramp,.f-live) .f-screen{margin:0 auto}
#d39-field .f-cameras button,#d39-field .f-top .f-inline button{background:transparent;color:#d5e2ed;border-color:var(--f-line)}
#d39-field :is(.f-cameras,.f-top .f-inline) button[aria-pressed=true]{background:#214454;color:#adf6dc;border-color:#94e2ca}
#d39-field .f-cameras:not(:has(button)){font-size:14px;color:#c6d7e3}
#d39-field .f-top .f-inline{gap:0}
#d39-field .f-top .f-inline button+button{margin-left:-1px}
#d39-field .f-top .f-inline button[aria-pressed=true]{z-index:1}
#d39-field .f-top button:focus-visible{z-index:2}
@media(hover:none) and (pointer:coarse){
 #d39-field .f-keys{display:none}
}
@media(orientation:landscape) and (max-height:470px){
 #d39-field :is(.f-ramp,.f-live).f-grid{grid-template-columns:minmax(212px,1fr) minmax(276px,1fr);gap:10px}
 #d39-field :is(.f-ramp,.f-live) .f-screen{position:sticky;top:0;max-width:none}
}
@media(max-width:765px),(max-height:610px){
 #d39-field .f-page{--edge:10px;--cap:6px}
 #d39-field .f-top{padding-bottom:5px;margin-bottom:8px;gap:6px}
 #d39-field .f-top button{padding:5px 8px;font-size:14px;min-height:44px}
 #d39-field .f-top .f-brand h1{font-size:17px}
 #d39-field .f-top .f-inline button{flex:1}
 #d39-field .f-top .f-brand div{font-size:11px}
 #d39-field .f-page:has(:is(.f-ramp,.f-live)){--edge:7px}
 #d39-field :is(.f-ramp,.f-live) .f-controls{gap:6px}
 #d39-field :is(.f-ramp,.f-live) .f-cameras{gap:4px;margin-bottom:5px}
 #d39-field :is(.f-ramp,.f-live) .f-cameras :is(button,select){padding:4px 6px;font-size:14px;min-height:44px}
 #d39-field .f-ramp .f-actions button{font-size:14px;min-height:44px;padding:4px}
 #d39-field .f-ramp .f-controls,#d39-field .f-ramp .f-controls p{font-size:14px;line-height:1.3}
 #d39-field .f-live .f-actions{gap:4px}
 #d39-field .f-live .f-actions button{min-height:46px;padding:3px;font-size:14px}
 #d39-field .f-live .f-msg{font-size:15px;line-height:1.28;padding:0 0 0 8px;min-height:3.84em}
 #d39-field .f-live .f-tag{font-size:11px;letter-spacing:.03em}
 #d39-field :is(.f-ramp,.f-live) .f-screen:has(.f-cameras){padding:0}
 #d39-field .f-provider{max-width:min(100%,max(210px,calc(100dvh - 480px)))}
 #d39-field .f-ramp .f-provider{max-width:min(100%,max(194px,calc(100dvh - 432px)))}
}
@media(max-width:765px) and (min-height:500px){
 #d39-field :is(.f-ramp,.f-live).f-grid{gap:6px}
 #d39-field .f-live .f-standard{max-width:min(100%,max(216px,calc(150dvh - 850px)));margin:auto}
}
@media(max-height:740px) and (max-width:765px),(max-height:610px){
 #d39-field .f-top .f-brand,#d39-field .f-live h2{
  position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap
 }
 #d39-field .f-top .f-inline{flex:1}
 #d39-field .f-top{margin-bottom:6px;padding:0;border:0}
 #d39-field .f-live .f-actions button{min-height:44px;font-size:13.5px;line-height:1.1;padding:3px 2px}
 #d39-field .f-live .f-msg{font-size:14px;line-height:1.2;min-height:3.6em}
 #d39-field .f-live .f-controls{gap:4px}
 #d39-field .f-live .f-suction{font-size:12px}
 #d39-field .f-ramp .f-controls{gap:4px}
 #d39-field .f-ramp-copy h2{margin-bottom:3px}
 #d39-field .f-ramp-copy p{line-height:1.21}
 #d39-field .f-ramp .f-msg{padding:1px 0 1px 7px}
 #d39-field .f-page:has(.f-live) .f-top{padding-right:max(141px,44%);gap:4px}
 #d39-field .f-page:has(.f-live) .f-top button{padding-inline:3px;font-size:13px}
 #d39-field .f-page:has(.f-live) .f-top .f-inline button{flex:auto}
 #d39-field .f-live .f-cameras{position:absolute;top:max(var(--cap),env(safe-area-inset-top));right:max(var(--edge),env(safe-area-inset-right));width:max(137px,calc(44% - 2 * var(--edge)));margin:0;flex-wrap:nowrap;min-height:44px}
 #d39-field .f-live .f-cameras button{padding-inline:3px;font-size:13px;flex:1 1 0}
 #d39-field .f-live .f-cameras:not(:has(button)){font-size:12px;line-height:1.25}
 #d39-field .f-live .f-screen:has(.f-cameras){position:static;padding:0}
 #d39-field .f-live .f-provider{max-width:max(218px,calc(100dvh - 348px))}
 #d39-field .f-live .f-standard{max-width:max(216px,calc(150dvh - 638px));margin:auto}
 #d39-field .aw-keyline:has(button:nth-child(3)) button{font-size:12px;overflow-wrap:anywhere}
 #d39-field .f-ramp .f-provider{max-width:max(178px,calc(100dvh - 384px))}
}
@media(orientation:landscape) and (max-height:610px){
 #d39-field .f-live .f-provider{max-width:calc(100dvh - 70px)}
 #d39-field .f-ramp .f-provider{max-width:calc(100dvh - 118px)}
 #d39-field .f-live .f-standard{max-width:min(100%,calc(150dvh - 240px))}
 #d39-field .f-live .f-standard:has(.aw-map:not(.aw-marked)){max-width:min(100%,calc(150dvh - 108px))}
 #d39-field .f-grid:has([data-act=procedure]) .f-screen{max-width:calc(150dvh - 230px);margin:0 auto}
}
`;var Ke=(n,e,t="")=>'<button type="button" class="'+t+'" data-act="'+n+'">'+e+"</button>",jh='<canvas width="900" height="600" aria-label="Simulated view from the scope"></canvas>',ed=(n,e,t="")=>'<div class="f-grid '+t+'"><div class="f-screen">'+n+'</div><div class="f-controls">'+e+"</div></div>",ls=n=>'<div class="f-tag">'+n+"</div>",Nr=n=>String(n.id).padStart(2,"0"),Yu=n=>n.event==="pulse"?"An adult is in cardiac arrest. Your partner is doing compressions as blood returns to the airway.":"An adult lies on their back with a pulse. Your partner is supporting ventilation.",Qs=[["Remove stylet","Maintain control of the tube during removal."],["Inflate cuff","Check the cuff and seal."],["Connect BVM and capnography","Continue ventilation and watch the exhaled CO\u2082 trace."],["Sustained waveform","Interpret the capnogram over consecutive ventilations."],["Check chest movement","Observe both sides of the chest."],["Listen to both lungs","Compare air entry on both sides."],["Check depth and secure","Maintain waveform monitoring after securing the tube."]];function td(n,e,t){Ma(n,{w:900,h:248,time:t,span:18,sample:e?i=>nd(i,10,1):()=>0})}function V4(n,{close:e,incident:t,provider:i=Of,review:s}={}){let r=t?Math.abs(Number(t)||1)*7%ui.length:ui.findIndex(D=>D.guide);t&&ui[r].event==="pulse"&&r--,t?s=null:s&&(r=ui.findIndex(D=>D.id===30));let o=null,a="case",l=!0,c,h,d=!1,p=!1,f=!1,g=0,v=1,u=ui[r],m,T,S,b,A,M,y,w,E,x=Xf(),_=new WeakMap,R,C=null,P=!1,O="cot",N=null,Q=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches,F=D=>!P&&!C&&!o||D.depth?1:N===null?0:Q?1:Rn((D.time-N)/.9),oe=new AbortController,le=()=>{o=null,C=null,N=null,u=ui[r],T={tool:l?Vo(u):"D grip"},S={},b=A=0,M=null,y=0,w=!1,f=!1,g=0};le(),n.innerHTML="<style>"+$u+'</style><div class="f-page"><div class="f-top"><div class="f-brand"><div>District 39</div><h1>Airway calls</h1></div><div class="f-inline" role="group" aria-label="Guidance">'+Ke("learn","Learn")+Ke("clinical","Clinician")+"</div>"+Ke("menu","Pause")+'</div><div class="f-body"></div><div class="f-foot">Fictional adult practice. Use your current protocol in supervised training.</div></div>';let re=D=>n.querySelector(D),ue=D=>re('[data-act="'+D+'"]'),be=re(".f-body"),V=(D,G,Y)=>D.addEventListener(G,Y,{signal:oe.signal});function J(){cancelAnimationFrame(h),c?.(),c=null,m=null}function ye(){d=!0,J(),R?.dispose(),x.dispose(),oe.abort()}function fe(D){ye(),e?.(D)}function Ae(D){let G=null;function Y(ee){if(!d){if(document.hidden)G=null;else if(G===null||ee-G>=(a==="scope"&&!Q?15:30)){let ae=G===null?0:Math.min(.08,(ee-G)/1e3);G=ee,D(ae)}!d&&m===Y&&(h=requestAnimationFrame(Y))}}m=Y,Y(performance.now())}function ge(D){J(),a=D,n.scrollTop=0,n.tagName!=="DIALOG"&&window.scrollTo(0,0),_e()}let Ue=["breath","leak","peep","lead","clear"];function Ve(D){let G=C,Y=G.step;if(Ue.includes(Y)){if(R??=i(O),!R)return;let ee=D.getContext("2d"),ae=!["lead","clear"].includes(Y);return he=>{let we=Y==="clear"?Rn(he*1.6):0,Me=R.render(null,{torso:b,head:A,jaw:1,oxygenating:ae,mask:G.mask,breath:ae?he:0,suction:we,sweep:we*.68});return Me?(ee.drawImage(Me,0,Me.height*.17,Me.width,Me.height*.6,0,0,900,540),D.dataset.feed="patient",!0):!1}}if(["fluid","returning","parked"].includes(Y)){D.height=600;let ee=Pr(D,u,null,x.render),ae=_.get(M);return(he,we)=>{for(let Me=we;Me>0;Me-=1/30)Rr(u,M,Math.min(Me,1/30));return ae.move(_i(u,M),we,Q),ee({...ae.frame,jaw:1}),!0}}}function _e(){J(),(a!=="procedure"||p||!Ue.includes(C?.step))&&(R?.dispose(),R=null);for(let D of["learn","clinical"])ue(D).setAttribute("aria-pressed",String(l===(D==="learn")));if(ue("menu").textContent=p?"Resume":a==="case"?e?"Close":"References":"Pause",p){be.innerHTML='<div class="f-center f-controls">'+ls("Paused")+"<h2>"+(l?u.title:"Call "+Nr(u))+"</h2>"+Ke("resume","Resume","primary")+Ke("restart","Restart call")+(t?"":Ke("cases","Case list"))+(e?Ke("exit",t?"Stop exercise and return":"Exit airway calls"):"")+"</div>",ue("resume").focus();return}if(re(".f-foot").textContent=C?"Unscored SWIL practice. March 2026 collection. Pending clinical review.":"Fictional adult practice. Use your current protocol in supervised training.",a==="case"||a==="watch")return Le();if(o&&(re(".f-foot").textContent="Clinical review only. Adult simulation assumptions. No field credit.",a==="physiology"))return o.panel(be,{animate:Ae,refresh:_e,exit:()=>{le(),ge("case")},enter:D=>{u=o.prepare(),b=A=D?1:0,M=is(u,{tool:"D grip",salad:!1}),N=null,ge("scope")}});if(a==="procedure")return Zu(be,C,{animate:Ae,go:H,graph:td,learning:l,reduced:Q,intervention:Ve});if(a==="rescueEnd"){be.innerHTML='<div class="f-center f-controls">'+ls("SWIL practice")+"<h2>Rescue plan activated</h2><p>The tube was not confirmed. The team is managing oxygenation. Report what changed and what you tried.</p>"+Kh(C)+Ke("cases","Choose a case","primary")+"</div>";return}if(a==="ramp")return Oe();if(a==="kit"){c=Fu(be,T,{learning:l,back:()=>ge("ramp"),done:()=>ge("vent")});return}if(a==="vent"||a==="start"){let D=a==="start"&&y===Qs.length&&!w;c=Lu(be,S,{learning:l,confirmed:D,back:()=>ge(D?"confirmed":"kit"),done:()=>{if(D&&S.started)return C?H("move"):ge("summary");!D&&S.ready&&T.ready&&A>=.95&&b>=.95&&ge("ready")}});return}if(a==="ready"){let D=C&&C.spill&&!T.salad;be.innerHTML='<div class="f-controls f-center">'+ls("Call "+Nr(u))+"<h2>Equipment ready</h2><p>"+Yu(u)+"</p><p>Macintosh blade. "+Bs(T.tool)+". "+(T.salad?"SALAD selected.":"Suction on standby.")+" The T1 is in standby.</p>"+(D?'<p class="f-msg">This call needs a large-bore catheter available for continuous suction. Select SALAD in the kit.</p>':C?Ke("enter","Review pre-attempt checks","primary"):"<p>This shorter drill assumes oxygenation, monitoring and a backup plan are in place.</p>"+Ke("enter","Look in the mouth","primary"))+Ke("gear","Change equipment")+"</div>";return}if(a==="scope")return U();if(a==="check")return L();if(a==="confirmed"){be.innerHTML='<div class="f-center f-controls">'+ls("Placement checks complete")+"<h2>Tube secured</h2><p>Chest movement and air entry are bilateral. The exhaled CO\u2082 trace is sustained. Continue monitoring through the transfer.</p>"+(u.event==="pulse"?'<p class="f-msg">A pulse has returned in this scenario. The crew has stopped compressions and reassessed the patient.</p>':"")+"<p>Continue manual ventilation while the crew prepares the ordered transition to ASV.</p>"+Ke("connect","Return to Hamilton T1","primary")+"</div>";return}if(a==="summary")return me();if(a==="references")return z()}function z(){be.innerHTML='<div class="f-controls f-center"><h2>Training references</h2><ul><li>SWIL, March 2026 collection. Adult checklist pp. 14\u201315, airway pp. 37\u201346, video intubation pp. 425\u2013432, face mask ventilation pp. 435\u2013436.</li><li>NAEMSP, Prehospital Manual Ventilation and Optimizing Physiology During Prehospital Airway Management (2022)</li><li>GlideScope Go 2 operator manual</li><li>HAMILTON-T1 operator manual, USA 3.0.x</li><li>Difficult Airway Society adult airway guidance</li><li>Root et al., SALAD technique</li><li>PUMA guidance on sustained exhaled CO\u2082</li></ul><p>All cases and scope views are fictional. A view alone cannot confirm placement.</p>'+Ke("return","Back","primary")+"</div>"}let yt=D=>D===3?"Bougie control":Zo[D];function Le(){let D=l&&a==="watch",G=t?"Run full call":"Equipment and scope drill",Y=l?Lr(u):null,ee=Y&&u.guide&&!t?Y.example:Y?.exposure,ae=Zo.map((Z,j)=>'<optgroup label="'+(l?yt(j):"Group "+(j+1))+'">'+ui.filter(ce=>ce.group===j).map(ce=>'<option value="'+ce.id+'">'+(l?Nr(ce)+" \xB7 "+ce.title:"Call "+Nr(ce))+"</option>").join("")+"</optgroup>").join("");be.innerHTML=ed(jh+(D?'<div class="f-inline"><input aria-label="Replay position" type="range" min="0" max="120" value="'+Math.round(g*120)+'"><span class="f-timer"></span></div><div class="f-actions">'+Ke("play",f?"Pause replay":"Play")+Ke("speed",v+"\xD7 speed")+"</div>":""),ls(l?yt(u.group):"Adult airway practice")+(t?"<h2>"+(l?u.title:"Adult airway")+"</h2>":'<select aria-label="Choose an airway call">'+ae+"</select>")+(!t&&!D?'<div class="f-start f-actions">'+Ke("procedure","SWIL full call","primary")+Ke("begin",G)+"</div>":"")+(s&&!D&&u.event!=="pulse"?Ke("physiology","Adult physiology review"):"")+(D?"<p>"+u.pearl+"</p>":"<p>"+Yu(u)+"</p>")+(l&&!D?'<div class="f-msg">'+u.pearl+"</div>":"")+(u.fold&&l?'<p class="f-sub">Here the edge can fold when the blade moves forward after a partial lift.</p>':"")+(t||D?Ke("begin",G,t?"primary":""):"")+(D?Ke("cases","Back to setup"):l?Ke("watch","Watch demonstration"):"")+(t?"":'<div class="f-actions">'+Ke("prev","Previous")+Ke("next","Next case")+"</div>")+(D&&u.id<=12&&u.id>=11?Ke("compare",u.id===11?"Compare recovery":"Compare lost view"):"")+(l&&(e||D)?Ke("refs","References"):""));let he=re("canvas"),we=Io(he),Me=Pr(he,u,Z=>we(Z,l),x.render),Pe=re("input"),B=re(".f-timer");function xe(){Me(l?Nh(u,D?g:ee):_i(u,is(u,{tool:"D grip",salad:!1}))),B&&(B.textContent=(g*Y.duration).toFixed(1)+" s",Pe.value=Math.round(g*120))}if(xe(),!t){let Z=re("select");Z.value=String(u.id),Z.onchange=j=>He(+j.target.value-1,D)}D&&(Pe.oninput=()=>{g=+Pe.value/120,f=!1,ue("play").textContent="Play",xe()},Ae(Z=>{f&&(g=Rn(g+Z*v/Y.duration),xe(),g>=1&&(f=!1,ue("play").textContent="Replay"))}))}function He(D,G=!1){r=(D+ui.length)%ui.length,le(),G&&(g=0,f=!0),ge(G?"watch":"case")}function Ce(D,G){let Y=re(".f-standard"),ee=re(".f-provider"),ae=re(".f-cameras"),he=re("[data-view=standard]"),we=re("[data-view=provider]"),Me=re("[name=place]"),Pe;function B(){Pe?.dispose(),Pe=null,ee.replaceChildren()}c=()=>{we.onclick=he.onclick=null,Me&&(Me.onchange=null),B()};function xe(j){P=j,he.setAttribute("aria-pressed",String(!j)),we.setAttribute("aria-pressed",String(j)),Y.hidden=j,ee.hidden=!j}function Z(){if(!P)return;Pe??=i(O);let j=Pe?.render(D,G());if(!j){B(),xe(!1),ae.setAttribute("aria-live","polite"),ae.textContent="First-person view unavailable.";return}ee.firstChild!==j&&(j.setAttribute("aria-label",D?"Head-end view with the live scope monitor":"Head-end view of the patient and supports"),ee.replaceChildren(j))}return he.onclick=()=>xe(!1),we.onclick=()=>{xe(!0),Z()},Me&&(Me.value=O,Me.onchange=()=>{B(),O=Me.value,xe(!0),Z()}),xe(P),Z}function Ze(D,G=!1){return'<div class="f-cameras" role="group" aria-label="Camera view"><button type="button" data-view="standard">'+(G?"Side":"Scope")+'</button><button type="button" data-view="provider">First person</button>'+(G?'<select name="place" aria-label="Patient location">'+kf.map(([Y,ee])=>'<option value="'+Y+'">'+ee+"</option>").join("")+"</select>":"")+'</div><div class="f-standard">'+D+'</div><div class="f-provider" hidden></div>'}function Oe(){let D=(he,we,Me)=>"<label>"+we+'<input name="'+he+'" type="range" min="0" max="100" step="5" value="'+Math.round(Me*100)+'"></label>';be.innerHTML=ed(Ze('<canvas width="900" height="500" aria-label="Supine adult, adjustable support at torso and head"></canvas>',!0),'<div class="f-ramp-copy"><h2>Ramp the patient</h2><p>'+(l?"Raise the torso about 20\u201330\xB0 when feasible. Align the ear and sternal notch with the face toward the ceiling.":"Adjust both supports for this adult.")+"</p></div>"+(u.event==="pulse"&&!C?'<p class="f-sub">Positioning and equipment checks precede the simulated arrest. Compressions begin during the scope exercise.</p>':"")+'<div class="f-supports">'+D("torso","Upper torso",b)+D("head","Head support",A)+'</div><div class="f-msg" role="status"></div><div class="f-actions">'+Ke("accept","Check position","primary")+Ke("cases","Back to calls")+"</div>","f-ramp");let G=re("canvas").getContext("2d"),Y=re("[role=status]"),ee=Ce(null,()=>({ramping:!0,torso:b,head:A,jaw:0}));function ae(){b=+re("[name=torso]").value/100,A=+re("[name=head]").value/100,$o(G,{torso:b,head:A,learning:l}),ee(),Y.textContent=l?b>=.95&&A>=.95?"The landmarks are level.":b<.95?"The torso still needs support.":"The ear is still below the notch.":""}for(let he of be.querySelectorAll("input"))he.oninput=ae;ae()}function U(){let D=M;be.innerHTML=ed(Ze(jh),'<div class="f-context">'+ls("Call "+Nr(u)+" / Mac / "+Bs(D.tool)+(u.event==="pulse"?" during CPR":""))+'<span class="f-suction" hidden></span></div><h2></h2><div role="status" class="f-msg"></div><div class="f-actions" role="group" aria-label="Blade and tube controls">'+Ke("left","Blade left")+Ke("advance","Advance blade")+Ke("right","Blade right")+Ke("back","Ease back")+Ke("lift","Lift up & away")+Ke("rock","Rock back")+Ke("rim","Identify rim")+Ke("pass","Introduce tip")+Ke("reshape","Withdraw & reshape")+Ke("release","Release stylet")+Ke("sweep","Suction sweep")+Ke("salad","SALAD")+Ke("verify","Check placement","primary")+Ke("reset","Stop and reoxygenate")+'</div><p class="f-sub f-keys">Arrow keys move the blade or tip. L lifts. S suctions. Space advances the delivery aid.</p>',"f-live");let G=re("canvas"),Y=Io(G),ee=[],ae="";_.has(D)||_.set(D,qf(_i(u,D)));let he=_.get(D),we=he.frame,Me=Pr(G,u,ce=>{ee=ce,Y(ce,l)},x.render),Pe=re(".f-body .f-msg"),B=re(".f-body h2"),xe=re(".f-suction"),Z=Ce(G,()=>({...we,torso:b,head:A,blade:Ho(we)}));function j(){let ce=D.delivery===4,ve=D.delivery>0,Ge=D.wet>.32,nt=F(D),lt=nt<1,We=D.salad?"SALAD on":D.sweep>0?"Suctioning":"";xe.textContent!==We&&(xe.hidden=!We,xe.textContent=We);let it=lt?l?"Use the scissor grip before inserting the blade.":"":l?D.note&&!D.loss&&!Ge?D.note:au(u,D):D.note&&D.faults.includes(D.note)?"Action stopped. Reassess.":"";it!==Pe.textContent&&(Pe.textContent=it,Pe.classList.toggle("f-warn",!!D.note||Ge));let Mt=l?lt?"advance":ou(u,D):"",on=[lt,N,P,D.depth,D.offset,D.aim,D.lift,D.delivery,D.identified,D.loss,D.salad,Ge,D.released,D.resolved,Mt].join("-");if(on===ae)return;ae=on,B.textContent=ce?"Placement unconfirmed":l?Ge?"View obscured":D.loss?"Landmarks lost":ve?D.guide&&D.delivery<3?"Bougie tip":"Tube delivery":D.depth<3?"Mouth view":"Scope view":D.depth<3?"Mouth view":"Scope view";let dt={back:!ce,advance:!ve,left:!ce&&D.delivery<2,right:!ce&&D.delivery<2,rim:!ve&&!D.identified,lift:!ve,rock:!ve,pass:!ce,reshape:!D.guide&&D.delivery===1,release:!D.guide&&D.delivery===2&&!D.released,verify:ce,sweep:!ce,salad:!ce,reset:!ce};for(let[_t,jt]of Object.entries(dt))ue(_t).hidden=!jt;if(o&&(ue("reset").textContent="Stop and ventilate",ue("verify").textContent="Connect and reassess",lt))for(let _t of["back","left","right","rim","lift","rock","pass","sweep","salad"])ue(_t).hidden=!0;if(C){if(lt)for(let _t of["back","left","right","rim","lift","rock","pass","sweep","salad"])ue(_t).hidden=!0;ue("salad").hidden=!0,D.guide||(ue("release").textContent="Loosen stylet"),C.parked&&(ue("sweep").hidden=!0),ue("reset").textContent="Stop and reassess"}ue("advance").textContent=lt?N===null?"Open mouth":"Opening\u2026":"Advance blade",ue("advance").disabled=lt&&N!==null,ue("left").textContent=ve?"Tip left":"Blade left",ue("right").textContent=ve?"Tip right":"Blade right",ue("back").textContent=ve?D.guide?D.delivery>2?"Withdraw both":"Withdraw bougie":"Withdraw tube":"Ease back",ue("salad").setAttribute("aria-pressed",String(D.salad)),ue("salad").textContent=D.salad?"SALAD on":"SALAD off",ue("pass").textContent=D.guide?["Introduce bougie","Pass bougie","Tube over bougie","Advance tube"][D.delivery]||"Pass":"Bring in tube",!D.guide&&ve&&(ue("pass").textContent="Advance tube");for(let _t of be.querySelectorAll(".f-actions button,[data-act=verify]"))_t.classList.toggle("primary",l&&_t.dataset.act===Mt)}G.onclick=ce=>{if(P||D.delivery||D.depth<3)return;let ve=G.getBoundingClientRect(),Ge=(ce.clientX-ve.left)*900/ve.width,nt=(ce.clientY-ve.top)*600/ve.height,lt=ee.some(([We,it,Mt,on])=>We==="epiglottis"&&(Math.hypot(Ge-it,nt-Mt)<=on||((Ge-it-133)/216)**2+((nt-Mt-12)/68)**2<=1));fi(u,D,lt?"rim":"wrong"),j()},j(),Ae(ce=>{if(D.delivery!==4&&Rr(u,D,ce),o&&o.scope(ce,D,re(".f-context .f-tag")))return o.end(!1),ge("physiology");if(C){if(F(D)===1&&!C.led)return H("lead");if(D.wet>.32&&!C.cleared&&!C.parked)return H("fluid")}he.move(_i(u,D),ce,Q);let ve=F(D);we.jaw=ve*ve*(3-2*ve),Me(we),Z(),j()})}function L(){let D=y>=3;if(be.innerHTML='<div class="f-controls f-center">'+ls("Placement check "+(y+1)+" / "+Qs.length)+"<h2>"+(D?"Waveform capnography":"Placement unconfirmed")+"</h2>"+(D?'<canvas width="900" height="248" style="width:100%" aria-label="'+(w?"Flat trace without sustained exhaled carbon dioxide":"Sustained exhaled carbon dioxide over consecutive breaths")+'"></canvas>':"<p>Seeing the tube enter the opening does not confirm placement.</p>")+(l?"<p>"+Qs[y][1]+"</p>":"")+'<div role="status" class="f-msg">'+["",M.guide?"Bougie removed.":"Stylet removed.","Seal checked.","","Sustained exhaled CO\u2082 observed.","Both sides of the chest rise.","Breath sounds are present on both sides."][y]+"</div>"+Ke("confirm",!y&&M.guide?"Remove bougie":Qs[y][0],l&&y!==3?"primary":"")+(y===3?Ke("reject","No sustained CO\u2082. Reassess"):"")+"</div>",D){let G=0,Y=re("canvas").getContext("2d");td(Y,!w,G),Q||Ae(ee=>{G+=ee,td(Y,!w,G)})}}function K(){let D=re("[name=edge]"),G=re(".f-edge p"),Y=re(".f-edge canvas"),ee=Pr(Y,u,null,x.render);function ae(){let he=+D.value/100,we=lu(u,he);ee(we);let Me=we.fold>=.8?"View lost. Tissue fills the lens.":he<.4?we.fold<.05?"Partial lift. The curved rim is visible.":"The blade advances. The free edge starts to roll under.":he<.64?"The blade draws back. The free edge returns.":he<.76?"The blade returns to the pocket above the edge.":he<.98?"The blade lifts without advancing.":"The opening is visible again.";G.textContent=Me,D.setAttribute("aria-valuetext",Me),Y.setAttribute("aria-label",Me)}D.oninput=ae;for(let he of be.querySelectorAll("[data-edge]"))he.onclick=()=>{D.value=he.dataset.edge,ae()};ae()}function me(){if(be.innerHTML='<div class="f-center f-controls">'+ls("Call "+Nr(u))+"<h2>"+(l?u.title:"Call complete")+"</h2>"+(l?"<p>"+u.pearl+"</p>":"")+"<p>Tube secured after placement checks. T1 started and reassessed against the exercise limits.</p>"+(C?Kh(C):"")+(l&&u.fold?'<div class="f-edge"><div class="f-tag">Demonstration</div>'+jh+'<p></p><input name="edge" type="range" min="0" max="100" value="20" aria-label="Partial lift through loss and recovery"><div class="f-actions"><button data-edge="0">Partial lift</button><button data-edge="20">Edge rolls</button><button data-edge="40">View lost</button><button data-edge="100">View restored</button></div></div>':l?'<div class="f-pair"><div><canvas width="600" height="400"></canvas><p>Initial exposure</p></div><div><canvas width="600" height="400"></canvas><p>Review the approach</p></div></div>':"")+'<div class="f-sub">'+Bs(M.tool)+" used in "+(M.restarts+1)+" attempt"+(M.restarts?"s":"")+".</div>"+(l&&M.faults.length?"<b>Points to review</b>"+M.faults.map(D=>'<p class="f-msg">'+D+"</p>").join(""):"")+(t?Ke("finish","Return to patient","primary"):Ke("next","Next case","primary")+(l?Ke("watch","Review demonstration"):"")+Ke("cases","Choose a case"))+"</div>",l&&u.fold)return K();be.querySelectorAll(".f-pair canvas").forEach((D,G)=>Pr(D,u,null,x.render)(Nh(u,G?Lr(u).example:Lr(u).exposure)))}function H(D){C.step=D,C.notice="",ge("procedure")}function k(D=!1){D?(_.delete(M),fi(u,M,"reset"),C.flat&&(M.checkpoint=1)):M=is(u,T),Object.assign(C,{led:!1,parked:!1,cleared:!1,flat:!1,guide:M.guide}),C.attempts++,M.salad=!1,M.suction=0,M.note="",N=null,y=0,w=!1,ge("scope")}function ie(D){let G=C;if(G.pumping)return;let Y=G.step,ee=Vu(G,D);switch(Y==="fluid"&&G.cleared&&fi(u,M,"sweep"),Y==="returning"&&G.parked&&(M.sweep=0,M.salad=!0),ee){case"Ramp":return ge("ramp");case"Kit":return ge("kit");case"Breath":G.mask.leak=!G.repaired,G.pumping=!0,G.breathTime=0;break;case"Scope":return k();case"Resume":return ge("scope");case"Stop":return H("rescue");case"Rescue":return G.arrest||G.attempts>=2?H("failed"):(G.repeat=!0,G.seconds=0,G.mask.seal=!1,G.mask.leak=!1,H("open"));case"Retry":return k(!0);case"End":return ge("rescueEnd");case"Confirmed":return G.flat||M.delivery!==4?void 0:(y=Qs.length,ge("confirmed"));case"Summary":return ge("summary")}ge("procedure")}function $(){if(!p&&a==="case")return e?fe():(E=a,ge("references"));p=!p,_e()}function se(D){if(D==="learn"||D==="clinical"){l=D==="learn",!l&&a==="watch"&&(f=!1,a="case"),_e();return}if(D==="menu"||D==="resume")return $();if(D==="exit")return fe();if(!(p&&D!=="restart"&&D!=="cases")){if(s&&a==="case"&&D==="physiology"&&u.event!=="pulse")return le(),o=s(u),ge("physiology");if(D==="restart"&&o)return p=!1,le(),o=s(u),ge("physiology");if(!t&&a==="case"&&D==="procedure"||D==="restart"&&C)return p=!1,le(),C=Bu(u),T.salad=C.spill,P=!0,H("plan");if(a==="procedure"&&D.startsWith("do-"))return ie(D.slice(3));if(D==="cases"||D==="restart"||D==="begin")return p=!1,le(),ge(D==="cases"?"case":"ramp");if(D==="next"||D==="prev")return He(r+(D==="next"?1:-1),a==="watch");if(D==="compare")return He(r===10?11:10,!0);if(D==="refs")return E=a,ge("references");if(D==="return")return ge(E);if(D==="watch"&&l)return g=0,f=!0,ge("watch");if(D==="play"){g>=1&&(g=0),f=!f,ue(D).textContent=f?"Pause replay":"Play";return}if(D==="speed"){v=v===1?.5:v===.5?.25:1,ue(D).textContent=v+"\xD7 speed";return}if(D==="accept"){if(b>=.95&&A>=.95)return C&&C.step==="monitor"?H("effort"):ge("kit");re(".f-body [role=status]").textContent=l?"The ear is still below the sternal notch. Reassess both supports.":"Position check failed.";return}if(D==="gear")return ge("kit");if(D==="enter"&&a==="ready"&&S.ready&&T.ready&&A>=.95&&b>=.95)return C?H(C.arrest?"crash":"bp"):(N=null,M=is(u,T),ge("scope"));if(a==="scope"){if(o&&(D==="reset"||D==="verify"&&M.delivery===4))return o.end(D==="verify"),ge("physiology");if(o&&F(M)<1&&D!=="advance"||C&&D==="reset"&&M.delivery===4)return;if(D==="verify"&&M.delivery===4)return y=0,w=u.flatTrace&&!M.checkpoint,C?(C.flat=w,H("cuff")):ge("check");if(D==="advance"&&F(M)<1){N??=M.time;return}if(C&&D==="reset")return H("rescue");if(C&&!C.led)return;if(D==="reset"&&(N=null,_.delete(M)),M.delivery<4&&fi(u,M,D),C&&u.id===11&&M.lift===2&&!C.repeat)return H("decline");M.depth&&(N=-1);return}if(a==="check"){if(D==="reject"&&y===3){if(!w){re(".f-body [role=status]").textContent=l?"The trace persists over consecutive breaths. Check the waveform again.":"Check the waveform again.";return}return N=null,_.delete(M),fi(u,M,"reset"),M.checkpoint=1,M.note="No sustained CO\u2082. Crew called for help, removed the unconfirmed tube, restored oxygenation and checked the circuit. Begin a new attempt.",M.faults.push("A flat trace cannot be cleared by the appearance of the tube."),ge("scope")}if(D==="confirm"){if(y===3&&w){re(".f-body [role=status]").textContent=l?"No sustained exhaled CO\u2082. Placement is unconfirmed. Stop and reassess.":"Placement is unconfirmed.";return}y++,ge(y===Qs.length?"confirmed":"check")}return}if(D==="connect"&&a==="confirmed")return ge("start");if(t&&D==="finish"&&a==="summary"&&M?.delivery===4&&S.started&&y===Qs.length&&!w)return fe({finished:!0,success:!0,confirmed:!0,secured:!0,mode:"field",attempts:M.restarts+1,stops:M.stops,recovered:M.stops,tool:M.tool,caseId:u.id,vent:"Hamilton T1"})}}return V(n,"click",D=>{let G=D.target.closest("[data-act]");G&&!G.disabled&&!G.hidden&&se(G.dataset.act)}),V(n,"cancel",D=>{D.preventDefault(),$()}),V(n,"keydown",D=>{if(D.ctrlKey||D.metaKey||D.altKey||D.target.matches("input,select"))return;if(D.key==="Escape"&&n.tagName!=="DIALOG"){D.preventDefault(),$();return}if(a!=="scope"||p||D.repeat||D.key===" "&&D.target.closest("button"))return;let G={ArrowUp:"advance",ArrowDown:"back",ArrowLeft:"left",ArrowRight:"right",l:"lift",s:"sweep"," ":"pass"}[D.key];G&&ue(G)&&!ue(G).hidden&&(D.preventDefault(),se(G))}),le(),_e(),ye}export{V4 as mountField};
