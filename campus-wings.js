// Campus coordinates follow the aligned aerial panels in 方案/学院外观.js.
// Doors, storey counts and the open ground floor of the corner are estimates.
function campusWings({axes,wing,entry,view,wall,stairs,terrace,flatRoof,paving}){
  const lab=axes(-378,-541,.129),sport=axes(702,-339,.265),info=axes(7,-463,.366)
  const physics=wing(...lab(3.55,54.08),.129,69.9,19.76,6)
  // Receive the glass bridge built from the materials side in science-courts.js.
  const landing=wing(...lab(-15.6,36.96),.129,12.3,14.48,3)
  const labDoor=entry(physics,3,0,9.5,.63)

  // Equal pitches meet at one valley on the inner corner of the sports school.
  const left=-17.7,right=19.45,back=-34.6,end=38.4,depth=18.1
  const elbow=back+depth,inside=right-depth
  const short=wing(...sport((left+right)/2,back+depth/2),.265,right-left,depth,4)
  const long=wing(...sport(right-depth/2,(elbow+end)/2),.265,depth,end-elbow,4)
  const sportDoor=entry(short,0,-depth/2,9.4,.58)

  const block=(u,v,w,d,n)=>wing(...info(u,v),.366,w,d,n)
  const main=block(-29.1,7.1,20,43.8,5)
  const south=block(6.5,-33.25,51.2,18.7,5)
  const north=block(-6.05,42.07,36.6,16.54,4)
  const bend=block(-29.1,-28.7,20,27.4,3)
  const tip=block(36.25,-34.05,8.3,20.3,2)
  const infoDoor=entry(main,1,-.6,11.6,.64)
  const fork=info(-6.9,7.98)
  const sites=new Map([
    ['物理与天文学院',[physics,landing]],['体育学院',[short,long]],
    ['信息学院',[main,south,north,bend,tip]]
  ])
  const views={
    'college-physics':view(labDoor,'物理与天文学院 · 平行楼翼',-58,66,13,12,-17,-33),
    'college-sport':view(sportDoor,'体育学院 · 转角瓦脊',-57,59,46,8,12,16),
    'college-information':view(infoDoor,'信息学院 · 三翼树院',-28,66,82,8,2,14),
    'information-walk':view(infoDoor,'信息学院 · 廊下石阶',-1,2.35,17,3.3)
  }
  const passages=[['物理楼侧阶',labDoor,8],['体育学院门阶',sportDoor,5.45],['信息学院门阶',infoDoor,8.7]]
  const crossings=[
    ['信息学院内院入口',[[36,-452],[24,-454],fork,infoDoor.front(0,8.7)]],
    ['信息学院转角廊下',[info(-47,31.4),info(-16,31.4)]],
    ['物理楼侧路至材料楼连廊',[labDoor.front(0,8),lab(-39.4,38),lab(-35,27),lab(-32.9,20.75)]],
    ['体育学院楼尾穿过树池',[sport(8,40),sport(8,66)]]
  ]
  function approaches(add){
    // Start at the end of the ramp off the existing 楸苑 stair landing.
    add([softwareSchool.front(-15,64.8),lab(-35,27),lab(-39.4,38),
      labDoor.front(0,8),lab(-39.4,64),lab(-39.4,71.6)],3.6)
    add([sportDoor.front(0,5.45),sportDoor.front(0,13.35)],4.6)
    add([infoDoor.front(0,8.7),fork,info(3,10.38),[24,-454],[36,-452],[42,-450],[64,-447]],3.6)
    add([info(-49,31.4),info(-32,31.4),info(-19,31.4),info(-13,30),
      info(-12.7,22),info(-10.5,14),fork],2.35)
  }

  function entrance(door){
    const y=door.landing,study=door===infoDoor,pe=door===sportDoor
    const label=study?'信息学院':pe?'体育学院':'物理与天文学院'
    const lintel=study?0x635244:pe?0x7e4130:0x4e595d
    const half=study?3.48:2.74,canopy=study?3.03:2.04
    box(0x313a3e,0,y+1.58,.18,2*half,3.16,.21)
    for(let i=0;i<4;i++){
      const u=(i-1.5)*half/2
      for(const [h,height] of [[1.22,2.4],[2.81,.6]])
        box(0x789199,u,y+h,.31,half/2-.07,height,.08,0,softwareSchool.framed)
    }
    for(const s of sides){
      box(0xc9af76,s*.18,y+1.32,.435,.065,.84,.07,0,casing)
      const u=s*(half+.46)
      box(0xdbcdb5,u,y+1.55,.37,.84,3.15,.68,0,stoneFinish)
      if(study)column(u,y,2.33,3.15,.355)
      else box(0xd1c7b7,u,y+1.55,1.08,.82,3.15,1.45,0,stoneFinish)
      mark(u,canopy/2,.93,canopy)
      box(ivory,s*1.5,y+3.093,canopy*.71,1.12,.058,.18,0,lightMat)
    }
    const w=half*2+3
    box(lintel,0,y+3.19,canopy/2,w,.16,canopy+.18,0,casing)
    box(0xe2d7c3,0,y+3.68,canopy/2,w-.33,.82,canopy,0,stoneFinish)
    box(lintel,0,y+4.13,canopy/2,w+.14,.13,canopy+.28,0,casing)
    sign(label,0,y+3.67,canopy+.025,pe?3.33:study?3.49:5.82,.73,'#4e392d','serif',1024)
    if(study){
      const depth=3.36,run=.55,rise=.168,count=6
      stairs(door,{depth,count,run,rise,toeZ:8.7,exit:1.8})
      for(const s of sides){
        const x=s*(door.width/2-.34),end=depth+run*count-.18
        for(let j=0;j<=count;j+=2){
          const z=depth+run*j-.18,h=y-j*rise
          post(iron,x,h+.46,z,.045,.96)
          post(0x827b68,x,h+.048,z,.122,.105)
        }
        for(const h of [.44,.94])beam(iron,[x,y+h,depth-.18],[x,y+h-count*rise,end],.071)
        mark(x,(depth+end-.18)/2,.16,end-depth+.27)
      }
    }
    else if(pe)stairs(door,{depth:2.29,count:3,run:.51,toeZ:5.45,exit:2.3})
    else stairs(door,{depth:2.71,count:3,run:.59,toeZ:8,exit:1.8})
  }

  // Six roof faces, with an inward valley instead of two overlapping hips.
  // Each eave has its own tile coordinates, using the campus clay shader.
  function sportsRoof(y){
    const e=.56,l=left-e,r=right+e,a=back-e,b=end+e,t=elbow+e,i=inside-e
    const k=(depth+2*e)/2,rise=3.12
    const eaves=[[l,a],[r,a],[r,b],[i,b],[i,t],[l,t]]
    const ends=[[l+k,a+k],[r-k,a+k],[r-k,b-k]]
    const ridge=[0,1,2,2,1,0].map(j=>ends[j])
    const p=[],uv=[],color=[],tint=rgb(roofRed)
    frame(...sport(0,0),.265,()=>{
      const crest=([x,z])=>[x,y+rise,z]
      for(let j=0;j<6;j++){
        const n=(j+1)%6,[x,z]=eaves[j],[u,v]=eaves[n],span=hypot(u-x,v-z)
        const slope=hypot(k,rise-.31)
        const vertex=([px,pz],high)=>{
          p.push(px,high?rise:.31,pz)
          uv.push(((px-x)*(u-x)+(pz-z)*(v-z))/span/.292,high?slope/.364:0)
          color.push(tint.r,tint.g,tint.b)
        }
        vertex(eaves[j],false);vertex(ridge[j],true);vertex(eaves[n],false)
        if(ridge[j]!==ridge[n]){
          vertex(ridge[j],true);vertex(ridge[n],true);vertex(eaves[n],false)
          if(j<2)ridgeTiles(crest(ridge[j]),crest(ridge[n]),roofRed)
        }
        const low=[x,y+.31,z],peak=crest(ridge[j])
        if(j===4)beam(0x624738,low,peak,.28,.085)
        else ridgeTiles(low,peak,roofRed)
        beam(0x883e2d,low,[u,y+.31,v],.16,.15)
      }
      const geometry=new T.BufferGeometry()
      for(const [name,data,size] of [['position',p,3],['uv',uv,2],['color',color,3]])
        geometry.setAttribute(name,new T.Float32BufferAttribute(data,size))
      geometry.computeVertexNormals()
      const mesh=new T.Mesh(geometry,tileSurface)
      mesh.position.set(ox,y,oz);mesh.rotation.y=angle
      mesh.castShadow=mesh.receiveShadow=true
      scene.add(mesh)
      // Carry the valley gutter down the return, clear of the entrance.
      for(const [x,z] of [[inside-.25,elbow+.28],[inside-.25,end-.45],[right+.25,end-.45],
        [right+.25,back+.48],[left-.25,back+.48],[left-.25,elbow-.48]]){
        const h=ground(...world(x,z))
        post(0x756757,x,(y+h)/2,z,.096,y-h)
        for(let j=1;j<6;j++)post(0x4c4640,x,mix(h,y,j/6),z,.123,.084)
        box(0x685647,x,y+.04,z,.38,.5,.4,0,casing)
      }
    })
  }
  function labRoof(b,top){
    const k=6.42,y=top+2.98,w=b.w+1-2*k,d=b.d+1-2*k
    roof(0,top+.35,0,b.w,b.d,2.63,roofRed,k)
    box(0x655e56,0,y+.05,0,w,.16,d)
    // Broad grey panels in the imagery, distinct from the two equipment rows
    // on the materials building. Their use cannot be read from overhead.
    const n=8,pitch=w/n
    for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*pitch
      box(0xa79f8e,u,y+.18,0,pitch-.4,.19,d-.56,0,stoneFinish)
      box(j%3?0x776e62:0x918978,u,y+.28,0,pitch-.65,.1,d-.85,0,stoneFinish)
      for(const s of sides)box(0xb7ad9a,u+pitch*s*.15,y+.368,0,.073,.082,d-.7)
      box(0x494441,u,y+.34,0,pitch-.58,.067,.113)
      box(0x534f4a,u-pitch/2,y+.32,0,.21,.27,d-.23)
    }
    for(const s of sides)box(0xc8b495,0,y+.26,s*(d/2-.11),w,.31,.22)
  }

  function volume(b,door){
    const {x,z,a,w,d,levels}=b
    const sports=b===long||b===short,flat=b===landing||b===bend||b===tip
    const y=sports?sportDoor.landing:door?.landing??ground(x,z)+.53
    const foot=min(...b.ring.map(p=>ground(...p)))-.8,top=y+4.26*levels
    frame(x,z,a,()=>{
      box(flat?0xc2ac91:sports?0xb15d41:b===physics?0xaf624c:0xc27250,
        0,(top+foot)/2,0,w,top-foot,d,0,collegeFinish.brickwork)
      for(let j=0;j<4;j++){
        if(b===long&&j===2||b===bend&&j===0)continue
        wall(b,j,y,top,door,sports?0xddc8ac:0xddd6c8)
      }
      if(sports){
        const ext=b===long?0:1.12
        box(plaster,0,top+.17,b===long?.56:0,w+1.12,.55,d+ext)
        box(0x804131,0,top+.49,b===long?.56:0,w+1.12,.21,d+ext)
      }else if(flat){
        flatRoof(w,d,top+.16)
        const span=w*.58
        box(0x908b7d,0,top+.68,-d*.17,span,.73,4.78,0,stoneFinish)
        box(0x5b6463,0,top+1.08,-d*.17,span-.28,.15,4.48,0,casing)
        for(let j=-2;j<=2;j++)box(coping,span*.18*j,top+1.2,-d*.17,.107,.13,4.68)
      }
      else if(b===physics)labRoof(b,top)
      else roof(0,top+.35,0,w,d,b===north?2.86:3.22,roofRed,min(w,d)/2+.18)
    })
  }

  // Fine parallel lines along the back edges of the roofs. Model these
  // as shallow louvres, without assuming a particular service or equipment.
  function louvres(width,y,depth){
    const n=Math.round(width/3.35)
    box(0x746858,0,y,0,width,.18,depth)
    for(let j=0;j<=n;j++)
      box(0x9f9787,(j/n-.5)*width,y+.24,0,.105,.36,depth+.09,0,casing)
    for(let i=-3;i<=3;i++)
      box(0xc6bbab,0,y+.43,i*depth/7,width,.095,.17,0,casing)
  }

  // A shallow covered strip along the rear of the physics wing ends at
  // the bridge landing. Keep the planted space between the buildings open.
  function rearGallery(){
    const y=labDoor.landing+6.95
    for(const [l,r] of [[-30.75,-21.75],[-9.45,37.65]]){
      const w=r-l
      frame(...lab((l+r)/2,41.72),.129,()=>{
        flatRoof(w,5.36,y)
        louvres(w-.7,y+.22,4.45)
        box(0xc3b59e,0,y-.34,0,w+.17,.46,5.34,0,stoneFinish)
        const count=Math.ceil(w/5.4)
        for(let j=0;j<=count;j++){
          const u=(w-.86)*(j/count-.5),h=ground(...world(u,-2.02))
          box(0xddd1be,u,(y+h)/2-.36,-2.02,.56,y-h+.22,.63,0,stoneFinish)
          box(0x9f9485,u,h+.24,-2.02,.73,1.02,.81)
          mark(u,-2.02,.73,.81)
        }
      })
    }
  }
  // Leave actual openings through the plaza paving. The ground, shade and
  // tree trunks remain visible inside the three stone-edged pits.
  function sportPlaza(){
    const slab=(u,v)=>{
      const [x,z]=sport(u,v)
      return [x,ground(x,z)+.12,z]
    }
    const cuts=[-4,-1.42,-1.2,1.2,1.42,4]
    const rows=[55.4,59.28,59.5,61.9,62.12,66.8]
    for(const u of [4,12,20])for(let i=0;i<5;i++)for(let j=0;j<5;j++){
      if(i===2&&j===2)continue
      const x=u+cuts[i],z=rows[j],a=u+cuts[i+1],b=rows[j+1]
      const border=i>0&&i<4&&j>0&&j<4
      paving(slab(x,z),slab(a,z),slab(a,b),slab(x,b),border?0x86786a:0xd8cbb6)
    }
  }
  function infoCorner(){
    const y=ground(...info(-31.6,31.4))+5.39,w=14.66,d=17.76
    frame(...info(-31.6,37.8),.366,()=>{
      box(0xc4b9a7,0,y,0,w,.54,d,0,stoneFinish)
      box(0xb49779,0,y+3.86,0,w-.22,7.24,d-.22,0,masonry)
      flatRoof(w,d,y+7.5)
      for(let j=0;j<4;j++)frame(0,0,j*PI/2,()=>{
        const edge=(j%2?w:d)/2
        for(let k=-1;k<=1;k++)for(const h of [2.06,5.65])
          windowPane(k*3.97,y+h,edge-.103,2.77,2.39,1)
        box(coping,0,y+3.86,edge-.13,j%2?d:w,.23,.55)
      })
      for(const s of sides)for(const v of [-2.62,7.62]){
        const u=s*6.28,h=ground(...world(u,v))
        box(0xddd5c3,u,(h+y)/2-.24,v,.87,y-h+.28,.87,0,stoneFinish)
        box(0x978674,u,h+.13,v,1.07,1.33,1.07,0,stoneFinish)
        box(coping,u,y-.47,v,1.31,.43,1.31)
        mark(u,v,1.07,1.07)
      }
      for(const u of [-4,0,4])box(ivory,u,y-.309,-6.4,.32,.077,1.44,0,lightMat)
    })
  }
  function build(){
    for(const door of [labDoor,sportDoor,infoDoor])door.draw=()=>entrance(door)
    for(const wings of sites.values())for(const b of wings)
      volume(b,b===physics?labDoor:b===short?sportDoor:b===main?infoDoor:null)
    sportsRoof(sportDoor.landing+short.levels*4.26+.35)
    rearGallery()
    infoCorner()
    for(const b of [south,north]){
      const y=ground(b.x,b.z)+.53+4.26*b.levels
      frame(...b.at(0,-b.d/2-1.92),b.a,()=>{
        const span=b.w-1.76
        box(0xc7b7a1,0,y-.18,0,span,.34,3.96,0,stoneFinish)
        louvres(span-.5,y+.1,3.49)
        for(let j=-2;j<=2;j++){
          const u=j*(span-1.5)/4
          beam(0x8c8172,[u,y-2.17,1.94],[u,y-.31,-1.34],.21)
        }
      })
    }
    sportPlaza()
    terrace(sport,1.5,19.65,38.45,43.4)
    terrace(info,25.8,40.4,-23.82,-1.5,0x978d80,0x83776b)
  }
  function furniture(bench){
    for(const [at,u,v,a] of [[sport,5.3,39.73,.265],[sport,15.2,39.73,.265],
      [info,28.3,-19,.366+PI/2],[info,28.3,-10,.366+PI/2]]){
      const [x,z]=at(u,v)
      bench(x,z,ground(x,z)+.13,a)
    }
  }
  function plant(){
    function grove(at,points){
      points.forEach(([u,v,h=10],i)=>{
        const [x,z]=at(u,v)
        if(!inBlock(x,z,1)&&roadFloor(x,z)===-Infinity)
          tree(x,z,h,i%9===3?'cherry':i%7===1?'pine':'elm',soilHeight(x,z))
      })
    }
    grove(lab,[[-30,33],[-3,32,8],[6,33],[16,31,8],[24,34],[32,32,9],[41,32],
      [45,44],[44,56,8],[-24,66],[-12,66,9],[7,66],[29,66,8]])
    grove(sport,[[4,60.7,8],[12,60.7,7],[20,60.7,8],[25,-34],[31,-28],[24,-21],[31,-14],[25,-6],[33,1],
      [25,7],[35,13],[30,21],[25,29],[34,35],[-13,4],[-17,14],[-12,22],[-18,32],
      [-12,39],[-28,-25],[-32,-13],[-27,3],[-29,19],[-26,29]])
    grove(info,[[-10,-51],[0,-53],[12,-52],[24,-51,11],[37,-54],[48,-47],[48,-33],
      [47,-19],[48,-9],[29,4],[36,9],[41,17],[-13,-6,9],[-5,-12],[3,-17],
      [11,-12],[9,-3,8],[2,1,9],[21,3,9],[23,34],[34,42],[28,53],[15,57],
      [2,61],[-11,58],[-22,57],[-33,54],[-42,9,9],[-42,-12]])
    for(const door of [labDoor,sportDoor,infoDoor])for(const s of sides){
      const [x,z]=door.front(s*(door.width/2+.64),3.57)
      lamp(x,ground(x,z),z)
      for(let i=0;i<3;i++){
        const [u,v]=door.front(s*(door.width/2+.74+i*1.15),1.32)
        hedge(u,soilHeight(u,v),v,1)
      }
    }
  }
  return {sites,views,passages,crossings,approaches,build,furniture,plant}
}
