// Shared plant silhouettes, with separate detail levels for walking and aerial views.
const qinghePlants=(()=>{
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const cells=new Map(),forms=new Map(),batches=[]
  const placement=new T.Object3D(),tint=new T.Color()
  const cellSize=22,goldenAngle=PI*(3-sqrt(5))
  const colors={
    crop:[0x356c2c,0x48883a,0x6a9a3e,0x8eb247],
    stem:[0x456c31,0x7d963e],
    tropical:[0x245931,0x36743a,0x4a8842,0x688f42],
    palm:[0x2f5c30,0x477631,0x63853a,0x849640],
    bark:[0x71614c,0x9a866b,0xb6a083],
    petals:[0xf48b93,0xe65a84,0xfaa57f,0xe7756f,0xf7b0a6],
    heart:[0x94562d,0xf2bd50,0xfce493]
  }
  for(const key of Object.keys(colors))colors[key]=colors[key].map(hex=>new T.Color(hex))

  function plantGeometry(kind,close){
    const positions=[],shades=[],indices=[]
    function vertex(x,y,z,color,value){
      const index=positions.length/3
      positions.push(x,y,z)
      shades.push(color.r*value,color.g*value,color.b*value)
      return index
    }
    function grid(start,rows,stride,reverse=false){
      for(let i=0;i<rows;i++)for(let j=0;j<stride-1;j++){
        const a=start+i*stride+j,b=a+stride
        if(reverse)indices.push(a,a+1,b,a+1,b+1,b)
        else indices.push(a,b,a+1,a+1,b,b+1)
      }
    }
    function stalk(point,rings,sides,color){
      const start=positions.length/3
      for(let i=0;i<=rings;i++){
        const [x,y,z,r,shade]=point(i/rings,i)
        for(let j=0;j<=sides;j++){
          const a=TAU*j/sides
          vertex(x+r*sin(a),y,z+r*cos(a),color,shade*(.92+.08*cos(a-.5)))
        }
      }
      grid(start,rings,sides+1,true)
    }
    function leaf({x=0,y=0,z=0,a,length,rise=0,arch=0,curve,width,fold=.22,twist=0,
      color,steps,cross=[-1,0,1],profile=.72,ruffle=0,petal=false}){
      const dx=sin(a),dz=cos(a),start=positions.length/3
      for(let i=0;i<=steps;i++){
        const t=i/steps,s=sin(PI*t)
        const spread=pow(max(.009,s),profile)*(petal?.5+.8*t:1.16-.30*t)
        const center=curve?curve(t):y+rise*t+arch*s
        for(const edge of cross){
          const side=abs(edge),wave=1+ruffle*side*cos(2.35*i+edge*1.7)
          const offset=edge*width*spread*wave
          const along=length*t-(petal?-.13:.22)*side*width*s
          const height=center+(twist*edge-fold*side)*width*spread
            +ruffle*width*side*s*sin(i*2+edge*1.9)
          const rib=edge===0&&!petal?.15:0
          const shade=petal?.64+.47*t+.11*side:.67+.30*t+rib+.05*edge
          vertex(x+dx*along+dz*offset,height,z+dz*along-dx*offset,color,shade)
        }
      }
      grid(start,steps,cross.length)
    }

    if(kind==='crop'){
      const count=close?11:8
      for(let i=0;i<count;i++){
        const inner=i>=4,heart=i>=7,jitter=sin(i*7.31)
        leaf({a:i*goldenAngle,y:inner?.055:.023,
          length:(heart?.16:inner?.26:.37)+jitter*.024,
          rise:(heart?.30:inner?.21:.10)+jitter*.013,arch:heart?.067:.11,
          width:(heart?.060:inner?.091:.118)+.009*jitter,fold:.38,twist:.18*jitter,
          color:colors.crop[heart?3:inner?2:i%2],steps:close?6:3,
          profile:.56,ruffle:close?.19:.10})
      }
    }else if(kind==='bloom'){
      for(let i=0;i<(close?5:4);i++){
        const a=i*goldenAngle,reach=i===0?.07:.17+.028*i,h=[.70,.61,.51,.59,.43][i]
        const x=sin(a)*reach,z=cos(a)*reach
        stalk(t=>[x*t*t,h*t,z*t*t,.008-.003*t,1],close?5:2,close?5:3,colors.stem[0])
        for(let j=0;j<(close?3:1);j++){
          const t=.24+j*.18
          leaf({x:x*t*t,y:h*t,z:z*t*t,a:a+1.82*j,length:.15-.024*j,rise:.064,
            arch:.036,width:.039,fold:.45,color:colors.crop[1+j%2],steps:close?4:2})
        }
        const petals=close?8:5
        for(let j=0;j<petals;j++){
          const b=j*TAU/petals+a+.31,length=.093+.007*cos(j*2.1)
          leaf({x,y:h-.006,z,a:b,length,rise:.009+.021*cos(b-a),arch:.024,
            width:close?.029:.046,fold:-.20,twist:.14*sin(j*4),color:colors.petals[i],
            steps:close?5:2,profile:.56,petal:true})
        }
        stalk((t,j)=>[x,h+.026*t,z,[.029,.025,.002][j],.72+.3*t],2,close?9:5,colors.heart[1])
        if(close)for(let j=0;j<7;j++){
          const b=j*goldenAngle,r=.014*sqrt(j/7)
          stalk(t=>[x+sin(b)*r,h+.020+.014*t,z+cos(b)*r,.004-.002*t,1],1,3,colors.heart[2])
        }
      }
    }else if(kind==='tropical'){
      stalk(t=>[.034*t,1.05*t,-.034*t,.087-.040*t,.79+.24*t],close?6:3,close?8:5,colors.stem[0])
      for(let i=0;i<(close?9:7);i++){
        const a=i*goldenAngle,dx=sin(a),dz=cos(a),tier=i/8
        const start=.27+tier*.73,reach=.22-.08*tier,rise=.34+tier*.35
        stalk(t=>[dx*reach*t,start+rise*t,dz*reach*t,.026-.014*t,.88+.18*t],close?4:2,close?6:4,colors.stem[1])
        leaf({x:dx*reach,y:start+rise,z:dz*reach,a,length:.67-.29*tier,rise:.065+.34*tier,
          arch:.20,width:.20-.035*tier,fold:.47,twist:.26*cos(i*1.7),
          color:colors.tropical[i%4],steps:close?12:5,cross:close?[-1,-.046,0,.046,1]:[-1,0,1],
          profile:.52,ruffle:close?.23:.10})
      }
    }else if(kind==='palm'){
      const trunkX=t=>.31*t*t,trunkZ=t=>-.16*t*t,trunkHeight=3.83
      stalk((t,j)=>[trunkX(t),trunkHeight*t,trunkZ(t),.117-.039*t+.039*pow(1-t,11),
        (close&&j%3===0?.84:1)*(.91+.12*t)],close?48:10,close?9:6,colors.bark[1])
      stalk(t=>[trunkX(1),trunkHeight+.40*t,trunkZ(1),.095+.063*sin(t*PI),.83+.21*t],
        close?5:2,close?8:5,colors.stem[0])
      for(let i=0;i<(close?11:9);i++){
        const a=i*goldenAngle,dx=sin(a),dz=cos(a),tier=i/10
        const length=1.43-.45*tier+.11*sin(i*3),base=trunkHeight+.14+.26*tier
        const rootX=trunkX(1),rootZ=trunkZ(1)
        const height=t=>base+(.38+.21*tier)*sin(PI*.85*t)+(.23+.23*tier)*t-(.74-.39*tier)*t*t
        leaf({x:rootX,z:rootZ,a,length,curve:height,
          width:.018,fold:.45,color:colors.palm[3],steps:close?12:6})
        const pairs=close?13:6
        for(let j=0;j<pairs;j++){
          const t=(j+.95)/(pairs+.8),span=(.26+.16*sin(PI*.83*t))*(1-.63*t*t)
          for(const side of [-1,1]){
            const s=t+(side===1?.015:0)
            leaf({x:rootX+dx*length*s,y:height(s),z:rootZ+dz*length*s,
              a:a+side*(1.03-.35*t),length:span,rise:-.24+.13*t,arch:.036,
              width:close?.032*(1-.25*t):.064*(1-.18*t),fold:.46,twist:side*.18,
              color:colors.palm[(i+j)%4],steps:close?4:2,profile:.69})
          }
        }
      }
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(shades,3))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    geometry.computeBoundingSphere()
    return geometry
  }

  function add(kind,x,y,z,scale,turn=0){
    const [u,v]=world(x,z),col=floor(u/cellSize),row=floor(v/cellSize)
    const key=`${kind}:${col}:${row}`
    let cell=cells.get(key)
    if(!cell){
      cell={kind,plants:[]}
      cells.set(key,cell)
    }
    const variation=(Math.imul(floor(u*271),73856093)^Math.imul(floor(v*271),19349663))>>>0
    cell.plants.push({u,v,y,scale,turn:angle+turn,variation:variation/4294967296})
  }

  function finish(){
    for(const {kind,plants} of cells.values()){
      if(!forms.has(kind))forms.set(kind,[plantGeometry(kind,false),plantGeometry(kind,true)])
      const meshes=forms.get(kind).map((geometry,detail)=>{
        const mesh=new T.InstancedMesh(geometry,material,plants.length)
        mesh.name=`Qinghe ${kind} ${detail?'close':'far'}`
        mesh.receiveShadow=true
        mesh.castShadow=detail===1
        mesh.visible=detail===0
        for(let i=0;i<plants.length;i++){
          const {u,v,y,scale,turn,variation}=plants[i]
          placement.position.set(u,y,v)
          placement.rotation.y=turn
          placement.scale.set(scale*(.95+.10*variation),scale*(.88+.22*variation),scale)
          placement.updateMatrix()
          mesh.setMatrixAt(i,placement.matrix)
          tint.setRGB(.87+.16*variation,.90+.12*variation,.86+.13*(1-variation))
          mesh.setColorAt(i,tint)
        }
        mesh.instanceMatrix.needsUpdate=true
        mesh.instanceColor.needsUpdate=true
        mesh.computeBoundingSphere()
        scene.add(mesh)
        return mesh
      })
      const {center,radius}=meshes[1].boundingSphere
      batches.push({meshes,center,radius,large:kind==='palm'||kind==='tropical',level:0})
    }
    cells.clear()
  }

  function update(eye){
    const limited=resources.constrained||quality==='eco'
    const near=limited?9:quality==='fine'?23:16
    for(const batch of batches){
      const range=near+batch.radius+(batch.large?7:0)+(batch.level===1?2:0)
      const distance=batch.center.distanceToSquared(eye)
      const limit=batch.large?500:limited?165:275
      const hide=distance>limit*limit
      const level=hide?-1:distance<range*range?1:0
      if(level===batch.level)continue
      batch.level=level
      batch.meshes[0].visible=level===0
      batch.meshes[1].visible=level===1
    }
  }
  return {add,finish,update}
})()
