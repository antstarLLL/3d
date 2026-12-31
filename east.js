// Long axis of the pool, training hall and courts follows Xingyuan Road.
// Pool envelope from the scheme, roof from overhead imagery and deck from
// trial-opening photos. The gym follows construction and completion photos.
const redClay=0xb25b39,shadowClay=0x8b4028,zinc=0x667786,steel=0x30454f
const poolGlass=new T.MeshPhongMaterial({
  color:0x6495a5,emissive:0x182c3a,transparent:true,opacity:.41,depthWrite:false,
  side:T.DoubleSide,specular:0xb4d3ef,shininess:31
})
const solar=new T.MeshPhongMaterial({color:0xe0ecff,specular:0x273947,shininess:34})
function poolRoof(z){return 18.72-.00264*(z+29)**2}
// The equipment terrace occupies the short flat end of the roof. The dark
// collector bank and two groups of fan housings are visible from above.
function poolTerrace(){
  const y=17.92
  box(0xb8b3a6,0,y-.15,-40.5,43,.3,18,0,stoneFinish)
  box(zinc,0,y+.05,-31.62,43,.31,.46,0,casing)
  for(const s of sides){
    box(redClay,s*21.4,y+.31,-40.5,.38,.89,18.2,0,masonry)
    box(0xc3bbb1,s*21.4,y+.77,-40.5,.47,.08,18.23,0,stoneFinish)
  }
  box(redClay,0,y+.22,-49.35,43.1,.58,.55,0,masonry)
  box(0xd0c7b9,0,y+.55,-49.35,43.3,.11,.63,0,stoneFinish)
  for(let row=0;row<6;row++){
    const z=-47+row*2.55
    box(steel,-11.2,y+.33,z,16.35,.18,1.59,0,casing)
    for(let i=0;i<8;i++)
      part('box',0x324255,-18.34+2.04*i,y+.77,z,1.98,.104,2.36,0,solar,.23)
    for(const s of sides)box(zinc,-11.2,y+.69+s*.26,z-s*1.16,16.38,.083,.08,0,casing)
  }
  for(const x of [5.9,14.83]){
    box(zinc,x,y+.15,-36.21,6.77,.28,5.77)
    box(0xd5d3c7,x,y+.77,-36.21,6.47,1.08,5.56,0,casing)
    for(let i=-1;i<=1;i++)for(const s of sides){
      const u=x+i*2.08,v=-36.21+s*1.34
      disc(0x444d50,u,y+1.34,v,.84,.08)
      post(0xb3b6b4,u,y+1.42,v,.176,.13)
      for(let j=-2;j<=2;j++)
        box(0x9ca4a3,u+j*.265,y+1.4,v,.039,.052,1.57-abs(j)*.18)
    }
    for(let j=0;j<5;j++)box(0x77827f,x,y+.41+.17*j,-39.02,6.1,.063,.1)
    box(0xaaa69d,x,y+.42,-42,1.26,.77,5.97,0,casing)
  }
  box(0xa4a4a1,10.34,y+.42,-45,10.15,.77,1.35,0,casing)
}
function aquaticCentre(){
  frame(-1058,-107,eastAngle,()=>{
    mark(0,0,43.6,98)
    box(0xbfb9ac,0,.11,0,52,.31,107)
    box(0xbab39f,4,.23,-54,46,.23,10)
    // Recessed water, lane floats and start blocks are visible through the glazing.
    box(0xe3dbca,0,.5,0,42.5,.64,93)
    swimmingInterior()
    box(redClay,0,8.95,-40.7,43,17.5,16.42,0,masonry)
    box(0xd3c29e,0,1,-40.8,43.31,1.76,16.59)
    frame(0,-49,PI,()=>{
      for(let j=-5;j<=5;j++)windowPane(j*3.16,12.3,0,1.33,1.85,1)
      box(shadowClay,5,3.29,.8,27,6.17,2,0,masonry)
      box(plaster,5,6.41,1.3,27.7,.4,3.8)
      for(let i=-1;i<=1;i++){
        const x=8+4.57*i
        windowPane(x,2.57,1.92,3.5,4.35,1)
        arch(x,4.07,2.18,1.69,.28,.47)
      }
      sign('游泳馆',-2.1,3.67,1.97,7.34,2.35,'#ffe9bf')
    })
    for(const s of sides){
      frame(s*21.55,0,s*PI/2,()=>{
        for(let k=0;k<4;k++)windowPane(s*(36+k*2.75),12.21,0,1.07,1.57,1)
        windowPane(s*40.6,3.31,0,9.44,5.11,1)
        for(let j=-3;j<=3;j++)box(steel,s*40.6+j*1.57,3.31,.19,.115,5.17,.12)
        box(steel,s*40.6,4.32,.22,9.48,.115,.19)
        box(steel,s*40.6,6.03,.55,10.54,.24,1.34)
        sign('云南大学游泳馆',s*40.56,8.86,.15,13.9,1.87,'#f9e6ba')
      })
      for(let j=0;j<=13;j++){
        const z=-32+j*5.93,h=poolRoof(z)-2.3
        if(h<=1)continue
        box(steel,s*21.54,(h+.43)/2,z,.61,h-.31,.49)
        box(0xbab6a6,s*21.91,(h+.41)/2,z,.17,h-.26,.18)
        if(j===13)break
        const h2=max(1,poolRoof(z+5.93)-2.26)
        const a=[s*21.5,.51,z],b=[s*21.5,.51,z+5.93]
        const c=[s*21.5,h2,z+5.93],d=[s*21.5,h,z]
        const pos=[a,b,c,c,d,a].flatMap(([x,y,z])=>{
          const [u,v]=world(x,z);return [u,y,v]
        })
        glassFaces.push(...pos)
        for(let k=0;k<3;k++){
          const zz=z+k*1.976,hh=poolRoof(zz)-2.3
          box(zinc,s*21.62,(hh+.53)/2,zz,.11,hh-.49,.095)
        }
        for(let k=1.15;k<h;k+=1.46){
          const t=k>h2?(h-k)/(h-h2):1
          box(k>4&&k<6?steel:zinc,s*21.68,k,z+t*2.965,.17,.092,t*5.93)
        }
        beam(steel,[s*21,1,z],[s*21,h,z],.45)
        if(s>0){
          beam(0x9ba6a5,[-21,h-.54,z],[21,h-.54,z],.28,.36)
          beam(0x788387,[-21,h-.4,z],[0,h-1.66,z],.15)
          beam(0x788387,[21,h-.4,z],[0,h-1.66,z],.15)
        }
      }
    }
    poolTerrace()
    for(let j=12;j<66;j++){
      const z=-49.5+j*1.5,b=z+1.5,h=poolRoof(z),k=poolRoof(b)
      const avg=(h+k)*.5,tilt=-Math.atan2(k-h,1.5)
      const length=hypot(1.5,k-h)
      part('box',0x667278,0,avg-.89,z+.75,43.26,.55,length+.04,0,casing,tilt)
      if(j>=13&&j<59){
        for(const s of sides){
          part('box',j<36?0x354657:0x314152,s*9.92,avg-.555,z+.75,19.74,.15,length+.01,0,solar,tilt)
          beam(0xb6bcb7,[s*19.89,h-.46,z],[s*19.89,k-.46,b],.17,.16)
        }
        if(j===13||j===36)box(0xb8bcb5,0,h-.45,z,39.94,.12,.26,0,casing)
        if(j===58)box(0xb8bcb5,0,k-.45,b,39.94,.12,.26,0,casing)
      }
      for(const s of sides){
        beam(redClay,[s*21.68,h-1.1,z],[s*21.68,k-1.1,b],.98,2.38)
        beam(0xcc714a,[s*21.68,h+.06,z],[s*21.68,k+.06,b],1.04,.21)
        if(j%3===0)box(0x713e30,s*22.19,h-1.05,z,.04,2.24,.043)
      }
      if(j%4===0)box(0x687683,0,h-.45,z,43,.085,.075)
      for(let i=-5;i<=5;i++)beam(zinc,[i*3.8,h-.46,z],[i*3.8,k-.46,b],.042,.052)
    }
    for(let j=0;j<10;j++)box(shadowClay,0,1.25+j*.53,46.25-j*.74,42,.55,1.1)
    for(const z of [-24,-16,-6,7,16,21])pedestrian(24.2,.28,z,z*.26)
    for(let j=0;j<20;j++){
      const z=-22+j*1.85,x=26.61
      if(!nearWater(...world(x,z))&&j%7<5)hedge(x,.12,z,.94)
    }
    for(const z of [-22.2,-13.1,-2.4,9.4]){
      for(const s of sides)box(iron,25,.51,z+s*.91,.61,.42,.096)
      for(let j=0;j<4;j++)box(0x865334,24.73+j*.17,.76,z,.156,.098,2.63)
    }
    for(let j=-4;j<=4;j++){
      lamp(j*5.25,.27,-55)
      if(j%2)pedestrian(j*4.77,.39,-52,range(0,TAU))
    }
  })
}
const glassFaces=[]
// Staggered facing brick. Calculate joints in the local wall plane to keep the
// courses straight around the corners and extrude a shallow bevel in the normal.
const gymLight={value:0}
const gymBrick=new T.MeshStandardMaterial({roughness:.89,metalness:0})
const gymRoof=new T.MeshStandardMaterial({roughness:.57,metalness:.15})
const gymTrim=new T.MeshStandardMaterial({roughness:.42,metalness:.38})
for(const m of [gymBrick,gymTrim,gymRoof])m.userData.castShadow=true
gymBrick.onBeforeCompile=shader=>{
  cloudLighting(shader,'realP','relief.w')
  shader.uniforms.accentLight=facadeLight
  brickFinish.bind(shader)
  shader.vertexShader='varying vec3 realP;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    realP=transformed;
    #ifdef USE_INSTANCING
      realP=(instanceMatrix*vec4(realP,1.)).xyz;
    #endif
    realP=(modelMatrix*vec4(realP,1.)).xyz;
    #include <project_vertex>`)
  shader.fragmentShader=brickRelief+'varying vec3 realP; uniform float accentLight;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=mat2(.90602,.42322,-.42322,.90602)*(realP.xz+vec2(973.,357.));
      vec3 worldNorm=inverseTransformDirection(normalize(vNormal),viewMatrix);
      vec2 wallNorm=mat2(.90602,.42322,-.42322,.90602)*worldNorm.xz;
      vec2 wall=vec2(dot(p,vec2(wallNorm.y,-wallNorm.x)),realP.y);
      vec2 tile=wall/vec2(.43,.19);
      vec4 relief=vec4(0.,0.,1.,1.);
      float age=1.;
      // Rain streaks start below the coping. Variation follows the joints
      // and fades before a wall is too far away to resolve individual bricks.
      vec4 run=texture2D(wallNoise,vec2(tile.x*.024,tile.y*.0014));
      float drip=smoothstep(.42,.82,run.g*.48+run.b*.52);
      float damp=exp(-abs(realP.y-1.)*.72);
      float edgeWash=exp(-abs(realP.y-21.88)*.47);
      if(abs(worldNorm.y)<.34){
        relief=firedBrick(diffuseColor.rgb,wall,vec2(.322,.112),worldNorm,normalize(cameraPosition-realP),edgeWash+damp);
        brickFoot(diffuseColor.rgb,wall,realP.y-1.037);
      }
      age*=1.-drip*(.09*edgeWash+.11*damp+.042);
      vec4 worn=texture2D(wallNoise,vec2(tile.x*.0019,tile.y*.0037));
      float patina=.55*worn.b+.45*worn.a;
      age*=.89+.49*(patina-.5);
      age*=1.-.25*drip*exp(-realP.y*.24);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.133,.086),.16*patina);
      diffuseColor.rgb*=age;
      float ao=1.-.26*exp(-abs(realP.y-21.85)*2.3)-.32*exp(-realP.y*1.3);
      float side=abs(p.y);
      float reveal=min(abs(side-14.),abs(side-44.));
      float recessed=1.-smoothstep(0.,1.2,abs(abs(p.x)-37.));
      float behind=1.-smoothstep(0.,1.7,reveal);
      ao*=1.-.24*(1.-max(recessed,behind));
      float faceX=abs(p.x);
      float bayDist=abs(abs(side-29.)-3.9)-3.23;
      float jamb=exp(-max(bayDist,0.)*2.6)*recessed*smoothstep(14.,15.,side);
      ao*=1.-.29*jamb*(1.-smoothstep(19.6,20.5,realP.y));
      float corner=exp(-abs(side-14.)*.5)*smoothstep(12.,23.,faceX);
      ao*=1.-.21*corner*recessed;
      float inset=1.-smoothstep(7.35,7.8,side);
      ao*=1.-inset*(.37*exp(-abs(realP.y-5.3)*1.35)+.32*exp(-abs(realP.y-12.72)*2.6));
      diffuseColor.rgb*=ao;
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      normal=reliefNormal(normal,worldNorm,relief.xy);
      roughnessFactor=clamp(roughnessFactor*relief.z,.12,1.);
    `).replace('#include <opaque_fragment>',`
      float span=abs(p.y);
      float radius=1.05+.37*realP.y;
      float lamps=exp(-pow(abs(span-18.2)/radius,2.))+exp(-pow(abs(span-40.1)/radius,2.));
      float front=smoothstep(32.,36.8,-p.x);
      float light=lamps*exp(-realP.y*.111)*smoothstep(.1,1.65,realP.y);
      float portal=(1.-smoothstep(6.2,8.15,span))*smoothstep(28.,37.,-p.x);
      float door=portal*(.22*exp(-abs(realP.y-5.48)*1.31)+.16*exp(-abs(realP.y-12.37)*1.32));
      float courtFace=1.-smoothstep(.12,1.45,abs(span-14.));
      float galleryLight=.19+.12*cos((p.x+3.98)*.977);
      float sideLight=courtFace*galleryLight*(exp(-abs(realP.y-6.5)*.41)+exp(-abs(realP.y-12.42)*.5));
      outgoingLight+=accentLight*(diffuseColor.rgb+vec3(.068,.10,.08))*vec3(2.07,1.15,.39)*
        (1.38*light*front+door+sideLight);
      #include <opaque_fragment>`)
}
// Use the same grain scale on each repeated facade module.
CampusRender.finishSurface(gymBrick,'masonry',1.28,.42)
CampusRender.finishSurface(gymTrim,'metal',1.22,.15)
gymRoof.onBeforeCompile=shader=>{
  cloudLighting(shader)
  shader.uniforms.roofGrain={value:fineNoise}
  shader.vertexShader='varying vec2 deck;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    vec3 realP=transformed;
    #ifdef USE_INSTANCING
      realP=(instanceMatrix*vec4(realP,1.)).xyz;
    #endif
    realP=(modelMatrix*vec4(realP,1.)).xyz;
    deck=mat2(.90602,.42322,-.42322,.90602)*(realP.xz+vec2(973.,357.));
    #include <project_vertex>`)
  shader.fragmentShader='varying vec2 deck; uniform sampler2D roofGrain;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`
      #include <color_fragment>
      // Filter the narrow ribs over the pixel footprint at high orbit heights.
      float panel=deck.x/.7;
      float fw=max(.004,fwidth(panel));
      float folded=abs(fract(panel+.5)-.5);
      float fixedSeam=1.-step(.1,mod(floor(panel+.5),5.));
      float seam=1.-smoothstep(.006,.029+.043*fixedSeam+fw*.56,folded);
      float resolve=1.-smoothstep(.24,1.15,fw);
      float runoff=texture2D(roofGrain,vec2(panel*.021,deck.y*.004)).b;
      float salt=texture2D(roofGrain,vec2((floor(panel)+.5)/512.,.4)).r;
      float rim=min(abs(abs(deck.y)-44.),abs(abs(deck.x)-37.));
      float innerEdge=abs(abs(deck.y)-14.);
      float occlusion=1.-.19*exp(-rim*2.)-.14*exp(-innerEdge*2.3)*(1.-smoothstep(11.8,13.,deck.x));
      diffuseColor.rgb*=occlusion*(.92+.18*(salt-.5)+.24*(runoff-.5)-resolve*(.24+.17*fixedSeam)*seam);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+.16*(runoff-.5)+.065*seam,.38,.81);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      float flute=resolve*(.051*sin(panel*6.283)+(.39+.22*fixedSeam)*seam*sign(fract(panel+.5)-.5));
      normal=normalize(normal+flute*mat3(viewMatrix)*vec3(.906,0.,-.423));
    `)
}
CampusRender.finishSurface(gymRoof,'metal',2.3,.11)
const gymGlass=new T.MeshStandardMaterial({color:0x405662,metalness:.42,roughness:.165,envMapIntensity:.62})
// Match the unit plane's positions and UVs so the arched lights can share its glazing shader.
{
  const glass=new T.BufferGeometry(),positions=[0,-.5,0],uvs=[.5,0],indices=[]
  for(let i=0;i<=20;i++){
    const a=i*PI/20,x=.5*cos(a),y=sin(a)
    positions.push(x,y-.5,0);uvs.push(x+.5,y)
    if(i>0)indices.push(0,i,i+1)
  }
  glass.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  glass.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  glass.setIndex(indices);glass.computeVertexNormals()
  forms.gymArchGlass=glass
}
function gymPane(x,y,z,w,h,shape='plane'){
  part(shape,0xdce8eb,x,y,z,w,h,1,0,gymGlass)
}
// East gym. The 2024 completion photograph shows recessed bays behind
// a straight parapet. The arches sit inside the masonry, below the roof.
function gymInscription(){
  const ink=texture(448,2048,c=>{
    c.textAlign='center';c.textBaseline='middle'
    c.shadowColor='#1a2029';c.shadowOffsetX=5;c.shadowOffsetY=9;c.shadowBlur=7
    c.fillStyle='#e2e3dd'
    const lettering=(words,x,y,step,size)=>{
      c.font='bold '+size+'px "STKaiti","KaiTi","AR PL UKai CN","Noto Serif CJK SC",serif'
      Array.from(words).forEach((ch,j)=>c.fillText(ch,x,y+j*step))
    }
    lettering('雲南大學體育場',298,145,279,214)
    lettering('熊慶來題',76,711,201,121)
    c.fillStyle='#99332b';c.fillRect(38,1450,80,104)
  })
  const text=new T.Mesh(new T.PlaneGeometry(2.81,12.8),new T.MeshBasicMaterial({
    map:ink,transparent:true,depthWrite:false,alphaTest:.08,color:0xc9c9c3
  }))
  const [u,v]=world(33.12,44.12)
  text.position.set(u,12.26,v);text.rotation.y=angle
  scene.add(text)
  hallModel.signs.push(text)
}
// Local +X leads from the entrance to the drive behind the gym.
function gymPoint(u,v){
  return [-973+u*cos(eastAngle)+v*sin(eastAngle),-357+v*cos(eastAngle)-u*sin(eastAngle)]
}
function gymLocal(x,z){
  const dx=x+973,dz=z+357
  return [dx*cos(eastAngle)-dz*sin(eastAngle),dx*sin(eastAngle)+dz*cos(eastAngle)]
}
function gymApproach(x,z){
  if(abs(x+973)>80||abs(z+357)>65)return false
  const [u,v]=gymLocal(x,z)
  return u> -73&&u<51&&abs(v)<16.7
}
// The paving sits below the generic allowance for the surrounding courts.
function gymPaving(x,z,base){
  if(abs(x+973)>80||abs(z+357)>65)return null
  const [u,v]=gymLocal(x,z)
  if(abs(v)>=14||u< -57.75||u>51)return null
  if(u>=-41.94&&u<38.5)return max(base,u< -36.84 ? .233 : .223)
  if(u>=38.5&&u<48.51)return max(base,.155)
  if(u>=-57.75&&u< -41.94&&abs(abs(v)-10.58)<2.74)return max(base,.16)
  return base
}
function gymnasium(){
  const clay=0xad5e4a,trim=0x404851,buff=0xd4bb87,glassFrame=0x253641
  const box=(color,x,y,z,w,h,d,a=0,material=matte)=>{
    if(color===clay)material=gymBrick
    if(color===trim)material=gymTrim
    if(color===0xeeede6||color===0xf1f1ed)material=gymRoof
    if(color===buff||color===0xc7baa7||color===0xbcb6a7||color===0xb9b3a3)material=stoneFinish
    part('box',color,x,y,z,w,h,d,a,material)
  }
  function stoneArch(y,r){
    const outer=r+.42,sections=16
    for(let j=0;j<sections;j++){
      const start=j*PI/sections,end=(j+1)*PI/sections
      const a=start+(j===0?0:.0025),b=end-(j===sections-1?0:.0025)
      const point=(angle,radius,z)=>[radius*cos(angle),y+radius*sin(angle),z]
      const innerA=point(a,r+.026,.235),outerA=point(a,outer-.023,.235)
      const innerB=point(b,r+.026,.235),outerB=point(b,outer-.023,.235)
      const throatA=point(a,r,.193),throatB=point(b,r,.193)
      const rimA=point(a,outer,.198),rimB=point(b,outer,.198)
      const backInnerA=point(a,r,-.615),backInnerB=point(b,r,-.615)
      const backOuterA=point(a,outer,-.615),backOuterB=point(b,outer,-.615)
      const tone=j%5===2?0xcbb17f:buff
      quad(tone,innerA,outerA,outerB,innerB)
      quad(0xc2aa7c,throatA,innerA,innerB,throatB)
      quad(0xd8c195,outerA,rimA,rimB,outerB)
      quad(0xb79a69,backInnerA,throatA,throatB,backInnerB)
      quad(0xbca478,rimA,backOuterA,backOuterB,rimB)
      quad(0xb99d70,innerA,backInnerA,backOuterA,outerA)
      quad(0xb99d70,outerB,backOuterB,backInnerB,innerB)
      quad(0xa78e67,point(start,r,.166),point(start,outer,.166),point(end,outer,.166),point(end,r,.166))
    }
  }
  // One deeply set window module. Only alternate bays on the long face
  // have ochre surrounds. Both bays on the end walls have them.
  function bay(x,arched,blind=false){
    frame(x,0,0,()=>{
      box(0x4d4540,0,11,-.83,6.58,19.6,.24)
      box(0x453d3b,0,19.01,-.64,6.56,2.64,.18)
      for(let i=0;i<8;i++)part('box',0x595958,0,18.13+.31*i,-.49,6.42,.078,.285,0,gymTrim,.22)
      for(const side of sides)box(trim,side*3.19,19.22,-.46,.09,2.56,.29)
      for(const sign of sides)box(0x60372d,sign*2.89,10.36,-.52,.28,18.62,.63)
      const w=arched?3.86:4.53
      for(const level of [3.53,arched?11.895:11.76]){
        const h=level<6?4.61:arched?9.07:8.8
        box(glassFrame,0,level,-.57,w+.23,h+.19,.35)
        const clerestory=blind&&level>6
        for(const k of sides)gymPane(k*w/4,clerestory?15.52:level,-.306,w/2-.092,clerestory?1.82:h)
        for(const f of [-.5,-.25,0,.25,.5])box(trim,f*w,level,-.27,.075,h+.15,.14)
        for(let j=1;j<=3;j++)box(trim,0,level-h/2+j*h/4,-.25,w,.085,.17)
        // Narrow glazing rebates catch the light separately from the deep jamb.
        for(const side of sides){
          box(trim,side*(w/2+.055),level,-.19,.055,h,.12)
          box(0x727b7a,side*(w/2+.085),level,-.115,.025,h,.035)
        }
        box(trim,0,level-h/2-.045,-.13,w+.2,.09,.5)
      }
      for(const side of sides){
        const jamb=side*(w/2+.23)
        for(const [base,top,courses,width] of [[.965,6.035,3,.42],[6.835,16.645,5,.44]]){
          if(!arched){
            box(trim,jamb,(base+top)/2,-.34,width,top-base,.78)
            continue
          }
          const course=(top-base)/courses
          box(0xa5885f,jamb,(base+top)/2,-.41,width-.035,top-base,.82,0,stoneFinish)
          for(let j=0;j<courses;j++){
            const color=j===2?0xceb480:buff
            box(color,jamb,base+(j+.5)*course,-.34,width,course-.029,.78,0,stoneFinish)
          }
        }
      }
      box(arched?buff:trim,0,6.46,-.33,w+.78,1.36,.61)
      for(const y of [1.08,4.12,5.93,7.15]){
        box(trim,0,y,-.16,5.63,.18,1.05)
        box(0x6f7677,0,y+.075,.32,5.65,.076,.12)
      }
      if(arched){
        const r=1.96
        gymPane(0,16.43+r*.5,-.306,r*2,r,'gymArchGlass')
        stoneArch(16.43,r)
        arch(0,16.43,.255,1.83,.084,.13,trim)
        for(let j=0;j<24;j++){
          const a=j*PI/12,b=(j+1)*PI/12
          beam(0x778284,[1.49*cos(a),16.18+1.49*sin(a),.03],[1.49*cos(b),16.18+1.49*sin(b),.03],.083)
        }
        for(const u of [-1,1])box(buff,u*2.74,16.4,-.18,1.31,.28,.72)
        box(trim,0,16.63,-.02,.11,3.45,.15)
        box(trim,0,16.38,-.01,3.84,.12,.12)
        if(blind){
          // The cast-stone infill is set behind the pilasters, with open shadow joints between courses.
          box(0x76634d,0,10.95,-.105,3.9,7.38,.19)
          const joints=[7.28,9.14,10.98,12.8,14.62]
          const panels=[0xb7a082,0xbeaa8e,0xb5a086,0xc3ad8b]
          for(let j=0;j<panels.length;j++){
            const base=joints[j],top=joints[j+1]
            box(panels[j],0,(base+top)*.5,.033,3.55,top-base-.074,.15,0,stoneFinish)
            box(0xc9b499,0,top-.065,.101,3.55,.058,.055,0,stoneFinish)
          }
          for(const side of sides){
            box(0xb79d75,side*1.86,10.95,.107,.1,7.36,.21,0,stoneFinish)
            box(0x464944,side*2.73,10.96,-.49,.64,6.98,.21)
            for(const y of [8.29,10.11,12.04,14])box(trim,side*2.73,y,-.33,.68,.058,.09)
          }
          box(0xc0a887,0,7.33,.13,3.89,.13,.23,0,stoneFinish)
          box(0xcbb695,0,14.61,.16,3.9,.14,.27,0,stoneFinish)
        }
      }else{
        box(trim,0,16.52,-.12,5.61,.23,.94)
        box(trim,0,10.55,-.16,5.56,.21,.98)
      }
    })
  }
  function facade(span,n,ends=false){
    // Continuous brick piers return into each deep reveal.
    const spacing=ends?7.8:7.06, opening=ends?6.46:5.91
    const edge=(span-(n-1)*spacing-opening)/2
    const jointInset=ends?2.16:.71
    for(const s of sides){
      const joint=s*(span/2-jointInset),gap=.05
      box(clay,s*(span/2-jointInset/2+gap/4),11.1075,-.63,jointInset-gap/2,22.175,1.26)
      box(clay,s*(span/2-(edge+jointInset)/2-gap/4),11.1075,-.63,edge-jointInset-gap/2,22.175,1.26)
      box(0x65564d,joint,11.45,-.045,gap+.013,21.09,.037)
    }
    // Continue the movement joints through the facing brick below the coping.
    box(clay,0,20.91,-.63,span-2*edge,2.57,1.26)
    box(0x9b8b7c,0,.49,-.6,span,1,1.23)
    box(0xbcb4a6,0,.91,.035,span,.12,.2)
    // Thin flashing below the parapet and the recessed bay heads.
    box(trim,0,22.05,.025,span,.075,.14)
    box(0x666e71,0,22.29,.294,span,.042,.1,0,gymTrim)
    box(0x393f42,0,21.884,.116,span,.068,.236,0,gymTrim)
    box(0x798083,0,21.844,.205,span,.035,.101,0,gymTrim)
    box(0x53473d,0,1.021,.037,span,.032,.054)
    const blocks=Math.round(span/1.46),block=span/blocks
    for(let j=0;j<blocks;j++){
      const x=(j+.5-blocks/2)*block
      box(j%7===3?0xb2a495:0xb9ac9c,x,.479,.028,block-.036,.757,.09,0,stoneFinish)
    }
    if(!ends&&span>70){
      for(const side of sides){
        const px=side*35.76
        part('post',0x625b54,px,11.64,.24,.105,20.61,.105,0,gymTrim)
        for(let y=1.8;y<21;y+=3.2)box(0x53514d,px,y,.17,.26,.086,.37)
        box(0x695c50,px,21.69,.23,.45,.56,.43)
        box(0x665f56,px,1.19,.26,.31,.32,.6)
      }
    }
    for(let k=0;k<n;k++){
      const x=(k-(n-1)/2)*spacing
      if(k<n-1)box(clay,x+spacing*.5,10.25,-.59,spacing-opening,19.84,1.18)
      bay(x,ends||k%2===0,ends)
    }
  }
  function galleryRail(x,z,angle,y,length){
    frame(x,z,angle,()=>{
      box(trim,0,y+1.17,0,length,.092,.13)
      box(0x858d8f,0,y+1.225,0,length,.025,.106,0,gymTrim)
      box(trim,0,y+.37,0,length,.064,.08)
      const intervals=Math.ceil(length/1.15)
      for(let j=0;j<=intervals;j++){
        const pos=(j/intervals-.5)*(length-.12)
        const support=j===intervals||j%3===0
        box(trim,pos,y+.713,0,support?.096:.052,support?.966:.86,support?.102:.051)
        if(support)box(0x62696a,pos,y+.247,0,.166,.054,.18,0,gymTrim)
      }
    })
  }
  hallModel.begin()
  frame(-973,-357,eastAngle,()=>{
    box(0xbcb6a7,0,.05,0,77,.31,91)
    // Each wing has its own complete inner facade beside the open galleries.
    for(const side of sides){
      const z=side*29
      mark(0,z,74,30)
      box(clay,0,11.08,z,71.62,21.91,27.58)
      frame(0,z+15*side,side>0?0:PI,()=>facade(74,9))
      frame(-37,z,-PI/2,()=>facade(30,2,true))
      frame(37,z,PI/2,()=>facade(30,2,true))
      frame(0,z-15*side,side>0?PI:0,()=>facade(74,9))
      // Low pitched standing-seam trays drain from the ridge to folded eaves.
      box(trim,0,22.14,z,74.62,.54,30.57)
      box(0x5a6165,0,21.94,z,74.7,.09,30.63,0,gymTrim)
      for(const s of sides){
        const trayCenter=z+s*7.5,fall=s*.012
        part('box',0xe2e3df,0,22.484,trayCenter,74.11,.2,15.12,0,gymRoof,fall)
        box(0x50595d,0,22.423,z+s*15.161,74.45,.153,.285,0,gymTrim)
        box(0x666d71,0,22.477,z+s*15.276,74.45,.145,.058,0,gymTrim)
        box(0xa7adae,0,22.549,z+s*15.11,74.45,.035,.24,0,gymTrim)
        for(let x=-35;x<=35;x+=3.5){
          part('box',0xb6bbba,x,22.592,trayCenter,.061,.066,14.88,0,gymTrim,fall)
          box(0x394145,x,22.456,z+s*15.312,.028,.106,.025,0,gymTrim)
        }
        for(const end of sides)part('box',0x939a9d,end*37.04,22.512,trayCenter,.18,.17,15.14,0,gymTrim,fall)
      }
      box(0xc0c4c3,0,22.671,z,74.13,.083,.4,0,gymTrim)
    }
    frame(0,0,PI,gymInscription)
    for(const x of [-34.38,-33.58,-32.78]){
      box(trim,x,4.23,-44.08,.46,1.84,.22)
      for(let j=0;j<7;j++)box(0x78888a,x,3.51+.229*j,-44.22,.44,.063,.09)
    }
    // The photos show the roof and the high, glazed link. Leave the ground
    // level open beneath it. Its pier spacing and clearance are estimates.
    box(clay,24.8,17.48,0,24.4,9.24,28)
    box(trim,24.93,22.14,0,24.76,.54,28.28)
    box(0xf1f1ed,24.88,22.45,0,24.36,.15,27.91)
    for(let x=14;x<36;x+=3.5)box(0xb6bbba,x,22.529,0,.059,.064,27.81,0,gymTrim)
    for(const x of [12.69,37.04])box(0xa3a9a9,x,22.507,0,.23,.13,28.2,0,gymTrim)
    frame(12.56,0,-PI/2,()=>{
      for(const x of [-8.16,8.16])box(clay,x,16.6,.44,1.35,8.6,1)
      box(trim,0,17.3,.52,14.92,4.18,.97)
      for(let j=-4;j<=4;j++)gymPane(j*1.6,16.8,1.05,1.47,2.77)
      box(0x9f9d97,0,15.22,1.1,15.04,.31,1.35)
      for(const x of [-11.34,11.34])box(0x813d2b,x,17.5,.34,4.85,.36,.42)
    })
    frame(37,0,PI/2,()=>{
      for(let j=-4;j<=4;j++){
        const x=j*2.49
        box(trim,x,16.81,.04,1.84,3.86,.23)
        gymPane(x,16.81,.17,1.58,3.54)
        box(trim,x,17.68,.21,1.69,.089,.18)
        box(0xbcb6a7,x,14.99,.22,1.97,.14,.62)
      }
      for(const h of [12.85,19.3])box(trim,0,h,.18,27.85,.27,.63)
    })
    // Open to the sky between the two cross galleries. Keep the floor at
    // grade and register just the column bases as obstacles.
    box(0xc7baa7,0,.207,0,74.9,.032,27.94)
    for(const s of sides){
      box(0x837e73,0,.222,s*9.54,74.88,.018,.32,0,stoneFinish)
      for(let i=0;i<4;i++){
        const x=-23.1+i*8.12
        box(0x4a4f50,x,.226,s*9.19,8.08,.018,.18,0,gymTrim)
        for(const d of sides)box(0x7b827e,x,.237,s*9.19+d*.08,8.08,.015,.025,0,gymTrim)
      }
    }
    for(let floor=0;floor<2;floor++){
      const h=6.79+floor*5.92
      // The upper room rests on the rear gallery, not on a ground-floor wall.
      box(0xb6b1a6,24.69,h,0,24.78,.47,27.94,0,stoneFinish)
      box(trim,24.69,h-.31,0,24.8,.22,27.96)
      for(let j=0;j<4;j++){
        const x=12.1+j*8.12
        box(trim,x,h-.54,0,.58,.67,27.96)
        for(const s of sides){
          const z=s*10.41
          if(j){
            box(trim,x,h-3.06,z,.74,5.99,.74)
            box(0x646c6e,x,h-.82,z,.94,.21,.94,0,gymTrim)
            if(!floor){
              mark(x,z,.96,.96)
              box(0x99958c,x,.51,z,.96,.59,.96,0,stoneFinish)
            }
          }
          if(j<3){
            box(trim,x+4.06,h-.52,z,8.12,.35,.51)
            box(0x717778,x+4.06,h-.46,s*6.8,1.69,.11,.41,0,gymTrim)
            box(ivory,x+4.06,h-.53,s*6.8,1.53,.038,.32,0,lightMat)
          }
        }
      }
      if(!floor)galleryRail(36.94,0,PI/2,h,27.78)
      for(const s of sides){
        const deckSpan=45.88,section=deckSpan/8
        box(0xa29c91,-10.64,h-.105,11.85*s,deckSpan,.25,4.3,0,stoneFinish)
        for(let j=0;j<8;j++){
          const x=-10.64+(j-3.5)*section
          box(j===3?0xb1ab9f:0xb6b1a6,x,h+.109,11.85*s,section-.034,.242,4.3,0,stoneFinish)
        }
        box(trim,-10.7,h-.24,9.69*s,45.5,.49,.21)
        box(0x555e65,-10.7,h-.433,9.56*s,45.5,.073,.142,0,gymTrim)
        galleryRail(-11.17,9.85*s,0,h,29.9)
        for(let j=0;j<8;j++){
          const x=-32.91+j*6.43
          for(const z of [10.41*s,13.45*s]){
            box(trim,x,h-3.02,z,.53,5.97,.55)
            box(0x555d61,x,h-.52,z,.666,.11,.686,0,gymTrim)
            box(0x63696a,x,h-5.925,z,.685,.103,.703,0,gymTrim)
            if(!floor){
              box(0x99958c,x,.496,z,.72,.565,.73,0,stoneFinish)
              mark(x,z,.72,.73)
            }
          }
          box(trim,x,h-.354,11.82*s,.36,.339,4.16)
          if(j<7){
            box(trim,x+3.21,h-.254,s*11.55,1.43,.13,.365)
            box(0xffe6b8,x+3.21,h-.332,s*11.55,1.24,.072,.245,0,lightMat)
          }
        }
      }
      for(const x of [-30,7.66]){
        box(0xb6b1a6,x,h,0,7.99,.48,19.5,0,stoneFinish)
        box(trim,x,h-.27,0,8.09,.42,19.5)
        // Close the transverse gallery edges around the open light well.
        const edge=x<0?x+3.88:x-3.88
        galleryRail(edge,0,PI/2,h,19.7)
        if(x>0)box(0xb6b1a6,12,h,0,.83,.48,19.5,0,stoneFinish)
        box(0x555e65,x<0?edge+.18:edge-.18,h-.431,0,.142,.074,19.25,0,gymTrim)
        for(const z of [-6.42,0,6.42])box(trim,x,h-.49,z,7.89,.21,.36)
      }
      box(trim,-34.04,h-.1,0,.43,.74,27.86)
      for(const s of sides)galleryRail(-34.07,s*10.65,PI/2,h,6.13)
    }
    // The projecting, chamfered entrance has a continuous dark wraparound canopy.
    mark(-33,0,12.87,14.4)
    const outline=[[-39.6,-3.72],[-36.34,-7.39],[-30,-7.39],[-26.4,-3.72],[-26.4,3.72],[-30,7.39],[-36.34,7.39],[-39.6,3.72]]
    const lobbyCenter=-33
    function octagon(y,h,expand,c,openEntry=false){
      const outer=outline.map(([x,z])=>[lobbyCenter+(x-lobbyCenter)*expand,z*expand])
      for(let j=0;j<outer.length;j++){
        const [x,z]=outer[j],[u,v]=outer[(j+1)%outer.length]
        if(!openEntry||j!==7)quad(c,[u,y,v],[x,y,z],[x,y+h,z],[u,y+h,v])
        triangle(c,[lobbyCenter,y+h,0],[u,y+h,v],[x,y+h,z])
        triangle(c,[lobbyCenter,y,0],[x,y,z],[u,y,v])
      }
    }
    octagon(.18,4.04,.96,0x853e2b,true)
    octagon(3.81,1.53,1.13,0x3d454b)
    octagon(5.32,7.43,1,clay)
    octagon(12.75,.36,1.024,trim)
    octagon(13.12,.08,.988,0xbab7ad)
    // The courtyard side of the vestibule faces the open passage.
    frame(-26.64,0,PI/2,()=>{
      box(trim,0,1.94,.04,5.04,3.44,.16)
      box(0x928e84,0,.255,.33,5.26,.096,.86,0,stoneFinish)
      for(let j=-2;j<=2;j++)box(trim,j*1.22,1.93,.173,.092,3.31,.19)
      for(let j=-2;j<2;j++){
        const x=(j+.5)*1.22
        gymPane(x,1.61,.145,1.14,2.51)
        gymPane(x,3.24,.145,1.14,.56)
      }
      for(const s of sides){
        box(trim,s*1.82,1.42,.18,1.23,.073,.14)
        post(0xbca88c,s*.17,1.53,.35,.028,.91)
        for(const y of [1.1,1.96])box(trim,s*.17,y,.27,.08,.08,.19)
      }
      box(trim,0,2.91,.18,4.95,.11,.2)
      box(ivory,0,3.74,.38,3.46,.055,.21,0,lightMat)
    })
    for(let j=0;j<outline.length;j++){
      const [x,z]=outline[j],[u,v]=outline[(j+1)%outline.length]
      const a=Math.atan2(z-v,u-x)+PI,midX=(x+u)*.5,midZ=(z+v)*.5
      frame(midX,midZ,a,()=>{
        box(clay,0,9.03,-.098,hypot(u-x,v-z),7.4,.227)
        const cols=j===7||j===3?4:2
        for(let k=0;k<cols;k++){
          const dx=(k-(cols-1)/2)*1.035
          box(trim,dx,9.85,.053,.78,2.25,.068)
          box(trim,dx,6.76,.053,.77,1.37,.068)
          gymPane(dx,9.85,.091,.64,2.12)
          gymPane(dx,6.76,.091,.62,1.24)
          box(trim,dx,9.85,.13,.69,.08,.15)
          for(const side of sides){
            box(0x687276,dx+side*.342,9.85,.119,.035,2.16,.06,0,gymTrim)
            box(0x687276,dx+side*.333,6.76,.119,.033,1.27,.06,0,gymTrim)
          }
          for(const y of [5.99,8.64]){
            box(trim,dx,y,.16,.88,.1,.34)
            box(0x8c9190,dx,y+.052,.29,.88,.025,.08)
          }
        }
        if(j===7){
          // Continue the lower wall around a recessed vestibule and return the jambs into it.
          const wallWidth=hypot(u-x,v-z)*.96,doorWidth=4.48
          const jambDepth=.59,doorZ=-.84
          for(const side of sides){
            box(0x853e2b,side*(doorWidth+wallWidth)*.25,2.2,-.412,(wallWidth-doorWidth)*.5,4.04,.294)
            box(0xacaaa1,side*(doorWidth*.5-.038),1.924,-.56,.158,3.25,jambDepth,0,stoneFinish)
          }
          box(0x853e2b,0,3.886,-.412,doorWidth,.668,.294)
          box(0x545752,0,3.591,-.557,doorWidth,.078,jambDepth)
          box(0x465356,0,1.934,doorZ-.97,4.38,3.2,.12)
          box(0x7a7e75,0,.302,doorZ-.441,4.16,.12,.92,0,stoneFinish)
          box(0xa8a798,0,3.48,doorZ-.247,4.14,.078,.51,0,stoneFinish)
          box(0x81878a,0,2.991,doorZ+.049,4.33,.091,.135,0,gymTrim)
          box(trim,0,3.536,doorZ+.028,4.42,.12,.13)
          box(trim,0,.367,doorZ+.065,4.43,.056,.2)
          gymPane(0,3.255,doorZ,1.852,.448)
          for(const side of sides){
            gymPane(side*1.557,3.255,doorZ,1.121,.448)
            gymPane(side*1.557,1.7,doorZ,1.121,2.51)
            gymPane(side*.468,1.735,doorZ+.031,.798,2.41)
            box(trim,side*2.14,1.93,doorZ+.036,.081,3.18,.13)
            box(trim,side*.951,1.932,doorZ+.049,.095,3.143,.143)
            for(const x of [.044,.891])box(trim,side*x,1.677,doorZ+.081,.076,2.566,.1)
            box(trim,side*.468,2.936,doorZ+.082,.9,.078,.103)
            box(trim,side*.468,.456,doorZ+.082,.902,.151,.113)
            box(0x7b8587,side*.468,.468,doorZ+.145,.776,.104,.021,0,gymTrim)
            box(trim,side*1.557,.505,doorZ+.06,1.145,.201,.107)
            for(const y of [.84,2.54])box(0x788182,side*.924,y,doorZ+.146,.095,.094,.038,0,gymTrim)
            for(const y of [1.13,1.926]){
              box(0x646e72,side*.131,y,doorZ+.101,.076,.1,.119,0,gymTrim)
              box(0xb4ab95,side*.131,y,doorZ+.211,.039,.036,.145,0,gymTrim)
            }
            part('post',0xbbac93,side*.131,1.528,doorZ+.279,.026,.879,.026,0,gymTrim)
            box(0x8a908b,side*.043,1.537,doorZ+.137,.061,.146,.018,0,gymTrim)
          }
          box(0x484542,0,.289,-.266,4.48,.125,1.49)
          box(0x242f30,0,.352,-.327,3.64,.024,.86)
          for(let k=0;k<8;k++)box(0x575954,0,.367,-.674+k*.098,3.62,.012,.033)
          // Three recessed fittings share a spill on the entry landing.
          box(0x2b3134,0,3.79,.39,5.31,.084,.51,0,gymTrim)
          for(const dx of [-1.71,0,1.71]){
            box(trim,dx,3.744,.39,.81,.054,.32)
            box(0xffe1a8,dx,3.712,.39,.66,.02,.2,0,lightMat)
          }
          warmPool(0,.234,.7,6.15,3.45)
          for(const s of sides){
            box(trim,s*2.5,1.49,-.218,.23,.32,.095)
            box(0x87aea3,s*2.5,1.56,-.159,.134,.065,.025)
          }
        }
      })
      // A stone plinth follows the angled walls and stops at the door opening.
      const lowerScale=.96,lowerLength=hypot(u-x,v-z)*lowerScale
      frame(lobbyCenter+(midX-lobbyCenter)*lowerScale,midZ*lowerScale,a,()=>{
        const entrance=j===7||j===3
        const margin=entrance?(lowerLength-(j===7?4.48:5.05))/2:lowerLength
        const sections=Math.ceil(margin/1.48),section=margin/sections
        const offsets=entrance?[-(lowerLength-margin)/2,(lowerLength-margin)/2]:[0]
        for(const offset of offsets){
          for(let k=0;k<sections;k++){
            const x=offset+(k+.5-sections/2)*section
            box(0xa99c88,x,.407,.011,section-.032,.413,.135,0,stoneFinish)
          }
          box(0xc0b19b,offset,.627,.032,margin,.077,.162,0,stoneFinish)
        }
      })
      // Folded coping and a separate drip edge follow the canopy footprint.
      const faceLen=hypot(u-x,v-z)*1.13
      frame(lobbyCenter+(midX-lobbyCenter)*1.13,midZ*1.13,a,()=>{
        box(0x7d868a,0,5.306,.035,faceLen,.115,.18,0,gymTrim)
        box(0x5a6267,0,5.205,.024,faceLen,.067,.11,0,gymTrim)
        box(0x272d30,0,3.89,.057,faceLen,.155,.155,0,gymTrim)
        box(0x212629,0,3.813,-.096,faceLen,.059,.19,0,gymTrim)
        const n=Math.round(faceLen/1.24)
        for(let k=1;k<n;k++){
          const joint=(k/n-.5)*faceLen
          box(0x252b2f,joint,4.566,.027,.035,1.23,.049,0,gymTrim)
          box(0x565e62,joint+.034,4.566,.032,.02,1.23,.038,0,gymTrim)
        }
      })
      const soffitPanels=Math.round(faceLen/1.19)
      const soffitPoint=(f,scale)=>[
        lobbyCenter+(x+(u-x)*f-lobbyCenter)*scale,3.798,(z+(v-z)*f)*scale
      ]
      for(let k=0;k<soffitPanels;k++){
        const f=(k+.012)/soffitPanels,g=(k+.988)/soffitPanels
        quad(k%4===1?0x555a5a:0x505556,
          soffitPoint(f,1.112),soffitPoint(g,1.112),soffitPoint(g,.974),soffitPoint(f,.974))
      }
      const a1=[x,13.29,z],a2=[u,13.29,v]
      beam(0x6c7379,a1,a2,.1,.16)
    }
    for(let k=0;k<3;k++){
      box(0x4f5d6f,-34.6,13.47,-2.88+1.46*k,5.36,.24,1.31)
      for(const q of [-1,0,1])box(0x9dabb0,-34.6+q*1.78,13.61,-2.88+k*1.46,.04,.06,1.26)
    }
    for(let j=0;j<3;j++){
      box(0xd8d8d0,-32+j*1.72,13.69,2.81,1.48,1,1.23)
      disc(0x767d7b,-32+j*1.72,14.21,2.81,.47,.064)
      box(trim,-32+j*1.72,13.24,2.81,1.64,.14,1.38)
      for(let k=0;k<5;k++)box(trim,-32+j*1.72,13.42+k*.12,3.435,1.12,.045,.035)
    }
    // Opposite the outer courts, the name sits on the inside of the right wing.
    frame(-37.12,18.12,-PI/2,()=>hallModel.signs.push(sign('综合训练馆',0,16.11,0,6.2,1.29,'#fff4d9')))
    hallModel.end()
    // The rear apron meets the tree-lined drive before the hospital grounds.
    box(0xbcb6a7,43.46,.035,0,10.1,.24,27.94)
    for(const s of sides){
      box(0x8c8b81,43.46,.158,s*10.4,10.1,.018,.35,0,stoneFinish)
      for(let j=0;j<5;j++){
        const x=65+j%2*3,z=s*(5.8+j*7.7)
        tree(x,z,8.45+1.48*cos(j),'elm',ground(...world(x,z)))
      }
      for(const x of [16.16,24.28,32.4]){
        const [u,v]=world(x,6.8*s)
        bulbs.push(u,6.21,v)
        warmPool(x,.245,6.8*s,6.9,4.8)
      }
    }
    // Footpaths, lawn, small trees with wooden supports and two rows of shrubbery.
    box(0xb9b3a3,-39.39,.108,0,5.1,.25,28.04)
    for(const s of sides){
      box(0xc7baa7,-49,.07,s*10.58,17.5,.18,5.47)
      for(let j=0;j<3;j++){
        const x=-49.9+(j%2)*2.4,z=s*(17.91+10.09*j)
        tree(x,z,6.1+j%2*1.55,'elm',0,true)
        for(let k=0;k<3;k++){
          const q=TAU*k/3
          beam(0x816648,[x+1.34*sin(q),0,z+1.34*cos(q)],[x,2.27,z],.073)
        }
        for(let k=0;k<4;k++)hedge(-44.7+j%2*1.2,0,s*(15.5+j*9.23+k*1.51),.98)
      }
      for(let j=0;j<7;j++){
        const x=-34+10*j
        hedge(x,0,s*47.25,.91)
        if(j%2===0)hedge(x+1.48,0,s*47.42,.74)
      }
      for(let j=0;j<2;j++)pedestrian(-42.14-j*4.96,.18,s*(9.72+j*.54),j*.57)
      for(const z of [18.2,40.1]){
        box(trim,-38.86,.209,z*s,.63,.32,.47)
        part('box',0x596165,-38.86,.413,z*s,.56,.19,.46,0,gymTrim,0,-.32)
        part('box',0xffe5b5,-38.84,.526,z*s,.44,.033,.337,0,lightMat,0,-.32)
        const [u,v]=world(-38.86,z*s)
        bulbs.push(u,.59,v)
      }
      const z=43.68*s
      post(0xb8bcb9,-56,3.36,z,.087,6.72)
      beam(0xb8bcb9,[-56,6.65,z],[-56.54,7.31,z],.13)
      beam(0xb8bcb9,[-56.54,7.31,z],[-58.53,7.38,z],.12)
      box(0xe1ded1,-58.57,7.32,z,1.24,.24,.46)
      box(ivory,-58.57,7.16,z,1.17,.05,.39,0,lightMat)
      const [lx,lz]=world(-58.57,z);bulbs.push(lx,7.02,lz)
      warmPool(-58.57,.21,z,13,13)
    }
    for(let j=-2;j<=2;j++)hedge(-47.33,0,2.71*j,1.08)
    for(const s of sides){
      for(const z of [15.62,29.12,40.94]){
        // Raised masonry detail at the base of the recessed window bays.
        box(0xb59d7e,-37.09,.31,s*z,.18,.41,5.94)
      }
    }
    for(const z of [-8.1,8.1]){
      box(0xb3a597,-49.1,.155,z,15.9,.16,.12)
      box(0x9d9485,-49.1,.094,z*1.62,15.9,.17,.16)
      // Shielded path lights at the outer edge illuminate the planting beds.
      for(const x of [-48.6,-54.3]){
        const edge=z*1.65
        box(trim,x,.21,edge,.27,.91,.27)
        box(0xffdba7,x,.714,edge,.25,.126,.25,0,lightMat)
        box(trim,x,.813,edge,.33,.084,.33)
        const [u,v]=world(x,edge)
        bulbs.push(u,.707,v)
        warmPool(x,.17,z*1.54,3.6)
      }
      box(0x313639,-43.91,.51,z,.51,.88,.51)
      box(0xf2dcbd,-43.91,.92,z,.55,.19,.55,0,lightMat)
      const [lx,lz]=world(-43.91,z)
      bulbs.push(lx,1.04,lz)
      warmPool(-43.91,.17,z,5.5)
    }
  })
}
function court(x,z,w,d,type,rotation=eastAngle,base=0){
  const tennis=type===0,basket=type===1
  frame(x,z,rotation,()=>{
    const paint=0xf6e9d2,y=base+.42
    box(0xc57555,0,base+.15,0,w+.28,.26,d+.27)
    box(tennis?0x487f76:0x568676,0,base+.305,0,w*.81,.095,d*.865)
    const a=tennis?5.48:basket?7.5:3.05,b=tennis?11.89:basket?14:6.7
    for(const s of sides){
      box(paint,s*a,y,0,.107,.045,b*2)
      box(paint,0,y,s*b,a*2,.045,.103)
      if(basket){
        post(iron,0,base+2.44,s*(b+.43),.13,4.31)
        box(ivory,0,base+3.6,s*(b-.86),2.11,1.28,.12)
        disc(0xd05633,0,base+3.15,s*(b-1.27),.38,.09)
        box(0xc87c60,0,base+.398,s*11.2,4.9,.03,5.54)
        box(paint,0,y,s*8.34,4.9,.058,.112)
        for(let j=-12;j<12;j++){
          const f=n=>[sin(n*PI/24)*6.7,y,s*(12.5-6.7*cos(n*PI/24))]
          beam(paint,f(j),f(j+1),.12,.05)
        }
      }else{
        box(paint,0,y,s*b*.6,2*a,.06,.104)
        box(paint,s*a*.755,y,0,.092,.04,b*2)
        post(iron,s*(a+.4),base+1.11,0,.067,1.65)
      }
    }
    if(basket){
      box(paint,0,y,0,a*2,.05,.12)
      disc(paint,0,base+.442,0,1.85,.056);disc(0x568676,0,base+.475,0,1.74,.05)
    }else{
      box(paint,0,y,0,.088,.044,b*1.2)
      box(0x415753,0,base+1.1,0,a*2+.82,tennis?.91:1.21,.037)
      box(ivory,0,base+(tennis?1.57:1.74),0,a*2+.82,.072,.063)
    }
  })
}
function eastDistrict(){
  basin('云湖',.18,eastWaterMaterial())
  aquaticCentre();gymnasium()
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(glassFaces,3))
  geo.computeVertexNormals()
  scene.add(new T.Mesh(geo,poolGlass))
  // Survey to court-aligned coordinates: one long set of badminton courts,
  // tennis to its west and full-size basketball courts across the tree median.
  const eastXY=(x,z)=>[x*cos(eastAngle)+z*sin(eastAngle),z*cos(eastAngle)-x*sin(eastAngle)]
  for(let j=0;j<4;j++){
    court(...eastXY(-888+18*j,-698),17.8,33.8,0)
    court(...eastXY(-886+17.52*j,-770),17.4,33.5,1)
  }
  for(let j=0;j<5;j++)for(let i=0;i<3;i++)court(...eastXY(-930+i*12.81,-691.7-j*17.4),12.54,17.02,2)
  for(let j=0;j<11;j++){
    const [x,z]=eastXY(-895+j*6.88,-734)
    tree(x,z,range(6.8,9));hedge(x,0,z,2.11)
    if(j%2===0)lamp(x,0,z-7)
  }
  for(const [x,z,w,d] of [[-860,-698,74,35],[-860,-770,74,35],[-917,-726,39,87]]){
    frame(...eastXY(x,z),eastAngle,()=>{
      for(let i=0;i<4;i++)frame(0,0,i*PI/2,()=>{
        const a=(i%2?d:w)/2,b=(i%2?w:d)/2
        for(let k=-a;k<a;k+=5)post(0x385953,k,2.19,b,.088,4.32)
        for(const y of [.73,2.52,4.23])box(0x47675d,0,y,b,2*a,.079,.069)
      })
    })
  }
  for(let k=0;k<14;k++){
    const [x,z]=eastXY(-950,-497-7*k)
    tree(x,z,range(7,11),'pine',0)
  }
  for(let k=0;k<8;k++){
    const [x,z]=eastXY(-884+k*2,-608)
    if(!nearWater(x,z))tree(x,z,range(7,11),'pine',0)
  }
}

// Pool deck. The bright lining, glazed gallery and starting blocks follow
// the public trial-opening photographs. Moving caustics remain procedural.
function toPool(x,z){
  const dx=x+1058,dz=z+107
  return [dx*cos(eastAngle)-dz*sin(eastAngle),dx*sin(eastAngle)+dz*cos(eastAngle)]
}
const poolLamplight=new T.MeshLambertMaterial({emissive:0xf0ede1,emissiveIntensity:.31})
// The opening-day photo shows a high display, six groups of viewing windows
// and a gallery on the left. The screen carries an original still graphic.
function poolEndWall(){
  const grey=0x939b9e,aluminium=0x596569
  box(grey,0,8.63,-32.15,42.7,16.8,.54)
  for(const s of sides){
    for(const [centre,span,count] of [[2.99,5.16,3],[10.66,8.86,5],[18.01,4.46,2]]){
      const pitch=span/count
      box(0x28383c,s*centre,7.92,-31.83,span+.14,2.96,.2)
      for(let j=0;j<count;j++){
        const x=s*(centre+(j-(count-1)/2)*pitch)
        windowPane(x,7.92,-31.84,pitch-.068,2.79)
      }
      box(aluminium,s*centre,6.44,-31.65,span+.12,.075,.47,0,casing)
    }
    for(const x of [1.16,11.65,18.4]){
      const u=s*x
      box(0x576364,u,2.12,-31.8,1.99,2.69,.26,0,casing)
      box(x<2?0xb8c2bc:0x616c71,u,2.09,-31.65,1.83,2.54,.08,0,casing)
      box(0xd9d7ce,u-s*.71,2,-31.55,.049,.43,.093,0,casing)
      box(0x324854,u,3.93,-31.73,.66,.23,.095)
    }
    for(const x of [4,9,15,20]){
      box(aluminium,s*x,5.43,-31.66,.5,.15,.53)
      box(ivory,s*x,5.34,-31.51,.4,.056,.24,0,lightMat)
    }
    box(0xc1bdbc,s*7.63,2.36,-31.76,.92,1.43,.25)
    box(0x773d34,s*7.63,2.36,-31.61,.75,1.17,.073)
  }
  frame(21.27,-30.14,-PI/2,()=>{
    box(grey,0,8.62,0,3.74,16.14,.35)
    box(aluminium,0,2.16,.21,1.49,2.69,.13,0,casing)
    box(0xc3e3e8,0,2.16,.29,1.29,2.57,.06,0,poolLamplight)
    for(const h of [7.92,11.58])windowPane(0,h,.17,1.13,1.68,1)
  })
  const display=texture(1024,320,(g,w,h)=>{
    const bg=g.createLinearGradient(0,0,w,h)
    bg.addColorStop(0,'#112c58');bg.addColorStop(1,'#0d7196')
    g.fillStyle=bg;g.fillRect(0,0,w,h)
    g.fillStyle=g.strokeStyle='#b0eeff';g.lineCap='round'
    g.beginPath();g.arc(244,129,30,0,TAU);g.fill()
    g.lineWidth=24
    g.beginPath();g.moveTo(67,169);g.lineTo(184,136);g.lineTo(130,92);g.lineTo(221,51);g.stroke()
    for(const h of [199,241]){
      g.beginPath();g.moveTo(52,h)
      for(let j=0;j<5;j++)g.quadraticCurveTo(79+j*54,h+(j%2?24:-24),106+j*54,h)
      g.lineWidth=11;g.stroke()
    }
    g.font='bold 78px "Noto Sans CJK SC",sans-serif';g.fillStyle='#fff';g.fillText('云南大学游泳馆',382,172,585)
    g.font='26px sans-serif';g.fillStyle='#c7f0ff';g.fillText('YUNNAN UNIVERSITY   /   SWIMMING POOL',387,232,568)
    g.fillStyle='rgba(1,12,23,.18)'
    for(let i=0;i<h;i+=4)g.fillRect(0,i,w,1)
  })
  box(0x1d282f,0,12.16,-31.67,13.38,4.35,.41,0,casing)
  part('plane',0xffffff,0,12.16,-31.45,13.04,4.08,1,0,new T.MeshBasicMaterial({map:display}))
}
function poolGallery(){
  // Suspended walkway and services follow the glazed wall, above deck level.
  const lightMetal=0xb4bcbf
  box(0x8c989c,-19.13,5.94,-10.2,4.64,.49,43.24)
  box(steel,-16.81,5.87,-10.2,.19,.53,43.3,0,casing)
  box(lightMetal,-16.86,7.31,-10.2,.096,.095,43.27,0,casing)
  for(let j=0;j<24;j++){
    const z=-30.87+1.8*j
    box(0x809095,-16.87,6.74,z-.88,.068,1.15,.068,0,casing)
    part('plane',0xadc4c8,-16.88,6.74,z,1.76,1.06,1,PI/2,poolGlass)
  }
  for(let j=0;j<7;j++){
    const z=-28.67+6*j
    part('post',0xc1ccd1,-18.2,4.75,z,.53,5.95,.53,0,casing,PI/2)
    part('post',0x778588,-18.2,4.75,z+2.97,.56,.11,.56,0,casing,PI/2)
    post(0x809095,-17.54,5.14,z,.041,1.13)
    box(0x809095,-18.16,4.18,z,1.34,.053,.074,0,casing)
    box(0xf2edcc,-19.77,5.64,z,1.04,.075,2.18,0,lightMat)
  }
  for(let j=0;j<6;j++){
    const z=-24.4+5.5*j
    box(j%2?0x2475ab:0x1d9aaa,-19.73,1.11,z,.85,.53,4.67)
    box(0x487b93,-20.13,1.5,z,.13,.72,4.67)
  }
}
function swimmingInterior(){
  // Real mirror projection over the indoor water. Use local coordinates to
  // refract the lane lines and tile grid independently of the lake.
  const water=configureWater(new T.ShaderMaterial({side:T.DoubleSide,uniforms:{
    t:waterClock,tint:waterTint,fogColor:lakeMaterial.uniforms.fogColor,density:lakeMaterial.uniforms.density
  }}),.93)
  const corners=[[-12.5,-24],[12.5,-24],[12.5,26],[-12.5,26]].map(([x,z])=>world(x,z))
  const poolGeo=new T.BufferGeometry()
  poolGeo.setAttribute('position',new T.Float32BufferAttribute(meshRing(corners,.93),3))
  scene.add(new T.Mesh(poolGeo,water))
  for(let j=0;j<53;j++){
    const a=-32+j*1.45,b=a+1.45
    const h=u=>poolRoof(u)-1.33
    const tilt=-Math.atan2(h(b)-h(a),b-a)
    part('box',0xf1eedd,0,(h(a)+h(b))/2,a+.725,41.8,.13,hypot(b-a,h(b)-h(a))+.025,0,poolLamplight,tilt)
    if(j%4===0)for(const s of sides){
      box(steel,11*s,h(a)-.3,a,.31,.22,1.5)
      box(ivory,11*s,h(a)-.44,a,.24,.12,1.44,0,lightMat)
    }
  }
  poolEndWall()
  poolGallery()
  for(const side of sides){
    box(0x407e99,14.61*side,1.18,1,.52,.74,48)
    box(0xfafaf7,14.61*side,1.62,1,.58,.145,48)
    for(let j=0;j<8;j++){
      box(0x506478,14.61*side,1.68,-20+j*6,.67,.26,.15)
    }
    for(let j=0;j<5;j++){
      const z=-21+j*11
      part('box',0xf1f5f1,16.8*side,1.22,z,1.33,.74,3.9,0,poolLamplight)
      box(0x2596ba,16.8*side,1.62,z,1.38,.11,3.98)
    }
  }
  // Moulded discs share a grooved surface on the existing float instances.
  const fins=texture(8,128,(g,w,h)=>{
    g.fillStyle='#ffffff';g.fillRect(0,0,w,h)
    for(let i=0;i<h;i+=16){
      g.fillStyle='#9da2a6';g.fillRect(0,i,w,4)
      g.fillStyle='#c2c8cd';g.fillRect(0,i+4,w,3)
    }
  })
  const floats=new T.MeshStandardMaterial({map:fins,roughness:.33})
  for(let j=0;j<=10;j++){
    const x=-12.5+j*2.5
    for(let k=0;k<125;k++){
      const c=[0xd42b31,0xffa812,0x173d95][floor(min(k,124-k)/8)%3]
      part('post',c,x,.973,-23.8+k*.4,.085,.394,.085,0,floats,PI/2)
    }
    if(j===10)continue
    const map=texture(96,96,c=>{
      c.fillStyle='#f5f7ef';c.fillRect(0,0,96,96);c.font='bold 84px sans-serif';c.textAlign='center';c.fillStyle='#243d55';c.fillText(j,48,79)
    })
    const number=new T.MeshBasicMaterial({map})
    for(const z of [-25.28,27.28]){
      const u=x+1.25,s=Math.sign(z)
      box(0xb8d4e2,u,1.07,z,.66,.45,.71)
      box(0xebf1ef,u,1.39,z,.73,.39,.68)
      box(0x316da5,u,1.62,z,.82,.12,.79)
      part('plane',0xffffff,u,1.389,z+.349,.33,.33,1,0,number)
      for(const d of sides)box(steel,u+d*.292,1.28,z-s*.432,.041,.63,.045,0,casing)
      box(0x849399,u,1.005,z-s*.432,.62,.052,.05,0,casing)
    }
  }
}
