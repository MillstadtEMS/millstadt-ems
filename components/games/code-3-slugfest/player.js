import * as T from 'three';

const { PI, sin, cos, sqrt, max, min } = Math;
const clamp = x => max(0, min(1, x));
const up = new T.Vector3(0, 1, 0);
const skins = [0xc8774c, 0x874837, 0xffbc85, 0xa66148, 0xf7a16d, 0x71382a];
const templates = [];

// All parts use one draw call per athlete. Each vertex follows just one bone.
// Share every buffer except the uniform colours across the entire lineup.
function sculpt(distant) {
  const positions = [], indices = [], uvs = [], skin = [], weight = [], paint = [];
  const dark = 0x151728, brown = 0xa95829, cream = 0xfff8df, white = 0xffffff;
  function vertex(b, c, x, y, z, u = .5, v = .02) {
    positions.push(x, y, z);
    skin.push(b, 0, 0, 0);
    weight.push(1, 0, 0, 0);
    uvs.push(u, v);
    paint.push(c);
  }
  // Elliptical lathe. The decal sectors curve across the chest, back and crown.
  function loft(b, c, rings, n = 12, patch = null) {
    if (distant) n = Math.ceil(n*.48);
    for (let j = 0; j < rings.length; j++) {
      const [y, rx, rz, offset = 0] = rings[j];
      for (let k = 0; k <= n; k++) {
        const a = patch ? patch[0] + (k / n - .5) * patch[1] : 2 * PI * k / n;
        const i = paint.length;
        if (patch) vertex(b, white, rx*sin(a), y, offset + rz*cos(a), .02 + patch[2]*.57 + k/n*.39, .04 + .92*j/(rings.length-1));
        else vertex(b, c, rx*sin(a), y, offset + rz*cos(a));
        if (k && j) indices.push(i-n-2, i-n-1, i, i-n-2, i, i-1);
      }
    }
  }
  function oval(b, c, x, y, z, w, h, d, angle = 0, n = 10) {
    if (distant) {
      if (max(w,h,d)<.026) return;
      n = max(5, Math.round(n*.5));
    }
    const g = new T.SphereGeometry(1, n, Math.ceil(n*.62));
    g.scale(w,h,d).rotateZ(angle).translate(x,y,z);
    const i = paint.length, a = g.attributes.position.array;
    for (let j=0; j<a.length; j+=3) vertex(b,c,a[j],a[j+1],a[j+2]);
    for (const q of g.index.array) indices.push(q+i);
  }
  function line(b, c, a, z, radius = .006, n = 5) {
    if (distant && radius < .01) return;
    const u = new T.Vector3(...a), v = new T.Vector3(...z);
    const d = v.clone().sub(u), center = v.add(u).multiplyScalar(.5);
    const g = new T.CylinderGeometry(radius,radius,d.length(),n,1,true);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));
    g.translate(center.x,center.y,center.z);
    const i = paint.length, p = g.attributes.position.array;
    for (let j=0; j<p.length; j+=3) vertex(b,c,p[j],p[j+1],p[j+2]);
    for (const q of g.index.array) indices.push(q+i);
  }
  // Uniform from the hips up. Slightly asymmetric folds above the belt,
  // contrasting collar, button placket and shoulder piping.
  oval(0,'pants',0,-.057,-.013,.217,.152,.17,0,14);
  loft(0,'shirt',[[.05,.204,.148],[.102,.235,.16],[.122,.225,.161],[.144,.237,.155],
    [.219,.222,.147],[.318,.218,.141],[.453,.241,.15],[.552,.277,.164],[.62,.29,.151],
    [.676,.258,.127],[.712,.149,.118],[.735,.108,.097],[.742,0,0]],24);
  loft(0,'cap',[[.013,.221,.174],[.078,.219,.17]],20);
  oval(0,0xc7bcae,0,.046,.174,.041,.025,.006);
  oval(0,dark,0,.046,.18,.029,.015,.003);
  loft(0,'trim',[[.704,.157,.121],[.73,.124,.109],[.733,.098,.099]]);
  loft(0,'cap',[[.73,.132,.107],[.757,.102,.101]]);
  loft(0,'skin',[[.741,.1,.088],[.839,.093,.09],[.925,.107,.102]]);
  for (let i=0;i<2;i++) loft(0,white,[[.226,.229,.153],[.321,.228,.149],[.419,.242,.155],[.515,.277,.171],[.612,.292,.159]],18,[i*PI,1.68,i]);
  line(0,'trim',[0,.103,.163],[0,.23,.15],.004);
  line(0,'trim',[0,.604,.154],[0,.682,.13],.004);
  for (const y of [.153,.63]) oval(0,cream,0,y,.159,.01,.011,.004,0,6);
  for (const s of [-1,1]) {
    line(0,'trim',[s*.147,.708,.04],[s*.29,.638,.062],.009);
    line(0,'trim',[s*.143,.722,0],[s*.279,.661,.01],.008);
    line(0,'shirtLight',[s*.058,.104,.16],[s*.194,.171,.086],.005);
    line(0,'shirtDark',[s*.074,.204,-.149],[s*.186,.121,-.108],.005);
    line(0,'shirtLight',[s*.194,.245,.075],[s*.213,.17,.06],.004);
    for (const dir of [-1,1]) line(0,'pants',[s*.123,.002,dir*.147],[s*.124,.087,dir*.145],.014);
  }

  // Chin to brow, with a recessed temple and a projecting jaw. The face
  // points +Z; the neck is anchored just behind the ear.
  loft(1,'skin',[[-.177,.046,.067,.066],[-.157,.075,.097,.045],[-.124,.1,.11,.029],
    [-.072,.113,.123,.016],[-.042,.12,.129,.01],[.01,.121,.13,.003],[.056,.123,.141,.002],
    [.128,.094,.137],[.17,0,0]],22);
  oval(1,'hair',0,.006,-.069,.129,.13,.109,0,14);
  oval(1,'skin',0,-.041,.136,.017,.057,.023,-.043);
  oval(1,'skin',0,-.072,.153,.025,.015,.021);
  oval(1,'shadow',0,-.081,.147,.026,.006,.014);
  oval(1,'shadow',0,-.113,.139,.037,.005,.006,-.021);
  oval(1,'skin',0,-.128,.138,.034,.009,.005);
  for (const s of [-1,1]) {
    oval(1,'skin',s*.12,-.038,-.004,.023,.042,.026,-s*.227);
    oval(1,'shadow',s*.134,-.039,.003,.01,.024,.016);
    oval(1,'hair',s*.115,-.006,.032,.01,.043,.02);
    oval(1,cream,s*.048,-.019,.126,.024,.011,.008,s*.12);
    oval(1,dark,s*.045,-.02,.133,.009,.011,.004);
    oval(1,'hair',s*.05,-.001,.128,.037,.008,.008,s*.21);
    oval(1,0x352a28,s*.063,-.044,.121,.026,.007,.005,s*-.05);
    oval(1,'shadow',s*.045,-.117,.126,.018,.005,.004,s*-.31);
  }
  // Bill with separate underside, stitched crown panels and swappable ear guard.
  loft(1,'cap',[[.017,.14,.169,-.009],[.065,.146,.178,-.009],[.125,.137,.164,-.011],
    [.176,.107,.129,-.014],[.205,.059,.074,-.02],[.212,0,0]],24);
  loft(1,'trim',[[.016,.142,.171,-.009],[.026,.143,.172,-.009]],24);
  oval(1,'trim',0,.213,-.02,.016,.008,.016);
  oval(1,'cap',0,.026,.176,.145,.011,.095,0,20);
  oval(1,'trim',0,.021,.178,.143,.006,.095,0,20);
  loft(1,white,[[.04,.148,.179,-.009],[.068,.15,.182,-.009],[.096,.146,.178,-.009],
    [.124,.139,.169,-.011],[.152,.13,.154,-.014]],14,[0,.92,0]);
  for (const s of [-1,1]) {
    line(1,'seam',[s*.09,.035,.124],[s*.082,.124,.119],.0025);
    line(1,'seam',[s*.082,.124,.119],[s*.008,.214,-.015],.0025);
    // Helmet shell wraps the nape. Each earpiece has a small vent.
    oval(16,'cap',s*.123,-.031,0,.027,.09,.065);
    oval(16,dark,s*.148,-.045,.013,.005,.016,.016);
    oval(16,'seam',s*.143,-.011,.036,.004,.021,.007);
  }
  oval(16,'cap',0,.019,-.088,.138,.14,.106,0,16);
  oval(16,'seam',0,-.069,-.117,.102,.014,.053);
  // Femur, calf, boot, sleeve, forearm and glove. +Y is the long axis of
  // each segment. Joint overlaps keep the sleeves closed throughout a pitch.
  for (const b of [2,8]) {
    const s=b===2?-1:1;
    loft(b,'pants',[[-.149,.046,.084],[.006,.126,.156],[.24,.124,.142],[.515,.117,.125],
      [.74,.09,.105],[.818,.099,.103],[.872,.098,.091],[.921,.103,.111],[1.062,.094,.086],[1.148,0,0]],14);
    line(b,'trim',[s*.124,0,0],[s*.118,.515,0],.008);
    line(b,'trim',[s*.118,.515,0],[s*.096,.894,0],.008);
    loft(b+1,'pants',[[-.096,.089,.1],[.115,.101,.103],[.15,.091,.097],[.214,.102,.108],[.248,.089,.09],[.252,.078,.088]]);
    loft(b+1,'cap',[[.21,.081,.091],[.316,.088,.095],[.48,.082,.091],[.777,.058,.062],[.995,.054,.054]]);
    loft(b+1,'trim',[[.304,.089,.096],[.369,.09,.096]]);
    loft(b+1,'trim',[[.397,.088,.095],[.424,.087,.094]]);
    oval(b+2,'cap',0,-.011,.01,.079,.097,.112);
    oval(b+2,'cap',0,-.053,.102,.091,.071,.19);
    oval(b+2,'pants',0,-.097,.091,.092,.028,.204);
    oval(b+2,dark,0,-.116,.094,.093,.022,.204);
    for (const i of [-1,1]) {
      line(b+2,'trim',[i*.079,-.055,.045],[i*.084,-.074,.167],.009);
      for (const k of [-.041,.184]) oval(b+2,dark,i*.045,-.133,k,.016,.015,.022,0,6);
    }
    for (let j=0;j<4;j++) line(b+2,cream,[-.043,.046-j*.013,.066+j*.031],[.043,.041-j*.013,.072+j*.031],.005);
    loft(b+3,'shirt',[[-.22,0,0],[-.179,.076,.084],[.01,.111,.111],[.196,.117,.11],[.401,.098,.104],
      [.548,.104,.098],[.604,.101,.099],[.609,.066,.071]],12);
    loft(b+3,'trim',[[.477,.105,.104],[.555,.106,.104]]);
    loft(b+3,'shirtLight',[[.591,.104,.103],[.609,.102,.101]]);
    loft(b+3,'skin',[[.56,.082,.083],[.711,.081,.077],[.95,.062,.064],[1.083,.068,.065],[1.14,0,0]]);
    loft(b+4,'skin',[[-.11,.054,.064],[.021,.067,.068],[.237,.078,.084],[.43,.072,.068],[.71,.047,.048],[1,.043,.046]]);
    loft(b+4,'cap',[[.622,.062,.061],[.86,.057,.055]]);
    loft(b+4,'trim',[[.683,.062,.062],[.737,.062,.061]]);
    oval(b+5,'skin',0,0,0,.067,.076,.069);
    for (let j=0;j<4;j++) oval(b+5,'skin',(j-1.5)*.027,.037,.038,.017,.04,.035,.07,6);
    oval(b+5,'skin',s*.042,.013,.036,.026,.058,.042,.63*s);
    const glove = b===2 ? 17:18;
    oval(glove,cream,0,0,0,.073,.082,.072);
    oval(glove,'cap',0,-.005,.027,.074,.06,.054);
    for (let j=0;j<4;j++) oval(glove,cream,(j-1.5)*.028,.037,.038,.018,.042,.035,.07,6);
    oval(glove,'trim',s*.045,.013,.036,.029,.06,.043,.63*s);
  }

  // Maple bat with tapered barrel, grip tape and flared knob.
  loft(14,0xf3bd72,[[-.21,0,0],[-.209,.044,.044],[-.181,.044,.044],[-.17,.023,.023],
    [.44,.026,.026],[.873,.056,.056],[1.098,.056,.056],[1.12,.048,.048],[1.123,0,0]]);
  loft(14,dark,[[-.171,.028,.028],[.25,.029,.029]]);
  for (let j=0;j<8;j++) loft(14,0x4b4050,[[j*.045-.142,.03,.03],[j*.045-.137,.03,.03]],8);
  loft(14,'trim',[[.253,.03,.03],[.289,.031,.031]]);
  loft(14,brown,[[.874,.059,.059],[.89,.059,.059]]);
  // Catching mitt, laced fingers, thumb and open web.
  oval(15,0x783618,0,.018,.036,.14,.145,.111);
  oval(15,0x4a2115,0,.061,.106,.12,.113,.046);
  oval(15,brown,-.124,.108,.075,.049,.132,.061,.61);
  for (let i=0;i<4;i++) {
    const x=.061*i-.044,y=.225-i*.013;
    oval(15,brown,x,.128-i*.009,.066,.042,.146-i*.006,.061,.198-i*.203);
    line(15,0x4f251b,[x-.033,y,.106],[x+.027,y-.015,.111],.011);
    line(15,0xe8ac65,[x-.013,y+.021,.101],[x-.009,y-.033,.122],.007);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4));
  geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return {geometry, paint};
}

