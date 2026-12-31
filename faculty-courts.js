// These parcels share a local street grid. Keep covered drives and gardens
// out of the solid rings used for both the campus map and walking.
function facultyCourts({axes,wing,entry,view,wall,stairs,terrace}){
  const chem=axes(-698,-359,.13),marx=axes(569,-266,.066),business=axes(655,-298,.056)
  const lab=(u,v,w,d,h)=>wing(...chem(u,v),.13,w,d,h)
  const west=lab(-73.1,-2.5,16.4,38,4),main=lab(21,-2.4,81,20.4,5)
  const connector=lab(-33.3,-25.4,35.6,18.6,2)
  const link=lab(-42.55,-12.5,17.1,7.2,2)
  const labs=[main,west,connector,link,lab(-20.1,-12.5,20,7.2,2),
    lab(34,-19.2,13.4,13.2,2),lab(-74.5,25.1,13,17.2,1)]
  const chemistry=entry(main,2,11.65,13,.57)

  const tower=wing(...marx(-1.5,9.6),.066,41.4,20.4,4)
  const corner=wing(...marx(-12.9,-6.55),.066,18.6,11.9,4)
  const short=wing(...marx(-11.55,-23.8),.066,22.6,14.7,3)
  const politics=entry(tower,0,2,10,.84)

  const school=(u,v,w,d,h)=>wing(...business(u,v),.056,w,d,h)
  const base=school(1.5,36.8,89.8,18.4,4)
  const left=school(-33.1,19.8,20.6,15.6,4),right=school(39,19.8,14.8,15.6,4)
  const office=school(-30,-46.2,26,19.4,3),side=school(-34.25,-17.1,17.7,34.1,4)
  const landing=school(-34.25,5.98,12,12.05,1)
  const gardenDoor=entry(base,2,0,14,.52)
  const sites=new Map([
    ['化学科学与工程学院',labs],['马克思主义学院',[tower,corner,short]],
    ['商旅学院',[base,left,right,office,side,landing]]
  ])
  const passages=[['化学院入口及花池',chemistry,7],['马院门阶',politics,6.6],['商旅学院树院',gardenDoor,9]]
  const crossings=[
    ...sides.map((s,i)=>['化学院连廊下方 '+(i+1),[-27,-5].map(v=>chem(-58.3+s*3.3,v))]),
    ['马院两翼间隙',[marx(-30,-14.5),marx(6,-14.5)]],
    ['商旅学院内院',[business(-16.2,7.6),business(1.5,7.6),gardenDoor.front(0,9)]]
  ]
  const bridgeCentre=chem(-58.3,-15.9)
  const street=ground(...bridgeCentre)
  const [bx,bz]=chem(-58.2,11)
  const views={
    'college-chemistry':view(chemistry,'化学科学与工程学院 · 浅弧拱窗',-.7,2.9,21,4.9),
    'chemistry-link':{label:'化学院 · 跨路连廊',at:[bridgeCentre[0],street+5.1,bridgeCentre[1]],
      eye:[bx,ground(bx,bz)+2.65,bz],facing:.13,heights:[street+1.5,street+11]},
    'college-marx':view(politics,'马克思主义学院 · 高低楼翼',46,44,-73,6.2,0,-23),
    'college-business':view(gardenDoor,'商旅学院 · 树院石门',.45,2,30.4,7.7)
  }
  function approaches(add){
    add([chemistry.front(0,7),chemistry.front(0,18),[-686.4,-414.8]],7.4)
    add([politics.front(0,6.6),politics.front(0,12.8)],5.4)
    add([marx(6,-5.67),marx(6,-9.35),marx(8,-12.4),marx(17,-13.5),marx(30.6,-14.3)],3.2)
    add([gardenDoor.front(0,9),gardenDoor.front(0,15),business(-2,7.6),[639.3,-289.5]],5.7)
  }

  // Stone returns and keystone on the entrance shown in the business
  // school's banner. Omit the small inscriptions that cannot be read.
  function stoneGate(y){
    const ashlar=0xdedbd1,shadow=0x807d73
    box(0x29343a,0,y+4.02,.18,8.14,8.12,.26)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*1.92
      for(const [h,d] of [[1.72,3.34],[4.49,2.07],[6.52,1.88]])
        box(0x3b5358,x,y+h,.34,1.86,d,.09,0,pane)
      box(iron,x,y+3.42,.426,1.91,.12,.17,0,casing)
      box(iron,x,y+5.56,.426,1.91,.1,.17,0,casing)
    }
    for(const s of sides){
      box(0xb19d73,s*.18,y+1.47,.469,.06,.79,.12,0,casing)
      box(shadow,s*5.71,y+5.92,.68,3.62,11.84,1.36)
      for(let j=0;j<16;j++)
        box(ashlar,s*5.71,y+.37+.74*j,.73,3.62,.714,1.39,0,stoneFinish)
      box(granite,s*5.71,y+.275,.71,3.9,.55,1.62,0,stoneFinish)
      mark(s*5.71,.7,3.72,1.46)
      for(let j=0;j<3;j++){
        const u=3.51+j*.21,z=.62+j*.29,h=7.51+j*.25
        box(ashlar,s*u,y+h/2,z,.235,h,.38,0,stoneFinish)
        beam(ashlar,[s*u,y+h,z],[0,y+h+.58,z],.35,.25)
      }
      // The slender dark gaps between courses continue over the head.
      quad(ashlar,[0,y+8.57,1.418],[s*3.93,y+7.98,1.418],[s*3.93,y+8.88,1.418],[0,y+8.88,1.418])
      for(let j=0;j<3;j++){
        const h=y+2.03+j*.71
        box(j===2?0xb3a06c:0xe6e6dc,s*5.64,h,1.46,2.49,.63,.085,0,casing)
        box(0x4f697d,s*5.64,h+.178,1.51,2.49,.17,.025,0,casing)
      }
    }
    box(shadow,0,y+10.35,.68,7.86,2.98,1.36)
    for(let j=0;j<4;j++)box(ashlar,0,y+9.25+j*.74,.73,7.82,.714,1.39,0,stoneFinish)
    quad(coping,[-.47,y+8.03,1.57],[.47,y+8.03,1.57],[.73,y+9.31,1.57],[-.73,y+9.31,1.57])
    cutBlock(plaster,0,y+11.97,.86,15.7,.32,1.58)
    cutBlock(coping,0,y+12.24,.86,15.95,.19,1.75)
    stairs(gardenDoor,{depth:3.42,count:3,rise:.155,exit:2.85})
  }

  function archWindow(x,h){
    // Fit the fanlight inside the arch so no square corners protrude.
    const spring=h+.49
    windowPane(x,h-.40,.145,1.58,1.78)
    for(const s of sides)box(coping,x+s*.87,h-.4,.35,.19,1.83,.3,0,stoneFinish)
    for(let i=0;i<12;i++){
      const at=j=>[x+.8*cos(PI*j/12),spring+.8*sin(PI*j/12),.28]
      triangle(0x334956,[x,spring,.28],at(i),at(i+1))
    }
    box(iron,x,spring,.33,1.72,.069,.082,0,casing)
    box(iron,x,h,.34,.06,2.54,.075,0,casing)
    arch(x,spring,.44,.79,.185,.33,plaster)
    cutBlock(coping,x,h+1.39,.49,.26,.34,.41)
  }

  function officeFront(b,door,y,top){
    const isLab=door===chemistry,edge=isLab?9:7.58
    const stone=isLab?0xdfdcd2:0xd5c4aa
    for(const s of sides){
      const span=b.w/2-s*door.offset-edge,n=Math.round(span/(isLab?3.72:4.1)),pitch=span/n
      const centre=s*(edge+span/2)
      box(stone,centre,y+1.02,.04,span,6.4,.28,0,stoneFinish)
      for(let j=0;j<6;j++)box(0xa2998c,centre,y+.57+j*.62,.184,span,.026,.016)
      for(let k=0;k<n;k++){
        const x=s*(edge+(k+.5)*pitch)
        for(let f=0;f<b.levels;f++){
          const h=y+f*4.26+2.17
          if(isLab){
            box(plaster,x,h,.14,2,4.26,.16,0,stoneFinish)
            box(coping,x,h-1.79,.28,1.72,.47,.19,0,stoneFinish)
            box(0xece1d1,x,h-1.79,.398,1.45,.305,.105,0,stoneFinish)
          }
          if(!isLab&&f===0)archWindow(x,h)
          else windowPane(x,h,.145,1.58,2.56,1)
          cutBlock(plaster,x,h-1.39,.34,2.06,.145,.43)
        }
      }
    }
    if(isLab){
      for(let j=2;j<b.levels;j++){
        const h=y+4.26*j
        box(coping,0,h+.16,.105,18,.26,.45)
        for(let i=-3;i<=3;i++)windowPane(i*2.4,h+2.12,.06,1.9,2.92,1)
      }
      chemistryPortal(y)
      stairs(door,{depth:2.65,run:.55,rise:.151,count:2,toeZ:7,exit:3.7})
    }else{
      for(let i=-1;i<=1;i++)windowPane(i*4.11,top-2.05,.145,1.68,2.63,1)
      box(0xe7d1af,0,top-2.1,0,b.w,4.15,.32,0,stoneFinish)
      for(let i=-10;i<=10;i++){
        const x=i*4.13
        box(0xc79d78,x+2.06,top-2.04,.23,1.04,4,.4,0,stoneFinish)
        cutBlock(plaster,x+2.06,top-.66,.24,1.2,.23,.5)
      }
      box(plaster,0,top-4.2,.18,b.w,.27,.65)
      stoneGate(y)
    }
    box(plaster,-door.offset,top-.23,.2,b.w+.7,.36,.76)
  }

  function shortEntry(){
    const y=politics.landing
    box(0x303f45,0,y+1.55,.178,5.86,3.15,.14)
    for(let i=0;i<4;i++)box(0x71909b,(i-1.5)*1.4,y+1.53,.28,1.34,2.92,.076,0,pane)
    for(const s of sides){
      box(plaster,s*3.33,y+1.55,.91,.87,3.16,1.86,0,stoneFinish)
      mark(s*3.33,.91,.87,1.86)
      box(0xc9ae75,s*.147,y+1.3,.37,.05,.73,.1,0,casing)
    }
    box(0xe6d9c5,0,y+3.52,.97,8.49,.95,2.17,0,stoneFinish)
    box(0x76594b,0,y+4.06,.97,8.77,.14,2.42,0,casing)
    sign('马克思主义学院',0,y+3.55,2.078,5.74,.78,'#4b3230','serif',1024)
    stairs(politics,{depth:2.5,run:.54,count:4,toeZ:6.6,exit:2.7})
  }
  function volume(b,door){
    const {x,z,a,w,d,levels}=b
    const turn=b===left||b===right||b===corner
    const y=turn?(b===corner?politics:gardenDoor).landing:door?.landing??ground(x,z)+.43
    const top=y+4.26*levels,foot=min(...b.ring.map(p=>ground(...p)))-1
    const flat=levels<=2
    frame(x,z,a,()=>{
      box(flat?0xcdbca6:b===main?0xc17653:0xb9694f,0,(foot+top)/2,0,w,top-foot,d,0,
        door&&door!==politics?masonry:collegeFinish.brickwork)
      for(let i=0;i<4;i++){
        if(door&&i===door.edge&&door!==politics)
          frame(-door.offset,-d/2,PI,()=>officeFront(b,door,y,top))
        else wall(b,i,y,top,door,0xe3d6c2)
      }
      if(flat){
        box(0xa09687,0,top+.23,0,w+.44,.24,d+.44,0,stoneFinish)
        for(const s of sides){
          box(coping,s*w/2,top+.43,0,.27,.54,d+.32)
          box(coping,0,top+.43,s*d/2,w-.27,.54,.27)
        }
      }else if(b===main||b===west){
        const k=b===main?5.4:5.24
        roof(0,top+.35,0,w,d,2.44,roofRed,k)
        box(0x877e74,0,top+2.84,0,w+1-2*k,.14,d+1-2*k,0,stoneFinish)
        if(b===main)for(let i=-6;i<=6;i++){
          const u=5.05*i
          box(0xd2c7b3,u,top+3.43,0,4.4,1.09,6.3,0,stoneFinish)
          for(let j=-1;j<=1;j++)box(0x797c78,u+j*1.25,top+4,0,.94,.09,4.87,0,casing)
        }
      }else{
        const overlap=turn?(b===corner?17:15.2):0
        roof(0,top+(turn?.305:.35),overlap/2,w,d+overlap,3,roofRed)
      }
    })
  }
  // One continuous span, without columns or a collision polygon in the
  // carriageway. Derive its ends from the two actual bearing walls.
  function bridge(){
    const [x,z]=west.at(west.w/2,0),[u,v]=link.at(-link.w/2,0)
    const run=(u-x)*cos(.13)-(v-z)*sin(.13)
    const y=street+5.13
    frame(...bridgeCentre,.13,()=>{
      const width=run+.96
      box(granite,0,y,0,width,.45,5.78,0,stoneFinish)
      box(plaster,0,y+3.69,0,width,.37,5.83)
      for(const s of sides)frame(0,0,s>0?0:PI,()=>{
        for(let i=0;i<9;i++){
          const p=(i-4)*width/9
          windowPane(p,y+1.92,2.49,width/9-.085,3.05)
          box(iron,p-width/18,y+1.92,2.65,.092,3.25,.13,0,casing)
        }
        box(iron,0,y+.321,2.61,width,.217,.2,0,casing)
        box(iron,0,y+3.47,2.61,width,.116,.2,0,casing)
        box(iron,0,y+1.24,2.65,width,.093,.14,0,casing)
        box(0x9e846e,0,y+3.92,2.71,width,.26,.28,0,casing)
        for(const j of [-1,0,1])box(ivory,j*3.99,y-.243,1.57,1.09,.04,.18,0,lightMat)
      })
    })
  }
  function build(){
    politics.draw=shortEntry
    for(const group of sites.values())for(const b of group)
      volume(b,b===main?chemistry:b===base?gardenDoor:b===tower?politics:null)
    bridge()
    terrace(marx,-2.25,16,-5.67,-.9)
  }
  function furniture(bench){
    for(const u of [1,13]){
      const [x,z]=marx(u,-1.76)
      bench(x,z,ground(x,z)+.12,.066+PI)
    }
  }
  function plant(){
    function trees(at,points){
      points.forEach(([u,v,h=10],i)=>{
        const [x,z]=at(u,v)
        if(!inBlock(x,z,.8)&&roadFloor(x,z)===-Infinity)
          tree(x,z,h,i%6===3?'cherry':i%5===4?'pine':'elm',soilHeight(x,z))
      })
    }
    trees(chem,[[-47,-43],[-36,-41],[-16,-43],[-7,-35],[-3,-30],[22,-32],[32,-37],
      [46,-31],[55,-24],[69,-16],[72,-4],[-37,1],[-27,7],[-69,-36],[-79,-37]])
    trees(marx,[[-32,-28],[-29,-20],[-33,-6],[-30,6],[-31,18],[-18,-37],[-6,-39],
      [8,-34],[16,-28],[23,-21],[23,-7],[24,1],[25,12],[-11,25,7],[14,24,8]])
    trees(business,[[-11,22,11],[16,22,11],[-7,13,8],[15,14],[25,13],[8,3],[-5,-3],
      [18,1],[27,-10],[11,-16],[1,-23],[19,-27],[7,-33],[-48,-26],[-49,2],[-49,29]])
    for(const s of sides){
      for(let j=0;j<9;j++){
        const [x,z]=gardenDoor.front(s*(5.2+.2*sin(j)),6.8+j*1.05)
        campusPlants.shrub(x,soilHeight(x,z)+.58,z,.93,rgb(j%3?0xb4bf42:0x97ae3d))
        const [u,v]=gardenDoor.front(s*6.93,6.8+j*1.05)
        campusPlants.shrub(u,soilHeight(u,v)+.67,v,.91,rgb(0x684136))
      }
      const [x,z]=gardenDoor.front(s*8.15,8.8),h=ground(x,z)
      frame(x,z,gardenDoor.a,()=>{
        post(0xb49157,0,h+2.05,0,.077,4.56)
        post(0x685f49,0,h+.17,0,.145,.73)
        beam(0xceb47a,[0,h+4.27,0],[-s*.54,h+4.42,0],.112)
        disc(0xd3b477,-s*.62,h+4.39,0,.42,.103,.22)
        disc(ivory,-s*.62,h+4.33,0,.327,.05,.155)
        const [a,b]=world(-s*.62,0)
        bulbs.push(a,h+4.26,b)
        warmPool(-s*.62,h+.055,0,6.4)
      })
    }
  }
  return {sites,views,passages,crossings,approaches,build,furniture,plant}
}
