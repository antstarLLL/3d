// Local instancing for rooms built on first entry. Coordinates are in metres.
function indoorParts(group,shadowHeight){
  const batches=new Map(),blocks=[]
  const solid=(color,options)=>new T.MeshStandardMaterial({color,roughness:.72,...options})
  const flat=(color,options)=>new T.MeshBasicMaterial({color,...options})
  const temp=new T.Object3D()
  function put(geo,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    temp.position.set(x,y,z);temp.scale.set(w,h,d)
    if(rx.isQuaternion)temp.quaternion.copy(rx)
    else temp.rotation.set(rx,ry,rz)
    temp.updateMatrix()
    const cast=y<shadowHeight&&geo!==forms.plane&&mat.isMeshStandardMaterial&&!mat.transparent
    const k=geo.uuid+mat.uuid+cast
    if(!batches.has(k))batches.set(k,{geo,mat,cast,m:[]})
    batches.get(k).m.push(temp.matrix.clone())
  }
  const box=(m,...args)=>put(forms.box,m,...args)
  const plane=(m,x,y,z,w,h,a=0)=>put(forms.plane,m,x,y,z,w,h,1,0,a)
  const rod=(m,a,b,r)=>{
    const dir=V(...b).sub(V(...a)),len=dir.length()
    put(forms.post,m,...a.map((v,i)=>(v+b[i])/2),r,len,r,new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()))
  }
  const obstacle=(x,z,w,d)=>blocks.push([x,z,w/2+.29,d/2+.29])
  const shade=flat(0x201512,{map:contact,transparent:true,opacity:.84,depthWrite:false})
  const shadow=(x,z,w,d)=>put(forms.plane,shade,x,.016,z,w,d,1,-PI/2)
  const panel=(map)=>flat(0xffffff,{map})
  function finish(){
    for(const {geo,mat,m,cast} of batches.values()){
      const mesh=new T.InstancedMesh(geo,mat,m.length)
      mesh.castShadow=!!cast;mesh.receiveShadow=!!mat.isMeshStandardMaterial
      m.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
      group.add(mesh)
    }
  }
  return {solid,flat,put,box,plane,rod,obstacle,shadow,panel,finish,
    clear:(x,z)=>!blocks.some(([u,v,w,d])=>abs(x-u)<w&&abs(z-v)<d)}
}

// Off-axis view through the entrance. The near plane clips off the
// exterior door model so the handles and mullions only appear once.
function courtyardView({ox,oz,landing,a,local,width,height,resolution,limit,prepare,extra}){
  const eye=new T.PerspectiveCamera(),small=resources.constrained||quality==='eco'
  const w=small?resolution/2:resolution,half=width/2
  const target=new T.WebGLRenderTarget(w,Math.round(w*height/width))
  const material=new T.MeshBasicMaterial({map:target.texture,color:0xe3eef0})
  const bounds=new T.Box3().setFromCenterAndSize(V(ox,landing+height/2,oz),V(width*abs(cos(a))+.2,height,width*abs(sin(a))+.2))
  const frustum=new T.Frustum(),matrix=new T.Matrix4()
  let saved='',last=-Infinity
  function update(moving){
    const [u,v]=local(camera.position.x,camera.position.z)
    if(v< -limit||!frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).intersectsBox(bounds))return
    const now=performance.now(),stamp=[u,v,campusSeason.value,minute,rainfall.value,lampOverride,extra?.()].join('/')
    if(stamp===saved||moving&&now-last<(small?240:88))return
    eye.position.copy(camera.position);eye.rotation.y=a+PI
    eye.near=.32-v;eye.far=camera.far
    const f=eye.near/(-v-.025)
    eye.projectionMatrix.makePerspective((u-half)*f,(u+half)*f,(height-1.86)*f,-1.86*f,eye.near,eye.far)
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
    const old=renderer.getRenderTarget(),refresh=renderer.shadowMap.needsUpdate
    try{
      prepare?.(eye.position)
      renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,eye)
      saved=stamp;last=now
    }finally{
      renderer.setRenderTarget(old);renderer.shadowMap.needsUpdate=refresh
    }
  }
  return {material,update}
}
