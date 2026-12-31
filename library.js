// Chenggong library. +z follows the centre line from the dome to the jets.
// Keep the orbit, walking tests, map and construction in one local frame.
const libraryAngle=2.649,libraryCos=cos(libraryAngle),librarySin=sin(libraryAngle)
function libraryPoint(x,y,z){
  return [194+x*libraryCos+z*librarySin,y,-472+z*libraryCos-x*librarySin]
}
function libraryLocal(x,z){
  const u=x-194,v=z+472
  return [u*libraryCos-v*librarySin,u*librarySin+v*libraryCos]
}
function onLibrarySquare(x,z){
  const [u,v]=libraryLocal(x,z)
  return abs(u)<57&&v>=44&&v<181
}
const librarySteps=[[0,24],[-26,9.6],[26,9.6]]
// Two runs of fifteen risers, with the same landing in the collision surface.
const libraryFlights=[[60,66.35],[67.65,74]]
function stairLevel(v){
  let y=5.3
  for(const [a,b] of libraryFlights)y-=2.52*clamp((v-a)/(b-a))
  return y
}
function libraryFloor(u,v){
  if(abs(u)>96||v< -77||v>180)return 0
  if(v>=45&&v<60&&abs(u)<38)return 5.3
  if(v>=60&&v<=74&&librarySteps.some(([x,w])=>abs(u-x)<=w/2))
    return stairLevel(v)
  return .26
}
function libraryPorticoFinish(base,area,shade){
  const material=base.clone()
  material.customProgramCacheKey=()=>base.customProgramCacheKey()+'-library-'+area
  material.onBeforeCompile=(shader,renderer)=>{
    base.onBeforeCompile(shader,renderer)
    // Local occlusion reduces sky and reflected light while the shadow map
    // and existing fixtures still supply direct sunlight and evening spill.
    shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>',`
      #include <aomap_fragment>
      vec3 porticoWorld=cameraPosition-vec3(dot(viewMatrix[0].xyz,vViewPosition),
        dot(viewMatrix[1].xyz,vViewPosition),dot(viewMatrix[2].xyz,vViewPosition));
      vec2 portico=mat2(${libraryCos.toFixed(8)},${librarySin.toFixed(8)},
        ${(-librarySin).toFixed(8)},${libraryCos.toFixed(8)})*(porticoWorld.xz-vec2(194.,-472.));
      ${shade}
      reflectedLight.indirectDiffuse*=1.-porticoShade;
      reflectedLight.indirectSpecular*=1.-.8*porticoShade;
    `)
    if(area==='pier'){
      shader.uniforms.wallPower=facadeLight
      shader.fragmentShader=wallWash+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        outgoingLight+=(diffuseColor.rgb+.045)*vec3(1.32,.63,.20)*wash(porticoWorld)*wallPower;
        #include <opaque_fragment>`)
    }
  }
  return material
}
function libraryWindowRecess(x,y,z,w,h){
  const head=y+h/2
  for(const s of sides)box(0xb08461,x+s*(w/2+.067),y,z,.134,h+.21,.24,0,masonry)
  box(0xa07655,x,head+.055,z,w+.28,.11,.26,0,masonry)
  box(coping,x,head+.162,z,w+.46,.104,.36)
}
function libraryRoof(){
  const metal=new T.MeshStandardMaterial({color:0x4c5d68,metalness:.58,roughness:.39,envMapIntensity:.73})
  metal.defines.USE_UV=1
  metal.onBeforeCompile=shader=>{
    cloudLighting(shader)
    shader.uniforms.patina={value:fineNoise}
    shader.fragmentShader='uniform sampler2D patina;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      vec2 panel=vUv*vec2(32.,9.);
      vec2 px=max(fwidth(panel),vec2(.001));
      vec2 edge=abs(fract(panel+.5)-.5);
      vec2 seam=clamp((.021-edge)/px+.5,0.,1.)*(1.-smoothstep(.09,.52,px));
      float tone=texture2D(patina,(floor(panel)+.5)/512.).r;
      vec4 runoff=texture2D(patina,vUv*vec2(3.3,.114));
      diffuseColor.rgb*=.89+.16*tone+.21*(runoff.b-.5)-.44*max(seam.x,seam.y);
      roughnessFactor+=.16*(runoff.g-.5)+.1*tone;
    `)
  }
  const dome=new T.Mesh(new T.SphereGeometry(12,96,36,0,TAU,0,PI/2),metal)
  dome.position.set(194,35.8,-472);dome.scale.y=.82;dome.castShadow=dome.receiveShadow=true;scene.add(dome)
  disc(coping,0,33.6,0,12.2,3.4)
  disc(glassBlue,0,34.5,0,12.26,1.94)
  for(const [y,r,h,c] of [[33.39,12.59,.18,0x8e887f],[33.53,12.68,.15,ivory],[35.6,12.62,.44,ivory],
    [35.88,12.27,.18,0x475563],[45.59,.91,.19,0x697b81],[45.73,.62,.13,0x97a3aa]])
    disc(c,0,y,0,r,h)
  for(let i=0;i<32;i++)frame(0,0,TAU*i/32,()=>{
    const point=a=>[0,35.8+9.89*sin(a),12.06*cos(a)]
    for(let j=0;j<18;j++)beam(0x798793,point(j*PI/36),point((j+1)*PI/36),.082,.113)
    box(plaster,0,34.5,12.28,.31,1.96,.32)
    for(const x of [-.69,.69])box(0x8899a2,x,34.5,12.25,.046,1.94,.078,0,casing)
    box(0x8c9a9f,0,34.83,12.276,2.39,.056,.076,0,casing)
  })
}
function library(){
  // Isolate the library's random pane colours from the rest of the campus.
  const previous=seed
  frame(194,-472,libraryAngle,()=>{
    box(0xd9d3c8,0,-1,51.5,192,2.52,257,0,stoneFinish)
    school(0,0,56,76,32,0,2,0)
    // A shallow ring parapet and four recessed roof lights around the drum.
    for(const s of sides){
      box(coping,s*27.8,32.73,0,.54,.84,76)
      box(coping,0,32.73,s*37.7,56,.84,.54)
      for(const z of [-21,21]){
        box(ivory,s*12,32.61,z,20,.55,11.4)
        box(0x627479,s*12,32.96,z,19.42,.21,10.8)
        for(let i=-5;i<=5;i++)box(0xb4b7ae,s*12+i*1.87,33.12,z,.12,.19,10.8)
      }
    }
    libraryRoof()
    for(const s of sides){
      school(s*52,0,48,76,23.3,0,1,0)
      // Long vertical reveals and a smaller band of attic windows under the eaves.
      frame(s*53,39,0,()=>{
        box(0xc67a54,0,11.7,0,42,23.4,2,0,masonry)
        for(let j=-6;j<=6;j++){
          const x=j*3.17
          box(sandstone,x,10.25,1,2.04,18.55,.18)
          for(let k=0;k<4;k++){
            const y=3.28+k*4.48
            windowPane(x,y,1.12,1.31,3.32)
            part('casement',0x625546,x,y,1.29,1.31,3.32,.141,0,casing)
            libraryWindowRecess(x,y,1.29,1.31,3.32)
            box(coping,x,y-1.73,1.28,1.72,.145,.41)
            box(0xa17d63,x,y-1.83,1.25,1.58,.061,.32,0,masonry)
          }
          const y=21.64
          box(0xa7795d,x,y,1.04,1.64,2.37,.17,0,masonry)
          windowPane(x,y,1.07,1.25,2.1)
          part('casement',0x625546,x,y,1.22,1.25,2.1,.17,0,casing)
          box(0xb1997e,x,y-1.07,1.15,1.65,.10,.38)
        }
        for(const y of [1.1,19.74,23.19])box(coping,0,y,1.16,42,.44,.61)
        box(0xae8666,0,22.94,1.14,42,.081,.46,0,masonry)
        for(const x of [-20.51,20.51]){
          part('post',0x846c54,x,11.72,1.28,.102,22.8,.102,0,casing)
          for(let i=0;i<7;i++)box(0x655545,x,1.66+3.23*i,1.21,.25,.071,.44,0,casing)
        }
      })
      // The two square belvederes have recessed paired windows and a single arch.
      frame(s*78,38,0,()=>{
        mark(0,0,11.5,12)
        box(brick,0,17,0,11.5,34,12,0,masonry)
        for(const [y,h,d] of [[.82,1.6,12.5],[27.8,.58,12.9],[28.45,.72,13.6],[34,.44,12.7],[34.6,.68,13.8]])
          box(plaster,0,y,0,d,h,d+.3)
        for(let i=0;i<4;i++)frame(0,0,i*PI/2,()=>{
          const face=i%2?5.76:6.01
          box(0xe6b47c,0,14.44,face,5.05,26.2,.36)
          for(const side of sides){
            box(coping,side*2.66,14.43,face+.22,.36,26.2,.4)
            for(let j=0;j<5;j++)windowPane(side*.78,4.64+4.8*j,face+.22,1.13,3.56)
            box(plaster,side*1.73,30,face+.17,.58,2.64,.6)
          }
          box(0x463735,0,29.93,face,2.92,2.44,.18)
          part('disk',0x463735,0,31.1,face,1.46,.22,1.46,0,matte,PI/2)
          arch(0,31.1,face+.23,1.46,.56,.64,plaster)
        })
      })
    }
    libraryEntrance()
    libraryGarden()
    libraryFountain()
  })
  seed=previous
  // The original library consumed 4,285 draws in school() and windowPane().
  for(let i=0;i<4285;i++)rand()
}
function libraryStair(x,w){
  const y=stairLevel(67),step=6.35/15
  cutBlock(0xcec0ad,x,y-.141,67,w,.282,1.31)
  // A dark inset and a narrow lip catch light on the leading edge.
  for(const [a,b] of libraryFlights){
    for(let i=0;i<15;i++){
      const z=a+step*(i+.5),top=stairLevel(z)
      cutBlock(0xdcd2c6,x,top-.117,z,w,.234,step+.007)
      for(const inset of [.063,.088])
        box(0x776f64,x,top-.003,z+step*.5-inset,w-.16,.01,.012)
      box(0xb9ad99,x,top-.039,z+step*.5,w,.017,.027)
    }
  }
  for(const s of sides){
    const u=x+s*(w/2+.2),railX=u-s*.51
    for(const [a,b] of [...libraryFlights,[66.35,67.65]]){
      const h=stairLevel(a),l=stairLevel(b)
      beam(plaster,[u,h+.34,a],[u,l+.34,b],.85,1.07)
      for(const dy of [.74,1.09])beam(iron,[railX,h+dy,a],[railX,l+dy,b],.058,.055)
      for(const side of sides){
        const v=u+side*.36
        quad(0xb9b4ac,[v,.24,a],[v,h,a],[v,l,b],[v,.24,b])
      }
    }
    for(const [a,b] of libraryFlights)for(let j=0;j<=4;j++){
      const v=mix(a,b,j/4),base=stairLevel(v)
      post(iron,railX,base+.50,v,.037,1.19)
      if(j===0||j===4){
        box(ivory,u,base+.44,v,1,.99,.67)
        cutBlock(0xe3dbcd,u,base+.97,v,1.08,.1,.74)
        box(iron,u,base+.48,v+.342,.53,.204,.036)
        box(0xffdfac,u,base+.445,v+.366,.416,.081,.021,0,lightMat)
        warmPool(u-s*.84,base+.028,v,1.73,1.24)
      }
    }
  }
}
function libraryEntrance(){
  const door=pane.clone()
  CampusRender.glazing(door,skyUniform,fineNoise,facadeLight,rainFilm,'entry')
  const band=new T.MeshStandardMaterial({map:texture(1024,96,(c,w,h)=>{
    c.fillStyle='#d7e1dc';c.fillRect(0,0,w,h)
    c.fillStyle='#436561';c.fillRect(0,5,w,5);c.fillRect(0,86,w,5)
    c.textAlign='center';c.textBaseline='middle'
    c.font='bold 54px "Noto Serif CJK SC",serif'
    c.fillText('云南大学图书馆',w/2,h/2)
    for(const x of [220,804])for(const s of sides){
      c.beginPath()
      c.moveTo(x+s*3,68);c.lineTo(x+s*3,36)
      c.quadraticCurveTo(x+s*14,21,x+s*38,24)
      c.lineTo(x+s*38,56);c.quadraticCurveTo(x+s*14,53,x+s*3,68)
      c.fill()
    }
  }),roughness:.59})
  const landing=libraryPorticoFinish(stoneFinish,'landing',`
    float bay=abs(portico.x-clamp(floor(portico.x/5.28+.5),-4.,4.)*5.28);
    float row=min(abs(portico.y-46.4),abs(portico.y-52.6));
    float foot=length(max(vec2(bay,row)-.665,vec2(0.)));
    float under=(1.-smoothstep(20.,23.4,abs(portico.x)))*(1.-smoothstep(48.,54.5,portico.y));
    float backing=1.-smoothstep(45.78,47.08,portico.y);
    float top=smoothstep(5.25,5.30,porticoWorld.y);
    float porticoShade=top*(.22*under+.23*under*backing+.47*exp(-4.7*foot));`)
  const pier=libraryPorticoFinish(dressedStone,'pier',`
    float foot=1.-smoothstep(5.52,6.7,porticoWorld.y);
    float head=smoothstep(12.65,14.33,porticoWorld.y);
    float rear=1.-smoothstep(46.3,47.6,portico.y);
    float baseJoint=exp(-12.*max(0.,porticoWorld.y-5.3));
    float porticoShade=.27*foot+.42*head+.16*rear+.34*baseJoint;`)
  const soffit=libraryPorticoFinish(stoneFinish,'soffit',`
    float bay=abs(portico.x-clamp(floor(portico.x/5.28+.5),-4.,4.)*5.28);
    float row=min(abs(portico.y-46.4),abs(portico.y-52.6));
    float head=length(max(vec2(bay,row)-.665,vec2(0.)));
    float rear=1.-smoothstep(45.55,49.8,portico.y);
    float bottom=1.-smoothstep(14.34,14.48,porticoWorld.y);
    float porticoShade=bottom*(.29*rear+.39*(1.-smoothstep(.02,1.12,head)));
    // The two rows of recessed fixtures only illuminate the underside.
    float lampZ=min(abs(portico.y-47.45),abs(portico.y-51.05));
    vec2 lampDelta=vec2(2.64-bay,lampZ);
    float ring=dot(lampDelta,lampDelta);
    totalEmissiveRadiance+=vec3(1.,.55,.21)*wallPower*bottom*
      (.37*exp(-ring*4.7)+.09*exp(-ring*.56));`)
  mark(0,41.5,64,8)
  box(0xc87c57,0,11.54,41,64,23.08,9,0,masonry)
  box(0x373e43,0,24,40,56,16,9)
  for(const s of sides)for(const side of sides)for(let k=0;k<4;k++)
    box(0x553a2e,s*25.8+side*.72,10+k*2.29,45.54,.63,.7,.12)
  for(const s of sides){
    box(plaster,s*21.05,23,45.81,12.7,.48,1.14)
    for(let i=0;i<4;i++)box(sandstone,s*(16.45+i*3.1),23.65,45.77,.24,1.05,.86)
    box(plaster,s*21.05,24.26,45.88,12.9,.34,1.24)
  }
  for(let i=-7;i<=7;i++){
    const x=i*3.66,h=abs(i)<=4?15:6.71,y=31-h/2
    box(0xf1d7a6,x,y,45.61,.88,h,1.1)
    for(const s of sides)box(0xcfb993,x+s*.38,y,46.18,.072,h,.097)
    box(plaster,x,30.41,45.79,1.13,.65,1.23)
    if(i===7)continue
    for(let k=0;k<4;k++){
      const v=17.69+k*3.71
      if(abs(i+.5)>4&&k<2)continue
      windowPane(x+1.83,v,45.41,3.18,3.65)
      box(0x393e3c,x+1.83,v-1.78,45.64,3.05,.12,.22,0,casing)
      box(0x476771,x+1.83,v-1.34,45.57,2.87,.78,.065,0,casing)
    }
  }
  for(const [y,h,d] of [[31.06,.47,1.24],[31.98,1.4,1.3],[32.8,.34,2.14]])
    box(plaster,0,y,45.7,57.6,h,d)
  box(0xa28a6c,0,30.985,45.91,57.43,.10,.86,0,masonry)
  for(let i=-22;i<=22;i++)box(coping,i*1.25,31.95,46.42,.25,1.25,.34)
  // Recessed doors, grey granite canopy, and two ranks of square piers.
  box(0xafa696,0,2.62,52.5,76,5.28,15,0,stoneFinish)
  box(0xe8e0d2,0,5.13,52.5,76,.34,15,0,landing)
  // Recessed bronze framing between the doors and upper lights.
  box(0x29333a,0,9.96,45.56,42,9.43,.21,0,casing)
  box(0x535454,0,9.25,45.71,42.1,.135,.15,0,casing)
  // Panel joints, downlights and deep bronze surrounds below the canopy.
  for(let j=-12;j<=12;j++)box(0x565550,j*1.76,14.331,49.92,.035,.03,8.39)
  for(let j=0;j<6;j++)box(0x565550,0,14.33,46.1+j*1.47,44.5,.026,.033)
  for(const s of sides)box(0x676660,s*22.16,14.316,49.9,.055,.047,8.82,0,casing)
  box(0x676660,0,14.316,54.05,44.36,.047,.055,0,casing)
  for(const s of sides){
    box(0x776a54,0,14.309,49.6+s*3.67,44.4,.071,.26,0,casing)
    box(0xffd39d,0,14.27,49.6+s*3.67,44.28,.021,.113,0,lightMat)
  }
  for(let i=-4;i<=4;i++){
    const x=i*5.28
    for(const z of [46.4,52.6]){
      // Recess the backing into the joints between the seven shaft courses.
      box(0x857c6f,x,9.96,z,.964,9.43,.964)
      const height=(14.09-5.86)/7
      for(let k=0;k<7;k++){
        const color=[0xc5bfb4,0xc8c2b7,0xc3beb5][(i+k+5)%3]
        cutBlock(color,x,5.86+height*(k+.5),z,1.02,height-.009,1.02,0,pier)
      }
      cutBlock(0xd9d3c7,x,5.58,z,1.33,.56,1.33,0,pier)
      cutBlock(0xe1dacc,x,14.34,z,1.33,.50,1.33,0,pier)
      for(const y of [5.89,14.06])cutBlock(0xb2a895,x,y,z,1.12,.105,1.12,0,pier)
    }
    if(i<4){
      box(0x343e42,x+2.64,9.96,45.71,.115,9.44,.14,0,casing)
      for(const z of [47.45,51.05]){
        disc(0x5a5141,x+2.64,14.296,z,.24,.09)
        part('disk',0xffe7cc,x+2.64,14.239,z,.171,.036,.171,0,lightMat)
        warmPool(x+2.64,5.296,z,5.7,5.84)
      }
      cutBlock(0x998b7c,x+2.64,5.302,45.99,4.29,.048,.62)
      for(const j of [-1,1]){
        const u=x+2.64+j*1.18
        for(const [y,h] of [[7.25,3.92],[11.99,5.4]]){
          registerPane(u,y,45.715,2.28,h)
          part('plane',0xc1d8de,u,y,45.715,2.28,h,1,0,door)
          for(const s of sides)box(0x625444,u+s*1.101,y,45.754,.076,h,.123,0,casing)
        }
        for(const y of [8.36,11.72,13.67])box(0x5a5041,u,y,45.76,2.27,.088,.108,0,casing)
        part('plane',0xffffff,u,6.53,45.73,2.12,.194,1,0,band)
        box(0x725c3d,u,8.22,45.823,2.13,.034,.112,0,casing)
        box(0x4b4740,u+j*.69,8.13,45.836,.48,.124,.16,0,casing)
        box(0x766957,u,5.43,45.74,2.26,.22,.055,0,casing)
        for(const y of [6.56,7.2])box(0x82735c,u-j*.84,y,45.787,.067,.065,.148,0,casing)
        box(coping,u-j*.84,6.88,45.86,.061,.83,.061,0,casing)
      }
    }
  }
  box(0xb0aaa0,0,14.62,49.7,44.8,.56,9,0,soffit)
  box(0xd0c9c1,0,15.77,49.7,45.6,1.94,9.3,0,stoneFinish)
  box(plaster,0,16.84,49.7,46.2,.27,9.65)
  for(const y of [14.87,16.59])box(0x81745e,0,y,54.385,45.72,.101,.144,0,casing)
  box(0xffdeb5,0,14.745,54.19,44.78,.068,.10,0,lightMat)
  for(let j=-9;j<=9;j++)box(0xafa89e,j*2.32,15.74,54.36,.033,1.77,.035)
  for(const [x,w] of librarySteps)libraryStair(x,w)
  for(const s of sides)for(let j=0;j<4;j++){
    const z=61.75+3.5*j,h=4.4-1.14*j
    box(coping,s*16.6,h/2,z,8.04,h,3.48)
    box(j%2?0x8b4142:0x5e733e,s*16.6,h+.16,z,7.86,.36,3.41)
    for(let i=-3;i<=3;i++)campusPlants.shrub(s*16.6+i,h+.41,z,1.08,rgb(j%2?0x8b4142:0x5e733e))
  }
}

// Keep the actual four-sided footprints of the east and west annexes.
function libraryAnnex(ring){
  for(const y of [7.82,14.75]){
    const slab=meshRing(ring,y)
    for(let k=0;k<slab.length;k+=9)triangle(0xb9aca0,slab.slice(k,k+3),slab.slice(k+3,k+6),slab.slice(k+6,k+9))
  }
  const center=bounds(ring)
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],w=hypot(x-u,z-v)
    const yaw=Math.atan2(z-v,u-x)
    const direction=(center.x-x)*sin(yaw)+(center.z-z)*cos(yaw)>0?PI:0
    frame((x+u)/2,(z+v)/2,yaw+direction,()=>{
      box(plaster,0,15.23,0,w+.45,.47,.53)
      box(0x789343,0,14.91,-2,w,.39,3.18)
      box(0x8a8376,0,15.23,-3.71,w,.57,.31)
      box(0xbb7752,0,7.48,0,w+.8,.88,1.36)
      box(0xd18e63,0,14.36,0,w+.8,1.24,1.36)
      box(coping,0,15,0,w+.92,.17,1.52)
      box(0x465763,0,7.04,-2.19,w+4.1,13.97,.57)
      const n=Math.round(w/4),step=w/n
      for(let j=0;j<n;j++){
        const a=(j+.5)*step-w/2
        for(const dy of [0,1]){
          const y=3.71+7.07*dy
          part('plane',0xb1cbd4,a,y,-1.86,step,6.01,1,0,pane)
          box(0x9f8b72,a-step/2,y,-1.71,.17,6.2,.19)
          if(j%3===0)box(dy?brick:ivory,a-step/2,y,-.64,dy?1.59:.87,6.82,1.73)
        }
      }
    })
  }
}
function libraryGarden(){
  // The clipped parterre has five dark keys, separated by yellow-green foliage.
  box(0x49332c,0,.4,99,30,.29,12)
  for(let i=-4;i<=4;i++){
    const x=i*3.27
    box(0xa9ad38,x,.62,99,3.05,.4,11.4)
    for(let j=0;j<10;j++)for(const s of sides)
      campusPlants.shrub(x+s*.73,.91,94+j*1.12,.98,rgb(0xafb33c))
    if(i%2===0){
      box(0x662b45,x,1.06,96.55,2.04,.66,6.61)
      for(let j=0;j<6;j++)campusPlants.shrub(x,1.52,93.89+j*1.08,1.21,rgb(0x783352))
    }
  }
  for(const s of sides){
    // Ground-floor planting below the reading-room wings.
    box(coping,60*s,.43,49.6,42,.4,8.5)
    box(0x58713c,60*s,.67,49.6,41.57,.26,8.1)
    for(let j=0;j<31;j++)campusPlants.shrub(s*(40+j*1.33),1.05,53,1.15,rgb(0x58703c))
    for(const [x,z] of [[45,64],[45,78],[45,92],[45,106],[21,95],[30,95]]){
      box(coping,s*x,.38,z,3.92,.26,3.92)
      box(x===45?0x594331:0x748548,s*x,.51,z,3.61,.17,3.61)
      tree(s*x,z,x>40?9.5:7.6,'elm',.57)
    }
    for(const z of [76,108,159])lamp(s*51,.26,z)
    for(const z of [128,145]){
      box(coping,s*47,.37,z,4.61,.26,11.9)
      box(0x69843f,s*47,.54,z,4.26,.17,11.52)
      for(const dz of [-3,3])libraryPalm(s*47,z+dz)
    }
    for(const x of [18,36,54])box(0xb4ab9e,s*x,.27,121,.23,.018,117,0,stoneFinish)
    for(let j=0;j<6;j++)box(0xb4ab9e,s*45,.28,82+17*j,90,.022,.2,0,stoneFinish)
  }
  for(const [x,z,a] of [[-15,85,.8],[-14,84.5,1],[25,107,-.4],[-27,163,2],[-28,163.5,2.3],[8,57,0],[4.5,67,PI]])
    pedestrian(x,libraryFloor(x,z),z,a)
  pedestrian(12.2,.79,74.21,0,'reading')
  for(const x of [-8.4,-8])pedestrian(x,.26,78,PI/2,'walking')
}
// Union the projected limbs in a small mask so overlaps never darken twice.
// The static campus shadow atlas can remain cached while the students walk.
function walkingShadow(width=1.42,receiver=null){
  const map=texture(64,128,()=>{}),c=map.image.getContext('2d')
  if(receiver){map.generateMipmaps=false;map.minFilter=T.LinearFilter}
  const shadow=new T.Mesh(receiver?.geometry??forms.plane,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  shadow.visible=false;scene.add(shadow)
  c.lineCap='round';c.strokeStyle='#172437'
  let ca,sa,stretch
  return {
    start(mesh,sun,enabled=true){
      shadow.visible=enabled&&mesh.visible&&sun.y>.04
      if(!shadow.visible)return
      const yaw=Math.atan2(-sun.x,-sun.z)
      stretch=hypot(sun.x,sun.z)/max(.215,sun.y)
      ca=cos(mesh.rotation.y-yaw);sa=sin(mesh.rotation.y-yaw)
      const pad=width>2?1.05:.675,length=1.85*stretch+pad*2
      shadow.material.opacity=.45*smooth(.04,.28,sun.y)*(1-.78*skyUniform.storm.value)
      if(receiver)receiver.project(mesh.position,yaw,stretch,width,length)
      else{
        shadow.position.copy(mesh.position).addScaledVector(V(sin(yaw),0,cos(yaw)),stretch*.925)
        shadow.position.y=mesh.position.y+.036;shadow.scale.set(width,length,1)
        shadow.rotation.set(-PI/2,yaw,0,'YXZ')
      }
      c.resetTransform();c.clearRect(0,0,64,128)
      c.setTransform(64/width,0,0,128/length,32,128*pad/length)
      map.needsUpdate=true
    },
    line(width,x,y,z,u,v,w){
      if(!shadow.visible)return
      c.lineWidth=width;c.beginPath()
      c.moveTo(x*ca+z*sa,z*ca-x*sa+y*stretch)
      c.lineTo(u*ca+w*sa,w*ca-u*sa+v*stretch);c.stroke()
    }
  }
}
// Two companions follow a stadium-shaped route across the forecourt.
const libraryWalkers={
  pair:[],last:-1,sun:V(),
  startTime:0,
  restart(){this.startTime=breezeTime.value;this.last=-1},
  add(mesh,joints,route){
    mesh.receiveShadow=true;mesh.visible=false
    const p=mesh.geometry.attributes.position
    p.setUsage(T.DynamicDrawUsage)
    mesh.geometry.boundingSphere.radius+=.34
    const shadow=new T.Mesh(forms.plane,ao)
    shadow.rotation.x=-PI/2;shadow.scale.set(.91,1.51,1);shadow.position.y=.025
    mesh.add(shadow)
    const normal=mesh.geometry.attributes.normal
    normal.setUsage(T.DynamicDrawUsage)
    const umbrella=route?null:campusWeather.umbrella(mesh,this.pair.length)
    this.pair.push({mesh,p,rest:p.array.slice(),normal,normals:normal.array.slice(),joints,route,umbrella,shade:walkingShadow()})
    scene.add(mesh)
  },
  update(eye,time){
    const near=eye.distanceToSquared(fountainCenter)<280*280
    const station=northShuttle.near(eye)
    const tick=near||station?floor(time*24):-1
    const raining=rainfall.value>.01
    if(tick===this.last&&station===this.station&&near===this.near&&this.rain===rainfall.value&&this.sun.equals(skyUniform.sunDir.value))return
    this.rain=rainfall.value
    this.station=station;this.near=near
    this.sun.copy(skyUniform.sunDir.value)
    this.last=tick
    this.pair.forEach(({mesh,p,rest,normal,normals,joints,route,umbrella,shade},i)=>{
      mesh.visible=route?station:near
      if(!mesh.visible){shade.start(mesh,this.sun);return}
      const pose=route?.pose(mesh)
      const localTime=max(0,tick/24-this.startTime)
      const period=pose ? .71 : 1.01+i*.037,phase=pose?pose.phase:localTime/period+i*.16
      let speed=pose?.speed??1.24
      if(!pose){
        const length=54,half=length+5*PI
        const d=(18.6+i*.43+localTime*speed)%(2*half)
        const sign=d<half?1:-1,u=d%half
        const theta=max(0,u-length)/5,r=4.49+i*1.02
        const x=sign*(min(u,length)-length/2+r*sin(theta)),z=-sign*r*cos(theta)
        if(theta>0)speed*=r/5
        mesh.position.set(...libraryPoint(x,.26,83+z))
        mesh.rotation.y=libraryAngle+PI/2-theta+(sign<0?PI:0)
      }
      const stride=pose?min(1,speed/1.48):1
      const hip=mix(.904,.852+.034*sin(TAU*phase)**2,stride),dy=hip-.912
      const hand=i%2?1:-1
      if(umbrella){
        umbrella.visible=raining
        const opening=.09+.91*smooth(.01,.28,rainfall.value)
        umbrella.scale.set(opening,1,opening).multiplyScalar(smooth(.01,.09,rainfall.value))
        umbrella.position.set(hand*.23,1.14+dy,.345)
        umbrella.rotation.set(-.29+.017*sin(phase*TAU),0,-hand*.16)
      }
      shade.start(mesh,this.sun,pose?.shadow)
      shade.line(.392,0,hip+.064,0,0,hip+.37,-.04)
      shade.line(.208,0,hip+.54,.022,0,hip+.72,.04)
      function rotate(joint,end,angle,base,target,z){
        const c=cos(angle),s=sin(angle)
        for(let k=joint.start;k<end;k++){
          const j=k*3,y=rest[j+1]-base
          p.setXYZ(k,rest[j],target+c*y-s*rest[j+2],z+s*y+c*rest[j+2])
          normal.setXYZ(k,normals[j],c*normals[j+1]-s*normals[j+2],s*normals[j+1]+c*normals[j+2])
        }
      }
      // Hold the planted foot still in world space, then swing it forward.
      // Solve the two fixed-length leg segments in the sagittal plane.
      for(const side of sides){
        const f=(phase+(side<0?.5:0))%1,t=max(0,2*f-1)
        const reach=period*speed*.25*(f<.5?1.-4*f:2*smooth(0,1,t)-1.)
        const ankle=.105+stride*.125*sin(PI*t)**2+(pose?pose.step(reach):0)
        const span=hypot(hip-ankle,reach)
        const thigh=-Math.atan2(reach,hip-ankle)-Math.acos(clamp((.422**2+span**2-.385**2)/(.844*span),-1,1))
        const kneeY=hip-.422*cos(thigh),kneeZ=-.422*sin(thigh)
        const carrying=umbrella&&raining&&side===hand
        const arm=carrying?-.55:.36*stride*cos(TAU*f)-.045
        const sx=.112*side
        shade.line(.158,sx,hip,0,sx,kneeY,kneeZ)
        shade.line(.136,sx,kneeY,kneeZ,sx,ankle,reach)
        shade.line(.124,sx,ankle,reach-.036,sx,ankle-.05,reach+.15)
        shade.line(.133,sx*1.79,hip+.45,0,sx*2.1,hip,-.44*sin(arm-.12))
        for(let j=0;j<joints.length;j++){
          const joint=joints[j],end=joints[j+1]?.start??p.count
          if(joint.side!==side)continue
          switch(joint.name){
            case 'thigh':rotate(joint,end,thigh,.912,hip,0);break
            case 'shin':rotate(joint,end,-Math.atan2(reach-kneeZ,kneeY-ankle),.49,kneeY,kneeZ);break
            case 'shoe':rotate(joint,end,.32*stride*sin(PI*t)**2,.105,ankle,reach);break
            case 'arm':rotate(joint,end,arm,1.37,1.37+dy,0);break
            case 'forearm':rotate(joint,end,carrying?-1.53:arm-.33,1.1,1.37+dy-.27*cos(arm),-.27*sin(arm));break
          }
        }
      }
      rotate(joints[joints.length-1],p.count,.052,.912,hip,0)
      p.needsUpdate=normal.needsUpdate=true
    })
  }
}
// The planted strip and the furniture leave the three stair approaches clear.
// Store the local rectangles separately from the building map.
const libraryFixtures=[]
function libraryFurniture(){
  const notice=texture(768,768,(c,w,h)=>{
    c.fillStyle='#ebdfc4';c.fillRect(0,0,w,h)
    c.fillStyle='#1b4946';c.fillRect(0,0,w,128)
    c.fillStyle='#ffefd2';c.font='bold 57px "Noto Serif CJK SC",serif'
    c.fillText('云南大学图书馆',52,85)
    c.fillStyle='#ac4934';c.beginPath();c.arc(567,386,122,0,TAU);c.fill()
    c.fillStyle='#143f3c';c.font='bold 94px "Noto Serif CJK SC",serif'
    c.fillText('四季阅读',50,281)
    c.font='30px serif';c.fillText('YUNNAN UNIVERSITY   /   LIBRARY',58,342)
    for(let i=0;i<12;i++){
      c.strokeStyle=i%2?'#28605b':'#153f3b';c.lineWidth=8;c.beginPath()
      c.moveTo(4,421+i*22);c.quadraticCurveTo(218,380+i*22,388,565+i*17)
      c.quadraticCurveTo(543,433+i*22,764,426+i*22);c.stroke()
    }
  })
  const poster=new T.MeshLambertMaterial({map:notice})
  poster.onBeforeCompile=shader=>{
    shader.uniforms.readingLight=pathPower
    shader.fragmentShader='uniform float readingLight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float strip=(1.-.61*abs(vMapUv.x-.5))*(.26+.78*pow(clamp(vMapUv.y,0.,1.),1.6));
      outgoingLight+=diffuseColor.rgb*vec3(1.,.71,.45)*readingLight*strip;
      #include <opaque_fragment>`)
  }
  for(const s of sides){
    const face=-s*PI/2
    for(const z of [85,100]){
      libraryFixtures.push([40*s,z,1.36,2.3])
      const x=40.52*s,v=z+1.53
      // Shielded path light beside the reading bench. Bake the spill with
      // the rest of the campus lamps, including the wet pavement pass.
      libraryFixtures.push([x,v,.34,.34])
      for(const [h,r,d] of [[.31,.176,.10],[.52,.113,.45],[1.74,.052,2.22],[2.86,.23,.08],[3.16,.33,.067]])
        part('post',0x34423e,x,h,v,r,d,r,0,casing)
      part('disk',0xffecd3,x,3.01,v,.178,.22,.178,0,lightMat)
      part('cone',0x37413d,x,3.245,v,.34,.14,.34,0,casing)
      for(let k=0;k<6;k++)post(iron,x+.184*sin(k*PI/3),3.01,v+.184*cos(k*PI/3),.013,.25)
      const [u,w]=world(x,v)
      bulbs.push(u,3.01,w)
      warmPool(x,.266,v,6.7,6.7)
      shade(x,.21,v,1.13,1.13)
    }
    for(const z of [64,78,92,106])libraryFixtures.push([45*s,z,3.9,3.9])
    for(const z of [85,105,95])for(const x of [21,30])libraryFixtures.push([x*s,z,z===95?3.92:.59,z===95?3.92:.59])
    // Twin bins with inset openings, slatted sides and folded metal lids.
    frame(s*40,82.88,face,()=>{
      for(const j of sides){
        const x=.262*j
        box(0x34413e,x,.768,0,.508,.947,.48,0,casing)
        box(0x141f20,x,1.064,.241,.39,.146,.023)
        box(j<0?0x235271:0x427459,x,1.186,.25,.45,.06,.035)
        for(let i=-3;i<=3;i++)box(0x8b6445,x+.062*i,.651,.247,.047,.591,.038)
      }
      box(0x485752,0,1.264,0,1.116,.084,.574,0,casing)
      shade(0,.26,0,1.78,1.16)
    })
    libraryFixtures.push([40*s,82.88,.57,1.13])
    frame(s*42.6,87.78,face,()=>{
      for(const j of sides){
        box(iron,j*.872,1.625,0,.102,2.73,.173,0,casing)
        box(iron,j*.872,.329,0,.23,.143,.298,0,casing)
      }
      box(0x77593e,0,1.91,0,1.72,1.72,.13)
      box(iron,0,2.948,0,2.07,.089,.57,0,casing)
      box(0xffe4be,0,2.89,.187,1.66,.039,.086,0,lightMat)
      warmPool(0,.265,.42,2.61,1.73)
      part('plane',0xffffff,0,1.91,.067,1.59,1.59,1,0,poster)
      shade(0,.26,0,2.5,1.05)
    })
    libraryFixtures.push([42.6*s,87.78,.55,2.02])
    frame(41.8*s,71,face,()=>{
      for(let i=-3;i<=3;i++){
        const x=i*.82
        for(const z of [-.74,-.11])post(iron,x,.561,z,.026,.6)
        beam(iron,[x,.86,-.74],[x,.86,-.11],.054)
        if(i===0||i===s*2)continue
        frame(x+.15,0,PI/2+.087*sin(i*1.7),()=>libraryBicycle([0x326361,0xb47137,0x773f39,0x486275][(i+3)%4]))
      }
    })
    libraryFixtures.push([s*41.8,71,2.04,5.9])
  }
}
function libraryBicycle(color,base=.26){
  forms.bikeWheel??=new T.TorusGeometry(1,.061,7,36)
  forms.bikeRim??=new T.TorusGeometry(1,.023,5,36)
  const y=base+.347
  for(const x of [-.544,.544]){
    part('bikeWheel',0x252827,x,y,0,.325,.325,.325)
    part('bikeRim',0xbab9ae,x,y,0,.301,.301,.301,0,casing)
    for(let j=0;j<8;j++){
      const a=j*PI/8,u=.3*cos(a),v=.3*sin(a)
      beam(0x898986,[x+u,y+v,0],[x-u,y-v,0],.005)
    }
  }
  const rear=[-.544,y,0],front=[.544,y,0],axle=[-.064,base+.280,0],seat=[-.19,base+.764,0],head=[.35,base+.773,0]
  for(const [a,b] of [[seat,rear],[rear,axle],[axle,head],[axle,seat],[seat,head],[head,front]])beam(color,a,b,.037)
  beam(iron,seat,[-.216,base+.873,0],.032)
  part('crown',0x403733,-.223,base+.885,0,.133,.039,.077)
  beam(iron,head,[.373,base+.959,0],.029)
  beam(iron,[.373,base+.959,-.279],[.373,base+.959,.279],.024)
  for(const s of sides){
    beam(iron,[.373,base+.959,s*.266],[.263,base+.995,s*.266],.043)
    beam(iron,axle,[-.064+s*.107,base+.280+s*.051,s*.097],.016)
    box(0x2c3030,-.064+s*.107,base+.280+s*.051,s*.145,.075,.021,.102)
  }
  part('post',0x4b504f,-.064,base+.280,.036,.084,.043,.084,0,casing,PI/2)
  beam(iron,axle,[-.16,base,-.144],.018)
  shade(0,base,0,2.32,.54)
}
function libraryPalm(x,z){
  const h=5.76+.6*sin(x+z)
  post(0x795742,x,h/2,z,.22,h)
  for(let j=0;j<13;j++)post(0x967457,x,h-j*.3,z,.25,.107)
  for(let j=0;j<20;j++){
    const a=j*2.4+x,bend=j/20,dx=cos(a),dz=sin(a)
    const point=(t,w)=>[x+dx*t*(1.72+bend)-dz*w,h+3.72*t-(1.84+3.36*bend)*t*t,z+dz*t*(1.72+bend)+dx*w]
    for(let k=0;k<10;k++){
      const t=k/10,leaf=.52*sin(PI*t)+.08
      for(const s of sides){
        const tip=point(t+.18,s*leaf);tip[1]-=leaf*.53
        triangle([0x4b692e,0x677e33,0x859440][(j+k)%3],point(t,0),point(t+.117,0),tip)
      }
    }
  }
  shade(x,.63,z,4,6)
}

