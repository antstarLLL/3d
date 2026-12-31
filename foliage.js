// Procedural vegetation: opaque cutout sprigs, not transparent canopy blobs.
// Static detailed batches switch to two whole-tree cards at distance.
// Light the two sides of a leaf differently. Backlit leaves transmit warm
// sunlight near the outline, while the underside keeps its cooler sky fill.
// A travelling gust in world metres. Instance rotations should change the
// orientation of a stem, never the direction in which the air pushes it.
const campusWind=`
  uniform float breezeTime;
  vec2 windAt(vec2 p){
    float a=dot(p,vec2(.31,.16))-1.38*breezeTime;
    float b=dot(p,vec2(-.084,.22))-.48*breezeTime;
    float gust=.64+.34*sin(a*.41+b);
    return vec2(.91,.42)*(.29+gust*(.73*sin(a)+.27*sin(2.12*a-b)))+
      vec2(-.42,.91)*(.17*sin(b+.54*a));
  }
  #ifdef USE_INSTANCING
    vec3 windLocal(vec2 displacement){
      mat3 m=mat3(instanceMatrix);
      vec3 lengths=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
      return (vec3(displacement.x,0.,displacement.y)*m)/max(lengths,vec3(.00001));
    }
  #else
    vec3 windLocal(vec2 d){return vec3(d.x,0.,d.y);}
  #endif
`
const plantSpecies={elm:0,cherry:1,pine:2,willow:3,hedge:4};
function plantShader(shader,kind,species,woodMap){
  const card=kind==='sprig'||kind==='atlas',fine=kind==='fine';
  const season=card||fine||kind==='leaf';
  const wind=card||fine||kind==='bark';
  if(wind||season)Object.assign(shader.uniforms,{campusSeason,breezeTime});
  shader.vertexShader='varying vec3 plantP;\n'+(fine?`
    attribute vec4 leafDetails,leafSurface;
    varying vec4 blade;
    varying float leafRetention;
  `:'')+(wind?campusWind+'uniform float campusSeason;\n':'')+
    shader.vertexShader.replace('#include <project_vertex>',`
      ${fine?`
        leafRetention=leafDetails.w;
        blade=leafSurface;
        if(campusSeason>.5)transformed+=leafDetails.xyz;
      `:''}
      vec4 plant=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        plant=instanceMatrix*plant;
      #endif
      plantP=(modelMatrix*plant).xyz;
      ${wind?`
        vec2 flow=windAt(plantP.xz);
        ${card?`
          float flex=${kind==='atlas'?'smoothstep(.22,.96,fract(vMapUv.y*2.))':'.68+.54*position.y'};
          transformed+=windLocal(flow*flex*${kind==='atlas'?'.095':'.058'});
        `:`
          // Give branches and leaf bases the same displacement. Only the
          // loose tips respond to the higher frequency flutter.
          float flex=smoothstep(.72,8.2,position.y);
          transformed.xz+=.084*flex*flow;
          ${fine?`
            float flutter=sin(breezeTime*4.9+dot(plantP,vec3(3.6,1.65,-1.8)));
            transformed.y+=.018*blade.x*blade.x*flutter*length(flow);
          `:''}
        `}
      `:''}
      #include <project_vertex>`)
  shader.fragmentShader='varying vec3 plantP;\n'+shader.fragmentShader;
  if(!season)return;
  Object.assign(shader.uniforms,{plantGrain:{value:fineNoise},plantType:{value:species},woodMap:{value:woodMap}});
  shader.fragmentShader=`
    uniform float campusSeason,plantType;
    uniform sampler2D plantGrain,woodMap;
    ${fine?'varying float leafRetention; varying vec4 blade;':''}
    vec3 seasonalLeaf(float species,float variation,float shade){
      if(campusSeason<1.5){
        vec3 leaf=mix(vec3(.048,.109,.036),vec3(.131,.207,.067),variation);
        return leaf*shade*(species>2.5?vec3(1.19,1.13,.86):vec3(1.));
      }
      if(campusSeason<2.5){
        vec3 green=vec3(.103,.163,.047);
        vec3 gold=mix(vec3(.292,.144,.039),vec3(.49,.314,.072),variation);
        if(species>.5&&species<1.5)gold=mix(vec3(.41,.092,.041),vec3(.53,.240,.056),variation);
        if(species>2.5)gold=mix(vec3(.298,.203,.051),vec3(.44,.344,.093),variation);
        return shade*mix(green,gold,smoothstep(.25,.72,variation));
      }
      vec3 dry=mix(vec3(.146,.166,.064),vec3(.34,.222,.089),variation);
      return dry*shade;
    }
  `+shader.fragmentShader.replace('#include <alphatest_fragment>',`
    ${kind==='atlas'?`
      // Brown bark survives leaf tinting when exposed between the boughs.
      vec3 atlasColor=sampledDiffuseColor.rgb;
      bool atlasWood=atlasColor.r>atlasColor.g*1.15&&atlasColor.b<atlasColor.g*.82;
      if(atlasWood)diffuseColor.rgb=atlasColor*.77;
    `:''}
    if(campusSeason>.5){
      float species=${kind==='atlas'?'mod(floor(vMapUv.x*8.),4.)':'plantType'};
      float luma=dot(diffuseColor.rgb,vec3(.25,.62,.13));
      bool needle=species>1.5&&species<2.5;
      bool hedge=species>3.5;
      bool cherry=species>.5&&species<1.5;
      ${kind==='atlas'?'bool twig=atlasWood;':card?'bool twig=dot(sampledDiffuseColor.rgb,vec3(.25,.62,.13))<.235;':'bool twig=false;'}
      ${kind==='leaf'?`
        // Mixed willow meshes and planting beds also carry bark and flowers.
        twig=diffuseColor.g<1.08*diffuseColor.r||diffuseColor.b>diffuseColor.g*.83;
      `:''}
      ${card?'if(twig&&!needle&&!hedge)diffuseColor.rgb=sampledDiffuseColor.rgb*.72;':''}
      if(!twig){
        if(needle||hedge){
          diffuseColor.rgb*=campusSeason<1.5?vec3(.92,1.09,.94):vec3(1.10,1.02,.88);
        }else{
          vec4 grain=texture2D(plantGrain,plantP.xz*.007+vec2(.003,-.004)*plantP.y);
          float variation=clamp(.20*grain.g+.58*grain.b+.22*grain.a,0.,1.);
          ${kind==='atlas'?'variation=.66*variation+.34*smoothstep(.19,.65,atlasColor.g);':''}
          ${card||fine?`
            float retain=0.;
            if(campusSeason>1.5){
              retain=campusSeason>2.5?(cherry?.79:.67)+.19*variation:.05+.33*variation;
            }
          `:''}
          ${card?`
            vec2 patchUv=${kind==='atlas'?'fract(vMapUv*vec2(8.,2.))*.82':'vMapUv*3.1'};
            float leafPatch=smoothstep(.19,.81,texture2D(plantGrain,patchUv+plantP.xz*.007).b);
            if(leafPatch<retain){
              vec4 wood=texture2D(woodMap,vMapUv);
              diffuseColor=vec4(wood.rgb*.72,wood.a);
            }else
          `:''}
          {
            ${fine?'if(leafRetention<retain)discard;':''}
            float shade=${kind==='atlas'?'mix(.47,1.06,smoothstep(.10,.65,luma*2.75))':'clamp(cherry?.61+luma*.96:.51+luma*2.25,.53,1.36)'};
            diffuseColor.rgb=seasonalLeaf(species,variation,shade);
          }
        }
      }
    }
    ${fine?`
      // Identical cutout in the colour and depth passes. Petals and needles
      // retain their own silhouettes when the seasons change.
      if(blade.w>.75){
        float u=blade.x,v=abs(2.*blade.y-1.);
        float teeth=.035*abs(fract(u*18.)-.5);
        float edge=4.*u*(1.-u)*(1.12-.48*u)-v-teeth;
        if(edge<0.)discard;
        #ifndef DEPTH_PACKING
          float across=max(.003,fwidth(v));
          float axis=1.-smoothstep(.011,.026+across*.45,v);
          float rib=u-.16*v-.043*v*v;
          float ribs=abs(fract(rib*7.+.5)-.5);
          float fineVein=(1.-smoothstep(.014,.079,ribs))*(1.-smoothstep(.005,.035,fwidth(rib)));
          float rim=1.-smoothstep(0.,.044+across*.4,edge);
          float pattern=(.47*axis+.27*fineVein+.24*rim)*(1.-smoothstep(.045,.23,across));
          diffuseColor.rgb*=vec3(.71,.80,.72)+blade.z*vec3(.44,.33,.19)+.13*(u-.4);
          diffuseColor.rgb+=pattern*(diffuseColor.rgb+vec3(.071,.054,.01));
        #endif
      }
    `:''}
    #include <alphatest_fragment>`)
}
function landscapeLighting(material,kind='solid',species=0,woodMap=null){
  material.customProgramCacheKey=()=>'landscape-'+kind
  material.onBeforeCompile=shader=>{
    plantShader(shader,kind,species,woodMap)
    if(kind==='bark'){
      Object.assign(shader.uniforms,{
        barkGrain:{value:fineNoise},
        barkColor:barkFinish.color,
        barkFields:barkFinish.fields,
        barkReady:barkFinish.ready
      })
      shader.fragmentShader=`
        uniform sampler2D barkGrain,barkColor,barkFields;
        uniform bool barkReady;
      `+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 uvBark=vec2(plantP.x*.62+plantP.z*.48,plantP.y*.055);
        vec4 knot=texture2D(barkGrain,vec2(plantP.z-plantP.x,plantP.y)*.078);
        vec4 ridges=texture2D(barkGrain,uvBark+knot.gb*.028);
        vec4 grain=texture2D(barkGrain,vec2(plantP.x-plantP.z,plantP.y*.095)*.58+knot.ba*.036);
        float split=smoothstep(.46,.69,ridges.g*.58+grain.g*.42);
        float plate=smoothstep(.35,.78,ridges.r*.65+grain.b*.35);
        float mossMask=smoothstep(.58,.86,knot.b)*(1.-smoothstep(.4,3.8,plantP.y)*.55);
        float fissure=(.72*ridges.g+.28*grain.r-.46*split)*.013;
        vec2 barkScanSlope=vec2(0.);
        if(barkReady){
          // Seamless world-space scanned bark projection (Poly Haven Bark Brown 02, CC0)
          vec2 scanUv=vec2((plantP.x*.78+plantP.z*.62)*2.1,plantP.y*.68);
          vec3 scanDiff=texture2D(barkColor,scanUv).rgb;
          vec3 scanPack=texture2D(barkFields,scanUv).rgb;
          // Preserve per-tree vertex-color AO & species tone while bringing out crisp photogrammetry fissures
          vec3 scanTone=pow(max(scanDiff/vec3(.19,.14,.105),vec3(.02)),vec3(1.35));
          diffuseColor.rgb*=mix(vec3(1.),clamp(scanTone,.18,1.85),.92);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.70,1.08,.64),mossMask*.75);
          barkScanSlope=(scanPack.rg*2.-1.)*1.85;
          fissure=mix(fissure,(.5-scanPack.b)*.042,.75);
        }else{
          diffuseColor.rgb*=.86+.62*(plate-.5)+.56*(grain.b-.5)-.58*split;
          diffuseColor.rgb*=mix(vec3(1.),vec3(.70,1.08,.64),mossMask);
        }
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        // Recover the relief gradient in the local tangent plane, so the
        // same ridges follow the trunk and the inclined roots.
        vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
        vec3 r1=cross(dy,normal),r2=cross(normal,dx);
        float det=dot(dx,r1);
        vec3 slope=(dFdx(fissure)*r1+dFdy(fissure)*r2)*sign(det);
        normal=normalize(normal-slope/max(.00002,abs(det))+normalize(r1)*barkScanSlope.x*.42+normalize(r2)*barkScanSlope.y*.42);
      `)
    }else if(kind!=='solid'){
      shader.uniforms.leafSun=skyUniform.sunDir
      shader.uniforms.leafColor=skyUniform.sunColor
      shader.fragmentShader='uniform vec3 leafSun,leafColor;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 eye=normalize(plantP-cameraPosition);
        float forward=pow(clamp(dot(eye,leafSun),0.,1.),4.);
        float back=clamp(-dot(normal,mat3(viewMatrix)*leafSun),0.,1.);
        float thin=${kind==='fine'?'.32+.78*blade.z':kind==='atlas'?'atlasWood?0.:.67':
          kind==='sprig'?'smoothstep(.086,.29,sampledDiffuseColor.g)':'smoothstep(.0,.14,diffuseColor.g-diffuseColor.r*.72)'};
        // This scene has a single directional light. Reuse its filtered
        // visibility, so deeply shaded leaves do not glow through branches.
        #if NUM_DIR_LIGHTS > 0
          float grazing=1.-abs(dot(normal,normalize(vViewPosition)));
          vec3 through=directLight.color*(.048+.32*back+forward*(.52+.37*grazing));
          outgoingLight+=diffuseColor.rgb*vec3(1.26,1.09,.57)*sunPass*thin*
            (through+.15*leafColor*(.31+forward))*smoothstep(.0,.14,leafSun.y);
        #endif
        #include <opaque_fragment>`)
    }
    if(kind==='atlas'){
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal *= faceDirection;')
    }
    pathLighting(shader,'plantP')
  }
  return material
}
function plantDepth(kind,species,map=null,woodMap=null){
  const material=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaTest:map?.42:0,side:T.DoubleSide});
  material.customProgramCacheKey=()=>'landscape-depth-'+kind;
  material.onBeforeCompile=shader=>plantShader(shader,kind,species,woodMap);
  return material;
}
const campusPlants=(()=>{
  let state=407193,activeTreeTile=null,activeTree=null,fineShadowDirty=false;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const rr=(a,b)=>a+(b-a)*random();
  const lodMeshes=[], farTrees=[], groundTrees=[], batches=new Map(), dummy=new T.Object3D(), color=new T.Color();
  const fineTiles=new Map(), fineTrees=new Map(), fineTileSize=84, fineLimit=18;
  const fineFrustum=new T.Frustum(), fineView=new T.Matrix4(), fineBounds=new T.Sphere();
  const up=new T.Vector3(0,1,0), from=new T.Vector3(), to=new T.Vector3();
  const leafGeometry=new T.PlaneGeometry(1,1);
  const woodGeometry=new T.CylinderGeometry(.58,1,1,5,1,true);
  function texture(canvas,colorSpace){
    const map=new T.CanvasTexture(canvas);map.colorSpace=colorSpace;map.anisotropy=4;
    return map;
  }
  function twigs(canvas){
    const wood=document.createElement('canvas');wood.width=canvas.width;wood.height=canvas.height;
    const context=wood.getContext('2d');context.lineCap='round';
    return context;
  }
  function twig(c,wood,width,style,trace){
    const path=new Path2D();trace(path);
    c.lineWidth=wood.lineWidth=width;c.strokeStyle=wood.strokeStyle=style;
    c.stroke(path);wood.stroke(path);
  }
  function sprig(kind){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
    const c=canvas.getContext('2d'),wood=twigs(canvas);
    // A branching silhouette gives even low LOD crowns fine, irregular edges.
    c.lineCap='round';
    for(let b=0;b<20;b++){
      const a=b*2.39996+rr(-.25,.25), reach=rr(112,216);
      const ex=256+Math.cos(a)*reach,ey=256+Math.sin(a)*reach;
      twig(c,wood,rr(1.3,3.6),kind==='cherry'?'#6d5e4c':'#656f49',path=>{
        path.moveTo(256,278);path.quadraticCurveTo(256+(ex-256)*.4,ey+35,ex,ey);
      });
      const count=kind==='pine'?34:28;
      for(let j=0;j<count;j++){
        const t=rr(.14,1),spread=(1-t)*34+18;
        const x=256+(ex-256)*t+rr(-spread,spread),y=278+(ey-278)*t+rr(-spread,spread);
        const size=kind==='pine'?rr(9,19):rr(10,19);
        // Fine lateral twigs connect scattered leaves to the curved bough.
        twig(c,wood,1.15,kind==='cherry'?'#88745f':'#77805a',path=>{
          path.moveTo(256+(ex-256)*(.8*t+.2*t*t),278+2*(ey-243)*(1-t)*t+(ey-278)*t*t);
          path.lineTo(x,y);
        });
        c.save();c.translate(x,y);c.rotate(a+rr(-1.4,1.4));
        const depth=0.72+0.28*t;
        const value=Math.floor((kind==='cherry'?rr(215,255):rr(165,252))*depth);
        c.fillStyle=kind==='cherry'?`rgb(${value},${Math.floor(value*.88)},${Math.floor(value*.87)})`:`rgb(${Math.floor(value*.92)},${value},${Math.floor(value*.80)})`;
        c.beginPath();c.ellipse(0,0,size,kind==='pine'?size*.20:size*.53,0,0,Math.PI*2);c.fill();
        // A visible midrib ties each leaf to the branching sprig.
        c.strokeStyle=kind==='cherry'?'#8b7961':'#78845c';c.lineWidth=1.1;
        c.beginPath();c.moveTo(-size*.8,0);c.lineTo(size*.65,0);c.stroke();
        if(kind==='cherry'){
          // Small grouped pale flowers, with gaps through to real branches.
          c.fillStyle='#fff0e8';c.beginPath();c.arc(size*.4,0,size*.4,0,Math.PI*2);c.fill();
        }else if(j%3===0){c.strokeStyle='#d9dfaa66';c.lineWidth=.8;c.beginPath();c.moveTo(-size*.7,0);c.lineTo(size*.7,0);c.stroke()}
        c.restore();
      }
    }
    return {map:texture(canvas,T.SRGBColorSpace),woodMap:texture(wood.canvas,T.SRGBColorSpace)};
  }
  const materials={wood:{color:landscapeLighting(new T.MeshLambertMaterial())}};
  const sprigs={elm:sprig('elm'),cherry:sprig('cherry'),pine:sprig('pine')};
  for(const [kind,species] of Object.entries(plantSpecies)){
    const {map,woodMap}=sprigs[kind]||sprigs.elm;
    materials[kind]={
      color:landscapeLighting(new T.MeshLambertMaterial({map,alphaTest:.42,side:T.DoubleSide}),'sprig',species,woodMap),
      depth:plantDepth('sprig',species,map,woodMap)
    };
  }
  const barkDepth=plantDepth('bark',0);
  const fineBark=landscapeLighting(new T.MeshLambertMaterial({vertexColors:true}),'bark');
  const fineLeaves=Object.fromEntries(Object.entries(plantSpecies).filter(([kind])=>kind!=='hedge').map(([kind,species])=>[kind,{
    color:landscapeLighting(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'fine',species),
    depth:plantDepth('fine',species)
  }]));
  function recordTrunk(batch){
    if(!activeTree)return;
    const part=activeTree.trunk??={batch,start:batch.matrices.length,count:0};
    part.count++;
  }
  function add(kind,x,y,z,sx,sy,sz,rx,ry,rz,tint,detailed){
    if(!detailed)return;
    const [u,v]=world(x,z)
    const [tx,tz]=activeTreeTile||[Math.floor(u/180),Math.floor(v/180)]
    const key=(plantingHedge?'hedge_':'')+kind+':near:'+tx+':'+tz;
    let batch=batches.get(key);
    if(!batch){batch={kind,detailed,matrices:[],colors:[]};batches.set(key,batch)}
    dummy.position.set(u,y,v);dummy.rotation.set(rx,ry+angle,rz,'YXZ');dummy.scale.set(sx,sy,sz);dummy.updateMatrix();
    batch.matrices.push(...dummy.matrix.elements);batch.colors.push(tint.r,tint.g,tint.b);
  }
  function branch(x,y,z,u,v,w,r){
    const [ax,az]=world(x,z),[bx,bz]=world(u,w);
    from.set(ax,y,az);to.set(bx,v,bz);const length=from.distanceTo(to);
    dummy.position.copy(from).add(to).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(up,to.sub(from).normalize());dummy.scale.set(r,length,r);dummy.updateMatrix();
    const key='wood:near:'+(activeTreeTile?activeTreeTile[0]:Math.floor(ax/180))+':'+(activeTreeTile?activeTreeTile[1]:Math.floor(az/180));
    let batch=batches.get(key);if(!batch){batch={kind:'wood',detailed:true,matrices:[],colors:[]};batches.set(key,batch)}
    recordTrunk(batch);
    batch.matrices.push(...dummy.matrix.elements);color.setHex(0x66594a).multiplyScalar(rr(.78,1.12));batch.colors.push(color.r,color.g,color.b);
  }
  function card(kind,x,y,z,w,h,rx,ry,rz,base,light,detail){
    color.copy(base).multiplyScalar(light);add(kind,x,y,z,w,h,1,rx,ry,rz,color,detail);
  }
  // Sheltered inner sprays are cooler and darker than exposed crown tips.
  function crownLight(height,edge,cluster){
    return .65+.52*clamp(.57*height+.43*edge+cluster);
  }
  function crownTint(tint,light){
    const exposure=light-.90;
    return tint.multiplyScalar(light).multiply(crownColor.setRGB(1+.26*exposure,1,1-.37*exposure));
  }
  const crownColor=new T.Color(), crownBase=new T.Color();
  function tree(x,z,h,type='elm',y=ground(x,z),detail=true){
    const tileWorld=world(x,z)
    if(museum.reserved(...tileWorld)||weatherStation.reserved(...tileWorld)||qinghe.reserved(...tileWorld))return
    if(type!=='sweetgum'&&zehuTrail.reserved(...tileWorld)||qiuWalk.reserved(...tileWorld)||observatory.reserved(...tileWorld)||roadFloor(...tileWorld)>-Infinity||yunshan.open(...tileWorld))return
    activeTreeTile=[Math.floor(tileWorld[0]/180),Math.floor(tileWorld[1]/180)];
    const pine=type==='pine',willow=type==='willow',cherry=type==='cherry';
    const kind=pine?'pine':cherry?'cherry':willow?'willow':'elm';
    const base=new T.Color(pine?0x55745c:willow?0x8b9d63:cherry?0xf8d8d4:0x72865b);
    // Give ~35% of flowering avenue trees Yunnan University's iconic Jacaranda violet blooms
    const jacaranda=cherry&&((Math.sin(state*.00017)*43758.5453)%1+1)%1<.35;
    if(jacaranda)base.setHex(0x8e72d8);
    // Species share the sprig atlas, with tone and crown shape varied per tree.
    // Natural scale (0.80–1.30), rotation, and crown variation to avoid uniform repetition
    const scaleJitter=rr(.80,1.30);
    h*=scaleJitter;
    const tone=rr(.74,1.14);
    if(!cherry)base.lerp(new T.Color(pine?0x39595b:0x929447),smooth(.74,1.14,tone)*.65);
    base.multiplyScalar(tone);
    const r=h*(pine?rr(.17,.26):willow?rr(.32,.40):rr(.27,.42)),phase=rr(0,6.283);
    // Roadside tree roots follow the same triangles as the grass, including
    // shallow cuts in the bank. Raised planting beds keep their own heights.
    if(detail&&abs(y-ground(...tileWorld))<.025)y=soilHeight(...tileWorld);
    const model={x:tileWorld[0],z:tileWorld[1],h,y:detail?y:soilHeight(...tileWorld),type:kind,r,phase:phase-angle,detail,tint:base.clone()};
    farTrees.push(model);
    groundTrees.push(Object.freeze({x:model.x,z:model.z,y:model.y,h,r,type:kind,species:type}));
    // Layered contact shadow / ambient occlusion at root base & canopy apron
    rootShade(x,z,r*(detail?2.25:1.95));
    rootShade(x,z,h*.095);
    rootShade(x,z,h*.048);

    // A road can take the eye right up to trees outside landmark tiles.
    // Index those trees too, without creating near geometry until needed.
    if(!resources.constrained){
      const key=Math.floor(model.x/fineTileSize)+':'+Math.floor(model.z/fineTileSize);
      if(!fineTiles.has(key))fineTiles.set(key,[]);
      model.seed=state;fineTiles.get(key).push(model);
    }
    if(!detail){
      // Skip all the old individual sprig calculations for whole-tree cards.
      // Advance the private generator by their former draw count so the near
      // tree shapes remain stable with the same seed.
      for(let i=0;i<(pine?32:64);i++)random()
      activeTreeTile=null;return
    }
    if(!resources.constrained)activeTree=model;
    if(detail){
      branch(x,y-.39,z,x+Math.sin(phase)*h*.025,y+h*.67,z+Math.cos(phase)*h*.025,h*.021);
      shade(x,y,z,r*2.5,r*2.1);
    }
    if(pine){
      // Open tiers of horizontal needle-covered boughs, with a sparse leader.
      const tiers=detail?8:4;
      for(let tier=0;tier<tiers;tier++){
        const t=tier/(tiers-1),height=h*(.24+.73*t),width=r*(1-t*.9);
        const count=detail?8:2;
        for(let j=0;j<count;j++){
          const a=phase+j*6.283/count+tier*1.91,reach=detail?width*rr(.34,.7):0;
          const cx=x+Math.cos(a)*reach,cz=z+Math.sin(a)*reach;
          card(kind,cx,y+height+rr(-.025,.025)*h,cz,width*(detail?1.66:2.6),h*(detail?.21:.34),rr(-.4,.4),a,rr(-.27,.27),base,rr(.77,1.16)*( .85+t*.25),detail);
          if(detail&&tier%2===0&&j%2===0)branch(x,y+height+.17,z,cx,y+height-.14,cz,h*.007);
        }
      }
    }else{
      const n=detail?(willow?78:76):8;
      for(let i=0;i<n;i++){
        // A sunflower distribution fills the volume without the visible lobes
        // of a handful of overlapping spheres.
        const a=phase+i*2.399963,ny=detail?rr(-.8,1):i/7*1.8-.8;
        const radius=Math.sqrt(Math.max(.06,1-ny*ny))*r,reach=radius*Math.sqrt(rr(.12,1));
        const u=x+Math.cos(a)*reach,v=z+Math.sin(a)*reach;
        const cy=y+h*(willow?.63:.65)+ny*h*(willow?.23:.25);
        const size=detail?r*rr(.71,1.08):r*rr(1.65,2.06);
        const cluster=.21*Math.cos(4*(a-phase)+2.6*ny);
        const layer=crownLight((ny+.8)/1.8,reach/r,cluster);
        const tint=cherry?base:crownTint(crownBase.copy(base),layer);
        const lightness=.2*(reach/r-.5)+.13*ny;
        card(kind,u,cy,v,size,willow?size*1.4:size*rr(.85,1.15),rr(-.7,.7),a,rr(-.6,.6),tint,rr(.86,1.1)+(cherry?ny*.19+lightness:0),detail);
        if(detail&&i<7)branch(x,y+h*rr(.28,.4),z,u,cy,v,h*rr(.007,.012));
      }
      if(willow&&detail){
        for(let i=0;i<22;i++){
          const a=phase+i*2.39996,reach=r*rr(.72,1.07);
          const u=x+Math.cos(a)*reach,v=z+Math.sin(a)*reach;
          card('willow',u,y+h*rr(.33,.55),v,r*.44,h*rr(.3,.47),0,a,rr(-.1,.1),base,rr(.86,1.12),true);
        }
      }
    }
    activeTreeTile=null;activeTree=null;
  }
  let plantingHedge=false;
  function hedge(x,y,z,r){
    plantingHedge=true;
    rootShade(x,z,r*2.15)
    rootShade(x,z,r*1.15)
    const base=new T.Color(0x4b6534).multiplyScalar(rr(.78,1.12));
    for(let i=0;i<32;i++){
      const a=i*2.39996,reach=r*rr(.08,.88);
      card('hedge',x+Math.cos(a)*reach,y+r*rr(.20,.92),z+Math.sin(a)*reach,r*rr(1.16,1.76),r*rr(1.02,1.58),rr(-.72,.72),a,rr(-.62,.62),base,rr(.76,1.22),true);
    }
    shade(x,y,z,r*2.7,r*2.5);
    plantingHedge=false;
  }
  function shrub(x,y,z,r,tint){
    plantingHedge=true;
    rootShade(x,z,r*1.85)
    rootShade(x,z,r*.92)
    const phase=x*7.85+z*.34;
    for(let k=0;k<14;k++){
      const a=phase+k*2.39996;
      const h=.34+.24*Math.sin(a*5);
      card('hedge',x+r*.54*Math.cos(a),y+r*(h-.41),z+r*.54*Math.sin(a),
        r*1.74,r*1.38,.62*Math.cos(a*.81),a,h-.5,tint,.90+.44*h,true);
    }
    plantingHedge=false;
  }
  let scanSource=null, shadedScan=null;
  const scanResources=[];
  function scannedCrown(proto){
    if(scanSource===proto)return shadedScan;
    scanSource=proto;
    shadedScan=proto.clone();
    // The scan has a separate leaf mesh. Keep its texture alpha and bark,
    // and share the baked crown colors across every clone of the prototype.
    shadedScan.traverse(mesh=>{
      if(!mesh.isMesh||Array.isArray(mesh.material)||!/leaves/i.test(mesh.material.name))return;
      const geometry=mesh.geometry.clone();
      geometry.computeBoundingBox();
      const center=geometry.boundingBox.getCenter(new T.Vector3());
      const size=geometry.boundingBox.getSize(new T.Vector3());
      const radiusX=Math.max(.001,.5*size.x),radiusZ=Math.max(.001,.5*size.z);
      const floor=geometry.boundingBox.min.y,heightRange=Math.max(.001,size.y);
      const position=geometry.getAttribute('position');
      const source=mesh.material.vertexColors?geometry.getAttribute('color'):null;
      const stride=source?.itemSize===4?4:3;
      const rgb=new Float32Array(position.count*stride);
      for(let i=0;i<position.count;i++){
        const x=(position.getX(i)-center.x)/radiusX;
        const z=(position.getZ(i)-center.z)/radiusZ;
        const height=(position.getY(i)-floor)/heightRange;
        const edge=Math.min(1,Math.hypot(x,z));
        const cluster=.15*edge*Math.cos(4*Math.atan2(z,x)+4*height);
        color.setRGB(source?.getX(i)??1,source?.getY(i)??1,source?.getZ(i)??1);
        crownTint(color,crownLight(height,edge,cluster));
        rgb[i*stride]=color.r;rgb[i*stride+1]=color.g;rgb[i*stride+2]=color.b;
        if(stride===4)rgb[i*stride+3]=source.getW(i);
      }
      geometry.setAttribute('color',new T.BufferAttribute(rgb,stride));
      mesh.geometry=geometry;
      mesh.material=mesh.material.clone();
      mesh.material.vertexColors=true;
      scanResources.push(geometry,mesh.material);
    });
    return shadedScan;
  }
  function fineTreeMesh(tree){
    const {h,r,type,phase}=tree;
    // Swap close-up broadleaf (elm) trees seamlessly to the shared Poly Haven scanned LOD prototype
    if(type==='elm'&&window.scannedTreeProto){
      const group=new T.Group();
      group.userData.scanned=true;
      group.position.set(tree.x,tree.y-.12,tree.z);
      const clone=scannedCrown(window.scannedTreeProto).clone();
      const s=(h/5.029)*1.16;
      clone.scale.set(s*(.90+.18*(r/(h*.33))),s,s*(.90+.18*(r/(h*.33))));
      clone.rotation.y=phase;
      group.add(clone);
      return group;
    }
    const pine=type==='pine',willow=type==='willow',cherry=type==='cherry';
    let seed=tree.seed;
    const rand=(a,b)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const wood={positions:[],colors:[],indices:[]},leaves={positions:[],colors:[],indices:[],details:[],surface:[]};
    const bark=new T.Color(pine?0x564637:cherry?0x58443b:willow?0x5b513e:0x5c4f3f);
    const young=new T.Color(pine?0x7e9874:willow?0xb5bc79:0xa6ae76);
    const isJacaranda=cherry&&tree.tint.b>tree.tint.r*.95;
    const cherryLeaf=new T.Color(0x6d7f4b),petals=new T.Color(isJacaranda?0xb8a3f0:0xffe4dd);
    const axis=new T.Vector3(0,0,1), tangent=new T.Vector3(), side=new T.Vector3(), normal=new T.Vector3();
    const p=new T.Vector3(),origin=new T.Vector3(),leafAxis=new T.Vector3();
    let retention=0,leafLength=1,leafWidth=1,exposure=0,shape=0;
    // Straighter, manicured campus avenue trunk profile (less wild forest lean)
    const leanX=Math.sin(phase)*h*.036,leanZ=Math.cos(phase)*h*.032;
    const trunkAt=t=>new T.Vector3(leanX*t*t+Math.sin(t*4.2+phase)*h*.008*t,h*t,leanZ*t*t);
    function vertex(mesh,x,y,z,tint,shade){
      mesh.positions.push(x,y,z);mesh.colors.push(tint.r*shade,tint.g*shade,tint.b*shade);
    }
    function tube(points,width,tip,sides){
      const start=wood.positions.length/3,twist=rand(0,TAU);
      const flutes=Array.from({length:sides},()=>rand(.82,1.19));
      tangent.subVectors(points[points.length-1],points[0]).normalize();
      const reference=Math.abs(tangent.y)>.8?axis:up;
      for(let i=0;i<points.length;i++){
        const center=points[i],t=i/(points.length-1);
        tangent.subVectors(points[Math.min(i+1,points.length-1)],points[Math.max(i-1,0)]).normalize();
        side.crossVectors(tangent,reference).normalize();
        normal.crossVectors(tangent,side);
        const radius=tip+(width-tip)*Math.pow(1-t,1.3);
        for(let j=0;j<sides;j++){
          const a=j*TAU/sides+twist,index=start+i*sides+j;
          p.copy(center).addScaledVector(side,Math.cos(a)*radius*flutes[j]).addScaledVector(normal,Math.sin(a)*radius*flutes[j]);
          vertex(wood,p.x,p.y,p.z,bark,flutes[j]*rand(.87,1.13)*(.53+.47*smooth(0,h*.097,p.y)));
          if(i<points.length-1){
            const next=start+i*sides+(j+1)%sides;
            wood.indices.push(index,next,index+sides,next,next+sides,index+sides);
          }
        }
      }
    }
    function leafVertex(u,v,w,tint,shade,summerU=u,summerV=v,summerW=w){
      p.copy(origin).addScaledVector(leafAxis,u).addScaledVector(side,v).addScaledVector(normal,w);
      vertex(leaves,p.x,p.y,p.z,tint,shade);
      p.set(0,0,0).addScaledVector(leafAxis,summerU-u).addScaledVector(side,summerV-v).addScaledVector(normal,summerW-w);
      leaves.details.push(p.x,p.y,p.z,retention);
      leaves.surface.push(255*clamp(u/leafLength),255*clamp(.5+.5*v/leafWidth),exposure,shape);
    }
    function spray(base,yaw,length,lift){
      const dx=Math.cos(yaw),dz=Math.sin(yaw),droop=willow?length*1.52:0;
      const tip=new T.Vector3(base.x+dx*length,base.y+lift-droop,base.z+dz*length);
      tube([base,new T.Vector3(base.x+dx*length*.55,base.y+lift*.55-droop*.24,base.z+dz*length*.55),tip],h*.0019,.002,3);
      const tint=new T.Color();
      const count=pine?16:cherry?16:willow?19:18;
      const cluster=.19*Math.cos(4*(Math.atan2(base.z,base.x)-phase)+(tip.y/h-.65)*9);
      for(let i=0;i<count;i++){
        const t=(i+rand(.22,.94))/count,alternating=i%2?1:-1;
        origin.set(base.x+dx*length*t,base.y+lift*t-droop*t*t,base.z+dz*length*t);
        const a=pine?yaw+i*2.39996:yaw+alternating*rand(.43,1.62);
        const tilt=willow?rand(-1.28,-.13):pine?rand(-.57,.93):rand(-.68,.84);
        leafAxis.set(Math.cos(a)*Math.cos(tilt),Math.sin(tilt),Math.sin(a)*Math.cos(tilt));
        side.set(-Math.sin(a),0,Math.cos(a)).applyAxisAngle(leafAxis,rand(-1.3,1.3));
        normal.crossVectors(side,leafAxis);
        const index=leaves.positions.length/3;
        retention=(Math.imul(index+tree.seed,2654435761)>>>0)/4294967296;
        const edge=hypot(origin.x,origin.z)/r,height=origin.y/h;
        exposure=255*clamp(.69*edge+.71*height-.28);
        const light=rand(.78,1.11)+.18*tip.y/h;
        if(cherry&&i%4!==0){
          shape=0;
          const size=rand(.093,.151)*(1+h*.022);
          tint.copy(tree.tint).lerp(petals,rand(.12,.65));
          origin.addScaledVector(leafAxis,rand(.018,.084));
          leafVertex(0,0,-size*.19,tint,light*.55,size*.48,0,size*.16);
          for(let j=0;j<10;j++){
            const angle=j*TAU/10,w=size*(j%2?.57:1);
            const x=Math.cos(angle),y=Math.sin(angle);
            leafVertex(x*w,y*w,size*(j%2?.14:.30),tint,light*(j%2?.91:1.08),size*(.48+1.27*x),size*.29*y,size*.03);
            leaves.indices.push(index,index+1+(j+1)%10,index+1+j);
          }
        }else{
          tint.copy(cherry?cherryLeaf:tree.tint).lerp(young,rand(0,.37));
          if(!pine&&!cherry)crownTint(tint,crownLight((height-.42)/.47,edge,cluster));
          const len=(pine?rand(.19,.39):willow?rand(.28,.56):rand(.22,.45))*(.72+h*.038);
          const width=len*(pine?rand(.072,.12):willow?.148:rand(.26,.37));
          leafLength=len;leafWidth=width;shape=pine?127:255;
          leafVertex(0,0,0,tint,light*.72);
          leafVertex(len*.34,width,0,tint,light*.91);
          if(pine){
            leafVertex(len,0,-width*.7,tint,light*1.06);
            leafVertex(len*.43,-width,width*.42,tint,light*.98);
            leaves.indices.push(index,index+1,index+3,index+1,index+2,index+3);
          }else{
            leafVertex(len*.69,width*.78,-width*.1,tint,light);
            leafVertex(len,0,-width*.31,tint,light*1.04);
            leafVertex(len*.66,-width*.79,-width*.21,tint,light*.94);
            leafVertex(len*.31,-width*.88,0,tint,light*.88);
            leafVertex(len*.45,0,width*.28,tint,light*1.10);
            for(let j=0;j<6;j++)leaves.indices.push(index+6,index+j,index+(j+1)%6);
          }
        }
      }
    }
    // Blender-verified trunk flare & deeper root buttresses anchored into sloped terrain
    tube([new T.Vector3(0,-.48,0),...Array.from({length:10},(_,i)=>trunkAt(i*(pine?.108:.102)))],h*(pine?.021:.029),.007,12);
    const rootCount=pine?4:5;
    for(let i=0;i<rootCount;i++){
      const a=phase+i*TAU/rootCount+rand(-.24,.24),reach=h*rand(.068,.112);
      const root=(f,dy)=>{
        const x=Math.cos(a)*reach*f,z=Math.sin(a)*reach*f;
        const slope=soilHeight(tree.x+x,tree.z+z)-soilHeight(tree.x,tree.z);
        return V(x,slope+dy,z);
      };
      tube([trunkAt(.045),root(.28,.11),root(.62,.015),root(1,-.11)],h*.016,.012,7);
    }
    const boughs=pine?36:18;
    for(let i=0;i<boughs;i++){
      const level=pine?Math.floor(i/4)/9:i/(boughs-1);
      const a=phase+(pine?(i%4)*TAU/4+Math.floor(i/4)*1.57:i*2.39996)+rand(-.28,.28);
      const base=trunkAt((pine?.23:.32)+(pine?.72:.47)*level+rand(-.018,.018));
      const reach=r*(pine?1-level*.96:Math.max(.24,Math.sin((.19+.75*level)*Math.PI)))*rand(.78,1.06);
      const height=h*(pine?rand(-.021,.029):willow?rand(.09,.19):rand(.13,.23))*(1-level*.49);
      const tip=new T.Vector3(base.x+Math.cos(a)*reach,base.y+height,base.z+Math.sin(a)*reach);
      const bend=base.clone().lerp(tip,.47);bend.y+=h*(willow?.056:.022);
      const width=h*(pine?.0095:.013)*(1-level*.65);
      tube([base,bend,tip],width,.004,6);
      for(let k=0;k<4;k++){
        const joint=k===0?bend.clone():bend.clone().lerp(tip,Math.min(1,k*.33));
        const az=a+(k%2===0?-1:1)*rand(.38,1.16),reach=r*rand(.19,.34)*(pine?1-level*.92:1-level*.30);
        const limb=new T.Vector3(joint.x+Math.cos(az)*reach,joint.y+h*rand(.008,.072),joint.z+Math.sin(az)*reach);
        const shoulder=joint.clone().lerp(limb,.55);shoulder.y-=h*.027;
        tube([joint,shoulder,limb],width*.48,.003,4);
        const sprays=pine?5:6;
        for(let j=0;j<sprays;j++){
          const t=(j+.5)/sprays;
          const start=t<.55?joint.clone().lerp(shoulder,t/.55):shoulder.clone().lerp(limb,(t-.55)/.45);
          spray(start,az+(j%2?1:-1)*rand(.26,1.68),r*rand(.17,.31)*(pine?1-level*.86:1),h*rand(-.047,.062));
        }
      }
    }
    const group=new T.Group();group.position.set(tree.x,tree.y,tree.z);
    const leafMaterials=fineLeaves[type];
    for(const [data,material] of [[wood,fineBark],[leaves,leafMaterials.color]]){
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(data.positions,3));
      geometry.setAttribute('color',new T.Float32BufferAttribute(data.colors,3));
      if(data.details){
        geometry.setAttribute('leafDetails',new T.Float32BufferAttribute(data.details,4));
        geometry.setAttribute('leafSurface',new T.Uint8BufferAttribute(data.surface,4,true));
      }
      geometry.setIndex(data.indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
      const mesh=new T.Mesh(geometry,material);mesh.castShadow=true;mesh.receiveShadow=true;
      mesh.customDepthMaterial=data.details?leafMaterials.depth:barkDepth;
      group.add(mesh);
    }
    // Remote trees do not have a permanent layer of inner sprigs. Fill
    // those crowns only for the few trees currently selected for close-up.
    if(tree.cards){
      const layer=materials[type],sprays=new T.InstancedMesh(leafGeometry,layer.color,84);
      sprays.customDepthMaterial=layer.depth;
      sprays.receiveShadow=sprays.castShadow=true;
      for(let i=0;i<sprays.count;i++){
        const a=phase+i*2.39996,t=(i+rand(0,1))/sprays.count;
        const spread=pine?1.-.89*t:Math.sqrt(1.-(t*1.8-.9)**2);
        const reach=r*spread*rand(.32,.85),size=r*spread*rand(.81,1.14);
        dummy.position.set(Math.cos(a)*reach,h*(pine?.27+.68*t:.43+.44*t),Math.sin(a)*reach);
        dummy.rotation.set(rand(-.78,.78),a,rand(-.45,.45),'YXZ');
        dummy.scale.set(size,pine?size*.58:size,1);
        dummy.updateMatrix();sprays.setMatrixAt(i,dummy.matrix);
        color.copy(tree.tint);
        if(pine||cherry)color.multiplyScalar(.69+.45*t);
        else crownTint(color,crownLight(t,reach/r,.21*Math.cos(4*(a-phase)+4.7*t)));
        sprays.setColorAt(i,color);
      }
      group.add(sprays);
    }
    return group;
  }
  // Four silhouettes per species in a shared atlas. The separate seed keeps
  // planting and the close-up tree shapes independent of atlas generation.
  function makeAtlas(){
    const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=512;
    const c=canvas.getContext('2d'),wood=twigs(canvas);let seed=9157;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const rand=(min,max)=>min+(max-min)*rnd();
    c.lineCap='round';
    for(let variant=0;variant<4;variant++)for(let species=0;species<4;species++){
      const left=(species+variant%2*4)*256,top=Math.floor(variant/2)*256;
      for(const ctx of [c,wood]){
        ctx.save();ctx.translate(left,top);ctx.scale(.5,.5);
        ctx.beginPath();ctx.rect(6,6,500,506);ctx.clip();
      }
      const cherry=species===1,pine=species===2,willow=species===3;
      const lean=rand(-34,34),barkX=y=>256+lean*((510-y)/445)**1.6;
      const bark=cherry?'#695140':pine?'#62503d':'#6a5947';
      for(const side of [-1,1]){
        twig(c,wood,rand(7,11),bark,path=>{
          path.moveTo(256,485);path.quadraticCurveTo(256+side*8,506,256+side*rand(18,24),510);
        });
      }
      for(let j=0;j<4;j++){
        const y=510-j*103,tipY=y-(j===3&&!pine?99:122);
        twig(c,wood,15-j*3,bark,path=>{
          path.moveTo(barkX(y),y);path.quadraticCurveTo(barkX(y-70)-1,y-70,barkX(tipY),tipY);
        });
        twig(c,wood,3-j*.63,'#84715b',path=>{
          path.moveTo(barkX(y)-4+j,y-5);path.lineTo(barkX(tipY)-3+j,tipY+5);
        });
      }
      const branches=pine?14:10;
      for(let j=0;j<branches;j++){
        const level=j/(branches-1),side=(j+variant)%2?1:-1;
        const y=347-level*256+rand(pine?-11:-23,pine?11:23);
        const spread=pine?146*(1-.91*level):157*Math.sin((.21+.77*level)*Math.PI);
        const x=barkX(y)+side*(spread*rand(.70,1.01)+8);
        const forkY=y+(pine?rand(-9,13):willow?rand(18,42):rand(20,59));
        const start=barkX(forkY),bendX=Math.pow(.54,1.35)*(x-start)+start;
        const bendY=pine?(forkY+y)*.5+1:forkY-(willow?34:8);
        twig(c,wood,(pine?5:7)*(1-.68*level),bark,path=>{
          path.moveTo(start,forkY);path.quadraticCurveTo(bendX,bendY,x,y);
        });
        for(let fork=0;fork<5;fork++){
          const inner=!pine&&fork===0;
          const t=inner?.22:.33+fork*.158;
          const joinX=(1-t)*(1-t)*start+2*t*(1-t)*bendX+t*t*x;
          const joinY=(1-t)*(1-t)*forkY+2*t*(1-t)*bendY+t*t*y;
          const tipX=inner?joinX+rand(-27,15)*side:joinX+side*rand(9,33)+rand(-13,13);
          const tipY=joinY+(inner?rand(-66,-25):willow?rand(-12,38):pine?rand(-21,12):rand(-39,4));
          twig(c,wood,1.5,bark,path=>{
            path.moveTo(joinX,joinY);path.quadraticCurveTo(tipX,joinY,tipX,tipY);
          });
          const light=rand(.69,1.03)+(level-.5)*.19;
          const layer=pine||cherry?1:crownLight(level,Math.abs(tipX-barkX(tipY))/158,.17*Math.cos(j*1.7+(fork===0?2.6:.4)));
          const size=rand(.77,1.23)*(pine?1-.61*level:1-.17*level);
          const leaves=pine?22:25;
          for(let i=0;i<leaves;i++){
            const theta=i*2.39996+rand(-.23,.23),spread=Math.sqrt(rnd())*size;
            const xx=tipX+Math.cos(theta)*spread*(pine?39:31),yy=tipY+Math.sin(theta)*spread*(willow?33:pine?15:24);
            const v=Math.round(Math.min(248,rand(170,222)*light*layer+(tipY-yy)*.94));
            c.fillStyle=cherry?`rgb(${v},${v*.91},${v*.89})`:
              `rgb(${v*(pine?.82:willow?.96:.91)},${v},${v*(pine?.88:willow?.72:.77)})`;
            c.beginPath();
            c.ellipse(xx,yy,rand(pine?5:3,11),rand(2.2,pine?4.5:6.9),
              willow?1.24+rand(-.31,.31):pine?rand(-.52,.52):theta,0,Math.PI*2);
            c.fill();
          }
        }
      }
      c.restore();wood.restore();
    }
    const map=texture(canvas,T.SRGBColorSpace),woodMap=texture(wood.canvas,T.SRGBColorSpace);
    return landscapeLighting(new T.MeshLambertMaterial({map,alphaTest:.43,side:T.DoubleSide,vertexColors:true}),'atlas',0,woodMap);
  }
  function finishFar(){
    const material=makeAtlas(),tiles=new Map();
    for(const tree of farTrees){
      const {x,z}=tree,tx=Math.floor(x/180),tz=Math.floor(z/180);
      // Detailed replacement uses the identical tile boundary as its mesh batches.
      const size=tree.detail?180:360;
      const key=(tree.detail?'swap:':'far:')+Math.floor(x/size)+':'+Math.floor(z/size);
      let tile=tiles.get(key);
      if(!tile){tile={p:[],uv:[],c:[],i:[],normals:[],tx,tz,swap:tree.detail,geometry:new T.BufferGeometry()};tiles.set(key,tile)}
      if(!tree.detail&&!resources.constrained)tree.cards={geometry:tile.geometry,start:tile.i.length};
      const index=tree.type==='cherry'?1:tree.type==='pine'?2:tree.type==='willow'?3:0;
      const width=tree.r*(tree.type==='pine'?2.75:2.86),height=tree.h*1.08;
      const pattern=Math.floor((Math.sin(tree.phase*17.1)*.5+.5)*4)%4;
      for(let plane=0;plane<2;plane++){
        const a=tree.phase+plane*Math.PI/2,dx=Math.cos(a)*width*.5,dz=Math.sin(a)*width*.5,n=tile.p.length/3;
        tile.p.push(x-dx,tree.y,z-dz,x+dx,tree.y,z+dz,x+dx,tree.y+height,z+dz,x-dx,tree.y+height,z-dz);
        const variant=(pattern+plane*3)%4,column=index+variant%2*4,row=Math.floor(variant/2);
        const left=(column*256+2)/2048,right=((column+1)*256-2)/2048;
        const low=1-((row+1)*256-1)/512,high=1-(row*256+1)/512;
        tile.uv.push(left,low,right,low,right,high,left,high);
        for(let j=0;j<4;j++){
          const v=j<2?.70:1.10
          tile.c.push(tree.tint.r*v,tree.tint.g*v,tree.tint.b*v)
          // Use upward-facing crown normals instead of visibly different sides
          // of two intersecting billboards.
          const side=j===0||j===3?-1:1
          tile.normals.push(side*Math.cos(a)*.52,.85,side*Math.sin(a)*.52)
        }
        tile.i.push(n,n+1,n+2,n,n+2,n+3);
      }
    }
    for(const tile of tiles.values()){
      const geometry=tile.geometry;
      geometry.setAttribute('position',new T.Float32BufferAttribute(tile.p,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(tile.uv,2));geometry.setAttribute('color',new T.Float32BufferAttribute(tile.c,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(tile.normals,3));geometry.setIndex(tile.i);geometry.computeBoundingSphere();
      if(!tile.swap&&!resources.constrained)geometry.index.setUsage(T.DynamicDrawUsage);
      const mesh=new T.Mesh(geometry,material);mesh.receiveShadow=true;scene.add(mesh);
      if(tile.swap)lodMeshes.push({mesh,tx:tile.tx,tz:tile.tz,far:true});
    }
    farTrees.length=0;
  }
  function showBaseTree(tree,visible){
    // Replace both crossed quads together. Keep the tile bounds stable and
    // restore the original triangles when leaving or changing quality.
    if(tree.cards){
      const {geometry,start}=tree.cards,index=geometry.index;
      if(visible){
        index.array.set(tree.cards.saved,start);
        delete tree.cards.saved;
      }else{
        tree.cards.saved=index.array.slice(start,start+12);
        index.array.fill(0,start,start+12);
      }
      index.addUpdateRange(start,12);index.needsUpdate=true;
      return;
    }
    // The cutout sprays fill the interior of the crown even at close range.
    // Only the old trunk and limbs are replaced by the tapered branch mesh.
    const part=tree.trunk
    const attribute=part.batch.mesh.instanceMatrix;
    if(!visible)part.heights=new Float32Array(part.count);
    for(let i=0;i<part.count;i++){
      const index=part.start+i*16+13;
      if(visible)attribute.array[index]=part.heights[i];
      else{
        part.heights[i]=attribute.array[index];
        attribute.array[index]=-10_000;
      }
    }
    if(visible)delete part.heights;
    attribute.addUpdateRange(part.start,part.count*16);attribute.needsUpdate=true;
  }
  function updateFineTrees(camera,moving,enabled){
    if(!enabled&&!fineTrees.size)return;
    const candidates=[];
    if(enabled){
      const {x,y,z}=camera.position,enter=96,leave=112;
      fineFrustum.setFromProjectionMatrix(fineView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      for(let u=Math.floor((x-leave)/fineTileSize);u<=Math.floor((x+leave)/fineTileSize);u++)for(let v=Math.floor((z-leave)/fineTileSize);v<=Math.floor((z+leave)/fineTileSize);v++){
        const trees=fineTiles.get(u+':'+v);
        if(!trees)continue;
        for(const tree of trees){
          if(tree.trunk&&!tree.trunk.batch.mesh.visible)continue;
          const current=fineTrees.has(tree),height=tree.y+tree.h*.54;
          const dist=(tree.x-x)**2+(height-y)**2+(tree.z-z)**2;
          if(dist>(current?leave:enter)**2)continue;
          fineBounds.center.set(tree.x,height,tree.z);fineBounds.radius=tree.h*(current?.87:.69);
          if(fineFrustum.intersectsSphere(fineBounds))candidates.push({tree,rank:Math.sqrt(dist)-(current?8:0)});
        }
      }
    }
    candidates.sort((a,b)=>a.rank-b.rank);
    const selected=new Set(candidates.slice(0,fineLimit).map(item=>item.tree));
    for(const [tree,group] of fineTrees){
      if(selected.has(tree))continue;
      showBaseTree(tree,true);scene.remove(group);
      if(!group.userData.scanned){
        for(const mesh of group.children){
          if(mesh.isInstancedMesh)mesh.dispose(); // shared sprig geometry
          else mesh.geometry.dispose();
        }
      }
      fineTrees.delete(tree);fineShadowDirty=true;
    }
    let builds=moving?2:fineLimit;
    for(const tree of selected){
      if(fineTrees.has(tree))continue;
      if(builds--===0)break;
      const group=fineTreeMesh(tree);
      showBaseTree(tree,false);scene.add(group);fineTrees.set(tree,group);
      fineShadowDirty=true;
    }
    let triangles=0;
    for(const group of fineTrees.values())group.traverse(mesh=>{if(mesh.isMesh&&mesh.geometry?.index)triangles+=mesh.geometry.index.count/3*(mesh.isInstancedMesh?mesh.count:1)});
    window.vegetationStats.fineTrees=fineTrees.size;
    window.vegetationStats.fineTriangles=triangles;
  }
  function update(camera,moving,quality){
    // A hysteresis band keeps adjacent trees from popping at every small drag.
    const range=quality==='eco'?166:quality==='fine'?280:225;
    for(const item of lodMeshes){
      const dx=camera.position.x-(item.tx+.5)*180,dz=camera.position.z-(item.tz+.5)*180;
      const r=range+(item.wasNear?23:0);
      const near=dx*dx+dz*dz+camera.position.y**2<r*r;
      item.wasNear=near;
      item.mesh.visible=item.far?!near:near;
    }
    updateFineTrees(camera,moving,quality!=='eco'&&!resources.constrained);
    if(!moving&&fineShadowDirty){
      renderer.shadowMap.needsUpdate=true;fineShadowDirty=false;
    }
  }
  // Fill breaks in the two avenues after the existing trees are in place.
  // Use a local seed, keep the axial view clear and leave junctions open.
  function avenues(){
    const trees=farTrees.filter(t=>abs(t.x)<65&&t.z>203&&t.z<426||
      t.x< -1010&&t.x> -1197&&t.z< -319&&t.z> -458)
    const available=(x,z,r)=>vergeGrass.distance(x,z)>r&&roadFloor(x,z)===-Infinity&&
      !inBlock(x,z,r)&&!insideSports(x,z)&&!nearWater(x,z)&&!gymApproach(x,z)
    function cluster(x,z,h,type,spacing){
      if(!available(x,z,1.33)||trees.some(t=>(t.x-x)**2+(t.z-z)**2<spacing*spacing))return
      const count=farTrees.length
      tree(x,z,h,type,soilHeight(x,z))
      if(farTrees.length>count)trees.push(farTrees[count])
    }
    for(const s of [-1,1]){
      for(let j=0;j<24;j++){
        const z=230+j*7.78+.7*sin(j*2.27)
        cluster(s*(24.2+.46*cos(j)),z,9.1+1.42*cos(j*.87),'elm',5.6)
        if(z<356)cluster(s*(32.4+1.35*cos(j*1.2)),z+3.1,8.3+sin(j),j%4?'elm':'cherry',6)
      }
      for(let j=0;j<14;j++){
        const v=-21-j*8.27
        cluster(...gateXZ(campusGates[1],s*(7.44+.34*sin(j)),v),9.2+1.22*cos(j*2.17),'elm',5.3)
        if(s<0)cluster(...gateXZ(campusGates[1],-16.2+1.52*cos(j),v-4.62),8.6+1.7*sin(j*.76),j%3?'elm':'pine',6)
      }
    }
    // Small islands of evergreen shrubs interspersed with open lawn.
    for(const t of trees){
      if(t.z>0&&abs(t.x)>34||t.z<0&&vergeGrass.distance(t.x,t.z)>8.5)continue
      for(let k=0;k<8;k++){
        const a=t.phase+.44*k,d=1.6+.73*sin(k*3.7)
        const x=t.x+cos(a)*d,z=t.z+sin(a)*d
        if(!available(x,z,.91))continue
        const r=.54+.35*(.5+.5*cos(k*2.64+t.phase))
        const tint=rgb(k%3?0x587536:0x839346)
        const y=soilHeight(x,z)
        shrub(x,y+.28*r,z,r,tint)
        rootShade(x,z,r*1.53)
      }
    }
  }
  function finish(){
    avenues()
    let cards=0,triangles=0;
    for(const [batchKey,batch] of batches){
      const geometry=batch.kind==='wood'?woodGeometry:leafGeometry;
      const material=materials[batch.kind];
      const mesh=new T.InstancedMesh(geometry,material.color,batch.colors.length/3);
      mesh.instanceMatrix.array.set(batch.matrices);mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(batch.colors),3);
      mesh.castShadow=batch.detailed;mesh.receiveShadow=true;
      if(material.depth)mesh.customDepthMaterial=material.depth;
      mesh.computeBoundingSphere();scene.add(mesh);
      const parts=batchKey.split(':');
      if(!batchKey.startsWith('hedge_')){
        lodMeshes.push({mesh,tx:Number(parts[2]),tz:Number(parts[3]),far:false});
        if(!resources.constrained)mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      }
      batch.mesh=mesh;batch.matrices.length=batch.colors.length=0;
      cards+=mesh.count;triangles+=mesh.count*(batch.kind==='wood'?10:2);
    }
    finishFar();
    batches.clear();window.vegetationStats={instances:cards,triangles,fineTrees:0,fineTriangles:0};
  }
  function refreshScannedTrees(){
    if(scanSource!==window.scannedTreeProto){
      for(const resource of scanResources)resource.dispose();
      scanResources.length=0;scanSource=null;shadedScan=null;
    }
    for(const [tree,group] of fineTrees){
      if(tree.type!=='elm')continue;
      scene.remove(group);
      if(!group.userData.scanned){
        for(const mesh of group.children){
          if(mesh.isInstancedMesh)mesh.dispose();
          else mesh.geometry.dispose();
        }
      }
      const next=fineTreeMesh(tree);
      scene.add(next);fineTrees.set(tree,next);
    }
    fineShadowDirty=true;
  }
  return {tree,hedge,shrub,finish,update,refreshScannedTrees,forEachGroundTree:visit=>groundTrees.forEach(visit)};
})();
function plantTree(x,z,h,type='elm',y=ground(x,z),detail=true){campusPlants.tree(x,z,h,type,y,detail)}
function plantHedge(x,y,z,r){campusPlants.hedge(x,y,z,r)}
function finishPlanting(){campusPlants.finish()}

function updatePlantLOD(camera,moving=false,quality='auto'){campusPlants.update(camera,moving,quality)}
window.setScannedTreeProto=proto=>{window.scannedTreeProto=proto;campusPlants.refreshScannedTrees();if(typeof renderer!=='undefined')renderer.shadowMap.needsUpdate=true;if(typeof redraw==='function')redraw()}
