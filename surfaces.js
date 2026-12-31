// Seamless value noise and soft ground contact are generated locally at startup.
const terrainInk=document.createElement('canvas')
terrainInk.width=terrainInk.height=2048
const soil=terrainInk.getContext('2d')
soil.fillStyle='white';soil.fillRect(0,0,2048,2048)
soil.translate(1024,1024);soil.scale(2048/3040,2048/3040)
const contactStamp=document.createElement('canvas')
contactStamp.width=contactStamp.height=56
{
  const c=contactStamp.getContext('2d'),g=c.createRadialGradient(28,28,0,28,28,28)
  g.addColorStop(0,'rgba(12,18,9,.94)');g.addColorStop(.38,'rgba(20,25,16,.56)');g.addColorStop(1,'rgba(12,18,12,0)')
  c.fillStyle=g;c.fillRect(0,0,56,56)
}
function rootShade(x,z,r){
  const [u,v]=world(x,z)
  soil.drawImage(contactStamp,u-r,v-r,r*2,r*2)
}
function surfaceNoise(){
  let seed=1972
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const n=512,data=new Uint8Array(n*n*4)
  for(let a=0;a<4;a++){
    const step=[1,4,18,64][a],dim=Math.round(n/step)
    const dots=Float32Array.from({length:dim*dim},random)
    const get=(i,j)=>dots[(i%dim)+dim*(j%dim)]
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=i*dim/n,y=j*dim/n,u=floor(x),v=floor(y),s=smooth(0,1,x-u),t=smooth(0,1,y-v)
      data[(i+j*n)*4+a]=255*mix(mix(get(u,v),get(u+1,v),s),mix(get(u,v+1),get(u+1,v+1),s),t)
    }
  }
  const tex=new T.DataTexture(data,n,n,T.RGBAFormat)
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true
  return tex
}
const fineNoise=surfaceNoise(),terrainMap=new T.CanvasTexture(terrainInk)
skyUniform.weather.value=fineNoise
// Static lamp footprints in map coordinates. Store intensity and intensity-
// weighted height so linear filtering works across the unlit edges of a pool.
// Blue and alpha hold the tighter footprints of high lamps and bollards.
const lampField={value:null},pathPower={value:0}
function bakeLamps(){
  const n=1024,meters=3,data=new Uint8Array(n*n*4)
  for(let i=0;i<bulbs.length;i+=3){
    const x=bulbs[i],z=bulbs[i+2],floorY=ground(x,z)
    const h=clamp(bulbs[i+1]-floorY,1,8),r=(6+h*1.6)/meters
    const u=x/meters+n/2-.5,v=z/meters+n/2-.5
    for(let j=max(0,floor(v-r));j<=min(n-1,v+r);j++)for(let k=max(0,floor(u-r));k<=min(n-1,u+r);k++){
      const t=max(0,1-((k-u)**2+(j-v)**2)/(r*r))
      const index=(j*n+k)*4,energy=Math.round(255*t*t*t*(.46+.54*h/8))
      const channel=index+(h>4?2:3)
      data[channel]=max(data[channel],Math.round(255*pow(t,h>4?32:11)))
      if(energy<=data[index])continue
      data[index]=energy
      data[index+1]=Math.round(energy*clamp((floorY+36)/80))
    }
  }
  const texture=new T.DataTexture(data,n,n,T.RGBAFormat)
  texture.magFilter=texture.minFilter=T.LinearFilter
  texture.needsUpdate=true;lampField.value=texture
}
// Filter out the small wisps. Only attenuate the direct component so that
// reflected sky, room lighting and path lamps retain their own brightness.
function cloudLighting(shader,position=`cameraPosition-vec3(dot(viewMatrix[0].xyz,vViewPosition),
  dot(viewMatrix[1].xyz,vViewPosition),dot(viewMatrix[2].xyz,vViewPosition))`,directMask='1.'){
  if(!shader.fragmentShader.includes('#include <lights_fragment_end>'))return
  Object.assign(shader.uniforms,{cloudNoise:skyUniform.weather,cloudSun:skyUniform.sunDir,
    cloudSeason:campusSeason,cloudWind:breezeTime,cloudStorm:skyUniform.storm})
  shader.fragmentShader=cloudProjection+`
    uniform sampler2D cloudNoise;
    uniform vec3 cloudSun;
    uniform float cloudSeason,cloudWind,cloudStorm;
    float sunlightThroughClouds(vec3 world){
      if(cloudSun.y<.04)return 1.;
      vec2 p=cloudPoint(world,cloudSun);
      vec2 warp=texture2D(cloudNoise,p*.081).ab-.5;
      vec2 bank=cloudBank(p,warp,cloudSeason,cloudWind);
      vec3 mass=texture2D(cloudNoise,bank).abg;
      vec2 tuft=texture2D(cloudNoise,bank*3.8+.05*warp).ab;
      float density=dot(mass,vec3(.56,.31,.13))+.31*dot(tuft-.5,vec2(.68,.32))+cloudBias(cloudSeason);
      return 1.-.56*smoothstep(.47,.75,density+.27*cloudStorm)*smoothstep(.04,.27,cloudSun.y);
    }
  `+shader.fragmentShader.replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    float sunPass=sunlightThroughClouds(${position});
    reflectedLight.directDiffuse*=sunPass*${directMask};
    reflectedLight.directSpecular*=sunPass*${directMask};`)
}
function pathLighting(shader,position,directMask){
  cloudLighting(shader,position,directMask)
  shader.uniforms.lampField=lampField;shader.uniforms.pathPower=pathPower
  shader.fragmentShader=`
    uniform sampler2D lampField;
    uniform float pathPower;
    vec3 streetLight(vec3 position,vec3 albedo){
      if(pathPower<.001)return vec3(0.);
      vec2 pool=texture2D(lampField,position.xz/3072.+.5).rg;
      float floorY=80.*pool.g/max(.02,pool.r)-36.;
      float height=abs(position.y-floorY);
      float spill=pool.r*(1.-smoothstep(2.,9.,height));
      return pathPower*spill*vec3(.69,.39,.18)*(albedo+.026);
    }
  `+shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight+=streetLight(${position},diffuseColor.rgb);
    #include <opaque_fragment>`)
}
// Analytic spill in metres on the actual masonry, columns, eaves and paving.
// Mask by footprint before evaluating the small local pools. This also works
// from the mirrored camera, with no per-lamp shadow maps or light arrays.
const wallWash=`
  uniform float wallPower;
  float fall(float x){return 1./(1.+x*x);}
  float wash(vec3 w){
    if(wallPower<.001)return 0.;
    vec2 a=abs(w.xz);
    if(a.x<91.&&a.y<52.){
      float h=w.y;
      if(w.z>42.&&abs(h+5.)<6.&&a.x<32.){
        float band=fall((w.z-43.5)*1.12);
        return band*(.14+.13*fall((h+1.)*.47))*(.73+.27*cos(w.x*.72));
      }
      float base=smoothstep(2.,6.,h);
      float edge=abs(a.x-66.);
      float col=min(a.x,edge);
      float portico=1.-smoothstep(10.,12.,min(a.x*.68,edge));
      float pace=a.x<18.?5.6:6.03;
      float dx=(fract((a.x<18.?a.x:edge)/pace)-.5)*pace;
      float cone=fall(dx/(.77+max(0.,h-5.)*.089));
      float pillar=portico*fall((a.y-17.)*.54);
      float wash=base*(.69*cone*fall((h-6.)*.114)+.13)*pillar;
      wash+=fall((h-29.)*.92)*(.16+.41*portico)*smoothstep(9.,14.,a.y);
      wash+=.42*portico*fall((h-32.)*.48)*fall((a.y-18.6)*.39);
      wash+=.21*base*fall((a.y-12.)*.45)*(.46+.54*fall((h-25.)*.21));
      wash+=.27*fall((a.y-21.)*.29)*fall((h-4.)*.52)*(1.-smoothstep(10.,19.,a.x));
      return wash;
    }
    if(abs(w.x-194.)<112.&&abs(w.z+472.)<107.){
      vec2 p=mat2(cos(2.649),sin(2.649),-sin(2.649),cos(2.649))*(w.xz-vec2(194.,-472.));
      float x=abs(p.x),h=w.y;
      float pier=fall((mod(x+2.64,5.28)-2.64)*1.22);
      float entry=(1.-smoothstep(21.,25.,x))*fall((p.y-52.6)*.55);
      float wash=entry*(.19+.42*pier)*fall((h-8.)*.21);
      wash+=.24*fall((p.y-46.)*.7)*fall((h-31.)*.66)*(1.-smoothstep(26.,30.,x));
      wash+=.37*fall((x-78.)*.25)*fall((h-29.)*.22)*fall((p.y-43.)*.22);
      wash+=.18*fall((h-4.)*.51)*fall((p.y-61.)*.19)*(1.-smoothstep(28.,35.,x));
      return wash;
    }
    // Spill from the three canteen entrances, including the curved arcade.
    if(abs(w.x+712.3)<55.&&abs(w.z+569.1)<53.){
      vec2 p=mat2(cos(3.25),sin(3.25),-sin(3.25),cos(3.25))*(w.xz+vec2(712.3,569.1));
      return (.09+.42*fall(p.x*.062))*fall((p.y-33.)*.25)*fall((w.y-${(ground(-712.3,-569.1)+4.1).toFixed(2)})*.3);
    }
    if(abs(w.x+137.5)<67.&&abs(w.z+777.1)<59.){
      vec2 p=mat2(cos(-.51),sin(-.51),-sin(-.51),cos(-.51))*(w.xz+vec2(137.5,777.1));
      float band=fall((p.y-44.3+.346*p.x)*.29);
      return .48*fall((p.x-11.)*.067)*band*fall((w.y-4.3)*.28);
    }
    if(abs(w.x-533.5)<70.&&abs(w.z-133.4)<65.){
      vec2 p=mat2(cos(2.92),sin(2.92),-sin(2.92),cos(2.92))*(w.xz-vec2(533.5,133.4))-vec2(11.,2.);
      float arc=fall((length(p)-29.)*.39)*smoothstep(-5.,1.,min(p.x,p.y));
      return arc*(.43+.14*cos(28.*atan(p.x,p.y+.0001)))*fall((w.y-(${(ground(533.5,133.4)+5).toFixed(2)}))*.22);
    }
    if(abs(w.x-147.)<9.&&abs(w.z+95.)<9.){
      float h=w.y-${ground(147,-95).toFixed(3)};
      return .15*fall((h-30.)*.065)+.54*fall((h-52.)*.24)+.52*fall((h-59.)*.38)+.65*fall((h-74.)*.33);
    }
    if(w.x>390.&&w.x<460.&&w.z>335.&&w.z<416.){
      bool nearPavilion=w.z>380.;
      vec2 q=w.xz-(nearPavilion?vec2(403.,404.):vec2(449.,347.));
      float r=length(q),size=nearPavilion?7.:5.6;
      if(r>size*1.35)return 0.;
      float h=w.y+23.56;
      float angular=cos(6.*atan(q.y,q.x+.0001));
      float lamp=fall((r-.64*size)*.78)*fall((h-5.65)*.60);
      float eave=fall((h-7.)*1.7)*fall((r-1.09*size)*1.31);
      float cap=fall((h-10.16)*1.93)*fall((r-.73*size)*1.35);
      return lamp*(.82+.64*angular)+.54*eave+.48*cap+.43*fall((h-13.8)*1.18);
    }
    if(w.x< -1005.&&w.x> -1119.&&w.z< -43.&&w.z> -177.){
      vec2 p=mat2(.90602,.42322,-.42322,.90602)*(w.xz+vec2(1058.,107.));
      float h=17.6-.00264*(p.y+29.)*(p.y+29.);
      float signLight=fall((p.y+40.5)*.13)*fall((w.y-8.8)*.51);
      float soffit=fall((h-w.y)*1.23)*(.12+.08*cos(p.y*1.057));
      float outer=fall((abs(p.x)-21.8)*.41);
      return outer*(.73*signLight+soffit+.18*fall(w.y*.52));
    }
    if(w.x< -925.&&w.x> -1057.&&w.z< -283.&&w.z> -427.){
      vec2 p=mat2(.90602,.42322,-.42322,.90602)*(w.xz+vec2(973.,357.));
      p.y=abs(p.y);
      // The three recessed fittings under the canopy overlap on the landing.
      float led=fall(p.y*1.4)+fall((p.y-1.71)*1.4)+fall((p.y+1.71)*1.4);
      float wash=.65*fall((p.x+40.)*.39)*fall(p.y*.23)*fall(w.y*.39);
      wash+=1.48*led*fall((p.x+39.96)*.87)*fall((w.y-3.41)*1.08);
      wash+=.74*fall((p.y-13.365)*1.24)*fall(w.y*1.23)*
        (fall((p.x+48.6)*1.16)+fall((p.x+54.3)*1.16));
      wash+=.49*fall((p.x+43.91)*.63)*fall((p.y-8.1)*.63)*fall(w.y*.63);
      wash+=.42*fall((p.x+38.86)*.52)*fall((p.y-29.)*.076)*fall(w.y*.17);
      wash+=.21*fall((p.y-11.6)*.56)*fall((w.y-7.)*.49)*fall((p.x+12.)*.046);
      return wash;
    }
    return 0.;
  }`