// The pool outline is used for stone coping, triangulated water, map and walking.
// Adjacent basins share their stepped divider, built only on the uphill side.
const libraryPools=[],libraryPump={value:1},fountainCenter=V(...libraryPoint(0,1,139))
function libraryFountain(){
  const positions=[],coords=[],jets=[]
  function divider(z){
    return [[-37,z],[-16,z],[-16,z+2.6],[16,z+2.6],[16,z],[37,z]]
  }
  const top=[[-41,114],[-15,114],[-15,115.4],[-8,115.4]]
  for(let i=1;i<24;i++)top.push([-8*cos(i*PI/24),115.4+3.4*sin(i*PI/24)])
  top.push([8,115.4],[15,115.4],[15,114],[41,114])
  const right=[[41,114],[41,119],[39,119]]
  for(let i=1;i<=9;i++)right.push([34+5*cos(i*PI/18),119+5*sin(i*PI/18)])
  right.push([34,126],[37,126],[37,129.4])
  const edge=[[37,142.4],[41,142.4],[41,152],[38,152]]
  for(let i=1;i<=9;i++)edge.push([33+5*cos(i*PI/18),152+5*sin(i*PI/18)])
  edge.push([33,159.5],[5.1,159.5])
  const arc=[]
  for(let i=1;i<24;i++)arc.push([5.1*cos(i*PI/24),159.5+5.1*sin(i*PI/24)])
  const flip=pts=>pts.map(([x,z])=>[-x,z]).reverse()
  const a=divider(129.4),b=divider(142.4)
  function pool(ring,y,skip){
    libraryPools.push({ring,y})
    const xyz=meshRing(ring,y)
    for(let i=0;i<xyz.length;i+=3){
      const x=xyz[i],z=xyz[i+2],[u,v]=world(x,z)
      positions.push(u,y,v);coords.push(x,z)
    }
    for(let i=skip;i<ring.length;i++){
      const p=ring[i],q=ring[(i+1)%ring.length]
      const w=hypot(q[0]-p[0],q[1]-p[1])
      frame((p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(p[1]-q[1],q[0]-p[0]),()=>{
        box(0x8c8984,0,y/2+.12,0,w+.14,y-.08,.56,0,stoneFinish)
        if(w>1.4)cutBlock(0xb3aca3,0,y+.11,0,w+.015,.17,.76)
        else box(0xb3aca3,0,y+.11,0,w+.084,.17,.76,0,stoneFinish)
      })
    }
  }
  pool([...top,...right.slice(1,-1),...a.slice().reverse(),...flip(right).slice(1,-1)],1.12,0)
  pool([...a,...b.slice().reverse()],.84,a.length-1)
  pool([...b,...edge.slice(1),...arc,...flip(edge).slice(0,-1)],.56,b.length-1)
  // All three steps share one reflection at the middle waterline.
  const water=configureWater(new T.ShaderMaterial({side:T.DoubleSide,defines:{FOUNTAIN:1},uniforms:{
    t:waterClock,tint:waterTint,fogColor:lakeMaterial.uniforms.fogColor,density:lakeMaterial.uniforms.density,
    pump:libraryPump,basinLights:facadeLight
  }}),.84)
  function jet(x,y,z,h,r){
    part('post',0x4a4339,x,y+.021,z,r*1.38,.064,r*1.38,0,casing)
    part('post',0x93774b,x,y+.087,z,r,.09,r,0,casing)
    part('post',0xd4b47c,x,y+.136,z,r*1.09,.034,r*1.09,0,casing)
    post(0x273437,x,y+.149,z,r*.73,.014)
    jets.push({x,y:y+.15,z,h,r})
  }
  for(const [i,z] of [132,145,159.5].entries()){
    const y=libraryPools[i].y
    disc(0x98958d,0,y+.03,z,4.58,.81)
    disc(0xd0c9bf,0,y+.49,z,3.98,.2)
    disc(0x948d80,0,y+.67,z,3.32,.19)
    disc(0x736c62,0,y+.423,z,4.16,.08)
    disc(0xc7bdac,0,y+.756,z,3.4,.092)
    disc(0x564e47,0,y+.797,z,2.94,.036)
    // Raised bowls share the same water shader, including pump-off state.
    for(let j=0;j<48;j++){
      for(const a of [null,j*TAU/48,(j+1)*TAU/48]){
        const x=a===null?0:2.85*sin(a),v=a===null?z:z+2.85*cos(a)
        const [u,w]=world(x,v)
        positions.push(u,y+.818,w);coords.push(x,v)
      }
    }
    jet(0,y+.8,z,10-i*2.9,.24)
    for(let j=0;j<12;j++)jet(2.14*sin(j*PI/6),y+.8,z+2.14*cos(j*PI/6),2.1+.53*cos(j*PI/3),.102)
  }
  for(const s of sides){
    for(const [z,y] of [[129.4,1.12],[142.4,.84]]){
      box(coping,s*36.6,y+.23,z,3.16,.92,3.16)
      pot(s*36.6,y+.7,z)
    }
    for(let j=0;j<5;j++){
      const x=s*(10+j*5.5)
      jet(x,.56,150.8,2.64+1.3*sin(.78*j),.113)
      jet(x,.84,136.2,7.7+2.8*cos(j*.91),.146)
      jet(x,1.12,122.3,2.1+.5*cos(j),.092)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
  scene.add(new T.Mesh(g,water))
  librarySpray(jets)
}
function librarySpray(jets){
  // Particles travel up and fall back under gravity. No per-frame CPU buffer
  // changes. Short lived drops give the jet a narrow core and a wider crown.
  const pos=[],params=[],drift=[]
  for(const {x,y,z,h,r} of jets){
    const [u,v]=world(x,z)
    const n=Math.round((resources.constrained?68:152)*sqrt(h))
    for(let j=0;j<n;j++){
      const a=j*2.39996,spread=r*(.54+pow(rand(),3)*5.5)
      pos.push(u,y,v)
      params.push((j+rand())/n,h*range(.74,1.11),r*range(.52,1.59),z*.37+x*.19)
      drift.push(spread*cos(a),spread*sin(a))
    }
  }
  const g=new T.BufferGeometry()
  for(const [name,data,n] of [['position',pos,3],['jet',params,4],['drift',drift,2]])
    g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  g.computeBoundingSphere();g.boundingSphere.radius+=15
  const viewport=new T.Vector4(),pixels={value:1}
  const shader=new T.ShaderMaterial({
    uniforms:{t:waterClock,pixels,night:skyUniform.night,light:skyUniform.sunColor,lamps:facadeLight},
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 jet;
      attribute vec2 drift;
      uniform float t,pixels;
      varying float opacity,stretch;
      void main(){
        float f=fract(jet.x+t*sqrt(9.81/(8.*jet.y)));
        float flight=4.*f*(1.-f);
        float pulse=.91+.09*sin((t-f*sqrt(8.*jet.y/9.81))*1.75+jet.w);
        vec3 p=position;
        p.y+=flight*jet.y*pulse-.16*f*f;
        p.xz+=drift*(.038+1.55*f)+vec2(.053,-.026)*f*f*jet.y;
        vec4 view=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*view;
        float size=jet.z*pixels*projectionMatrix[1][1]/max(.1,-view.z);
        stretch=1.+1.6*abs(2.*f-1.);
        gl_PointSize=clamp(size*(.38+.21*stretch),1.1,14.);
        opacity=mix(.42,.18,smoothstep(.24,.63,f))*min(1.,size*.81);
      }`,
    fragmentShader:`
      uniform vec3 light;
      uniform float night,lamps;
      varying float opacity,stretch;
      void main(){
        vec2 r=gl_PointCoord*2.-1.;
        r.x*=stretch;
        float fade=max(0.,1.-dot(r,r));
        vec3 c=mix(vec3(.62,.78,.9)+light*.45,vec3(.063,.10,.148),night);
        c+=vec3(.36,.55,.71)*lamps;
        gl_FragColor=vec4(c,opacity*fade*fade);
        #include <colorspace_fragment>
      }`
  })
  const mist=new T.Points(g,shader)
  mist.name='library-spray'
  mist.onBeforeRender=r=>{pixels.value=r.getCurrentViewport(viewport).w}
  // A continuous tapered core keeps a coherent stream even at low pixel counts.
  // Height must be one: local y + .5 is the normalised flight height.
  const core=new T.CylinderGeometry(1,1,1,12,28,true)
  const streams=new T.InstancedMesh(core,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:shader.uniforms,
    vertexShader:`
      uniform float t;
      varying float height,phase,across,side;
      void main(){
        height=position.y+.5;
        vec2 eye=normalize(cameraPosition.xz-instanceMatrix[3].xz+vec2(.001));
        across=dot(eye,position.xz);
        side=dot(vec2(-eye.y,eye.x),position.xz);
        float h=length(instanceMatrix[1].xyz);
        float seed=instanceMatrix[3].x*.28+instanceMatrix[3].z*.38;
        phase=seed+height*h*6.-t*9.;
        float f=.94+.07*sin(t*1.75+seed);
        vec3 p=vec3(position.x,height*f,position.z);
        p.xz*=(.61+height*.43+height*height*1.22)*(1.+.13*sin(phase));
        vec4 world=instanceMatrix*vec4(p,1.);
        world.xz+=vec2(.025,-.012)*height*height*h;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      uniform vec3 light;
      uniform float night,lamps;
      varying float height,phase,across,side;
      void main(){
        vec3 c=mix(vec3(.53,.72,.83)+light*.38,vec3(.05,.12,.17),night);
        c+=vec3(.43,.55,.69)*lamps;
        float strand=sin(phase*1.4+side*14.)*sin(phase*.58-side*21.);
        float rim=pow(1.-max(0.,across),2.);
        float gloss=pow(max(0.,1.-abs(side+.43+strand*.1)),9.);
        c*=.7+.52*rim+.64*gloss+.24*strand;
        float opacity=(.63+.26*strand+.12*sin(phase)+.32*rim);
        opacity*=1.-smoothstep(.02,.82,height);
        gl_FragColor=vec4(c,opacity);
        #include <colorspace_fragment>
      }`
  }),jets.length)
  jets.forEach(({x,y,z,h,r},i)=>{
    const [u,v]=world(x,z)
    streams.setMatrixAt(i,new T.Matrix4().makeScale(r,h,r).setPosition(u,y,v))
  })
  streams.computeBoundingSphere()
  streams.boundingSphere.radius+=14
  // Droplets hit a wider ring than the nozzle. A layer of mist sits just
  // above the water and breaks up as it drifts away from each impact.
  const splash=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{...shader.uniforms,sprayNoise:{value:fineNoise}},
    vertexShader:`
      varying vec2 st;
      varying float seed;
      void main(){
        st=uv;
        vec3 base=instanceMatrix[3].xyz;
        seed=dot(base.xz,vec2(.14,.37));
        vec4 view=viewMatrix*vec4(base,1.);
        view.xy+=vec2(position.x,uv.y)*vec2(instanceMatrix[0][0],instanceMatrix[1][1]);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      uniform sampler2D sprayNoise;
      uniform float t,night,lamps;
      uniform vec3 light;
      varying vec2 st;
      varying float seed;
      void main(){
        vec2 p=vec2(st.x-.5,st.y);
        vec4 n=texture2D(sprayNoise,p*vec2(.36,.19)+vec2(seed-t*.012,-t*.052));
        float mist=(1.-smoothstep(.05,.49,abs(p.x)))*(1.-smoothstep(.0,.84,p.y));
        float spray=smoothstep(.42,.79,n.g*.43+n.b*.57-p.y*.32);
        vec3 tint=mix(vec3(.64,.81,.91)+.35*light,vec3(.026,.044,.059),night)+lamps*vec3(.27,.52,.69);
        gl_FragColor=vec4(tint,mist*(.19+.66*spray)*smoothstep(.0,.12,p.y));
        #include <colorspace_fragment>
      }`
  }),jets.length)
  jets.forEach(({x,y,z,r,h},i)=>{
    const [u,v]=world(x,z)
    splash.setMatrixAt(i,new T.Matrix4().makeScale(16*r+.14*h,.39+.074*h,1).setPosition(u,y-.145,v))
  })
  splash.computeBoundingSphere()
  const group=new T.Group()
  group.add(streams,mist,splash)
  libraryPump.spray=group
  scene.add(group)
}
