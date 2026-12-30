import assert from 'node:assert/strict'
import {test} from 'node:test'
import {local,bags,mound,fence,lights,wallDistance} from './field.js'
test('Tuffy basepaths, mound, center clip and pole positions retain their survey scale',()=>{
  for(let i=1;i<5;i++){
    const [x,z]=bags[i], [u,v]=bags[i-1]
    assert(Math.abs(Math.hypot(x-u,z-v)-23.95)<.001)
  }
  assert(Math.abs(Math.hypot(...mound)-16.44)<.01)
  assert.equal(lights.length,10)
  assert(Math.abs(wallDistance(0)-118.69)<.01)
  assert.equal(wallDistance(-Math.PI/4),95.52)
  assert.equal(wallDistance(Math.PI/4),92.33)
})
test('every fair drive hits the actual fence segments used by the renderer',()=>{
  for(let i=0;i<=200;i++){
    const a=Math.PI*(i/400-.25),r=wallDistance(a),x=Math.sin(a)*r,z=-Math.cos(a)*r
    assert(fence.slice(2,5).some((p,j)=>{
      const [u,v]=local(...p),[dx,dz]=local(...fence[j+3])
      return Math.abs(Math.hypot(dx-u,dz-v)-Math.hypot(u-x,v-z)-Math.hypot(dx-x,dz-z))<.0001
    }),String(a))
  }
})
