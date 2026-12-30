import * as T from 'three';

const { PI, sin, cos, sqrt, max, min } = Math;
const clamp = x => max(0, min(1, x));
const up = new T.Vector3(0, 1, 0);
const skins = [0xc8774c, 0x874837, 0xffbc85, 0xa66148, 0xf7a16d, 0x71382a];
let template;

// All parts use one draw call per athlete. Each vertex follows just one bone.
// Share every buffer except the uniform colours across the entire lineup.
function sculpt() {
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
    for (let j = 0; j < rings.length; j++) {
      const [y, rx, rz, offset = 0] = rings[j];
      for (let k = 0; k <= n; k++) {
        const a = patch ? patch[0] + (k / n - .5) * patch[1] : 2 * PI * k / n;
        const i = paint.length;
        if (patch) vertex(b, white, rx*sin(a), y, offset + rz*cos(a), .02 + patch[2]*.5 + k/n*.46, .04 + .92*j/(rings.length-1));
        else vertex(b, c, rx*sin(a), y, offset + rz*cos(a));
        if (k && j) indices.push(i-n-2, i-n-1, i, i-n-2, i, i-1);
      }
    }
  }
  function oval(b, c, x, y, z, w, h, d, angle = 0, n = 10) {
    const g = new T.SphereGeometry(1, n, Math.ceil(n*.62));
    g.scale(w,h,d).rotateZ(angle).translate(x,y,z);
    const i = paint.length, a = g.attributes.position.array;
    for (let j=0; j<a.length; j+=3) vertex(b,c,a[j],a[j+1],a[j+2]);
    for (const q of g.index.array) indices.push(q+i);
  }
  // Belt, piped jersey and neckline.
  oval(0,'pants',0,.01,0,.321,.184,.225);
  loft(0,'shirt',[[.065,.294,.205],[.19,.292,.202],[.43,.365,.236],[.6,.39,.218],[.68,.342,.19],[.73,.17,.15],[.73,0,0]],20);
  loft(0,'cap',[[.03,.321,.228],[.105,.318,.222]],20);
  oval(0,cream,0,.067,.226,.064,.034,.015);
  loft(0,'trim',[[.695,.235,.182],[.745,.197,.164],[.746,0,0]]);
  loft(0,'skin',[[.71,.157,.14],[.9,.147,.126]]);
  for (let i=0;i<2;i++) loft(0,white,[[.187,.307,.216],[.298,.344,.235],[.41,.377,.248],[.52,.391,.239],[.63,.39,.23]],14,[i*PI,1.56,i]);

  // Oversized head, cheek planes, ears, brows and eye black.
  loft(1,'skin',[[-.312,.08,.1,.067],[-.284,.22,.21,.063],[-.19,.314,.298,.038],[-.044,.373,.353],[.128,.382,.36],[.29,.299,.28],[.35,0,0]],22);
  oval(1,'hair',0,.026,-.182,.377,.26,.227,0,16);
  oval(1,'skin',0,-.082,.341,.074,.06,.053);
  oval(1,dark,0,-.184,.334,.088,.012,.008,.073);
  for (const s of [-1,1]) {
    oval(1,'skin',s*.367,-.029,-.03,.074,.107,.073);
    oval(1,'hair',s*.34,.058,.052,.03,.12,.077);
    oval(1,cream,s*.139,.01,.318,.081,.083,.035);
    oval(1,dark,s*.121,.005,.352,.039,.061,.017);
    oval(1,white,s*.109,.031,.366,.012,.016,.009,0,6);
    oval(1,dark,s*.143,.085,.335,.118,.029,.026,s*.276);
    oval(1,dark,s*.17,-.092,.323,.073,.017,.013,s*-.14);
  }
  // Contrasting visor sandwich, cap button and crest.
  loft(1,'cap',[[.128,.409,.404],[.222,.417,.41],[.314,.388,.391],[.414,.276,.288],[.456,.11,.116],[.463,0,0]],24);
  loft(1,'trim',[[.125,.409,.406],[.152,.414,.407]],24);
  oval(1,'trim',0,.46,0,.062,.03,.062);
  oval(1,'trim',0,.132,.325,.405,.029,.302,0,20);
  oval(1,'cap',0,.151,.323,.415,.034,.301,0,20);
  loft(1,white,[[.175,.419,.415],[.226,.425,.418],[.277,.411,.408],[.328,.383,.391],[.379,.328,.339]],12,[0,.625,0]);

  // Both sets of thigh, shin, boot, upper arm, forearm and hand.
  for (const b of [2,8]) {
    oval(b,'pants',0,.416,0,.164,.71,.173);
    loft(b,'trim',[[.81,.142,.147],[.875,.135,.142]]);
    oval(b+1,'cap',0,.49,0,.112,.64,.114);
    loft(b+1,'trim',[[.3,.115,.117],[.41,.117,.119],[.46,.117,.12]]);
    oval(b+2,'cap',0,-.024,.064,.144,.113,.239);
    oval(b+2,dark,0,-.102,.064,.146,.047,.237);
    oval(b+2,'trim',0,.037,.13,.126,.028,.087);
    oval(b+3,'shirt',0,.31,0,.17,.746,.17);
    loft(b+3,'trim',[[.61,.168,.168],[.77,.145,.145]]);
    oval(b+3,'skin',0,.947,0,.117,.294,.117);
    oval(b+4,'skin',0,.39,0,.117,.677,.117);
    loft(b+4,'cap',[[.65,.11,.11],[.95,.106,.106]]);
    loft(b+4,'trim',[[.72,.113,.113],[.8,.112,.112]]);
    oval(b+5,cream,0,0,0,.128,.125,.126);
    oval(b+5,'trim',0,.026,.033,.123,.088,.104);
  }

  // Cork grip, maple barrel and a stitched leather catching mitt.
  loft(14,0xffce83,[[-.23,0,0],[-.23,.069,.069],[-.196,.069,.069],[-.184,.042,.042],[.44,.049,.049],[.86,.095,.095],[1.34,.095,.095],[1.38,.077,.077],[1.383,0,0]]);
  loft(14,dark,[[-.179,.046,.046],[.283,.052,.052]]);
  loft(14,'trim',[[.29,.055,.055],[.336,.055,.055]]);
  loft(14,brown,[[.91,.097,.097],[.953,.097,.097]]);
  oval(15,brown,0,.035,.036,.217,.21,.142);
  oval(15,0x6a3420,0,.043,.115,.178,.166,.083);
  for (let i=-2;i<=2;i++) {
    oval(15,brown,i*.094,.184-.023*i*i,.061,.066,.157,.095,-i*.35);
    oval(15,0xf9b452,i*.115,.246-.023*i*i,.122,.038,.025,.027,0,6);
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

export function player(index=0) {
  template ??= sculpt();
  const { geometry: source, paint } = template;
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
  const bones = Array.from({length:16},()=>new T.Bone());
  mesh.add(...bones);
  mesh.bind(new T.Skeleton(bones));
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0,1.25,0),3.2);
  const [body,head] = bones, bat = bones[14], mitt = bones[15];
  root.release = bones[7].position;

  let previous;
  root.kit = (uniform,logo,number) => {
    const keys = [uniform.shirt,uniform.cap,uniform.pants,uniform.trim,uniform.ink,logo,number];
    if (previous && keys.every((v,i)=>v===previous[i])) return;
    previous = keys;
    const palette = { ...uniform, skin:skins[index%skins.length], hair:[0x271826,0x191424,0x63371e][index%3] };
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
    ctx.fillRect(240,0,32,256);
    ctx.lineWidth = 17;
    ctx.lineJoin = 'round';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 174px "Arial Black", Arial, sans-serif';
    const ink = new T.Color(uniform.ink);
    ctx.strokeStyle = ink.r + ink.g + ink.b > 1.2 ? '#0f1527' : '#fff';
    ctx.fillStyle = uniform.ink;
    for (let side=0;side<2;side++) {
      const x = side*256 + 128;
      if (!side && logo?.width && logo.height) {
        const s = 210 / max(logo.width,logo.height);
        ctx.drawImage(logo,x-logo.width*s/2,128-logo.height*s/2,logo.width*s,logo.height*s);
      } else {
        ctx.strokeText(String(number),x,139,193);
        ctx.fillText(String(number),x,139,193);
      }
    }
    map.needsUpdate = true;
  };

  // Solve two segments in root space. Each pole specifies which way an elbow
  // or knee should bend, leaving the hands fixed on the rotating handle.
  const dir = new T.Vector3(), pole = new T.Vector3(), mid = new T.Vector3();
  const start = new T.Vector3(), grip = new T.Vector3(), axis = new T.Vector3();
  function segment(b,a,z) {
    dir.subVectors(z,a);
    b.position.copy(a);
    b.scale.y = dir.length();
    b.quaternion.setFromUnitVectors(up,dir.normalize());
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
    const p = clamp(progress), batting = action==='bat', pitching = action==='pitch', running = action==='run';
    const bob = sin(seconds*3+index)*.018, stride = sin(seconds*16), step = cos(seconds*16);
    const swing = clamp((p-.2)/.6), wind = sin(PI*clamp(p/.6)), toss = clamp((p-.48)/.32);
    let yaw = 0, tilt = .21, height = .875+bob, shift = 0;
    if (batting) {
      yaw = 1.18 + 1.71*swing;
      tilt = .14;
      height = .919+bob - .057*sin(PI*p);
      shift = .106*(swing-.5);
      const a = (swing-.5)*4.42-.055;
      grip.set(.28+.165*cos(a),1.01+.59*(1-sin(swing*PI))+bob,-.4*sin(a));
      axis.set(cos(a),.05+1.58*(1-sin(swing*PI)),-sin(a)).normalize();
      bat.position.copy(grip);
      bat.quaternion.setFromUnitVectors(up,axis);
    } else if (pitching) {
      yaw = -.88*wind+.59*toss;
      tilt = -.18*wind+.57*toss;
      height = .986-.112*toss;
      shift = .26*toss-.09*wind;
    } else if (running) {
      yaw = .25*stride; tilt=.31; height=.906+.088*stride*stride;
    }
    body.position.set(0,height,shift);
    body.rotation.set(tilt,yaw,running?.073*stride:0,'YXZ');
    head.position.set(0,1.035,.045).applyQuaternion(body.quaternion).add(body.position);
    head.rotation.set(batting?.075:.028,batting?2.635+.18*swing:yaw*.25,batting?-.06:0,'YXZ');
    bat.scale.setScalar(batting?1:0);
    mitt.scale.setScalar(pitching || action==='field'?1:0);

    for (const s of [-1,1]) {
      const b = s<0?2:8;
      const shoe = bones[b+2], hand = bones[b+5];
      shoe.rotation.set(0,s*.17,0);
      shoe.position.set(s*.384,.15,0);
      if (batting) {
        shoe.position.set(.042,.15,-s*.459);
        shoe.rotation.y = PI/2 + s*.25;
      } else if (running) {
        shoe.position.set(s*.177,.151+.277*max(0,-s*step),s*.483*stride);
        shoe.rotation.x = max(0,-s*step)*.73;
      } else if (pitching) {
        if (s===1) shoe.position.set(.176,.15+wind*.48,.31*wind+.52*toss);
        else shoe.position.set(-.18,.15+.209*toss,-.14-.26*toss);
      }
      start.set(s*.165,0,0).applyQuaternion(body.quaternion).add(body.position);
      pole.set(s*.347,0,1).applyQuaternion(body.quaternion);
      limb(b,start,shoe.position,.437);
      start.set(s*.343,.578,0).applyQuaternion(body.quaternion).add(body.position);
      if (batting) {
        hand.position.copy(grip).addScaledVector(axis,-s*.098);
      } else if (pitching && s<0) {
        const reach = clamp((p-.38)/.34), finish = clamp((p-.72)/.28);
        hand.position.set(-.135-.315*reach+.739*finish,1.545+.555*reach-.982*finish,.484-.955*sin(PI*reach)+.036*reach+.134*finish);
      } else if (pitching) {
        hand.position.set(.189+.34*wind,1.524-.569*toss,.485+.16*wind-.458*toss);
      } else if (running) {
        hand.position.set(s*.392,1.21-.248*s*stride,.272-s*.485*stride);
      } else hand.position.set(s*.313,.91+bob,.614);
      pole.set(s*.72,-1,-.9).applyQuaternion(body.quaternion);
      limb(b+3,start,hand.position,.414);
      if (s===1) {
        mitt.position.copy(hand.position);
        mitt.rotation.set(pitching?-.19:2.364,0,-.31);
      }
    }
  };
  root.pose('field');
  return root;
}
