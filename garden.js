const tree=plantTree,hedge=plantHedge
function pot(x,y,z,k=1){
  part('cone',0xc98c5a,x,y+.71*k,z,1.02*k,1.41*k,1.02*k)
  post(plaster,x,y+1.34*k,z,1.1*k,.26*k)
  part('crown',0x588845,x,y+1.79*k,z,1.42*k,.82*k,1.42*k)
  for(let i=0;i<11;i++)part('ball',pick([0xe14563,0xf87893,0xffbbab]),x+sin(i*4)*k,y+(2.06+rand()*.32)*k,z+cos(i*4)*k,.44*k,.4*k,.42*k)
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
const pedestrianMaterial=landscapeLighting(new T.MeshLambertMaterial({vertexColors:true}))
function pedestrian(x,y,z,a,pose='standing',route=null){
  const reading=pose==='reading',moving=pose==='walking',stairs=pose==='stairs'
  frame(x,z,a,()=>{
    // Keep these three global RNG draws in their original order: planting and
    // the rest of the campus depend on the shared random sequence.
    const denim=pick([0x2b4761,0x383748,0x272637]),top=pick([0xffebc6,0x24608e,0x9a3b34,0xeeeadd,0x305755,0xe09840]),carry=rand()<.55
    const actor=route?.path,shirt=route?.shirt??top,pants=route?.pants??denim,bag=route?.bag??carry
    let seed=(Math.imul(Math.round(ox*100),73856093)^Math.imul(Math.round(oz*100),19349663)^Math.round(a*10000))>>>0
    const local=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const height=reading?1:.94+local()*.12,width=.91+local()*.18,stride=moving?0:stairs?route.stride:.08+local()*.19
    const skin=[0xe7a87e,0xc99068,0xf1c3a0,0xb67a53][floor(local()*4)]
    const hair=[0x29282a,0x40332d,0x504139][floor(local()*3)],longHair=route?.ponytail??(local()<.27),shortSleeves=local()<.45
    if(actor)route.width=width
    const key=moving?Symbol():floor(ox/32)+','+floor(oz/32)
    let section=pedestrianSections.get(key)
    if(!section){section={positions:[],colors:[],indices:[]};pedestrianSections.set(key,section)}
    const {positions,colors,indices}=section
    const close=reading||moving||pose==='chatting'||stairs&&route.detail
    if(moving){section.joints=[];section.route=route}
    function joint(name,side=0){
      if(moving)section.joints.push({start:positions.length/3,name,side})
    }
    function vertex(p,color){
      const px=p[0]*width
      let py=p[1]*(moving?1:height),pz=p[2]
      if(reading){
        // Pivot the upper body towards the book, keeping the shoes grounded.
        if(py>1.42){
          const h=py-1.43
          py=1.43+.8*h-.6*pz;pz=.6*h+.8*pz
        }
        pz+=.17*max(0,py-.87);py-=.35
      }
      if(moving)positions.push(px,py,pz)
      else{
        const [u,v]=world(px,pz)
        positions.push(u,y+py,v)
      }
      const c=rgb(color);colors.push(c.r,c.g,c.b)
    }
    // Six-sided rings give shoulders, joints and shoes a soft faceted outline.
    // Each ring is [center x,y,z, horizontal radius, depth radius].
    function rings(color,rows,n=close?12:6){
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
      const u=V().crossVectors(axis,abs(axis.z)>.97?V(0,1,0):V(0,0,1)).normalize(),v=V().crossVectors(axis,u),start=positions.length/3,n=close?10:5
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
      const hip=[s*.095,moving?.912:.87,0],knee=reading?[s*.125,.875,.425]:[s*.11,.49,moving?0:s*stride*.45+.035]
      const ankle=reading?[s*.14,.455,.47+s*.048]:[s*.115,.105,s*stride]
      if(stairs){
        const lift=-s*cos(a)*route.rise/(2*height)
        ankle[1]+=lift
        knee[1]+=lift*.63
        knee[2]+=max(0,lift)*1.55
      }
      joint('thigh',s)
      limb(pants,hip,knee,close?.097:.085,close?.078:.066)
      joint('shin',s)
      if(close){
        const [x,h,z]=knee
        rings(pants,[[ankle[0],ankle[1]-.015,ankle[2],.056,.061],
          [ankle[0],ankle[1]+.024,ankle[2],.065,.066],
          [ankle[0],ankle[1]+.05,ankle[2],.058,.06],
          [x,h-.162,mix(z,ankle[2],.42),.073,.08],[x,h-.046,z,.074,.077],
          [x,h+.018,z,.081,.08],[x,h+.069,z-.012,.061,.056],[x,h+.082,z-.021,.032,.024]])
      }else limb(pants,knee,ankle,.067,.047)
      joint('shoe',s)
      const foot=ankle[1]-.105
      if(close){
        const x=ankle[0],z=ankle[2]
        rings(0xe5dfce,[[x,foot+.002,z+.05,.058,.135],[x,foot+.01,z+.05,.067,.145],[x,foot+.029,z+.05,.067,.146]])
        rings(reading?0x89573b:0x384350,[[x,foot+.027,z+.05,.066,.143],[x,foot+.057,z+.048,.066,.137],
          [x,foot+.085,z+.016,.061,.094],[x,foot+.114,z-.014,.054,.065]])
        for(let j=0;j<3;j++)limb(0xf2ebdf,[x-.032,foot+.089-j*.006,z+.074+j*.017],[x+.032,foot+.089-j*.006,z+.074+j*.017],.004,.004)
      }else rings(0x343238,[[ankle[0],foot+.008,ankle[2]+.055,.077,.145],[ankle[0],foot+.085,ankle[2]+.04,.078,.137],[ankle[0],foot+.125,ankle[2],.055,.085]])
      joint('arm',s)
      const shoulder=[s*.205,1.37,0],elbow=reading?[s*.22,1.08,.134]:[s*.255,1.10,-s*stride*.65]
      const wrist=reading?[s*.151,1.135,.372]:[s*.23,.88,-s*stride]
      if(close){
        rings(shirt,[[elbow[0],elbow[1]-.035,elbow[2],.055,.057],
          [elbow[0],elbow[1]+.019,elbow[2],.072,.073],[s*.236,1.26,elbow[2]*.45,.077,.084],
          [s*.203,1.355,0,.083,.089],[s*.192,1.399,0,.065,.072],[s*.177,1.419,0,.035,.041]])
      }else if(shortSleeves){
        const cuff=[s*.23,1.23,reading?.067:-s*stride*.3]
        limb(shirt,shoulder,cuff,.087,.079);limb(skin,cuff,elbow,.061,.05)
      }else limb(shirt,shoulder,elbow,.085,.065)
      joint('forearm',s)
      const end=close?wrist.map((v,i)=>mix(elbow[i],v,.84)):wrist
      limb(!close&&shortSleeves?skin:shirt,elbow,end,close?.07:.055,close?.052:.041)
      if(close){
        limb(rgb(shirt).multiplyScalar(.65),end,wrist,.051,.044)
        limb(skin,[wrist[0]-s*.026,wrist[1]-.006,wrist[2]+.019],[wrist[0]-s*.043,wrist[1]+.014,wrist[2]+.044],.015,.011)
      }
      if(close){
        const [x,h,z]=wrist
        rings(skin,[[x,h-.063,z+.01,.019,.025],[x,h-.047,z+.012,.033,.042],
          [x,h-.014,z,.036,.041],[x,h+.023,z,.032,.035]])
      }else rings(skin,[[wrist[0],wrist[1]-.05,wrist[2],.041,.038],[wrist[0],wrist[1]+.035,wrist[2],.044,.04]],5)
      if(reading){
        // Book covers and page blocks travel with the same pedestrian LOD.
        const cover=positions.length/3
        for(const pages of [false,true]){
          const start=positions.length/3,side=pages?.159:.171,rise=pages?.026:0
          for(const [ax,az] of [[0,-1],[1,-1],[1,1],[0,1]]){
            vertex([s*side*ax,1.126+rise+ax*.039+az*.059,.367+az*.096],pages?0xf6e9c9:0x265d5f)
          }
          const k0=start,k1=start+1,k2=start+2,k3=start+3
          if((s>0)===pages)indices.push(k0,k2,k1,k2,k0,k3)
          else indices.push(k0,k1,k2,k2,k3,k0)
        }
        for(const j of [0,1,2]){
          const a=cover+j,b=a+1
          if(s>0)indices.push(a,b,b+4,a,b+4,a+4)
          else indices.push(a,b+4,b,a,a+4,b+4)
        }
        for(let j=0;j<9;j++){
          const z=.294+j*.017,h=1.154+(z-.367)*.615
          const end=j%4?.132:.096
          limb(0x857968,[s*.023,h+.006,z],[s*end,h+.245*end,z],.0012,.0012)
        }
      }
    }
    joint('body')
    if(close){
      const trim=rgb(shirt).multiplyScalar(.62)
      rings(shirt,[[0,.83,0,.168,.116],[0,.87,0,.193,.145],[0,.91,.012,.186,.134],
        [0,.938,.013,.198,.145],[0,.966,.005,.179,.129],[0,1.05,.012,.17,.127],
        [0,1.236,.018,.193,.144],[0,1.335,.008,.22,.134],[0,1.383,0,.211,.115],
        [0,1.424,0,.152,.101],[0,1.441,0,.086,.079]],18)
      rings(trim,[[0,.832,0,.18,.131],[0,.866,0,.196,.147]])
      rings(trim,[[0,1.421,0,.113,.099],[0,1.462,0,.089,.084]])
      rings(0xe6e1d9,[[0,1.451,0,.082,.076],[0,1.47,0,.079,.073]])
      for(const s of [-1,1]){
        const cord=[[s*.048,1.407,.111],[s*.046,1.33,.148],[s*.056,1.232,.173],[s*.061,1.177,.165]]
        for(let i=1;i<cord.length;i++)limb(0xe8d7b4,cord[i-1],cord[i],.004,.004)
        limb(trim,[s*.096,1.06,.119],[s*.153,.956,.103],.007,.008)
      }
      if(actor){
        if(route.jacket){
          limb(0xb6ac97,[0,.876,.147],[0,1.39,.139],.005,.005)
          rings(trim,[[0,1.39,-.04,.16,.125],[0,1.452,-.066,.13,.099],[0,1.47,-.08,.108,.077]])
        }else{
          rings(trim,[[0,1.219,.018,.194,.145],[0,1.273,.014,.206,.147]])
          rings(0xf6e8cd,[[0,1.274,.014,.207,.148],[0,1.285,.013,.208,.148]])
        }
      }
    }else rings(shirt,[[0,.84,0,.155,.115],[0,1.02,0,.166,.12],[0,1.34,0,.225,.13],[0,1.405,0,.155,.105]])
    rings(skin,[[0,1.39,0,.058,.06],[0,1.48,0,.061,.063]],6)
    if(actor)joint('head')
    // Adult head is about one eighth of body height; the face points +z.
    if(close){
      rings(skin,[[0,1.467,.044,.034,.049],[0,1.49,.026,.065,.078],[0,1.541,.006,.086,.105],
        [0,1.581,0,.089,.105],[0,1.615,0,.09,.108],[0,1.665,-.008,.084,.087]],20)
      rings(hair,[[0,1.501,-.076,.067,.042],[0,1.573,-.051,.099,.083],[0,1.635,-.027,.107,.11],
        [0,1.666,-.01,.104,.116],[.01,1.706,-.006,.093,.101],[.012,1.735,-.012,.067,.073],[.01,1.747,-.017,.026,.038]],18)
      for(let j=-6;j<=6;j++){
        const x=j*.0135,z=.089-.052*(j/6)**2
        limb(hair,[x+.017,1.697,z-.015],[x,1.621+.019*cos(j*.82)-.023*(j/6)**2,z],.026,.012)
      }
    }else{
      rings(skin,[[0,1.465,.01,.06,.067],[0,1.51,.014,.095,.085],[0,1.64,0,.104,.093],[0,1.70,-.008,.079,.078]],8)
      rings(hair,[[0,1.635,-.018,.108,.088],[0,1.72,-.012,.094,.081],[0,1.75,-.014,.042,.041]],8)
    }
    if(longHair){
      rings(hair,[[0,1.43,-.071,.104,.045],[0,1.63,-.066,.111,.054]],6)
      if(actor){
        rings(hair,[[0,1.354,-.204,.026,.016],[0,1.441,-.197,.052,.033],[0,1.545,-.17,.042,.046],[0,1.61,-.103,.046,.031]])
        rings(0xc69f69,[[0,1.544,-.171,.044,.047],[0,1.56,-.163,.044,.046]])
      }
    }
    if(close){
      for(const s of [-1,1]){
        rings(skin,[[s*.098,1.535,0,.014,.019],[s*.1,1.59,0,.016,.019]],6)
        limb(hair,[s*.016,1.599,.107],[s*.055,1.596,.086],.004,.003)
        limb(0x30211b,[s*.021,1.578,.105],[s*.052,1.58,.086],.004,.003)
        rings(0x422e21,[[s*.035,1.572,.098,.006,.004],[s*.035,1.582,.098,.007,.005]])
        if(actor&&route.glasses){
          for(let i=0;i<12;i++){
            const point=a=>[s*(.038+.031*cos(a)),1.58+.022*sin(a),.119-.011*cos(a)]
            limb(0x423832,point(i*PI/6),point((i+1)*PI/6),.002,.002)
          }
          limb(0x423832,[0,1.584,.13],[s*.009,1.584,.13],.002,.002)
          limb(0x423832,[s*.069,1.58,.108],[s*.101,1.583,0],.002,.002)
        }
      }
      rings(skin,[[0,1.538,.106,.014,.013],[0,1.548,.113,.012,.015],[0,1.595,.103,.008,.009]],8)
      rings(0x874e44,[[0,1.512,.107,.018,.005],[0,1.519,.107,.021,.005]],6)
    }
    if(bag&&!reading){
      if(actor)joint('pack')
      const bagColor=route?.pack??[pants,0x636b59,0x7e5947][floor(local()*3)]
      rings(bagColor,[[0,.98,-.19,.12,.065],[0,1.29,-.19,.145,.085],[0,1.35,-.17,.105,.065]])
      if(actor){
        rings(rgb(bagColor).multiplyScalar(.69),[[0,.99,-.24,.104,.044],[0,1.13,-.25,.11,.05],[0,1.16,-.24,.105,.045]])
        limb(0xac9c83,[-.081,1.13,-.279],[.081,1.13,-.279],.005,.005)
        limb(0xf3cc83,[.075,1.13,-.286],[.075,1.096,-.294],.006,.005)
      }
      for(const s of [-1,1]){
        if(moving){
          limb(bagColor,[s*.125,1.318,-.181],[s*.144,1.418,.016],.033,.025)
          limb(bagColor,[s*.144,1.418,.016],[s*.137,1.298,.136],.025,.022)
          limb(bagColor,[s*.137,1.298,.136],[s*.162,1.14,.108],.022,.018)
          limb(bagColor,[s*.162,1.14,.108],[s*.181,1.046,-.09],.018,.016)
        }else limb(bagColor,[s*.13,1.36,.045],[s*.12,1.03,.12],.016,.016)
      }
    }
    if(!moving)shade(0,reading?.26:y,0,1.54,.85)
  })
}
function finishPedestrians(){
  for(const section of pedestrianSections.values()){
    const g=new T.BufferGeometry()
    g.setIndex(section.indices)
    g.setAttribute('position',new T.Float32BufferAttribute(section.positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(section.colors,3))
    g.computeVertexNormals();g.computeBoundingSphere()
    if(section.route?.path){campusLife.bind(g,section);continue}
    const mesh=new T.Mesh(g,pedestrianMaterial)
    if(section.joints){
      libraryWalkers.add(mesh,section.joints,section.route)
      continue
    }
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh);pedestrianMeshes.push(mesh)
  }
  pedestrianSections.clear()
}
// Call with a world-space Vector3 camera position when the camera moves.
function updatePedestrianLOD(eye){
  libraryWalkers.update(eye,breezeTime.value)
  for(const mesh of pedestrianMeshes){
    const bounds=mesh.geometry.boundingSphere
    mesh.visible=eye.distanceToSquared(bounds.center)<(270+bounds.radius)**2
  }
}
const zehuLower=-23.74
const waterClock={value:0},waterTint={value:rgb(0x4daaa4)}
const lakeMaterial=new T.ShaderMaterial({
  uniforms:{t:waterClock,tint:waterTint,fogColor:{value:scene.fog.color},density:{value:scene.fog.density}},
  side:T.DoubleSide
})
function gazebo(x,z,r=7){
  const y=ground(x,z)+.44
  // The lakeside path curves around the circular plinth close to its rim.
  const radius=r+.81
  footprints.push({x,z,radius,w:2*radius,d:2*radius,a:0})
  disc(0x999083,x,y,z,r+.69,1.04)
  disc(0xd9c7a8,x,y+.402,z,r+.81,.241)
  disc(0x877869,x,y+.228,z,r+.73,.112)
  for(let i=0;i<6;i++){
    const a=i*PI/3
    post(0xa34428,x+.78*r*cos(a),y+3.56,z+.78*r*sin(a),.31,6.7)
    const cap=(s,h,t=0)=>[x+r*s*cos(a+t),y+h,z+r*s*sin(a+t)]
    // Timber seating and an open lattice on four sides leave two entrances.
    if(i%3!==1)frame(x,z,-a-PI/6,()=>{
      const outer=.78*r*cos(PI/6),span=.78*r-.54
      for(const h of [1.03,1.19,1.77,1.91])
        box(h===1.91?0xa35131:0x77372a,outer,y+h,0,.14,.102,span)
      for(const side of sides){
        box(0x642d23,outer-.17,y+.75,side*span*.35,.34,.53,.19)
        box(0x9e5231,outer-.15+side*.145,y+.98,0,.27,.11,span)
      }
      const n=Math.ceil(span/.41)
      for(let j=0;j<n;j++){
        const u=span*((j+.5)/n-.5)
        box(0x884027,outer,y+1.47,u,.087,.54,.064)
        if(j<n-1)box(0x9a5838,outer,y+1.49,u+span/(2*n),.069,.069,span/n)
      }
    })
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
      // Sweep each run of tiles from a gently upswept eave to the cap.
      const top=p(.5,0,h+4.76)
      const count=j?16:24
      let last
      for(let k=0;k<=count;k++){
        const f=k/count
        const edge=[mix(x+r*s*cos(a),x+r*s*cos(a+PI/3),f),
          y+h+.16+1.22*pow(abs(2*f-1),2.7),mix(z+r*s*sin(a),z+r*s*sin(a+PI/3),f)]
        const mid=edge.map((v,i)=>mix(v,top[i],.43))
        mid[1]-=.51
        if(last){
          const color=k%3===0?0x354b50:0x3e5359
          quad(color,last.edge,edge,mid,last.mid)
          triangle(0x31484d,last.mid,mid,top)
          beam(0x543829,last.edge,edge,.31,.29)
          const lip=b=>[b[0],b[1]+.128,b[2]]
          beam(0xb7854f,lip(last.edge),lip(edge),.35,.065)
        }
        const rib=k===0||k===count?.238:.092
        beam(0x273e43,edge,mid,rib,rib*1.3)
        beam(0x273e43,mid,top,rib)
        last={edge,mid}
      }
    }
  }
  warmPool(x,y+.535,z,r*1.8)
  post(0x80572a,x,y+14,z,.15,2.11)
  for(const [h,b] of [[13.8,.5],[14.12,.34],[14.44,.19]])post(0xb78a47,x,y+h,z,b,.21)
  part('crown',0xcf9643,x,y+14.77,z,.26,.36,.26)
  part('spire',0xf2bb68,x,y+15.22,z,.14,.65,.14)
}
function zehu(){
  basin('泽湖1',zehuTrail.upper,openWater(zehuTrail.upper))
  for(let i=2;i<=4;i++)basin('泽湖'+i,zehuLower,lakeMaterial)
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
    const x=range(351,389),z=range(338,371),h=zehuTrail.upper
    part('crown',ivory,x,h+.41,z,1,.58,.68)
    post(ivory,x+.69,h+1.06,z,.17,1.41)
    part('ball',ivory,x+.89,h+1.72,z,.39,.29,.26)
    box(0xd57e28,x+1.24,h+1.7,z,.36,.14,.19)
  }
}
function nearWater(x,z){return lakeOutlines.some(b=>inOutline(x,z,b))}
function gymApproach(x,z){
  if(x> -975||x< -1060||z> -290||z< -420)return false
  const u=(x+973)*cos(eastAngle)-(z+357)*sin(eastAngle)
  const v=(x+973)*sin(eastAngle)+(z+357)*cos(eastAngle)
  return u< -36&&u> -73&&abs(v)<16.7
}
function onWestCourts(x,z){
  if(x<343||x>635||z> -734||z< -1049)return false
  const u=(x-tracks[1][0])*cos(trackAngle)-(z-tracks[1][1])*sin(trackAngle)
  const v=(x-tracks[1][0])*sin(trackAngle)+(z-tracks[1][1])*cos(trackAngle)
  return u>74&&u<285&&v> -121&&v<64
}
function insideSports(x,z){
  if(x>-755)return false
  if(hypot(x+1189,z+360)<31)return false
  const u=x*cos(eastAngle)-z*sin(eastAngle),v=x*sin(eastAngle)+z*cos(eastAngle)
  return (u< -805&&u> -956&&v< -665&&v> -797)||
    (u> -953&&u< -881&&v> -602&&v< -486)||(u> -780&&u< -680&&v> -789&&v< -679)
}
function inBlock(x,z,r=1){
  if(r>1&&(onWestCourts(x,z)||studentParcels.some(b=>inOutline(x,z,b,r))))return true
  return mapSolids.some(b=>inOutline(x,z,b,r>1?r:0))||footprints.some(b=>{
    const a=x-b.x,v=z-b.z
    if(abs(a)>b.w+b.d+r||abs(v)>b.w+b.d+r)return false
    if(b.radius)return a*a+v*v<(b.radius+r)**2
    const u=a*cos(b.a)-v*sin(b.a),d=abs(v*cos(b.a)+a*sin(b.a))
    // The street beside the curved track is outside its rectangular bounds.
    if(b.track&&r<=1){
      if(b.x<0)return u>0&&hypot(u,max(0,d-42.2)/.833)<74+r
      return u>53-r&&u<63+r&&d<55+r
    }
    return abs(u)<b.w/2+r&&d<b.d/2+r
  })
}
// Place modest downlights on alternating verges, keeping existing entrances,
// intersections and playing fields clear. No per-lamp Three.js lights.
function avenueLights(){
  const occupied=new Set(),key=(x,z)=>Math.round(x/16)+','+Math.round(z/16)
  function reserve(x,z){
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)occupied.add(key(x+16*i,z+16*j))
  }
  for(let i=0;i<bulbs.length;i+=3)reserve(bulbs[i],bulbs[i+2])
  for(const {pts,w,road} of paths){
    if(!road||w>20)continue
    for(let i=5;i<pts.length-3;i+=11){
      const a=pts[i-1],b=pts[i+1],p=pts[i]
      const angle=Math.atan2(b.x-a.x,b.z-a.z)+(i%2?PI:0)
      const x=p.x+cos(angle)*(w/2+1.1),z=p.z-sin(angle)*(w/2+1.1)
      if(occupied.has(key(x,z))||qiuWalk.reserved(x,z)||qinghe.reserved(x,z)||roadFloor(x,z)>-Infinity||nearWater(x,z)||insideSports(x,z)||inBlock(x,z,2)||gymApproach(x,z))continue
      if(gateApron(x,z)||onLibrarySquare(x,z)||abs(x)<105&&z>-36&&z<455||hypot(x+1058,z+107)<65)continue
      const y=ground(x,z)
      reserve(x,z)
      frame(x,z,angle,()=>{
        post(iron,0,y+2.92,0,.094,6.4)
        post(iron,0,y+.32,0,.18,1.18)
        beam(iron,[0,y+5.79,0],[-1.42,y+6.38,0],.12)
        box(iron,-1.72,y+6.38,0,.98,.17,.38)
        box(ivory,-1.72,y+6.27,0,.85,.07,.31,0,lightMat)
        const [u,v]=world(-1.72,0)
        bulbs.push(u,y+6.16,v)
      })
    }
  }
}
function planting(){
  // Keep both flights and the widened landing clear of trunks and low foliage.
  for(const s of sides){
    for(let j=0;j<11;j++)tree(s*(35+3*sin(j*.56)),114+9*j,range(10,14),j%4?'elm':'cherry')
    for(const [start,end,edge] of [[43,89,56],[108,158,20],[172,222,20]]){
      for(let j=0;j<7;j++){
        const z=mix(start+3,end-3,j/6)
        tree(s*(edge+4+sin(j*2)),z,11+1.8*sin(j*4),j%3?'elm':'pine')
        tree(s*(edge+10+cos(j)),z+1.2,13+2*sin(z),j%3?'pine':'elm')
      }
      for(let z=start+1.5;z<end-1;z+=1.15){
        const x=s*(edge+1.58),y=soilHeight(x,z)
        campusPlants.shrub(x,y+.77,z,.84,rgb(sin(z*.45)>.27?0x698345:0x465f34))
        campusPlants.shrub(x+s*1.2,y+.92,z+.25,1.22,rgb(0x3d5836))
      }
    }
    for(let j=0;j<23;j++){
      const z=48+3.1*j,x=105+8*sin(.1*z)
      for(let k=0;k<3;k++)hedge(s*(x+k*1.38),ground(x,z),z,2.2)
    }
  }
  for(const s of sides){
    for(let j=0;j<11;j++){
      const z=111+j*10.55
      tree(s*43,z,range(9,13.4),j%4===0?'cherry':'elm')
    }
    for(let j=0;j<11;j++){
      const z=12+j*8.36
      tree(s*(z<44?91:73),z,range(8,14),j%4<2?'cherry':'elm')
    }
    for(let i=0;i<50;i++){
      const z=45+i*1.22,x=s*(90+9*sin(i*.072))
      hedge(x,ground(x,z),z,1.69)
      for(let k=0;k<4;k++){
        const u=x+s*(1+rand()*3.7)
        const tint=rgb(pick([0x9d6150,0xbd8764,0x8b4640,0xbb7762]))
        campusPlants.shrub(u,ground(u,z)+.6,z+rand(),1.12,tint)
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
        if(onLibrarySquare(x,z)||gymApproach(x,z)||abs(x-194)<126&&z<-368&&z>-627||abs(x)<91&&z>-35&&z<485||x<-980&&z>-165&&z<-50||insideSports(x,z)||inBlock(x,z,3)||nearWater(x,z))continue
        const height=range(7,11.5)
        if(!gateApron(x,z)&&!roseGarden.contains(x,z))tree(x,z,height,j%20?'elm':'cherry',ground(x,z),(hypot(x,z)<210||x<-808&&z>-439))
      }
    }
  }
  for(let i=0;i<17900;i++){
    const x=range(-1390,1140),z=range(-1170,730),dist=hypot(x,z)
    if(gymApproach(x,z)||x< -1004&&x> -1081&&z> -171&&z< -48||abs(x)<89&&z>-31&&z<494||insideSports(x,z)||nearWater(x,z)||avoid.has(cell(x,z)))continue
    if(onLibrarySquare(x,z)||abs(x-148)<22&&z>-102&&z<-25||abs(x-194)<129&&z<-355&&z>-620||x>270&&x<510&&z<-99&&z>-252||inBlock(x,z,4))continue
    const close=dist<205||abs(x)<138&&abs(z)<300||x<-782&&x>-1210&&z>-442&&z<3||x>300&&x<560&&z>283&&z<568
    if(!close&&rand()<.27)continue
    const h=close?range(5,11.8):range(6,14)+smooth(470,1000,dist)*6
    const species=pick(['elm','elm','elm','pine','pine','elm',dist<360?'cherry':'elm'])
    if(!gateApron(x,z)&&!roseGarden.contains(x,z))tree(x,z,h,species,ground(x,z),close)
  }
  for(let i=0;i<1000;i++){
    const x=range(-223,223),z=range(-251,-34)
    if(inBlock(x,z,3)||avoid.has(cell(x,z))||x>107&&z<-25&&x<179&&z>-111)continue
    tree(x,z,range(6,14),rand()<.42?'pine':'elm',ground(x,z),false)
  }
  function student(x,z,turn){
    x=campusLife.clearLane(x,z)
    if(z>100.6&&z<104.1)z+=z<102.3?-1.8:1.8
    const step=mingyuanSteps.stance(z)
    const detail=abs(x)<3||abs(abs(x)-32)<8
    if(!step){pedestrian(x,ground(x,z)+(z>224?.12:0),z,turn*TAU,detail?'chatting':'standing');return}
    const facing=turn<.5?PI:0
    step.detail=detail
    pedestrian(x,step.y,step.z-.05*cos(facing),facing,'stairs',step)
  }
  for(let i=0;i<86;i++){
    const z=pick([range(32,37),range(99,105),range(111,155),range(174,278)]),x=range(-17,17)
    student(x,z,rand())
  }
  for(let i=0;i<40;i++){
    const z=range(46,86),x=pick(sides)*range(36.5,54)
    student(x,z,rand())
  }
  for(const {x:cx,z:cz,ring} of lakeOutlines){
    for(let j=0;j<ring.length;j+=2){
      const [u,v]=ring[j],a=Math.atan2(u-cx,v-cz)
      const x=u+sin(a)*6,z=v+cos(a)*6
      if(nearWater(x,z)||abs(z-454)<5||x< -990&&z> -158||inBlock(x,z,2)||insideSports(x,z))continue
      if(j%4===0)tree(x,z,range(6,11),pick(['willow','elm','pine']))
      if(!zehuTrail.reserved(x,z))hedge(x,ground(x,z),z,1.24)
      // Preserve the planting sequence after replacing the seven reed posts.
      for(let k=0;k<21;k++)rand()
    }
  }
  shorePlants();avenueLights()
  frame(194,-472,libraryAngle,libraryFurniture)
  softwareSchool.build();qiuWalk.build()
  wancui.build();zehuTrail.build()
  museum.build();weatherStation.build();qinghe.build()
  bakeLamps()
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(bulbs,3))
  scene.add(new T.Points(g,halos))
}
const halos=new T.PointsMaterial({map:glow,size:3.9,depthWrite:false,transparent:true,blending:T.AdditiveBlending,opacity:0})
function build(){
  zehuTrail.grade();museum.grade();qinghe.grade()
  routes();finishJunctions();land();districts();zehu();eastDistrict()
  northEntrance();eastGate();sideGates()
  qiuWalk.index();vergeGrass.indexPaths();roseGarden.build();yunshan.build()
  planting();siteDetails();lakesideWillow();peachWalk.build();finishPlanting();settleGround()
  northShuttle.build();softwareSchool.students();campusLife.build();finishPedestrians();finish()
}