export function player(index=0, distant=false) {
  const { geometry: source, paint } = templates[+distant] ??= sculpt(distant);
  const geometry = new T.BufferGeometry();
  for (const [name, attribute] of Object.entries(source.attributes)) geometry.setAttribute(name,attribute);
  geometry.setIndex(source.index);
  const colours = new T.BufferAttribute(new Float32Array(paint.length*3),3);
  geometry.setAttribute('color',colours);
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 256;
  const ctx = canvas.getContext('2d'), map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const mesh = new T.SkinnedMesh(geometry,new T.MeshLambertMaterial({vertexColors:true,map,alphaTest:.4}));
  const root = new T.Group();
  root.add(mesh);
  const bones = Array.from({length:19},()=>new T.Bone());
  mesh.add(...bones);
  mesh.bind(new T.Skeleton(bones));
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0,1.25,0),3.2);
  const [body,head] = bones, bat = bones[14], mitt = bones[15], helmet = bones[16];
  root.release = bones[7].position;

  let previous;
  root.kit = (uniform,logo,number) => {
    const w = logo?.naturalWidth ?? logo?.width;
    const h = logo?.naturalHeight ?? logo?.height;
    const keys = [uniform.shirt,uniform.cap,uniform.pants,uniform.trim,uniform.ink,logo,w,h,number];
    if (previous && keys.every((v,i)=>v===previous[i])) return;
    previous = keys;
    const palette = { ...uniform, skin:skins[index%skins.length], hair:[0x271826,0x191424,0x63371e][index%3] };
    palette.shadow = new T.Color(palette.skin).multiplyScalar(.35);
    palette.shirtDark = new T.Color(uniform.shirt).multiplyScalar(.74);
    palette.shirtLight = new T.Color(uniform.shirt).multiplyScalar(1.16);
    palette.seam = new T.Color(uniform.cap).lerp(new T.Color(0xffffff),.052);
    const cache = new Map();
    for (let i=0; i<paint.length; i++) {
      const k = paint[i];
      if (!cache.has(k)) cache.set(k,new T.Color(palette[k]??k));
      const c = cache.get(k);
      colours.setXYZ(i,c.r,c.g,c.b);
    }
    colours.needsUpdate = true;
    ctx.clearRect(0,0,512,256);
    // The white gutter is the shared texel for all non-decal surfaces.
    ctx.fillStyle = '#fff';
    ctx.fillRect(226,0,60,256);
    ctx.lineWidth = 17;
    ctx.lineJoin = 'round';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 174px "Arial Black", Arial, sans-serif';
    const ink = new T.Color(uniform.ink);
    ctx.strokeStyle = ink.r + ink.g + ink.b > 1.2 ? '#0f1527' : '#fff';
    ctx.fillStyle = uniform.ink;
    for (let side=0;side<2;side++) {
      const x = side*292 + 110;
      if (!side && w && h) {
        // Compensate for the cylindrical projection of the front patch.
        const s = min(182*1.33/w,222/h), width = w*s/1.33, height = h*s;
        ctx.save();ctx.fillStyle="#101a25";ctx.fillRect(x-98,12,196,232);ctx.restore()
        ctx.drawImage(logo,x-width/2,128-height/2,width,height);
      } else {
        ctx.strokeText(String(number),x,139,174);
        ctx.fillText(String(number),x,139,174);
      }
    }
    map.needsUpdate = true;
  };
  root.dispose = () => {
    root.removeFromParent();
    mesh.skeleton.dispose();
    geometry.dispose();
    mesh.material.dispose();
    map.dispose();
    previous = null;
    canvas.width = canvas.height = 1;
  };

  // Solve two segments in root space. Each pole specifies which way an elbow
  // or knee should bend, leaving the hands fixed on the rotating handle.
  const dir = new T.Vector3(), pole = new T.Vector3(), mid = new T.Vector3();
  const start = new T.Vector3(), grip = new T.Vector3(), axis = new T.Vector3();
  const lateral = new T.Vector3(), front = new T.Vector3(), basis = new T.Matrix4();
  function segment(b,a,z) {
    dir.subVectors(z,a);
    b.position.copy(a);
    b.scale.y = dir.length();
    if (b===bones[2] || b===bones[8]) {
      // Keep the piping on the outside of the thigh as the pelvis turns.
      front.set(0,0,-1).applyQuaternion(body.quaternion);
      lateral.crossVectors(dir.normalize(),front).normalize();
      front.crossVectors(lateral,dir).normalize();
      b.quaternion.setFromRotationMatrix(basis.makeBasis(lateral,dir,front));
    } else b.quaternion.setFromUnitVectors(up,dir.normalize());
  }
  function limb(b,a,z,length) {
    dir.subVectors(z,a);
    const depth = sqrt(max(.0005,length*length-dir.lengthSq()*.25));
    dir.normalize();
    pole.addScaledVector(dir,-pole.dot(dir)).normalize();
    mid.lerpVectors(a,z,.5).addScaledVector(pole,depth);
    segment(bones[b],a,mid);
    segment(bones[b+1],mid,z);
  }
  root.pose = (action,progress=0,seconds=0) => {
    const p = clamp(progress), batting = action==='bat', pitching = action==='pitch';
    const chasing = action==='chase', running = action==='run' || chasing, leading = action==='lead';
    const dive = action==='dive', climb = action==='climb', tackle = action==='tackle';
    const tumble = action==='tumble', brawl = action==='brawl', cheer = action==='cheer';
    const bob = sin(seconds*3+index)*.018, stride = sin(seconds*16), step = cos(seconds*16);
    const swing = .5-.5*cos(PI*clamp((p-.065)/.87)), wind = sin(PI*clamp(p/.6)), toss = .5-.5*cos(PI*clamp((p-.445)/.382));
    const reach = sin(p*PI/2), flurry = sin(progress*PI*2);
    const strideIn = clamp(p/.433), follow = clamp((p-.499)/.476);
    let yaw = 0, tilt = .391, height = 1.033+bob, shift = 0, nod = .028;
    if (batting) {
      yaw = 1.24 + 1.822*swing - .153*sin(strideIn*PI) + bob*2*(1-strideIn);
      tilt = .178+.115*sin(swing*PI);
      height = 1.129+bob - .079*sin(PI*p);
      shift = .247*(.48-swing);
      const a = (swing-.5)*4.42-.055;
      grip.set(.362+.208*cos(a)-.39*follow,1.045+.69*(1-sin(swing*PI))+bob,-.47*sin(a)-.094*follow);
      const barrel = a+follow*1.714+bob*6*(1-strideIn);
      axis.set(cos(barrel),.05+1.117*(1-sin(swing*PI))-.816*follow,-sin(barrel)).normalize();
      bat.position.copy(grip);
      bat.quaternion.setFromUnitVectors(up,axis);
    } else if (pitching) {
      yaw = -.988*wind+.56*toss;
      tilt = -.131*wind+.593*toss;
      height = 1.205-.168*toss+bob*.28;
      shift = .305*toss-.107*wind;
    } else if (running) {
      yaw = .269*stride; tilt=.323; height=1.059+.084*stride*stride;
    } else if (leading) {
      yaw = -.23+bob; tilt=.438; height=1.046+bob;
    } else if (dive) {
      tilt = .391+1.165*reach;
      height = 1.033+.34*sin(PI*p)-.544*p;
      nod = .03 + .41*reach;
    } else if (climb) {
      tilt = .09*flurry;
      nod = -.27*reach;
      height = 1.085+.119*reach;
    } else if (tackle) {
      tilt = .26 + .81*reach;
      height = 1.097-.347*reach;
      nod = .24*reach;
      yaw = -.3*reach;
    } else if (tumble) {
      // A backward somersault into a seated landing.
      tilt = .11-6.75*p;
      nod = tilt+.21*sin(p*PI);
      height = 1.07+.813*sin(PI*p)-.832*p*p;
    } else if (brawl) {
      height = 1.083+.054*flurry*flurry;
      tilt = .185;
      yaw = -.48*flurry;
    } else if (cheer) {
      height = 1.168+.057*sin(seconds*11);
      tilt = -.137;
      nod = -.2;
    }
    body.position.set(0,height,shift);
    body.rotation.set(tilt,yaw,running ? .073*stride : pitching ? -.143*wind : batting ? .079*sin(PI*p) : 0,'YXZ');
    head.position.set(0,.968,.064).applyQuaternion(body.quaternion).add(body.position);
    head.rotation.set(batting ? .083+.275*sin(PI*p) : nod,batting ? 2.628+.288*swing : yaw*.25,batting ? -.06 : 0,'YXZ');
    helmet.position.copy(head.position);
    helmet.quaternion.copy(head.quaternion);
    const offense = batting || action==='run' || leading || tumble || tackle;
    helmet.scale.setScalar(offense?1:0);
    bat.scale.setScalar(batting?1:0);
    mitt.scale.setScalar(pitching || action==='field' || dive || climb || chasing?1:0);

    for (const s of [-1,1]) {
      const b = s<0?2:8;
      const shoe = bones[b+2], hand = bones[b+5];
      shoe.rotation.set(0,s*.17,0);
      shoe.position.set(s*.384,.15,0);
      if (batting) {
        shoe.position.set(.035,.15+(s>0 ? .142*sin(PI*strideIn) : .107*swing),-s*.51-.127*(s>0?strideIn:0));
        shoe.rotation.y = PI/2 + s*.189+(s>0 ? .399*strideIn : .993*swing);
        if (s<0) shoe.rotation.x = .481*swing;
      } else if (running) {
        // The grounded shoe travels backwards. The recovering heel comes up
        // behind the hip, then drives forward as the knee rises.
        const recover = max(0,s*step), extension = s*stride;
        shoe.position.set(s*.134,.15+.179*extension**2+.484*recover*(1-.48*extension),.607*extension-.044);
        shoe.rotation.x = recover*.812-.279*extension;
      } else if (pitching) {
        if (s===1) shoe.position.set(.126,.15+wind*.608,.297*wind+.819*toss);
        else shoe.position.set(-.147,.15+.299*toss,-.207-.353*toss);
      } else if (dive) {
        shoe.position.set(s*.32,.15+(.51+s*.091)*reach+.28*sin(PI*p),-.956*reach);
        shoe.rotation.x = tilt;
      } else if (climb) {
        shoe.position.set(s*.27,.18+.46*max(0,s*flurry),.16+.21*max(0,s*flurry));
      } else if (tackle) {
        shoe.position.set(s*.26,.15+(s>0 ? .289 : 0)*reach,(s>0 ? -.845 : .299)*reach);
        shoe.rotation.x = s>0 ? .61*reach : 0;
      } else if (tumble) {
        shoe.position.set(s*.22,-.72+.41*sin(PI*p),.31).applyQuaternion(body.quaternion).add(body.position);
        shoe.position.lerp(grip.set(.23*s,.15,.81),clamp((p-.73)/.27));
        shoe.position.y = max(.15,shoe.position.y);
        shoe.rotation.x = tilt-.41*reach;
      } else if (cheer) {
        shoe.position.x = s*.223;
      } else if (brawl) {
        shoe.position.z = .23*s;
      }
      start.set(s*.11,0,0).applyQuaternion(body.quaternion).add(body.position);
      pole.set(s*.347,0,1).applyQuaternion(body.quaternion);
      limb(b,start,shoe.position,.548);
      start.set(s*.275,.582,0).applyQuaternion(body.quaternion).add(body.position);
      if (batting) {
        hand.position.copy(grip).addScaledVector(axis,-s*.074);
      } else if (pitching && s<0) {
        const cock = clamp((p-.325)/.395), finish = clamp((p-.72)/.28), pull = sin(PI*cock);
        hand.position.set(-.065-.385*cock-.392*pull+.739*finish-.198*wind,1.72+.38*cock-.863*finish+.148*wind-.312*sin(2*PI*cock),.436-.807*pull+.084*cock+.166*finish);
      } else if (pitching) {
        hand.position.set(.091+.179*wind+.382*toss,1.711-.454*toss+.131*wind,.451+.282*wind-.329*toss);
      } else if (running) {
        hand.position.set(s*.308,1.459-.284*s*stride,.324-s*.518*stride);
      } else if (dive) {
        hand.position.set(.32*s,.91+bob,.614).lerp(grip.set(.247*s,height+(s>0 ? .051 : -.17),s>0?1.449:1.109),reach);
      } else if (climb) {
        const lift = s>0?reach:.75*reach+.18*flurry;
        hand.position.set(.309*s,1.476+1.145*lift,.49-.264*lift);
      } else if (tackle) {
        hand.position.set(.454*s,1.04-.16*reach,.55+.55*reach);
      } else if (tumble) {
        hand.position.set(.44*s,.27,.44).applyQuaternion(body.quaternion).add(body.position);
      } else if (brawl) {
        const jab = max(0,s*flurry);
        hand.position.set(.287*s,1.637+.276*jab,.544+.51*jab);
      } else if (cheer) {
        hand.position.set(s*(.708+.067*sin(seconds*8)),height+1.201+.083*sin(seconds*11+s),.074);
      } else hand.position.set(s*.309,.997+bob,.687);
      if (batting) pole.set(.875*s,-1,s>0 ? .641 : -.471+.742*follow);
      else if (pitching && s<0) pole.set(-1.3,-.91+.75*sin(PI*clamp((p-.43)/.442)),-.47);
      else pole.set(s*.72,-1,-.9);
      pole.applyQuaternion(body.quaternion);
      limb(b+3,start,hand.position,.434);
      const glove = bones[s<0?17:18];
      glove.position.copy(hand.position);
      glove.scale.setScalar(offense?1:0);
      if (s===1) {
        mitt.position.copy(hand.position);
        mitt.rotation.set(pitching ? -.19 : dive ? 1.36 : climb ? -.17 : 2.364,0,climb ? -.04 : -.31);
      }
    }
  };
  root.pose('field');
  return root;
}
