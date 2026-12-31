// The front-wall origin is the door centre at landing height; +Z faces the steps.
function malayaFacade(width,depth,y){
  const storey=4.26,top=y+4*storey
  const limestone=0xe3dacf,baseStone=0xc9bdb1,stoneJoint=0xa9a099
  const red=0xb95543,redTrim=0xa94d3c,cream=0xe8d4a6
  const metal=0x707c80,darkMetal=0x41484a
  const glassTints=[0xafc6dd,0xc5d4e1,0x9fb9d1,0xc0cddb]
  const brickwork=CampusRender.stone(.9)
  const finishBrick=brickwork.onBeforeCompile
  brickwork.onBeforeCompile=shader=>{
    finishBrick.call(brickwork,shader)
    cloudLighting(shader,'malayaWall')
    brickFinish.bind(shader)
    shader.vertexShader='varying vec3 malayaWall;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      malayaWall=transformed;
      #ifdef USE_INSTANCING
        malayaWall=(instanceMatrix*vec4(malayaWall,1.)).xyz;
      #endif
      malayaWall=(modelMatrix*vec4(malayaWall,1.)).xyz;
      #include <project_vertex>`)
    shader.fragmentShader=brickRelief+'varying vec3 malayaWall;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 worldNorm=inverseTransformDirection(normalize(vNormal),viewMatrix);
        vec2 facing=normalize(vec2(worldNorm.z,-worldNorm.x)+vec2(.00001));
        vec2 wall=vec2(dot(malayaWall.xz,facing),malayaWall.y);
        vec4 relief=vec4(0.,0.,1.,1.);
        if(abs(worldNorm.y)<.34)
          relief=firedBrick(diffuseColor.rgb,wall,vec2(.46,.20),worldNorm,normalize(cameraPosition-malayaWall),0.);
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=reliefNormal(normal,worldNorm,relief.xy);
        roughnessFactor=clamp(roughnessFactor*relief.z,.12,1.);
      `)
  }
  brickwork.customProgramCacheKey=()=>'malaya-facing-brick'

  function wallPiece(color,finish,left,right,bottom,head,z=0,d=.58){
    if(right-left>.012&&head-bottom>.012)
      box(color,(left+right)/2,(bottom+head)/2,z,right-left,head-bottom,d,0,finish)
  }
  function ashlar(left,right,bottom,head,z=0,d=.58){
    if(right-left<=.012||head-bottom<=.012)return
    wallPiece(stoneJoint,stoneFinish,left,right,bottom,head,z,d-.032)
    // Keep the mortar courses aligned as they cross the window jambs.
    const course=.62,block=1.92
    for(let row=floor((bottom-y)/course);y+row*course<head-.012;row++){
      const low=max(bottom,y+row*course+.013),high=min(head,y+(row+1)*course-.013)
      const start=row%2?block/2:0
      for(let col=floor((left-start)/block);start+col*block<right-.012;col++){
        const a=max(left,start+col*block+.012),b=min(right,start+(col+1)*block-.012)
        const tint=[limestone,0xdcd2c5,0xdbd1c6][abs(row+2*col)%3]
        wallPiece(tint,stoneFinish,a,b,low,high,z,d)
      }
    }
  }
  function paneInFrame(x,h,z,w,height,tint,tilt=0){
    if(!tilt)registerPane(x,h,z,w,height)
    part('plane',tint,x,h,z,w,height,1,0,gatePane,tilt)
    part('casement',metal,x,h,z,w,height,.095,0,casing,tilt)
  }
  function stripWindow(x,w,bottom,head,n,index,opening){
    const z=.067,h=head-bottom,cell=w/n,split=head-h*.405
    box(0x28353c,x,(head+bottom)/2,z-.101,w+.024,h+.022,.113)
    for(let col=0;col<n;col++){
      const u=x-w/2+cell*(col+.5)
      const tint=glassTints[(index+col)%glassTints.length]
      const lowH=split-bottom-.048,highH=head-split-.063
      paneInFrame(u,split+highH/2+.016,z,cell-.068,highH,tint)
      paneInFrame(u,bottom+lowH/2+.022,z,cell-.068,lowH,tint)
      if(opening&&(index+col*2)%7<2){
        const tilt=-.255
        paneInFrame(u,split-cos(tilt)*lowH/2-.034,z-sin(tilt)*lowH/2+.046,cell-.088,lowH,tint,tilt)
      }
    }
    box(metal,x,split,z+.068,w,.062,.135,0,casing)
    part('casement',darkMetal,x,(head+bottom)/2,z+.062,w,h,.14,0,casing)
  }
  function narrowWindow(x,w,bottom,head,sill,index){
    box(0x502f29,x,(head+bottom)/2,-.064,w,head-bottom,.19)
    const h=head-sill-.066
    paneInFrame(x,sill+h/2+.02,.025,w-.10,h,glassTints[index%glassTints.length])
  }
  function facadeWall(span,bays,front,side){
    const pitch=(span-.46)/bays
    const centres=Array.from({length:bays},(_,i)=>(i+.5-bays/2)*pitch)
    const openings=(storeyIndex,wide,narrow)=>centres.flatMap((x,i)=>{
      const result=[{x,w:wide,narrow:false}]
      if(storeyIndex&&i<bays-1)result.push({x:x+pitch/2,w:narrow,narrow:true})
      return result
    })
    wallPiece(baseStone,stoneFinish,-span/2,span/2,y-3,y+.12,-.105,.79)
    box(0xbdb2a7,0,y+.18,.233,span+.08,.18,.25,0,stoneFinish)

    for(let level=0;level<4;level++){
      const base=y+level*storey
      const wide=min(pitch*(side ? .69 : .731),5.16)
      const narrow=min(pitch*.108,.72)
      let slots=openings(level,wide,narrow)
      if(front&&!level){
        const doorWidth=10.4
        const wingStart=doorWidth/2+.44,wingBays=floor(bays/2)
        const spacing=(span/2-wingStart-.43)/wingBays
        slots=[{x:0,w:doorWidth,door:true}]
        for(const s of [-1,1])for(let i=0;i<wingBays;i++)
          slots.push({x:s*(wingStart+(i+.5)*spacing),w:min(wide,spacing-.65)})
        slots.sort((a,b)=>a.x-b.x)
      }
      const isBrick=level===1||level===2
      const color=isBrick?red:cream
      const finish=isBrick?brickwork:stoneFinish
      const fill=level?(a,b,c,d)=>wallPiece(color,finish,a,b,c,d):ashlar
      const winBottom=base+[.76,.71,.71,.39][level]
      const winTop=base+[3.35,3.53,3.53,3.25][level]
      const widthEdge=span/2
      let right=-widthEdge
      for(const [index,{x,w,narrow:slit,door}] of slots.entries()){
        const left=x-w/2,end=x+w/2
        fill(right,left,base,base+storey)
        if(door){
          fill(left,end,y+3.68,base+storey)
        }else{
          const bottom=slit&&isBrick?winBottom-.53:winBottom
          fill(left,end,base,bottom)
          fill(left,end,winTop,base+storey)
          if(slit)narrowWindow(x,w,bottom,winTop,winBottom+.18,index)
          else stripWindow(x,w,winBottom,winTop,side?3:4,2*level+index,front)
          if(!slit)box(isBrick?redTrim:0xc8b8a0,x,winBottom-.043,.257,w+.035,.091,.34,0,finish)
        }
        right=end
      }
      fill(right,widthEdge,base,base+storey)
    }

    // Projected brick and limestone bands wrap the four faces.
    box(0xdad2c7,0,y+storey-.119,.241,span+.095,.26,.47,0,stoneFinish)
    box(0xf2e8da,0,y+storey+.057,.227,span+.23,.131,.62,0,stoneFinish)
    box(redTrim,0,y+3*storey-.34,.233,span+.12,.41,.47,0,brickwork)
    box(0xc77357,0,y+3*storey-.08,.242,span+.38,.16,.65,0,brickwork)
    for(const [h,w,d,c] of [[.70,.17,.6,0xc3aa79],[.49,.24,.75,cream],[.19,.36,.99,0xf4e1b4]]){
      box(c,0,top-h,.263,span+d-.19,w,d,0,stoneFinish)
    }
  }

  for(let edge=0;edge<4;edge++){
    const side=edge%2!==0,span=side?depth:width,half=(side?width:depth)/2
    frame(0,-depth/2,edge*PI/2,()=>frame(0,half,0,()=>facadeWall(span,side?3:9,edge===0,side)))
  }

  function inscription(w,h,x,centre,z,paint){
    const scale=1024/max(w,h)
    const map=texture(Math.round(scale*w),Math.round(scale*h),paint)
    const material=new T.MeshLambertMaterial({map,transparent:true,alphaTest:.15})
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),material)
    const [u,v]=world(x,z)
    mesh.position.set(u,centre,v);mesh.rotation.y=angle
    scene.add(mesh)
  }

  // The columns have square stone courses and a low, tiled hip over the landing.
  for(const s of [-1,1]){
    for(const x of [s*3.6,s*6.1]){
      const z=3.2
      mark(x,z,.85,.88)
      ashlar(x-.366,x+.366,y+.16,y+3.68,z,.75)
      box(0xc8beb2,x,y+.094,z,.85,.188,.88,0,stoneFinish)
      box(0xe4d9ca,x,y+3.636,z,.81,.116,.82,0,stoneFinish)
    }
    // The returns lead into the real setback behind the brick face.
    ashlar(s*5.09-.115,s*5.09+.115,y,y+3.65,-.63,1.75)
    box(0xafa69a,s*5.09,y+.12,-.61,.26,.24,1.79,0,stoneFinish)
  }
  box(0xcac0b3,0,y+3.57,1.71,13.88,.19,4.49,0,stoneFinish)
  ashlar(-7.16,7.16,y+3.648,y+4.28,1.92,4.67)
  box(0xede1d4,0,y+4.249,1.9,14.49,.138,4.72,0,stoneFinish)
  roof(0,y+4.32,1.87,13.88,4.18,1.15,0xc55334,1.85)
  box(0xf0e3d0,0,y+3.428,.81,.46,.064,.26,0,lightMat)

  const doorwayZ=-1.33,doorBay=1.62
  box(0x262929,0,y+1.825,doorwayZ-.16,10.4,3.65,.26)
  for(let i=-2;i<=2;i++){
    const x=i*doorBay
    const tint=glassTints[abs(i)%glassTints.length]
    paneInFrame(x,y+1.285,doorwayZ,doorBay-.078,2.496,tint)
    paneInFrame(x,y+2.89,doorwayZ,doorBay-.075,.61,0x8597a0)
    box(darkMetal,x,y+2.576,doorwayZ+.072,doorBay,.071,.128,0,casing)
    if(abs(i)<=1){
      box(darkMetal,x,y+1.276,doorwayZ+.074,.061,2.53,.089,0,casing)
      for(const s of [-1,1])
        box(0xbdb2a1,x+s*.14,y+1.175,doorwayZ+.17,.031,.30,.055,0,casing)
    }
  }
  for(const s of [-1,1]){
    box(0xcfc3b3,s*4.53,y+1.747,doorwayZ-.024,1.31,3.49,.12,0,stoneFinish)
    paneInFrame(s*4.52,y+1.82,doorwayZ+.056,1.09,2.98,0x879ba7)
  }
  box(0x4d4d45,0,y+3.265,doorwayZ+.081,10.26,.082,.1,0,casing)
  box(0xb2aa9b,0,y-.025,-.71,10.29,.049,1.43,0,stoneFinish)

  const columnZ=3.59
  box(0xf2eee3,3.6,y+1.8,columnZ,.42,2.45,.06,0,stoneFinish)
  inscription(.37,2.24,3.6,y+1.8,columnZ+.033,(ctx,w,h)=>{
    const title=Array.from('云南大学云南马来亚学院')
    ctx.fillStyle='#30302e';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.font='bold '+Math.round(h/title.length*.77)+'px "Noto Serif CJK SC",serif'
    title.forEach((character,i)=>ctx.fillText(character,w/2,h*(i+.5)/title.length))
  })

  // A shallow vertical joint divides the two identification panels.
  const signX=-10.6,signZ=8,signW=5.45,signD=.47
  const signTop=ground(...world(signX,signZ))+1.51
  const signFoot=min(...[-1,1].flatMap(s=>[-1,1].map(t=>
    ground(...world(signX+s*signW/2,signZ+t*signD/2)))))-.22
  const seam=signX-signW/2+1.57
  wallPiece(0xf1eeeb,stoneFinish,signX-signW/2,seam-.032,signFoot,signTop,signZ,signD)
  wallPiece(0xeceae7,stoneFinish,seam+.032,signX+signW/2,signFoot,signTop,signZ,signD)
  mark(signX,signZ,signW,signD)
  inscription(signW,1.29,signX,signTop-.705,signZ+signD/2+.006,(ctx,w,h)=>{
    ctx.strokeStyle='#273435';ctx.fillStyle='#273435'
    ctx.lineWidth=3
    ctx.beginPath();ctx.ellipse(86,h*.445,42,48,0,0,TAU);ctx.stroke()
    ctx.beginPath();ctx.ellipse(86,h*.445,34,39,0,0,TAU);ctx.stroke()
    ctx.beginPath();ctx.moveTo(61,h*.5);ctx.lineTo(84,h*.377);ctx.lineTo(111,h*.5);ctx.closePath();ctx.stroke()
    ctx.font='bold 13px serif';ctx.textAlign='center';ctx.fillText('YUNNAN',86,h*.77)
    ctx.fillStyle='#283e66'
    ctx.beginPath();ctx.moveTo(158,h*.282);ctx.lineTo(216,h*.282)
    ctx.quadraticCurveTo(218,h*.555,187,h*.648);ctx.quadraticCurveTo(156,h*.55,158,h*.282);ctx.fill()
    ctx.fillStyle='#d6b266';ctx.fillRect(166,h*.34,42,9)
    for(const s of [-1,1])ctx.fillRect(185+s*13,h*.46,6,9)
    ctx.fillStyle='#273435';ctx.fillText('UNIVERSITI',187,h*.75);ctx.fillText('MALAYA',187,h*.822)
    ctx.font='bold 50px "Noto Sans CJK SC",sans-serif';ctx.textAlign='left'
    ctx.fillText('云南大学云南马来亚学院',w*.355,h*.46,w*.56)
    ctx.font='bold 21px Georgia,serif'
    ctx.fillText('Yunnan University Yunnan-Malaya Institute',w*.355,h*.605,w*.56)
  })
}
