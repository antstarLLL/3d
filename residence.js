// The handover views show the six-wing block best. The three Ziyuan
// wings share this construction vocabulary, with estimated spacing.
const residenceGlass=[pane.clone(),litPane.clone()]
const residenceWall=CampusRender.stone(.89,'masonry',true)
residenceWall.side=T.FrontSide
forms.residenceFrame=forms.casement.clone()
forms.residenceFrame.userData.maxDistance=152
forms.pipeClip=new T.CylinderGeometry(1,1,1,8,1,true)
forms.pipeClip.userData.maxDistance=94
// Adjacent storeys form a continuous brick face. Weather the actual
// sill, not the invisible boundary between two instances.
naturalFinish(residenceWall,false,false)
const residenceSurface=residenceWall.onBeforeCompile
residenceWall.customProgramCacheKey=()=>'residence-bay'
residenceWall.onBeforeCompile=(shader,renderer)=>{
  residenceSurface(shader,renderer)
  const coords='varying vec2 sillUV;\n'
  shader.vertexShader=coords+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    sillUV=uv;
  `)
  shader.fragmentShader=coords+shader.fragmentShader.replace('#include <aomap_fragment>',`
    #include <aomap_fragment>
    float run=sillUV.y;
    if(run>0.){
      float lip=abs(sillUV.x);
      float ledge=1.-smoothstep(.95,1.065+run*.27,lip);
      float stain=1.-smoothstep(.016,.112+run*.09,abs(lip-.933));
      float soil=(.09+.27*wallRain)*stain*(.36+.72*b.g)*(1.-smoothstep(.07,.57,run));
      float shade=.61*ledge*exp(-run*7.6);
      reflectedLight.indirectDiffuse*=1.-shade-soil;
      reflectedLight.directDiffuse*=1.-soil;
    }
  `)
}
const residenceStorey=3.38

// One reusable bay per size. The surround, splayed return and edge of
// the opening are solid. Bake the loss of skylight towards the frame into
// the vertices, keeping sun shadows on the projecting sill independent.
function residenceBay(pitch,w,h){
  const key='residence-'+[pitch,w,h].join('-')
  if(forms[key])return key
  const p=[],c=[],uv=[],indices=[]
  const hw=w/2,hh=h/2
  const ring=(x,b,t,z,low,high)=>{
    const start=p.length/3
    for(const [u,v,light] of [[-x,b,low],[x,b,low],[x,t,high],[-x,t,high]]){
      p.push(u/pitch,v/residenceStorey,z)
      c.push(light,light,light)
      uv.push(u/(hw+.11),-v-hh-.118)
    }
    return start
  }
  const loops=[
    ring(pitch/2,-residenceStorey/2,residenceStorey/2,0,.93,.93),
    ring(hw+.18,-hh-.2,hh+.18,0,1,1),
    ring(hw+.027,-hh-.027,hh+.027,0,.63,.92),
    ring(hw,-hh,hh,-.028,1.17,1.1),
    ring(hw,-hh,hh,-.21,.64,.43)
  ]
  function join(a,b){
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      indices.push(a+i,a+j,b+j,a+i,b+j,b+i)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  function panel(rings){
    indices.length=0
    for(let k=1;k<rings.length;k++)join(rings[k-1],rings[k])
    geo.setIndex(indices)
    // Keep the wall normals flat at the fold into a window reveal.
    const surface=geo.toNonIndexed()
    surface.computeVertexNormals()
    return surface
  }
  const near=forms[key]=panel(loops)
  // Keep the hole and its return at distance, skip the two narrow bevels.
  near.userData.far={distance:93,geometry:panel([loops[0],loops[3],loops[4]])}
  return key
}

function residenceOpening(x,b,pitch,w,h,tint,glass,lit){
  part(residenceBay(pitch,w,h),tint,x,b,0,pitch,residenceStorey,1,0,residenceWall)
  registerPane(x,b,-.205,w,h)
  part('plane',glass,x,b,-.205,w,h,1,0,residenceGlass[+lit])
  const frameColor=0x41494b
  part('residenceFrame',frameColor,x,b,-.187,w,h,.128,0,casing)
  box(frameColor,x,b,-.154,.061,h,.082,0,casing)
  box(frameColor,x,b+h*.235,-.149,w,.058,.082,0,casing)
  // The nose projects clear of the opening, with a drip below the lip.
  const bottom=b-h/2
  box(0xd8cabc,x,bottom-.059,-.008,w+.22,.118,.49,0,stoneFinish)
  box(0x706251,x,bottom-.127,.14,w+.145,.026,.09,0,casing)
}

function residenceFront(y,len,bays,step){
  for(let i=0;i<bays;i++){
    const x=(i+.5-bays/2)*step
    const stair=i===2||i===bays-3
    for(let j=0;j<6;j++){
      const b=y+1.8+j*residenceStorey
      // Match windowPane's two samples so revising one wing does not
      // rearrange the rest of the campus or the approach planting.
      const glass=pick([0xdbe4ea,0xb0c6d0,0xffffff,0xadb7ba]),lit=rand()<.37
      const tint=stair||j===0||j===5?0xe5d8c5:0xb05d49
      residenceOpening(x,b,step,stair?1.86:2.47,stair?2.28:1.78,tint,glass,lit)
    }
  }
  for(const s of sides)box(0xe7d9c6,s*(len/2-.5),y+10.21,-.092,1.02,20.42,.43,0,stoneFinish)
  for(let i=1;i<bays;i++){
    const u=(i-bays/2)*step
    const wide=i%2===0
    box(0xe9ddca,u,y+10.21,.025,wide?.86:.31,20.42,.17,0,stoneFinish)
    if(wide){
      const pipe=(h,r,l,c)=>part('post',c,u,y+h,.221,r,l,r,0,casing)
      pipe(10.32,.067,20.07,0x999489)
      for(let j=0;j<6;j++){
        const h=.75+residenceStorey*j
        part('pipeClip',0x5f5b55,u,y+h,.221,.082,.073,.082,0,casing)
        box(0x716b62,u,y+h,.149,.24,.061,.09,0,casing)
      }
      pipe(.508,.093,.541,0x58534f)
    }
  }
  box(0x9d958a,0,y+.348,.049,len,.53,.23,0,stoneFinish)
  for(const h of [3.49,17.01,20.04]){
    box(0x9c8f7d,0,y+h-.096,.031,len,.059,.18)
    box(0xede3d2,0,y+h,.042,len,.143,.25,0,stoneFinish)
  }
}

function residenceEnd(y,d){
  // Narrow vertical light between the two red fields of the end wall.
  const opening=3.65
  for(let j=0;j<6;j++){
    const b=y+1.8+j*residenceStorey
    residenceOpening(0,b,opening,2.26,1.91,0xaa5742,0xbdcdd2,j%3===0)
    const length=(d-opening)/2
    for(const s of sides)box(j?0xb65e48:0xe6d8c7,s*(length+opening)/2,b,-.131,length,residenceStorey,.32,0,masonry)
    box(0xe3d7c7,0,b+1.58,.036,d,.37,.24,0,stoneFinish)
  }
  for(const s of sides){
    box(0xeee2cc,s*(opening/2-.21),y+10.22,.097,.52,20.44,.43,0,stoneFinish)
    box(0xeadfcf,s*(d/2-.34),y+10.22,.037,.87,20.44,.36,0,stoneFinish)
  }
  box(0x999085,0,y+.34,.061,d,.51,.26,0,stoneFinish)
}

function residenceRoof(y,w,d,panels){
  // The service deck fits between the four ridges of the tiled roof.
  box(0x898886,0,y+.013,0,w-.2,.07,d-.2,0,stoneFinish)
  for(const s of sides){
    box(0xb7b7ae,0,y+.09,s*(d/2-.19),w-.22,.16,.19)
    box(0xb7b7ae,s*(w/2-.19),y+.09,0,.19,.16,d-.38)
  }
  const x=w/2-4.12
  box(0xb4674d,x,y+1.09,0,6.64,2.13,7.92,0,masonry)
  box(coping,x,y+2.18,0,6.97,.26,8.27,0,stoneFinish)
  box(0x7d8182,x,y+2.32,0,6.42,.08,7.7,0,stoneFinish)
  for(const s of sides){
    for(const t of sides)box(plaster,x+s*3.15,y+1.1,t*3.79,.52,2.16,.54)
    box(0x3b4346,x,y+1.02,s*3.979,2.72,1.16,.086,0,casing)
    for(let j=0;j<7;j++)box(0x888d8c,x,y+.54+j*.16,s*4.06,2.81,.067,.18,0,casing)
    if(panels)panelGrid(-3.92,y+.13,s*2.99,w-10,5.1)
  }
}

// Fixtures in the inter-wing courts are an illustrative fit-out.
forms.residenceRack=(()=>{
  const path=new T.CurvePath()
  const [a,b,c,d,e,f,g,h]=[
    [-.34,0],[-.34,.43],[-.34,.55],[-.22,.55],[.22,.55],[.34,.55],[.34,.43],[.34,0]
  ].map(([x,y])=>V(x,y,0))
  path.add(new T.LineCurve3(a,b))
  path.add(new T.QuadraticBezierCurve3(b,c,d))
  path.add(new T.LineCurve3(d,e))
  path.add(new T.QuadraticBezierCurve3(e,f,g))
  path.add(new T.LineCurve3(g,h))
  const geometry=new T.TubeGeometry(path,22,.029,6,false)
  geometry.userData.maxDistance=95
  return geometry
})()

function residenceLife(site){
  const ziyuan=site.key==='ziyuan'
  const [x,z,width,bikes]=ziyuan?
    [16.50,-25,3.52,[0x386980,0xad5c3f,null,0x528375]]:
    [36.90,-28.25,2.72,[0x4d7772,null,0x9d783d]]
  frame(x,z,0,()=>{
    const y=site.y+.161,depth=8.94
    box(0xa39281,0,y-.19,0,width,.35,depth,0,stoneFinish)
    for(let k=0;k<6;k++){
      const course=depth/6
      box(k%3===1?0xbeb1a2:0xb9ac9f,0,y-.023,(k-2.5)*course,width,.046,course-.015)
    }
    const rackX=-.42,spacing=.93
    for(const [i,color] of bikes.entries()){
      const slot=-.28+i*spacing
      part('residenceRack',0x68716e,rackX-.56,y,slot-.16,1,1,1,0,casing)
      for(const s of sides){
        const foot=rackX-.56+s*.34
        box(0x484e4d,foot,y+.009,slot-.16,.139,.018,.123,0,casing)
        for(const side of sides)part('post',0x8c918c,foot,y+.02,slot-.16+side*.042,.011,.013,.011,0,casing)
      }
      if(color===null)continue
      frame(rackX,slot,PI+(i%2?.055:-.081),()=>{
        libraryBicycle(color,y)
        box(0xc66a51,-.305,y+.861,0,.041,.04,.067,0,casing)
      })
    }
    mark(rackX,-.28+(bikes.length-1)*spacing/2-.06,2.05,(bikes.length-1)*spacing+.61)
    frame(-.64,-3.02,PI/2,()=>residenceCourtBench(y,ziyuan))
  })
}

function residenceCourtBench(y,belongings){
  const steel=0x37413e
  for(const s of sides){
    const x=s*.83
    for(const z of [-.2,.19]){
      box(steel,x,y+.22,z,.061,.412,.063,0,casing)
      box(steel,x,y+.022,z,.134,.044,.114,0,casing)
    }
    box(steel,x,y+.408,0,.064,.061,.54,0,casing)
    beam(steel,[x,y+.395,-.19],[x,y+.873,-.282],.052)
    for(let j=0;j<4;j++)part('post',0x7d7b70,x,y+.469,-.186+j*.125,.011,.008,.011,0,casing)
  }
  for(let j=0;j<4;j++)box(j%2?0xa17652:0xac7c56,0,y+.441,-.186+j*.125,2.23,.051,.111)
  for(let j=0;j<3;j++)box(j%2?0x9c6b48:0xac7c56,0,y+.602+j*.092,-.211-j*.017,2.23,.074,.046)
  shade(0,y-.061,0,2.79,1.03)
  mark(0,0,2.23,.59)
  if(belongings){
    frame(-.68,.047,.17,()=>{
      box(0x386579,0,y+.471,0,.245,.014,.169)
      box(0xdfd2b6,.005,y+.491,0,.227,.026,.148)
      box(0x477481,0,y+.509,0,.245,.012,.169)
      box(0xadc0b2,-.012,y+.516,.013,.124,.003,.026)
    })
    part('post',0x537566,-.93,y+.58,-.071,.046,.222,.046,0,casing)
    part('cone',0x537566,-.93,y+.696,-.071,.046,.033,.046,0,casing)
    part('post',0x465451,-.93,y+.724,-.071,.033,.029,.033,0,casing)
    part('post',0x8a9286,-.93,y+.718,-.071,.034,.009,.034,0,casing)
  }
}