// A single tapered, wind-shaped willow silhouettes against the low western sky.
// The fine shoots and leaves share one buffer with the trunk, including in the mirror.
function lakesideWillow(){
  let sequence=913
  const random=()=>((sequence=Math.imul(sequence,1664525)+1013904223>>>0)/4294967296)
  const positions=[],colors=[],indices=[]
  function point(p,c){positions.push(...p);colors.push(c.r,c.g,c.b)}
  const wood=rgb(0x433c30),leaf=rgb(0x74834c),up=V(0,1,0)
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
  const root=V(409,ground(409,387.6)-.36,387.6),knee=root.clone().add(V(-.48,1.55,.33)),fork=root.clone().add(V(-1.34,3.56,-.24))
  limb(root,knee,.52,.38,8);limb(knee,fork,.39,.31,8)
  for(let j=0;j<9;j++){
    const a=j*2.4,tip=fork.clone().add(V(cos(a)*2.8-1,1.9+random()*3.6,sin(a)*2.75))
    const mid=fork.clone().lerp(tip,.5).add(V(random()-.5,random()*.8,.24))
    limb(fork,mid,.245,.147);limb(mid,tip,.161,.076)
    for(let k=0;k<7;k++){
      const angle=a+random()*2.1-1.05
      const end=tip.clone().add(V(cos(angle)*2.5,random()*1.77,sin(angle)*2.94))
      const knot=tip.clone().lerp(end,.51).add(V(-.21,.43,0))
      limb(tip,knot,.074,.041);limb(knot,end,.043,.014)
      for(let m=0;m<6;m++){
        let prev=knot.clone().lerp(end,random())
        const length=1.97+random()*3.51,sway=random()*.84+.21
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
  const willow=new T.Mesh(g,landscapeLighting(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'leaf'))
  willow.receiveShadow=willow.castShadow=true
  nearBeds.push(willow);scene.add(willow);rootShade(root.x,root.z,6)
}
