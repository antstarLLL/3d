// Local metres. Origins and axes follow the roof outlines, independent of the
// larger land parcels in campusBlocks. +z faces the main pedestrian approach.
const diningSites=[
  {key:'qiuyuan',name:'楸苑食堂',area:'楸苑',x:-712.3,z:-569.1,a:3.25,
    text:'从桂苑沿路走来，浅色屋顶中间的方形天窗就是楸苑食堂。',at:[0,6,5],eye:[14,46,119],foot:[-6,47]},
  {key:'zhiwei',name:'知味堂',area:'楠苑',x:-137.5,z:-777.1,a:-.51,
    text:'楠湖西侧的知味堂，临街一面沿着路口折转。',at:[5,6,22],eye:[-7,27,86],portrait:[[11,7,40],[-6,23,89]],foot:[13,54]},
  {key:'yuwei',name:'馀味堂',area:'梓苑',x:533.5,z:133.4,a:2.92,
    text:'青灰色屋面下，圆弧拱廊从楼梯塔延伸到转角。',at:[9,6,14],eye:[57,9,64],portrait:[[31,7,22],[48,23,110]],foot:[39,41]},
  {key:'guiyuan',name:'桂苑',area:'学生公寓',x:-853,z:-718,a:-.314,
    text:'六栋宿舍沿路排开，楼间步道通向楸苑食堂一侧。',at:[0,6,0],eye:[-134,92,-159],foot:[0,22]},
  {key:'ziyuan',name:'梓苑新宿舍',area:'学生公寓',x:678.6,z:147.3,a:-.24,
    text:'馀味堂西侧的三栋宿舍，楼下步道与梓苑生活区相连。',at:[0,8,0],eye:[-70,66,110],foot:[19,-25]}
]
for(const site of diningSites)site.y=ground(site.x,site.z)
function sitePoint(site,x,y,z){
  return [site.x+x*cos(site.a)+z*sin(site.a),site.y+y,site.z+z*cos(site.a)-x*sin(site.a)]
}
function studentBookmark(site){
  const at=sitePoint(site,...site.at),eye=sitePoint(site,...site.eye)
  const [x,,z]=sitePoint(site,site.foot[0],0,site.foot[1])
  return {name:site.name,area:site.area,text:site.text,type:site.area==='学生公寓'?'dorm':'dining',
    at,eye,portrait:site.portrait?.map(p=>sitePoint(site,...p)),pin:sitePoint(site,0,site.area==='学生公寓'?25:21,0),
    foot:[x,z,Math.atan2(x-at[0],z-at[2])],look:-.14}
}
// Keep the source parcels clear for entrances and footpaths. Collision and the
// map use the individual buildings, not the full area of each parcel.
const studentParcels=[]
const detailedParcels=new Set(['楸苑食堂','楠苑食堂','梓苑食堂','桂苑1幢','桂苑2幢','梓苑5栋',
  '楸苑5栋','楸苑6幢','青教公寓','梓苑超市'])
