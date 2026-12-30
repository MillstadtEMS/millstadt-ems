import * as T from 'three';
import { sew } from './uniform.js';

const { PI, sin, cos, sqrt, max, min } = Math;
const clamp = x => max(0, min(1, x));
const up = new T.Vector3(0, 1, 0);
const skins = [0xc8774c, 0x874837, 0xffbc85, 0xa66148, 0xf7a16d, 0x71382a];
const templates = [];

// One continuous, right-handed swing. Sample in normalized time so a replay
// and a live pitch always share the same wind-up, contact and follow-through.
// Columns are hand center, bat azimuth/elevation, torso yaw, pelvis yaw, hip shift.
const swingKeys = [
  [ .137, 1.795,  .526, -2.48,  .938, 1.21, 1.52,  .073],
  [ .126, 1.826,  .574, -2.37, 1.021, 1.11, 1.46,  .134],
  [ .166, 1.725,  .561, -2.02,  .826, 1.21, 1.69,  .084],
  [ .315, 1.376,  .362, -1.29,  .235, 1.64, 2.03, -.031],
  [ .497, 1.067,  .000,  .000, -.122, 2.19, 2.36, -.109],
  [ .502, 1.169, -.428, 1.213, -.054, 2.69, 2.58, -.153],
  [ .253, 1.463, -.676, 2.324,  .218, 3.01, 2.73, -.167],
  [-.086, 1.748, -.633, 3.343,  .482, 3.23, 2.81, -.154],
  [-.284, 1.879, -.512, 4.133,  .421, 3.31, 2.88, -.141],
];
function sampleSwing(p, target) {
  const end = swingKeys.length - 1, frame = p * end, i = Math.floor(frame);
  const t = frame-i, ease = t*t*(3-2*t);
  const a = swingKeys[max(0,i-1)], b = swingKeys[i];
  const c = swingKeys[min(end,i+1)], d = swingKeys[min(end,i+2)];
  for (let j=0; j<b.length; j++) {
    const v0 = i ? (c[j]-a[j])*.5 : 0;
    const v1 = i+1<end ? (d[j]-b[j])*.5 : 0;
    target[j] = b[j]+(c[j]-b[j])*ease + t*(1-t)*(v0*(1-t)-v1*t);
  }
}

