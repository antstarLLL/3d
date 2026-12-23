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
  g.addColorStop(0,'rgba(18,26,14,.82)');g.addColorStop(.42,'rgba(25,30,20,.39)');g.addColorStop(1,'rgba(15,20,15,0)')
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
      if(w.z>42.&&abs(h+5.)<6.&&a.x<46.){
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
      float wash=.65*fall((p.x+40.)*.39)*fall(p.y*.23)*fall(w.y*.39);
      wash+=.49*fall((p.x+43.91)*.63)*fall((p.y-8.1)*.63)*fall(w.y*.63);
      wash+=.42*fall((p.x+38.86)*.52)*fall((p.y-29.)*.076)*fall(w.y*.17);
      wash+=.21*fall((p.y-11.6)*.56)*fall((w.y-7.)*.49)*fall((p.x+12.)*.046);
      return wash;
    }
    return 0.;
  }`
function naturalFinish(material,isSoil=false){
  const previous=material.onBeforeCompile.bind(material),baseKey=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>baseKey+(isSoil?'-field':'-masonry')
  material.onBeforeCompile=(shader,renderer)=>{
    previous(shader,renderer)
    shader.uniforms.grain={value:fineNoise}
    shader.uniforms.contactMask={value:terrainMap}
    shader.vertexShader='varying vec3 surfaceP;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      vec4 place=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        place=instanceMatrix*place;
      #endif
      surfaceP=(modelMatrix*place).xyz;
      #include <project_vertex>`)
    const terrain=`
      vec4 a=texture2D(grain,surfaceP.xz*.023);
      vec4 b=texture2D(grain,surfaceP.xz*.0037);
      vec4 c=texture2D(grain,surfaceP.xz*.116);
      float f=dot(a-.5,vec4(.66,.42,.37,.31))+dot(b-.5,vec4(.14,.23,.22,.27))+(c.x-.5)*.52;
      float ao=texture2D(contactMask,surfaceP.xz*vec2(1.,-1.)/3040.+.5).r;
      diffuseColor.rgb*=clamp(1.+f,.48,1.48)*(.32+.68*ao);
      diffuseColor.rgb+=vec3(.054,.014,-.018)*(b.b-.5);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.25,.105),.28*smoothstep(.63,.97,.5*a.a+.5*b.a));
    `
    const architecture=`
      vec3 n=abs(normalize(cross(dFdx(surfaceP),dFdy(surfaceP))));
      vec2 wall=vec2(surfaceP.x+surfaceP.z,surfaceP.y);
      bool vertical=n.y<.34;
      vec2 uv=vertical?wall:surfaceP.xz;
      bool gymPlaza=!vertical&&surfaceP.x< -925.&&surfaceP.x> -1060.&&surfaceP.z< -283.&&surfaceP.z> -427.&&surfaceP.y<.32;
      if(gymPlaza)uv=mat2(.90602,.42322,-.42322,.90602)*(uv+vec2(973.,357.));
      vec4 a=texture2D(grain,uv*.112);
      vec4 b=texture2D(grain,uv*.024);
      vec3 dc=diffuseColor.rgb;
      float variation=dot(a-.5,vec4(.19,.10,.09,.08))+dot(b-.5,vec4(.09,.06,.057,.052));
      float unit=max(fwidth(uv.x),fwidth(uv.y));
      if(vertical && dc.r>dc.g*1.66 && dc.r>.24){
        vec2 brick=uv/vec2(.43,.194);
        brick.x+=mod(floor(brick.y),2.)*.5;
        vec2 q=abs(fract(brick)-.5);
        float visibility=1.-smoothstep(.045,.31,unit);
        float mortar=smoothstep(.42,.50,max(q.x*.95,q.y));
        variation+=visibility*(mortar*.21+(texture2D(grain,(floor(brick)+.5)/512.).x-.5)*.22);
        variation+=(texture2D(grain,vec2(uv.x*.004,uv.y*.062)).g-.5)*.048;
      }else if(!vertical && dc.r>.4 && dc.g>.32 && dc.b<.83){
        vec2 slab=gymPlaza?vec2(1.2,.6):vec2(2.4,1.2);
        vec2 grid=uv/slab;
        if(gymPlaza)grid.x+=.5*mod(floor(grid.y),2.);
        vec2 r=fract(grid);
        float seam=min(min(r.x,1.-r.x),min(r.y,1.-r.y));
        variation-=(1.-smoothstep(.18,1.12,unit))*(1.-smoothstep(.003,.009+.14*unit,seam))*.34;
        variation+=(texture2D(grain,(floor(grid)+.5)/512.).x-.5)*(gymPlaza?.163:.075);
        variation-=.20*(1.-smoothstep(.002,.014+.05*unit,seam))*(1.-smoothstep(.04,.19,unit));
      }else if(!vertical && dc.g>dc.r*1.4){
        variation+=dot(b-.5,vec4(.29,.14,.12,.08));
      }
      diffuseColor.rgb*=max(.45,1.+variation);
    `
    shader.fragmentShader='varying vec3 surfaceP;\nuniform sampler2D grain,contactMask;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(isSoil?terrain:architecture))
    if(!isSoil){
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
    soil.fillRect(-f.w/2,-f.d/2,f.w,f.d);soil.restore()
  }
  terrainMap.needsUpdate=true
}
naturalFinish(matte)
naturalFinish(masonry)
naturalFinish(stoneFinish)