// Stone joints follow the path around bends, in metres along each strip.
function pavementFinish(material){
  material.onBeforeCompile=shader=>{
    shader.uniforms.grain={value:fineNoise}
    shader.uniforms.retainedWater=surfaceWater
    shader.uniforms.walkSky=skyUniform.horizon
    shader.vertexShader='varying vec2 paving; varying vec3 pathP;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      paving=uv;pathP=position;
    `)
    shader.fragmentShader='uniform sampler2D grain; uniform float retainedWater; uniform vec3 walkSky; varying vec2 paving; varying vec3 pathP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 grid=paving/vec2(.90,.45);
      vec2 width=fwidth(grid);
      grid.x+=.5*mod(floor(grid.y),2.);
      vec2 edge=abs(fract(grid)-.5);
      vec2 joint=smoothstep(vec2(.48)-width*.35,vec2(.5),edge)*(1.-smoothstep(.05,.4,width));
      float tint=texture2D(grain,(floor(grid)+.5)/512.).r;
      vec3 grit=texture2D(grain,pathP.xz*.156).rgb;
      float seam=max(joint.x,joint.y);
      if(paving.x < -3.){
        // Raised directional ribs break into a studded warning tile at
        // the approach to the kerb. Fade the relief before it aliases.
        vec2 p=paving/.08;
        vec2 d=abs(fract(p)-.5);
        float r=paving.x < -5.?length(d):max(d.x,abs(fract(p.y*.25)-.5)-.17);
        float fade=1.-smoothstep(.09,.62,max(fwidth(p.x),fwidth(p.y)));
        float lip=smoothstep(.14,.27,r)*(1.-smoothstep(.27,.37,r));
        diffuseColor.rgb*=1.+fade*(.18*(1.-smoothstep(.17,.29,r))-.32*lip);
      }else if(paving.x < -1.){
        float u=paving.x+2.;
        vec2 px=max(fwidth(paving),vec2(.001));
        float nick=smoothstep(.56,.81,.4*grit.g+.6*grit.r);
        float d=abs(mod(paving.y+.45,.9)-.45);
        float kerb=1.-smoothstep(.178-px.x,.178+px.x,u);
        float cut=1.-smoothstep(.002,.009+.35*px.y+nick*.009,d);
        float rim=1.-smoothstep(.003,.011+.48*px.x,abs(u-.178));
        float bevel=1.-smoothstep(.002,.014+.28*px.x+nick*.012,abs(u));
        float stain=exp(-max(u+.11,0.)*11.)*(.37+.52*grit.b);
        float shade=texture2D(grain,vec2((floor(paving.y/.9)+.5)/512.,.31)).g;
        float closeUp=1.-smoothstep(.016,.09,max(px.x,px.y));
        seam*=1.-kerb;
        diffuseColor.rgb*=1.+kerb*(.18*(shade-.5)-stain-.19*nick)
          +closeUp*(bevel*(.29-.37*nick)-.64*max(cut*kerb,rim));
      }
      diffuseColor.rgb*=.93+tint*.14+dot(grit-.5,vec3(.27,.18,.14))-.32*seam;
      float pooled=0.;
      if(retainedWater>0.){
        float low=texture2D(grain,pathP.xz*.029).b+.11*(grit.g-.5)+.06*(.5-tint);
        float cut=.86-.32*retainedWater;
        pooled=smoothstep(cut-.06,cut+.035,low)*(.93-.81*seam);
        diffuseColor.rgb*=1.-.16*retainedWater-.31*pooled-.12*seam;
      }
    `).replace('#include <opaque_fragment>',`
      if(pooled>0.){
        float angle=1.-max(0.,dot(normal,normalize(vViewPosition)));
        outgoingLight=mix(outgoingLight,walkSky*.54,pooled*(.05+.54*angle*angle));
      }
      #include <opaque_fragment>
    `)
    pathLighting(shader,'pathP')
    schoolFinish.contact(shader,'pathP')
  }
}
// A separate sampler keeps oblique brickwork sharp without multiplying the
// cost of the terrain, sky and tree shaders that use the same noise source.
const wallNoise=fineNoise.clone()
wallNoise.anisotropy=clamp(renderer.capabilities.getMaxAnisotropy(),1,8)
const brickRelief=`
  uniform sampler2D wallNoise;
  ${brickSampling}
  // All lengths are in metres. Measure derivatives before offsetting odd
  // courses, otherwise a change of row looks like a 1/2-brick pixel.
  vec2 proceduralBrick(inout vec3 base,vec2 uv,vec2 size){
    vec2 px=max(fwidth(uv),vec2(.0001));
    vec2 resolved=1.-smoothstep(.25,.95,px/size);
    if(resolved.y<.001)return vec2(0.);
    vec2 cell=uv/size;
    cell.x+=.5*mod(floor(cell.y),2.);
    vec3 seed=fract(vec3(floor(cell).xyx)*vec3(.1031,.103,.0973));
    seed+=dot(seed,seed.yzx+33.33);
    vec2 clay=fract((seed.xx+seed.yz)*seed.zy)-.5;
    vec4 sand=texture2D(wallNoise,uv*.415)-.5;
    vec4 streak=texture2D(wallNoise,uv*vec2(.074,.34))-.5;
    vec2 local=fract(cell)-.5;
    vec2 d=(.5-abs(local))*size;
    // Shallow chips on the arris, then integrate the 11 mm grout line
    // over the actual pixel footprint in each direction.
    d+=.0022*sand.rg+.0014*streak.gb;
    vec2 gap=vec2(.0055);
    vec2 halfPx=.5*px;
    vec2 line=clamp((min(d+halfPx,gap)-max(d-halfPx,-gap))/px,0.,1.);
    line*=resolved;
    vec2 ramp=1.-smoothstep(vec2(0.),.005+halfPx,abs(d-gap-.0025));
    ramp*=1.-smoothstep(.004,.034,px);
    float mortar=1.-(1.-line.x)*(1.-line.y);
    float visible=resolved.x*resolved.y;
    float flecks=dot(sand,vec4(.29,.19,.13,.07))+dot(streak,vec4(.13,.09,.12,.05));
    base*=1.+visible*(.29*clay.x+.095*clay.y)+flecks;
    base*=vec3(1.,1.+.13*visible*clay.y,1.+.21*visible*clay.y);
    vec3 grout=mix(base*vec3(.66,1.16,1.58),vec3(.27,.214,.167),.49);
    base=mix(base,grout*(.87+.37*sand.g),mortar);
    base*=1.-.21*max(ramp.x,ramp.y)-.076*mortar;
    return sign(local)*ramp*.43+visible*(.023*clay+.075*sand.rg);
  }
  // Moisture wicks up from a stone ledge. A broken salt line remains
  // near the drying front and loses contrast when the wall is wet.
  void brickFoot(inout vec3 base,vec2 uv,float height){
    if(height<0.||height>1.25)return;
    vec4 pores=texture2D(wallNoise,uv*vec2(.083,.14));
    vec4 scale=texture2D(wallNoise,uv*vec2(.015,.039));
    float rise=.08+.54*scale.b*scale.b+.24*(pores.b-.5);
    float tide=height-rise;
    float dark=1.-smoothstep(-.17,.11,tide);
    float grain=texture2D(wallNoise,uv*.57).r;
    float salts=(1.-smoothstep(.009,.097,abs(tide)))*smoothstep(.45,.82,.48*pores.g+.32*scale.a+.2*grain);
    base*=1.-dark*(.21+.23*wallRain)-.29*exp(-height*14.);
    base=mix(base,vec3(.47,.385,.286),salts*(.26-.19*wallRain));
  }
  // Return tangent slopes and a roughness multiplier. Runoff is strongest
  // under projecting ledges and over the bottom courses of exposed walls.
  vec4 firedBrick(inout vec3 base,vec2 uv,vec2 size,vec3 axis,vec3 eye,float runoff){
    vec4 finish=vec4(0.,0.,1.,1.);
    vec2 px=fwidth(uv);
    #if __VERSION__ >= 300
      if(brickReady)finish=scannedBrick(base,uv,size,axis,eye,px);
      else
    #endif
      finish.xy=proceduralBrick(base,uv,size);
    vec4 trail=texture2D(wallNoise,uv*vec2(.037,.0018));
    float drip=smoothstep(.37,.80,dot(trail.rgb,vec3(.24,.55,.21)));
    float streak=clamp(runoff,0.,1.)*(.23+.77*drip);
    float damp=wallRain*clamp(.24+.47*drip+.59*streak,0.,1.);
    base*=vec3(1.)-vec3(.2,.21,.22)*streak-vec3(.54,.52,.49)*damp;
    finish.z*=1.-.54*damp;
    return finish;
  }
  vec3 reliefNormal(vec3 original,vec3 axis,vec2 slope){
    vec3 offset=vec3(axis.z*slope.x,slope.y,-axis.x*slope.x);
    return normalize(original+mat3(viewMatrix)*offset);
  }
`
// Store the actual plant centres in two 256 m squares. Project their crown
// coverage onto the soil, without rendering millions of petals in a second pass.
const flowerCover=(()=>{
  const data=new Uint8Array(2048*1024)
  const map=new T.DataTexture(data,2048,1024,T.RedFormat)
  map.generateMipmaps=true
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  function plant(x,z,r,rose){
    const u=rose?1024+(x-548)*4:(x+32)*4
    const v=rose?(z-288)*4:(z+188)*4
    const radius=4*r+.6
    for(let i=floor(u-radius);i<=u+radius;i++)for(let j=floor(v-radius);j<=v+radius;j++){
      if(i<0||i>=2048||j<0||j>=1024)continue
      const a=clamp(1-((i+.5-u)**2+(j+.5-v)**2)/(radius*radius))
      const k=i+2048*j
      data[k]=max(data[k],Math.round(255*a*(2-a)))
    }
  }
  return {map,plant}
})()
const flowerSoil=`
  bool rose=surfaceP.x>500.;
  vec2 site=surfaceP.xz-(rose?vec2(548.,288.):vec2(-32.,-188.));
  if(all(lessThan(abs(site-128.),vec2(124.)))){
    vec2 uv=(site+vec2(rose?256.:0.,0.))/vec2(512.,256.);
    float cover=texture2D(plantCover,uv).r;
    float wood=clamp(.31+.65*b.g+.33*(a.r-.5),.1,.93);
    vec3 soil=mix(vec3(.057,.033,.017),vec3(.223,.133,.062),wood);
    float trail=0.;
    if(!rose){
      float x=surfaceP.x,z=surfaceP.z;
      float dist=x<132.?abs(z+87.+6.2*sin((x-10.)*.054)+.069*(x-70.)):
                         abs(x-178.-5.*sin((z+48.)*.095));
      float span=x<132.?min(x-1.,129.-x):min(z+106.,-31.-z);
      float width=.51+.47*(a.g-.5)+.27*(c.r-.5);
      trail=(1.-smoothstep(width-.28,width+.37,dist))*smoothstep(0.,4.,span);
      vec4 grit=texture2D(grain,surfaceP.xz*.174);
      float gravel=dot(grit.rgb-.5,vec3(.86,.45,.25));
      vec2 stoneUV=surfaceP.xz*vec2(15.,21.);
      vec4 seed=texture2D(grain,(floor(stoneUV)+.5)/512.);
      vec2 delta=fract(stoneUV)-.5+(seed.gb-.5)*.49;
      float pebble=(1.-smoothstep(.13,.23,length(delta)))*smoothstep(.54,.8,seed.r);
      float close=1.-smoothstep(.018,.09,length(fwidth(surfaceP.xz)));
      vec3 track=soil*1.43*(1.+close*(gravel+pebble*(.29+3.*delta.y)));
      diffuseColor.rgb=mix(diffuseColor.rgb,track,trail*.94);
    }
    diffuseColor.rgb=mix(diffuseColor.rgb,soil,cover*(rose?.82:.49));
    diffuseColor.rgb*=1.-cover*.41;
    if(cloudSun.y>.025){
      // Three height samples soften the projected edge and keep low light
      // shadows attached to the roots. Only attenuate direct illumination.
      float height=rose?.93:.61;
      if(campusSeason>1.5)height*=rose?.78:.48;
      vec2 offset=height*cloudSun.xz/max(.26,cloudSun.y)/vec2(512.,256.);
      vec2 jitter=(c.gb-.5)*.17/vec2(512.,256.);
      float occlusion=.27*texture2D(plantCover,uv+offset*.32+jitter).r+
                      .39*texture2D(plantCover,uv+offset*.72+jitter).r+
                      .34*texture2D(plantCover,uv+offset+jitter).r;
      plantShade=1.-occlusion*smoothstep(.025,.14,cloudSun.y)*.89;
    }
  }
`
function naturalFinish(material,isSoil=false,boxEdges=true,sillRunoff=''){
  const previous=material.onBeforeCompile.bind(material),baseKey=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>baseKey+(isSoil?'-field':'-masonry')+sillRunoff
  material.onBeforeCompile=(shader,renderer)=>{
    previous(shader,renderer)
    shader.uniforms.grain={value:fineNoise}
    shader.uniforms.contactMask={value:terrainMap}
    if(isSoil)Object.assign(shader.uniforms,{
      campusSeason,
      grassColor:grassFinish.color,
      grassFields:grassFinish.fields,
      grassReady:grassFinish.ready
    })
    const ends=isSoil?'':'varying vec4 faceEnds;\n'
    shader.vertexShader=ends+'varying vec3 surfaceP;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      vec4 place=vec4(transformed,1.);
      ${isSoil?'':'faceEnds=vec4(50.);'}
      #ifdef USE_INSTANCING
        place=instanceMatrix*place;
        ${isSoil||!boxEdges?'':`
          // Distances from a box fragment to the two jambs, base and coping.
          bool alongX=abs(normal.z)>.999;
          if(alongX||abs(normal.x)>.999){
            float u=alongX?position.x:position.z;
            float w=length(alongX?instanceMatrix[0].xyz:instanceMatrix[2].xyz);
            faceEnds=vec4((.5+vec2(u,-u))*w,(.5+vec2(position.y,-position.y))*length(instanceMatrix[1].xyz));
          }
        `}
      #endif
      surfaceP=(modelMatrix*place).xyz;
      #include <project_vertex>`)
    const terrain=`
      float plantShade=1.;
      vec4 a=texture2D(grain,surfaceP.xz*.023);
      vec4 large=texture2D(grain,surfaceP.xz*.00046);
      vec4 b=texture2D(grain,surfaceP.xz*.0037+.097*large.ba);
      vec4 c=texture2D(grain,surfaceP.xz*.116);
      float f=dot(a-.5,vec4(.50,.29,.28,.23))+dot(b-.5,vec4(.12,.19,.28,.31))+(c.x-.5)*.42;
      // Long, irregular tonal variations follow the mowing direction.
      vec2 stripe=mat2(.906,.423,-.423,.906)*surfaceP.xz;
      float tracks=sin(stripe.x*.88+.4*b.a+.018*stripe.y);
      f+=.056*tracks*(1.-smoothstep(.7,3.5,fwidth(stripe.x)));
      float ao=texture2D(contactMask,surfaceP.xz*vec2(1.,-1.)/3040.+.5).r;
      // Dry tips and darker clumps between the modelled tufts.
      float sward=1.-smoothstep(.038,.21,length(fwidth(surfaceP.xz)));
      vec2 tuft=mat2(.62,.78,-.78,.62)*surfaceP.xz;
      vec3 tips=texture2D(grain,tuft*vec2(.53,.19)+a.gb*.006).rgb;
      f+=sward*dot(tips-.5,vec3(.48,.36,.28));
      diffuseColor.rgb*=mix(vec3(.80,.95,.86),vec3(1.17,1.02,.89),
        smoothstep(.25,.78,.46*a.g+.31*b.b+.23*c.r));
      // Blend Poly Haven CC0 scanned grass PBR texture with multi-octave noise patches
      if(grassReady){
        vec2 gUv1=surfaceP.xz*.23;
        vec2 gUv2=mat2(.80,-.60,.60,.80)*surfaceP.xz*.11+vec2(.37,.61);
        vec3 gCol1=texture2D(grassColor,gUv1).rgb;
        vec3 gCol2=texture2D(grassColor,gUv2).rgb;
        vec3 scanGrass=mix(gCol1,gCol2,.42);
        // Subtle normal/height micro-contrast from packed normal+roughness map
        vec3 gPack=texture2D(grassFields,gUv1).rgb;
        float microShade=mix(.84,1.16,gPack.b);
        float grassFade=1.-smoothstep(.045,.28,length(fwidth(surfaceP.xz)));
        vec3 groundMix=scanGrass*microShade;
        // Noise-driven patches: deep green, dry yellow straw, exposed soil
        float patchDeep=smoothstep(.42,.74,.55*b.g+.45*large.g);
        float patchDry=smoothstep(.52,.82,.50*b.r+.30*large.a+.20*a.r);
        float patchSoil=smoothstep(.64,.90,.52*a.a+.34*b.a+.14*c.g);
        groundMix=mix(groundMix,vec3(.085,.165,.058),patchDeep*.42);
        groundMix=mix(groundMix,vec3(.29,.24,.105),patchDry*.48);
        groundMix=mix(groundMix,vec3(.19,.14,.095),patchSoil*.52);
        // Reduce saturation and slightly lower brightness for photorealistic ground
        float gLuma=dot(groundMix,vec3(.299,.587,.114));
        groundMix=mix(vec3(gLuma),groundMix,.72)*.86;
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*.82,groundMix,.74),grassFade*.88+.12);
      }
      if(campusSeason>.5){
        // Soil and exposure vary the amount of green grass in the dry season.
        float dry=smoothstep(.24,.73,.32*large.a+.42*b.b+.26*a.a);
        if(campusSeason<1.5){
          diffuseColor.rgb*=mix(vec3(.69,1.13,.82),vec3(.95,1.04,.88),dry);
        }else if(campusSeason<2.5){
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.251,.193,.075),.22+.56*dry);
          float close=1.-smoothstep(.045,.27,length(fwidth(surfaceP.xz)));
          if(close>.001){
            // Small broken copper marks gather around shaded edges.
            vec2 cell=surfaceP.xz/vec2(.19,.12);
            vec2 offset=fract(cell)-.5;
            vec4 scrap=texture2D(grain,(floor(cell)+.5)/512.);
            float cover=smoothstep(.04,.23,1.-ao)*smoothstep(.56,.82,scrap.r);
            float shape=1.-smoothstep(.07,.30,length(offset+scrap.gb*.37-.18));
            vec3 litter=mix(vec3(.255,.102,.038),vec3(.397,.242,.067),scrap.a);
            diffuseColor.rgb=mix(diffuseColor.rgb,litter,close*cover*shape*.84);
          }
        }else{
          vec3 straw=mix(vec3(.229,.213,.121),vec3(.291,.231,.117),dry);
          diffuseColor.rgb=mix(diffuseColor.rgb,straw,.26+.65*dry);
        }
      }
      diffuseColor.rgb*=clamp(1.+f,.46,1.44)*(.18+.82*ao);
      diffuseColor.rgb+=vec3(.054,.014,-.018)*(b.b-.5);
      float edge=smoothstep(1050.,1620.,max(abs(surfaceP.x),abs(surfaceP.z)));
      diffuseColor.rgb*=1.+edge*(.32*(large.a-.5)+.34*(large.b-.5)-.12);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.25,.105),.28*smoothstep(.63,.97,.5*a.a+.5*b.a));
      ${flowerSoil}
    `
    const architecture=`
      vec3 axis=inverseTransformDirection(normalize(vNormal),viewMatrix);
      vec3 n=abs(axis);
      vec2 wall=vec2(dot(surfaceP.xz,vec2(axis.z,-axis.x)),surfaceP.y);
      bool vertical=n.y<.34;
      vec2 uv=vertical?wall:surfaceP.xz;
      bool gymPlaza=!vertical&&surfaceP.x< -925.&&surfaceP.x> -1060.&&surfaceP.z< -283.&&surfaceP.z> -427.&&surfaceP.y<.32;
      if(gymPlaza)uv=mat2(.90602,.42322,-.42322,.90602)*(uv+vec2(973.,357.));
      bool libraryPlaza=!vertical&&abs(uv.x-194.)<180.&&abs(uv.y+472.)<208.&&
        (abs(surfaceP.y-.26)<.06||abs(surfaceP.y-5.3)<.03);
      if(libraryPlaza)uv=mat2(cos(2.649),sin(2.649),-sin(2.649),cos(2.649))*(uv-vec2(194.,-472.));
      vec4 a=texture2D(grain,uv*.112);
      vec4 b=texture2D(grain,uv*.024);
      vec3 dc=diffuseColor.rgb;
      vec4 relief=vec4(0.,0.,1.,1.);
      float variation=dot(a-.5,vec4(.19,.10,.09,.08))+dot(b-.5,vec4(.09,.06,.057,.052));
      float unit=max(fwidth(uv.x),fwidth(uv.y));
      if(!vertical && dc.r>dc.g*1.85 && dc.r>.26 && n.y>.64 && (n.y<.999||surfaceP.y>10.)){
        // Terracotta roofs pick up small changes in firing and weather.
        vec2 slope=n.y<.999?normalize(axis.xz):vec2(.906,-.423);
        vec2 tile=vec2(dot(uv,vec2(slope.y,-slope.x)),dot(uv,slope))/vec2(.28,.39);
        vec2 visible=1.-smoothstep(vec2(.14),vec2(.76),fwidth(tile));
        vec2 flutes=cos(tile*6.2832)*visible;
        variation+=.1*flutes.x-.15*max(0.,flutes.y)+.34*(b.a-.5)+.18*(b.b-.5);
        diffuseColor.rgb*=vec3(.79,.9,.94);
      }else if(vertical && dc.r>dc.g*1.66 && dc.r>.24 && faceEnds.z+faceEnds.w>.52){
        float runoff=exp(-faceEnds.w*.78)+exp(-faceEnds.z*1.48);
        ${sillRunoff}
        // The projecting sills on Mingyuan's two wings drain from both ends.
        // Match the five bays and storeys generated by mingyuan().
        if(abs(abs(surfaceP.x)-66.)<=13.01 && abs(surfaceP.z)<14.51 && abs(faceEnds.z+faceEnds.w-30.)<.02){
          float span=n.x>.5?surfaceP.z:abs(surfaceP.x)-66.;
          float fromSill=mod(2.6-1.68-.365-surfaceP.y,5.93);
          float lateral=abs(mod(span+2.25,4.5)-2.25);
          float water=1.-smoothstep(.025,.19+fromSill*.068,abs(lateral-1.29+.1*(a.b-.5)));
          float bays=1.-smoothstep(10.42,10.60,abs(span));
          runoff+=(.19+1.55*water)*exp(-fromSill*.86)*bays;
          variation-=bays*.42*exp(-fromSill*6.)*(1.-smoothstep(1.27,1.57,lateral));
          if(n.x>.5)variation-=.31*exp(-abs(abs(span)-11.62)*6.);
          brickFoot(diffuseColor.rgb,uv,surfaceP.y-5.455);
        }
        relief=firedBrick(diffuseColor.rgb,uv,vec2(.331,.114),axis,normalize(cameraPosition-surfaceP),runoff);
        variation+=.16*(b.a-.5);
      }else if(vertical && dc.r>.36 && dc.g>.28 && unit<.07){
        vec4 mineral=texture2D(wallNoise,uv*.39);
        float pit=smoothstep(.7,.9,mineral.r*.65+mineral.g*.35);
        variation+=.21*(mineral.r-.5)+.12*(mineral.b-.5)-.33*pit;
        relief.xy=(mineral.rg-.5)*.15;
        float drip=smoothstep(.42,.78,texture2D(wallNoise,uv*vec2(.052,.0024)).g);
        float damp=(.11+.39*drip)*exp(-faceEnds.w*1.3);
        variation-=damp*(.17+.35*wallRain)+.056*wallRain;
        relief.z-=wallRain*(.09+.52*damp);
        if(abs(faceEnds.z+faceEnds.w-5.06)<.01&&abs(abs(surfaceP.x)-66.)<13.31&&abs(surfaceP.z)<15.01){
          vec2 slab=uv/vec2(1.5,.79);
          slab.x+=.5*mod(floor(slab.y),2.);
          vec2 seam=(.5-abs(fract(slab)-.5))*vec2(1.5,.79);
          float joint=1.-smoothstep(.002,.008+unit*.4,min(seam.x,seam.y));
          variation+=.13*(texture2D(grain,(floor(slab)+.5)/512.).r-.5);
          variation-=joint*.46*(1.-smoothstep(.01,.044,unit));
          variation-=(.34+.32*drip)*exp(-faceEnds.z*2.65);
        }
      }else if(axis.y>.64 && dc.r>.4 && dc.g>.32 && dc.b<.83){
        vec2 slab=gymPlaza||libraryPlaza?vec2(1.2,.6):vec2(2.4,1.2);
        vec2 grid=uv/slab;
        if(gymPlaza)grid.x+=.5*mod(floor(grid.y),2.);
        // Mortar has a physical width. Resolve the arris in metres so it
        // does not grow into a dark grid at grazing angles or from above.
        vec2 r=fract(grid),edge=min(r,1.-r)*slab;
        vec2 px=max(fwidth(uv),vec2(.0002));
        float pit=smoothstep(.61,.86,.62*a.g+.38*a.b);
        vec2 seams=clamp((.003+.004*pit-edge)/px+.5,0.,1.)*(1.-smoothstep(.037,.19,px));
        vec2 bevel=(1.-smoothstep(vec2(.003),vec2(.015)+.5*px,edge))*(1.-smoothstep(.008,.051,px));
        vec2 slope=sign(r-.5)*bevel*(.24+.23*pit)+.071*(a.rg-.5);
        if(libraryPlaza)slope=mat2(cos(2.649),-sin(2.649),sin(2.649),cos(2.649))*slope;
        if(gymPlaza)slope=mat2(.90602,-.42322,.42322,.90602)*slope;
        relief.xy=slope;
        variation-=max(seams.x,seams.y)*.64+.14*max(bevel.x,bevel.y);
        float stone=texture2D(grain,(floor(grid)+.5)/512.).x-.5;
        variation+=stone*(gymPlaza?.18:.122)+.1*(b.a-.5);
        diffuseColor.rgb*=vec3(.939,.967,.991)+vec3(.047,.012,-.038)*stone;
        float grit=smoothstep(.70,.93,a.r*.56+a.g*.44);
        variation-=.29*grit+.14*wallRain*max(bevel.x,bevel.y);
        if(libraryPlaza&&surfaceP.y<.32){
          vec2 well=vec2(abs(uv.x)-45.,uv.y-14.*clamp(floor((uv.y-57.)/14.),0.,3.)-64.);
          float rim=max(abs(well.x),abs(well.y))-1.96;
          variation-=.37*exp(-max(0.,rim)*2.78)*(.55+.77*b.b);
          // Flush drain on the paved side. Fade the slots before their
          // pitch falls below two pixels, leaving a continuous iron strip.
          vec2 grate=abs(well+vec2(2.18,0.));
          vec2 band=1.-smoothstep(vec2(.116,1.82)-px,vec2(.116,1.82)+px,grate);
          if(band.x*band.y>0.){
            float line=abs(fract(well.y/.052)-.5);
            float hole=mix(.51,1.-smoothstep(.14,.37,line),1.-smoothstep(.007,.027,px.y));
            hole*=1.-smoothstep(.025,.037,abs(grate.x-.052));
            float split=1.-smoothstep(.0,.009,abs(mod(well.y,.52)-.26));
            vec3 iron=vec3(.134,.142,.137)*(1.-.88*max(hole,split)+.29*(a.r-.5));
            diffuseColor.rgb=mix(diffuseColor.rgb,iron,band.x*band.y);
          }
        }
      }else if(!vertical && dc.g>dc.r*1.4){
        variation+=dot(b-.5,vec4(.29,.14,.12,.08));
      }
      if(vertical && dc.r>.24 && unit<.05){
        float edge=min(min(faceEnds.x,faceEnds.y),min(faceEnds.z,faceEnds.w));
        float wear=1.-smoothstep(.0,.009+.021*b.g+unit,edge+.017*(a.r-.5));
        wear*=1.-smoothstep(.009,.05,unit);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.55,.413),wear*(.2+.38*a.b));
        relief.xy+=wear*vec2(sign(faceEnds.x-faceEnds.y),sign(faceEnds.z-faceEnds.w))*.17;
      }
      diffuseColor.rgb*=max(.45,1.+variation);
    `
    const seasonUniform=isSoil?'uniform sampler2D plantCover,grassColor,grassFields; uniform float campusSeason; uniform bool grassReady;\n':''
    shader.fragmentShader=seasonUniform+'varying vec3 surfaceP;\nuniform sampler2D grain,contactMask;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(isSoil?terrain:architecture))
    pathLighting(shader,'surfaceP',isSoil?'plantShade':'relief.w')
    if(isSoil||material.vertexColors)schoolFinish.contact(shader,'surfaceP')
    if(isSoil)shader.uniforms.plantCover={value:flowerCover.map}
    else{
      brickFinish.bind(shader)
      shader.fragmentShader=ends+brickRelief+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        if(vertical)normal=reliefNormal(normal,axis,relief.xy*faceDirection);
        else if(axis.y>.99)normal=normalize(normal+mat3(viewMatrix)*vec3(relief.x,0.,relief.y));
        #ifdef STANDARD
          roughnessFactor=clamp(roughnessFactor*relief.z,.12,1.);
        #endif
      `)
      shader.uniforms.wallPower=facadeLight
      shader.fragmentShader=wallWash+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        float spill=wash(surfaceP)*wallPower;
        outgoingLight+=(diffuseColor.rgb+.045)*vec3(1.32,.63,.20)*spill;
        #include <opaque_fragment>`)
    }
  }
}
function settleGround(){
  soil.lineCap='round';soil.lineJoin='round'
  for(const {pts,w} of paths){
    soil.beginPath();pts.forEach(p=>soil.lineTo(p.x,p.z))
    soil.strokeStyle='rgba(40,28,12,.16)';soil.lineWidth=w+5;soil.stroke()
  }
  for(const b of mapSolids){
    soil.beginPath();b.ring.forEach(([x,z])=>soil.lineTo(x,z));soil.closePath()
    soil.lineWidth=9;soil.strokeStyle='rgba(8,18,9,.32)';soil.stroke()
  }
  for(const f of footprints){
    soil.save();soil.translate(f.x,f.z);soil.rotate(-f.a)
    soil.shadowBlur=8;soil.shadowColor='#132813';soil.fillStyle='#35422e'
    if(f.radius){soil.beginPath();soil.arc(0,0,f.radius,0,TAU);soil.fill()}
    else soil.fillRect(-f.w/2,-f.d/2,f.w,f.d)
    soil.restore()
  }
  flowerCover.map.needsUpdate=true
  terrainMap.needsUpdate=true
}
naturalFinish(matte)
naturalFinish(masonry)
naturalFinish(stoneFinish)

