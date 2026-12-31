import * as T from 'three';
import { unit } from './ride.js';

// Direction, skylight, soil bounce, sun and haze stay in one frame of reference.
const skies = [
  {
    dir: [0.94, 0.465, -0.52],
    sky: 0x538ac0,
    haze: 0xffce88,
    high: 0xfffaf0,
    low: 0xb79082,
    sun: 0xffcc87,
    ambient: 0xccdfff,
    bounce: 0xce9071,
    i: 3.15,
    fill: 1.26,
    density: 0.0028,
  },
  {
    dir: [-0.18, 0.93, -0.55],
    sky: 0x2179c3,
    haze: 0xe6f1fd,
    high: 0xffffff,
    low: 0x889cba,
    sun: 0xfff2de,
    ambient: 0xe3f6ff,
    bounce: 0xd5a484,
    i: 2.73,
    fill: 1.25,
    density: 0.0025,
  },
  {
    dir: [0.64, 0.53, 0.28],
    sky: 0x24354a,
    haze: 0xb0bfc6,
    high: 0x93aabe,
    low: 0x47556b,
    sun: 0xcad9e5,
    ambient: 0xc9dbef,
    bounce: 0x8d95a1,
    i: 1.27,
    fill: 1.62,
    density: 0.0058,
  },
];
export function atmosphere(scene, sun, hemi, mobile) {
  const uniforms = { ray: { value: new T.Vector3() }, clock: { value: 0 }, storm: { value: 0 } };
  for (const name of ['sky', 'haze', 'high', 'low']) uniforms[name] = { value: new T.Color() };
  const dome = new T.Mesh(
    new T.SphereGeometry(575, 32, 16),
    new T.ShaderMaterial({
      depthWrite: false,
      side: T.BackSide,
      uniforms,
      vertexShader: `
    varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
      fragmentShader: `
    varying vec3 dir; uniform vec3 ray,sky,haze,high,low; uniform float clock,storm;
    float hash(vec2 p){vec3 s=fract(p.xyx*vec3(.1031,.1030,.0973));s+=dot(s,s.yzx+33.33);return fract((s.x+s.y)*s.z);}
    float n(vec2 p){
     vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
    }
    float billows(vec2 uv){
      mat2 rot=mat2(1.78,-1.12,1.12,1.78);float x=0.;float amp=.55;
      for(int i=0;i<6;i++){x+=amp*n(uv);uv=rot*uv+vec2(2.15,3.9);amp*=.48;}
      return x;
    }
    void main(){
      vec3 d=normalize(dir);
      float alt=max(.001,d.y), light=max(dot(d,ray),0.);
      float clear=smoothstep(.0,.68,alt);
      vec3 rgb=mix(haze,sky,pow(clear,.24));
      vec2 uv=d.xz/(alt+.078)*1.46 + vec2(clock*.008,1.83);
      float height=billows(uv+.3*billows(uv*.47));
      float vapor=smoothstep(.462-storm*.19,.63-storm*.15,height);
      float edge=billows(uv+ray.xz*.065);
      vec3 tint=mix(low,high,clamp(.8+(height-edge)*4.8-(height-.48)*2.+.6*pow(light,7.),0.,1.));
      rgb=mix(rgb,tint,vapor*smoothstep(.0,.14,alt));
      vec3 corona=vec3(1.,.7,.37)*(1.-storm)*(.35*pow(light,9.)+.47*pow(light,50.)+1.3*pow(light,680.)+5.*smoothstep(.99982,.99992,light));
      gl_FragColor=vec4(rgb+corona*(1.-.73*vapor),1.);
      #include <colorspace_fragment>
    }
  `,
    }),
  );
  dome.renderOrder = -200;
  scene.add(dome);
  const count = mobile ? 370 : 840,
    drops = new Float32Array(count * 6);
  const rainGeo = new T.BufferGeometry();
  rainGeo.setAttribute('position', new T.BufferAttribute(drops, 3).setUsage(T.DynamicDrawUsage));
  const rain = new T.LineSegments(
    rainGeo,
    new T.LineBasicMaterial({ color: 0xd6e9ff, transparent: true, depthWrite: false, opacity: 0.29 }),
  );
  rain.frustumCulled = false;
  scene.add(rain);
  const offset = Array.from({ length: count }, () => [
    Math.random() * 36 - 18,
    Math.random() * 18,
    Math.random() * 36 - 18,
  ]);
  function select(i) {
    const k = skies[i];
    for (const key of ['sky', 'haze', 'high', 'low']) uniforms[key].value.setHex(k[key]);
    uniforms.ray.value.fromArray(k.dir).normalize();
    uniforms.storm.value = +(i === 2);
    scene.fog.color.setHex(k.haze);
    scene.fog.density = k.density;
    sun.color.setHex(k.sun);
    sun.intensity = k.i;
    hemi.color.setHex(k.ambient);
    hemi.groundColor.setHex(k.bounce);
    hemi.intensity = k.fill;
    rain.visible = i === 2;
  }
  select(0);
  const focus = new T.Vector3();
  function update(camera, pos, time, velocity) {
    dome.position.copy(camera.position);
    uniforms.clock.value = time;
    // Keep the shadow volume stationary for small movements between simulation ticks.
    const scale = sun.shadow.mapSize.x / 48;
    focus.copy(pos).multiplyScalar(scale).round().divideScalar(scale);
    sun.target.position.copy(focus);
    sun.position.copy(focus).addScaledVector(uniforms.ray.value, 62);
    if (!rain.visible) return;
    rain.position.copy(camera.position);
    const stride = 0.34 + unit(velocity / 36) * 0.24;
    for (let j = 0; j < count; j++) {
      const [x, y, z] = offset[j],
        h = 10 - ((y + time * 21) % 18);
      const a = j * 6;
      drops[a] = x + h * 0.21;
      drops[a + 1] = h;
      drops[a + 2] = z + h * 0.085;
      drops[a + 3] = drops[a] - 0.21 * stride;
      drops[a + 4] = h - stride;
      drops[a + 5] = drops[a + 2] - 0.085 * stride;
    }
    rainGeo.attributes.position.needsUpdate = true;
  }
  return { select, update };
}
