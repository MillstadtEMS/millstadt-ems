import {Vector3,Quaternion} from 'three';

// All points are in the skater's pivot frame. The stick was built from
// heel (.725,-1.129,1.047) to knob (-1.095,.79,.81) in art.js.
const heel=new Vector3(),along=new Vector3(),rise=new Vector3(),across=new Vector3();
const top=new Vector3(),shaft=new Vector3(),reach=new Vector3(),hand=new Vector3();
const inverse=new Quaternion(),adjust=new Quaternion(),identity=new Quaternion(),unit=new Vector3(1,1,1);

export function alignStick(m,p,dueling,down,opening=0){
  const {body,pivot,arms,stick}=m,[left,right]=arms;
  right.scale.y=right.scale.z=1;
  if(dueling||down)return;
  const yaw=stick.rotation.y,s=Math.sin(yaw),c=Math.cos(yaw);
  const lift=p.swing ? .12*Math.abs(s) : 0;
  // Keep the blade on the ice as the hips roll through alternating strides.
  inverse.copy(pivot.quaternion).invert();
  heel.set(1.03+.54*s-1.53*opening,.072-pivot.position.y+lift,.89-.38*s+.56*opening)
    .applyQuaternion(inverse);
  along.set(c,0,-s).applyQuaternion(inverse);
  across.set(s,0,c).applyQuaternion(inverse);
  if(p.k===3){
    // The blocker grips midway up the stick. The catching glove stays free.
    right.rotation.x=-.68-p.save*.45;
    top.set(.069,-.724,.375).applyQuaternion(right.quaternion).add(right.position)
      .applyQuaternion(body.quaternion);
    shaft.subVectors(top,heel).setLength(2.65);
  }else{
    // Carry the knob with the top hand, including the existing torso windup.
    left.rotation.set(-.86-.77*body.rotation.x+p.swing*.47+.49*opening,.31+.15*s-.38*opening,.36-.59*opening);
    top.set(-.099,-.724,.375).applyQuaternion(left.quaternion).add(left.position)
      .applyQuaternion(body.quaternion);
    shaft.subVectors(top,heel);
    const length=shaft.length();
    shaft.divideScalar(length);
    // Slide the lower grip to the nearest reachable part of the shaft.
    reach.copy(right.position).applyQuaternion(body.quaternion).sub(top);
    const separation=Math.max(.795,Math.min(1.06,-reach.dot(shaft)));
    reach.negate().addScaledVector(shaft,-separation)
      .applyQuaternion(inverse.copy(body.quaternion).invert());
    // Extend the bent sleeve, then rotate it from the animated pose so the
    // knuckles track the shaft without losing the wrist's original twist.
    right.scale.y=Math.max(.93,Math.min(1.41,Math.sqrt(Math.max(0,reach.lengthSq()-.23))/.724));
    right.scale.z=1+.245*(right.scale.y-1);
    hand.set(.069,-.724*right.scale.y,.438*right.scale.z).applyQuaternion(right.quaternion);
    // At the opening whistle, start with the stick at the side. As the
    // centers turn inward their free hand reaches for the shaft.
    adjust.setFromUnitVectors(hand.normalize(),reach.normalize());
    if(opening){
      adjust.slerp(identity,opening);
      right.scale.lerp(unit,opening);
    }
    right.quaternion.premultiply(adjust);
    shaft.multiplyScalar(length+.41);
  }
  // Fit just the vertical basis to the line through the gloves. Retaining
  // the other two basis vectors keeps the blade flat during a shot or deke.
  rise.copy(shaft).addScaledVector(along,1.82).addScaledVector(across,.237).divideScalar(1.919);
  heel.addScaledVector(along,-.725).addScaledVector(rise,1.129).addScaledVector(across,-1.047);
  stick.matrixAutoUpdate=false;
  stick.matrix.makeBasis(along,rise,across).setPosition(heel);
  stick.matrixWorldNeedsUpdate=true;
}
