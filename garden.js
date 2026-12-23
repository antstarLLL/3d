const tree=plantTree,hedge=plantHedge
function pot(x,y,z){
  part('cone',0xc98c5a,x,y+.71,z,1.02,1.41,1.02)
  post(plaster,x,y+1.34,z,1.1,.26)
  part('crown',0x588845,x,y+1.79,z,1.42,.82,1.42)
  for(let i=0;i<11;i++)part('ball',pick([0xe14563,0xf87893,0xffbbab]),x+sin(i*4),y+2.06+rand()*.32,z+cos(i*4),.44,.4,.42)
}
// Baked-looking pools use the same night dimmer as the campus accents.
// Instanced planes add no lights, shadow maps, or render passes.
const gardenPool=new T.MeshBasicMaterial({map:glow,color:0xffb454,transparent:true,
  opacity:.28,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,
  polygonOffsetFactor:-1,polygonOffsetUnits:-1})
gardenPool.onBeforeCompile=shader=>{
  shader.uniforms.gardenNight=gymLight
  shader.fragmentShader='uniform float gardenNight;\n'+shader.fragmentShader
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
    'diffuseColor.a *= gardenNight;\n#include <opaque_fragment>')
}
function warmPool(x,y,z,w,d=w){
  part('plane',0xffffff,x,y+.025,z,w,d,1,0,gardenPool,-PI/2)
}
function hangingLantern(x,y,z,size=1){
  // Red lacquer collars, gilded ribs, and a compact amber silk body.
  post(0x392d25,x,y+.96*size,z,.035*size,.72*size)
  part('crown',0xffc881,x,y,z,.47*size,.66*size,.47*size,0,lightMat)
  for(const h of [-.55,.55]){
    part('post',0x923d24,x,y+h*size,z,.34*size,.12*size,.34*size)
    part('post',0xd8a258,x,y+(h+.08)*size,z,.36*size,.045*size,.36*size)
  }
  for(let k=0;k<8;k++){
    const a=k*PI/4
    post(0x9f6436,x+.43*size*cos(a),y,z+.43*size*sin(a),.025*size,.98*size)
  }
  post(0xb25d2c,x,y-.83*size,z,.052*size,.48*size)
  const [u,v]=world(x,z)
  bulbs.push(u,y,v)
}
function lamp(x,y,z){
  post(iron,x,y+2.64,z,.105,5.61)
  post(iron,x,y+.47,z,.25,.98)
  part('ball',ivory,x,y+5.73,z,.51,.63,.51,0,lightMat)
  part('spire',iron,x,y+6.32,z,.62,.45,.62)
  const [u,v]=world(x,z)
  bulbs.push(u,y+5.7,v)
  warmPool(x,y+.055,z,9.2,9.2)
}
// People use one indexed, colored mesh per 32m section. All body parts share
// visibility, so distant walkers never lose individual limbs to primitive LOD.
const pedestrianSections=new Map(),pedestrianMeshes=[]
const pedestrianMaterial=new T.MeshLambertMaterial({vertexColors:true})
function pedestrian(x,y,z,a){
  frame(x,z,a,()=>{
    // Keep these three global RNG draws in their original order: planting and
    // the rest of the campus depend on the shared random sequence.
    const pants=pick([0x2b4761,0x383748,0x272637]),shirt=pick([0xffebc6,0x24608e,0x9a3b34,0xeeeadd,0x305755,0xe09840]),bag=rand()<.55
    let seed=(Math.imul(Math.round(ox*100),73856093)^Math.imul(Math.round(oz*100),19349663)^Math.round(a*10000))>>>0
    const local=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const height=.94+local()*.12,width=.91+local()*.18,stride=.08+local()*.19
    const skin=[0xe7a87e,0xc99068,0xf1c3a0,0xb67a53][floor(local()*4)]
    const hair=[0x29282a,0x40332d,0x504139][floor(local()*3)],longHair=local()<.27,shortSleeves=local()<.45
    const key=floor(ox/32)+','+floor(oz/32)
    let section=pedestrianSections.get(key)
    if(!section){section={positions:[],colors:[],indices:[]};pedestrianSections.set(key,section)}
    const {positions,colors,indices}=section
    function vertex(p,color){
      const [u,v]=world(p[0]*width,p[2])
      positions.push(u,y+p[1]*height,v)
      const c=rgb(color);colors.push(c.r,c.g,c.b)
    }
    // Six-sided rings give shoulders, joints and shoes a soft faceted outline.
    // Each ring is [center x,y,z, horizontal radius, depth radius].
    function rings(color,rows,n=6){
      const start=positions.length/3
      for(const r of rows)for(let i=0;i<n;i++){
        const t=TAU*i/n
        vertex([r[0]+cos(t)*r[3],r[1],r[2]+sin(t)*r[4]],color)
      }
      for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){
        const k=start+j*n+i,l=start+j*n+(i+1)%n
        indices.push(k,k+n,l,l,k+n,l+n)
      }
      for(let i=1;i<n-1;i++){
        indices.push(start,start+i,start+i+1)
        const end=start+(rows.length-1)*n
        indices.push(end,end+i+1,end+i)
      }
    }
    // Tapered limbs follow hip/knee/ankle and shoulder/elbow/wrist positions.
    function limb(color,from,to,r0,r1){
      const axis=V(...to).sub(V(...from)).normalize()
      const u=V().crossVectors(axis,V(0,0,1)).normalize(),v=V().crossVectors(axis,u),start=positions.length/3,n=5
      for(const [p,r] of [[from,r0],[to,r1]])for(let i=0;i<n;i++){
        const t=TAU*i/n,q=V(...p).addScaledVector(u,cos(t)*r).addScaledVector(v,sin(t)*r)
        vertex([q.x,q.y,q.z],color)
      }
      for(let i=0;i<n;i++){
        const j=start+i,k=start+(i+1)%n
        indices.push(j,k,j+n,k,k+n,j+n)
      }
      for(let i=1;i<n-1;i++)indices.push(start,start+i+1,start+i,start+n,start+n+i,start+n+i+1)
    }
    for(const s of [-1,1]){
      const hip=[s*.095,.87,0],knee=[s*.11,.49,s*stride*.45+.035],ankle=[s*.115,.105,s*stride]
      limb(pants,hip,knee,.085,.066);limb(pants,knee,ankle,.067,.047)
      rings(0x343238,[[ankle[0],.025,ankle[2]+.055,.077,.145],[ankle[0],.085,ankle[2]+.04,.078,.137],[ankle[0],.125,ankle[2],.055,.085]])
      const shoulder=[s*.205,1.37,0],elbow=[s*.255,1.10,-s*stride*.65],wrist=[s*.23,.88,-s*stride]
      if(shortSleeves){
        const cuff=[s*.23,1.23,-s*stride*.3]
        limb(shirt,shoulder,cuff,.087,.079);limb(skin,cuff,elbow,.061,.05)
      }else limb(shirt,shoulder,elbow,.085,.065)
      limb(shortSleeves?skin:shirt,elbow,wrist,.055,.041)
      rings(skin,[[wrist[0],.83,wrist[2],.041,.038],[wrist[0],.915,wrist[2],.044,.04]],5)
    }
    rings(shirt,[[0,.84,0,.155,.115],[0,1.02,0,.166,.12],[0,1.34,0,.225,.13],[0,1.405,0,.155,.105]])
    rings(skin,[[0,1.39,0,.058,.06],[0,1.48,0,.061,.063]],6)
    // Adult head is about one eighth of body height; the face points +z.
    rings(skin,[[0,1.465,.01,.06,.067],[0,1.51,.014,.095,.085],[0,1.64,0,.104,.093],[0,1.70,-.008,.079,.078]],8)
    rings(hair,[[0,1.635,-.018,.108,.088],[0,1.72,-.012,.094,.081],[0,1.75,-.014,.042,.041]],8)
    if(longHair)rings(hair,[[0,1.43,-.071,.104,.045],[0,1.63,-.066,.111,.054]],6)
    if(bag){
      const bagColor=[pants,0x636b59,0x7e5947][floor(local()*3)]
      rings(bagColor,[[0,.98,-.19,.12,.065],[0,1.29,-.19,.145,.085],[0,1.35,-.17,.105,.065]])
      for(const s of [-1,1])limb(bagColor,[s*.13,1.36,.045],[s*.12,1.03,.12],.016,.016)
    }
    shade(0,y,0,1.54,.85)
  })
}
function finishPedestrians(){
  for(const section of pedestrianSections.values()){
    const g=new T.BufferGeometry()
    g.setIndex(section.indices)
    g.setAttribute('position',new T.Float32BufferAttribute(section.positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(section.colors,3))
    g.computeVertexNormals();g.computeBoundingSphere()
    const mesh=new T.Mesh(g,pedestrianMaterial)
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh);pedestrianMeshes.push(mesh)
  }
  pedestrianSections.clear()
}
// Call with a world-space Vector3 camera position when the camera moves.
function updatePedestrianLOD(eye){
  for(const mesh of pedestrianMeshes){
    const bounds=mesh.geometry.boundingSphere
    mesh.visible=eye.distanceToSquared(bounds.center)<(270+bounds.radius)**2
  }
}
const waterClock={value:0},waterTint={value:rgb(0x4daaa4)}
const lakeMaterial=new T.ShaderMaterial({
  uniforms:{t:waterClock,tint:waterTint,fogColor:{value:scene.fog.color},density:{value:scene.fog.density}},
  side:T.DoubleSide
})
function gazebo(x,z,r=7){
  const y=-23.56
  mark(x,z,r*1.7,r*1.7)
  disc(0x999083,x,y,z,r+.69,1.04)
  disc(0xd9c7a8,x,y+.402,z,r+.81,.241)
  disc(0x877869,x,y+.228,z,r+.73,.112)
  for(let i=0;i<6;i++){
    const a=i*PI/3
    post(0xa34428,x+.78*r*cos(a),y+3.56,z+.78*r*sin(a),.31,6.7)
    const cap=(s,h,t=0)=>[x+r*s*cos(a+t),y+h,z+r*s*sin(a+t)]
    // Columns, interlocking brackets and rafters catch the lantern light.
    post(0x918676,...cap(.78,.79),.48,.49)
    post(0xdac191,...cap(.78,1.09),.41,.13)
    post(0x712e24,...cap(.78,5.84),.43,.33)
    for(let j=0;j<3;j++){
      const u=.037+.035*j
      beam(j===1?0x804331:0x483727,cap(.78,5.94+j*.21,-u),cap(.78,5.94+j*.21,u),.19,.31)
      beam(0x793924,cap(.72,6.02+j*.22),cap(.85+.07*j,6.02+j*.22),.23,.18)
    }
    const end=PI/3
    for(const side of sides)beam(0x5e3122,cap(.78,5.21),cap(.78,6.48,side*.24),.16)
    beam(0x65372b,cap(.78,5.9),cap(.78,5.9,end),.19,.23)
    beam(0x462a1e,cap(.78,6.41),cap(.78,6.41,end),.28,.32)
    for(let j=1;j<10;j++){
      const t=j/10
      beam(0xa06b39,cap(.78,5.93,t*end),cap(.78,6.37,t*end),.086)
    }
    const lx=x+.64*r*cos(a),lz=z+.64*r*sin(a)
    hangingLantern(lx,y+5.65,lz,.9)
    warmPool(lx,y+.53,lz,5.2)
    // Warm inner fascia follows the existing hexagonal roof edge.
    const nx=x+.78*r*cos(a+PI/3),nz=z+.78*r*sin(a+PI/3)
    beam(0x9d6638,[x+.78*r*cos(a),y+6.65,z+.78*r*sin(a)],[nx,y+6.65,nz],.22)
    for(let j=0;j<2;j++){
      const p=(n,s,h)=>[x+r*s*cos(a+n*PI/3),y+h,z+r*s*sin(a+n*PI/3)]
      const h=6+j*3,s=1.3-j*.41
      triangle(0x3c5457,p(0,s,h+1.35),p(.5,s*.866,h+.15),p(.5,0,h+4.76))
      triangle(0x425764,p(1,s,h+1.35),p(.5,s*.866,h+.15),p(.5,0,h+4.76))
      // The thin ridges follow the two triangular roof planes.
      for(const side of [0,1]){
        const edge=p(side,s,h+1.35),mid=p(.5,s*.866,h+.15),top=p(.5,0,h+4.76)
        for(let m=1;m<=8;m++){
          const pt=edge.map((v,k)=>mix(v,mid[k],m/8))
          pt[1]+=.045
          beam(0x29414a,pt,top,.067,.082)
        }
        beam(0x432f25,edge,mid,.42,.22)
      }
      beam(0x273e43,p(0,s,h+1.35),p(.5,0,h+4.76),.26)
      beam(0xd4a263,p(0,s,h+1.35),p(.5,s*.866,h+.15),.32)
      beam(0xd4a263,p(1,s,h+1.35),p(.5,s*.866,h+.15),.32)
    }
  }
  warmPool(x,y+.535,z,r*1.8)
  post(0x80572a,x,y+14,z,.15,2.11)
  for(const [h,b] of [[13.8,.5],[14.12,.34],[14.44,.19]])post(0xb78a47,x,y+h,z,b,.21)
  part('crown',0xcf9643,x,y+14.77,z,.26,.36,.26)
  part('spire',0xf2bb68,x,y+15.22,z,.14,.65,.14)
}
function zehu(){
  for(let i=1;i<=4;i++)basin('泽湖'+i,-23.74,lakeMaterial)
  basin('楠湖',.18,eastWaterMaterial())
  gazebo(403,404);gazebo(449,347,5.6)
  const bridgeZ=454
  for(let j=-23;j<=23;j++){
    const y=-23.76+2.87*cos(j*PI/46)
    const x=418+j*2.05
    if(j%5===0)for(const s of sides)post(granite,x,(y-27)/2,bridgeZ+s*1.62,.67,y+27)
    box(plaster,x,y,bridgeZ,2.1,.46,5.3)
    if(j%10===0)for(const s of sides){
      const z=bridgeZ+s*2.47
      post(0x77513a,x,y+1.57,z,.28,.5)
      part('post',0xffdb9b,x,y+1.64,z,.21,.28,.21,0,lightMat)
      part('spire',0x655044,x,y+1.9,z,.34,.22,.34)
      const [u,v]=world(x,z)
      bulbs.push(u,y+1.64,v)
      warmPool(x,y+.235,bridgeZ+s*1.35,4.4,3.1)
    }
    for(const s of sides){
      post(ivory,x,y+.56,bridgeZ+s*2.47,.13,1.49)
      box(coping,x,y+1.22,bridgeZ+s*2.47,2.1,.18,.24)
    }
  }
  for(let j=0;j<8;j++){
    const x=range(351,389),z=range(338,371)
    part('crown',ivory,x,-23.33,z,1,.58,.68)
    post(ivory,x+.69,-22.68,z,.17,1.41)
    part('ball',ivory,x+.89,-22.02,z,.39,.29,.26)
    box(0xd57e28,x+1.24,-22.04,z,.36,.14,.19)
  }
}
function nearWater(x,z){return lakeOutlines.some(b=>inOutline(x,z,b))}
function gymApproach(x,z){
  if(x> -975||x< -1060||z> -290||z< -420)return false
  const u=(x+973)*cos(eastAngle)-(z+357)*sin(eastAngle)
  const v=(x+973)*sin(eastAngle)+(z+357)*cos(eastAngle)
  return u< -36&&u> -73&&abs(v)<16.7
}
function insideSports(x,z){
  if(x>-755)return false
  if(hypot(x+1189,z+360)<31)return true
  const u=x*cos(eastAngle)-z*sin(eastAngle),v=x*sin(eastAngle)+z*cos(eastAngle)
  return (u< -805&&u> -956&&v< -665&&v> -797)||
    (u> -953&&u< -881&&v> -602&&v< -486)||(u> -780&&u< -680&&v> -789&&v< -679)
}
function inBlock(x,z,r=1){
  return mapSolids.some(b=>inOutline(x,z,b,r>1?r:0))||footprints.some(b=>{
    const a=x-b.x,v=z-b.z
    if(abs(a)>b.w+b.d+r||abs(v)>b.w+b.d+r)return false
    return abs(a*cos(b.a)-v*sin(b.a))<b.w/2+r&&abs(v*cos(b.a)+a*sin(b.a))<b.d/2+r
  })
}
function planting(){
  // Small groups of flowering trees frame the walk to the terraces.
  for(const s of sides){
    for(let j=0;j<11;j++)tree(s*(49+4*sin(j*.56)),113+9*j,range(8,10),j%4?'elm':'cherry')
    for(let j=0;j<23;j++){
      const z=48+3.1*j,x=105+8*sin(.1*z)
      for(let k=0;k<3;k++)hedge(s*(x+k*1.38),ground(x,z),z,2.2)
    }
  }
  for(const s of sides){
    for(let j=0;j<11;j++){
      const z=104+j*11.4
      tree(s*39,z,range(8,12.4),j%4===0?'cherry':'elm')
      if(j%2===0)lamp(s*33,ground(33,z),z)
    }
    for(let j=0;j<11;j++){
      const z=12+j*8.36
      tree(s*91,z,range(8,14),j%4<2?'cherry':'elm')
      if(j%2===0)lamp(s*84.3,ground(84,z),z)
    }
    for(let i=0;i<50;i++){
      const z=45+i*1.22,x=s*(90+9*sin(i*.072))
      hedge(x,ground(x,z),z,1.69)
      for(let k=0;k<4;k++){
        const u=x+s*(1+rand()*3.7)
        part('ball',pick([0xe96072,0xfa9b77,0xd33559,0xf77298]),u,ground(u,z)+.65,z+rand(),1.1,.75,1.07)
      }
    }
    for(let i=0;i<18;i++){
      const z=351+i*6.85
      if(z>407&&z<432)continue
      if(z<405){tree(s*27,z,7.65,'elm');hedge(s*22,ground(22,z),z,1.58)}
      else tree(s*62,z,9.5,'pine')
      if(i%3===0)lamp(s*22,ground(22,z),z)
    }
    for(let j=0;j<7;j++)tree(s*(86+rand()*11),-27+j*7,range(8,13),j%2?'pine':'elm')
  }
  const avoid=new Set(),cell=(x,z)=>Math.round(x/5)*1000+Math.round(z/5)
  for(const path of paths)for(let j=0;j<path.pts.length;j++){
    const p=path.pts[j],n=path.pts[min(path.pts.length-1,j+1)]
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)avoid.add(cell(p.x+5*a,p.z+5*b))
    if(path.road&&j%5===0){
      const a=Math.atan2(n.x-p.x,n.z-p.z)
      for(const s of sides){
        const x=p.x+s*cos(a)*(path.w/2+4.5),z=p.z-s*sin(a)*(path.w/2+4.5)
        if(gymApproach(x,z)||abs(x-194)<126&&z<-368&&z>-627||abs(x)<91&&z>-35&&z<485||x<-980&&z>-165&&z<-50||insideSports(x,z)||inBlock(x,z,3)||nearWater(x,z))continue
        tree(x,z,range(7,11.5),j%20?'elm':'cherry',ground(x,z),(hypot(x,z)<210||x<-808&&z>-439))
      }
    }
  }
  for(let i=0;i<17900;i++){
    const x=range(-1390,1140),z=range(-1170,730),dist=hypot(x,z)
    if(gymApproach(x,z)||x< -1004&&x> -1081&&z> -171&&z< -48||abs(x)<89&&z>-31&&z<494||insideSports(x,z)||nearWater(x,z)||avoid.has(cell(x,z)))continue
    if(abs(x-148)<22&&z>-102&&z<-25||abs(x-194)<129&&z<-355&&z>-620||x>270&&x<510&&z<-99&&z>-252||inBlock(x,z,4))continue
    const close=dist<205||abs(x)<138&&abs(z)<300||x<-782&&x>-1210&&z>-442&&z<3||x>300&&x<560&&z>283&&z<568
    if(!close&&rand()<.27)continue
    const h=close?range(5,11.8):range(6,14)+smooth(470,1000,dist)*6
    tree(x,z,h,pick(['elm','elm','elm','pine','pine','elm',dist<360?'cherry':'elm']),ground(x,z),close)
  }
  for(let i=0;i<1000;i++){
    const x=range(-223,223),z=range(-251,-34)
    if(inBlock(x,z,3)||avoid.has(cell(x,z))||x>107&&z<-25&&x<179&&z>-111)continue
    tree(x,z,range(6,14),rand()<.42?'pine':'elm',ground(x,z),false)
  }
  for(let i=0;i<86;i++){
    const z=pick([range(31,41),range(94,105),range(111,155),range(222,280)]),x=range(-27,27)
    pedestrian(x,ground(x,z)+.13,z,rand()*TAU)
  }
  for(let i=0;i<40;i++){
    const z=range(46,86),x=pick(sides)*range(49,81)
    pedestrian(x,ground(x,z)+.14,z,rand()*TAU)
  }
  for(const {x:cx,z:cz,ring} of lakeOutlines){
    for(let j=0;j<ring.length;j+=2){
      const [u,v]=ring[j],a=Math.atan2(u-cx,v-cz)
      const x=u+sin(a)*6,z=v+cos(a)*6
      if(nearWater(x,z)||abs(z-454)<5||x< -990&&z> -158||inBlock(x,z,2)||insideSports(x,z))continue
      if(j%4===0)tree(x,z,range(6,11),pick(['willow','elm','pine']))
      hedge(x,ground(x,z),z,1.24)
      for(let k=0;k<7;k++)post(0x899a57,u+range(-.88,.88),ground(u,v)+.86,v+range(-.83,.83),.065,range(.7,2))
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(bulbs,3))
  scene.add(new T.Points(g,halos))
}
const halos=new T.PointsMaterial({map:glow,size:5.6,depthWrite:false,transparent:true,blending:T.AdditiveBlending,opacity:0})
function build(){
  land();routes();districts();zehu();eastDistrict();planting();siteDetails();lakesideWillow();settleGround();finishPlanting();finishPedestrians();finish()
}

