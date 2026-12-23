// Planar reflections shared by all pools at each elevation. The static scene is
// captured only when its view or lighting changes; ripples run in the main pass.
const waterSurfaces=[]
let waterMeshes
const waterVertex=`
  uniform mat4 reflectionMatrix;
  varying vec3 waterWorld;
  varying vec4 waterReflection;
  void main(){
    vec4 w=modelMatrix*vec4(position,1.);
    waterWorld=w.xyz;waterReflection=reflectionMatrix*w;
    gl_Position=projectionMatrix*viewMatrix*w;
  }`
const waterFragment=`
  uniform float t,density,reflectionReady,waterGold;
  uniform vec3 tint,fogColor,waterSun,waterSunColor,waterHorizon;
  uniform sampler2D reflectionMap,waveNoise;
  varying vec3 waterWorld;
  varying vec4 waterReflection;
  void main(){
    vec2 p=waterWorld.xz;
    // Analytic wave slopes keep small ripples coherent at every distance.
    vec2 slope=vec2(0.);
    slope+=vec2(.82,.57)*cos(dot(p,vec2(.82,.57))*.71+t*.85)*.038;
    slope+=vec2(-.38,.92)*cos(dot(p,vec2(-.38,.92))*1.67-t*1.23)*.022;
    slope+=vec2(.95,-.31)*cos(dot(p,vec2(.95,-.31))*3.15+t*1.61)*.011;
    #ifndef INDOOR
    // Small capillary ripples break reflected light into narrow, irregular
    // horizontal facets. Mips damp high frequencies at grazing angles.
    vec2 wind=p*mat2(.93,.37,-.37,.93);
    vec2 ripple=texture2D(waveNoise,wind*vec2(.056,.016)+t*vec2(.005,.003)).gb-.5;
    vec2 wave=texture2D(waveNoise,wind*vec2(.243,.077)-t*vec2(.018,.005)).ba-.5;
    slope+=ripple*.118+wave*.064;
    #endif
    vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
    vec3 E=normalize(cameraPosition-waterWorld);
    float facing=max(dot(N,E),0.);
    float fresnel=.08+.92*pow(1.-facing,4.);
    vec2 uv=waterReflection.xy/waterReflection.w;
    vec2 distort=slope*.10*(.5+.5*facing);
    #ifndef INDOOR
    distort+=vec2(.012*ripple.x,.066*ripple.y+.042*wave.x+.024*wave.y)*(.21+.79*fresnel);
    #endif
    uv=clamp(uv+distort,vec2(.002),vec2(.998));
    vec3 reflected=texture2D(reflectionMap,uv).rgb;
    reflected=mix(waterHorizon*.46,reflected,reflectionReady);
    vec3 body=tint*.27;
    vec3 c=mix(body,reflected, .34+.60*fresnel);
    vec3 H=normalize(normalize(waterSun)+E);
    float glint=pow(max(dot(N,H),0.),240.);
    #ifndef INDOOR
    // The sun path is wide in elevation but narrow in azimuth. Fade it out
    // in front of reflected silhouettes so it never cuts through a building.
    vec2 viewRay=normalize(E.xz+vec2(.000001));
    vec2 path=normalize(waterSun.xz)+viewRay;
    float x=length(path),y=waterSun.y-E.y;
    float streak=exp(-x*x*650.-y*y*28.);
    float sparkle=smoothstep(.05,.54,abs(wave.y+ripple.x*.67));
    float openSky=smoothstep(.09,.61,dot(reflected,vec3(.23,.67,.10)));
    float reflectedSun=waterGold*streak*(.16+1.43*sparkle);
    c+=waterSunColor*openSky*(glint*.54+reflectedSun);
    #endif
    float f=distance(cameraPosition,waterWorld)*density;
    gl_FragColor=vec4(mix(c,fogColor,1.-exp(-f*f)),1.);
    #include <colorspace_fragment>
  }`
