// A simulated north-gate service. Positions are in campus metres, not a
// surveyed stop or a published timetable. Local +Z is the front of the bus.
const northShuttle=(()=>{
  const deck=-28.808,centre=V(0,deck,426),bus=new T.Group(),wheels=[],doors=[]
  const green=0x166462,trim=0x203038,milk=0xf5efde,gold=0xe3ac54
  const onPlatform=(x,z)=>x>=-29.2&&x<=-13.1&&z>=432.53&&z<=437.85
  const near=eye=>eye.distanceToSquared(centre)<112**2
  const stop=-25.4,radius=3.68,span=94,bend=PI*radius,lap=2*(span+bend)
  // A centre line with tangent semicircles at the junctions.
  // Ease into the kerb over the last 10 m. Sample the actual cambered deck.
  function track(distance){
    const d=(distance+span/2+stop+lap)%lap
    const side=d<span+bend?1:-1,u=d%(span+bend),a=max(0,u-span)/radius
    const x=side*(min(span,u)-span/2+radius*sin(a))
    const pullIn=side>0?.57*(1-smooth(2,13,abs(x-stop))):0
    const mid=426.1+max(0,x+1)*1.1/48.7+max(0,-1-x)*.2/47.5
    const z=mid+side*radius*cos(a)+pullIn
    return V(x,roadFloor(x,z),z)
  }
  // Each interval ends at a known distance and speed. Slow before the
  // front axle turns and wait for the rear axle to clear the curve.
  const pause=7,cruise=3.25,turnSpeed=1.86,legs=[]
  let period=pause
  function leg(end,speed){
    const prev=legs.at(-1),from=prev?.end??0,v=prev?.speed??0
    const seconds=2*(end-from)/(v+speed)
    legs.push({from,end,v,speed,seconds,at:period})
    period+=seconds
  }
  leg(5,cruise)
  for(const at of [span/2-stop,span/2-stop+span+bend]){
    leg(at-7,cruise)
    leg(at-1.5,turnSpeed)
    leg(at+bend+1.5,turnSpeed)
    leg(at+bend+7,cruise)
  }
  leg(lap-5,cruise)
  leg(lap,0)
  let start=0,cast,display,berth,clock=0,trip=0
  function arrive(elapsed=0){
    start=breezeTime.value-elapsed
    libraryWalkers.last=-1
  }
  function distanceAt(t){
    if(t<=pause)return 0
    const {from,v,speed,seconds,at}=legs.find(l=>t<=l.at+l.seconds)
    const u=(t-at)/seconds
    // Integral of a smoothstep speed ramp, independent of rendering FPS.
    return from+seconds*(v*u+(speed-v)*u*u*u*(1-.5*u))
  }
  function blocked(x,z){
    if(abs(x+17.28)<3.27&&abs(z-436.26)<1.23)return true
    if(abs(x+25.9)<2.89&&abs(z-436.34)<.76||hypot(x+22,z-433.2)<.45)return true
    if(!bus.visible)return false
    const dx=x-bus.position.x,dz=z-bus.position.z,a=bus.rotation.y
    return abs(dx*cos(a)-dz*sin(a))<1.02&&abs(dx*sin(a)+dz*cos(a))<2.52
  }
  function panel(parent,x,y,z,w,h,yaw,map,lit=false){
    const mat=lit?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map})
    const face=new T.Mesh(forms.plane,mat)
    face.position.set(x,y,z);face.rotation.y=yaw
    face.scale.set(w,h,1);parent.add(face)
    return face
  }
  // The two students trade places on each lap. Measure their path out
  // from the door, then bend to separate waiting spots on the platform.
  function transfer(mesh,side){
    const leaving=side===(trip%2===0?1:-1)
    const duration=2.57,ease=.27,r=1.42,straight=1.19
    const length=straight+r*PI/2,pace=length/(duration-ease)
    const elapsed=clock-(leaving?1.02:3.18)
    const u=clamp(elapsed,0,duration),remaining=duration-u
    const travelled=u===duration?length:pace*(u<ease?.5*u*u/ease:remaining<ease?
      duration-ease-.5*remaining*remaining/ease:u-.5*ease)
    const speed=pace*min(1,u/ease,remaining/ease)
    const d=leaving?travelled:length-travelled
    const bend=max(0,d-straight)/r
    const out=.382+min(d,straight)+r*sin(bend)
    const forward=.54+side*r*(1-cos(bend))
    function floorHeight(offset){
      const lip=smooth(.77,.98,offset),kerb=smooth(1.12,1.37,offset)
      return mix(mix(.282,.21,lip),deck-berth.y,kerb)
    }
    const height=floorHeight(out)
    if(d===0){
      // A standing rider follows the chassis, including pitch and bank.
      mesh.position.set(-out,height,forward).applyMatrix4(bus.matrix)
    }else{
      mesh.position.set(berth.x+forward,berth.y+height,berth.z+out)
    }
    const wait=PI+.51
    let facing
    if(leaving)facing=mix(bend,wait,smooth(duration-.15,duration+.47,elapsed))
    else{
      facing=mix(wait,PI+bend,smooth(-.52,.1,elapsed))
      facing*=1-smooth(duration-.07,duration+.93,elapsed)
    }
    mesh.rotation.y=side*facing+(d===0?bus.rotation.y-PI/2:0)
    const onBoard=out<1.27
    mesh.children[0].visible=!onBoard
    return {speed,phase:travelled/1.06,shadow:!onBoard,
      step:reach=>floorHeight(out+(leaving?reach:-reach))-height}
  }
  function board(){
    return texture(512,896,(c,w,h)=>{
      c.fillStyle='#f6f2e6';c.fillRect(0,0,w,h)
      c.fillStyle='#115752';c.fillRect(0,0,w,260)
      c.fillStyle='#fac46c';c.fillRect(0,247,w,13)
      c.fillStyle='#fff';c.font='bold 93px sans-serif';c.fillText('北 门 站',42,134)
      c.font='bold 32px sans-serif';c.fillText('NORTH GATE',48,202)
      c.fillStyle='#164842';c.font='bold 59px sans-serif';c.fillText('校园接驳车',42,370)
      c.font='26px sans-serif';c.fillText('CAMPUS  SHUTTLE',44,417)
      c.fillRect(74,524,8,186)
      for(const [i,label] of ['排队候车','先下后上','文明乘车'].entries()){
        c.fillStyle=i?'#164842':'#d79333'
        c.beginPath();c.arc(78,524+i*93,18,0,TAU);c.fill()
        c.font='bold 42px sans-serif';c.fillText(label,136,541+i*93)
      }
      c.fillStyle='#115752';c.fillRect(0,794,w,102)
      c.fillStyle='white';c.font='bold 40px sans-serif';c.fillText('自行车停放区  ←',45,862)
    })
  }
  function platform(){
    box(0xb9b5a7,-21.15,deck-.165,435.19,16.1,.33,5.32,0,stoneFinish)
    for(let j=0;j<28;j++){
      const x=-28.83+j*.566
      box(0xd0aa62,x,deck+.006,432.9,.557,.014,.337,0,stoneFinish)
      for(const z of [432.81,432.9,432.99])box(0xe1bb75,x,deck+.017,z,.51,.012,.031)
    }
    // Leave an aisle in front of the bench and a gap behind the original lamp.
    for(const x of [-28.38,-25.9,-23.42]){
      box(trim,x,deck+1.43,436.91,.103,2.86,.124,0,casing)
      box(0x829694,x,deck+.12,436.91,.19,.24,.2,0,casing)
      beam(trim,[x,deck+2.07,436.91],[x,deck+2.78,435.41],.093)
      box(trim,x,deck+2.76,435.97,.091,.12,2.49)
    }
    box(green,-25.9,deck+2.89,435.98,5.76,.18,2.66,0,casing)
    box(gold,-25.9,deck+2.856,434.644,5.74,.025,.02,0,casing)
    for(let i=0;i<17;i++)box(0x956039,-25.9,deck+2.783,434.77+i*.15,5.62,.04,.123)
    for(const x of [-26.99,-24.74]){
      box(ivory,x,deck+2.742,435.35,1.68,.045,.089,0,lightMat)
      warmPool(x,deck,435.35,4.1)
    }
    for(const x of [-26.92,-24.35]){
      box(trim,x,deck+.213,436.31,.09,.426,.51,0,casing)
      box(trim,x,deck+.61,436.54,.07,.82,.07,0,casing)
    }
    for(let j=0;j<5;j++){
      box(j%2?0x905833:0xa97144,-25.63,deck+.442,436.08+j*.1,3.32,.046,.088)
      if(j<4)box(0x936039,-25.63,deck+.63+j*.104,436.502,3.32,.084,.041)
    }
    const info=board()
    // Refresh the timetable texture only when the displayed second changes.
    const led=texture(768,112,()=>{}),ctx=led.image.getContext('2d')
    box(trim,-25.9,deck+2.45,434.91,2.96,.49,.118)
    panel(scene,-25.9,deck+2.45,434.847,2.84,.415,PI,led,true)
    let shown=''
    display=t=>{
      const text=t<.2?'已到站':t<3.15?'请先下车':t<5.85?'请上车':t<pause?'即将发车':'返站约 '+Math.ceil(period-t)+' 秒'
      if(shown===text)return
      shown=text
      ctx.fillStyle='#112224';ctx.fillRect(0,0,768,112)
      ctx.font='bold 55px sans-serif';ctx.textAlign='left'
      ctx.fillStyle='#e9edde';ctx.fillText('北门站',26,77)
      ctx.fillStyle=t<pause?'#ffbd55':'#77dfbb';ctx.textAlign='right';ctx.fillText(text,736,77)
      led.needsUpdate=true
    }
    box(green,-27.88,deck+1.42,436.45,.93,1.66,.096,0,casing)
    panel(scene,-27.88,deck+1.42,436.397,.87,1.55,PI,info)
    post(trim,-23.1,deck+1.22,435.66,.054,2.44)
    box(green,-23.1,deck+1.98,435.66,.091,1.117,.63)
    for(const s of sides)panel(scene,-23.1+s*.049,deck+1.98,435.66,.61,1.08,s*PI/2,info)
    for(let i=0;i<7;i++){
      const x=-19.96+i*.893
      for(const z of [435.74,436.65])post(0x617371,x,deck+.377,z,.029,.754)
      box(0x87968c,x,deck+.746,436.195,.056,.052,.957,0,casing)
      if(i===2)continue
      frame(x+.163,436.2,PI/2+.12*sin(i*1.57),()=>{
        libraryBicycle([0x257768,0xd49428,green,0x305575,0xad4c42,0x397a8f,0x545556][i],deck)
        if(i%2===0){
          box(trim,.606,deck+.728,0,.337,.028,.353)
          for(const s of sides){
            for(let k=0;k<6;k++){
              box(trim,.46+k*.058,deck+.834,.17*s,.009,.218,.011)
              box(trim,.606+.163*s,deck+.834,-.146+k*.058,.011,.218,.009)
            }
            box(trim,.606,deck+.94,.17*s,.342,.021,.015)
            box(trim,.606+.163*s,deck+.94,0,.016,.021,.336)
          }
        }
      })
    }
    for(const [x,z,a] of [[-26.83,435.56,2.8],[-25.91,435.49,-2.12],[-23.73,435.31,3.61],[-16.5,434.67,.16]])
      pedestrian(x,deck,z,a)
    for(const s of sides)pedestrian(stop+1.5*s,deck,433.57,0,'walking',{
      shirt:s>0?0xb55038:0x366687,pose:mesh=>transfer(mesh,s)
    })
  }
  function vehicle(){
    const enamel=new T.MeshStandardMaterial({roughness:.37,metalness:.17,envMapIntensity:.54})
    const glazing=new T.MeshStandardMaterial({roughness:.14,metalness:.29,envMapIntensity:.8,transparent:true,opacity:.59,depthWrite:false})
    const boxes=new Map()
    function block(color,x,y,z,w,h,d,material=enamel,tilt=0){
      if(!boxes.has(material))boxes.set(material,[])
      temp.position.set(x,y,z);temp.rotation.set(tilt,0,0);temp.scale.set(w,h,d);temp.updateMatrix()
      boxes.get(material).push([temp.matrix.clone(),rgb(color)])
    }
    // Seated figures share a single instanced mesh. The dashboard and
    // steering column sit on the driver's left side of the vehicle.
    const parts=[]
    function oval(color,x,y,z,w,h,d,tilt=0){
      temp.position.set(x,y,z);temp.rotation.set(tilt,0,0);temp.scale.set(w,h,d);temp.updateMatrix()
      parts.push([temp.matrix.clone(),rgb(color)])
    }
    function rider(x,z,shirt,skin,driver=false){
      oval(shirt,x,1.218,z,.225,.342,.162,.075)
      oval(skin,x,1.557,z+.027,.069,.101,.073)
      oval(skin,x,1.693,z+.045,.113,.146,.118)
      oval(0x27252b,x,1.764,z+.021,.122,.104,.132)
      oval(0x27252b,x,1.702,z-.032,.117,.113,.075)
      oval(skin,x,1.674,z+.159,.021,.023,.026)
      for(const s of sides){
        oval(0x352c29,x+.048*s,1.7,z+.151,.012,.007,.008)
        oval(0x293541,x+.1*s,.971,z+.186,.088,.09,.273)
        oval(0x293541,x+.1*s,.745,z+.415,.072,.241,.072,.05)
        oval(shirt,x+s*.202,1.297,z+.081,.071,.192,.081,-.41)
        oval(skin,x+s*.19,1.186,z+.265,.051,.049,.18,driver?-.48:.16)
        oval(skin,x+s*.166,driver?1.254:1.15,z+.405,.054,.042,.066)
      }
    }
    rider(.418,1.786,0x6b97a6,0xd19a73,true)
    rider(-.418,-1.716,0x9b513f,0xe3b18d)
    rider(.418,-.931,0xc5ab78,0xbf8963)
    rider(.418,.52,0x677268,0xf0c49c)
    const figures=new T.InstancedMesh(forms.crown,new T.MeshLambertMaterial(),parts.length)
    parts.forEach(([m,c],i)=>{figures.setMatrixAt(i,m);figures.setColorAt(i,c)})
    bus.add(figures)
    block(trim,0,1.024,2.179,1.651,.272,.292)
    block(trim,.418,1.137,2.155,.051,.309,.063,-.54)
    const steering=new T.Mesh(new T.TorusGeometry(.18,.016,6,24),new T.MeshLambertMaterial({color:trim}))
    steering.position.set(.418,1.25,2.137);steering.rotation.x=.73;bus.add(steering)
    // Cut a low floor between the wheel arches. Restore only the far
    // side of this bay so the entrance stays open through the body.
    const shape=new T.Shape()
    shape.moveTo(-2.27,.22)
    for(const z of [-1.48,1.48]){
      shape.lineTo(z-.396,.22);shape.lineTo(z-.396,.333)
      shape.absarc(z,.333,.396,PI,0,true);shape.lineTo(z+.396,.22)
    }
    shape.lineTo(2.27,.22);shape.quadraticCurveTo(2.38,.22,2.38,.38)
    shape.lineTo(2.38,.84);shape.lineTo(1.045,.84);shape.lineTo(1.045,.246)
    shape.lineTo(.035,.246);shape.lineTo(.035,.84);shape.lineTo(-2.38,.84);shape.lineTo(-2.38,.38)
    shape.quadraticCurveTo(-2.38,.22,-2.27,.22)
    const body=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:1.63,bevelThickness:.059,bevelSize:.011,bevelSegments:3}),new T.MeshStandardMaterial({color:milk,roughness:.34}))
    body.rotation.y=-PI/2;body.position.x=.815;body.receiveShadow=true;bus.add(body)
    block(milk,.491,.55,.54,.762,.597,1.014)
    block(trim,-.381,.267,.54,.986,.027,.98)
    block(trim,.491,.86,.54,.756,.04,1.02)
    for(const [z,len] of [[-1.174,2.44],[1.712,1.366]]){
      block(trim,0,.86,z,1.74,.04,len)
      block(0x405960,-.846,1.49,z,.014,1.24,len-.08,glazing)
    }
    block(0x405960,.846,1.49,0,.014,1.24,4.56,glazing)
    for(const s of sides)block(0x405960,0,1.49,s*2.282,1.7,1.24,.013,glazing)
    block(trim,0,2.137,0,1.773,.12,4.756)
    block(milk,0,2.218,0,1.821,.093,4.832)
    block(milk,0,2.285,-.27,1.57,.06,3.91)
    block(0xb8c5bf,0,2.395,-.61,1.24,.182,1.763)
    for(let j=0;j<11;j++)block(trim,0,2.49,-1.25+j*.126,1,.012,.059)
    const lamp=new T.MeshBasicMaterial(),rubber=0x182228
    const rim=texture(256,256,(c,w,h)=>{
      c.translate(w/2,h/2)
      function ring(r,color){c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=color;c.fill()}
      ring(128,'#3b4445');ring(118,'#c1c8c5');ring(108,'#6c7476');ring(99,'#bbc3c4')
      for(let i=0;i<8;i++){
        c.rotate(PI/4);c.fillStyle='#182426';c.fillRect(-15,64,30,27)
        c.fillStyle='#424949';c.fillRect(-7,37,14,14)
      }
      ring(31,'#6d7679');ring(24,'#dde3df')
    })
    const tire=new T.CylinderGeometry(.324,.324,.175,32)
    const tireMat=new T.MeshStandardMaterial({color:0x1b2126,roughness:.89})
    const hub=new T.MeshStandardMaterial({map:rim,roughness:.48,metalness:.33})
    const hubGeo=new T.CircleGeometry(.206,32)
    for(const s of sides){
      for(const z of [-1.48,1.48]){
        const wheel=new T.Group()
        const t=new T.Mesh(tire,tireMat);t.rotation.z=PI/2
        const face=new T.Mesh(hubGeo,hub);face.position.x=.089*s;face.rotation.y=s*PI/2
        wheel.add(t,face);wheel.position.set(.786*s,.321,z)
        wheels.push(wheel);bus.add(wheel)
      }
      for(const [z,len] of s>0?[[0,4.755]]:[[-1.174,2.44],[1.712,1.33]]){
        block(green,s*.878,.792,z,.018,.122,len)
        block(gold,s*.879,.708,z,.019,.027,len)
      }
      block(green,s*.877,.428,s>0?0:-.51,.016,.358,s>0?2.08:1.06)
      for(const z of [-2.29,-1.21,.036,1.044,2.29]){
        block(rubber,s*.85,1.49,z,.067,1.236,abs(z)>2?.122:.069)
      }
      block(trim,s*.856,1.752,-1.12,.053,.047,2.3)
      for(const y of [.262,.529])block(trim,0,y,s*2.422,1.56,.083,.073)
      for(const y of [.361,.401,.441])block(trim,s*.535,y,2.426,.42,.024,.032)
      block(trim,s*.41,1.212,2.321,.653,.02,.018)
      block(trim,s*.25,1.08,2.317,.019,.266,.017)
      block(trim,s*.928,1.968,1.966,.47,.049,.07)
      block(trim,s*1.122,1.817,1.96,.118,.336,.19)
      block(0xa5bdc4,s*1.122,1.821,1.862,.104,.289,.018)
      block(trim,s*.56,.593,2.419,.46,.205,.052)
      block(0xfff6db,s*.555,.618,2.449,.339,.076,.016,lamp)
      block(0xffaf44,s*.737,.547,2.448,.051,.039,.013,lamp)
      block(0xaa3427,s*.644,.596,-2.424,.188,.336,.04)
      block(0xfa4b37,s*.644,.672,-2.449,.156,.078,.012,lamp)
      for(const z of [-1.92,-1.14,-.37,.34,1.57]){
        if(s<0&&z===.34)continue
        block(0x284c51,s*.418,1.12,z,.564,.57,.121,enamel,-.126)
        block(0x405e63,s*.418,.89,z+.189,.556,.101,.448)
        block(0xc1ad7a,s*.418,1.432,z-.046,.39,.164,.126)
      }
      block(0xb79963,s*.726,1.706,-1.11,.041,.042,2.13)
    }
    // Glazed two-leaf passenger door and a lower tread on the kerb side.
    const doorGlass=glazing.clone()
    doorGlass.color.setHex(0x405960)
    block(trim,-1.043,.171,.54,.357,.068,.96)
    block(gold,-1.196,.207,.54,.045,.01,.935)
    block(gold,-.838,.286,.54,.046,.012,.96)
    for(const z of [.039,1.041]){
      block(trim,-.879,1.175,z,.045,1.802,.045)
      block(gold,-.667,1.245,z,.033,.719,.035)
    }
    for(const s of sides){
      const leaf=new T.Group()
      leaf.name='shuttle-door'
      const pieces=[
        [trim,0,1.18,-.224,.04,1.8,.036],[trim,0,1.18,.224,.04,1.8,.036],
        [trim,0,2.032,0,.04,.082,.45],[green,0,.536,0,.039,.505,.438],
        [trim,0,.827,0,.043,.074,.45],[gold,-.025,.74,0,.014,.027,.43],
        [gold,-.025,1.06,-s*.145,.018,.28,.031]
      ]
      const rails=new T.InstancedMesh(forms.box,enamel,pieces.length)
      pieces.forEach(([col,x,y,z,w,h,d],i)=>{
        rails.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
        rails.setColorAt(i,rgb(col))
      })
      const glass=new T.Mesh(forms.box,doorGlass)
      glass.scale.set(.016,1.135,.427);glass.position.y=1.428
      leaf.add(rails,glass);bus.add(leaf);doors.push(leaf)
    }
    block(trim,0,1.966,2.307,1.704,.311,.083)
    block(trim,0,1.407,2.3,.046,1.037,.049)
    const plate=texture(384,112,c=>{
      c.fillStyle='#1c625e';c.fillRect(0,0,384,112)
      c.fillStyle='#fffaec';c.textAlign='center';c.font='bold 77px sans-serif';c.fillText('校内  01',192,85)
    })
    panel(bus,0,.393,2.471,.484,.139,0,plate)
    const led=texture(768,128,(c,w,h)=>{
      c.fillStyle='#101d20';c.fillRect(0,0,w,h)
      c.fillStyle='#ffbf55';c.textAlign='center';c.font='bold 89px sans-serif';c.fillText('校 园 接 驳',384,96)
      c.fillStyle='#0b12184a'
      for(let i=0;i<w;i+=5)c.fillRect(i,0,1,h)
      for(let j=0;j<h;j+=5)c.fillRect(0,j,w,1)
    })
    panel(bus,0,1.966,2.352,1.51,.251,0,led,true)
    const badge=texture(768,128,(c,w,h)=>{
      c.fillStyle='#155d59';c.fillRect(0,0,w,h)
      c.fillStyle='#fff8df';c.textAlign='center';c.font='bold 62px sans-serif';c.fillText('云南大学',384,68)
      c.font='bold 28px sans-serif';c.fillText('Y U N N A N   U N I V E R S I T Y',384,108)
    })
    for(const s of sides)panel(bus,s*.89,.494,-.467,1.016,.214,s*PI/2,badge)
    for(const [material,list] of boxes){
      const mesh=new T.InstancedMesh(forms.box,material,list.length)
      list.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
      mesh.receiveShadow=material!==lamp;bus.add(mesh)
    }
    const shade=new T.Mesh(forms.plane,ao)
    shade.scale.set(4.55,8.24,1);shade.position.y=.045;shade.rotation.x=-PI/2
    bus.add(shade);scene.add(bus)
    // Project an inexpensive vehicle silhouette without invalidating the
    // campus-wide static shadow atlas every time the shuttle moves.
    const mask=texture(192,192,()=>{})
    const shadow=new T.Mesh(forms.plane,new T.MeshBasicMaterial({
      map:mask,transparent:true,depthWrite:false,color:0x131f2a
    }))
    shadow.rotation.x=-PI/2;shadow.position.y=.054
    shadow.scale.set(13,13,1);bus.add(shadow)
    const c=mask.image.getContext('2d'),last=V()
    cast=yaw=>{
      const sun=skyUniform.sunDir.value
      shadow.visible=sun.y>.05
      if(!shadow.visible)return
      const length=2.19/max(.48,sun.y)
      const dx=-(sun.x*cos(yaw)-sun.z*sin(yaw))*length
      const dz=-(sun.x*sin(yaw)+sun.z*cos(yaw))*length
      if(hypot(last.x-dx,last.z-dz)<.025&&last.y===sun.y)return
      last.set(dx,sun.y,dz)
      shadow.material.opacity=.43*smooth(.05,.33,sun.y)
      c.setTransform(192/13,0,0,192/13,96,96)
      c.clearRect(-7,-7,14,14);c.fillStyle='white';c.filter='blur(1.3px)'
      // Sweep the roof footprint along the light direction.
      c.beginPath()
      for(let i=0;i<=22;i++)c.rect(-.87+i/22*dx,-2.37+i/22*dz,1.74,4.74)
      c.fill();mask.needsUpdate=true
    }
  }
  function update(eye,time){
    bus.visible=near(eye)
    if(!bus.visible)return
    trip=floor((time-start)/period)
    clock=time-start-trip*period
    const t=clock,d=distanceAt(t)
    const open=smooth(.2,1,t)*(1-smooth(5.92,6.77,t))
    doors.forEach((door,i)=>door.position.set(-.912-.065*smooth(0,.18,open),0,
      .54+sides[i]*(.241+.493*smooth(.09,1,open))))
    display(t)
    const p=track(d),rear=track(d-1.48),front=track(d+1.48),axis=front.sub(rear)
    const yaw=Math.atan2(axis.x,axis.z)
    const bank=roadFloor(p.x+.5*cos(yaw),p.z-.5*sin(yaw))-roadFloor(p.x-.5*cos(yaw),p.z+.5*sin(yaw))
    bus.position.copy(p)
    bus.rotation.set(-Math.atan2(axis.y,hypot(axis.x,axis.z)),yaw,Math.atan(bank),'YXZ')
    bus.updateMatrix()
    cast(yaw)
    const turn=(d+span/2+stop)%(span+bend)
    const steering=-.58*smooth(span-1,span+1,turn)*(1-smooth(span+bend-2,span+bend,turn))
    for(const wheel of wheels)wheel.rotation.set(d/.324,wheel.position.z>0?steering:0,0,'YXZ')
  }
  function sound(){
    if(!bus.visible)return null
    const speed=(distanceAt(min(period,clock+.05))-distanceAt(max(0,clock-.05)))/.1
    const door=sin(PI*clamp((clock-.2)/.8))+sin(PI*clamp((clock-5.92)/.85))
    return {position:bus.position,speed,door}
  }
  return {deck,near,onPlatform,blocked,arrive,update,sound,build(){berth=track(0);platform();vehicle()}}
})()
