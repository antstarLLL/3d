// Planar reflections shared by all pools at each elevation. The static scene is
// captured only when its view or lighting changes; ripples run in the main pass.
const waterSurfaces=[]
// Upper lake only. xy is the waterline centre, zw the forward unit vector.
const swanWakes={value:Array.from({length:5},()=>new T.Vector4())}
let waterMeshes
// Each basin occupies one padded tile of a linear shoreline mask. Drawing
// wider strokes first gives a smooth depth proxy without another scene pass.
const shoreMask=new T.CanvasTexture(document.createElement('canvas'))
shoreMask.image.width=shoreMask.image.height=1024
shoreMask.flipY=false
function basinUV(geometry,b,index){
  const size=340,pad=16,x=(index%3)*size+pad,z=floor(index/3)*size+pad
  const scale=(size-2*pad)/max(b.r-b.l,b.n-b.s)
  const c=shoreMask.image.getContext('2d')
  c.save();c.beginPath();c.rect(x-pad,z-pad,size,size);c.clip()
  c.translate(x,z);c.scale(scale,scale);c.lineJoin='round';c.beginPath()
  for(const [u,v] of b.ring)c.lineTo(u-b.l,v-b.s)
  c.closePath()
  for(let i=20;i>0;i--){
    const gray=Math.round(255*exp(-.16*(i-1)))
    c.lineWidth=i*.85;c.strokeStyle='rgb('+[gray,gray,gray].join(',')+')';c.stroke()
  }
  c.restore();shoreMask.needsUpdate=true
  const pos=geometry.attributes.position,uv=[]
  for(let i=0;i<pos.count;i++)
    uv.push((x+(pos.getX(i)-b.l)*scale)/1024,(z+(pos.getZ(i)-b.s)*scale)/1024)
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
}
const waterVertex=`
  uniform mat4 reflectionMatrix;
  varying vec2 bankUV;
  varying vec3 waterWorld;
  varying vec4 waterReflection;
  void main(){
    vec4 w=modelMatrix*vec4(position,1.);
    bankUV=uv;waterWorld=w.xyz;waterReflection=reflectionMatrix*w;
    gl_Position=projectionMatrix*viewMatrix*w;
  }`
