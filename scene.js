// Campus model coordinates: +z points from Mingyuan Hall towards the north gate.
const T = THREE, PI = Math.PI, TAU = 2*PI, {sin,cos,abs,sqrt,pow,exp,min,max,floor,hypot} = Math
const clamp = (v,lo=0,hi=1) => max(lo,min(hi,v))
const mix = (a,b,t) => a+(b-a)*t
const smooth = (a,b,v) => {const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
const V = (x,y,z)=>new T.Vector3(x,y,z), rgb=c=>new T.Color(c)
let seed=19230420
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const range=(a,b)=>mix(a,b,rand()), pick=a=>a[floor(rand()*a.length)]
// Seasonal uniforms are shared by the vegetation, water and photo renderer.
const campusSeason={value:0},breezeTime={value:0}
const scene=new T.Scene(), camera=new T.PerspectiveCamera(43,1,.45,6350)
const canvas=document.getElementById('world')
let renderer,quality='auto'
try{
  const saved=localStorage.getItem('ynu.quality')
  if(['eco','auto','fine'].includes(saved))quality=saved
}catch{}
try {
  const options={antialias:true,alpha:false,powerPreference:quality==='eco'?'low-power':'high-performance',depth:true,stencil:false}
  const context=canvas.getContext('webgl2',options) || canvas.getContext('webgl',options)
  if(!context)throw new Error('No WebGL context')
  renderer=new T.WebGLRenderer({canvas,context,...options})
} catch(e) {
  document.getElementById('loading').textContent='无法启动 WebGL，请在浏览器开启硬件加速后重新加载。'
  throw e
}
const resources=new CampusRender.Budget(renderer)
const detailManager=new CampusRender.DetailManager()
const presentation=new CampusRender.Compositor(renderer,resources)
renderer.info.autoReset=false
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
const supportsHDR=renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float')
const skyLight=supportsHDR?new CampusRender.SkyProbe(renderer):null
const sun=new T.DirectionalLight(0xffedd2,2.74), ambient=new T.HemisphereLight(0xe9f5ff,0xb9c2ce,1.71)
scene.add(sun,sun.target,ambient)
sun.castShadow=true
const shadow=sun.shadow
shadow.mapSize.setScalar(min(renderer.capabilities.maxTextureSize,innerWidth<720?1024:2048))
const sunDir=V(-.86,1,.61)
let shadowX=0,shadowZ=0,shadowSize=0,shadowY=null
function shadows(x,z,size,y=null){
  shadowX=x;shadowZ=z;shadowSize=size;shadowY=y
  // Bias in texel units so contact is not lost at a close inspection distance.
  const texel=2*size/shadow.mapSize.x
  // A close-up is centred on the actual storey. A campus-scale bias here
  // would detach the shadows of shallow sills and glazing bars.
  const close=y!==null
  const offset=close?.021+texel*1.04:.092+texel*.83
  shadow.bias=-clamp(offset/max(.52,sunDir.y),close?.025:.16,.62)/3999.5
  shadow.normalBias=clamp(texel*.54,close?.015:.04,.35)
  Object.assign(shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:.5,far:4000})
  shadow.camera.updateProjectionMatrix()
  sun.target.position.set(x,y??0,z)
  sun.position.copy(sun.target.position).addScaledVector(sunDir,1050)
  renderer.shadowMap.needsUpdate=true
}
scene.fog=new T.FogExp2(0xb8daf1,.00089)
const fineDetail={value:false}
const skyUniform={
  storm:{value:0},
  fineDetail,
  zenith:{value:rgb(0x1872c2)}, horizon:{value:rgb(0xe5f7fc)}, cloud:{value:rgb(0xffffff)},
  season:campusSeason,breeze:breezeTime,stars:{value:0},gold:{value:0},night:{value:0},weather:{value:null},sunDir:{value:V(-.55,.28,-.78).normalize()},sunColor:{value:rgb(0xffefbe)}
}
// Project the sky ray and the sunlight at a receiver onto the same cloud deck.
// Keep a little height above high overview cameras for the horizon projection.
const cloudProjection=`
  vec2 cloudPoint(vec3 origin,vec3 dir){
    return (origin.xz+max(62.,440.-origin.y)*dir.xz/(max(0.,dir.y)+.064))/440.;
  }
  vec2 cloudBank(vec2 p,vec2 warp,float seasonIndex,float time){
    return p*vec2(.047,.034)+vec2(.29,.53)+.012*warp+
      vec2(.071,.14)*seasonIndex+vec2(.00043,-.00012)*time;
  }
  float cloudBias(float s){return s==1.?.062:s==2.?-.028:s==3.?-.075:0.;}
`
const sky=new T.Mesh(new T.SphereGeometry(4200,36,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:skyUniform,
  extensions:{derivatives:true},
  vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
  varying vec3 v;
  uniform vec3 zenith,horizon,cloud,sunDir,sunColor;
  uniform float stars,gold,night,season,breeze,storm;
  uniform bool fineDetail;
  uniform sampler2D weather;
  ${cloudProjection}
  vec3 starRandom(vec2 cell){
    vec3 q=fract(cell.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yxz+33.33);
    return fract((q.xxy+q.yzz)*q.zyx);
  }
  vec3 starLayer(vec2 grid,float threshold,float size,float intensity,float twinkleRate){
    // Broaden each point by its pixel footprint and preserve its energy as the render scale changes.
    vec2 dx=dFdx(grid),dy=dFdy(grid);
    float pixelArea=dot(dx,dx)+dot(dy,dy);
    vec2 tile=floor(grid),local=fract(grid);
    vec3 seed=starRandom(tile);
    if(seed.z<threshold)return vec3(0.);
    vec3 appearance=starRandom(tile.yx+vec2(49.3,217.1));
    float brightness=pow(appearance.x,3.2);
    vec2 offset=local-mix(vec2(.22),vec2(.78),seed.xy);
    float distance2=dot(offset,offset);
    float radius=size*mix(.66,1.38,brightness);
    float spread=radius*radius+.16*pixelArea;
    float core=radius*radius/spread*exp2(-distance2/spread);
    float halo=.24*brightness*exp2(-distance2/(3.8*spread));
    float edge=.5-max(abs(local.x-.5),abs(local.y-.5));
    float resolved=1.-smoothstep(.08,.58,pixelArea);
    // Natural starlight temperature spectrum (blue-white giants -> pure white -> amber/gold)
    vec3 cool=vec3(.62,.79,1.05);
    vec3 neutral=vec3(1.,.98,.94);
    vec3 warm=vec3(1.,.81,.56);
    vec3 tint=appearance.y<.45?mix(cool,neutral,appearance.y/.45):mix(neutral,warm,(appearance.y-.45)/.55);
    float twinkle=mix(1.,.72+.28*sin(breeze*twinkleRate+appearance.z*62.83),smoothstep(.15,.85,brightness));
    return tint*(core+halo)*smoothstep(0.,.06,edge)*resolved*intensity*mix(.09,1.,brightness)*twinkle;
  }
  vec3 starSky(vec3 d,float h){
    // Stereographic projection keeps the visible hemisphere continuous, including the zenith.
    vec2 skyPoint=d.xz/(1.+h);
    // Tilted galactic equator sweeping dramatically overhead (Red Dead Redemption 2 style)
    float latitude=dot(d,vec3(.31,.71,.63));
    float longitude=dot(d,vec3(-.68,.46,-.56));
    vec4 dustA=texture2D(weather,skyPoint*vec2(.52,.38)+vec2(.37,.23));
    vec4 dustB=texture2D(weather,mat2(.82,-.57,.57,.82)*skyPoint*1.35+vec2(.19,.61));
    float coreFocus=exp2(-2.6*longitude*longitude);
    float band=exp2(-34.*latitude*latitude);
    float ridge=latitude+.14*(dustA.a-.5)+.06*(dustB.b-.5);
    float lane=ridge+.018+.09*(dustA.b-.5)+.04*(dustB.g-.5);
    // Dramatic dark dust rift splitting the glowing Milky Way core
    float rift=1.-.78*exp2(-420.*lane*lane)*smoothstep(.15,.72,dustA.g*.6+dustB.r*.4);
    float galactic=exp2(-95.*ridge*ridge)*rift;
    float outerHalo=exp2(-24.*ridge*ridge);
    float flecks=smoothstep(.20,.80,.62*dustA.b+.26*dustB.g+.12*dustA.g);
    float knots=smoothstep(.38,.86,.55*dustB.a+.45*dustA.r);
    // RDR2 multi-tone Milky Way: indigo-blue outer arms, dusty violet-rose mid band, luminous warm cream-amber core
    vec3 indigo=vec3(.16,.30,.68);
    vec3 nebula=vec3(.56,.40,.62);
    vec3 coreGold=vec3(1.0,.74,.42);
    vec3 glow=indigo*(.062*outerHalo+.055*band*flecks);
    glow+=mix(nebula,coreGold,.38+.62*coreFocus)*galactic*(.15+.28*knots)*(.72+.58*flecks);
    // Three-tier crisp starfield: dense galactic dust -> medium multi-color stars -> bright twinkling hero stars
    vec3 field=starLayer(skyPoint*340.,.942-.115*band*flecks,.095,.88,1.6);
    vec2 midGrid=mat2(.86,.51,-.51,.86)*skyPoint*172.+vec2(14.3,91.7);
    field+=starLayer(midGrid,.962-.042*band,.112,1.42,2.1);
    vec2 brightGrid=mat2(.68,-.73,.73,.68)*skyPoint*76.+vec2(23.7,57.2);
    field+=starLayer(brightGrid,.978,.134,2.45,2.7);
    float air=smoothstep(.003,.058,h)*mix(.60,1.,smoothstep(.020,.28,h));
    return field*air+glow*air*air;
  }
  // The four channels contain seamless noise sampled at different scales.
  // Project two layers onto the sky and sample toward the sun to shade the
  // denser cloud banks. The same world rays are used in planar reflections.
  float cloudMass(vec2 p){
    vec4 a=texture2D(weather,p);
    return dot(a.abgr,vec4(.52,.28,.15,.05));
  }
  void main(){
    vec3 d=normalize(v);
    float h=max(.0,d.y),sd=max(.0,dot(d,sunDir));
    float radial=length(d-sunDir);
    float towardSun=exp(-4.8*(1.-sd));
    float height=1.-exp(-h*mix(6.1,4.6,gold));
    vec3 s=mix(horizon,zenith,height);
    vec2 p=cloudPoint(cameraPosition,d);
    vec2 wind=mat2(.86,.51,-.51,.86)*p+vec2(.002,-.001)*breeze;
    vec4 high=texture2D(weather,wind*vec2(.019,.075));
    vec2 warp=texture2D(weather,p*.081).ab-.5;
    float wisps=cloudMass(wind*vec2(.056,.089)+warp*.038);
    float veil=smoothstep(.43,.78,.5*wisps+.3*high.a+.2*high.b)*smoothstep(.04,.28,h);
    s=mix(s,cloud,veil*(.49-.19*night));

    vec2 bank=cloudBank(p,warp,season,breeze);
    vec2 stepSun=normalize(sunDir.xz+.00001)*.012;
    float mass=cloudMass(bank);
    float tuft=cloudMass(bank*3.8+.05*warp);
    float base=mass+.38*(tuft-.5)+.18*(wisps-.5);
    base+=cloudBias(season)+storm*.27;
    float occluder=cloudMass(bank+stepSun);
    if(fineDetail){
      vec4 mid=texture2D(weather,bank*2.13+warp*.037);
      vec4 fine=texture2D(weather,bank*5.23+.038*(mid.ab-.5));
      vec4 curls=texture2D(weather,bank*11.9+.035*(fine.ab-.5));
      base+=.21*(mid.b-.5)+.12*(fine.b-.5)+.08*(curls.b-.5);
      tuft=.37*tuft+.31*mid.a+.21*fine.b+.11*curls.b;
      occluder=mix(occluder,cloudMass(bank+stepSun*3.3),.35);
    }
    float cover=smoothstep(.48,.69,base)*smoothstep(.024,.123,h);
    float lit=clamp(.46+2.1*(mass-occluder)+.71*(tuft-.5),0.,1.);
    float edge=(1.-smoothstep(.55,.75,base))*towardSun;
    vec3 shade=mix(zenith,horizon,.27+.10*tuft)*(.77+.19*lit);
    vec3 bankColor=mix(shade,cloud,.23+.69*lit);
    bankColor*=1.-storm*(.14+.41*smoothstep(.54,1.02,base));
    bankColor+=sunColor*(.24+.57*gold)*edge;
    s=mix(s,bankColor,cover*(.93-.35*night));
    s+=sunColor*towardSun*(.074+.22*gold)*(1.-.61*cover);
    float glare=.5*exp(-radial*11.)+1.36*exp(-radial*41.);
    float disc=1.-smoothstep(.005,.008,radial);
    s+=sunColor*(glare+disc*8.)*(1.-.85*cover)*smoothstep(-.018,.027,d.y);
    if(stars>.0001){
      float starlight=pow(stars,.46)*pow(1.-storm,1.8)*(1.-cover)*(1.-.68*veil);
      s+=starSky(d,h)*starlight;
    }
    gl_FragColor=vec4(s,1.);
    #include <colorspace_fragment>
  }`
}))
sky.renderOrder=1000;sky.frustumCulled=false;scene.add(sky)
function texture(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const contact=texture(64,64,(c)=>{
  const g=c.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'rgba(18,29,27,.55)');g.addColorStop(.48,'rgba(24,38,30,.31)');g.addColorStop(1,'rgba(33,45,40,0)')
  c.fillStyle=g;c.fillRect(0,0,64,64)
})
const glow=texture(64,64,c=>{
  const g=c.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'#fff');g.addColorStop(.2,'#ffd77999');g.addColorStop(.6,'#ffaf4433');g.addColorStop(1,'#e13c0000')
  c.fillStyle=g;c.fillRect(0,0,64,64)
})
const glass=texture(128,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,20,h)
  ;['#203746','#668da1','#395369','#233949','#536d78'].forEach((v,i)=>g.addColorStop(i/4,v))
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='#071f30aa';c.fillRect(0,0,w,19);c.fillRect(0,0,10,h)
  // The glass shader draws the glazing beads at screen resolution.
  c.strokeStyle='#172932';c.lineWidth=8;c.strokeRect(0,0,w,h)
})
const matte=new T.MeshLambertMaterial()
const pane=new T.MeshStandardMaterial({map:glass,roughness:.23,metalness:.28,envMapIntensity:.42}), litPane=pane.clone()
const casing=CampusRender.finishSurface(new T.MeshStandardMaterial({roughness:.58,metalness:.48}),'metal',1.35,.1)
const stoneFinish=CampusRender.stone(.94)
const masonry=CampusRender.stone(.91)
const asphalt=CampusRender.stone(.93,'aggregate',true)
const lightMat=new T.MeshBasicMaterial({color:0xfffbdb})
const ao=new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false})
const bulbs=[]
const forms={
  schoolFan:new T.CircleGeometry(.5,32,0,PI),
  box:new T.BoxGeometry(),plane:new T.PlaneGeometry(),casement:CampusRender.casement(),
  disk:new T.CylinderGeometry(1,1,1,40),post:new T.CylinderGeometry(1,1,1,12),
  ball:new T.IcosahedronGeometry(1,0),crown:new T.IcosahedronGeometry(1,1),
  spire:new T.ConeGeometry(1,1,8),cone:new T.CylinderGeometry(.75,1,1,12)
}
const temp=new T.Object3D()
const batches=new Map(), footprints=[], paths=[], waters=[]
let ox=0,oz=0,angle=0,cc=1,ss=0
function world(x,z){return [ox+x*cc+z*ss,oz+z*cc-x*ss]}
function frame(x,z,a,draw){
  const last=[ox,oz,angle,cc,ss]
  ;[ox,oz]=world(x,z);angle+=a;cc=cos(angle);ss=sin(angle)
  draw()
  ;[ox,oz,angle,cc,ss]=last
}
// Batch repeated parts per spatial cell to cull whole sections of campus.
function part(kind,color,x,y,z,w,h,d,a=0,material=matte,tilt=0,roll=0){
  const [u,v]=world(x,z)
  const key=(hallModel.recording?'hall-':'')+kind+'-'+material.id+'-'+floor((u+150)/300)+'-'+floor((v+150)/300)
  let list=batches.get(key)
  if(!list){
    list={kind,geo:forms[kind],material,transforms:[],colors:[]}
    batches.set(key,list)
    if(hallModel.recording)hallModel.groups.push(list)
  }
  temp.position.set(u,y,v);temp.rotation.set(tilt,angle+a,roll,'YXZ');temp.scale.set(w,h,d)
  temp.updateMatrix();list.transforms.push(...temp.matrix.elements)
  const col=rgb(color);list.colors.push(col.r,col.g,col.b)
}
const box=(c,x,y,z,w,h,d,a=0,m=matte)=>part('box',c,x,y,z,w,h,d,a,m)
const post=(c,x,y,z,r,h)=>part('post',c,x,y,z,r,h,r)
const disc=(c,x,y,z,r,h,rz=r)=>part('disk',c,x,y,z,r,h,rz)
const shade=(x,y,z,w,d)=>part('plane',0xffffff,x,y+.08,z,w,d,1,0,ao,-PI/2)
function beam(c,p,q,r,depth=r){
  const [x,y,z]=p,[u,v,w]=q,dx=u-x,dy=v-y,dz=w-z
  part('box',c,x+dx/2,y+dy/2,z+dz/2,r,depth,hypot(dx,dy,dz),Math.atan2(dx,dz),matte,-Math.atan2(dy,hypot(dx,dz)))
}
function commit(){
  for(const list of batches.values()){
    const {kind,geo,material,transforms,colors}=list
    const mesh=detailManager.instances(kind,geo,material,transforms,colors)
    list.mesh=mesh
    mesh.receiveShadow=material!==ao
    mesh.castShadow=material===matte||!!material.userData.castShadow
    scene.add(mesh)
  }
  batches.clear()
}
const polyPos=[],polyColors=[],roadPos=[],roadColors=[],roadProfile=[]
let roadWorks
const pavementPos=[],pavementColors=[],pavementUV=[]
function triangle(c,...pts){
  const color=rgb(c)
  for(const [x,y,z] of pts){
    const [u,v]=world(x,z);polyPos.push(u,y,v);polyColors.push(color.r,color.g,color.b)
  }
}
function quad(c,a,b,d,e){triangle(c,a,b,d);triangle(c,a,d,e)}
function polygons(pos,colors,cast=false,surface=null){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const m=new T.Mesh(geo,surface||new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  if(cast)naturalFinish(m.material)
  m.castShadow=cast;m.receiveShadow=true;scene.add(m)
  return m
}
function finish(){
  commit()
  polygons(polyPos,polyColors,true)
  // Thin paths receive tree shadows. Keeping them out of the caster mesh
  // avoids bands of self-shadow in low morning light.
  const walk=polygons(pavementPos,pavementColors)
  walk.geometry.setAttribute('uv',new T.Float32BufferAttribute(pavementUV,2))
  pavementFinish(walk.material)
  pavementPos.length=pavementColors.length=pavementUV.length=0
  const road=polygons(roadPos,roadColors,false,asphalt)
  road.geometry.setAttribute('roadProfile',new T.Float32BufferAttribute(roadProfile,4))
  road.geometry.setAttribute('roadWorks',new T.BufferAttribute(roadWorks,2))
  roadWorks=null
  polyPos.length=polyColors.length=roadPos.length=roadColors.length=roadProfile.length=0
}
function sign(str,x,y,z,w,h,color='#3c3933',font='serif',resolution=2048){
  const map=texture(resolution,resolution/8,(c,W,H)=>{
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
    c.font='bold '+H*.758+'px "STKaiti","KaiTi","AR PL UKai CN","Noto Serif CJK SC",'+font
    Array.from(str).forEach((s,i)=>c.fillText(s,W*(i+.5)/str.length,H*.5))
  })
  const lettering=new T.MeshLambertMaterial({map,transparent:true,alphaTest:.2})
  lettering.onBeforeCompile=shader=>{
    shader.uniforms.signLight=facadeLight
    shader.fragmentShader='uniform float signLight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=diffuseColor.rgb*vec3(.62,.39,.18)*signLight;
      #include <opaque_fragment>`)
  }
  const m=new T.Mesh(new T.PlaneGeometry(w,h),lettering)
  const [u,v]=world(x,z);m.position.set(u,y,v);m.rotation.y=angle;scene.add(m)
  return m
}
function mark(x,z,w,d){
  const [u,v]=world(x,z);footprints.push({x:u,z:v,w,d,a:angle})
}
// The baked surface is shared by the ground mesh, streets and first-person
// camera. Coordinates refer to grid nodes, not the centres of raster cells.
const terrainStep=8,terrainSize=384
const heights=(()=>{
  const data=atob(terrainBytes),values=new Float32Array((terrainSize+1)**2)
  let h=0,i=0
  for(let j=0;j<data.length;){
    const b=data.charCodeAt(j++)
    if(b===128){
      const lo=data.charCodeAt(j++),hi=data.charCodeAt(j++)
      h=lo+((hi<<24)>>16)
    }else h+=b>127?b-256:b
    values[i++]=h/32
  }
  if(i!==values.length)throw Error('Invalid campus elevation grid')
  return values
})()
// Monotonic cubic slopes keep level playing fields and lakes horizontal,
// without introducing a change of camera velocity at each grid boundary.
function gradeCurve(a,b,c,d,t){
  const h=c-b
  if(!h)return b
  const l=b-a,r=d-c
  const u=l*h>0?2*l*h/(l+h):0,v=r*h>0?2*r*h/(r+h):0
  return b+t*(u+t*(3*h-2*u-v+t*(u+v-2*h)))
}
function ground(x,z){
  if(abs(x)<=86&&z>=-27&&z<=108||abs(x)<=47&&z>108&&z<=224){
    return mingyuanSteps.height(z)
  }
  const u=clamp(x/terrainStep+terrainSize/2,0,terrainSize)
  const v=clamp(z/terrainStep+terrainSize/2,0,terrainSize)
  const i=min(terrainSize-1,floor(u)),j=min(terrainSize-1,floor(v))
  function row(k){
    const p=clamp(k,0,terrainSize)*(terrainSize+1)+i
    return gradeCurve(heights[i?p-1:p],heights[p],heights[p+1],heights[p+(i<terrainSize-1?2:1)],u-i)
  }
  const level=gradeCurve(row(j-1),row(j),row(j+1),row(j+2),v-j)
  // The auditorium overlooks a lower apron beyond the flag terrace.
  if(x>448&&x<529&&abs(z+186)<67)
    return level-4.5*smooth(448,464,x)*(1-smooth(502,529,x))*(1-smooth(46,67,abs(z+186)))
  return level
}
// Ground cover needs the visible mesh, including the cuts below road edges.
// Use the exact diagonal of the fine terrain patches along paths.
let soilVertices
function soilHeight(x,z){
  const n=terrainSize,u=x/terrainStep+n/2,v=z/terrainStep+n/2,i=floor(u),j=floor(v)
  if(i<0||j<0||i>=n||j>=n)return ground(x,z)-.25
  const a=u-i,b=v-j,k=j*(n+1)+i,h=soilVertices
  return a+b<=1?h.getY(k)*(1-a-b)+h.getY(k+1)*a+h.getY(k+n+1)*b:
    h.getY(k+n+2)*(a+b-1)+h.getY(k+1)*(1-b)+h.getY(k+n+1)*(1-a)
}
function land(){
  const n=terrainSize,step=terrainStep,p=[],colors=[],ix=[]
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const x=step*(i-n/2),z=step*(j-n/2),y=ground(x,z)
    const col=rgb(0x627c41).lerp(rgb(0xa9a368),.30+.14*cos(x*.061+z*.021)+.11*sin(z*.09)+range(-.05,.06))
    col.lerp(rgb(0x618555),smooth(400,1160,hypot(x,z))*.89)
    // Cut below the sunken court and keep the coarse ground mesh under the rests.
    const bed=abs(x)<=32&&z>=40&&z<=88?-11.36:
      (abs(x)<=56&&z>=40&&z<=88||abs(x)<=24&&z>=104&&z<=224)?y-.32:y
    p.push(x,bed-.25,z);colors.push(col.r,col.g,col.b)
    const a=j*(n+1)+i
    if(i<n&&j<n)ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)
  }
  cutRoadbed(p)
  const g=new T.BufferGeometry();g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
  soilVertices=g.attributes.position
  const lawn=new T.MeshLambertMaterial({vertexColors:true})
  naturalFinish(lawn,true)
  detailManager.ground(scene,g,lawn,n,step,(x,z,r)=>{
    for(let i=floor((x-r)/24);i<=(x+r)/24;i++)for(let j=floor((z-r)/24);j<=(z+r)/24;j++)
      if(roadCells.has(i*1024+j))return true
    return false
  })
  outskirts(g,lawn,n)
  mountains()
}
// Continue the exact boundary vertices of the detailed square terrain into
// the foothills. The aerial view can see well beyond the mapped campus.
function outskirts(terrain,material,n){
  const p=[],colors=[],idx=[],row=n+1,segments=n*4,steps=6
  const source=terrain.attributes.position,tint=terrain.attributes.color
  for(let i=0;i<segments;i++){
    const k=i%n
    const id=[k,n+k*row,n*row+n-k,(n-k)*row][floor(i/n)]
    const x=source.getX(id),z=source.getZ(id),y=source.getY(id),radius=hypot(x,z)
    const base=rgb(0).fromBufferAttribute(tint,id)
    const far=rgb(0x3b6054).multiplyScalar(.86+.21*sin(x*.013)+.14*cos(z*.026))
    for(let j=0;j<=steps;j++){
      const t=j/steps,s=mix(1,3800/radius,t)
      const rolling=9*sin(x*.021+t*7)+17*cos(z*.009-t*5)
      const height=mix(y,-89,t)+rolling*sin(PI*t)
      const c=base.clone().lerp(far,smooth(0,.66,t))
      p.push(x*s,height,z*s);colors.push(c.r,c.g,c.b)
      if(j===steps)continue
      const u=i*(steps+1)+j,v=((i+1)%segments)*(steps+1)+j
      idx.push(u,v,u+1,u+1,v,v+1)
    }
  }
  const g=new T.BufferGeometry();g.setIndex(idx)
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  scene.add(new T.Mesh(g,material))
}
function mountains(){
  // A common shader keeps relief visible beyond the dense campus fog.
  // The fourth vertex channel identifies successive, hazier ridge belts.
  const ridgeMaterial=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{
      weather:skyUniform.weather,haze:{value:scene.fog.color},sunDir:skyUniform.sunDir,
      sky:skyUniform.zenith,disk:skyUniform.sunColor
    },
    vertexShader:`
      attribute vec4 ridge;
      varying vec4 paint;
      varying vec3 slope,site;
      void main(){
        site=position;paint=ridge;slope=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec4 paint;
      varying vec3 slope,site;
      uniform vec3 haze,sunDir,sky,disk;
      uniform sampler2D weather;
      void main(){
        vec3 n=normalize(slope);
        if(n.y<0.)n=-n;
        vec3 ray=site-cameraPosition;
        float facing=max(0.,dot(n,sunDir));
        float solar=max(dot(normalize(ray),sunDir),0.);
        vec2 uv=site.xz*.00051+site.y*vec2(.00022,.00073);
        vec4 growth=texture2D(weather,uv);
        float forest=.84+dot(growth-.5,vec4(.21,.31,.42,.62));
        vec4 woods=texture2D(weather,uv*3.71+.072*growth.ab);
        float folded=dot(growth.abg,vec3(.44,.27,.09))+.20*woods.a;
        float high=smoothstep(-50.,132.+paint.a*145.,site.y);
        vec3 trees=paint.rgb*forest*(sky*.53+disk*facing*.94);
        float mist=.48+.24*paint.a+.23*(1.-high)+.09*smoothstep(1100.,3750.,length(ray));
        mist+=high*(1.-.72*paint.a)*(.18*(folded-.5)+.032*facing);
        vec3 air=haze*mix(vec3(.79,.91,1.02),vec3(1.),paint.a);
        air+=disk*.24*pow(solar,6.)*(1.-.35*high);
        vec3 c=mix(trees,air,clamp(mist,.4,.97));
        // From above, the foot of the first ridge meets the surrounding lawn.
        float aerial=smoothstep(300.,1250.,cameraPosition.y)*(1.-.82*paint.a);
        vec3 foothill=vec3(.175,.269,.132)*(sky*.35+disk*(.42+.42*facing));
        foothill*=.74+.43*forest;
        c=mix(c,mix(foothill,haze,.19+.37*high),aerial);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  })
  // Independent periodic ridge profiles break up regular, repeated folds.
  const n=1024,rows=8
  let state=9872
  const heights=Float32Array.from({length:n},()=>{
    state=Math.imul(1664525,state)+1013904223>>>0
    return state/2147483648-1
  })
  function ridge(x,stride){
    const i=floor(x/stride),t=smooth(0,1,x/stride-i)
    return mix(heights[(i*stride)&(n-1)],heights[((i+1)*stride)&(n-1)],t)
  }
  for(let k=0;k<4;k++){
    const p=[],cols=[],idx=[]
    const color=rgb([0x375549,0x355263,0x345776,0x456788][k])
    for(let i=0;i<=n;i++){
      const a=i/n*TAU,r=2070+416*k+85*sin(7*a+k)
      const peak=100+60*k+41*sin(6*a+2*k)+19*sin(12*a-3*k)+8*cos(27*a)+7*cos(59*a)+4*sin(119*a)
      for(let j=0;j<=rows;j++){
        const t=j/rows,u=i+k*211
        const wave=ridge(u,32)+.43*ridge(u+7*t,16)
        const x=u+wave*t*9
        const spurs=ridge(x,8)+.55*ridge(x,4)+.26*ridge(x,2)
        const rad=r*(.78+.22*t)+wave*37
        const arch=sin(t*PI)
        const y=mix(-96,peak,t)+wave*(11+29*arch)+spurs*(8+14*arch)+3*ridge(x,1)
        p.push(rad*sin(a),y,rad*cos(a))
        const shade=.98+.21*wave+.13*spurs
        cols.push(color.r*shade,color.g*shade,color.b*shade,k/3)
        if(i<n&&j<rows){
          const u=i*(rows+1)+j,v=u+rows+1
          idx.push(u,v,u+1,v,v+1,u+1)
        }
      }
    }
    const g=new T.BufferGeometry();g.setIndex(idx)
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('ridge',new T.Float32BufferAttribute(cols,4))
    g.computeVertexNormals()
    scene.add(new T.Mesh(g,ridgeMaterial))
  }
}
// Index only the built carriageways. Walking uses the same two triangles
// per span as the asphalt, including on bends and across sloping junctions.
const roadCells=new Map(),verges=[]
// Lower just the terrain triangles that would break through a pavement.
// The CPU mesh uses the same diagonal as the finest terrain index buffer.
function cutRoadbed(vertices){
  const n=terrainSize,row=n+1,half=n/2,step=terrainStep
  function cut(x,y,z){
    const u=x/step+half,v=z/step+half,i=floor(u),j=floor(v)
    if(i<0||j<0||i>=n||j>=n)return
    const a=u-i,b=v-j,k=3*(i+row*j)+1
    const rise=a+b<=1
      ? vertices[k]*(1-a-b)+vertices[k+3]*a+vertices[k+3*row]*b
      : vertices[k+3*(1+row)]*(a+b-1)+vertices[k+3]*(1-b)+vertices[k+3*row]*(1-a)
    const excess=rise-y+.09
    if(excess>0){
      vertices[k]-=excess;vertices[k+3]-=excess
      vertices[k+3*row]-=excess;vertices[k+3*(row+1)]-=excess
    }
  }
  for(let i=0;i<roadPos.length;i+=9){
    for(let j=0;j<=4;j++)for(let k=0;k<=4-j;k++){
      const a=j*.25,b=k*.25,c=1-a-b
      cut(roadPos[i]*a+roadPos[i+3]*b+roadPos[i+6]*c,
          roadPos[i+1]*a+roadPos[i+4]*b+roadPos[i+7]*c,
          roadPos[i+2]*a+roadPos[i+5]*b+roadPos[i+8]*c)
    }
  }
}
function roadFloor(x,z,base=-Infinity,ignore=null){
  const cell=roadCells.get(floor(x/24)*1024+floor(z/24))
  if(!cell)return base
  for(const [a,b,c,route] of cell){
    if(route===ignore)continue
    const u=b[0]-a[0],v=b[2]-a[2],r=c[0]-a[0],s=c[2]-a[2],det=u*s-r*v
    if(abs(det)<.00001)continue
    const m=((x-a[0])*s-(z-a[2])*r)/det,n=((z-a[2])*u-(x-a[0])*v)/det
    if(m>=0&&n>=0&&m+n<=1)
      base=max(base,a[1]+m*(b[1]-a[1])+n*(c[1]-a[1]))
  }
  return base
}
function asphaltTriangle(a,b,c,route){
  const tint=rgb(0x626668)
  for(const p of [a,b,c]){
    roadPos.push(...p);roadColors.push(tint.r,tint.g,tint.b)
  }
  indexFloorTriangle(a,b,c,route)
}
function indexFloorTriangle(a,b,c,route,cells=roadCells){
  const tri=[a,b,c,route]
  const l=floor(min(a[0],b[0],c[0])/24),r=floor(max(a[0],b[0],c[0])/24)
  const s=floor(min(a[2],b[2],c[2])/24),n=floor(max(a[2],b[2],c[2])/24)
  for(let i=l;i<=r;i++)for(let j=s;j<=n;j++){
    const key=i*1024+j
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(tri)
  }
}
function stoneBand(color,a,b,c,d,u,v,start,end){
  const tint=rgb(color)
  for(const point of [a,d,b,b,d,c]){
    pavementPos.push(...point)
    pavementColors.push(tint.r,tint.g,tint.b)
  }
  pavementUV.push(u,start,u,end,v,start,v,start,u,end,v,end)
}
function footwaySpan(a,b,w,start,end){
  const u=[-.9,0,w,w+.9]
  for(let j=0;j<3;j++)stoneBand(j===1?0xb2a28c:0xc8c6b6,a[j],a[j+1],b[j+1],b[j],u[j],u[j+1],start,end)
  for(const j of [0,3]){
    const foot=v=>[v[0],v[1]-.85,v[2]]
    quad(0x867a65,a[j],b[j],foot(b[j]),foot(a[j]))
  }
}
function pave(pts,w,road,surface=ground,followBank=false){
  paths.push({pts,w,road})
  const half=w/2
  // Keep paint, verge and kerb on one cross section. A small camber drains
  // each half towards its edge. The outer face joins the bank below it.
  let prev,length=0
  for(let i=0;i<pts.length;i++){
    const p=pts[i],b=pts[max(0,i-1)],e=pts[min(i+1,pts.length-1)]
    const a=Math.atan2(e.x-b.x,e.z-b.z),nx=cos(a),nz=-sin(a)
    p.y=surface(p.x,p.z)
    const side=h=>surface(p.x+nx*h,p.z+nz*h)
    const cross=clamp((side(half)-side(-half))/w,-.032,.032)
    // Each half of the divided southern street meets the sloping entrance
    // at the edge of its own deck. A single capped crossfall left a step.
    const deck=(u,y=0)=>[p.x+nx*u,(followBank?side(u):p.y+cross*u)+.12-.009*abs(u)+y,p.z+nz*u]
    if(!road){
      const at=(u,h)=>[p.x+nx*u,side(u)+h,p.z+nz*u]
      const row=[at(-half-.9,.03),at(-half,.12),at(half,.12),at(half+.9,.03)]
      if(prev){
        const end=length+hypot(p.x-b.x,p.z-b.z)
        if(w>=20)junctions.apron(prev,row,w,length,end)
        else footwaySpan(prev,row,w,length,end)
        length=end
      }
      prev=row
      continue
    }
    const row=[-1,1].map(s=>{
      const u=half*s,v=(half+.9)*s
      return [deck(0),deck(u),deck(u,.11),deck(v,.11),[p.x+nx*v,side(v)-.7,p.z+nz*v]]
    })
    if(prev){
      const end=length+hypot(p.x-b.x,p.z-b.z)
      for(let j=0;j<2;j++){
        const left=prev[j],right=row[j]
        asphaltTriangle(left[0],left[1],right[1],pts)
        asphaltTriangle(left[0],right[1],right[0],pts)
        // Signed offset, half width, station and kerb flag. Paint shares
        // the actual cambered road, even where adjacent triangles twist.
        const profile=roadProfile.length,u=j?half:-half
        roadProfile.push(0,half,length,0, u,half,length,0, u,half,end,0,
          0,half,length,0, u,half,end,0, 0,half,end,0)
        verges.push({left,right,pts,length,end,profile,index:i-1})
      }
      length=end
    }
    prev=row
  }
}
// The 11 cm riser and cap use the negative UV range of the stone shader.
function kerbSpan(a,b,start,end){
  stoneBand(0xada595,a[1],a[2],b[2],b[1],-2.11,-2,start,end)
  stoneBand(0xcac6b9,a[2],a[3],b[3],b[2],-2,-1.1,start,end)
  quad(0x957e67,a[3],a[4],b[4],b[3])
}
// Check the width of one edging stone just outside the asphalt, including
// the same street on a tight bend. A few centimetres between merging lanes
// should be a flush seam, not two thin vertical faces.
function roadsideSpan(a,b,start,end){
  const x=mix(a[2][0],a[3][0],.2),z=mix(a[2][2],a[3][2],.2)
  const u=mix(b[2][0],b[3][0],.2),v=mix(b[2][2],b[3][2],.2)
  const left=roadFloor(x,z),right=roadFloor(u,v),middle=roadFloor((x+u)/2,(z+v)/2)
  if(min(left,right,middle)>-Infinity){
    quad(0x525357,a[1],[x,left,z],[u,right,v],b[1])
    return false
  }
  kerbSpan(a,b,start,end)
  return max(left,right,middle)===-Infinity
}
// Wait until all branches are present before closing the sides of a road.
function finishJunctions(){
  roadWorks=new Float32Array(roadPos.length/3*2)
  for(const {left,right,pts,length,end,profile,index} of verges){
    const a=left[2],b=right[2]
    // Keep crack texture phase continuous through junctions, but vary it
    // between streets. A signed station identifies a lid (+) or inlet (-).
    const phase=(pts[0].x*.39+pts[0].z*.78)%32
    const offset=profile/2
    for(let j=offset;j<offset+12;j+=2)roadWorks[j]=phase
    if(classStreets.crossingKerb(left,right,pts,length,end))continue
    // Cut the whole profile, including the two upright faces. The white
    // edge stripe and gullies stop before a junction, even on partial spans.
    if(!roadsideSpan(left,right,length,end))continue
    for(let i=profile+3;i<profile+24;i+=4)roadProfile[i]=1
    if(index>=3&&index<pts.length-3&&end-length>1.8){
      const positive=roadProfile[profile+4]>0
      const lid=positive&&index%15===5&&roadProfile[profile+1]>2
      const inlet=index%8===(positive?7:5)
      if(lid||inlet){
        const t=(lid?1.23:roadProfile[profile+1]-.206)/roadProfile[profile+1]
        const x=mix(left[0][0]+right[0][0],a[0]+b[0],t)*.5
        const z=mix(left[0][2]+right[0][2],a[2]+b[2],t)*.5
        if(roadFloor(x,z,-Infinity,pts)===-Infinity){
          const station=(length+end)*.5*(lid?1:-1)
          for(let j=offset+1;j<offset+12;j+=2)roadWorks[j]=station
        }
      }
    }
    if(!resources.constrained)roadLeaves.add(left[1],right[1],left[0])
  }
  verges.length=0
}
function path(data,w,road=false){
  const curve=new T.CatmullRomCurve3(data.map(([x,z])=>V(x,0,z)))
  pave(curve.getSpacedPoints(Math.ceil(curve.getLength()/4)),w,road)
}