function studentDistrict(){
  const prior=seed
  for(const site of diningSites){
    const draw={qiuyuan:qiuyuanHall,zhiwei:zhiweiHall,yuwei:yuweiHall}[site.key]
    if(draw)frame(site.x,site.z,site.a,()=>draw(site.y))
  }
  // A low retail building across the road, set back from the curved entrance.
  frame(541,45,-.14,()=>{
    const y=ground(541,45)
    mark(0,0,45,41)
    box(0xad694f,0,y+2.18,0,45,4.48,41,0,masonry)
    box(0xb4afa1,0,y+4.5,0,45.8,.57,41.7,0,stoneFinish)
    for(let i=-5;i<=5;i++)windowPane(i*3.96,y+2.09,20.57,3.64,3.08)
    box(0x425952,0,y+3.75,21,45,1.33,1.1)
    sign('梓苑超市',0,y+3.75,21.63,6.68,1.27,'#fff1bf')
    for(const s of sides)for(let j=-2;j<=2;j++)tree(s*25,9.2*j,7.9,'elm',ground(...world(s*25,9.2*j)))
  })
  // Six and three separate slabs were visible under construction. The parcel
  // numbers and the construction lot numbers are not individual door numbers.
  const rows=[
    {a:-.314,len:59,homes:[[-754,-689],[-794,-700],[-831,-710],[-875,-723],[-913,-734],[-953,-747]]},
    {a:-.24,len:54,homes:[[718,156],[679,147],[640,139]]},
    {a:.107,len:48,older:true,homes:[[-531,-686],[-569,-685],[-608,-680],[-646,-673],[-685,-669]]},
    {a:.196,len:55,older:true,homes:[[-831,-546],[-884,-531],[-937,-520]]}
  ]
  for(const row of rows)for(const [x,z] of row.homes)
    frame(x,z,row.a+PI/2,()=>residenceWing(ground(x,z),row.len,row.older))
  // Public walks between and along the ends of the separate wings.
  for(const [i,span,reach] of [[3,237,35],[4,112,32]]){
    const site=diningSites[i]
    frame(site.x,site.z,site.a,()=>{
      for(const s of sides){
        box(0xbbafa2,0,site.y+.04,s*reach,span,.25,4.5,0,stoneFinish)
        for(let j=0;j<span/24;j++){
          const x=-span/2+9+j*24
          tree(x,s*(reach+4.5),8.1+.85*cos(j),'elm',site.y)
          if(j%2===0)lamp(x,site.y,s*(reach+2.66))
        }
      }
      const lanes=i===3?[-80,-40,0,40,80]:[-20,20]
      for(const x of lanes)box(0xc5b9aa,x,site.y+.04,0,3.5,.23,reach*2,0,stoneFinish)
    })
  }
  seed=prior
}
function panelGrid(x,y,z,w,d){
  box(0x394957,x,y,z,w,.15,d)
  for(let j=0;j<=w;j+=2.1)box(0xa5adb1,x-w/2+j,y+.115,z,.056,.088,d)
  for(let j=0;j<=d;j+=3.5)box(0x97afb6,x,y+.11,z-d/2+j,w,.08,.077)
}
function lanternRoof(x,y,z,w,d){
  box(0xb8b6ac,x,y,z,w+.68,.6,d+.68)
  box(0x6598a1,x,y+.31,z,w,.28,d,0,casing)
  for(let j=0;j<=w;j+=1.55)box(0x465e65,x-w/2+j,y+.47,z,.094,.09,d)
  for(let j=0;j<=d;j+=1.55)box(0x465e65,x,y+.47,z-d/2+j,w,.096,.094)
}
function diningFacade(w,y,floors,glass,entrance=false){
  const count=Math.max(2,Math.round(w/4.4)),step=w/count
  for(let j=0;j<count;j++){
    const u=(j+.5)*step-w/2
    for(let k=0;k<floors;k++){
      const glazed=glass||k===0
      const h=k===0?4.26:glazed?3.72:3.12
      windowPane(u,y+2.57+k*4.78,0,step*(glazed?.94:.56),h)
      if(glazed)box(0x605749,u,y+2.57+k*4.78,.17,.087,h,.115,0,casing)
    }
    if(j>0)box(glass?coping:sandstone,u-step/2,y+7.3,.18,glass?.33:.52,14.12,.41)
  }
  for(const h of [4.95,9.76,14.64])box(glass?plaster:coping,0,y+h,.12,w+.33,.36,.63)
  if(entrance){
    box(0x4a514d,0,y+4.69,1.55,w+.52,.24,3.48,0,casing)
    for(let j=0;j<=count;j++)box(coping,j*step-w/2,y+2.5,2.76,.45,4.68,.45,0,stoneFinish)
    for(const s of sides)pot(s*(w/2+.86),y+.25,3.1)
  }
}
function diningWing(x,y,z,w,d){
  frame(x,z,0,()=>{
    mark(0,0,w,d)
    box(0xc17450,0,y+7.43,0,w,14.86,d,0,masonry)
    for(let j=0;j<4;j++)frame(0,0,j*PI/2,()=>{
      frame(0,(j%2?w:d)/2+.03,0,()=>diningFacade(j%2?d:w,y,3,false))
    })
    roof(0,y+15,0,w,d,2.8,0x535b65)
  })
}
function forecourt(x,y,z,w,d){
  box(0xd8c9b3,x,y-.32,z,w,1.12,d,0,stoneFinish)
  for(const s of sides){
    const u=x+s*(w/2-3.85)
    box(0xb6a58f,u,y+.39,z,4.87,.39,d-4,0,stoneFinish)
    box(0x748841,u,y+.61,z,4.65,.17,d-4.21)
    for(let j=0;j<3;j++)tree(u,z+(j-1)*(d-9)*.5,7.6+.7*sin(u+j),'elm',y+.72)
    lamp(u-3*s,y+.24,z+d/2-2.9)
    for(let j=0;j<2;j++)pedestrian(x+s*(3.4+1.23*j),y+.24,z+1.35*j+s*1.7,s*1.24)
  }
}
function qiuyuanHall(y){
  mark(1,1,80,62)
  box(0xb76346,1,y+7.54,1,80,15.08,62,0,masonry)
  for(const s of sides){
    frame(1,1+s*31.05,s===1?0:PI,()=>diningFacade(80,y,3,true))
    frame(1+s*40.05,1,s*PI/2,()=>diningFacade(62,y,3,false))
  }
  // Wide light roof with a central glazed opening, side panel bank and louvers.
  box(0xd7cfc3,1,y+15.34,1,82,.78,64)
  for(const s of sides){
    box(coping,1,y+15.98,1+s*31.83,82,.67,.39)
    box(coping,1+s*40.87,y+15.98,1,.67,.67,64)
  }
  lanternRoof(-2,y+16,-3,22,21)
  panelGrid(17,y+15.92,-7,10,39)
  for(let i=0;i<7;i++){
    const z=-23+i*6.5
    box(0x918d82,32,y+16,z,12,.56,4.7)
    for(let j=0;j<5;j++)box(0xd6d2ca,32,y+16.49,z-1.9+j*.96,12.38,.23,.49)
  }
  for(const s of sides){
    mark(s*34,34,9.2,3.1)
    box(0x9f4e34,s*34,y+7.43,33,9.2,14.85,5.1,0,masonry)
    for(let i=0;i<3;i++)windowPane(s*34,y+2.68+4.8*i,35.61,4.4,3.66,1)
    for(let j=0;j<6;j++)box(ivory,s*(19+j*1.72),y+7.5,32.68,.36,14.63,1.52)
  }
  mark(0,32.55,23,1.21)
  box(0x774334,0,y+6.2,32.53,28.3,2.6,.89)
  sign('楸苑食堂',0,y+6.29,33.12,13.6,2.46,'#ffdf9e')
  box(0xc6ae92,0,y+4.69,33.89,29,.42,3.97)
  for(let i=-5;i<=5;i++){
    const x=i*2.02
    box(0x253b42,x,y+2.23,32.58,1.96,3.91,.1)
    windowPane(x,y+2.24,32.7,1.92,3.88)
    box(0xf2d497,x+.67,y+1.56,32.93,.066,.61,.089,0,casing)
  }
  for(let j=-3;j<=3;j++)box(plaster,j*4.55,y+2.39,35.55,.55,4.57,.57)
  forecourt(0,y,40,54,16.8)
  for(let k=-4;k<=4;k++)box(0xf8f6e8,k*1.04,y+.215,52,.58,.035,6.88)
  for(const s of sides)for(let i=0;i<4;i++)tree(s*46,-18+i*13,8.4,'elm',y)
  for(const s of sides){
    pot(s*15,y+.24,36.8)
    box(0x7c8b54,s*34,y+.28,40.5,11,.54,6)
    for(let j=0;j<6;j++)hedge(s*(29+j*1.9),y+.54,41.6,1.14)
  }
}
function zhiweiHall(){
  // Chamfered north entrance and oblique service wing beside Nan Lake.
  const ring=[[53,9],[24,36],[-2,45],[-24,11],[-53,-8],[-19,-53]]
  const outline=ring.map(p=>world(...p))
  mapSolids.push({...bounds(outline),name:'知味堂'})
  const cap=meshRing(ring,15.12)
  for(let i=0;i<cap.length;i+=9)triangle(0x554f4e,cap.slice(i,i+3),cap.slice(i+3,i+6),cap.slice(i+6,i+9))
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],w=hypot(x-u,z-v)
    frame((x+u)/2,(z+v)/2,Math.atan2(v-z,x-u),()=>{
      box(0xb46549,0,7.42,-.29,w+.3,14.94,.58,0,masonry)
      diningFacade(w,0,3,i===1,i===1)
      box(0x49484b,0,15.26,0,w+.36,.65,.78)
      if(i===1){
        box(0xa1563b,0,6.28,.51,20,2.58,.8,0,masonry)
        sign('知味堂',0,6.32,.97,8,2.42,'#ffdf93')
        lanternRoof(0,14.86,1.48,18,3.42)
        forecourt(0,0,7.16,35,15)
      }
    })
  }
  for(const [x,z,a,n] of [[-48,4,-.59,5],[27,38,.76,5]]){
    frame(x,z,a,()=>{
      for(let i=0;i<n;i++){
        const u=i*6.35
        if(x<0&&i===4)continue
        tree(u,0,7.92,'elm',0)
        for(let j=0;j<3;j++)hedge(u+1.91*j,0,2.64,1.43)
      }
    })
  }
  frame(0,0,-.72,()=>{
    for(const s of sides)panelGrid(s*12,15.49,1,17,22)
    for(let k=0;k<6;k++){
      box(0xc0b8aa,5.8*k-17,16.17,-15,4.9,2.03,3.18)
      for(const t of sides)disc(0x545658,5.8*k-17+1.14*t,17.26,-15,.91,.18)
    }
  })
}
// The seven shallow arches, stair tower and curved terrace follow the facade
// photograph on the university's dining page. Each bay has its own tangent.
function yuweiHall(y){
  diningWing(-19,y,25,54,14)
  diningWing(-39,y,9,14,22)
  diningWing(4,y,10,11,23)
  diningWing(20,y,-3,38,13)
  diningWing(33,y,-23,12,28)
  diningWing(22,y,-32,14,11)
  box(0x836e60,-12,y+6.18,-13,54,12.26,39)
  mark(-12,-13,54,39)
  panelGrid(-12,y+12.63,-6,43,18)
  lanternRoof(-9,y+12.62,33.96,19,4.9)
  // Arc between the two wings, with a continuous coping and glazed roof.
  frame(11,2,0,()=>{
    const angle=PI/14,r=29,w=2*r*Math.tan(angle/2)
    for(let i=0;i<7;i++)frame(0,0,(i+.5)*angle,()=>{
      mark(0,14,5.6,26)
      box(0x594e44,0,y+3.76,r-3.34,w*.96,7.52,1.1)
      for(let j=-1;j<=1;j++)windowPane(j*1.84,y+3.26,r-2.75,1.77,6.25)
      box(brick,0,y+8.43,r-.42,w+.11,4.23,.92,0,masonry)
      box(0x60858a,0,y+9.61,r-3.4,w+.14,.48,5.7,0,casing)
      for(let j=-2;j<=2;j++)box(0xd7d2bf,j*1.21,y+9.94,r-3.4,.11,.15,5.8)
      for(const h of [6.68,10.23,10.68])box(ivory,0,y+h,r+.13,w+.12,.31,.43)
      for(let j=0;j<12;j++){
        const a=(j+.5)*PI/12
        const x=cos(a)*(w-.65)/2,b=5.23+1.47*sin(a)
        box(brick,x,y+(b+6.98)/2,r-.27,.81,7.01-b,.54)
        part('box',ivory,x,y+b,r+.13,.84,.29,.46,0,matte,0,-Math.atan2(1.47*cos(a),(w-.65)*sin(a)/2))
      }
      if(i%2){
        const word=sign('馀味堂'[(i-1)/2],0,y+8.46,r+.13,2.48,2.13,'#393834')
        word.material.map.repeat.x=.125;word.material.map.offset.x=.4375
      }
    })
    for(let i=0;i<=7;i++)frame(0,0,i*angle,()=>{
      box(0xe8d7bd,0,y+2.77,r+.15,.83,5.33,.87,0,stoneFinish)
      for(const b of [.49,5.15])box(plaster,0,y+b,r+.16,1.12,.49,1.15)
    })
    for(let i=0;i<24;i++){
      const a=i*PI/48,b=(i+1)*PI/48
      triangle(0xb66f4e,[0,y+8.4,0],[25*sin(a),y+8.4,25*cos(a)],[25*sin(b),y+8.4,25*cos(b)])
    }
  })
  frame(8,31,0,()=>{
    mark(0,0,7.3,8.4)
    box(0xbe6643,0,y+9.84,0,7.3,19.7,8.4,0,masonry)
    roof(0,y+19.86,0,7.38,8.48,1.83,0x454958)
    for(const h of [6.33,11.67,16.32,19.53])box(coping,0,y+h,0,7.72,.36,8.73)
    for(const a of [0,PI/2])frame(0,0,a,()=>{
      const z=a?3.7:4.26
      for(const h of [3.39,8.97,14.04])windowPane(0,y+h,z,3.13,4.02)
      arch(0,y+4.71,z+.21,1.55,.18,.41,plaster)
      for(let i=-1;i<=1;i++){
        box(0x5a4036,1.78*i,y+17.63,z,1.45,1.94,.16)
        arch(1.78*i,y+17.98,z+.19,.73,.18,.32)
      }
    })
  })
  frame(11,2,.78,()=>{
    box(0xd7c5ac,0,y-.4,26,52,1.24,21,0,stoneFinish)
    forecourt(0,y,37,55,19)
    for(const s of sides)pot(s*13,y+.24,29)
  })
  for(const x of [-28,-17,-6])lamp(x,y,37)
  for(let j=0;j<6;j++)tree(-37+6.9*j,43,7.8,'elm',y)
  for(const s of sides)for(let j=0;j<6;j++)hedge(40+s*(3+j*1.9),y,18,1.16)
}
function residenceWing(y,len,older=false){
  const d=older?18:19,h=20.5
  mark(0,0,len,d)
  box(0xbe6646,0,y+h/2,0,len,h,d,0,masonry)
  box(0xe3c6a0,0,y+1.52,0,len+.42,3.04,d+.4)
  const bays=Math.floor(len/4.14),step=(len-2)/bays
  for(const s of sides){
    frame(0,s*d/2,s===1?0:PI,()=>{
      for(let i=0;i<bays;i++){
        const x=(i+.5-bays/2)*step
        const stair=i===2||i===bays-3
        if(stair||i%3===0)box(stair?plaster:sandstone,x,y+10.45,.19,step,20,.62)
        for(let j=0;j<6;j++){
          const b=y+1.8+j*3.38
          windowPane(x,b,stair||i%3===0?.56:.13,stair?1.87:2.74,stair?2.52:1.84)
          if(!stair&&j>0)box(coping,x,b-1.13,.41,3.08,.21,1.21)
        }
      }
    })
    box(sandstone,s*(len/2-.51),y+10.24,0,1.18,20.48,d+.71)
    for(let j=0;j<6;j++){
      box(coping,s*(len/2+.13),y+3.2+j*3.38,0,.38,.24,d+.35)
      box(0xb35d41,s*(len/2+.15),y+1.66+j*3.38,0,.29,2.76,d-4.48,0,masonry)
    }
    for(const z of [-6.9,6.9])box(ivory,s*(len/2+.19),y+10.1,z,.52,20.2,.6)
    box(0x9f9486,0,y+.02,s*(d/2+1.66),len+.4,.39,3.36,0,stoneFinish)
    for(let k=-2;k<=2;k++){
      const x=k*(len-6)/5
      if(k%2)tree(x,s*(d/2+5.76),7.34,'elm',y)
      else hedge(x,y+.14,s*(d/2+3.71),1.16)
    }
  }
  roof(0,y+h,0,len,d,1.62,older?0x404652:0x586575)
  if(older)panelGrid(0,y+h+1.76,0,len-10,10.5)
  else{
    box(0xd4ccb9,0,y+h+1.68,0,len-5,.31,d-6)
    box(0xb9805a,len/2-6.8,y+h+2.17,0,6.75,1.39,8)
    box(ivory,len/2-6.8,y+h+3,0,7,.28,8.47)
  }
}