const waterFragment=rainRipples+`
  uniform float t,density,reflectionReady,waterGold;
  #ifdef SWANS
    uniform vec4 swans[5];
  #endif
  #ifdef FOUNTAIN
    uniform float pump,basinLights;
  #endif
  uniform vec3 tint,fogColor,waterSun,waterSunColor,waterHorizon;
  uniform sampler2D reflectionMap,waveNoise,shoreMask;
  varying vec2 bankUV;
  varying vec3 waterWorld;
  varying vec4 waterReflection;
  void main(){
    vec2 p=waterWorld.xz;
    vec3 E=normalize(cameraPosition-waterWorld);
    // Ripple wavelengths are fixed in metres, independent of the viewport.
    vec2 wind=p*mat2(.93,.37,-.37,.93);
    vec2 ripple=texture2D(waveNoise,wind*vec2(.052,.018)+t*vec2(.005,.003)).gb-.5;
    vec2 wave=texture2D(waveNoise,wind*vec2(.243,.077)-t*vec2(.018,.005)).ba-.5;
    vec2 slope=vec2(.82,.57)*cos(dot(p,vec2(.82,.57))*.71+t*.85)*.032;
    slope+=vec2(-.38,.92)*cos(dot(p,vec2(-.38,.92))*1.67-t*1.23)*.019;
    slope+=vec2(.95,-.31)*cos(dot(p,vec2(.95,-.31))*3.15+t*1.61)*.009;
    #ifdef FOUNTAIN
      // Local metres are interpolated in bankUV. Distances follow the three
      // rows of nozzles so foam dies away between the jets.
      vec2 q=vec2(abs(bankUV.x),bankUV.y);
      bool bowl=waterWorld.y>1.25;
      float row=waterWorld.y-(bowl?.818:0.);
      float center=row>1.?132.:row>.7?145.:159.5;
      vec2 local=bankUV-vec2(0.,center);
      float radius=length(local);
      float col=10.+5.5*clamp(floor((q.x-10.)/5.5+.5),0.,4.);
      vec2 hit=bankUV-vec2(sign(bankUV.x)*col,row>1.?122.3:row>.7?136.2:150.8);
      if(bowl){
        float angle=floor(atan(local.x,local.y+.0001)*1.909859+.5)*.523599;
        hit=radius<1.07?local:local-2.14*vec2(sin(angle),cos(angle));
      }
      float d=length(hit);
      float disturbance=pump*exp(-d*(bowl?1.95:.99));
      mat2 basis=mat2(cos(2.649),-sin(2.649),sin(2.649),cos(2.649));
      float rings=cos(15.*d-t*7.2+ripple.g*1.7)+.38*sin(d*28.-t*10.);
      float rim=exp(-abs(radius-(bowl?2.85:4.58))*2.48);
      slope=(slope+ripple*.067+wave*.054)*(bowl?.34:.52);
      slope+=disturbance*(basis*hit/max(.01,d)*rings*.109+wave*.42);
      slope+=pump*rim*(basis*local/max(.01,radius))*.068*sin(radius*17.-t*5.);
    #elif defined(INDOOR)
      slope=slope*.54+ripple*.033+wave*.045;
    #else
      float shore=texture2D(shoreMask,bankUV).r;
      float fetch=texture2D(waveNoise,p*.009+t*.0007).a;
      float chop=(.6+.87*fetch)*(1.-.61*shore);
      slope=(slope+ripple*.106+wave*.081)*chop;
      #ifdef SWANS
        float shadow=0.;
        if(distance(cameraPosition,waterWorld)<62.){
          for(int i=0;i<5;i++){
            vec2 d=p-swans[i].xy;
            if(dot(d,d)>20.)continue;
            vec2 dir=swans[i].zw,side=vec2(dir.y,-dir.x);
            float along=dot(d,dir),across=dot(d,side);
            float r=length(vec2(along*.56,across));
            shadow+=1.-smoothstep(.19,.51,r);
            float crest=abs(across)+.36*along-.23;
            float fade=smoothstep(-4.35,-.22,along)*(1.-smoothstep(.08,.54,along));
            float line=crest+.022*wave.x;
            slope+=(side*sign(across)+.36*dir)*(.14*fade*exp(-5.*abs(line))*sin(33.*line));
            slope+=d*(.115*cos(26.*r-3.3*t)*exp(-3.9*max(0.,r-.23)));
          }
        }
      #endif
    #endif
    #ifndef INDOOR
      slope+=raindropSlope(p)*.32;
    #endif
    vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
    float facing=clamp(dot(N,E),0.,1.);
    float fresnel=.022+.978*pow(1.-facing,4.75);
    vec2 uv=waterReflection.xy/waterReflection.w;
    // Project along and across the view. Grazing rays stretch highlights
    // vertically, even when the camera turns away from the wind direction.
    vec2 viewRay=normalize(E.xz+vec2(.000001));
    vec2 tilt=vec2(dot(slope,vec2(viewRay.y,-viewRay.x)),dot(slope,viewRay));
    vec2 offset=tilt*vec2(.084,.15+.32*fresnel);
    uv=clamp(uv+offset,vec2(.002),vec2(.998));
    vec3 reflected=texture2D(reflectionMap,uv).rgb;
    reflected=mix(waterHorizon*(.35+.24*fresnel),reflected,reflectionReady);
    #ifdef FOUNTAIN
      // Follow the refracted eye ray to the tiled bed, in pool coordinates.
      vec3 ray=refract(-E,N,.75);
      vec2 under=bankUV+(ray.xz*basis)*(bowl?.15:.61)/max(.35,-ray.y);
      vec2 tile=abs(fract(under/.32)-.5);
      float seam=smoothstep(.46,.495,max(tile.x,tile.y))*(1.-smoothstep(.016,.10,length(fwidth(under))));
      vec4 caustic=texture2D(waveNoise,under*.065+ripple*.018+vec2(.004,-.002)*t);
      vec2 line=abs(caustic.gb-.5+wave*.37);
      float lens=1.-smoothstep(.008,.076,min(line.x,line.y));
      float bubbles=smoothstep(.24,.65,disturbance+ripple.x*.48+wave.y*.56);
      float foam=disturbance*bubbles*(.83+.23*rings)+pump*rim*smoothstep(.48,.85,caustic.b)*.17;
      vec3 body=vec3(.071,.211,.208)*(1.-.27*seam+.29*ripple.x-.39*rim)*(.14+.86*waterHorizon);
      body+=waterSunColor*vec3(.055,.115,.094)*lens*(.22+.78*facing);
      vec3 c=mix(body,reflected,.23+.73*fresnel);
      c+=foam*vec3(.64,.83,.93)*(.14+.73*waterHorizon+.27*basinLights);
      c+=basinLights*pump*vec3(.074,.36,.47)*exp(-1.83*d)*(.78+wave.r+.22*lens);
      c+=waterSunColor*pow(max(0.,dot(N,normalize(waterSun+E))),490.);
    #elif defined(INDOOR)
      vec2 local=mat2(.90602,.42322,-.42322,.90602)*(p+vec2(1058.,107.));
      vec2 under=local+slope*1.52;
      vec2 grid=abs(fract(under/.28)-.5);
      float tile=1.-smoothstep(.45,.51,max(grid.x,grid.y))*.23*(1.-smoothstep(.06,.38,fwidth(under.x)));
      float dx=abs(fract(under.x/2.5)-.5),dz=abs(under.y-1.);
      float line=(1.-smoothstep(.042,.063,dx))*(1.-smoothstep(22.82,22.94,dz));
      line=max(line,(1.-smoothstep(.08,.14,abs(dz-22.81)))*(1.-smoothstep(.19,.21,dx)));
      vec2 caustic=abs(ripple+.46*wave);
      float caustics=1.-smoothstep(.012,.084,min(caustic.x,caustic.y));
      vec3 body=mix(vec3(.021,.383,.51),vec3(.009,.06,.091),line*.96);
      body*=tile*(.84+.34*caustics+.21*ripple.y)*(.43+.57*waterHorizon);
      vec3 c=mix(body,reflected,.135+.54*fresnel);
    #else
      vec3 body=tint*(.38+.21*fetch+.19*wave.y);
      body=mix(body,body*vec3(1.6,1.19,.83),shore);
      vec3 c=mix(body,reflected,.19+.75*fresnel);
      c*=1.-.39*shore*shore;
      vec3 H=normalize(normalize(waterSun)+E);
      float glint=pow(max(dot(N,H),0.),560.);
      vec2 path=normalize(waterSun.xz)+viewRay;
      float x=length(path),y=waterSun.y-E.y;
      float streak=exp(-x*x*620.-y*y*32.);
      float sparkle=smoothstep(.18,.51,abs(wave.y+ripple.x*.62));
      float openSky=smoothstep(.09,.61,dot(reflected,vec3(.23,.67,.10)));
      float reflectedSun=waterGold*streak*(.085+2.47*sparkle);
      c+=waterSunColor*openSky*(glint*1.14+reflectedSun)*(1.-.76*shore);
      #ifdef SWANS
        c*=1.-.67*min(1.,shadow);
      #endif
    #endif
    float f=distance(cameraPosition,waterWorld)*density;
    gl_FragColor=vec4(mix(c,fogColor,1.-exp(-f*f)),1.);
    #include <colorspace_fragment>
  }`
