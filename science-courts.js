// Roof outlines from the registered aerial views. Positions of the entries
// and the clearances below the light-coloured links are provisional.
function scienceCourts({axes,wing,entry,view,wall,stairs,terrace,paving,flatRoof}){
  const math=axes(-19,-560,.355),mat=axes(-378,-541,.129)
  const gewu=wing(...math(-7,13.2),.355,52.6,21.9,4)
  const annex=wing(...math(8.64,-9.4),.355,15.4,23.3,2)
  // The comparison image has south at the top and east on the left.
  const south=wing(-221.5,-430.8,0,64.6,20.5,5)
  const east=wing(-264.25,-390,0,19.8,48.8,4)
  const north=wing(-236.3,-365.6,0,36.1,20.4,4)
  const west=wing(-188.3,-382.2,0,30.4,63.6,5)
  const lab=wing(...mat(3.1,5),.129,69.9,20.2,7)
  const sites=new Map([
    ['数学与统计学院',[gewu,annex]],['农学院',[south,east,north,west]],['材料与能源学院',[lab]]
  ])
  const hall=entry(gewu,0,0,9.6,.73),farm=entry(east,1,2,9.2,.62)
  const facade=entry(lab,2,0,0,.74)
  const {front}=softwareSchool
  const station=64.8,half=1.7
  const [x,z]=front(-11,station),[tx,tz]=front(-33,station)
  const views={
    'college-math':view(hall,'数学与统计学院 · 格物楼三栋',54,51,-48,6,2,-19),
    'college-agriculture':view(farm,'农学院 · 林间合院',-35,63,50,7,1,22),
    'college-materials':view(facade,'材料与能源学院 · 高拱窗',15,2.3,28.2,16.5,2.4),
    'materials-link':{label:'材料楼 · 楸苑长阶旁的连廊',eye:[x,ground(x,z)+2.4,z],
      at:[tx,ground(tx,tz)+5.3,tz],facing:.129-PI/2,heights:[ground(x,z)+1.5,ground(x,z)+11]}
  }
  const passages=[['格物楼三栋门阶',hall,5.25],['农学院内院门阶',farm,8]]
  const crossings=[
    ['农学院步行起点至东翼',[[-207,-370],[-207,-385],[-220,-393],farm.front(0,8)]],
    ['材料楼旁软院长阶',[45,56.6,68,86,106,115].map(v=>front(0,v))],
    ['长阶平台至材料楼连廊',[0,-9.2,-15,-42].map(u=>front(u,station))]
  ]
  function approaches(add){
    add([hall.front(0,5.25),hall.front(0,10.9)],5.4)
    // Both south approaches turn in the gap before the next wing.
    add([farm.front(0,8),[-232,-393],[-220,-393],[-207,-385],[-207,-370],[-207,-351],[-206,-332]],3.6)
    add([[-207,-385],[-208,-406],[-206,-414],[-202,-417.1],[-195,-417.3],
      [-186,-417.5],[-181,-425],[-178,-460]],3.2)
    add([[-255,-460],[-264,-443],[-263,-426],[-261,-419.3],[-256,-417.5],
      [-247,-417.5],[-237,-410],[-232,-393]],3.1)
    add([front(-15,station),front(-33,station),mat(17,20.75),mat(39,20.75),
      mat(45,17),mat(46,7),mat(46,-11),[-331.4,-571.8]],half*2)
  }

  // Transition from the wide, level stair landing to the rising ground.
  // Keep the opening beyond the bench, between the two runs of handrail.
  function ramp(){
    const edge=(u,v)=>{
      const [x,z]=front(u,v)
      return [x,u===-9.2?qiuWalk.floorAt(u,v):ground(x,z)+.12,z]
    }
    for(const s of sides){
      const v=station+s*half,a=edge(-9.2,v),b=edge(-15,v)
      paving(a,b,edge(-15,station),edge(-9.2,station))
      const foot=([x,y,z])=>[x,y-1.2,z]
      quad(0x938879,a,b,foot(b),foot(a))
    }
  }
  function entrance(door){
    const y=door.landing,mathHall=door===hall,trim=mathHall?0x704235:0x41554d
    box(0x23343a,0,y+1.56,.17,5.25,3.12,.28)
    for(let j=-2;j<2;j++){
      const u=(j+.5)*1.28
      box(0x637c80,u,y+1.19,.33,1.21,2.36,.08,0,pane)
      box(0x8a9ca0,u,y+2.73,.33,1.21,.57,.08,0,pane)
    }
    for(const s of sides){
      box(0xcdb88c,s*.17,y+1.23,.43,.05,.82,.09,0,casing)
      box(0x9f9180,s*3.14,y+1.55,.72,.89,3.16,1.43,0,stoneFinish)
      for(let j=0;j<6;j++)
        box(0xe1d6c2,s*3.14,y+.265+j*.52,.78,.94,.506,1.47,0,stoneFinish)
      mark(s*3.14,.77,.94,1.52)
      box(ivory,s*1.46,y+3.04,1.28,.91,.055,.22,0,lightMat)
    }
    box(trim,0,y+3.13,1.07,8.72,.16,2.36,0,casing)
    box(0xe5dfce,0,y+3.61,1.02,8.49,.8,2.19,0,stoneFinish)
    box(trim,0,y+4.08,1.07,8.86,.14,2.39,0,casing)
    sign(mathHall?'数学与统计学院':'农学院',0,y+3.62,2.14,mathHall?5.34:2.67,.71,'#473226','serif',1024)
    if(mathHall){
      box(trim,4.13,y+2.23,.22,.84,1.23,.17)
      sign('3',4.13,y+2.26,.318,.63,.91,'#f9e5be','serif',256)
      stairs(door,{depth:2.4,count:3,run:.51,toeZ:5.25,exit:2.7})
    }else stairs(door,{depth:3.1,count:4,run:.58,toeZ:8,exit:1.8})
  }

  function roofDeck(b,top){
    const {w,d}=b
    if(b===annex){
      flatRoof(w,d,top+.14)
      box(0x786c5d,0,top+.34,1,w-1.2,.09,d-3.4)
      box(0xcec5b1,1.7,top+1.05,7,5.7,1.51,4)
      return
    }
    const k=b===gewu?10.6:b===west?5.65:5.09,rise=b===gewu?3.25:2.46
    roof(0,top+.35,0,w,d,rise,roofRed,k)
    if(b===gewu)return
    const y=top+.35+rise,span=max(w,d)+1-2*k,breadth=min(w,d)+1-2*k
    frame(0,0,w>d?0:PI/2,()=>{
      box(b===west?0x484342:0x756c60,0,y+.034,0,span,.09,breadth)
      for(const s of sides)box(0xc09f79,0,y+.14,s*(breadth/2-.12),span,.22,.19)
      if(b===west){
        // Low standing seams instead of the other three equipment runs.
        for(let i=-8;i<=8;i++)box(0x584f49,i*3,y+.11,0,.07,.076,breadth-.5)
        for(const s of sides){
          box(0x90887c,span/2-3,y+.27,s*6,3.36,.4,2.53,0,stoneFinish)
          box(0x625e58,span/2-3,y+.54,s*6,3.07,.14,2.29)
        }
        return
      }
      const n=floor(span/4.65)
      for(let i=0;i<n;i++){
        const u=(i+.5-n/2)*4.65
        if(abs(u)<span*.09)continue
        for(const s of sides){
          box(0xbbb7aa,u,y+.44,s*2.45,3.7,.72,3.1,0,stoneFinish)
          box(0x777a74,u,y+.86,s*2.45,3.31,.12,2.78,0,casing)
          for(let j=-1;j<=1;j++)box(coping,u+j*.94,y+.94,s*2.45,.094,.08,2.76)
        }
      }
    })
  }
  function building(b){
    const {x,z,a,w,d,levels}=b,door=b===gewu?hall:b===east?farm:null
    const y=b===lab?facade.landing:door?.landing??ground(x,z)+.54
    const top=y+levels*4.26,foot=min(...b.ring.map(p=>ground(...p)))-1
    frame(x,z,a,()=>{
      box(b===annex?0xc4aa8b:b===lab?0xbd795e:0xbb6e4d,0,(foot+top)/2,0,w,top-foot,d,0,
        b===lab?masonry:collegeFinish.brickwork)
      for(let i=0;i<4;i++){
        if(b===lab&&i===facade.edge)frame(0,-d/2,PI,()=>materialsFacade(w,y))
        else wall(b,i,y,top,door,0xe4daca)
      }
      roofDeck(b,top)
    })
  }

  // Span the paths without adding a ground-level building footprint.
  function link(x,z,a,w,d){
    const y=ground(x,z)+5.52
    frame(x,z,a,()=>{
      box(0xafa38f,0,y,0,w,.57,d,0,stoneFinish)
      box(0x4c595b,0,y+1.91,0,w-.32,3.35,d-.32)
      flatRoof(w,d,y+3.75)
      for(let i=0;i<4;i++)frame(0,0,i*PI/2,()=>{
        const span=i%2?d:w,edge=(i%2?w:d)/2,n=Math.round(span/2.5)
        for(let j=0;j<n;j++){
          const u=(j+.5-n/2)*span/n
          windowPane(u,y+2,edge-.22,span/n-.15,2.47)
          box(plaster,u-span/(2*n),y+1.93,edge-.05,.16,3.4,.33,0,stoneFinish)
        }
        box(iron,0,y+2.49,edge-.034,span,.08,.14,0,casing)
        box(coping,0,y+.51,edge-.04,span,.45,.35)
        box(ivory,0,y-.318,edge-1.6,1.89,.07,.26,0,lightMat)
      })
    })
  }
  function build(){
    hall.draw=()=>entrance(hall)
    farm.draw=()=>entrance(farm)
    for(const wings of sites.values())for(const b of wings)building(b)
    link(-263.8,-424,0,20.4,19.6)
    link(-197,-417.3,0,13,7.2)
    link(...mat(-15.6,22.33),.129,12.3,14.96)
    for(const x of [-272.3,-256.7])for(const z of [-432,-424]){
      const y=ground(x,z)
      frame(x,z,0,()=>{
        box(0xd5cab8,0,y+2.45,0,.78,6.45,.78,0,stoneFinish)
        mark(0,0,.78,.78)
      })
    }
    terrace((x,z)=>[x,z],-272,-254.5,-365.6,-356.8)
    ramp()
  }
  function furniture(bench){
    for(const x of [-268,-260])bench(x,-364.3,ground(x,-364.3)+.12,0)
  }
  function plant(){
    function grove(at,points){
      points.forEach(([u,v,h=10],i)=>{
        const [x,z]=at(u,v)
        if(!inBlock(x,z,1)&&roadFloor(x,z)===-Infinity)
          tree(x,z,h,i%5===1?'cherry':i%5===3?'pine':'elm',soilHeight(x,z))
      })
    }
    grove(math,[[-25,-21],[-16,-15],[-15,-23,9],[6,-25,8],[21,-16],[23,-6],
      [23,7],[24,20],[-29,27],[-18,27,8],[8,27,8],[18,27]])
    grove((x,z)=>[x,z],[[-247,-405],[-245,-411],[-244,-400],[-231,-408],[-224,-411],
      [-216,-407],[-225,-401],[-215,-399],[-248,-382,8],[-239,-384],[-230,-383],
      [-219,-382],[-213,-365],[-214,-353],[-233,-349],[-251,-350],[-277,-357],
      [-280,-375],[-281,-392],[-280,-409],[-278,-429],[-269,-449],[-242,-448],
      [-227,-451],[-198,-448],[-190,-450],[-167,-401],[-168,-366],[-177,-345],[-195,-343]])
    grove(mat,[[-37,-18],[-29,-16],[-22,-15,11],[-34,-8,8],[-12,-11,10],[-4,-9,8],
      [5,-11,9],[12,-13,8],[21,-16],[32,-16],[40,-10],
      [42,6],[-36,6],[-36,15],[-28,29],[-31,34],[0,25,7],[12,26,8],[31,25]])
    for(const door of [hall,farm])for(const s of sides){
      const [x,z]=door.front(s*6.2,4.46)
      lamp(x,ground(x,z),z)
      for(let i=0;i<7;i++){
        const [a,b]=door.front(s*(5.7+i*1.11),2.17)
        hedge(a,soilHeight(a,b),b,1.04)
      }
    }
  }
  return {sites,views,passages,crossings,approaches,build,furniture,plant}
}
