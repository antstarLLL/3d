// Simulated activity along the ceremonial axis. Each walking loop stores heel
// strikes, including the actual tops of the individual stone treads.
const campusLife=(()=>{
  const walkers=[],bikes=[]
  let epoch=0,climb,companions
  function loop(points){
    const n=points.length
    for(let i=0;i<n;i++){
      const a=points[(i+n-1)%n],b=points[(i+1)%n]
      points[i].yaw=Math.atan2(b.x-a.x,b.z-a.z)
    }
    return points
  }
  function stairLoop(x,upper){
    const marks=mingyuanSteps.footfalls(upper),path=[]
    const r=1.76,side=Math.sign(x)
    for(const sign of [1,-1]){
      for(let j=0;j<marks.length;j++){
        const point=marks[sign>0?marks.length-1-j:j]
        path.push({...point,x:x-side*sign*r})
      }
      const z=upper?(sign>0?43:89):(sign>0?108:222)
      for(let j=0;j<12;j++){
        const a=PI*(j+.5)/12
        path.push({x:x-side*sign*r*cos(a),z:z-sign*r*sin(a),y:mingyuanSteps.height(z)})
      }
    }
    return loop(path)
  }
  // Concentric turns let the companions keep their separation without
  // overtaking. The outside walker takes slightly longer steps in the bends.
  function plazaLoop(side){
    const path=[],r=2.98+side*.51
    for(const sign of [1,-1]){
      for(let i=0;i<60;i++)path.push({x:sign*(i-29.5)*.61,y:-11,z:99.1-sign*r})
      for(let i=0;i<16;i++){
        const a=(i+.5)*PI/16
        path.push({x:sign*(18.3+r*sin(a)),y:-11,z:99.1-sign*r*cos(a)})
      }
    }
    return loop(path)
  }
  // Keep the static crowd off the moving lanes, including the turnarounds.
  function clearLane(x,z){
    const s=Math.sign(x),u=abs(x)
    if(z<90&&z>40&&u<39.5)return s*(40+(u-36.5)*.68)
    if(z>107&&z<224&&abs(u-6.5)<2.64)return s*(9.6+(u-3.86)*.71)
    if(z>237&&abs(hypot(u,min(z-254,0))-radius)<1.2)return s*(14.1+u*.12)
    return x
  }
  function build(){
    const saved=seed
    function student(path,offset,pace,style){
      const mark=path[floor(offset)]
      const route={path,offset,pace,...style}
      pedestrian(mark.x,mark.y,mark.z,mark.yaw,'walking',route)
      return route
    }
    const left=stairLoop(-36.55,true),right=stairLoop(36.55,true)
    climb=student(left,17.32,1.83,{shirt:0x216069,bag:true,pack:0xa75631,ponytail:true,jacket:true})
    student(left,201.6,1.83,{shirt:0xe2b16a,bag:true,pack:0x3a4854,glasses:true})
    student(right,161.4,1.78,{shirt:0x9d4542,bag:false,ponytail:true})
    student(right,52.8,1.78,{shirt:0x465d80,bag:true,jacket:true})
    for(const s of sides){
      const path=stairLoop(s*6.5,false)
      student(path,s>0?22.41:106.3,1.91,{shirt:s>0?0xb85033:0x407e76,bag:true,jacket:true})
      student(path,s>0?316.4:470.7,1.91,{shirt:s>0?0xe4bd67:0x7a97b4,bag:true,ponytail:true})
    }
    companions=[
      student(plazaLoop(-1),26.3,2.02,{companion:-1,shirt:0xb54a35,pants:0x3b5164,bag:true,pack:0x303a48,ponytail:true,jacket:true}),
      student(plazaLoop(1),26.78,2.02,{companion:1,shirt:0x2f685e,pants:0x493832,bag:true,pack:0xa87c48,glasses:true,ponytail:false})
    ]
    afterClass.build()
    seed=saved
    for(let i=0;i<2;i++){
      const bike=createCampusCyclist(i)
      bike.shade=walkingShadow(2.16)
      bike.root.visible=false
      scene.add(bike.root);bikes.push(bike)
    }
  }
  // Project the silhouette onto horizontal treads and vertical risers. Draw
  // just the nearby rows so no moving student invalidates the shadow atlas.
  function stepsBelow(path){
    const upper=abs(path[0].x)>30,side=Math.sign(path[0].x)
    const slabs=mingyuanSteps.footfalls(upper)
    slabs.unshift({z:upper?39:104,y:upper?0:-11,depth:8})
    slabs.push({z:upper?93:223,y:upper?-11:-29,depth:upper?8:2})
    const geometry=new T.PlaneGeometry(1,1,1,2*slabs.length-1)
    const {position:p,uv}=geometry.attributes
    uv.setUsage(T.DynamicDrawUsage)
    const x=upper?side*44:0,w=upper?11.7:19.7
    slabs.forEach(({y,z,depth},i)=>{
      for(let j=0;j<4;j++)p.setXYZ(i*4+j,x+(j%2?w:-w),y+.014,z+(j<2?-.5:.5)*depth+.01)
    })
    return {geometry,project(origin,yaw,stretch,width,length){
      const c=cos(yaw),s=sin(yaw)
      let first=0,end=slabs.length
      while(first+1<end&&slabs[first+1].z<origin.z-length)first++
      while(end>first+1&&slabs[end-2].z>origin.z+length)end--
      for(let j=first*4;j<end*4;j++){
        const u=p.getX(j)-origin.x,v=p.getZ(j)-origin.z,h=p.getY(j)-origin.y
        uv.setXY(j,.5+(u*c-v*s)/width,1-(.675+u*s+v*c+h*stretch)/length)
      }
      uv.needsUpdate=true
      geometry.setDrawRange(first*12,(end-first)*12-6)
    }}
  }
  // Each rigid segment uses one bone and the original mesh's rest coordinates.
  // Only the small bone palette changes per pose, never the vertex buffers.
  function bind(geo,{joints,route}){
    const n=geo.attributes.position.count,ids=new Uint16Array(n*4),weights=new Float32Array(n*4)
    const root=new T.SkinnedMesh(geo,pedestrianMaterial),rig={}
    const bones=joints.map(({name,start,side},i)=>{
      for(let k=start;k<(joints[i+1]?.start??n);k++){ids[4*k]=i;weights[4*k]=1}
      const bone=new T.Bone()
      if(side)(rig[side]??={})[name]=bone
      else rig[name]=bone
      root.add(bone)
      return bone
    })
    geo.setAttribute('skinIndex',new T.BufferAttribute(ids,4))
    geo.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
    root.bind(new T.Skeleton(bones))
    root.boundingSphere=geo.boundingSphere.clone()
    root.boundingSphere.radius+=.54
    root.visible=false;root.receiveShadow=true
    scene.add(root)
    const contact=new T.InstancedMesh(forms.plane,ao,2)
    contact.boundingSphere=new T.Sphere(V(),1.15);root.add(contact)
    if(route.commute){
      root.name='after-class'
      afterClass.bind({root,rig,route,contact,shade:walkingShadow()})
      return
    }
    root.name=route.companion?'plaza-companion':'mingyuan-walker'
    walkers.push({root,rig,route,contact,shade:walkingShadow(1.42,route.companion?null:stepsBelow(route.path))})
  }
  const tmp=V(),v=V(),hip=V(),knee=V(),ankle=V(),neck=V(),toe=V()
  function pivot(bone,x,y,z,u,h,w){
    bone.position.set(u,h,w).sub(tmp.set(x,y,z).applyQuaternion(bone.quaternion))
  }
  function segment(bone,x,y,z,base,a,b){
    bone.quaternion.setFromUnitVectors(tmp.set(x,y,z).normalize(),v.subVectors(b,a).normalize())
    pivot(bone,base.x,base.y,base.z,a.x,a.y,a.z)
  }
  function position({path,pace,offset},time,out,lag=0){
    const clock=time*pace+offset-lag,n=path.length,i=floor(clock)%n,t=clock%1
    const a=path[(i+n-1)%n],b=path[i],c=path[(i+1)%n]
    const centre=k=>(b[k]+mix(a[k],c[k],t))*.5
    out.set(centre('x'),centre('y'),centre('z'))
    return {a,b,c,clock,i,t,yaw:Math.atan2(mix(b.x-a.x,c.x-b.x,t),mix(b.z-a.z,c.z-b.z,t))}
  }
  // At integer phase one foot has just landed. Keep it fixed while the
  // opposite shoe crosses two footfalls, lifting before the next riser.
  function walk(actor,time,eye){
    const {root,route,rig,contact,shade}=actor,{width,companion}=route
    const {a,b,c,clock,i,t,yaw:heading}=position(route,time,root.position)
    const yaw=route.waiting?b.yaw:heading
    const dist=root.position.distanceToSquared(eye)
    root.visible=dist<110**2
    const sun=skyUniform.sunDir.value
    if(!root.visible){shade.start(root,sun);return}
    root.rotation.y=yaw
    shade.start(root,sun,root.parent===scene&&dist<40**2&&quality!=='eco')
    const ca=cos(yaw),sa=sin(yaw),stance=i%2?1:-1
    const sway=stance*.031*sin(PI*t),rise=c.y-a.y,pace=stance*cos(PI*t)*(route.waiting?0:1)
    const h=.845+.029*sin(PI*t)**2-.11*abs(rise)
    const lean=.052+max(0,rise)*.32,twist=-pace*.078
    rig.body.rotation.set(lean,twist,-sway*.54,'YXZ')
    pivot(rig.body,0,.912,0,sway,h,0)
    neck.set(0,1.445,0).applyQuaternion(rig.body.quaternion).add(rig.body.position)
    const glance=companion?-companion*(.14+.47*smooth(-.2,.82,cos(time*1.25+companion*.45))):.055*sin(.861*clock)
    rig.head.rotation.set(.032+max(0,-rise)*.34+.02*sin(TAU*t),glance,sway*.31,'YXZ')
    pivot(rig.head,0,1.445,0,neck.x,neck.y,neck.z)
    if(rig.pack){
      rig.pack.quaternion.copy(rig.body.quaternion)
      rig.pack.position.copy(rig.body.position);rig.pack.position.y+=.009*sin(t*TAU)
    }
    shade.line(.38,0,h+.06,0,0,h+.44,.02)
    shade.line(.226,0,h+.57,.03,0,h+.77,.05)
    for(const s of sides){
      const leg=rig[s],fixed=s===stance,f=fixed?0:smooth(.035,.965,t)
      const p=fixed?b:a,q=fixed?b:c
      const turn=Math.atan2(mix(sin(p.yaw),sin(q.yaw),f),mix(cos(p.yaw),cos(q.yaw),f))
      const side=s*.111*width
      const dx=mix(p.x,q.x,f)-root.position.x+cos(turn)*side-sin(turn)*.05
      const dz=mix(p.z,q.z,f)-root.position.z-sin(turn)*side-cos(turn)*.05
      const lift=fixed?0:sin(PI*t)**2,dy=q.y-p.y
      const y=p.y-root.position.y+dy*(dy>0?smooth(0,.35,t):smooth(.65,1,t))
      ankle.set(dx*ca-dz*sa,.105+y+lift*(.119+.21*abs(dy)),dx*sa+dz*ca)
      hip.set(s*.095*width+sway,h,0)
      const span=tmp.subVectors(ankle,hip).length()
      const along=min(.422,(.422**2-.385**2+span*span)/(2*span))
      tmp.divideScalar(span)
      v.set(0,0,1).addScaledVector(tmp,-tmp.z).normalize()
      knee.copy(hip).addScaledVector(tmp,along).addScaledVector(v,sqrt(max(0,.422**2-along**2)))
      segment(leg.thigh,s*.015*width,-.422,0,toe.set(s*.095*width,.912,0),hip,knee)
      segment(leg.shin,s*.005*width,-.385,0,toe.set(s*.11*width,.49,0),knee,ankle)
      leg.shoe.rotation.set(lift*.32,turn-yaw,0,'YXZ')
      pivot(leg.shoe,s*.115*width,.105,0,ankle.x,ankle.y,ankle.z)
      temp.rotation.set(-PI/2,turn-yaw,0,'YXZ')
      temp.position.set(ankle.x,y+.018,ankle.z+.05)
      temp.scale.set(.36*(1-lift),.5*(1-lift),1);temp.updateMatrix()
      contact.setMatrixAt(s>0?1:0,temp.matrix)
      // Swing opposite the legs, with the shoulder attached to the torso.
      const angle=.34*s*pace-.05
      tmp.set(s*.205*width,1.37,0).applyQuaternion(rig.body.quaternion).add(rig.body.position)
      const {x:ax,y:ay,z:az}=tmp
      leg.arm.rotation.x=angle
      pivot(leg.arm,s*.205*width,1.37,0,ax,ay,az)
      leg.forearm.rotation.x=angle-.39
      pivot(leg.forearm,s*.255*width,1.10,0,ax+s*.05*width,ay-.27*cos(angle),az-.27*sin(angle))
      shade.line(.16,hip.x,h,0,knee.x,knee.y,knee.z)
      shade.line(.14,knee.x,knee.y,knee.z,ankle.x,ankle.y,ankle.z)
      shade.line(.128,side,ankle.y,ankle.z,side,ankle.y-.06,ankle.z+.14)
      shade.line(.128,ax,ay,az,ax,h,-.45*sin(angle-.16))
    }
    contact.instanceMatrix.needsUpdate=true
  }
  // The flat 40 m north walk ends before the steps and the shuttle crossing.
  const radius=12,straight=134,half=straight+PI*radius,speed=4.18
  function ridePath(index,time,out){
    const d=60+index*(half+4)+time*speed,sign=d%(2*half)<half?1:-1,u=d%half
    const angle=max(0,u-straight)/radius
    out.set(-sign*radius*cos(angle),ground(0,316)+.12,321+sign*(min(u,straight)-straight/2+radius*sin(angle)))
    return {d,u,yaw:angle+(sign<0?PI:0)}
  }
  function ride({root,pose,shade},index,time,eye){
    const {d,u,yaw}=ridePath(index,time,root.position)
    root.rotation.set(0,yaw,0,'YXZ')
    root.visible=root.position.distanceToSquared(eye)<106**2
    shade.start(root,skyUniform.sunDir.value,root.position.distanceToSquared(eye)<50**2&&quality!=='eco')
    if(!root.visible)return
    const bend=smooth(straight-1,straight+1,u)*(1-smooth(half-1,half,u))
    pose(d,bend*Math.atan(1.08/radius),bend*Math.atan(speed*speed/(9.81*radius)))
    shade.line(.33,0,.97,-.22,0,1.38,.09)
    shade.line(.205,0,1.46,.16,0,1.63,.17)
    for(const s of sides){
      shade.line(.148,.13*s,.98,-.19,.15*s,.27,-.07)
      shade.line(.096,.19*s,1.35,.09,.27*s,1.04,.46)
      shade.line(.055,0,.34,s*.54,0,.85,s*.3)
      for(let j=0;j<16;j++){
        const a=j*PI/8,b=a+PI/8
        shade.line(.048,0,.345*(1+cos(a)),s*.54+.345*sin(a),0,.345*(1+cos(b)),s*.54+.345*sin(b))
      }
    }
  }
  // Position the lens relative to the same clock as the actors. On stairs
  // follow earlier footfalls to keep the camera inside the handrails.
  const subject=V(),other=V()
  function track(key,state){
    const time=max(0,breezeTime.value-epoch),eye=state.target
    if(key==='class-steps'){
      position(climb,time,subject)
      position(climb,time,eye,11)
      eye.x=mix(eye.x,-36.55,.81*(1-smooth(.05,1.7,abs(eye.x-subject.x))))
      eye.y+=1.65
      subject.y+=1
    }else{
      const pair=key==='class-pair'
      let yaw
      if(pair){
        const first=position(companions[0],time,subject),second=position(companions[1],time,other)
        subject.lerp(other,.5)
        yaw=Math.atan2(sin(first.yaw)+sin(second.yaw),cos(first.yaw)+cos(second.yaw))
      }else yaw=ridePath(0,time,subject).yaw
      const ahead=pair?3.82:4.7,side=pair?-3.33:-4.35
      eye.set(subject.x+ahead*sin(yaw)+side*cos(yaw),subject.y+1.6,subject.z+ahead*cos(yaw)-side*sin(yaw))
      subject.y+=.91
    }
    state.yaw=Math.atan2(eye.x-subject.x,eye.z-subject.z)
    state.pitch=Math.atan2(eye.y-subject.y,hypot(eye.x-subject.x,eye.z-subject.z))
  }
  function near(eye){
    return abs(eye.x)<76&&eye.z>13&&eye.z<437&&abs(eye.y-mingyuanSteps.height(eye.z))<30||afterClass.near(eye)
  }
  let active=false
  function update(eye){
    afterClass.update(eye,walk)
    if(building)return
    const visible=abs(eye.x)<150&&eye.z> -78&&eye.z<510&&abs(eye.y)<142
    if(!visible&&!active)return
    active=visible
    const time=max(0,breezeTime.value-epoch)
    for(const actor of walkers)walk(actor,time,eye)
    for(let i=0;i<bikes.length;i++)ride(bikes[i],i,time,eye)
  }
  function restart(){epoch=breezeTime.value}
  return {build,bind,clearLane,near,update,restart,track}
})()