// Linear masks, 64 texels per metre. A seeded pattern stays in place on
// slopes, across quality changes and when the wet surface is switched on.
function makeRoadWear(){
  let seed=7293
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const mask=texture(1024,2048,(c,w,h)=>{
    c.fillStyle='black';c.fillRect(0,0,w,h)
    c.scale(64,64);c.lineCap=c.lineJoin='round'
    // Wrap strokes that reach the edge, including the short side branches.
    function stroke(x,y,angle,count,sealed){
      const path=new Path2D()
      path.moveTo(x,y)
      for(let i=0;i<count;i++){
        angle+=(random()-.5)*.49
        const dir=angle+(random()-.5)*1.25,len=.035+random()*.11
        x+=cos(dir)*len;y+=sin(dir)*len
        path.lineTo(x,y)
        if(count>11&&random()<.077)stroke(x,y,angle+(random()<.5?-1:1),7,false)
      }
      c.strokeStyle=sealed?'#00df00':'#fc0000'
      c.lineWidth=sealed?.038:.009+random()*.014
      for(const dx of [-16,0,16])for(const dy of [-32,0,32]){
        c.save();c.translate(dx,dy);c.stroke(path);c.restore()
      }
    }
    for(let i=0;i<6;i++){
      const x=1+random()*11,y=1+random()*26,a=1+random()*1.3,b=1.1+random()*2.25
      c.fillStyle='#0000ce';c.fillRect(x,y,a,b)
      c.lineWidth=.026;c.strokeStyle='#00d0e0';c.strokeRect(x,y,a,b)
    }
    for(let i=0;i<86;i++)stroke(random()*16,random()*32,random()*TAU,12+floor(random()*35),i%5===0)
  })
  mask.colorSpace=T.NoColorSpace
  mask.wrapS=mask.wrapT=T.RepeatWrapping
  return mask
}
// One linear relief map for both castings. Draw at 512 texels/metre.
// The red channel holds cast height. Green and blue carry bevel slopes.
function ironRelief(){
  const mask=texture(1024,512,(c,w,h)=>{
    c.fillStyle='#111';c.fillRect(0,0,w,h)
    c.translate(256,256)
    function disk(x,y,r,color){
      c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()
    }
    for(const [r,color] of [[197,'#aaa'],[193,'#888'],[179,'#111'],[172,'#aaa'],[168,'#666'],[152,'#999'],[148,'#666']])disk(0,0,r,color)
    c.save()
    c.beginPath();c.arc(0,0,144,0,TAU);c.clip()
    c.rotate(PI/4)
    c.fillStyle='#aaa'
    for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){
      c.fillRect(i*24-8,j*24-2,16,4)
      c.fillRect(i*24+10,j*24+4,4,16)
    }
    c.restore()
    disk(0,0,78,'#aaa');disk(0,0,73,'#555')
    c.fillStyle='#ccc';c.font='bold 53px sans-serif';c.textAlign='center';c.textBaseline='middle'
    c.fillText('雨水',0,1)
    for(let i=0;i<8;i++){
      c.rotate(PI/4)
      disk(0,160,7,'#222');disk(0,160,4,'#bbb')
    }
    for(const x of [-119,119]){
      disk(x,0,16,'#888');disk(x,0,11,'#111')
    }
    c.translate(512,0)
    for(const [d,color] of [[0,'#888'],[9,'#222'],[13,'#999']]){
      c.fillStyle=color;c.fillRect(-87+d,-181+d,174-2*d,362-2*d)
    }
    for(const s of [-1,1]){
      for(let i=-5;i<=5;i++){
        c.fillStyle='#080808'
        c.beginPath();c.roundRect(s*35-27,i*28-8,54,16,6);c.fill()
      }
      for(const v of [-1,1])disk(s*62,v*160,5,'#222')
    }
    const pixels=c.getImageData(0,0,w,h),data=pixels.data
    for(let i=w*4;i<data.length-w*4;i+=4){
      data[i+1]=128+(data[i-4]-data[i+4])*.64
      data[i+2]=128+(data[i+w*4]-data[i-w*4])*.64
    }
    c.putImageData(pixels,0,0)
  })
  mask.colorSpace=T.NoColorSpace
  return mask
}
// A film of water only collects on upward-facing paving. The east district
// shares an elevation with Yun Lake, so both can sample the same mirror.
const rainFilm={value:0},pavingMirror={value:null},mirrorAvailable={value:0},pavingHeight={value:.18}
function finishPaving(m,street){
  const old=m.onBeforeCompile.bind(m),baseKey=m.customProgramCacheKey()
  const wear=street?makeRoadWear():null
  const iron=street?ironRelief():null
  m.customProgramCacheKey=()=>baseKey+(street?'-asphalt':'-paving')
  m.onBeforeCompile=(shader,renderer)=>{
    old(shader,renderer)
    Object.assign(shader.uniforms,{
      film:rainFilm,retainedWater:surfaceWater,fineDetail,mirrorValid:mirrorAvailable,pavingImage:pavingMirror,
      precipitation:rainfall,rainTime:breezeTime,
      mirrorVP:eastWaterMaterial().uniforms.reflectionMatrix,mirrorY:pavingHeight,jetPower:libraryPump,
      pavingGrain:{value:fineNoise},cloudLight:skyUniform.horizon,
      asphaltColor:asphaltFinish.color,asphaltFields:asphaltFinish.fields,asphaltReady:asphaltFinish.ready,
      concreteColor:concreteFinish.color,concreteFields:concreteFinish.fields,concreteReady:concreteFinish.ready
    })
    if(street){
      shader.uniforms.roadWear={value:wear}
      shader.uniforms.ironCast={value:iron}
      shader.vertexShader='attribute vec4 roadProfile; varying vec4 profile; attribute vec2 roadWorks; varying vec2 works;\n'+shader.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\n profile=roadProfile;works=roadWorks;')
      shader.fragmentShader=`
        varying vec4 profile;
        varying vec2 works;
        uniform sampler2D roadWear,ironCast;
        float paintCoverage(float offset,float radius,float px){
          float a=offset-.5*px,b=offset+.5*px;
          return max(0.,min(b,radius)-max(a,-radius))/px;
        }
      `+shader.fragmentShader
    }
    shader.fragmentShader=rainRipples+`
      uniform bool fineDetail,asphaltReady,concreteReady;
      uniform float film,retainedWater,mirrorValid,mirrorY,jetPower;
      uniform vec3 cloudLight;
      uniform sampler2D pavingImage,pavingGrain,asphaltColor,asphaltFields,concreteColor,concreteFields;
      uniform mat4 mirrorVP;
    `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      vec3 pavement=cameraPosition-vec3(dot(viewMatrix[0].xyz,vViewPosition),
        dot(viewMatrix[1].xyz,vViewPosition),dot(viewMatrix[2].xyz,vViewPosition));
      vec3 pavementNormal=normalize(cross(dFdx(pavement),dFdy(pavement)));
      float level=smoothstep(.93,.997,pavementNormal.y);
      vec4 grit=texture2D(pavingGrain,pavement.xz*.122);
      vec4 patchNoise=texture2D(pavingGrain,pavement.xz*.021);
      float drainage=0.;
      ${street?`
        vec2 lane=vec2(abs(profile.x),profile.y);
        // Two wheel paths per lane. The variable width lets the same
        // pattern follow the centre line of a curved or multi-lane street.
        float width=lane.y/max(1.,floor(lane.y/3.6+.5));
        float lateral=abs(mod(lane.x,width)-.5*width);
        float rut=1.-smoothstep(.06,.31,abs(lateral-.79+.1*(patchNoise.b-.5)));
        float curb=1.-smoothstep(.08,.51,lane.y-lane.x);
        float detail=1.-smoothstep(.07,.42,fwidth(lane.x));
        drainage=detail*(.057*rut+.082*curb);
        diffuseColor.rgb*=1.-detail*(.118*rut+.24*curb);
        float chips=smoothstep(.78,.98,grit.r);
        diffuseColor.rgb*=.91+dot(grit-.5,vec4(.49,.29,.17,.14))+.29*chips+.23*(patchNoise.b-.5);
        diffuseColor.rgb+=vec3(.012,.003,-.006)*(patchNoise.a-.5);
        // Blend Poly Haven CC0 Asphalt 02 scanned PBR + curb AO grime mask
        if(asphaltReady){
          vec2 aUv=pavement.xz*.36;
          vec3 aDiff=texture2D(asphaltColor,aUv).rgb;
          vec3 aPack=texture2D(asphaltFields,aUv).rgb;
          float aFade=1.-smoothstep(.045,.28,length(fwidth(pavement.xz)));
          float grimeAO=mix(.74,1.,smoothstep(.05,.65,lane.y-lane.x));
          diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,aDiff*1.12,.68)*grimeAO,aFade);
          roughnessFactor=mix(roughnessFactor,clamp(aPack.b*.95,.42,.96),aFade*.72);
        }
        vec2 metre=profile.xz;
        vec2 px=max(fwidth(metre),vec2(.002));
        vec3 wear=texture2D(roadWear,(metre+vec2(0.,works.x)+.016*(grit.gb-.5))/vec2(16.,32.)+.5).rgb;
        wear*=detail*smoothstep(.08,.57,patchNoise.a+.22*(patchNoise.g-.5));
        diffuseColor.rgb*=1.-dot(wear,vec3(.78,.56,.29));
        roughnessFactor-=.32*wear.g;
        drainage+=.035*wear.r-.038*wear.g;

        // Integrate narrow lines over a pixel at shallow angles. Break the
        // paint up at exposed aggregate and let new seams cut across it.
        float erosion=.014*(grit.g-.5)+.009*(grit.r-.5)+.026*(patchNoise.g-.5);
        float dash=paintCoverage(mod(metre.y+4.,12.)-6.,2.+erosion,px.y);
        float yellow=paintCoverage(metre.x,.066+erosion,px.x)*dash*step(3.,lane.y);
        float white=paintCoverage(lane.y-lane.x-.46,.07+erosion,px.x)*profile.w;
        float flake=smoothstep(.65,.89,.48*grit.r+.29*grit.g+.23*patchNoise.g);
        float paint=max(yellow,white)*(.77+.22*(grit.g-.5)+.18*(patchNoise.b-.5));
        paint*=1.-min(1.,.91*flake+.87*wear.r+.96*wear.g);
        diffuseColor.rgb=mix(diffuseColor.rgb,white>yellow?vec3(.91,.88,.79):vec3(.99,.74,.29),paint);
        roughnessFactor=mix(roughnessFactor,.61,paint);
        // Project onto the same triangles as the lane markings. The
        // recess collects moisture, the slots drain it away.
        vec3 ironNormal=vec3(0.);
        if(abs(works.y)>0. && detail>.0){
          bool lid=works.y>0.;
          vec2 local=vec2(lid?1.23-lane.x:lane.y-lane.x-.206,metre.y-abs(works.y));
          float dist=lid?length(local)-.385:max(abs(local.x)-.17,abs(local.y)-.354);
          float aa=max(px.x,px.y);
          float edge=dist+.025*(grit.b-.5);
          float repair=1.-smoothstep(.052,.12+aa,edge);
          float inset=1.-smoothstep(.004,.021+aa,edge);
          float ironMask=1.-smoothstep(-aa*.6,aa*.6,dist);
          vec2 uv=clamp(local,vec2(-.45),vec2(.45))*vec2(.5,1.)+vec2(lid?.25:.75,.5);
          vec3 relief=texture2D(ironCast,uv).rgb;
          float pits=smoothstep(.38,.75,.68*grit.g+.32*patchNoise.b);
          float shine=max(0.,relief.r-.48);
          vec3 metal=mix(vec3(.069,.075,.077),vec3(.139,.079,.046),pits);
          metal*=max(.04,.047+1.76*relief.r+.34*shine+.31*(grit.r-.5));
          metal*=1.+dot(relief.gb-.5,vec2(.54,.75));
          float fade=1.-smoothstep(.036,.16,aa);
          ironNormal=vec3((relief.gb-.502)*vec2(-sign(metre.x),1.),ironMask*fade);
          diffuseColor.rgb*=1.-fade*(.29*repair+.46*inset);
          diffuseColor.rgb=mix(diffuseColor.rgb,metal,ironMask*fade);
          roughnessFactor=mix(roughnessFactor,.68-.54*shine,ironMask*fade);
          // The gutter fills before the lane. A grate drains its immediate
          // surroundings first as the shower passes.
          float outlet=lid?0.:exp(-max(dist,0.)*3.2)*(1.-retainedWater);
          drainage+=fade*(.09*repair-.17*ironMask-.26*outlet);
        }
      `:`
        diffuseColor.rgb*=1.+level*(.085*(grit.r-.5)+.12*(patchNoise.a-.5));
        // Blend Poly Haven CC0 concrete_floor_worn_001 scanned PBR + subtle weathering AO
        if(concreteReady){
          vec2 cUv=pavement.xz*.24;
          vec3 cDiff=texture2D(concreteColor,cUv).rgb;
          vec3 cPack=texture2D(concreteFields,cUv).rgb;
          float cFade=1.-smoothstep(.045,.30,length(fwidth(pavement.xz)));
          float cAO=mix(.84,1.,smoothstep(.15,.78,patchNoise.b));
          diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,diffuseColor.rgb*(cDiff/vec3(.42)),.58)*cAO,cFade);
          roughnessFactor=mix(roughnessFactor,clamp(cPack.b*.94,.38,.94),cFade*.62);
        }
      `}
      vec2 ripple=grit.gb-.5;
      float depressions=patchNoise.a*.38+patchNoise.b*.33+grit.a*.22+grit.g*.07;
      float depthBias=.206*(retainedWater-.56);
      float puddle=smoothstep(.506,.658,depressions+drainage+depthBias);
      if(fineDetail&&film>.5){
        vec4 gravel=texture2D(pavingGrain,pavement.xz*.278);
        vec4 stain=texture2D(pavingGrain,pavement.xz*.038+grit.ba*.0015);
        depressions=.41*patchNoise.b+.28*stain.a+.16*stain.b+.11*grit.b+.04*gravel.g;
        puddle=smoothstep(.548,.622,depressions+drainage+depthBias);
        ripple=.58*grit.rg+.28*gravel.rg+.14*stain.gb-.5;
        diffuseColor.rgb*=mix(1.,.82+.45*(gravel.g-.5)+.24*(stain.r-.5),level);
      }
      // Water drains down slopes. Keep the dark film without a deep pool.
      float grade=length(pavementNormal.xz);
      puddle*=1.-.92*smoothstep(.027,.108,grade);
      float wet=film*level*mix(.095+.21*retainedWater,1.,puddle);
      ${street?'':`
        if(libraryPlaza&&surfaceP.y<.3&&jetPower>.0){
          // Overspray around the two long outer lips and the round end.
          vec2 q=vec2(abs(uv.x),uv.y);
          float outside=min(length(vec2(max(q.x-33.,0.),q.y-159.5)),abs(length(q-vec2(0.,159.5))-5.1));
          outside=min(outside,length(vec2(max(q.x-41.,0.),q.y-114.)));
          float splash=1.-smoothstep(.27,1.6+.8*patchNoise.b,outside+.48*(grit.b-.5));
          wet=max(wet,level*splash*(.31+.59*puddle));
        }
      `}
      vec2 impacts=raindropSlope(pavement.xz)*wet*puddle;
      if(fineDetail&&wet>.05&&grade>.012&&precipitation>.01){
        vec2 downhill=pavementNormal.xz/grade;
        vec2 flow=vec2(dot(pavement.xz,vec2(-downhill.y,downhill.x)),dot(pavement.xz,downhill));
        vec2 drift=texture2D(pavingGrain,flow*vec2(.13,.022)-vec2(0.,rainTime*.012)).gb-.5;
        impacts+=downhill*drift.y*smoothstep(.08,.4,drift.x)*precipitation*.23;
      }
      ${street?'impacts*=1.-ironNormal.z;':''}
      ripple+=impacts*2.9;
      diffuseColor.rgb*=1.-wet*.54;
      roughnessFactor=mix(roughnessFactor,.145,wet*.88);
    `).replace('#include <opaque_fragment>',`
      if(wet>.001){
        float facing=clamp(dot(normalize(vViewPosition),normal),.0,1.);
        float glare=(.056+.91*pow(1.-facing,2.2))*(.63+.37*puddle);
        vec3 spec=cloudLight*.19;
        float flatness=(1.-smoothstep(.12,.21,abs(pavement.y-mirrorY)))*(1.-smoothstep(.025,.06,grade));
        if(mirrorValid>.5&&flatness>0.){
          vec4 tile=mirrorVP*vec4(pavement.x,mirrorY,pavement.z,1.);
          vec2 uv=tile.xy/max(.001,tile.w);
          float radius=.002+.024*(1.-puddle);
          vec2 offset=vec2(.37,1.1)*ripple*radius;
          uv+=ripple*vec2(.011,.065)*(1.24-puddle);
          float fade=smoothstep(0.,.04,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
          vec3 gloss=texture2D(pavingImage,uv+offset).rgb*.5;
          gloss+=texture2D(pavingImage,uv+offset+vec2(0.,radius)).rgb*.25;
          gloss+=texture2D(pavingImage,uv+offset-vec2(0.,radius)).rgb*.25;
          spec=mix(spec,gloss*1.14,fade*flatness);
        }
        ${street?`
          // Approximate reflected lamps outside the Yun Lake mirror using
          // the road tangent plane and the two height bands in the lamp map.
          if(fineDetail&&pathPower>.001){
            vec3 ray=reflect(normalize(pavement-cameraPosition),pavementNormal);
            vec2 slope=ray.xz/max(.075,dot(ray,pavementNormal));
            slope*=1.+ripple.y*.24;
            vec2 at=pavement.xz/3072.+.5;
            float high=texture2D(lampField,at+slope*(6.5/3072.)).b;
            float low=texture2D(lampField,at+slope*(1./3072.)).a;
            spec+=pathPower*vec3(1.18,.64,.23)*(high+.38*low)*(1.-mirrorValid*flatness);
          }
        `:''}
        float flash=max(0.,dot(impacts,vec2(.58,.82)))+.28*length(impacts);
        spec+=cloudLight*flash*.46;
        outgoingLight=mix(outgoingLight,spec,wet*min(1.,glare+.42*flash));
      }
      #include <opaque_fragment>`)
    if(street){
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        if(ironNormal.z>0.){
          vec3 face=mat3(viewMatrix)*pavementNormal;
          mat3 laneFrame=getTangentFrame(-vViewPosition,face,metre);
          normal=normalize(mix(normal,laneFrame*vec3(ironNormal.xy*1.2,1.),ironNormal.z*.92));
        }
      `)
      pathLighting(shader,'pavement')
    }
  }
}
finishPaving(stoneFinish,false)
finishPaving(asphalt,true)
