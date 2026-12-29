// Rounded arrises in metres. Reuse one unit mesh per cut size, keeping the
// original instance transforms, bounds, shadows and distance culling.
function cutBlock(color,x,y,z,w,h,d,tilt=0,finish=dressedStone){
  const key='stone-'+[w,h,d].join('-')
  if(!forms[key]){
    const geometry=new T.BoxGeometry(1,1,1,3,3,3)
    const {position,normal,uv}=geometry.attributes
    const size=V(w,h,d),half=size.clone().multiplyScalar(.5)
    const radius=min(.015,min(w,h,d)*.063)
    const panels=new T.BufferAttribute(new Float32Array(position.count*2),2)
    geometry.setAttribute('panels',panels)
    const p=V(),delta=V(),inset=half.clone().addScalar(-radius)
    for(let i=0;i<position.count;i++){
      const nx=abs(normal.getX(i)),ny=abs(normal.getY(i))
      const width=nx?d:w,height=ny?d:h
      // The middle two cuts lie one radius inside the original silhouette.
      const adjust=(t,length)=>t===0||t===1?t:t<.5?radius/length:1-radius/length
      const cols=max(1,Math.round(width/1.44)),rows=max(1,Math.round(height/1.28))
      panels.setXY(i,cols,rows)
      uv.setXY(i,adjust(uv.getX(i),width)*cols,adjust(uv.getY(i),height)*rows)
      p.fromBufferAttribute(position,i)
      delta.set(abs(p.x)>.49?Math.sign(p.x):0,abs(p.y)>.49?Math.sign(p.y):0,abs(p.z)>.49?Math.sign(p.z):0).normalize()
      p.set(Math.sign(p.x),Math.sign(p.y),Math.sign(p.z)).multiply(inset)
      p.addScaledVector(delta,radius).divide(size)
      position.setXYZ(i,p.x,p.y,p.z)
      // Undo inverse transpose scaling performed by Three on instanced normals.
      delta.multiply(size).normalize()
      normal.setXYZ(i,delta.x,delta.y,delta.z)
    }
    forms[key]=geometry
  }
  part(key,color,x,y,z,w,h,d,0,finish,tilt)
}

// Each third by half of the scan contains one usable slab. Sample inside
// its photographed grout and carry the unwrapped derivatives across cuts.
const graniteSampling=`
  uniform sampler2D graniteMap,graniteData,stoneNoise;
  uniform bool graniteReady;
  uniform float rain;
  #if __VERSION__ >= 300
  vec3 slabSample(vec2 f,vec2 dx,vec2 dy,float seed,out vec3 fields){
    vec2 count=vec2(3.,2.);
    vec2 tile=floor(fract(seed*vec2(1.,5.37))*count);
    vec2 scale=.89/count;
    vec2 st=(tile+.055)/count+f*scale;
    vec3 rock=textureGrad(graniteMap,st,dx*scale,dy*scale).rgb;
    fields=textureGrad(graniteData,st,dx*scale,dy*scale).rgb;
    return clamp(rock/vec3(.135,.11,.09),.14,2.2);
  }
  #endif
`
function bindGranite(shader){
  Object.assign(shader.uniforms,{
    graniteMap:graniteFinish.color,graniteData:graniteFinish.fields,
    graniteReady:graniteFinish.ready,stoneNoise:{value:wallNoise},rain:rainFilm
  })
}
const dressedStone=new T.MeshStandardMaterial({roughness:.77,envMapIntensity:.27})
dressedStone.userData.castShadow=true
dressedStone.onBeforeCompile=shader=>{
  cloudLighting(shader)
  bindGranite(shader)
  const varying='varying vec2 blockUV,cutCount; varying float cutSeed;\n'
  shader.vertexShader='attribute vec2 panels;\n'+varying+shader.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    blockUV=uv;
    cutCount=panels;
    cutSeed=fract(dot(instanceMatrix[3].xyz,vec3(.437,.281,.718)));
  `)
  shader.fragmentShader=varying+graniteSampling+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 f=fract(blockUV),edge=min(f,1.-f);
    vec2 dx=dFdx(blockUV),dy=dFdy(blockUV),px=max(fwidth(blockUV),vec2(.0001));
    float resolved=1.-smoothstep(.016,.072,max(px.x,px.y));
    vec2 line=clamp((.004-edge)/px+.5,0.,1.);
    line*=step(vec2(.5),blockUV)*step(vec2(.5),cutCount-blockUV);
    float seam=max(line.x,line.y)*resolved;
    vec2 id=floor(blockUV);
    float seed=fract(cutSeed+dot(id,vec2(.357,.621)));
    vec2 n=vec2(0.);
    float rough=.77;
    vec4 grain=texture2D(stoneNoise,blockUV*.48+cutSeed);
    vec3 pattern=vec3(.9+.2*grain.r+.12*(grain.b-.5));
    #if __VERSION__ >= 300
      if(graniteReady && resolved>0.){
        vec3 fields;
        vec3 flecks=slabSample(f,dx,dy,seed,fields);
        pattern=mix(pattern,flecks,.55*resolved);
        n=(fields.rg*2.-1.)*(.93*resolved);
        rough+=clamp((fields.b-.90)*3.,-.13,.14);
      }
    #endif
    float damp=rain*(.38+.46*grain.a+.15*grain.b);
    diffuseColor.rgb*=pattern*(.94+.12*seed)*(1.-.53*seam)*(1.-.27*damp);
  `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 dpX=-dFdx(vViewPosition),dpY=-dFdy(vViewPosition);
    vec3 t=dpX*dy.y-dpY*dx.y;
    vec3 b=dpY*dx.x-dpX*dy.x;
    vec3 offset=t*inversesqrt(max(dot(t,t),1.e-20))*n.x+b*inversesqrt(max(dot(b,b),1.e-20))*n.y;
    normal=normalize(normal+offset*sign(dx.x*dy.y-dx.y*dy.x));
    roughnessFactor=mix(rough*(1.-.63*damp),.93,seam);
  `)
}