function configureWater(material,height){
  const res=resources.constrained?256:384
  const target=new T.WebGLRenderTarget(res,res,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true})
  // Linear target: output conversion happens once, in the final water shader.
  target.texture.colorSpace=T.LinearSRGBColorSpace
  Object.assign(material.uniforms,{
    reflectionMap:{value:target.texture},reflectionMatrix:{value:new T.Matrix4()},reflectionReady:{value:0},
    waterSun:skyUniform.sunDir,waterSunColor:skyUniform.sunColor,waterHorizon:skyUniform.horizon,
    waterGold:skyUniform.gold,waveNoise:{value:fineNoise}
  })
  if(height===.93)material.defines={INDOOR:1}
  material.vertexShader=waterVertex;material.fragmentShader=waterFragment;material.needsUpdate=true
  waterSurfaces.push({material,height,target,camera:new T.PerspectiveCamera(),last:'',time:-Infinity})
  return material
}
configureWater(lakeMaterial,-23.74)
function eastWaterMaterial(){
  const existing=waterSurfaces.find(s=>s.height===.18)
  if(existing)return existing.material
  return configureWater(new T.ShaderMaterial({side:T.DoubleSide,uniforms:{
    t:waterClock,tint:waterTint,fogColor:lakeMaterial.uniforms.fogColor,density:lakeMaterial.uniforms.density
  }}),.18)
}
const waterFrustum=new T.Frustum(),waterView=new T.Matrix4(),waterPlane=new T.Plane(),waterClip=new T.Vector4(),waterQ=new T.Vector4()
const reflectionBounds=new T.Sphere()
const waterBias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
const wetDistrict=[
  new T.Box3(V(-1060,-.28,-427),V(-965,.45,-283)),
  new T.Box3(V(-1114,-.28,-171),V(-995,.45,-48))
]
function prepareWater(viewCamera,moving,quality){
  // The pavement sampler must be detached while writing its own target.
  pavingMirror.value=null;mirrorAvailable.value=0
  waterView.multiplyMatrices(viewCamera.projectionMatrix,viewCamera.matrixWorldInverse)
  waterFrustum.setFromProjectionMatrix(waterView)
  // Lake geometry is static and already expressed in world coordinates.
  const meshes=waterMeshes??=scene.children.filter(o=>o.isMesh&&waterSurfaces.some(s=>s.material===o.material))
  const now=performance.now()
  // Above the low-angle viewing band use the inexpensive rough sheen. For
  // street-only reflections there is no reason to redraw the far campus.
  const nearStreet=rainFilm.value&&!indoor&&viewCamera.position.y<23&&
    wetDistrict.some(box=>box.distanceToPoint(viewCamera.position)<94&&waterFrustum.intersectsBox(box))
  for(const surface of waterSurfaces){
    const {material,height,target}=surface
    if(quality==='eco'||viewCamera.position.y<=height+.05){
      material.uniforms.reflectionReady.value=0;surface.last=''
      continue
    }
    const dampStreet=height===.18&&nearStreet
    const visible=meshes.some(m=>{
      if(m.material!==material||!m.visible)return false
      const geo=m.geometry
      if(!geo.boundingBox)geo.computeBoundingBox()
      const limit=height===.93?54:quality==='fine'?475:282
      if(!waterFrustum.intersectsBox(geo.boundingBox)||geo.boundingBox.distanceToPoint(viewCamera.position)>limit)return false
      // Reject long, concave shorelines fully outside one clip plane even
      // when their broad bounding box still overlaps the edge of the screen.
      const p=geo.attributes.position.array,planes=waterFrustum.planes
      return planes.every(plane=>{
        const normal=plane.normal
        for(let j=0;j<p.length;j+=3)
          if(normal.x*p[j]+normal.y*p[j+1]+normal.z*p[j+2]+plane.constant>=0)return true
        return false
      })
    })
    if(!visible&&!dampStreet){
      material.uniforms.reflectionReady.value=0;surface.last=''
      continue
    }
    const signature=viewCamera.matrixWorld.elements.concat(viewCamera.projectionMatrix.elements,
      skyUniform.sunDir.value.toArray(),skyUniform.sunColor.value.toArray(),skyUniform.horizon.value.toArray(),skyUniform.zenith.value.toArray(),
      [skyUniform.stars.value,scene.fog.density,waterTint.value.getHex(),rainFilm.value,quality,moving,gymLight.value,facadeLight.value,litPane.emissiveIntensity]).join(',')
    if(signature===surface.last)continue
    if(moving&&!visible&&(travel||resources.constrained))continue
    if(moving&&now-surface.time<(resources.constrained?420:visible?160:285))continue
    if(moving&&resources.constrained&&travel)continue
    const mirror=surface.camera
    mirror.copy(viewCamera,false)
    mirror.position.y=2*height-viewCamera.position.y
    const direction=new T.Vector3();viewCamera.getWorldDirection(direction);direction.y*=-1
    mirror.up.copy(viewCamera.up);mirror.up.y*=-1
    mirror.lookAt(direction.add(mirror.position));mirror.updateMatrixWorld()
    mirror.projectionMatrix.copy(viewCamera.projectionMatrix)
    material.uniforms.reflectionMatrix.value.copy(waterBias).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse)
    // Oblique near plane clips terrain and objects underneath the water.
    waterPlane.set(new T.Vector3(0,1,0),-height+.025).applyMatrix4(mirror.matrixWorldInverse)
    waterClip.set(waterPlane.normal.x,waterPlane.normal.y,waterPlane.normal.z,waterPlane.constant)
    const e=mirror.projectionMatrix.elements
    waterQ.set((Math.sign(waterClip.x)+e[8])/e[0],(Math.sign(waterClip.y)+e[9])/e[5],-1,(1+e[10])/e[14])
    waterClip.multiplyScalar(2/waterClip.dot(waterQ))
    e[2]=waterClip.x;e[6]=waterClip.y;e[10]=waterClip.z+1;e[14]=waterClip.w
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    const oldTarget=renderer.getRenderTarget(),oldSky=sky.position.clone(),oldShadow=renderer.shadowMap.needsUpdate
    const oldAuto=renderer.shadowMap.autoUpdate,oldXR=renderer.xr.enabled
    const visibility=meshes.map(m=>m.visible)
    const haloSize=halos.size,haloPower=halos.opacity,excluded=[]
    try{
      meshes.forEach(m=>m.visible=false)
      if(!visible)for(const obj of scene.children){
        if(!obj.visible||!obj.isMesh||obj===sky)continue
        const bounds=obj.isInstancedMesh?obj.boundingSphere:obj.geometry.boundingSphere
        if(bounds){
          reflectionBounds.copy(bounds).applyMatrix4(obj.matrixWorld)
          const limit=190+reflectionBounds.radius
          if(mirror.position.distanceToSquared(reflectionBounds.center)>limit*limit){
            excluded.push(obj);obj.visible=false
          }
        }
      }
      // Three scales Points by the canvas height even on this smaller target.
      halos.size=haloSize*target.height/canvas.height*.79;halos.opacity=haloPower*.61
      sky.position.copy(mirror.position)
      renderer.shadowMap.needsUpdate=false;renderer.shadowMap.autoUpdate=false;renderer.xr.enabled=false
      renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,mirror)
      material.uniforms.reflectionReady.value=1;surface.last=signature;surface.time=now
    }finally{
      renderer.setRenderTarget(oldTarget);renderer.shadowMap.needsUpdate=oldShadow
      renderer.shadowMap.autoUpdate=oldAuto;renderer.xr.enabled=oldXR
      for(const obj of excluded)obj.visible=true
      halos.size=haloSize;halos.opacity=haloPower
      sky.position.copy(oldSky);meshes.forEach((m,i)=>m.visible=visibility[i])
    }
  }
  if(nearStreet){
    const shared=eastWaterMaterial().uniforms
    pavingMirror.value=shared.reflectionMap.value
    mirrorAvailable.value=shared.reflectionReady.value
  }
}
