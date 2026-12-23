// Long axis of the pool, training hall and courts follows Xingyuan Road.
// The pool uses the published scheme. The gym follows construction and completion photographs.
const redClay=0xb25b39,shadowClay=0x8b4028,zinc=0x667786,steel=0x30454f
const poolGlass=new T.MeshPhongMaterial({
  color:0x6495a5,emissive:0x182c3a,transparent:true,opacity:.41,depthWrite:false,
  side:T.DoubleSide,specular:0xb4d3ef,shininess:31
})
const solar=new T.MeshPhongMaterial({color:0xe0ecff,specular:0xa5afbd,shininess:16})
function poolRoof(z){return 18.72-.00264*(z+29)**2}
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
    for(let j=0;j<66;j++){
      const z=-49.5+j*1.5,b=z+1.5,h=poolRoof(z),k=poolRoof(b)
      const avg=(h+k)*.5,tilt=-Math.atan2(k-h,1.5)
      part('box',j%11===0?0x42566a:0x324253,0,avg-.89,z+.75,43.26,.55,hypot(1.5,k-h)+.04,0,solar,tilt)
      for(const s of sides){
        beam(redClay,[s*21.68,h-1.1,z],[s*21.68,k-1.1,b],.98,2.38)
        beam(0xcc714a,[s*21.68,h+.06,z],[s*21.68,k+.06,b],1.04,.21)
        if(j%3===0)box(0x713e30,s*22.19,h-1.05,z,.04,2.24,.043)
      }
      if(j%4===0)box(0x687683,0,h-.54,z,43,.13,.092)
      for(let i=-5;i<=5;i++){
        beam(j%3?0x576575:0x697989,[i*3.8,h-.57,z],[i*3.8,k-.57,b],.058,.071)
      }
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
const gymRoof=new T.MeshStandardMaterial({roughness:.63,metalness:.09})
const gymTrim=new T.MeshStandardMaterial({roughness:.42,metalness:.38})
for(const m of [gymBrick,gymTrim,gymRoof])m.userData.castShadow=true
gymBrick.onBeforeCompile=shader=>{
  shader.uniforms.accentLight=facadeLight
  shader.uniforms.masonNoise={value:fineNoise}
  shader.vertexShader='varying vec3 realP;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    realP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    #include <project_vertex>`)
  shader.fragmentShader='varying vec3 realP; uniform float accentLight; uniform sampler2D masonNoise;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=mat2(.90602,.42322,-.42322,.90602)*(realP.xz+vec2(973.,357.));
      vec3 worldNorm=inverseTransformDirection(normalize(vNormal),viewMatrix);
      vec2 wallNorm=mat2(.90602,.42322,-.42322,.90602)*worldNorm.xz;
      vec2 tile=vec2(dot(p,vec2(wallNorm.y,-wallNorm.x)),realP.y)/vec2(.43,.19);
      vec2 grad=max(fwidth(tile),vec2(.001));
      tile.x+=.5*mod(floor(tile.y),2.);
      vec2 edge=abs(fract(tile)-.5);
      // Integrate thin mortar joints over the pixel footprint to avoid moiré.
      vec2 gap=vec2(.025,.043);
      vec2 halfPixel=.5*grad;
      vec2 d=.5-edge;
      vec2 overlap=max(vec2(0.),min(d+halfPixel,gap)-max(d-halfPixel,-gap));
      vec2 line=mix(overlap/grad,2.*gap,smoothstep(.24,.76,grad));
      float visible=1.-smoothstep(.38,1.5,grad.x);
      float joint=1.-(1.-line.x)*(1.-line.y);
      vec4 grain=texture2D(masonNoise,tile/168.);
      float clay=texture2D(masonNoise,(floor(tile)+.5)/512.).r;
      float age=1.+(clay-.5)*.235*visible+dot(grain-.5,vec4(.12,.05,.07,.09));
      // Rain streaks start below the coping. Variation follows the joints
      // and fades before a wall is too far away to resolve individual bricks.
      vec4 run=texture2D(masonNoise,vec2(tile.x*.024,tile.y*.0014));
      float drip=smoothstep(.42,.82,run.g*.48+run.b*.52);
      float damp=exp(-abs(realP.y-1.)*.72);
      float edgeWash=exp(-abs(realP.y-21.88)*.47);
      age*=1.-drip*(.19*edgeWash+.23*damp+.042);
      diffuseColor.rgb*=age;
      diffuseColor.rgb+=vec3(.041,.017,.009)*(clay-.5)*visible;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.067,.05),joint*.74);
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
      vec2 bevel=sign(fract(tile)-.5)*line*(1.-line)*(1.-smoothstep(.06,.32,grad));
      vec3 tangent=normalize(cross(vec3(.0001,1.,0.),worldNorm));
      vec3 perturb=bevel.x*tangent+vec3(0,bevel.y,0);
      normal=normalize(normal+mat3(viewMatrix)*perturb*.68*visible);
    `).replace('#include <opaque_fragment>',`
      float span=abs(p.y);
      float radius=1.95+.28*realP.y;
      float lamps=exp(-pow(abs(span-18.2)/radius,2.))+exp(-pow(abs(span-40.1)/radius,2.));
      float light=(.18+.82*lamps)*exp(-realP.y*.098)*smoothstep(0.,1.,realP.y);
      float archHead=exp(-abs(realP.y-20.2)*1.32)*.37;
      float portal=(1.-smoothstep(5.,9.,span))*smoothstep(27.,36.,-p.x);
      float door=portal*(.37*exp(-abs(realP.y-3.8)*.82)+.23*exp(-abs(realP.y-12.2)*1.11));
      float sideLight=behind*(.36+.21*cos((p.x+1.2)*.92))*exp(-abs(realP.y-6.84)*.24);
      outgoingLight+=accentLight*(diffuseColor.rgb+vec3(.068,.10,.08))*vec3(2.07,1.15,.39)*
        (light*recessed+door+sideLight+archHead*(.28+.42*recessed));
      #include <opaque_fragment>`)
}
// Use the same grain scale on each repeated facade module.
CampusRender.finishSurface(gymBrick,'masonry',1.28,.42)
CampusRender.finishSurface(gymTrim,'metal',1.22,.15)
gymRoof.onBeforeCompile=shader=>{
  shader.uniforms.roofGrain={value:fineNoise}
  shader.vertexShader='varying vec2 deck;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    vec3 realP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    deck=mat2(.90602,.42322,-.42322,.90602)*(realP.xz+vec2(973.,357.));
    #include <project_vertex>`)
  shader.fragmentShader='varying vec2 deck; uniform sampler2D roofGrain;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`
      #include <color_fragment>
      // Filter the narrow ribs over the pixel footprint at high orbit heights.
      float panel=deck.x/.7;
      float fw=max(.004,fwidth(panel));
      float folded=abs(fract(panel+.5)-.5);
      float seam=1.-smoothstep(.006,.029+fw*.56,folded);
      float resolve=1.-smoothstep(.24,1.15,fw);
      float runoff=texture2D(roofGrain,vec2(panel*.021,deck.y*.004)).b;
      float salt=texture2D(roofGrain,vec2((floor(panel)+.5)/512.,.4)).r;
      float rim=min(abs(abs(deck.y)-44.),abs(abs(deck.x)-37.));
      float occlusion=1.-.25*exp(-rim*1.8);
      diffuseColor.rgb*=occlusion*(.87+.18*(salt-.5)+.18*(runoff-.5)-resolve*.28*seam);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+.16*(runoff-.5)+.065*seam,.38,.81);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      float flute=resolve*(.051*sin(panel*6.283)+.48*seam*sign(fract(panel+.5)-.5));
      normal=normalize(normal+flute*mat3(viewMatrix)*vec3(.906,0.,-.423));
    `)
}
CampusRender.finishSurface(gymRoof,'metal',2.3,.11)
const gymGlass=new T.MeshStandardMaterial({color:0x405662,metalness:.42,roughness:.165,envMapIntensity:.62})
function gymPane(x,y,z,w,h){
  part('plane',0xdce8eb,x,y,z,w,h,1,0,gymGlass)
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
  // One deeply set window module. Only alternate bays on the long face
  // have ochre surrounds. Both bays on the end walls have them.
  function bay(x,arched,blind=false){
    frame(x,0,0,()=>{
      box(0x4d4540,0,11,-.83,6.58,19.6,.24)
      box(0x453d3b,0,19.01,-.64,6.56,2.64,.18)
      for(let i=0;i<8;i++)box(0x655b56,0,18.13+.31*i,-.5,6.46,.093,.24)
      for(const sign of sides)box(0x60372d,sign*2.89,10.36,-.52,.28,18.62,.63)
      const w=arched?3.86:4.53
      for(const level of [3.53,11.76]){
        const h=level<6?4.61:8.8
        box(glassFrame,0,level,-.57,w+.23,h+.19,.35)
        for(const k of [-1,1])gymPane(k*w/4,level,-.306,w/2-.092,h)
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
        box(arched?buff:trim,side*(w/2+.23),3.5,-.34,.42,5.07,.78)
        box(arched?buff:trim,side*(w/2+.23),11.74,-.34,.44,9.81,.78)
      }
      box(arched?buff:trim,0,6.46,-.33,w+.78,1.36,.61)
      for(const y of [1.08,4.12,5.93,7.15]){
        box(trim,0,y,-.16,5.63,.18,1.05)
        box(0x6f7677,0,y+.075,.32,5.65,.076,.12)
      }
      if(arched){
        const r=1.96
        for(let j=0;j<20;j++){
          const a=j*PI/20,b=(j+1)*PI/20
          triangle(0x273944,[0,16.43,-.33],[r*cos(a),16.43+r*sin(a),-.33],[r*cos(b),16.43+r*sin(b),-.33])
        }
        arch(0,16.43,-.19,r,.42,.85,buff)
        arch(0,16.43,.255,1.83,.084,.13,trim)
        for(let j=0;j<24;j++){
          const a=j*PI/12,b=(j+1)*PI/12
          beam(0x778284,[1.49*cos(a),16.18+1.49*sin(a),.03],[1.49*cos(b),16.18+1.49*sin(b),.03],.083)
        }
        for(const u of [-1,1])box(buff,u*2.74,16.4,-.18,1.31,.28,.72)
        box(trim,0,16.63,-.02,.11,3.45,.15)
        box(trim,0,16.38,-.01,3.84,.12,.12)
        if(blind){
          box(buff,0,10.95,-.03,3.86,7.37,.31)
          // Cast-stone spandrels, recessed vertical beds and a drip profile.
          for(const side of sides){
            box(0xb19568,side*1.73,11.99,.14,.04,4.84,.03)
            box(0xf3dcab,side*1.68,11.99,.16,.054,4.84,.075)
          }
          for(const level of [8.33,11.13,12.91,14.46]){
            box(0x9e8056,0,level,.144,3.64,.032,.035)
            box(0xe2caa1,0,level+.038,.167,3.64,.046,.058)
          }
          for(const side of sides){
            box(0xb89f67,side*1.86,11.04,.16,.098,7.07,.11)
            box(0x464944,side*2.73,10.96,-.49,.64,6.98,.21)
            for(const y of [8.29,10.11,12.04,14])box(trim,side*2.73,y,-.33,.68,.058,.09)
          }
          box(0xf3dca1,0,9.43,.16,3.96,.16,.21)
          box(0xf3dca1,0,14.59,.16,3.96,.16,.21)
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
    for(const s of sides)box(clay,s*(span-edge)/2,10.9,-.63,edge,21.76,1.26)
    box(clay,0,20.91,-.63,span,2.57,1.26)
    box(0x9b8b7c,0,.49,-.6,span,1,1.23)
    box(0xbcb4a6,0,.91,.035,span,.12,.2)
    // Thin flashing below the parapet and the recessed bay heads.
    box(trim,0,22.05,.025,span,.075,.14)
    box(0x666e71,0,22.29,.294,span,.042,.1,0,gymTrim)
    box(0x53473d,0,1.021,.037,span,.032,.054)
    for(let i=-span/2+1;i<span/2;i+=1.46)box(0x746e66,i,.51,.024,.022,.75,.03)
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
  frame(-973,-357,eastAngle,()=>{
    box(0xbcb6a7,0,.05,0,77,.31,91)
    // The roof continues across the southwest end of the building.
    for(const side of sides){
      const z=side*29
      mark(0,z,74,30)
      box(clay,0,11.08,z,71.62,21.91,27.58)
      frame(0,z+15*side,side>0?0:PI,()=>facade(74,9))
      frame(-37,z,-PI/2,()=>facade(30,2,true))
      frame(37,z,PI/2,()=>facade(30,2,true))
      frame(-11.3,z-15*side,side>0?PI:0,()=>facade(50.5,6))
      box(trim,0,22.14,z,74.62,.54,30.57)
      box(0xeeede6,0,22.45,z,74.11,.16,30.1)
      for(const s of sides){
        box(0x62676b,0,22.565,z+s*14.98,74.23,.105,.22,0,gymTrim)
        box(0xb9b9b4,0,22.619,z+s*14.97,74.23,.042,.19,0,gymTrim)
        box(0x929798,s*36.99,22.57,z,.16,.13,30,0,gymTrim)
      }
      // A few raised fixed seams interrupt the smaller rolled metal flutes.
      for(let i=-35;i<=35;i+=3.5)box(0xb0b3b3,i,22.556,z,.047,.059,29.74,0,gymTrim)
      box(0xc5c9c7,0,22.57,z,73.97,.1,.24)
    }
    frame(0,0,PI,gymInscription)
    for(const x of [-34.38,-33.58,-32.78]){
      box(trim,x,4.23,-44.08,.46,1.84,.22)
      for(let j=0;j<7;j++)box(0x78888a,x,3.51+.229*j,-44.22,.44,.063,.09)
    }
    // The connector on the rear side is full height. The inner court has
    // galleries around an open light well, above the lower storeys.
    mark(24.8,0,24.4,28)
    box(clay,24.8,11.06,0,24.4,22.08,28)
    box(trim,24.93,22.14,0,24.76,.54,28.28)
    box(0xf1f1ed,24.88,22.45,0,24.36,.15,27.91)
    frame(12.56,0,-PI/2,()=>{
      for(const x of [-8.16,8.16])box(clay,x,16.6,.44,1.35,8.6,1)
      box(trim,0,17.3,.52,14.92,4.18,.97)
      for(let j=-4;j<=4;j++)gymPane(j*1.6,16.8,1.05,1.47,2.77)
      box(0x9f9d97,0,15.22,1.1,15.04,.31,1.35)
      for(const x of [-11.34,11.34])box(0x813d2b,x,17.5,.34,4.85,.36,.42)
    })
    frame(37,0,PI/2,()=>{
      for(let i=0;i<3;i++)for(let j=-4;j<=4;j++)gymPane(j*2.49,4.18+i*6.46,.06,1.58,3.45)
      for(const h of [6.54,12.85,19.3])box(trim,0,h,.18,27.85,.27,.63)
    })
    // Paved gallery, dark railings and exposed beams.
    mark(-8.6,0,42.4,27.8)
    box(0x665b56,-8.54,3.46,0,42.27,6.52,27.7)
    for(let floor=0;floor<2;floor++){
      const h=6.79+floor*5.92
      for(const s of sides){
        box(0xb6b1a6,-10.64,h,11.85*s,45.88,.46,4.3)
        box(trim,-10.7,h-.24,9.69*s,45.5,.49,.21)
        box(trim,-10.7,h+1.18,9.71*s,45.53,.075,.1)
        box(trim,-10.7,h+.3,9.71*s,45.53,.055,.075)
        box(0x778080,-10.7,h+1.225,9.71*s,45.53,.025,.105)
        for(let j=0;j<45;j++)post(trim,-32.7+j,h+.67,9.71*s,.035,1.01)
        for(let j=0;j<8;j++){
          const x=-32.91+j*6.43
          box(trim,x,h-3.02,s*10.41,.53,5.97,.55)
          box(trim,x,h-3.02,s*13.45,.51,5.97,.55)
          if(j<7)box(0xffe6b8,x+3.21,h-.29,s*11.55,1.35,.09,.27,0,lightMat)
        }
      }
      for(const x of [-30,7.66]){
        box(0xb6b1a6,x,h,0,7.99,.48,19.5)
        box(trim,x,h-.27,0,8.09,.42,19.5)
        // Close the transverse gallery edges around the open light well.
        const edge=x<0?x+3.99:x-3.99
        for(const y of [h+.3,h+1.18])box(trim,edge,y,0,.09,.065,19.42)
        for(let j=0;j<20;j++)box(trim,edge,h+.67,-9.5+j,.065,1.01,.065)
      }
      box(trim,-34.04,h-.1,0,.43,.74,27.86)
      for(const s of sides){
        for(let j=0;j<8;j++)box(trim,-34.07,h+.77,s*(7.72+j*.811),.064,1.13,.061)
        for(const dh of [.44,.82,1.31])box(trim,-34.07,h+dh,s*10.65,.089,.07,6.13)
        box(0x737b80,-34.08,h+1.367,s*10.65,.096,.045,6.13,0,gymTrim)
      }
    }
    // The projecting, chamfered entrance has a continuous dark wraparound canopy.
    mark(-34.38,0,10.6,14.4)
    const outline=[[-39.6,-3.72],[-36.34,-7.39],[-30,-7.39],[-26.4,-3.72],[-26.4,3.72],[-30,7.39],[-36.34,7.39],[-39.6,3.72]]
    const lobbyCenter=-33
    function octagon(y,h,expand,c){
      const outer=outline.map(([x,z])=>[lobbyCenter+(x-lobbyCenter)*expand,z*expand])
      for(let j=0;j<outer.length;j++){
        const [x,z]=outer[j],[u,v]=outer[(j+1)%outer.length]
        quad(c,[x,y,z],[u,y,v],[u,y+h,v],[x,y+h,z])
        triangle(c,[lobbyCenter,y+h,0],[x,y+h,z],[u,y+h,v])
        triangle(c,[lobbyCenter,y,0],[u,y,v],[x,y,z])
      }
    }
    octagon(.18,4.04,.96,0x853e2b)
    octagon(3.81,1.53,1.13,0x40474f)
    octagon(5.32,7.43,1,clay)
    octagon(12.75,.36,1.024,trim)
    octagon(13.12,.08,.988,0xbab7ad)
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
          for(const y of [5.99,8.64]){
            box(trim,dx,y,.16,.88,.1,.34)
            box(0x8c9190,dx,y+.052,.29,.88,.025,.08)
          }
        }
        if(j===7){
          for(let k=-2;k<=2;k++){
            gymPane(k*.86,1.89,-.19,.8,3.12)
            box(trim,k*.86+.42,1.89,-.16,.063,3.17,.08)
          }
          box(trim,0,2.99,-.14,4.35,.084,.15)
          for(const side of sides)box(trim,side*2.25,1.87,-.1,.14,3.28,.42)
          box(trim,0,3.53,-.06,4.64,.13,.48)
          box(trim,0,.37,-.05,4.5,.07,.4)
          for(const side of sides)box(trim,side*.86,1.37,-.1,.77,.065,.12)
          // A fine drip edge and shallow soffit under the wraparound canopy.
          box(trim,0,3.8,.55,5.65,.08,.75)
          box(0xe0c983,0,3.78,0,5.01,.05,.31,0,lightMat)
          for(const s of sides)box(0xbbac93,s*.35,1.76,.05,.05,.93,.06)
          box(0x484542,0,.32,.16,5.77,.24,.64)
          box(0x242f30,0,.252,.86,3.64,.053,.96)
          for(let k=0;k<9;k++)box(0x575954,0,.283,.45+k*.095,3.62,.012,.034)
          for(const s of sides){
            box(0xacaaa1,s*2.48,1.88,-.21,.25,3.31,.23,0,stoneFinish)
            box(trim,s*2.52,1.49,-.052,.23,.32,.093)
            box(0x87aea3,s*2.52,1.56,.008,.134,.065,.02)
          }
        }
      })
      // The wraparound fascia has a metal edge, standing joints and a
      // recessed strip below it. Work in the expanded canopy footprint.
      const faceLen=hypot(u-x,v-z)*1.13
      frame(lobbyCenter+(midX-lobbyCenter)*1.13,midZ*1.13,a,()=>{
        box(0x858d8f,0,5.31,.027,faceLen,.082,.105,0,gymTrim)
        box(0x252829,0,3.87,.024,faceLen,.105,.084,0,gymTrim)
        const n=Math.round(faceLen/1.24)
        for(let k=1;k<n;k++)box(0x202427,(k/n-.5)*faceLen,4.59,.018,.024,1.35,.044,0,gymTrim)
      })
      const a1=[x,13.29,z],a2=[u,13.29,v]
      beam(0x6c7379,a1,a2,.1,.16)
      const edgeLength=hypot(u-x,v-z)
      frame(midX,midZ,a,()=>{
        box(trim,0,3.85,.47,edgeLength*1.12,.08,.12)
        box(0x727b7a,0,5.33,.47,edgeLength*1.12,.055,.08)
      })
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
    frame(-37.12,18.12,-PI/2,()=>sign('综合训练馆',0,16.11,0,6.2,1.29,'#fff4d9'))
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
        box(trim,-38.86,.28,z*s,.66,.42,.44)
        box(0xd6cb9e,-38.86,.499,z*s,.52,.048,.36,0,lightMat)
        const [u,v]=world(-38.86,z*s)
        bulbs.push(u,.68,v)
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
      box(0x313639,-43.91,.51,z,.51,.88,.51)
      box(0xf2dcbd,-43.91,.92,z,.55,.19,.55,0,lightMat)
      const [lx,lz]=world(-43.91,z)
      bulbs.push(lx,1.04,lz)
      warmPool(-43.91,.17,z,5.5)
    }
  })
}
function court(x,z,w,d,type){
  const tennis=type===0,basket=type===1
  frame(x,z,eastAngle,()=>{
    const paint=0xf6e9d2,y=.42
    box(0xc57555,0,.15,0,w+.28,.26,d+.27)
    box(tennis?0x487f76:0x568676,0,.305,0,w*.81,.095,d*.865)
    const a=tennis?5.48:basket?7.5:3.05,b=tennis?11.89:basket?14:6.7
    for(const s of sides){
      box(paint,s*a,y,0,.107,.045,b*2)
      box(paint,0,y,s*b,a*2,.045,.103)
      if(basket){
        post(iron,0,2.44,s*(b+.43),.13,4.31)
        box(ivory,0,3.6,s*(b-.86),2.11,1.28,.12)
        disc(0xd05633,0,3.15,s*(b-1.27),.38,.09)
        box(0xc87c60,0,.398,s*11.2,4.9,.03,5.54)
        box(paint,0,y,s*8.34,4.9,.058,.112)
        for(let j=-12;j<12;j++){
          const f=n=>[sin(n*PI/24)*6.7,y,s*(12.5-6.7*cos(n*PI/24))]
          beam(paint,f(j),f(j+1),.12,.05)
        }
      }else{
        box(paint,0,y,s*b*.6,2*a,.06,.104)
        box(paint,s*a*.755,y,0,.092,.04,b*2)
        post(iron,s*(a+.4),1.11,0,.067,1.65)
      }
    }
    if(basket){
      box(paint,0,y,0,a*2,.05,.12)
      disc(paint,0,.442,0,1.85,.056);disc(0x568676,0,.475,0,1.74,.05)
    }else{
      box(paint,0,y,0,.088,.044,b*1.2)
      box(0x415753,0,1.1,0,a*2+.82,tennis?.91:1.21,.037)
      box(ivory,0,tennis?1.57:1.74,0,a*2+.82,.072,.063)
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
  frame(-1189.4,-360.2,-PI/2+eastAngle,()=>{
    box(0xa5a096,0,.195,0,48,.25,15)
    for(const s of sides){
      box(redClay,s*12.9,3.37,0,4.05,6.52,5.12,0,masonry)
      box(plaster,s*12.9,6.69,0,4.51,.61,5.85)
      box(granite,s*12.9,.83,0,4.43,1.22,5.66)
      mark(s*12.9,0,4.6,5.8)
      box(redClay,s*18.56,1.52,0,7.4,2.59,1.2,0,masonry)
      sign(s>0?'云南大学':'东门',s*18.56,1.66,.622,s>0?6.1:3.29,1.74,'#f8d293')
      for(let j=0;j<8;j++)box(ivory,s*(1+j*1.28),.353,5.18,.69,.029,2.7)
    }
    box(0x71665b,0,5.64,0,24,.44,4.55)
    for(const a of [0,PI])frame(0,0,a,()=>{
      box(redClay,0,6.09,2.18,23.84,1.59,.52,0,masonry)
      sign('云南大学',0,6.14,2.47,7.92,1.62,'#ffe19a')
    })
    box(plaster,0,6.9,0,27,.27,5.08)
    for(const x of [-8.6,8.6])post(iron,x,2.82,0,.18,5.4)
  })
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
function swimmingInterior(){
  // Real mirror projection over the indoor water. Use local coordinates to
  // refract the lane lines and tile grid independently of the lake.
  const water=configureWater(new T.ShaderMaterial({side:T.DoubleSide,uniforms:{
    t:waterClock,tint:waterTint,fogColor:lakeMaterial.uniforms.fogColor,density:lakeMaterial.uniforms.density
  }}),.93)
  water.fragmentShader=water.fragmentShader.replace('vec3 body=tint*.27;',`
    vec2 local=mat2(.90602,.42322,-.42322,.90602)*(p+vec2(1058.,107.));
    vec2 under=local+vec2(slope.x,slope.y)*1.25;
    vec2 grid=abs(fract(under/.28)-.5);
    float tile=1.-smoothstep(.45,.51,max(grid.x,grid.y))*.23*(1.-smoothstep(.06,.38,fwidth(under.x)));
    float line=1.-smoothstep(.042,.063,abs(fract(under.x/2.5)-.5));
    line*=1.-smoothstep(22.22,22.40,abs(under.y-1.));
    float caustic=sin(under.x*6.+t+cos(under.y*5.-t))+cos(under.y*7.-t+sin(under.x*3.));
    vec3 body=mix(vec3(.015,.51,.70),vec3(.008,.055,.095),line*.97)*tile*(.78+.22*caustic);
  `).replace('.34+.60*fresnel','.165+.52*fresnel')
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
  box(0x929da4,0,8.63,-32.15,42.7,16.8,.54)
  for(let j=-7;j<=7;j++){
    windowPane(j*2.7,7.42,-31.84,2.54,2.61)
    if(j%2===0)windowPane(j*2.7,2.24,-31.84,1.73,3.07)
  }
  box(0x1c374d,0,12.5,-31.75,17,4.73,.32)
  sign('云南大学游泳馆',0,12.55,-31.52,14.8,2.72,'#ecf7ff')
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
  for(let j=0;j<=10;j++){
    const x=-12.5+j*2.5
    for(let k=0;k<125;k++){
      const c=[0xf1b01c,0x195998,0xc63826][floor(k/7)%3]
      part('post',c,x,.984,-23.8+k*.4,.082,.372,.082,0,matte,PI/2)
    }
    if(j===10)continue
    for(const z of [-25.28,27.28]){
      const u=x+1.25
      box(0xb8d4e2,u,1.07,z,.66,.45,.71)
      box(0xebf1ef,u,1.39,z,.73,.39,.68)
      box(0x316da5,u,1.62,z,.82,.12,.79)
      if(z<0){
        const map=texture(96,96,c=>{
          c.fillStyle='#f5f7ef';c.fillRect(0,0,96,96);c.font='bold 84px sans-serif';c.textAlign='center';c.fillStyle='#243d55';c.fillText(j,48,79)
        })
        const label=new T.Mesh(new T.PlaneGeometry(.33,.33),new T.MeshBasicMaterial({map}))
        const [xx,zz]=world(u,z+.349);label.position.set(xx,1.38,zz);label.rotation.y=angle;scene.add(label)
      }
    }
  }
}
