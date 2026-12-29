// Two circuits over the first Zehu basin. The low circuit stays on the
// water side of the pavilions and the upper one climbs over the far shore.
const updateLakeLife=(()=>{
  const circuit=points=>new T.CatmullRomCurve3(points.map(([x,y,z])=>V(x,y+zehuTrail.rise,z)),true,'centripetal')
  const high=circuit([
    [389,-10.6,388],[403,-7.9,374],[423,-2,352],[435,1.8,324],[421,2.6,310],
    [391,-2,316],[369,-7,340],[362,-10.6,370],[369,-12,399],[379,-11.4,408]
  ])
  const low=circuit([
    [378,-21.3,405],[390,-20.6,389],[398,-17.5,369],[412,-13,351],[420,-12.6,331],
    [404,-14.8,321],[380,-17.4,330],[362,-20,349],[356,-21,375],[361,-21.65,397]
  ])
  const birds=[
    {path:high,phase:0,period:30,size:1.04,stroke:.8},
    {path:low,phase:0,period:28,size:.96,stroke:2.7},
    {path:high,phase:.904,period:31,size:.89,stroke:1.7},
    {path:low,phase:.111,period:29,size:.88,stroke:4.2},
    {path:high,phase:.963,period:30.5,size:.94,stroke:5.3}
  ]
  const seasonCount=[5,4,5,3],seasonHeight=[0,.2,.65,-.35]
  const eyeLimit=V(368,-20,396),flightBounds=new T.Sphere(V(396,-10,365),67)

  function geometryBuilder(){
    const positions=[],colors=[],indices=[]
    return {
      strip(rows,segments,vertex,reverse=false){
        const start=positions.length/3
        rows.forEach((row,j)=>{
          for(let i=0;i<segments;i++){
            const a=TAU*i/segments
            const [x,y,z,c]=vertex(row,cos(a),sin(a))
            positions.push(x,y,z);colors.push(c.r,c.g,c.b)
            if(!j)continue
            const n=start+(j-1)*segments+i,k=start+(j-1)*segments+(i+1)%segments
            if(reverse)indices.push(n,n+segments,k,k,n+segments,k+segments)
            else indices.push(n,k,n+segments,k,k+segments,n+segments)
          }
        })
      },
      finish(){
        const geometry=new T.BufferGeometry()
        geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
        geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
        geometry.setIndex(indices)
        geometry.computeVertexNormals()
        return geometry
      }
    }
  }

  function bodyGeometry(){
    const builder=geometryBuilder()
    const white=rgb(0xf1eee5),gray=rgb(0xa6aeb4),head=rgb(0xf2f1e9)
    const bill=rgb(0xbe954c),eye=rgb(0x272b2e)
    // Cross sections along the bird's forward axis (+z).
    function volume(rows,top,bottom=top,x=0,segments=10){
      builder.strip(rows,segments,([z,y,rx,ry],u,v)=>[
        x+rx*u,y+ry*v,z,bottom.clone().lerp(top,smooth(-.34,.75,v))
      ])
    }
    volume([[-.355,.006,.006,.005],[-.309,.009,.063,.056],[-.16,.014,.113,.094],
      [.04,.012,.123,.107],[.153,.028,.092,.093],[.247,.074,.05,.049],[.27,.081,.004,.005]],gray,white)
    volume([[-.519,.014,.065,.002],[-.486,.018,.096,.011],[-.357,.015,.078,.023],
      [-.215,.022,.039,.015],[-.193,.02,.003,.004]],gray,white)
    volume([[.102,.071,.007,.006],[.157,.096,.059,.054],[.23,.112,.074,.067],
      [.296,.111,.061,.054],[.333,.097,.02,.025],[.343,.097,.004,.005]],head)
    volume([[.297,.093,.009,.013],[.333,.091,.031,.022],[.374,.087,.026,.016],
      [.416,.083,.014,.01],[.431,.078,.002,.002]],bill,rgb(0x8e6338),0,8)
    for(const side of [-1,1]){
      volume([[.253,.124,.001,.001],[.267,.124,.01,.013],[.284,.123,.002,.003]],eye,eye,side*.063,6)
    }
    return builder.finish()
  }

  function wingGeometry(side,outer){
    const builder=geometryBuilder()
    const back=rgb(0xa0aab3),belly=rgb(0xe8e6de),primary=rgb(0x323840)
    // Span, height, leading and trailing edges, thickness, and primary pigment.
    const rows=outer?[
      [-.027,-.002,.153,-.087,.018,0],[.053,.004,.125,-.11,.017,.05],
      [.145,-.006,.081,-.151,.014,.35],[.243,-.023,.012,-.185,.01,.92],
      [.317,-.046,-.06,-.205,.007,1],[.375,-.073,-.151,-.229,.004,.96],
      [.402,-.089,-.221,-.24,.002,.86],[.407,-.091,-.24,-.241,.001,.82]
    ]:[
      [-.035,-.008,.137,-.202,.023,0],[.065,.046,.205,-.221,.033,0],
      [.173,.063,.204,-.219,.032,0],[.29,.052,.162,-.183,.023,.01],
      [.411,.028,.098,-.142,.018,.04],[.443,.027,.071,-.135,.012,.05]
    ]
    builder.strip(rows,8,([x,y,lead,trail,thickness,dark],u,v)=>{
      const z=mix(trail,lead,(u+1)*.5)
      const color=belly.clone().lerp(back,smooth(-.32,.72,v))
      const tone=dark*(.84-.15*u)+smooth(-.38,-.98,u)*.11
      color.lerp(primary,clamp(tone))
      return [side*x,y+v*thickness,z,color]
    },side>0)
    return builder.finish()
  }

  const material=new T.MeshLambertMaterial({vertexColors:true})
  const flock=new T.Group()
  flock.name='Zehu gulls'
  flock.visible=false
  function batch(geometry){
    const mesh=new T.InstancedMesh(geometry,material,birds.length)
    mesh.boundingSphere=flightBounds
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    flock.add(mesh)
    return mesh
  }
  const body=batch(bodyGeometry())
  const wings=[-1,1].map(side=>({side,base:batch(wingGeometry(side,false)),tip:batch(wingGeometry(side,true))}))
  const pose=new T.Object3D(),wingPose=new T.Object3D()
  const shoulder=new T.Matrix4(),tip=new T.Matrix4()
  const before=V(),after=V(),incoming=V(),outgoing=V(),heading=V()

  function poseBird(bird,index,time,season,eye){
    const {path,phase,period,size,stroke}=bird
    const progress=(time/period+phase+1)%1
    const arc=.009
    path.getPointAt(progress,pose.position)
    path.getPointAt((progress+1-arc)%1,before)
    path.getPointAt((progress+arc)%1,after)
    incoming.subVectors(pose.position,before)
    outgoing.subVectors(after,pose.position)
    heading.subVectors(after,before)
    const turn=Math.atan2(incoming.z*outgoing.x-incoming.x*outgoing.z,
      incoming.x*outgoing.x+incoming.z*outgoing.z)
    const pitch=-Math.atan2(heading.y,hypot(heading.x,heading.z))
    const beat=TAU*time*(2.24+size*.22)+stroke
    const effort=mix(.055,.81,smooth(-.42,.74,cos(1.14*time+stroke*.67)-pitch*.88))
    const flap=.098+effort*(sin(beat)+.17*cos(2*beat))
    pose.position.y+=seasonHeight[season]+.079*effort*cos(beat-.6)
    const distance=eye.distanceToSquared(pose.position)
    if(distance<49)return false
    pose.scale.setScalar(size*smooth(49,121,distance))
    pose.rotation.set(pitch+.026,Math.atan2(heading.x,heading.z),clamp(-turn*1.65,-.48,.48),'YXZ')
    pose.updateMatrix()
    body.setMatrixAt(index,pose.matrix)
    for(const {side,base,tip:outer} of wings){
      wingPose.position.set(side*.076,.062,.052)
      wingPose.rotation.set(0,side*(.035+effort*(.08-.065*cos(beat))),side*(flap+turn*side*.15),'ZYX')
      wingPose.updateMatrix()
      shoulder.multiplyMatrices(pose.matrix,wingPose.matrix)
      base.setMatrixAt(index,shoulder)
      wingPose.position.set(side*.411,.028,-.055)
      wingPose.rotation.set(0,side*effort*(.1+.09*sin(beat-.7)),side*(-.083+effort*.44*sin(beat-.92)),'ZYX')
      wingPose.updateMatrix()
      outer.setMatrixAt(index,tip.multiplyMatrices(shoulder,wingPose.matrix))
    }
    return true
  }

  return (camera,time,season,night)=>{
    const eye=camera.position
    flock.visible=eye.y<-6&&eye.distanceToSquared(eyeLimit)<89**2
    if(!flock.visible)return
    if(!flock.parent)scene.add(flock)
    material.color.setRGB(1-.18*night,1-.135*night,1-.065*night)
    let count=0
    for(let i=0;i<seasonCount[season];i++){
      if(poseBird(birds[i],count,time,season,eye))count++
    }
    for(const mesh of flock.children){
      mesh.count=count
      mesh.instanceMatrix.needsUpdate=true
    }
  }
})()
