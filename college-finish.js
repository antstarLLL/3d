// Exterior details in the local frame of a teaching wing. Heights are
// absolute. The downpipe routes and stone courses are visual estimates.
const collegeFinish=(()=>{
  function grade(u,v){
    const [x,z]=world(u,v)
    return roadFloor(x,z,soilHeight(x,z))
  }
  function downpipe(x,cap,top,wallOffset=0){
    const pier=wallOffset+.115
    const pipe=0x786e65,strap=0x6d6258,r=.064,base=.21,trim=.55
    const bar=(u,y,z,w,h,d,c)=>box(c,u,y,z,w,h,d,0,casing)
    const drain=max(grade(x-.19,.12),grade(x+.19,.12),grade(x-.19,.56),grade(x+.19,.56))+.036
    const route=[[drain,base],[cap-.94,base],[cap-.57,trim],[cap+.32,trim],
      [cap+.75,pier],[top-1.09,pier],[top-.79,trim],[top-.23,trim]]
    for(let i=1;i<route.length;i++){
      const [h,v]=route[i-1],[head,out]=route[i]
      part('post',pipe,x,(h+head)/2,(v+out)/2,r,hypot(head-h,out-v)+.05,r,0,casing,Math.atan2(out-v,head-h))
    }
    for(const [first,last,v,wall] of [[drain+.56,cap-.98,base,.086],[cap+.88,top-1.15,pier,wallOffset]]){
      for(let h=first;h<last;h+=2.75){
        bar(x,h,(wall+v-.04)/2,.045,.047,v-wall-.022,strap)
        part('pipeClip',strap,x,h,v,.074,.037,.074,0,casing)
      }
    }
    // Each collector catches the eave outlet. The bottom sleeve enters a
    // low stone gully with its grate projecting just ahead of the pipe.
    part('cone',pipe,x,top-.071,trim,.18,.32,.143,0,casing,0,PI)
    bar(x,top+.075,trim,.385,.056,.317,strap)
    bar(x,top+.102,.315,.17,.097,.44,pipe)
    box(0x9a9286,x,drain-.103,.34,.38,.206,.44,0,stoneFinish)
    bar(x,drain+.004,.444,.29,.024,.165,0x625c53)
    for(const v of [.406,.454,.502])bar(x,drain+.018,v,.255,.012,.02,0x48433d)
    part('post',strap,x,drain+.106,base,.082,.234,.082,0,casing)
  }

  // One shared mitred section. XY is relative to the opening, Z is in
  // metres, so even short uphill windows have the same recess depth.
  function surround(near){
    const p=[],colors=[]
    let last
    function ring(x,b,t,z,color){
      const next=[[-x,b,z],[x,b,z],[x,t,z],[-x,t,z]]
      if(last){
        const {r,g,b:blue}=rgb(color)
        for(let i=0;i<4;i++){
          const j=(i+1)%4
          p.push(...last[i],...last[j],...next[j],...last[i],...next[j],...next[i])
          for(let n=0;n<6;n++)colors.push(r,g,blue)
        }
      }
      last=next
    }
    ring(.595,-.574,.589,-.01)
    ring(.595,-.574,.589,.293,0xbba689)
    if(near)ring(.585,-.564,.58,.324,0xffefda)
    ring(.532,-.518,.524,.324,0xe6d5bc)
    if(near){
      ring(.522,-.514,.516,.29,0xd4c3a9)
      ring(.514,-.511,.51,.199,0xa89a87)
      ring(.512,-.507,.507,.204,0x353332)
      ring(.51,-.505,.505,.229,0x565858)
    }
    ring(.481,-.484,.484,.229,0x4c5253)
    ring(.481,-.484,.484,.148,0x1f2425)
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.computeVertexNormals()
    return geo
  }
  forms.collegeReveal=surround(true)
  forms.collegeReveal.userData.far={distance:155,geometry:surround(false)}
  const reveal=CampusRender.stone(.86,'masonry',true)
  reveal.side=T.FrontSide
  const finish=reveal.onBeforeCompile
  reveal.customProgramCacheKey=()=>'college-reveal'
  reveal.onBeforeCompile=(shader,renderer)=>{
    finish(shader,renderer)
    cloudLighting(shader)
  }
  const ledgeHeight=.549,ledgeWidth=.615
  function opening(x,y,w,h){
    windowPane(x,y,.035,w,h)
    part('collegeReveal',0xffffff,x,y,0,w,h,1,0,reveal)
    // The sloped nose projects beyond the jambs. Keep the drip edge in
    // the same place as the source of the runoff on the wall below.
    const lip=y-ledgeHeight*h
    part('box',0xd8c7ae,x,lip,.242,w*ledgeWidth*2,.124,.49,0,stoneFinish,.079)
    box(0x776756,x,lip-.073,.399,w*1.21,.026,.095,0,casing)
  }

  function groundOpening(x,base,w){
    if(!w)return null
    const half=w*ledgeWidth,head=base+3.505
    // Keep 35 cm under the outer drip edge, including at the uphill end.
    // A very steep bank can leave only a sliver of glass. Omit that bay.
    let high=-Infinity
    for(let i=-3;i<=3;i++){
      const u=x+half*i/3
      high=max(high,grade(u,.15),grade(u,.48))
    }
    const h=min(2.51,(head-high-.35-.086)/(.5+ledgeHeight))
    if(h<.62)return null
    opening(x,head-h/2,w,h)
    return {y:head-(.5+ledgeHeight)*h-.086,half}
  }

  // On the rectangular wings the top of the brick mass coincides with
  // a floor line. Recover the repeated upper sills from that datum.
  const brickwork=CampusRender.stone(.91)
  naturalFinish(brickwork,false,true,`
    if(unit<.093&&faceEnds.w>3.3){
      float width=faceEnds.x+faceEnds.y-1.2;
      float pitch=width/max(1.,floor(width/4.18+.5));
      float across=abs(mod(faceEnds.x-.6,pitch)-pitch*.5);
      float ledge=min(pitch-.98,2.82)*.615;
      float drop=mod(faceEnds.w+.874,4.26);
      float streak=abs(across-ledge+.074+.11*(a.b-.5));
      float fade=1.-smoothstep(.027,.093,unit);
      runoff+=fade*(1.-smoothstep(.012,.091+.1*drop,streak))*exp(-drop*1.54)*1.75;
      variation-=fade*.47*exp(-drop*7.6)*(1.-smoothstep(ledge-.08,ledge+.11,across));
    }
  `)

  // Bake the grade into the bottom storey once all steps and terraces
  // have been indexed. No terrain sampling or atlas is needed per frame.
  const walls=[]
  function wall(span,base,top,tint,bays,pitch,sills,drains){
    walls.push({x:ox,z:oz,a:angle,span,base,top,tint,bays,pitch,sills,drains})
  }
  function commit(){
    const cells=new Map()
    for(const {x,z,a,span,base,top,tint,bays,pitch,sills,drains} of walls)frame(x,z,a,()=>{
      const key=floor((x+150)/300)*1024+floor((z+150)/300)
      if(!cells.has(key))cells.set(key,{p:[],c:[],uv:[],profile:[],indices:[]})
      const {p,c,uv,profile,indices}=cells.get(key)
      const color=rgb(tint)
      for(let i=0;i<bays;i++){
        const centre=(i+.5-bays/2)*pitch
        const left=i?centre-pitch/2:-span/2-.1,right=i===bays-1?span/2+.1:centre+pitch/2
        const sill=groundOpening(centre,base,sills[i])
        for(let k=0;k<=5;k++){
          const u=mix(left,right,k/5)
          const [wx,wz]=world(u,.1),floorY=grade(u,.28)
          const j=p.length/3
          for(const h of [min(floorY-.65,base-.6),base+4.35]){
            p.push(wx,h,wz)
            c.push(color.r,color.g,color.b)
            uv.push(u,h-base)
            profile.push(h-floorY,u-centre,sill?sill.y-h:-1,sill?sill.half:0)
          }
          if(k)indices.push(j-2,j,j+1,j-2,j+1,j-1)
        }
      }
      for(const u of drains){
        if(!inBlock(...world(u,.52),0))downpipe(u,base+4.36,top)
      }
    })
    walls.length=0
    for(const {p,c,uv,profile,indices} of cells.values()){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      geo.setAttribute('weathering',new T.Float32BufferAttribute(profile,4))
      geo.setIndex(indices)
      geo.computeVertexNormals()
      const mesh=new T.Mesh(geo,cladding)
      mesh.receiveShadow=true
      scene.add(mesh)
    }
  }
  const cladding=CampusRender.stone(.87,'masonry',true)
  cladding.side=T.FrontSide
  const surface=cladding.onBeforeCompile
  cladding.customProgramCacheKey=()=>'college-cladding'
  cladding.onBeforeCompile=(shader,renderer)=>{
    surface(shader,renderer)
    bindGranite(shader)
    pathLighting(shader,'stonePoint')
    const varying='varying vec3 stonePoint;varying vec2 panel;varying vec4 wear;\n'
    shader.vertexShader='attribute vec4 weathering;\n'+varying+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      panel=uv;wear=weathering;stonePoint=position;
    `)
    shader.fragmentShader=varying+graniteSampling+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 metre=panel-vec2(0.,.51);
      vec2 size=vec2(1.38,.54);
      vec2 cell=metre/size;
      vec2 dx=dFdx(cell),dy=dFdy(cell);
      float pixel=max(fwidth(metre.x),fwidth(metre.y));
      float detail=1.-smoothstep(.032,.125,pixel);
      float foot=1.-smoothstep(-.012,.012,metre.y);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.437,.366,.291),foot);
      float shade=0.,wet=0.;
      vec2 slope=vec2(0.);
      if(detail>0.){
        cell.x+=.5*mod(floor(cell.y),2.);
        float seed=fract(dot(floor(cell),vec2(.359,.613)));
        vec2 f=fract(cell),gap=min(f,1.-f)*size;
        vec2 bevel=1.-smoothstep(vec2(.002),vec2(.012+.6*pixel),gap);
        float seam=clamp(.5+(.004-min(gap.x,gap.y))/max(pixel,.0001),0.,1.);
        vec4 grain=texture2D(stoneNoise,metre*.24+stonePoint.xz*.19);
        vec3 tint=vec3(1.+.14*(seed-.5)+dot(grain-.5,vec4(.21,.1,.07,.14)));
        #if __VERSION__ >= 300
        if(graniteReady){
          vec3 fields;
          tint*=mix(vec3(1.),slabSample(f,dx,dy,seed,fields),.17+.18*foot);
          slope=(fields.rg*2.-1.)*.51;
        }
        #endif
        slope+=sign(f-.5)*bevel*.24;
        float ground=max(0.,wear.x);
        float splash=1.-smoothstep(.02,.3+.42*grain.b,ground+.14*(grain.r-.5));
        float drop=max(0.,wear.z);
        float edge=abs(wear.y)-wear.w;
        float ledge=smoothstep(-.04,.06,wear.z)*(1.-smoothstep(.0,.13,edge));
        float line=abs(edge+.074+.09*(grain.b-.5));
        float streak=(1.-smoothstep(.012,.078+.09*drop,line))*exp(-drop*1.86)*ledge;
        float stain=(.32+.87*grain.g)*(.32*splash+.36*streak);
        wet=rain*(.18+.32*grain.a+.58*splash+.4*streak)*detail;
        shade=detail*(.58*exp(-ground*5.7)+.61*ledge*exp(-drop*6.));
        tint*=1.-.54*seam-stain;
        diffuseColor.rgb*=mix(vec3(1.),tint,detail)*(1.-.36*wet);
      }
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 axis=inverseTransformDirection(normalize(vNormal),viewMatrix);
      normal=normalize(normal+mat3(viewMatrix)*vec3(axis.z*slope.x,slope.y,-axis.x*slope.x)*detail);
      roughnessFactor*=1.-.57*wet;
    `).replace('#include <aomap_fragment>',`
      #include <aomap_fragment>
      reflectedLight.indirectDiffuse*=1.-shade;
      reflectedLight.indirectSpecular*=1.-shade;
    `)
  }
  return {opening,wall,commit,downpipe,brickwork}
})()
