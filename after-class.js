// Modelled teaching exits feed the same three doors used by first-person walks.
// Each path is sampled once in world metres, including its indoor continuation.
const afterClass=(()=>{
  const road=i=>campusRoads[i][1]
  function trip(style,school,start,normal,via){
    const door=diningDoors[style],site=diningSites[style]
    return {school,start,facing:Math.atan2(...normal),door,via,key:'lunch-'+site.key,
      label:school+' → '+site.name,epoch:0}
  }
  const trips=[
    trip(0,'地球科学学院',collegeExteriors.earth.start,collegeExteriors.earth.normal,[
      ...road(106),...road(0).slice(56,60),...road(16).slice(1,5).reverse(),road(17)[1],diningDoors[0].at(0,18.87)
    ]),
    trip(1,'格物楼1栋',[-101.8655,-603.7855],[-.9361,.35174],[
      ...road(94).slice(2),road(0)[43],classStreets.gewu.at(100.26,6.36),diningDoors[1].at(10.4,15.24)
    ]),
    trip(2,'文汇楼3栋',[458,70.93],[.079,.997],classStreets.wenhui())
  ]
  const find=key=>trips.find(t=>t.key===key)
  const actors=[],rate=2.03,spacing=56
  // The paired glass leaves slide across the dark recess. The interior
  // uses clear glass so the existing projection of the plaza stays visible.
  function glass(inside){
    const map=texture(256,512,(g,w,h)=>{
      const tint=g.createLinearGradient(0,0,w,h)
      tint.addColorStop(0,inside?'#cfeee920':'#476878')
      tint.addColorStop(.55,inside?'#bddde715':'#263e4a')
      tint.addColorStop(1,inside?'#6a8da321':'#547072')
      g.fillStyle=tint;g.fillRect(0,0,w,h)
      g.fillStyle='#e4fbff12'
      g.beginPath();g.moveTo(154,0);g.lineTo(221,0);g.lineTo(18,h);g.lineTo(-31,h);g.fill()
      g.fillStyle='#d9bd88';g.fillRect(0,296,w,13)
      g.fillStyle='#263841';g.fillRect(10,190,11,151)
      g.fillStyle='#ecc384';g.fillRect(13,192,6,148)
      g.strokeStyle='#253539';g.lineWidth=11;g.strokeRect(0,0,w,h)
      g.strokeStyle='#92a2a1';g.lineWidth=1.5;g.strokeRect(6,6,w-12,h-12)
    })
    return new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:inside,depthWrite:!inside})
  }
  const outer=glass(false),inner=glass(true)
  function panels(parent,material,x,y,z,yaw,width){
    const pair=new T.Group()
    pair.position.set(x,y+1.22,z);pair.rotation.y=yaw;parent.add(pair)
    for(const side of sides){
      const pane=new T.Mesh(forms.plane,material)
      pane.scale.set(side*width,2.42,1)
      pair.add(pane)
    }
    const move=amount=>{
      pair.children[1].position.x=width*.5+amount*1.05
      pair.children[0].position.x=-pair.children[1].position.x
    }
    move(0)
    return move
  }
  function insideDoors(group,door){
    const move=panels(group,inner,0,0,-.14,0,1.62)
    return ()=>move(door.slide)
  }
  function windowFrame(door){
    return door.approaching?floor(breezeTime.value*7):0
  }
  // Walk near the kerb along each road. Keep the shared junctions and
  // crosswalks as anchors, with a short diagonal approach to each one.
  function atSide(start,via,door){
    const pts=door.style===0?[start,collegeExteriors.earth.front(0,10),via[0]]:[start,via[0]]
    for(let i=1;i<via.length;i++){
      const [x,z]=via[i-1],[u,v]=via[i],length=hypot(u-x,v-z)
      const walkway=classStreets.verge(door.style,i)
      if(walkway)pts.push(...walkway)
      else if(door.style!==2&&length>12&&i<via.length-1){
        const inset=min(length*.35,7)/length,offset=door.style===0&&i>=3&&i<=4?3.93:2.67
        for(const f of [inset,1-inset])pts.push([mix(x,u,f)-(v-z)*offset/length,mix(z,v,f)+(u-x)*offset/length])
      }
      pts.push(via[i])
    }
    pts.push(door.at(0,8))
    return pts.map(([x,z])=>new T.Vector2(x,z))
  }
  // Round only the junctions. A spline through the full road network would
  // cut across the inside of long bends and miss the foot of the stairs.
  function layout(t){
    const {start,facing,door}=t
    const pts=atSide(start,t.via,door)
    const line=new T.CurvePath()
    let previous=pts[0]
    for(let i=1;i<pts.length-1;i++){
      const p=pts[i],a=pts[i-1],b=pts[i+1]
      const r=min(4.1,.42*p.distanceTo(a),.42*p.distanceTo(b))
      const before=p.clone().lerp(a,r/p.distanceTo(a)),after=p.clone().lerp(b,r/p.distanceTo(b))
      line.add(new T.LineCurve(previous,before))
      line.add(new T.QuadraticBezierCurve(before,p,after))
      previous=after
    }
    line.add(new T.LineCurve(previous,pts.at(-1)))
    const n=Math.round(line.getLength()/.625)
    const mid=[V(start[0]-.59*sin(facing),0,start[1]-.59*cos(facing))]
    for(let i=0;i<=n;i++){
      const p=line.getPoint(i/n)
      mid.push(V(p.x,0,p.y))
    }
    function mark(v){
      const [x,z]=door.at(0,v)
      mid.push(V(x,0,z))
    }
    if(door.style===1){
      const {start,tread,count}=zhiweiSteps
      for(const v of [7.38,6.76,6.14])mark(v)
      for(let i=0;i<count;i++)mark(start-(i+.5)*tread)
      for(const v of [3,2.4,1.8,1.2,.6])mark(v)
    }else for(let i=12;i>0;i--)mark(i*8/13)
    t.threshold=mid.length
    for(let i=0;i<=23;i++)mark(-i*.60)
    t.stop=mid.length
    mid.push(mid.at(-1).clone(),mid.at(-1).clone())
    t.bounds=new T.Box3()
    t.lanes=sides.map(side=>{
      const path=mid.map((p,i)=>{
        const dir=mid[min(i+1,mid.length-1)].clone().sub(mid[max(0,i-1)])
        const angle=i>=t.threshold?door.a+PI:Math.atan2(dir.x,dir.z)
        // Split into the two central queues only after passing the tables.
        const offset=side*(.49+1.51*smooth(16,23,i-t.threshold))
        const x=p.x+offset*cos(angle),z=p.z-offset*sin(angle)
        let y=i>=t.threshold?door.landing:floorAt(x,z)
        if(i<4)y=door.style===0?collegeExteriors.earth.landing:max(y,ground(...start)+.022)
        if(i>n&&door.style===1){
          const v=door.local(x,z)[1]+.59,{start,tread,rise,count}=zhiweiSteps
          y=diningSites[1].y+.24+rise*clamp(Math.ceil((start-v)/tread),0,count)
        }else if(i>n)y=door.landing
        t.bounds.expandByPoint(V(x,y,z))
        return {x,y,z,yaw:angle}
      })
      return path
    })
    t.bounds.expandByScalar(67)
    t.stops=[4,Math.round(n*.54),t.threshold-24,t.stop-3]
  }
  function build(){
    for(const t of trips){
      layout(t)
      const {start:[x,z],door,facing}=t,[u,v]=door.at(0,.264)
      const level=door.style===0?collegeExteriors.earth.landing:ground(x,z)
      t.exit=panels(scene,outer,x+.35*sin(facing),level,z+.35*cos(facing),facing,1.13)
      t.entrance=panels(scene,outer,u,door.landing,v,door.a,1.62)
    }
    // The three districts are separate. Reuse the same six pairs in the
    // visible district, not one skeleton per student along every road.
    const shirts=[0xc46030,0x1e6469,0x355687,0xe7b44f,0x962f3f,0xebdfc5,0x467768,0x916384,0xb38d72,0x46567a,0xb84731,0x719bb0]
    shirts.forEach((shirt,i)=>{
      const route={commute:true,path:[],pace:1,offset:0,shirt,companion:i%2?1:-1,
        pants:i%3?0x35394a:0x455d70,bag:i%5!==4,pack:i%2?0xb76c3f:0x273c4e,
        jacket:i%3===0,ponytail:i%3===0,glasses:i%4===1}
      pedestrian(i,0,0,0,'walking',route)
    })
  }
  function flow(){
    if(minute>=705&&minute<=740||minute>=1050&&minute<=1090)return 1
    if(minute>=680&&minute<=770||minute>=1030&&minute<=1120)return 2
    return 0
  }
  const near=eye=>!!flow()&&trips.some(t=>t.bounds.containsPoint(eye))
  const phase=t=>(breezeTime.value-t.epoch)*rate
  let district
  function update(eye,walk){
    const t=trips.find(t=>t.bounds.containsPoint(eye)),every=flow()
    const focus=t&&studio.follow===t.key
    if(!district&&!t)return
    if(district&&district!==t){
      district.entrance(0);district.exit(0)
    }
    district=t
    for(const actor of actors)actor.used=false
    let leaving=0,arriving=0,approaching=false
    if(t&&(every||focus)){
      const clock=phase(t),count=actors.length/2
      for(let j=Math.ceil((-6-clock)/spacing);j<=(t.stop+10-clock)/spacing;j++){
        if((j!==0||!focus)&&(!every||j%every))continue
        const step=clock+j*spacing
        leaving=max(leaving,1-smooth(2,5,abs(step-2)))
        arriving=max(arriving,1-smooth(2,5,abs(step-t.threshold-.65)))
        if(step<0)continue
        if(step<t.threshold+1&&step>t.threshold-42)approaching=true
        const p=t.lanes[0][min(t.stop,floor(step))]
        if((eye.x-p.x)**2+(eye.z-p.z)**2>64**2)continue
        const slot=((j%count)+count)%count
        for(let k=0;k<2;k++){
          const actor=actors[slot*2+k],{root,route}=actor
          const progress=clamp(step-k*.37,1,t.stop)
          const inside=step>=t.threshold+.9
          if(inside&&building!==diningInterior)continue
          const parent=inside?t.door.interior.room:scene
          if(root.parent!==parent)parent.add(root)
          route.path=t.lanes[k];route.waiting=progress===t.stop
          actor.used=true
          walk(actor,progress,eye)
        }
      }
    }
    if(t){
      const {door}=t
      if(walking&&!focus){
        const [u,v]=door.local(eye.x,eye.z)
        if(abs(u)<1.5)arriving=max(arriving,1-smooth(.95,2.45,abs(v)))
      }
      door.slide=arriving;door.approaching=approaching
      t.entrance(arriving);t.exit(leaving)
    }
    for(const actor of actors)if(!actor.used&&actor.root.visible){
      actor.root.visible=false;actor.shade.start(actor.root,skyUniform.sunDir.value)
    }
  }
  function seek(key,section){
    const t=find(key)
    interrupt()
    studio.follow=key
    t.epoch=breezeTime.value-t.stops[section]/rate
    redraw()
  }
  // Sample the midpoint of the two lanes. A trailing camera follows previous
  // footfalls, keeping the lens on the same pavement around tight corners.
  const subject=V()
  function centre(t,step,out){
    const j=clamp(step-.68,0,t.stop),i=floor(j),f=j-i
    const a=t.lanes[0],b=t.lanes[1]
    const axis=k=>.5*mix(a[i][k]+b[i][k],a[i+1][k]+b[i+1][k],f)
    out.set(axis('x'),axis('y'),axis('z'))
  }
  // A stationary, walkable viewpoint beside the passing pair. Re-selecting
  // the same street starts the same composition even after a long tour.
  function streetView({trip,step,side}){
    const t=trips[trip],eye=state.target
    t.epoch=breezeTime.value-step/rate
    centre(t,step-12,eye)
    centre(t,step+3,subject)
    const yaw=Math.atan2(eye.x-subject.x,eye.z-subject.z)
    eye.x+=cos(yaw)*side;eye.z-=sin(yaw)*side
    eye.y=floorAt(eye.x,eye.z)+1.57
    state.yaw=Math.atan2(eye.x-subject.x,eye.z-subject.z)
    state.pitch=Math.atan2(eye.y-subject.y-1.12,hypot(eye.x-subject.x,eye.z-subject.z))
  }
  function track(key){
    const t=find(key),step=min(t.stop+2,phase(t)),door=t.door
    const inside=step>=t.threshold+.9
    if(inside&&!building)enterRoom(door.name)
    else if(!inside&&building)walkMode(true)
    const eye=state.target
    centre(t,step,subject)
    const opening=step<10
    if(opening){
      const dist=6.17+.19*step
      eye.set(t.start[0]+dist*sin(t.facing),subject.y,t.start[1]+dist*cos(t.facing))
    }else if(inside&&step<t.threshold+9){
      centre(t,step+7.8,eye)
    }else centre(t,step-7.7,eye)
    eye.y+=opening?1.53:1.73
    subject.y+=opening?2.02-.87*smooth(4,8,step):1.09
    state.yaw=Math.atan2(eye.x-subject.x,eye.z-subject.z)
    state.pitch=Math.atan2(eye.y-subject.y,hypot(eye.x-subject.x,eye.z-subject.z))
    state.r=0
    const stage=opening?0:step<t.stops[2]-.001?1:step<t.threshold+9?2:3
    const bar=$('classStops')
    if(bar.dataset.stage!==String(stage)){
      bar.dataset.stage=stage
      for(let i=0;i<bar.children.length;i++)bar.children[i].setAttribute('aria-pressed',String(i===stage))
    }
    if($('photoPlace').textContent!==t.label)$('photoPlace').textContent=t.label
    if(step>=t.stop+2&&studio.live){
      studio.follow=null;studio.animation(false)
    }
  }
  return {trips,find,build,bind:actor=>actors.push(actor),near,update,seek,streetView,track,insideDoors,windowFrame}
})()