function configureWater(material,height){
  const res=resources.constrained?320:448
  const target=new T.WebGLRenderTarget(res,res,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true})
  // Linear target: output conversion happens once, in the final water shader.
  target.texture.colorSpace=T.LinearSRGBColorSpace
  Object.assign(material.uniforms,{
    reflectionMap:{value:target.texture},reflectionMatrix:{value:new T.Matrix4()},reflectionReady:{value:0},
    precipitation:rainfall,rainTime:breezeTime,
    waterSun:skyUniform.sunDir,waterSunColor:skyUniform.sunColor,waterHorizon:skyUniform.horizon,
    waterGold:skyUniform.gold,waveNoise:{value:fineNoise},shoreMask:{value:shoreMask}
  })
  if(height===.93)material.defines={INDOOR:1}
  material.vertexShader=waterVertex;material.fragmentShader=waterFragment;material.needsUpdate=true
  waterSurfaces.push({material,height,target,camera:new T.PerspectiveCamera(),last:'',time:-Infinity})
  return material
}
configureWater(lakeMaterial,zehuLower)
function eastWaterMaterial(){return openWater(.18)}
// Use the adjacent water's capture only after the reflection pass. The
// paving adds no cameras, render targets or reflection updates of its own.
function shoreFinish(water,height){
  const shore=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const reflection=water.userData.bankMap??={value:null}
  shore.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      bankNoise:{value:fineNoise},bankImage:reflection,bankLevel:{value:height},
      bankMatrix:water.uniforms.reflectionMatrix,bankReady:water.uniforms.reflectionReady,
      retainedWater:surfaceWater,precipitation:rainfall,rainTime:breezeTime,skyColor:skyUniform.horizon
    })
    const fields='varying vec2 course; varying vec3 bankP;\n'
    shader.vertexShader=fields+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      course=uv;bankP=position;
    `)
    shader.fragmentShader=fields+rainRipples+`
      uniform float retainedWater,bankLevel,bankReady;
      uniform sampler2D bankNoise,bankImage;
      uniform mat4 bankMatrix;
      uniform vec3 skyColor;
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float u=course.x;
      bool cap=u<.36;
      vec2 size=cap?vec2(.47,1.21):vec2(.53,.87);
      vec2 grid=vec2((u-.36)/size.x,course.y/size.y);
      vec2 px=max(fwidth(grid),vec2(.0001));
      grid.y+=.5*mod(floor(grid.x),2.);
      vec2 edge=abs(fract(grid)-.5);
      vec2 d=(.5-edge)*size;
      vec2 aa=px*size;
      vec2 gap=1.-smoothstep(vec2(.002),.006+aa*.48,d);
      gap*=1.-smoothstep(.06,.39,px);
      float seam=max(gap.x,gap.y);
      float tone=texture2D(bankNoise,(floor(grid)+.5)/512.).r;
      vec4 grain=texture2D(bankNoise,bankP.xz*.315);
      vec4 stain=texture2D(bankNoise,bankP.xz*.037+grain.gb*.001);
      float bevel=(1.-smoothstep(.002,.016+aa.x,abs(min(d.x,d.y)-.012)))*(1.-seam);
      float damp=1.-smoothstep(-.05,.54,u+.34*(stain.b-.55)+.08*(grain.g-.5));
      float moss=damp*smoothstep(.43,.77,.56*stain.a+.31*stain.b+.13*grain.g);
      diffuseColor.rgb*=.97+.16*(tone-.5)+.22*(grain.r-.5)+.12*(stain.b-.5)
                       -.46*seam+.13*bevel-.34*damp;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.069,.099,.036),moss*.75);
      float horizontal=step(.04,bankP.y-bankLevel)*step(.94,abs(inverseTransformDirection(vNormal,viewMatrix).y));
      float basin=.43*stain.b+.37*stain.a+.15*grain.b+.05*tone;
      float line=.78-.39*retainedWater;
      float pool=horizontal*step(.001,retainedWater)*smoothstep(line-.066,line+.032,basin);
      pool*=1.-seam*.39;
      float wet=horizontal*min(1.,.12*damp+retainedWater*.38+.78*pool);
      vec2 drops=raindropSlope(bankP.xz)*pool;
      diffuseColor.rgb*=1.-.43*wet;
    `).replace('#include <opaque_fragment>',`
      if(wet>.01){
        vec3 ray=normalize(cameraPosition-bankP);
        float f=1.-clamp(ray.y,0.,1.);
        vec3 reflected=skyColor*.47;
        if(bankReady>.5&&pool>.01){
          vec4 p=bankMatrix*vec4(bankP.x,bankLevel,bankP.z,1.);
          vec2 st=p.xy/max(.001,p.w);
          vec2 distortion=(grain.gb-.5)*(.026-.023*pool)+.027*drops;
          st+=distortion*vec2(.49,1.);
          float fade=smoothstep(.002,.046,min(min(st.x,1.-st.x),min(st.y,1.-st.y)));
          reflected=mix(reflected,texture2D(bankImage,st).rgb,fade*pool);
        }
        float shine=(.078+.88*f*f)*(.42+.58*pool);
        outgoingLight=mix(outgoingLight,reflected,shine*wet)+skyColor*length(drops)*.24;
      }
      #include <opaque_fragment>
    `)
    pathLighting(shader,'bankP')
  }
  return shore
}
function openWater(level,swimming=false){
  const existing=waterSurfaces.find(s=>s.height===level)
  if(existing)return existing.material
  const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{
    t:waterClock,tint:waterTint,fogColor:lakeMaterial.uniforms.fogColor,density:lakeMaterial.uniforms.density
  }})
  if(swimming){
    m.defines.SWANS=1
    m.uniforms.swans=swanWakes
  }
  return configureWater(m,level)
}
const waterFrustum=new T.Frustum(),waterView=new T.Matrix4(),waterPlane=new T.Plane()
const clipPlane=new T.Plane(),waterClip=new T.Vector4(),waterQ=new T.Vector4()
const reflectionBounds=new T.Sphere()
const waterBias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
const wetDistrict=[
  new T.Box3(V(-1060,-.28,-427),V(-965,.45,-283)),
  new T.Box3(V(-1114,-.28,-171),V(-995,.45,-48))
]
function prepareWater(viewCamera,moving,quality){
  // The pavement sampler must be detached while writing its own target.
  pavingMirror.value=null;mirrorAvailable.value=0
  for(const {material} of waterSurfaces){
    if(material.userData.bankMap)material.userData.bankMap.value=null
  }
  waterView.multiplyMatrices(viewCamera.projectionMatrix,viewCamera.matrixWorldInverse)
  waterFrustum.setFromProjectionMatrix(waterView)
  // Lake geometry is static and already expressed in world coordinates.
  // The cap sits just above the water plane. Its underside would otherwise
  // occlude the sky in every puddle sharing this lake's mirror.
  const meshes=waterMeshes??=scene.children.filter(o=>o.isMesh&&(o.userData.bank||waterSurfaces.some(s=>s.material===o.material)))
  const now=performance.now()
  // Above the low-angle viewing band use the inexpensive rough sheen. For
  // street-only reflections there is no reason to redraw the far campus.
  const eye=viewCamera.position
  const [lx,lz]=libraryLocal(eye.x,eye.z)
  const libraryWet=abs(lx)<96&&lz>40&&lz<213
  const nearStreet=rainFilm.value&&!indoor&&eye.y<23&&(libraryWet||
    wetDistrict.some(box=>box.distanceToPoint(eye)<94&&waterFrustum.intersectsBox(box)))
  pavingHeight.value=libraryWet?.26:.18
  let refreshedLake=false
  for(const surface of waterSurfaces){
    const {material,height,target}=surface
    if(quality==='eco'||viewCamera.position.y<=height+.05){
      material.uniforms.reflectionReady.value=0;surface.last=''
      continue
    }
    const dampStreet=height===.18&&nearStreet
    const planeHeight=dampStreet?pavingHeight.value:height
    const visible=meshes.some(m=>{
      if(m.material!==material||!m.visible)return false
      const geo=m.geometry
      if(!geo.boundingBox)geo.computeBoundingBox()
      const limit=height===.93?54:material.defines.FOUNTAIN?210:quality==='fine'?475:282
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
    // Ground and basin reflections both see the jets. Invalidate both on
    // the switch, and sample live activity at a lower rate than the spray.
    const inSquare=material.defines.FOUNTAIN||dampStreet&&libraryWet
    const pump=inSquare?libraryPump.value:-1
    const lake=height===zehuLower||height===zehuTrail.upper
    const animation=height===zehuTrail.upper?floor(breezeTime.value*6):inSquare?floor(breezeTime.value*3):0
    const signature=viewCamera.matrixWorld.elements.concat(planeHeight,viewCamera.projectionMatrix.elements,
      skyUniform.sunDir.value.toArray(),skyUniform.sunColor.value.toArray(),skyUniform.horizon.value.toArray(),skyUniform.zenith.value.toArray(),
      [campusSeason.value,pump,animation,skyUniform.stars.value,scene.fog.density,waterTint.value.getHex(),rainFilm.value,quality,moving,gymLight.value,facadeLight.value,litPane.emissiveIntensity]).join(',')
    if(signature===surface.last)continue
    if(moving&&!visible&&(travel||resources.constrained))continue
    if(moving&&surface.pump===pump&&now-surface.time<(resources.constrained?420:visible?160:285))continue
    if(moving&&resources.constrained&&travel)continue
    // The two lake levels use separate clipping planes. Stagger their
    // captures during travel or time playback to avoid a double render spike.
    if(lake&&moving&&refreshedLake)continue
    if(lake)refreshedLake=true
    const resolution=quality==='fine'?(resources.constrained?640:1024):resources.constrained?320:448
    target.setSize(resolution,resolution)
    waterPlane.set(V(0,1,0),-planeHeight)
    renderMirror(viewCamera,surface.camera,waterPlane,target,material.uniforms.reflectionMatrix.value,meshes,!visible)
    material.uniforms.reflectionReady.value=1;surface.last=signature;surface.time=now;surface.pump=pump
  }
  for(const {material} of waterSurfaces){
    if(material.userData.bankMap&&material.uniforms.reflectionReady.value)
      material.userData.bankMap.value=material.uniforms.reflectionMap.value
  }
  if(nearStreet){
    const shared=eastWaterMaterial().uniforms
    pavingMirror.value=shared.reflectionMap.value
    mirrorAvailable.value=shared.reflectionReady.value
  }
}

// Reflect the camera across either a horizontal water plane or a glazed
// facade. Clip behind that plane and keep the main view's shadows intact.
function renderMirror(viewCamera,mirror,plane,target,projection,meshes,localOnly){
  const n=plane.normal
  mirror.copy(viewCamera,false)
  mirror.position.addScaledVector(n,-2*plane.distanceToPoint(viewCamera.position))
  const direction=viewCamera.getWorldDirection(new T.Vector3()).reflect(n)
  mirror.up.reflect(n)
  mirror.lookAt(direction.add(mirror.position));mirror.updateMatrixWorld()
  mirror.projectionMatrix.copy(viewCamera.projectionMatrix)
  projection.copy(waterBias).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse)
  clipPlane.copy(plane)
  clipPlane.constant+=.025
  clipPlane.applyMatrix4(mirror.matrixWorldInverse)
  waterClip.set(clipPlane.normal.x,clipPlane.normal.y,clipPlane.normal.z,clipPlane.constant)
  const e=mirror.projectionMatrix.elements
  waterQ.set((Math.sign(waterClip.x)+e[8])/e[0],(Math.sign(waterClip.y)+e[9])/e[5],-1,(1+e[10])/e[14])
  waterClip.multiplyScalar(2/waterClip.dot(waterQ))
  e[2]=waterClip.x;e[6]=waterClip.y;e[10]=waterClip.z+1;e[14]=waterClip.w
  mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
  const oldTarget=renderer.getRenderTarget(),oldSky=sky.position.clone(),oldShadow=renderer.shadowMap.needsUpdate
  // After a camera or sun change the glass must see the current shadows on
  // its first frame. Only consume this update when every caster is present.
  const refreshShadow=oldShadow&&meshes.length===0
  const oldAuto=renderer.shadowMap.autoUpdate,oldXR=renderer.xr.enabled
  const visibility=meshes.map(m=>m.visible)
  const haloSize=halos.size,haloPower=halos.opacity,excluded=[]
  try{
    meshes.forEach(m=>m.visible=false)
    if(localOnly&&!refreshShadow)for(const obj of scene.children){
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
    renderer.shadowMap.needsUpdate=refreshShadow;renderer.shadowMap.autoUpdate=false;renderer.xr.enabled=false
    renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,mirror)
  }finally{
    renderer.setRenderTarget(oldTarget)
    if(!refreshShadow)renderer.shadowMap.needsUpdate=oldShadow
    renderer.shadowMap.autoUpdate=oldAuto;renderer.xr.enabled=oldXR
    for(const obj of excluded)obj.visible=true
    halos.size=haloSize;halos.opacity=haloPower
    sky.position.copy(oldSky);meshes.forEach((m,i)=>m.visible=visibility[i])
  }
}

const facadeCamera=new T.PerspectiveCamera(),facadePlane=new T.Plane()
const facadeBounds=new T.Sphere(V(-973,11,-357),59)
// Co-planar windows can share one capture. Use the same placement frame
// as windowPane, including oblique wings and the library's rotated entrance.
const windowFaces=new Map()
function registerPane(x,y,z,w,h){
  const [u,v]=world(x,z),offset=ss*u+cc*v
  // Separate wings may share the same plane but have a wide gap between
  // them. Bound each local frame separately so the centre can reflect too.
  const key=[ox,oz,Math.round(1000*ss),Math.round(1000*cc),Math.round(100*offset)].join('/')
  if(!windowFaces.has(key))windowFaces.set(key,{
    plane:new T.Plane(V(ss,0,cc),-offset),bounds:new T.Box3()
  })
  const face=windowFaces.get(key),a=abs(cc)*w/2,b=abs(ss)*w/2
  face.bounds.expandByPoint(V(u-a,y-h/2,v-b))
  face.bounds.expandByPoint(V(u+a,y+h/2,v+b))
}
function nearestGlass(view){
  const ray=view.getWorldDirection(V()),hit=V()
  let best=null,score=90
  for(const {plane,bounds} of windowFaces.values()){
    const facing=-ray.dot(plane.normal)
    if(facing<.12)continue
    const depth=plane.distanceToPoint(view.position)
    if(depth<.46||depth>score||!waterFrustum.intersectsBox(bounds))continue
    hit.copy(view.position).addScaledVector(ray,depth/facing)
    const miss=bounds.distanceToPoint(hit)
    if(miss>min(11,depth*.87+2.1))continue
    const cost=depth/facing+3*miss
    if(cost<score){score=cost;best=plane}
  }
  return best
}
let facadeTarget,facadeTime=-Infinity
function prepareGlass(view,moving,mode){
  const {map,plane,projection}=CampusRender.facadeReflection
  if(mode!=='fine'||resources.constrained||travel||view.position.y>75){
    plane.value.set(0,0,0,0)
    if(mode!=='fine'&&facadeTarget){
      map.value=null
      facadeTarget.dispose()
      facadeTarget=null
    }
    return
  }
  const now=performance.now()
  if(moving&&now-facadeTime<160&&map.value)return
  // From the entrance a distant gym can fill the background behind a
  // nearby booth. Keep the one reflection capture on the closer glazing.
  const hall=hallModel.active&&facadeBounds.distanceToPoint(view.position)<90&&waterFrustum.intersectsSphere(facadeBounds)
  if(hall){
    const offset=view.position.clone().sub(facadeBounds.center)
    const c=cos(eastAngle),s=sin(eastAngle)
    const x=c*offset.x-s*offset.z,z=s*offset.x+c*offset.z
    const front=abs(x)-37>=abs(z)-44
    const distance=front?36.694:43.694
    const normal=(front?V(c,0,-s):V(s,0,c)).multiplyScalar(Math.sign(front?x:z))
    if(normal.dot(offset)<distance+.4||view.getWorldDirection(V()).dot(normal)>.05){
      plane.value.set(0,0,0,0)
      return
    }
    facadePlane.set(normal,-normal.dot(facadeBounds.center)-distance)
  }else{
    const face=nearestGlass(view)
    if(!face){plane.value.set(0,0,0,0);return}
    facadePlane.copy(face)
  }
  facadeTime=now
  facadeTarget??=new T.WebGLRenderTarget(1280,832,{
    type:supportsHDR?T.HalfFloatType:T.UnsignedByteType,
    generateMipmaps:renderer.capabilities.isWebGL2,
    minFilter:renderer.capabilities.isWebGL2?T.LinearMipmapLinearFilter:T.LinearFilter
  })
  // Detach the sampler during the offscreen pass, including on other facades
  // in the same instance batch. Retain the piers in front of the glass.
  map.value=null
  plane.value.set(0,0,0,0)
  const hidden=hall?[hallModel.arches,...hallModel.signs,...hallModel.groups.map(g=>g.mesh),...hallModel.solids.map(g=>g.fine)]:[]
  // Retain the entire skyline for stills, including after the shadow refresh.
  renderMirror(view,facadeCamera,facadePlane,facadeTarget,projection.value,hidden,!hall&&moving)
  map.value=facadeTarget.texture
  const normal=facadePlane.normal
  plane.value.set(normal.x,normal.y,normal.z,facadePlane.constant)
}

// The shallow forecourt basin has no planar mirror. Concentric waves break
// the skylight into glints around the nine jets, even in energy-saving mode.
function courtyardFountain(){
  const pool=new T.MeshPhongMaterial({shininess:72,specular:0xabcadb})
  pool.onBeforeCompile=shader=>{
    shader.uniforms.rippleMap={value:fineNoise}
    shader.uniforms.waterSky=skyUniform.zenith
    shader.uniforms.clock=waterClock
    shader.uniforms.basinLights=facadeLight
    shader.vertexShader='varying vec2 poolXZ;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      poolXZ=(instanceMatrix*vec4(transformed,1.)).xz-vec2(0.,78.);
      #include <project_vertex>`)
    shader.fragmentShader=`
      varying vec2 poolXZ;
      uniform sampler2D rippleMap;
      uniform vec3 waterSky;
      uniform float clock,basinLights;
    `+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec2 dv=poolXZ-vec2(3.*clamp(floor(poolXZ.x/3.+.5),-4.,4.),0.);
      float r=length(dv);
      vec2 ripple=texture2D(rippleMap,poolXZ*.08).gb-.5;
      float ring=sin(r*14.-clock*3.)*exp(-.61*r);
      vec2 wave=.15*ripple+.08*ring*dv/max(.01,r);
      normal=normalize(normal+mat3(viewMatrix)*vec3(wave.x,0.,wave.y));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.85,.85),exp(-r*r*1.82)*(.85+ripple.x));
    `).replace('#include <opaque_fragment>',`
      float fresnel=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),4.);
      outgoingLight=mix(outgoingLight,waterSky,.56*fresnel);
      float glow=exp(-r*r*.91)*(.86+ring*.19+ripple.x*.31);
      outgoingLight+=basinLights*glow*vec3(.62,.39,.16);
      #include <opaque_fragment>`)
  }
  const extrude=shape=>new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,curveSegments:16})
    .translate(0,0,-.5).rotateX(-PI/2)
  const coping=mingyuanSteps.basin.clone()
  coping.holes.push(new T.Path(coping.getPoints(16).map(p=>p.set(p.x*.965,p.y*.93))))
  forms.mingBasin=extrude(mingyuanSteps.basin)
  forms.mingCoping=extrude(coping)
  part('mingBasin',granite,0,-10.81,78,1,.45,1)
  part('mingCoping',ivory,0,-10.49,78,.989,.22,.985)
  part('mingBasin',0x407373,0,-10.54,78,.961,.12,.921,0,pool)
  // Use lit, double-sided tapered strips so the spray follows daylight.
  const drops=[],tints=[]
  for(let j=-4;j<=4;j++){
    const h=1.15+2.24*exp(-.23*j*j)
    post(iron,j*3,-10.26,78,.095,.53)
    for(let i=0;i<9;i++){
      const a=i*2.4,reach=.28+.057*i
      let prev=[j*3,-10,78]
      for(let k=1;k<=10;k++){
        const f=k/10
        const p=[j*3+cos(a)*f*reach,-10+4*h*(1-.083*i)*f*(1-f),78+sin(a)*f*reach]
        const [x,y,z]=prev
        drops.push(x-.035,y,z,x+.035,y,z,...p)
        tints.push(.68,.85,.91,.84,.9,.91,.52,.68,.74)
        prev=p
      }
    }
  }
  const spray=new T.MeshLambertMaterial({side:T.DoubleSide,transparent:true,opacity:.61,vertexColors:true,depthWrite:false})
  spray.onBeforeCompile=shader=>{
    shader.uniforms.basinLights=facadeLight
    shader.fragmentShader='uniform float basinLights;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=basinLights*vec3(.76,.55,.32)*vColor.r;
      #include <opaque_fragment>`)
  }
  polygons(drops,tints,false,spray)
}
