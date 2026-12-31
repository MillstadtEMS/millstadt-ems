import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Vector3 } from 'three'
import { player } from './player.js'

// Skeletal poses don't require a GPU or a painted jersey texture.
function makePlayer(distant){
  const previous=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>({})})}
  try{
    const b=player(3,distant)
    b.scale.setScalar(.8)
    b.position.set(0,.023,0)
    return b
  }finally{
    if(previous===undefined)delete globalThis.document
    else globalThis.document=previous
  }
}
function near(a,b,message,tolerance=.00001){
  assert.ok(a.distanceTo(new Vector3(...b))<tolerance,message+' '+a.toArray())
}

for(const distant of [false,true]){
  const mode=distant?'distance':'close-up'
  test(mode+' contact frames put the ball, bag and cleats at their field-play coordinates',()=>{
    const b=makePlayer(distant),bones=b.children[0].skeleton.bones
    for(const [clip,progress,target] of [
      ['scoop',.58,[.048,.135,.72]],['receive',.65,[.136,1.039,1.144]],
      ['catch',.72,[.16,2.087,.416]],['dive',1,[.176,.479,1.272]],
      ['climb',1,[.192,2.207,.256]],['tag',.65,[.08,.335,.88]]
    ]){
      b.pose(clip,progress,.3)
      near(b.localToWorld(b.glovePoint.clone()),target,clip)
      assert.equal(bones[15].scale.x,1)
    }
    b.pose('throw',.64)
    near(b.localToWorld(b.throwPoint.clone()),[-.288,1.823,.856],'ball release')
    b.pose('receive',.65)
    near(b.localToWorld(bones[4].position.clone()),[-.16,.143,-.368],'back cleat')
    b.pose('slide',1)
    near(b.localToWorld(bones[4].position.clone()),[-.056,.159,.816],'lead cleat')
    assert.equal(bones[15].scale.x,0)
    assert.equal(bones[16].scale.x,1)
  })

  test(mode+' recovery and transfer start on the last exact pose, even in replay',()=>{
    const b=makePlayer(distant),bones=b.children[0].skeleton.bones
    for(const [clip,next] of [['dive','recover'],['catch','throw'],['scoop','throw'],['receive','throw'],['receive','tag']]){
      b.pose(clip,1,1)
      const last=bones.map(x=>x.position.toArray())
      b.pose('run',.35,1.2)
      b.pose(next,0,1)
      bones.forEach((bone,i)=>near(bone.position,last[i],clip+' to '+next+' joint '+i))
    }
  })
}

test('fielding clips stay within joint reach without teleporting between frames',()=>{
  const b=makePlayer(true),bones=b.children[0].skeleton.bones
  for(const action of ['ready','squat','run','chase','scoop','receive','throw','tag','slide','dive','recover','catch','climb']){
    const last=bones.map(x=>x.position.clone())
    for(let j=0;j<=100;j++){
      b.pose(action,j/100,j/100)
      for(const i of [2,3,8,9])assert.ok(bones[i].scale.y<=.555,action+' leg '+i)
      for(const i of [5,6,11,12])assert.ok(bones[i].scale.y<=.44,action+' arm '+i)
      bones.forEach((bone,i)=>{
        assert.ok(Math.abs(1-bone.quaternion.lengthSq())<1e-5,action+' rotation '+i)
        if(j)assert.ok(bone.position.distanceTo(last[i])<.24,action+' joint '+i+' frame '+j)
        last[i].copy(bone.position)
      })
    }
  }
})

test('swing height correction moves both hands and bat at contact, never the pitch',()=>{
  const b=makePlayer(false),bones=b.children[0].skeleton.bones
  b.pose('pitch',.72)
  const release=b.release.toArray()
  b.pose('bat',.5)
  const original=bones.map(bone=>bone.position.clone())
  for(const offset of [-.2,.18]){
    b.pose('bat',.5,0,offset)
    for(const i of [7,13,14]){
      const delta=bones[i].position.clone().sub(original[i]).multiplyScalar(b.scale.y)
      near(delta,[0,offset,0],'bat contact '+i)
    }
    b.pose('pitch',.72,0,offset)
    near(b.release,release,'pitch release')
  }
})