// All parts use one draw call per athlete. The shirt blends chest and hips.
// Share every buffer except the uniform colours across the entire lineup.
function sculpt(distant) {
  const positions = [], indices = [], uvs = [], skin = [], weight = [], paint = [];
  const finish = [], joins = [];
  const dark = 0x151728, brown = 0xa95829, cream = 0xfff8df, white = 0xffffff;
  function vertex(b, c, x, y, z, u = .875, v = .15) {
    positions.push(x, y, z);
    const hip = b===0 ? clamp((.525-y)/.437) : 0;
    skin.push(b, 19, 0, 0);
    weight.push(1-hip, hip, 0, 0);
    uvs.push(u, v);
    paint.push(c);
    if (!distant) {
      // Most of the uniform is matte. Only lacquered wood, cleats, batting
      // gloves, skin and the helmet catch much of the sun or reflected sky.
      const shell = b===16 || (b===1 && (c==='cap' || c==='trim' || (c===white && y>0)));
      finish.push(shell ? .91 : b===14 ? .48 : b===4 || b===10 ? .26 :
        b===17 || b===18 ? .14 : c==='skin' ? .095 : .017);
    }
  }
  // Elliptical lathe. Keep the wrap seam at the side or behind the head.
  // Correct the horizontal UVs for the varying arc length of the chest.
  function loft(b, c, rings, n = 12, wrap = null) {
    if (distant) n = Math.ceil(n/4)*2;
    for (let j = 0; j < rings.length; j++) {
      const [y, rx, rz, offset = 0] = rings[j];
      if (!distant && rx && rz) joins.push([paint.length,paint.length+n]);
      for (let k = 0; k <= n; k++) {
        const a = 2 * PI * k/n - (wrap==='shirt' ? PI/2 : wrap==='cap' ? PI : 0);
        const i = paint.length;
        let x = rx*sin(a), z = offset + rz*cos(a), h = y;
        if (wrap==='shirt') {
          // Diagonal wrinkles fan from each side of the tucked waist.
          const gather=clamp((.35-y)/.206);
          h+=gather*(.013*sin(a*3+11*y)+.007*cos(a*5-7*y));
          const ripple=sin(9*a+7*y)*(.0018+.007*gather);
          x+=ripple*sin(a); z+=ripple*cos(a);
          vertex(b,white,x,h,z,(8+752*k/n+14*sin(2*a))/1024,1-(8+(.746-y)*542)/512);
        } else if (wrap==='cap') {
          const across=max(-1,min(1,a));
          vertex(b,white,x,h,z,(896+114*across)/1024,1-(8+(.212-y)*805)/512);
        } else if (wrap==='sleeve') {
          const pleat=.0035*sin(7*a+y*6);
          vertex(b,white,x+sin(a)*pleat,h,z+cos(a)*pleat,(1012-232*k/n)/1024,1-(186+(y+.28)*160)/512);
        } else if (wrap==='pants') {
          vertex(b,white,x,h,z,(8+752*k/n)/1024,1-(404+(y+.15)*76)/512);
        } else vertex(b,c,x,h,z);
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
  loft(0,white,[[.063,.208,.157],[.097,.233,.167],[.119,.235,.17],[.136,.222,.155],
    [.157,.241,.166],[.177,.238,.16],[.195,.226,.148],[.225,.231,.155],[.257,.222,.147],
    [.319,.22,.146],[.387,.235,.149],[.453,.251,.155],[.502,.269,.163],[.552,.28,.167],
    [.593,.291,.158],[.628,.294,.15],[.666,.274,.14],[.69,.242,.129],[.712,.171,.118],
    [.725,.134,.106],[.741,.093,.095]],40,'shirt');
  loft(0,'cap',[[.013,.222,.175],[.023,.225,.176],[.071,.224,.175],[.079,.218,.171]],24);
  oval(0,0xc7bcae,0,.046,.174,.041,.025,.006);
  oval(0,dark,0,.046,.18,.029,.015,.003);
  loft(0,'trim',[[.722,.142,.112],[.736,.131,.109],[.742,.119,.103]],20);
  loft(0,'cap',[[.737,.127,.107],[.755,.102,.101]],20);
  loft(0,'skin',[[.741,.1,.088],[.839,.093,.09],[.925,.107,.102]]);
  for (const s of [-1,1]) {
    for (const angle of [.525,1.367,2.38]) {
      const x=s*.226*sin(angle), z=.18*cos(angle);
      line(0,'pants',[x,.005,z],[x,.084,z],.012);
    }
  }

  // Chin to brow, with a recessed temple and a projecting jaw. The face
  // points +Z; the neck is anchored just behind the ear.
  loft(1,'skin',[[-.177,.046,.067,.066],[-.157,.075,.097,.045],[-.124,.1,.11,.029],
    [-.092,.108,.12,.019],[-.072,.113,.123,.016],[-.042,.12,.129,.01],[-.024,.119,.123,.003],
    [.01,.121,.13,.003],[.056,.123,.141,.002],[.128,.094,.137],[.17,0,0]],28);
  oval(1,'skin',0,-.154,.102,.048,.024,.036,0,14);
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
    if (!distant) {
      oval(1,cream,s*.044,-.017,.137,.0028,.003,.001);
      line(1,'hair',[s*.026,-.014,.133],[s*.069,-.009,.129],.002);
      oval(1,'shadow',s*.012,-.08,.162,.005,.003,.004);
    }
    oval(1,'hair',s*.05,-.001,.128,.037,.008,.008,s*.21);
    oval(1,0x352a28,s*.063,-.044,.121,.026,.007,.005,s*-.05);
    oval(1,'shadow',s*.045,-.117,.126,.018,.005,.004,s*-.31);
  }
  // Bill with separate underside, stitched crown panels and swappable ear guard.
  loft(1,white,[[.017,.14,.169,-.009],[.065,.146,.178,-.009],[.095,.144,.176,-.01],
    [.125,.137,.165,-.011],[.157,.123,.146,-.013],[.176,.107,.129,-.014],
    [.205,.059,.074,-.02],[.212,0,0]],32,'cap');
  loft(1,'trim',[[.016,.142,.171,-.009],[.026,.143,.172,-.009]],24);
  oval(1,'trim',0,.213,-.02,.016,.008,.016);
  // Curve the visor down towards the temples.
  const brimStart=paint.length;
  oval(1,'cap',0,.043,.169,.142,.011,.118,0,24);
  oval(1,'trim',0,.038,.174,.143,.006,.117,0,24);
  for (let i=brimStart*3;i<positions.length;i+=3) positions[i+1]-=2.03*positions[i]**2;
  for (const s of [-1,1]) {
    line(1,'seam',[s*.106,.035,.108],[s*.104,.124,.102],.0025);
    line(1,'seam',[s*.104,.124,.102],[s*.08,.175,.078],.0025);
    line(1,'seam',[s*.08,.175,.078],[s*.008,.214,-.015],.0025);
    line(1,'seam',[s*.142,.029,-.012],[s*.14,.123,-.012],.0025);
    line(1,'seam',[s*.14,.123,-.012],[s*.099,.189,-.014],.0025);
    line(1,'seam',[s*.099,.189,-.014],[s*.008,.214,-.015],.0025);
    oval(1,'seam',s*.105,.169,.035,.012,.011,.011);
    oval(1,dark,s*.112,.172,.036,.007,.006,.006);
    // Helmet shell wraps the nape. Each earpiece has a small vent.
    oval(16,'cap',s*.123,-.031,0,.03,.09,.066,0,16);
    oval(16,'seam',s*.151,-.045,.013,.005,.023,.023,0,14);
    oval(16,dark,s*.154,-.045,.013,.004,.015,.015);
    oval(16,'seam',s*.143,-.011,.036,.004,.021,.007);
    if (!distant) {
      for (const z of [-.074,-.04,-.006]) {
        oval(16,dark,s*(.137-z*z),.074,z,.008,.021,.007,-s*.26);
      }
      line(16,'seam',[s*.097,.059,-.133],[s*.081,.157,-.126],.004);
    }
  }
  oval(16,'cap',0,.019,-.088,.138,.14,.106,0,24);
  oval(16,'seam',0,-.069,-.117,.102,.014,.053);
  // Femur, calf, boot, sleeve, forearm and glove. +Y is the long axis of
  // each segment. Joint overlaps keep the sleeves closed throughout a pitch.
  for (const b of [2,8]) {
    const s=b===2?-1:1;
    loft(b,white,[[-.149,.046,.084],[.006,.126,.156],[.16,.129,.151],[.24,.123,.149],
      [.37,.121,.141],[.515,.115,.128],[.689,.102,.114],[.742,.093,.105],[.792,.105,.109],
      [.823,.099,.105],[.878,.095,.094],[.921,.107,.112],[1.062,.094,.086],[1.148,0,0]],20,'pants');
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
    loft(b+3,white,[[-.28,0,0],[-.23,.067,.067],[-.179,.093,.093],[-.07,.113,.116],
      [.015,.122,.121],[.114,.119,.12],[.216,.121,.115],[.285,.112,.109],[.343,.116,.111],
      [.397,.106,.106],[.459,.111,.107],[.584,.114,.106],[.601,.109,.105],[.609,.066,.071]],16,'sleeve');
    loft(b+3,'cap',[[.596,.094,.093],[.69,.084,.084],[.706,.08,.079]],12);
    loft(b+3,'skin',[[.56,.082,.083],[.711,.081,.077],[.775,.08,.078],[.885,.072,.071],
      [.967,.067,.066],[1.032,.064,.065],[1.098,.048,.043],[1.14,0,0]],18);
    loft(b+4,'skin',[[-.145,0,0],[-.107,.042,.047],[-.061,.059,.061],[.017,.067,.068],
      [.113,.076,.074],[.202,.079,.079],[.287,.077,.077],[.391,.071,.069],
      [.54,.059,.058],[.71,.05,.049],[.88,.044,.046],[1,.043,.046]],20);
    loft(b+4,'cap',[[.622,.062,.061],[.86,.057,.055]]);
    loft(b+4,'trim',[[.683,.062,.062],[.737,.062,.061]]);
    oval(b+5,'skin',0,0,0,.067,.076,.069);
    for (let j=0;j<4;j++) oval(b+5,'skin',(j-1.5)*.027,.037,.038,.017,.04,.035,.07,6);
    oval(b+5,'skin',s*.042,.013,.036,.026,.058,.042,.63*s);
    const glove = b===2 ? 17:18;
    // The glove closes around local Y, the axis of the handle. Each finger
    // curls back to the palm. The colored pad faces away from the thumb.
    oval(glove,'cap',0,0,-.023,.067,.073,.062,0,14);
    oval(glove,cream,s*.025,0,-.02,.047,.069,.058,0,12);
    for (let j=0;j<4;j++) {
      const y=(j-1.5)*.033;
      oval(glove,cream,s*.044,y,.015,.026,.017,.041,0,9);
      oval(glove,cream,s*.012,y,.042,.045,.017,.019,-.041*s,9);
      if (!distant) line(glove,'cap',[s*.051,y,.04],[s*.026,y,.055],.004);
    }
    oval(glove,'trim',-s*.045,.009,.005,.026,.05,.036,-.45*s,12);
    oval(glove,cream,-s*.038,.024,.043,.021,.031,.021,-.58*s);
    oval(glove,'cap',s*.063,-.009,-.019,.012,.048,.033);
    line(glove,'trim',[s*.072,-.038,-.031],[s*.073,.022,-.018],.005);
  }

  // Maple bat with tapered barrel, grip tape and flared knob.
  loft(14,0xe5aa64,[[-.21,0,0],[-.209,.04,.04],[-.198,.044,.044],[-.181,.044,.044],[-.17,.023,.023],
    [.34,.025,.025],[.47,.027,.027],[.59,.033,.033],[.753,.046,.046],[.873,.055,.055],
    [1.098,.055,.055],[1.114,.053,.053],[1.12,.047,.047],[1.12,.038,.038],[1.11,.03,.03],[1.109,0,0]],24);
  loft(14,dark,[[-.171,.028,.028],[.25,.029,.029]]);
  for (let j=0;j<8;j++) loft(14,0x4b4050,[[j*.045-.142,.03,.03],[j*.045-.137,.03,.03]],8);
  loft(14,'trim',[[.253,.03,.03],[.289,.031,.031]]);
  loft(14,brown,[[.874,.059,.059],[.89,.059,.059]]);
  if (!distant) {
    loft(14,brown,[[.851,.055,.055],[.86,.055,.055]],24);
    loft(14,brown,[[.616,.036,.036],[.643,.038,.038]],24);
  }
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
  if (!distant) {
    // The two ends of each UV wrap share the same normal, so reflected
    // light follows the whole surface as the bat turns through contact.
    const normals=geometry.attributes.normal, n=new T.Vector3(), m=new T.Vector3();
    for (const [first,last] of joins) {
      n.fromBufferAttribute(normals,first).add(m.fromBufferAttribute(normals,last)).normalize();
      normals.setXYZ(first,n.x,n.y,n.z);
      normals.setXYZ(last,n.x,n.y,n.z);
    }
    geometry.setAttribute('finish',new T.Float32BufferAttribute(finish,1));
  }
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
  canvas.width = distant ? 256 : 1024; canvas.height = canvas.width/2;
  const ctx = canvas.getContext('2d'), map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const material = distant ? new T.MeshLambertMaterial({vertexColors:true,map}) :
    new T.MeshPhongMaterial({vertexColors:true,map,specular:0x61656c,shininess:31});
  if (!distant) material.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute float finish; varying float vFinish;\n'+
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFinish=finish;');
    shader.fragmentShader = 'varying float vFinish;\n'+shader.fragmentShader
      .replace('#include <specularmap_fragment>', '#include <specularmap_fragment>\nspecularStrength*=vFinish;')
      .replace('#include <opaque_fragment>', `
        float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
        outgoingLight+=vec3(.12,.16,.22)*edge*vFinish;
        #include <opaque_fragment>
      `);
  };
  const mesh = new T.SkinnedMesh(geometry,material);
  const root = new T.Group();
  root.add(mesh);
  const bones = Array.from({length:20},()=>new T.Bone());
  mesh.add(...bones);
  mesh.bind(new T.Skeleton(bones));
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0,1.25,0),3.2);
  const [body,head] = bones, bat = bones[14], mitt = bones[15], helmet = bones[16];
  root.release = bones[7].position;

  let previous;
  root.kit = (uniform,logo,number) => {
    const w = logo?.naturalWidth ?? logo?.width;
    const h = logo?.naturalHeight ?? logo?.height;
    const keys = [uniform.shirt,uniform.cap,uniform.pants,uniform.trim,uniform.ink,uniform.style,uniform.name,uniform.short,uniform.accent,logo,w,h,number];
    if (previous && keys.every((v,i)=>v===previous[i])) return;
    previous = keys;
    const palette = { ...uniform, skin:skins[index%skins.length], hair:[0x271826,0x191424,0x63371e][index%3] };
    palette.shadow = new T.Color(palette.skin).multiplyScalar(.35);
    palette.seam = new T.Color(uniform.cap).lerp(new T.Color(0xffffff),.052);
    const cache = new Map();
    for (let i=0; i<paint.length; i++) {
      const k = paint[i];
      if (!cache.has(k)) cache.set(k,new T.Color(palette[k]??k));
      const c = cache.get(k);
      colours.setXYZ(i,c.r,c.g,c.b);
    }
    colours.needsUpdate = true;
    sew(ctx,uniform,logo,number);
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
  const swingFrame = new Float32Array(8);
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
    } else if (b===bones[5] || b===bones[11]) {
      // Anchor the sleeve's outer panel to the shoulder as the elbow bends.
      // Local Y points down the arm, so the lettering also uses inverted U.
      front.set(b===bones[5]?1:-1,0,-.14).applyQuaternion(body.quaternion);
      lateral.crossVectors(dir.normalize(),front);
      if (lateral.lengthSq()<.000001) lateral.crossVectors(dir,up);
      lateral.normalize();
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
    const dive = action==='dive', climb = action==='climb';
    const cheer = action==='cheer', showcase = action==='showcase';
    const breath=sin(seconds*2.55+index), weightShift=sin(seconds*1.28+index);
    const bob = sin(seconds*3+index)*.018, stride = sin(seconds*16), step = cos(seconds*16);
    const wind = sin(PI*clamp(p/.6)), toss = .5-.5*cos(PI*clamp((p-.445)/.382));
    const reach = sin(p*PI/2), flurry = sin(progress*PI*2);
    const strideIn = .5-.5*cos(PI*clamp(p/.39));
    const pivot = .5-.5*cos(PI*clamp((p-.225)/.493));
    const follow = .5-.5*cos(PI*clamp((p-.5)/.5));
    let yaw = 0, tilt = .391, height = 1.033+bob, shift = 0, nod = .028;
    if (showcase) {
      yaw = .043*weightShift;
      height = 1.205+.004*breath;
      tilt = .037+.009*breath;
      nod = -.036+.02*weightShift;
    } else if (batting) {
      sampleSwing(p,swingFrame);
      const idle=1-strideIn, waggle=sin(seconds*4.35+index)*idle;
      yaw=swingFrame[5]+.028*weightShift*idle;
      tilt=.171+.092*sin(PI*p)-.098*follow;
      height=1.058+.013*breath*idle+.027*sin(PI*strideIn)-.051*sin(PI*p)+.059*follow;
      shift=swingFrame[7]+.022*weightShift*idle;
      grip.set(swingFrame[0],swingFrame[1]+.016*breath*idle,swingFrame[2]+.018*waggle);
      const angle=swingFrame[3]+.106*waggle;
      const elevation=swingFrame[4]+.055*cos(seconds*4.35+index)*idle;
      axis.set(cos(angle)*cos(elevation),sin(elevation),-sin(angle)*cos(elevation));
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
    } else if (cheer) {
      height = 1.168+.057*sin(seconds*11);
      tilt = -.137;
      nod = -.2;
    }
    body.position.set(showcase?.022*weightShift:batting?-.037+.051*pivot:0,height,shift);
    body.rotation.set(tilt,yaw,running ? .073*stride : pitching ? -.143*wind : batting ? .079*sin(PI*p) : 0,'YXZ');
    // The pelvis opens first on a swing, stretching the side panels. The
    // belt stays with the pelvis as the ribcage expands on the inhale.
    const waist=bones[19];
    const twist=running?-.427*stride:batting?swingFrame[6]-yaw:pitching?.33*wind-.18*toss:-.044*weightShift;
    waist.position.copy(body.position);
    waist.rotation.copy(body.rotation);
    waist.rotation.y+=twist;
    body.scale.set(1+.008*breath,1,1+.029*breath);
    head.position.set(0,.968,.064).applyQuaternion(body.quaternion).add(body.position);
    head.rotation.set(batting ? .089+.318*sin(PI*p)-.19*follow : nod,
      batting ? 2.601+.173*pivot+.305*follow : yaw*.25,batting ? -.063+.078*pivot : 0,'YXZ');
    if (showcase) head.rotation.y=.161*sin(seconds*.91+index);
    helmet.position.copy(head.position);
    helmet.quaternion.copy(head.quaternion);
    const offense = batting || action==='run' || leading;
    helmet.scale.setScalar(offense?1:0);
    bat.scale.setScalar(batting?1:0);
    mitt.scale.setScalar(pitching || action==='field' || dive || climb || chasing?1:0);

    for (const s of [-1,1]) {
      const b = s<0?2:8;
      const shoe = bones[b+2], hand = bones[b+5];
      shoe.rotation.set(0,s*.17,0);
      shoe.position.set(s*.384,.15,0);
      if (showcase) {
        shoe.position.set(.205*s,.15,.073*s);
      } else if (batting) {
        if (s>0) {
          const lift=sin(PI*strideIn);
          shoe.position.set(.128-.058*strideIn,.15+.158*lift,-.477-.183*strideIn+.073*lift);
          shoe.rotation.set(.235*lift,1.79+.49*strideIn,0,'YXZ');
        } else {
          // Turn on the ball of the back foot instead of sliding the toe.
          const turn=1.387+1.157*pivot, pitch=.563*pivot;
          const reach=.201*cos(pitch)-.139*sin(pitch);
          shoe.rotation.set(pitch,turn,0,'YXZ');
          shoe.position.set(.083-reach*sin(turn),.011+.201*sin(pitch)+.139*cos(pitch),.532-reach*cos(turn));
        }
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
      } else if (cheer) {
        shoe.position.x = s*.223;
      }
      start.set(s*.11,0,0).applyQuaternion(waist.quaternion).add(body.position);
      pole.set(s*.347,0,1).applyQuaternion(batting ? waist.quaternion : body.quaternion);
      limb(b,start,shoe.position,.548);
      start.set(s*.275,.582,0).applyQuaternion(body.quaternion).add(body.position);
      if (showcase) {
        hand.position.set(s*(.349+.009*breath)+body.position.x,.961+.01*breath,.101+s*.031*weightShift);
      } else if (batting) {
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
      } else if (cheer) {
        hand.position.set(s*(.708+.067*sin(seconds*8)),height+1.201+.083*sin(seconds*11+s),.074);
      } else hand.position.set(s*.309,.997+bob,.687);
      if (showcase) pole.set(s*.52,-.23,-.9);
      else if (batting) pole.set(.875*s,-1,s>0 ? .641 : -.471+.742*follow);
      else if (pitching && s<0) pole.set(-1.3,-.91+.75*sin(PI*clamp((p-.43)/.442)),-.47);
      else pole.set(s*.72,-1,-.9);
      pole.applyQuaternion(body.quaternion);
      limb(b+3,start,hand.position,.434);
      const glove = bones[s<0?17:18];
      glove.position.copy(hand.position);
      hand.scale.setScalar(offense?.66:1);
      if (batting) {
        // Keep the knuckles on the bat, rotating the palms with the wrists.
        front.subVectors(hand.position,mid);
        lateral.crossVectors(axis,front).normalize();
        front.crossVectors(lateral,axis).normalize();
        glove.quaternion.setFromRotationMatrix(basis.makeBasis(lateral,axis,front));
      } else glove.quaternion.identity();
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