// A film of water only collects on upward-facing paving. The east district
// shares an elevation with Yun Lake, so both can sample the same mirror.
const rainFilm={value:0},pavingMirror={value:null},mirrorAvailable={value:0}
function finishPaving(m,street){
  const old=m.onBeforeCompile.bind(m),baseKey=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>baseKey+(street?'-asphalt':'-paving')
  m.onBeforeCompile=(shader,renderer)=>{
    old(shader,renderer)
    Object.assign(shader.uniforms,{
      film:rainFilm,mirrorValid:mirrorAvailable,pavingImage:pavingMirror,
      mirrorVP:eastWaterMaterial().uniforms.reflectionMatrix,
      pavingGrain:{value:fineNoise},cloudLight:skyUniform.horizon
    })
    shader.fragmentShader=`
      uniform float film,mirrorValid;
      uniform vec3 cloudLight;
      uniform sampler2D pavingImage,pavingGrain;
      uniform mat4 mirrorVP;
    `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      vec3 pavement=cameraPosition-vec3(dot(viewMatrix[0].xyz,vViewPosition),
        dot(viewMatrix[1].xyz,vViewPosition),dot(viewMatrix[2].xyz,vViewPosition));
      vec3 pavementNormal=normalize(cross(dFdx(pavement),dFdy(pavement)));
      float level=smoothstep(.93,.997,pavementNormal.y);
      vec4 grit=texture2D(pavingGrain,pavement.xz*.122);
      vec4 patchNoise=texture2D(pavingGrain,pavement.xz*.021);
      float depressions=patchNoise.a*.38+patchNoise.b*.33+grit.a*.22+grit.g*.07;
      float puddle=smoothstep(.47,.65,depressions);
      float wet=film*level*(.33+.67*puddle);
      ${street?`
        float chips=smoothstep(.78,.98,grit.r);
        diffuseColor.rgb*=.91+dot(grit-.5,vec4(.49,.29,.17,.14))+.29*chips+.23*(patchNoise.b-.5);
        diffuseColor.rgb+=vec3(.012,.003,-.006)*(patchNoise.a-.5);
      `:`
        diffuseColor.rgb*=1.+level*(.085*(grit.r-.5)+.12*(patchNoise.a-.5));
      `}
      diffuseColor.rgb*=1.-wet*.54;
      roughnessFactor=mix(roughnessFactor,.145,wet*.88);
    `).replace('#include <opaque_fragment>',`
      if(wet>.001){
        float facing=clamp(dot(normalize(vViewPosition),normal),.0,1.);
        float glare=.045+.67*pow(1.-facing,3.3);
        vec3 spec=cloudLight*.19;
        if(mirrorValid>.5&&abs(pavement.y-.18)<.21){
          vec4 tile=mirrorVP*vec4(pavement.x,.18,pavement.z,1.);
          vec2 uv=tile.xy/max(.001,tile.w);
          float radius=.001+.012*(1.-puddle);
          vec2 offset=vec2(.37,1.1)*(grit.gb-.5)*radius;
          float fade=smoothstep(0.,.04,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
          vec3 gloss=texture2D(pavingImage,uv+offset).rgb*.5;
          gloss+=texture2D(pavingImage,uv+offset+vec2(0.,radius)).rgb*.25;
          gloss+=texture2D(pavingImage,uv+offset-vec2(0.,radius)).rgb*.25;
          spec=mix(spec,gloss,fade);
        }
        outgoingLight=mix(outgoingLight,spec,wet*glare);
      }
      #include <opaque_fragment>`)
  }
}
finishPaving(stoneFinish,false)
finishPaving(asphalt,true)
