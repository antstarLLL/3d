// Small details stay within existing landscaped beds. A private random stream
// keeps the campus layout identical when changing the amount of ground cover.
function siteDetails(){
  let state=22197
  const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const tufts=new Map()
  function bedBuffer(x,z){
    const [cx,cz]=world(x,z)
    const key=floor(cx/155)+','+floor(cz/155)
    if(!tufts.has(key))tufts.set(key,{p:[],c:[]})
    return tufts.get(key)
  }
  function plantingBed(x,z,w,d,y,count,flowers){
    const {p,c}=bedBuffer(x,z)
    for(let j=0;j<count;j++){
      const a=rnd()*TAU,xx=x+(rnd()-.5)*w,zz=z+(rnd()-.5)*d
      const [u,v]=world(xx,zz),h=(.14+.22*rnd())*(flowers?1.6:1)
      const col=rgb(rnd()>.55?0x829540:0x477136).multiplyScalar(.67+rnd()*.49)
      const blades=resources.constrained?4:7
      for(let i=0;i<blades;i++){
        const t=i*2.4+a,dx=sin(t),dz=cos(t)
        const reach=.105+.216*rnd(),width=.024+.037*rnd(),rise=h*(.62+.48*rnd())
        const rootU=u+dx*.047,rootV=v+dz*.047
        const midU=u+dx*reach*.41,midV=v+dz*reach*.41
        const tipU=u+dx*reach,tipV=v+dz*reach
        const sx=dz*width,sz=-dx*width,mid=y+rise*.78
        // Narrow basal leaves curve out from the centre of each tuft.
        if(resources.constrained){
          p.push(rootU+sx,y,rootV+sz,rootU-sx,y,rootV-sz,tipU,y+rise,tipV)
          for(const f of [.37,.57,1.19])c.push(col.r*f,col.g*f,col.b*f)
        }else{
          p.push(rootU+sx,y,rootV+sz,rootU-sx,y,rootV-sz,midU+sx,mid,midV+sz,
            midU+sx,mid,midV+sz,rootU-sx,y,rootV-sz,midU-sx,mid,midV-sz,
            midU+sx,mid,midV+sz,midU-sx,mid,midV-sz,tipU,y+rise,tipV)
          for(const f of [.31,.45,.84,.84,.45,.76,.84,.76,1.12])c.push(col.r*f,col.g*f,col.b*f)
        }
      }
      if(flowers&&rnd()<.46){
        const color=rgb([0xd89b49,0xf7d487,0xf7eee1,0xbb5655][j%4])
        const top=y+h*1.07
        p.push(u-.008,y,v,u+.008,y,v,u,top,v)
        for(const f of [.42,.56,.97])c.push(col.r*f,col.g*f,col.b*f)
        for(let k=0;k<6;k++){
          const t=a+k*PI/3,dx=.067*cos(t),dz=.067*sin(t)
          p.push(u,top,v,u+dx-dz*.52,top+.034,v+dz+dx*.52,u+dx+dz*.52,top+.027,v+dz-dx*.52)
          for(const f of [.65,1.12,.93])c.push(color.r*f,color.g*f,color.b*f)
        }
      }
    }
  }
  // Curved strap leaves arc out from a shaded crown. A looser group of
  // flowering stems rises above each clump, leaving room for the trunk.
  function understory(x,z){
    const {p,c}=bedBuffer(x,z),low=resources.constrained
    function tri(a,b,d,color,l,m,n){
      p.push(...a,...b,...d)
      for(const f of [l,m,n])c.push(color.r*f,color.g*f,color.b*f)
    }
    const heart=rgb(0xd58c22),stem=rgb(0x486730)
    if(!low)for(let i=0;i<490;i++){
      const [u,v]=world(x+(rnd()-.5)*3.43,z+(rnd()-.5)*3.43)
      const t=rnd()*TAU,r=.024+.069*rnd(),dx=r*cos(t),dz=r*sin(t)
      const bark=rgb(i%3?0x79583a:0x443528)
      const left=[u-dx,.597,v-dz],right=[u+dx,.599,v+dz]
      tri(left,[u-dz*.32,.61,v+dx*.32],right,bark,.75,1.21,.88)
      tri(right,[u+dz*.32,.602,v-dx*.32],left,bark,.88,.67,.75)
    }
    for(let i=0;i<(low?96:208);i++){
      const a=(rnd()-.5)*3.23,b=(rnd()-.5)*3.23
      if(hypot(a,b)<.32)continue
      const [u,v]=world(x+a,z+b)
      const size=.61+.47*rnd()+.24*cos(a*4+b*1.6)
      const tint=rgb([0x597f35,0x748e42,0x3e6e40,0x769448][i%4])
      for(let k=0;k<(low?5:8);k++){
        const az=k*2.4+i,dx=sin(az),dz=cos(az),len=size*(.18+.22*rnd())
        const reach=.075+rnd()*.239,width=.013+.018*rnd()
        const point=(t,s)=>[u+dx*reach*t*t+dz*s*width,.59+len*(1.87*t-1.28*t*t)-abs(s)*.014,v+dz*reach*t*t-dx*s*width]
        const base=point(0,0),ridge=point(.52,0),tip=point(1,0)
        for(const s of sides){
          const edge=point(.52,s),upper=point(.83,s*.55)
          tri(base,edge,ridge,tint,.26,.66,.92)
          tri(ridge,edge,upper,tint,.92,.66,.82)
          tri(ridge,upper,tip,tint,.92,.82,1.17)
        }
      }
      if(rnd()>.36+.27*sin(3*a-2*b))continue
      const petals=rgb(sin(a*2+b*4)>.5?0xf5b955:cos(b*3+a)<-.23?0xd86c75:0xfff4dd)
      const az=rnd()*TAU,h=.59+size*(.27+.22*rnd())
      const fx=u+.092*cos(az),fz=v+.092*sin(az),r=.038+.039*rnd()
      const bud=[fx,h,fz]
      tri([u-.006,.59,v],[u+.006,.59,v],bud,stem,.29,.46,.91)
      tri([u,.59,v-.006],[u,.59,v+.006],bud,stem,.29,.46,.91)
      const point=(angle,t,dy)=>[fx+r*t*cos(angle),h+r*(dy+.47*t*cos(angle-az)),fz+r*t*sin(angle)]
      const count=low?7:11
      for(let k=0;k<count;k++){
        const ang=az+k*TAU/count,reach=.86+.22*rnd()
        const base=point(ang,.19,0),a=point(ang-.235,.72,.24),b=point(ang+.235,.72,.26)
        const top=point(ang,reach,.18+.12*rnd())
        tri(base,a,b,petals,.52,.98,.84)
        tri(b,a,top,petals,.84,.98,1.27)
        tri(point(ang,.255,.07),point(ang+TAU/count,.255,.07),[fx,h+.013,fz],heart,.84,.77,1.28)
      }
    }
    // Drop the same folded leaves used along the kerbs onto the apron.
    if(!low)for(let i=0;i<4;i++){
      const u=sin(i*PI/2),v=cos(i*PI/2)
      const edge=(a,b)=>{
        const [wx,wz]=world(x+a*u+b*v,z+a*v-b*u)
        return [wx,.26,wz]
      }
      roadLeaves.add(edge(1.98,-2),edge(1.98,2),edge(4.95,-2))
    }
  }
  const timber=new T.MeshStandardMaterial({roughness:.59})
  timber.onBeforeCompile=shader=>{
    shader.uniforms.fibres={value:fineNoise}
    shader.uniforms.wetWood=rainFilm
    const vary='varying vec3 board,woodP;\n'
    shader.vertexShader=vary+shader.vertexShader.replace('#include <project_vertex>',`
      vec4 pt=instanceMatrix*vec4(position,1.);
      woodP=(modelMatrix*pt).xyz;
      board=position+fract(instanceMatrix[3].xyz*vec3(.71,3.62,.403));
      #include <project_vertex>`)
    shader.fragmentShader=vary+'uniform sampler2D fibres;uniform float wetWood;\n'+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        vec2 q=vec2(board.x,board.z-board.y);
        vec4 bend=texture2D(fibres,q*.109);
        vec4 streak=texture2D(fibres,q*vec2(.159,.59)+vec2(0.,bend.b*.062));
        float grain=.35*(streak.r-.5)+.43*(streak.g-.5)+.29*(bend.a-.5);
        diffuseColor.rgb*=vec3(1.)+vec3(1.,.87,.65)*grain-.28*wetWood;
        roughnessFactor=.62+.18*grain-.34*wetWood;
      `)
    pathLighting(shader,'woodP')
  }
  function bench(x,z,y,a){
    frame(x,z,a,()=>{
      for(const s of sides){
        for(const e of sides){
          box(0x394641,s*.82,y+.223,e*.199,.069,.414,.071,0,casing)
          box(0x36433e,s*.82,y+.021,e*.199,.15,.043,.142,0,casing)
        }
        box(0x394641,s*.82,y+.4,0,.078,.06,.54,0,casing)
        box(0x394641,s*.82,y+.092,0,.069,.053,.452,0,casing)
        beam(0x374443,[s*.82,y+.36,-.19],[s*.82,y+.9,-.29],.053)
        for(let j=0;j<5;j++)part('post',0x879086,s*.82,y+.49,-.22+.11*j,.012,.006,.012,0,casing)
        for(let j=0;j<3;j++)part('post',0x879086,s*.82,y+.62+j*.116,-.201-j*.026,.012,.006,.012,0,casing,PI/2)
      }
      for(let j=0;j<5;j++)box(j%2?0x966246:0x9f694a,0,y+.46,-.22+.11*j,2.21,.06,.096,0,timber)
      for(let j=0;j<3;j++)box(0x986447,0,y+.62+j*.116,-.23-j*.026,2.2,.09,.055,0,timber)
      shade(0,y+.015,0,3.04,1.33)
    })
  }
  campusCourts.landscape(bench)
  frame(softwareSchool.x,softwareSchool.z,softwareSchool.a,()=>softwareSchool.yard.furniture(bench))
  frame(-973,-357,eastAngle,()=>{
    for(const s of sides){
      plantingBed(-48.4,s*28.55,15,30,-.23,1250,false)
      plantingBed(-42.4,s*25,.98,17,-.21,206,true)
      plantingBed(-44.2,s*39,2.4,6,-.21,105,true)
      plantingBed(0,s*47.3,66,2.42,-.22,670,false)
      bench(-40,s*12.92,.235,s>0?PI:0)
      // Recessed stormwater grates in the paved approach.
      for(const u of [-44,-51]){
        box(0x485051,u,.17,10.45*s,.44,.046,4.92)
        for(let j=0;j<22;j++)box(0x808880,u,.195,10.45*s-2.27+j*.215,.41,.02,.05)
      }
    }
    plantingBed(-48,0,13.6,15.2,-.22,1020,false)
    plantingBed(-47.4,0,1.88,13,-.185,214,true)
  })
  for(const s of sides){
    // The planting strip at the head of the stairs sits above the court paving.
    const x=s*51.75
    cutBlock(0xbeb6a6,x,.098,26.5,39.5,.23,3.65)
    box(0x534931,x,.215,26.5,39.08,.037,3.21)
    for(const side of sides){
      cutBlock(0xd5ceba,x,.228,26.5+side*1.73,39.5,.09,.22)
      cutBlock(0xd5ceba,x+side*19.64,.228,26.5,.22,.09,3.24)
    }
    for(let i=0;i<6;i++){
      plantingBed(s*(35+i*6.7),26.5,4.8,2.64,.23,52,true)
    }
    bench(s*25.5,91,-11,s>0?-.25:.25)
  }
  frame(310,-186,PI/2,()=>{
    for(const s of sides)for(let j=0;j<7;j++){
      const z=55+17*j
      plantingBed(s*56,z,10,11,hallBase+.69,115,false)
      if(j%2===1)bench(s*48,z,hallBase+.25,-s*PI/2)
    }
  })
  frame(194,-472,libraryAngle,()=>{
    for(const s of sides){
      // Leave a clear walking route around the pools and between the annexes.
      for(let j=0;j<7;j++)tree(s*(42+6*j),48.5,7.8+sin(j),'elm',.75)
      for(const z of [68,77,86,104,112])tree(s*51,z,7.5+.75*sin(z),'elm',.29)
      for(const z of [85,105])for(const x of [21,30])tree(s*x,z,7.3,'elm',.27)
      for(const dx of [0,24]){
        const x=s*(63+dx),z=146
        box(0x637c41,x,.32,z,21.4,.21,22)
        plantingBed(x,z,21,21.7,.43,525,true)
        for(let j=0;j<7;j++){
          const u=x+s*(7.5*sin(j*2.3)),v=z+8.1*cos(j*3.7)
          tree(u,v,7+3*cos(j*.65),'elm',.44)
          hedge(u+s*1.6,.46,v+1.48,1.75)
        }
      }
      for(let i=0;i<8;i++){
        const x=s*(34+i*8.5)
        tree(x,175,7.4+.88*sin(i),'elm',.26)
        for(let j=0;j<4;j++)hedge(x+s*j*1.99,.29,177,1.3)
      }
      for(const z of [128,145])plantingBed(s*47,z,4.1,11.3,.61,185,false)
      for(const z of [85,100]){
        bench(s*40,z,.26,-s*PI/2)
        if(s>0||z===100)pedestrian(s*40,.26,z+.42,-s*PI/2,'reading')
      }
    }
  })
  // Keep library planting changes out of the seed sequence for other sites.
  frame(194,-472,libraryAngle,()=>{
    for(const s of sides)for(const z of [64,78,92,106]){
      const x=s*45
      understory(x,z)
      for(let i=0;i<4;i++)frame(x,z,PI*i/2,()=>{
        cutBlock(0xc6baaa,0,.535,1.856,3.69,.155,.216)
      })
      shade(x,.551,z,3.42,3.42)
    }
  })
  const leaves=landscapeLighting(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),'leaf')
  for(const {p,c} of tufts.values()){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(c,3))
    g.computeVertexNormals();g.computeBoundingSphere()
    const m=new T.Mesh(g,leaves);m.receiveShadow=true
    m.userData.nearBed=true;scene.add(m);nearBeds.push(m)
  }
}
const nearBeds=[]
function showBeds(eye,moving){
  roadLeaves.update(eye)
  for(const m of nearBeds){
    const sphere=m.geometry.boundingSphere
    m.visible=eye.distanceTo(sphere.center)<sphere.radius+(moving?82:169)
  }
}

// Keep only the kerb triangles at startup. In fine mode, build folded
// leaves on the actual cambered surface when a block is first approached.
const roadLeaves=(()=>{
  const cells=new Map(),size=96
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([
    -.48,.03,0, -.14,.09,-.24, .18,.06,-.19, .62,.03,0, .13,.06,.2, -.14,.08,.22, 0,.02,0
  ],3))
  geometry.setIndex([6,1,0,6,2,1,6,3,2,6,4,3,6,5,4,6,0,5])
  geometry.computeVertexNormals()
  const material=new T.MeshStandardMaterial({roughness:.67,side:T.DoubleSide})
  const tones=[0x89532b,0x876c36,0xab642b,0xe4ae62,0xc6873c,0xb18c4d,0x95863b].map(rgb)
  function populate(cell){
    let seed=cell.key
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
    const up=V(0,1,0),item=new T.Object3D(),mesh=new T.InstancedMesh(geometry,material,cell.edges.length*12)
    let count=0
    for(const [a,b,c] of cell.edges){
      const start=V(...a),edge=V(...b).sub(start),across=V(...c).sub(start)
      const normal=V().crossVectors(edge,across)
      if(normal.lengthSq()<.01)continue
      normal.normalize()
      if(normal.y<0)normal.negate()
      const n=min(12,floor(edge.length()*(.32+3.7*random()**2)))
      for(let i=0;i<n;i++){
        const inset=.12+1.86*random()**4
        if(abs(inset-.46)<.14)continue
        const v=inset/across.length(),u=random()*(1-v)
        item.position.copy(start).addScaledVector(edge,u).addScaledVector(across,v).addScaledVector(normal,.004)
        item.quaternion.setFromUnitVectors(up,normal)
        item.rotateY(TAU*random());item.scale.setScalar(.085+.117*random())
        item.updateMatrix()
        mesh.setMatrixAt(count,item.matrix)
        mesh.setColorAt(count++,tones[floor(random()*tones.length)])
      }
    }
    mesh.count=count;mesh.receiveShadow=true
    cell.edges=null;cell.mesh=mesh
    scene.add(mesh)
  }
  return {
    add(a,b,c){
      const x=floor(a[0]/size),z=floor(a[2]/size),key=x*1024+z
      if(!cells.has(key))cells.set(key,{x:(x+.5)*size,z:(z+.5)*size,key,edges:[]})
      cells.get(key).edges.push([a,b,c])
    },
    update(eye){
      const close=fineDetail.value&&eye.y<ground(eye.x,eye.z)+32
      for(const cell of cells.values()){
        const visible=close&&hypot(eye.x-cell.x,eye.z-cell.z)<size*1.45
        if(visible&&!cell.mesh)populate(cell)
        if(cell.mesh)cell.mesh.visible=visible
      }
    }
  }
})()

// Tapered reed fans grow on the water side of the kerb. Test the polygon
// itself so concave coves and narrow islands never grow reeds across a path.
function shorePlants(){
  const leaves=landscapeLighting(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),'leaf')
  for(const [index,b] of lakeOutlines.entries()){
    const y=waters[index][0].y,p=[],colors=[]
    let seed=28817+index
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    function point(x,h,z,c,f){
      p.push(x,y+h,z);colors.push(c.r*f,c.g*f,c.b*f)
    }
    for(let i=0;i<b.ring.length;i++){
      const [x,z]=b.ring[i],[u,v]=b.ring[(i+1)%b.ring.length],length=hypot(u-x,v-z)
      if(length<3||rnd()>.56)continue
      const dx=(u-x)/length,dz=(v-z)/length
      const center=length*(.26+.48*rnd())
      const inward=containsPoint(x+dx*center-dz,z+dz*center+dx,b.ring)?1:-1
      const size=.58+rnd()*.8
      for(let j=0;j<30;j++){
        const along=center+(rnd()-.5)*min(5.8,length*.46),depth=inward*(.42+1.36*rnd())
        const a=x+dx*along-dz*depth,c=z+dz*along+dx*depth
        if(!containsPoint(a,c,b.ring)||onBridge(a,c)||zehuTrail.blocked(a,c))continue
        const tint=rgb(rnd()>.23?0x798542:0xa09256)
        for(let k=0;k<6;k++){
          const angle=k*2.399+j,r=.07+rnd()*.38,h=size*(.4+.58*rnd())
          const w=.022+.029*rnd(),nx=sin(angle),nz=cos(angle)
          point(a+nx*w,-.09,c+nz*w,tint,.51)
          point(a-nx*w,-.09,c-nz*w,tint,.6)
          point(a+nz*r,h,c-nx*r,tint,1.6)
        }
      }
    }
    if(!p.length)continue
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals();g.computeBoundingSphere()
    const reeds=new T.Mesh(g,leaves)
    reeds.receiveShadow=true;nearBeds.push(reeds);scene.add(reeds)
  }
}

// One path index serves both the planting setbacks and the local grass tiles.
// Distances are measured from the outer lip of each path, including corners.
const vergeGrass=(()=>{
  const size=12,segments=new Map(),visible=new Map()
  const key=(i,j)=>i*1024+j
  const bladeMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  let tuft,previous=''
  function indexPaths(){
    for(const {pts,w} of paths)for(let k=1;k<pts.length;k++){
      const a=pts[k-1],b=pts[k],dx=b.x-a.x,dz=b.z-a.z,len=dx*dx+dz*dz
      if(!len)continue
      const half=w*.5+.9,r=half+9
      const segment={x:a.x,z:a.z,dx,dz,inv:1/len,half}
      for(let i=floor((min(a.x,b.x)-r)/size);i<=(max(a.x,b.x)+r)/size;i++)
        for(let j=floor((min(a.z,b.z)-r)/size);j<=(max(a.z,b.z)+r)/size;j++){
          const id=key(i,j)
          if(!segments.has(id))segments.set(id,[])
          segments.get(id).push(segment)
        }
    }
  }
  function distance(x,z){
    const list=segments.get(key(floor(x/size),floor(z/size)))
    if(!list)return Infinity
    let best=Infinity
    for(const s of list){
      const u=x-s.x,v=z-s.z,t=clamp((u*s.dx+v*s.dz)*s.inv)
      const dx=u-s.dx*t,dz=v-s.dz*t
      best=min(best,sqrt(dx*dx+dz*dz)-s.half)
    }
    return best
  }
  // Low roots, a folded midrib and a bent tip for each blade. The stem is
  // darkened at the soil line, where the sun barely reaches through the tuft.
  function blades(){
    const p=[],colors=[],idx=[]
    for(let k=0;k<10;k++){
      const a=k*2.4,x=cos(a),z=sin(a),s=.008+.004*sin(3.7*k)
      const h=.114+.045*cos(k*4.9),r=.02+.012*k,lean=.05+.055*(k%3)
      const n=p.length/3
      for(const [t,y,w,shade] of [[0,-.025,s,.49],[.34,h*.68,s*.72,.93]]){
        const d=r+t*lean
        p.push(x*d+w*z,y,z*d-w*x,x*d-w*z,y,z*d+w*x)
        colors.push(shade,shade,shade*.8,shade*.82,shade*.92,shade)
      }
      p.push(x*(r+lean),h,z*(r+lean));colors.push(1.74,1.63,1.11)
      idx.push(n,n+1,n+2,n+2,n+1,n+3,n+2,n+3,n+4)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(idx);g.computeVertexNormals()
    return g
  }
  bladeMaterial.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{breezeTime,campusSeason})
    shader.vertexShader=campusWind+'uniform float campusSeason; varying vec3 rootP;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      rootP=instanceMatrix[3].xyz;
      float h=max(0.,position.y);
      transformed+=windLocal(windAt(rootP.xz)*h*h*1.36);
      float farGrass=smoothstep(21.,34.,distance(cameraPosition,rootP));
      transformed.y-=h*farGrass;
      if(campusSeason>1.5)vColor.rgb=mix(vColor.rgb,vColor.grb*vec3(1.24,1.18,.93),campusSeason>2.5?.87:.42);
    `)
    shader.uniforms.grassSun=skyUniform.sunColor
    shader.fragmentShader='varying vec3 rootP; uniform vec3 grassSun;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      // Thin blades transmit light even on the shaded side.
      outgoingLight+=diffuseColor.rgb*grassSun*sunPass*vec3(.24,.27,.12);
      #include <opaque_fragment>`)
    pathLighting(shader,'rootP')
  }
  // Separate the worn paths from paved routes. Tufts straddle the
  // ragged edges, but the centre stays clear for a walking camera.
  function trailEdge(x,z){
    if(x>1&&x<129&&z> -115&&z< -64)return abs(z-yunshan.trail(x))
    if(x>168&&x<188&&z> -106&&z< -31)return abs(x-yunshan.spur(z))
    return Infinity
  }
  function tile(i,j){
    const id=key(i,j)
    let seed=(Math.imul(i,73856093)^Math.imul(j,19349663))>>>0
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
    const data=[],tints=[],plant=new T.Object3D(),green=rgb(0x607e38),straw=rgb(0xb5b95c)
    for(let v=0;v<size;v+=2)for(let u=0;u<size;u+=2){
      const x=i*size+u,z=j*size+v,cx=x+1,cz=z+1
      const trail=trailEdge(cx,cz)<3&&yunshan.open(cx,cz)
      if((!trail&&distance(cx,cz)>10)||zehuTrail.reserved(cx,cz)||museum.reserved(cx,cz)||weatherStation.reserved(cx,cz)||qinghe.reserved(cx,cz)||
        inBlock(cx,cz,1.5)||nearWater(cx,cz)||onLibrarySquare(cx,cz)||gateApron(cx,cz)||
        inTrack(cx,cz)||onWestCourts(cx,cz)||insideSports(cx,cz)||gymApproach(cx,cz)||
        abs(cx)<90&&cz>0&&cz<224)continue
      const inGarden=roseGarden.contains(cx,cz)
      const patch=.5+.25*sin(cx*.62+cz*.2)+.25*sin(cz*.81-cx*.11)
      for(let n=0;n<76;n++){
        const px=x+2*rand(),pz=z+2*rand(),d=distance(px,pz)
        let fade=1
        if(trail){
          const r=trailEdge(px,pz)
          if(d<.2||r<.36+.23*patch||r>1.45||rand()<smooth(1.,1.45,r))continue
          fade=.24+.69*smooth(.39,1.17,r)
        }else if(d<.045||d>(inGarden?1.15:9.6)||rand()<smooth(2+patch,7+2.6*patch,d))continue
        if(roadFloor(px,pz)>-Infinity||northShuttle.onPlatform(px,pz))continue
        const y=soilHeight(px,pz)
        const scale=(.65+.82*rand())*(.62+.58*patch+.53*exp(-d*1.9))
        plant.position.set(px,y-.008,pz)
        plant.rotation.y=rand()*TAU;plant.scale.set(1,scale*fade,1);plant.updateMatrix()
        data.push(...plant.matrix.elements)
        const tone=green.clone().lerp(straw,.14+.33*rand()+.29*patch)
        tints.push(tone.r,tone.g,tone.b)
      }
    }
    if(!tints.length){visible.set(id,null);return}
    const mesh=new T.InstancedMesh(tuft??=blades(),bladeMaterial,tints.length/3)
    mesh.instanceMatrix.array.set(data)
    mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(tints),3)
    mesh.receiveShadow=true
    visible.set(id,mesh);scene.add(mesh)
  }
  function update(eye){
    const radius=resources.constrained||quality==='eco'||eye.y>ground(eye.x,eye.z)+23?0:quality==='fine'?3:2
    const x=floor(eye.x/size),z=floor(eye.z/size),current=radius?key(x,z)+':'+radius:'off'
    if(current===previous)return
    previous=current
    const next=new Set()
    if(radius)for(let i=x-radius;i<=x+radius;i++)for(let j=z-radius;j<=z+radius;j++){
      const id=key(i,j)
      if(!segments.has(id)&&trailEdge(i*size+size/2,j*size+size/2)>12)continue
      next.add(id)
      if(!visible.has(id))tile(i,j)
    }
    for(const [id,mesh] of visible)if(!next.has(id)){
      if(mesh){scene.remove(mesh);mesh.dispose()}
      visible.delete(id)
    }
  }
  return {indexPaths,distance,update}
})()
