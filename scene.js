// Campus model coordinates: +z points from Mingyuan Hall towards the north gate.
const T = THREE, PI = Math.PI, TAU = 2*PI, {sin,cos,abs,sqrt,pow,exp,min,max,floor,hypot} = Math
const clamp = (v,lo=0,hi=1) => max(lo,min(hi,v))
const mix = (a,b,t) => a+(b-a)*t
const smooth = (a,b,v) => {const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
const V = (x,y,z)=>new T.Vector3(x,y,z), rgb=c=>new T.Color(c)
let seed=19230420
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const range=(a,b)=>mix(a,b,rand()), pick=a=>a[floor(rand()*a.length)]
const scene=new T.Scene(), camera=new T.PerspectiveCamera(43,1,.45,6350)
const canvas=document.getElementById('world')
let renderer
try {
  const options={antialias:true,alpha:false,powerPreference:'low-power',depth:true,stencil:false}
  const context=canvas.getContext('webgl2',options) || canvas.getContext('webgl',options)
  if(!context)throw new Error('No WebGL context')
  renderer=new T.WebGLRenderer({canvas,context,...options})
} catch(e) {
  document.getElementById('loading').textContent='无法启动 WebGL，请在浏览器开启硬件加速后重新加载。'
  throw e
}
const resources=new CampusRender.Budget(renderer)
const detailManager=new CampusRender.DetailManager()
const presentation=new CampusRender.Compositor(renderer)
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
let shadowX=0,shadowZ=0,shadowSize=0
function shadows(x,z,size){
  shadowX=x;shadowZ=z;shadowSize=size
  // Bias in texel units so contact is not lost at a close inspection distance.
  const texel=2*size/shadow.mapSize.x
  shadow.bias=-clamp((.092+texel*.83)/max(.52,sunDir.y),.16,.62)/3999.5
  shadow.normalBias=clamp(texel*.54,.04,.35)
  Object.assign(shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:.5,far:4000})
  shadow.camera.updateProjectionMatrix()
  sun.target.position.set(x,0,z)
  sun.position.copy(sun.target.position).addScaledVector(sunDir,1050)
  renderer.shadowMap.needsUpdate=true
}
scene.fog=new T.FogExp2(0xb8daf1,.00089)
const skyUniform={
  zenith:{value:rgb(0x1872c2)}, horizon:{value:rgb(0xe5f7fc)}, cloud:{value:rgb(0xffffff)},
  stars:{value:0},gold:{value:0},night:{value:0},weather:{value:null},sunDir:{value:V(-.55,.28,-.78).normalize()},sunColor:{value:rgb(0xffefbe)}
}
const sky=new T.Mesh(new T.SphereGeometry(4200,36,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:skyUniform,
  vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
  varying vec3 v;
  uniform vec3 zenith,horizon,cloud,sunDir,sunColor;
  uniform float stars,gold,night;
  uniform sampler2D weather;
  float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  void main(){
    vec3 d=normalize(v);
    float h=max(.0,d.y),sd=max(.0,dot(d,sunDir));
    // Optical path and forward scattering through a thin, layered cloud deck.
    float aureole=exp(-8.*(1.-sd));
    float height=1.-exp(-h*mix(6.6,3.3,gold));
    vec3 s=mix(horizon,zenith,height);
    vec2 p=d.xz/(h+.085);
    vec4 low=texture2D(weather,p*.039+vec2(.29,.53));
    vec2 q2=mat2(.83,.55,-.55,.83)*p;
    vec4 high=texture2D(weather,q2*vec2(.014,.042)+.04*low.ab);
    float cumulus=dot(low.abg,vec3(.57,.31,.12));
    float veil=dot(high.abg,vec3(.50,.32,.10))+.08*low.g;
    float wisps=texture2D(weather,q2*vec2(.043,.152)+.11*low.ab).b;
    float overcast=max(gold,night);
    float base=mix(cumulus,veil,overcast*.81);
    vec4 fine=texture2D(weather,p*.132+.027*low.ab);
    float tuft=dot(fine.abg,vec3(.55,.34,.11));
    base+=(tuft-.5)*(.42-.28*overcast);
    float cover=smoothstep(.395,.733,base)*smoothstep(.005,.095,h);
    vec3 shade=mix(zenith,horizon,.32+.25*base);
    float rim=smoothstep(.43,.63,base)*(1.-smoothstep(.64,.89,base));
    vec3 bank=mix(shade,cloud,smoothstep(.36,.68,base));
    bank*=1.+(1.-overcast)*((tuft-.55)*.22+rim*.14);
    s=mix(s,bank,cover*(.94-.32*overcast));
    s*=1.+(wisps-.48)*(.042+.14*cover)+(veil-.49)*.18*overcast;
    s+=sunColor*aureole*(.12+.32*gold)*(.63+veil*.71);
    s*=1.+(.24*overcast+.08)*(high.b-.5)*smoothstep(.048,.28,h);
    float radial=length(d-sunDir);
    float glare=.64*exp(-radial*13.)+1.18*exp(-radial*39.);
    float disc=1.-smoothstep(.008,.017,radial);
    s+=sunColor*(glare+disc*5.)*(1.-.64*cover)*smoothstep(-.02,.035,d.y);
    vec2 q=d.xz*775./(1.+h);
    s+=stars*(1.-cover)*.56*smoothstep(.994,1.,hash(floor(q)))*(1.-smoothstep(.0,.52,length(fract(q)-.5)))*smoothstep(.04,.28,h);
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
  c.fillStyle='#e8ffff30';c.beginPath();c.moveTo(0,150);c.lineTo(128,56);c.lineTo(128,78);c.lineTo(0,172);c.fill()
  c.strokeStyle='#172932';c.lineWidth=8;c.strokeRect(0,0,w,h);c.fillStyle='#a3b4b8'
  c.fillRect(62,0,4,h);c.fillRect(0,65,w,4);c.fillRect(0,216,w,3)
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
  const key=kind+'-'+material.id+'-'+floor((u+150)/300)+'-'+floor((v+150)/300)
  let list=batches.get(key)
  if(!list){list={kind,geo:forms[kind],material,transforms:[],colors:[]};batches.set(key,list)}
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
  for(const {kind,geo,material,transforms,colors} of batches.values()){
    const mesh=detailManager.instances(kind,geo,material,transforms,colors)
    mesh.receiveShadow=material!==ao
    mesh.castShadow=material===matte||!!material.userData.castShadow
    scene.add(mesh)
  }
  batches.clear()
}
const polyPos=[],polyColors=[],roadPos=[],roadColors=[]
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
}
function finish(){
  commit()
  polygons(polyPos,polyColors,true)
  polygons(roadPos,roadColors,false,asphalt)
  polyPos.length=polyColors.length=roadPos.length=roadColors.length=0
}
function sign(str,x,y,z,w,h,color='#3c3933',font='serif'){
  const map=texture(2048,256,(c,W,H)=>{
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
    c.font='bold 194px "STKaiti","KaiTi","AR PL UKai CN","Noto Serif CJK SC",'+font
    Array.from(str).forEach((s,i)=>c.fillText(s,W*(i+.5)/str.length,H*.5))
  })
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map,transparent:true,alphaTest:.2}))
  const [u,v]=world(x,z);m.position.set(u,y,v);m.rotation.y=angle;scene.add(m)
}
function mark(x,z,w,d){
  const [u,v]=world(x,z);footprints.push({x:u,z:v,w,d,a:angle})
}
function ground(x,z){
  const slope=clamp((z-43)/46)*11+clamp((z-108)/50)*9+clamp((z-172)/50)*9
  const near=1-smooth(84,176,abs(x))
  let y=mix(-29*smooth(35,302,z),-slope,near)
  const hill=exp(-(((x+34)/127)**2+((z+166)/91)**2))
  y+=hill*34*smooth(-24,-93,z)*(1-smooth(210,310,abs(x)))
  y+=6*exp(-(((x-144)/83)**2+((z+92)/62)**2))*smooth(-26,-58,z)
  y+=smooth(480,975,hypot(x,z))*(3*sin(x/117)+2.3*cos(z/83))
  y=mix(y,-24,smooth(190,298,x)*smooth(151,260,z)*(1-smooth(550,682,x)))
  y=mix(y,-29,(1-smooth(143,240,abs(x)))*smooth(215,275,z))
  if(x < -695)y=mix(y,0,smooth(-695,-767,x)*smooth(-580,-456,z))
  // Level terraces for the libraries, auditorium and additional playing fields.
  for(const [u,v,w,d] of [[320,-909,101,119],[194,-485,141,144],[397,-188,149,145],[-230,-788,49,47]]){
    const t=max(abs(x-u)-w,abs(z-v)-d)
    if(t<41)y=mix(0,y,smooth(0,41,t))
  }
  return y
}
function land(){
  const n=384,step=8,p=[],colors=[],ix=[]
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const x=step*(i-n/2),z=step*(j-n/2),y=ground(x,z)
    const col=rgb(0x708e48).lerp(rgb(0xa8ad65),.30+.14*cos(x*.061+z*.021)+.11*sin(z*.09)+range(-.05,.06))
    col.lerp(rgb(0x618555),smooth(400,1160,hypot(x,z))*.89)
    p.push(abs(x)===40?x*1.122:x,(abs(x)<=40&&z>=40&&z<=88?-11.36:y)-.25,z);colors.push(col.r,col.g,col.b)
    const a=j*(n+1)+i
    if(i<n&&j<n)ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)
  }
  const g=new T.BufferGeometry();g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
  const lawn=new T.MeshLambertMaterial({vertexColors:true})
  naturalFinish(lawn,true)
  detailManager.ground(scene,g,lawn,n,step)
  const surround=new T.Mesh(new T.CircleGeometry(3200,96),new T.MeshLambertMaterial({color:0x608a74}))
  surround.rotation.x=-PI/2;surround.position.y=-82;scene.add(surround)
  // Each mountain belt has a ridgeline and folded slopes fading into haze.
  for(let k=0;k<4;k++){
    const p=[],cols=[],idx=[],n=690,rows=8
    for(let i=0;i<=n;i++){
      const a=i/n*TAU,r=2070+416*k+85*sin(7*a+k)
      const peak=100+60*k+41*sin(6*a+2*k)+19*sin(12*a-3*k)+8*cos(27*a)+7*cos(59*a)+4*sin(119*a)
      for(let j=0;j<=rows;j++){
        const t=j/rows,wave=.37*sin(16*a+2*t)+.4*cos(32*a-5*t)+.29*sin(67*a+3*t)+.14*sin(147*a-t*4)
        const rad=r*(.78+.22*t)+wave*39
        const y=mix(-96,peak,t)+wave*37*sin(t*PI)+5*cos(156*a-j*.8)
        p.push(rad*sin(a),y,rad*cos(a))
        const c=rgb([0x2c6163,0x305d72,0x335b81,0x457395][k]).multiplyScalar(.99+.16*wave+.09*sin(11*a))
        cols.push(c.r,c.g,c.b)
        if(i<n&&j<rows){
          const u=i*(rows+1)+j,v=u+rows+1
          idx.push(u,v,u+1,v,v+1,u+1)
        }
      }
    }
    const g=new T.BufferGeometry();g.setIndex(idx)
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
    g.computeVertexNormals()
    const layer=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
    // Fog saturates over kilometres. Keep the near ridges slightly darker
    // than the rear ridge, with mist below the crests.
    layer.material.onBeforeCompile=shader=>{
      shader.uniforms.ridgeShade={value:.24-.06*k}
      shader.fragmentShader='uniform float ridgeShade;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
        #include <fog_fragment>
        gl_FragColor.rgb*=1.-ridgeShade*smoothstep(650.,1780.,vFogDepth);
      `)
    }
    scene.add(layer)
  }
}
function ribbon(pts,w,c,y=.06,flat=null,offset=0){
  let prev
  for(let i=0;i<pts.length;i++){
    const p=pts[i],b=pts[max(0,i-1)],e=pts[min(i+1,pts.length-1)]
    const a=Math.atan2(e.x-b.x,e.z-b.z)
    const edges=[-1,1].map(side=>{
      const x=p.x+cos(a)*(offset+side*w/2),z=p.z-sin(a)*(offset+side*w/2)
      return [x,(flat??ground(x,z))+y,z]
    })
    if(prev){
      if(c===0x686d6f||c===0x858c87){
        // Keep the mapped roadway separate from bright paint and kerbs.
        const tint=rgb(0x626668)
        for(const p of [prev[0],prev[1],edges[1],prev[0],edges[1],edges[0]]){
          roadPos.push(...p);roadColors.push(tint.r,tint.g,tint.b)
        }
      }else quad(c,prev[0],prev[1],edges[1],edges[0])
    }
    prev=edges
  }
}
function path(data,w=7,road=false,loop=false,flat=null){
  const curve=new T.CatmullRomCurve3(data.map(([x,z])=>V(x,0,z)),loop)
  const pts=curve.getSpacedPoints(Math.ceil(curve.getLength()/4))
  paths.push({pts,w,road})
  ribbon(pts,w+1.8,road?0xd6cdb5:0xe9dcbf,.01,flat)
  ribbon(pts,w,road?0x858c87:0xceb597,.1,flat)
  if(road){
    for(const s of [-1,1])ribbon(pts,.24,0xf4f0d7,.17,flat,s*(w/2-.7))
    for(let i=0;i<pts.length-1;i+=3)ribbon(pts.slice(i,i+2),.19,0xf6de9c,.18,flat)
  }
  return pts
}