// A single tapered, wind-shaped willow silhouettes against the low western sky.
// The fine shoots and leaves share one buffer with the trunk, including in the mirror.
function lakesideWillow(){
  let sequence=913
  const random=()=>((sequence=Math.imul(sequence,1664525)+1013904223>>>0)/4294967296)
  const positions=[],colors=[],indices=[]
  function point(p,c){positions.push(...p);colors.push(c.r,c.g,c.b)}
  const wood=rgb(0x59412c),leaf=rgb(0x8c9747),up=V(0,1,0)
  function limb(a,b,r,t,n=5){
    const axis=b.clone().sub(a).normalize(),u=V().crossVectors(axis,abs(axis.y)>.96?V(1,0,0):up).normalize()
    const v=V().crossVectors(axis,u)
    const offset=positions.length/3
    for(let i=0;i<n;i++){
      const dir=u.clone().multiplyScalar(cos(TAU*i/n)).addScaledVector(v,sin(TAU*i/n))
      point(a.clone().addScaledVector(dir,r),wood);point(b.clone().addScaledVector(dir,t),wood)
      const j=offset+2*i,k=offset+2*((i+1)%n)
      indices.push(j,k,j+1,k,k+1,j+1)
    }
  }
  const root=V(409,-24.36,387.6),knee=root.clone().add(V(-.48,1.55,.33)),fork=root.clone().add(V(-1.34,3.56,-.24))
  limb(root,knee,.73,.47,8);limb(knee,fork,.49,.38,8)
  for(let j=0;j<9;j++){
    const a=j*2.4,tip=fork.clone().add(V(cos(a)*2.8-1,1.9+random()*3.6,sin(a)*2.75))
    const mid=fork.clone().lerp(tip,.5).add(V(random()-.5,random()*.8,.24))
    limb(fork,mid,.245,.147);limb(mid,tip,.161,.076)
    for(let k=0;k<5;k++){
      const angle=a+random()*2.1-1.05
      const end=tip.clone().add(V(cos(angle)*2.5,random()*1.77,sin(angle)*2.94))
      const knot=tip.clone().lerp(end,.51).add(V(-.21,.43,0))
      limb(tip,knot,.074,.041);limb(knot,end,.043,.014)
      for(let m=0;m<6;m++){
        let prev=knot.clone().lerp(end,random())
        const length=1.57+random()*3.17,sway=random()*.84+.21
        const c=leaf.clone().multiplyScalar(.56+random()*.86)
        for(let i=0;i<9;i++){
          const q=prev.clone().add(V(-.064+(random()-.5)*.18,-length*(.045+.016*i),sway*(.31-.047*i)*sin(angle)))
          const j=positions.length/3
          point(prev,c);point(q,c);point(q.clone().add(V(.025,.11,.052)),c)
          indices.push(j,j+1,j+2)
          for(const sign of [-1,1]){
            const n=positions.length/3
            point(prev,c);point(prev.clone().add(V(random()*.24,-.12,.09*sign)),c)
            point(prev.clone().add(V(.12,-.24-random()*.3,sign*(.07+random()*.18))),c)
            indices.push(n,n+1,n+2)
          }
          prev=q
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();g.computeBoundingSphere()
  const willow=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  willow.receiveShadow=willow.castShadow=true
  nearBeds.push(willow);scene.add(willow);rootShade(root.x,root.z,6)
}
