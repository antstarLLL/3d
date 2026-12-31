// The landing sets the elevation and the origin is on the brick wall.
function chemistryPortal(y){
  const limestone=0xe7e4da, mortar=0xb6b2ac, metal=0x424b51
  const stoneTints=[limestone,0xe3e0d6,0xeeeae1,0xe6e3d8]
  const glassTints=[0x637781,0x80959e,0x5a6f7a,0xa5b0b5,0x758993]
  const halfArch=6.94, sill=5.56
  const arch=x=>7.97-1.46*(x/halfArch)**2

  function block(tint,left,right,bottom,top,back,front,finish=stoneFinish){
    box(tint,(left+right)/2,y+(bottom+top)/2,(back+front)/2,
      right-left,top-bottom,front-back,0,finish)
  }
  function ashlar(left,right,bottom,top,back,front,across){
    block(mortar,left,right,bottom,top,back,front-.018)
    const courses=Math.ceil((top-bottom)/.61)
    for(let row=0;row<courses;row++)for(let col=0;col<across;col++){
      const l=mix(left,right,col/across),r=mix(left,right,(col+1)/across)
      const b=mix(bottom,top,row/courses),t=mix(bottom,top,(row+1)/courses)
      block(stoneTints[(row+3*col)%stoneTints.length],l+.008,r-.008,b+.009,t-.009,front-.074,front)
    }
  }
  function glassLight(left,right,bottom,top,z,tint){
    const x=(left+right)/2,h=y+(bottom+top)/2,w=right-left,d=top-bottom
    registerPane(x,h,z,w,d)
    part('plane',tint,x,h,z,w,d,1,0,pane)
  }
  function vertical(x,bottom,top,z,width=.062){
    box(metal,x,y+(top+bottom)/2,z,width,top-bottom,.091,0,casing)
  }
  function horizontal(left,right,h,z,height=.065){
    box(metal,(left+right)/2,y+h,z,right-left,height,.1,0,casing)
  }

  // Unbroken panelled band between the office glazing and the entry transom.
  ashlar(-halfArch,halfArch,4.02,5.49,.03,.86,11)
  block(0xd9d1c4,-7.01,7.01,5.47,5.58,.11,.94)
  block(0x9a9285,-6.99,6.99,5.546,5.57,.76,.945)

  const letters=texture(1536,256,(c,w,h)=>{
    c.textAlign='center';c.textBaseline='middle'
    c.font='900 144px "Noto Sans CJK SC", "Microsoft YaHei", sans-serif'
    c.fillStyle='#394653';c.fillText('化学科学与工程学院',w/2+3,93,w-24)
    c.fillStyle='#115984';c.fillText('化学科学与工程学院',w/2,89,w-24)
    c.font='900 54px Arial, sans-serif'
    c.fillText('School of Chemical Science and Engineering',w/2,216,w-54)
  })
  const lettering=new T.MeshLambertMaterial({map:letters,transparent:true,alphaTest:.22})
  part('plane',0xffffff,0,y+4.61,.887,6.47,1.13,1,0,lettering)

  // Recess the dark storefront and its fixed transom behind the stone jambs.
  block(0x16232a,-3.23,3.23,.02,4.02,.015,.13,matte)
  for(let i=0;i<6;i++){
    const l=mix(-3.18,3.18,i/6),r=mix(-3.18,3.18,(i+1)/6)
    for(const [bottom,top,z] of [[.075,1.89,.22],[1.92,2.7,.22],[3.05,3.99,.37]]){
      glassLight(l+.029,r-.029,bottom,top,z,
        (i===2||i===3)&&bottom<1?0x384953:glassTints[(i+Math.round(bottom))%5])
    }
    vertical(l,.055,2.72,.258,i===0?.098:.065)
    vertical(l,3.02,4.02,.402)
  }
  vertical(3.18,.055,2.72,.258,.098)
  vertical(3.18,3.02,4.02,.402)
  for(const h of [.07,1.905,2.71])horizontal(-3.23,3.23,h,.261)
  for(const h of [3.03,4.01])horizontal(-3.23,3.23,h,.406)
  block(0x696b65,-3.21,3.21,.01,.065,.19,.6,casing)
  block(0x494b44,-3.51,3.51,2.76,2.88,.14,1.42,casing)
  block(0x888477,-3.58,3.58,2.88,3.02,.12,1.48)
  block(0xa3a093,-3.56,3.56,3.02,3.075,.11,1.49)

  for(const s of [-1,1]){
    const edges=(l,r)=>s<0?[-r,-l]:[l,r]
    const centralJamb=s*3.75,pier=(6.94+9)*s/2
    mark(centralJamb,.46,1.22,.92)
    ashlar(...edges(3.21,4.43),-.12,4.02,.012,.92,1)
    ashlar(...edges(6.94,9),-.31,3.51,.012,1.11,1)
    block(0xc2b8a8,...edges(6.85,9),3.49,3.69,.03,1.19)
    block(0xb66545,...edges(6.94,9),3.69,8.52,.015,1,masonry)
    box(0xa45539,s*7.02,y+6.105,.994,.115,4.83,.096,0,masonry)
    mark(pier,.57,2.06,1.17)

    const [l,r]=edges(4.43,6.94)
    block(0x253238,l,r,.23,4.02,.02,.28,matte)
    ashlar(l,r,-.1,.31,.04,.81,2)
    ashlar(l,r,2.43,3.09,.04,.87,2)
    for(const [bottom,top] of [[.32,2.42],[3.10,4.01]]){
      for(let i=0;i<3;i++){
        const a=mix(l,r,i/3),b=mix(l,r,(i+1)/3)
        glassLight(a+.024,b-.024,bottom+.026,top-.026,.405,glassTints[(i+(s===1?2:0))%5])
        vertical(a,bottom,top,.45,i===0?.104:.06)
      }
      vertical(r,bottom,top,.45,.104)
      for(const h of [bottom,top])horizontal(l,r,h,.45)
    }
    horizontal(l,r,1.97,.454,.047)
    box(0x767b77,centralJamb,y+1.64,.96,.46,.61,.086,0,casing)
    box(0xb8c1b5,centralJamb,y+1.76,1.008,.37,.22,.027,0,casing)
    box(0x625b4c,s*.155,y+1.17,.323,.048,.56,.076,0,casing)
    box(0xb1a289,s*.155,y+1.17,.368,.029,.58,.036,0,casing)
    box(0xfff1ce,s*1.74,y+2.748,.76,.32,.034,.19,0,lightMat)
  }

  // The arch rises as a single stone course. A thinner recessed edge casts
  // a shadow above the glazing, while the joints follow the curved course.
  function rim(left,right,start,end,depth,tint){
    const p=(x,h,z)=>[x,y+arch(x)+h,z]
    quad(tint,p(left,start,depth),p(right,start,depth),p(right,end,depth),p(left,end,depth))
  }
  for(let i=0;i<32;i++){
    const l=mix(-halfArch,halfArch,i/32),r=mix(-halfArch,halfArch,(i+1)/32)
    rim(l,r,-.385,-.308,.98,0xbab3a7)
    rim(l,r,-.309,-.273,1.005,0xe4ded3)
    rim(l,r,-.273,.011,.978,mortar)
    rim(l+(i%2===0?.012:0),r-(i%2===1?.012:0),-.272,.009,.988,stoneTints[floor(i/2)%4])
    rim(l,r,.01,.058,1.01,0xe5ddd0)
    const a=y+arch(l),b=y+arch(r)
    quad(0xaba092,[l,a-.385,.98],[r,b-.385,.98],[r,b-.385,.38],[l,a-.385,.38])
    quad(0xc0b6a8,[l,a+.058,.02],[r,b+.058,.02],[r,b+.058,1.01],[l,a+.058,1.01])
  }
  quad(0xe4ddd0,[-.24,y+7.63,1.016],[.24,y+7.63,1.016],
    [.37,y+8.24,1.016],[-.37,y+8.24,1.016])

  // A single mesh carries the trapezoidal head lights and their UVs. The
  // rectangular panes elsewhere use the scene's instanced glazing batch.
  const positions=[],colors=[],uv=[]
  function headLight(left,right,bottom,top,tint,curtain){
    const color=rgb(tint)
    const point=(x,h)=>{
      const [u,v]=world(x,.39)
      positions.push(u,y+h,v);colors.push(color.r,color.g,color.b)
      uv.push(((curtain?131:3)+122*(x-left)/(right-left))/256,(h-bottom)/(top-bottom))
    }
    for(let i=0;i<4;i++){
      let l=mix(left,right,i/4),r=mix(left,right,(i+1)/4)
      let a=arch(l)-.345,b=arch(r)-.345
      if(max(a,b)<=bottom)continue
      if(a<bottom){l=mix(l,r,(bottom-a)/(b-a));a=bottom}
      if(b<bottom){r=mix(l,r,(bottom-a)/(b-a));b=bottom}
      a=min(top,a);b=min(top,b)
      point(l,bottom);point(r,bottom);point(r,b);point(l,bottom);point(r,b);point(l,a)
    }
  }
  const sections=[[-halfArch,-4.18,4],[-3.66,3.66,9],[4.18,halfArch,4]]
  for(const [index,[left,right,cols]] of sections.entries()){
    for(let i=0;i<cols;i++){
      const l=mix(left,right,i/cols),r=mix(left,right,(i+1)/cols)
      for(const [j,[bottom,top]] of [[sill,6.21],[6.21,6.89],[6.89,7.65]].entries()){
        const curtain=index===1?[2,3,6,8].includes(i):i===index+1
        const color=curtain?0xc0c6c2:glassTints[(3*i+2*j+index)%5]
        headLight(l+.018,r-.018,bottom-.01,top,color,curtain)
      }
      vertical(l,sill,arch(l)-.345,.435,i===0?.083:.052)
    }
    vertical(right,sill,arch(right)-.345,.435,.085)
    for(const h of [sill+.03,6.21,6.89]){
      const run=halfArch*sqrt(max(0,(7.625-h)/1.46))
      const l=max(-run,left),r=min(run,right)
      if(r>l)horizontal(l,r,h,.442)
    }
  }
  for(const s of [-1,1]){
    const l=s*3.92-.26,r=s*3.92+.26
    block(limestone,l,r,sill-.013,arch(s*4.18)-.34,.04,.88)
    quad(limestone,[l,y+arch(s*4.18)-.341,.88],[r,y+arch(s*4.18)-.341,.88],
      [r,y+arch(r)-.34,.88],[l,y+arch(l)-.34,.88])
  }
  for(const [l,r] of [[-6.9,-5.38],[-1.83,-.12],[1.33,2.93],[5.35,6.9]]){
    const h=min(6.23,arch(abs(l)>abs(r)?l:r)-.38)
    horizontal(l,r,h,.63,.038)
    horizontal(l,r,sill+.08,.63,.032)
    for(let x=l;x<=r+.005;x+=.15)vertical(x,sill+.08,h,.63,.019)
  }
  const archGlassMap=texture(256,256,c=>{
    c.drawImage(glass.image,0,0,128,256)
    c.drawImage(glass.image,128,0,128,256)
    const cloth=c.createLinearGradient(0,0,0,256)
    cloth.addColorStop(0,'#c8c6bb');cloth.addColorStop(.6,'#a8a89d');cloth.addColorStop(1,'#747e7d')
    c.fillStyle=cloth;c.fillRect(128,0,91,256)
    for(let i=0;i<8;i++){
      const x=131+i*11
      c.fillStyle='#394b5155';c.fillRect(x,0,2,256)
      c.fillStyle='#e6e0ce66';c.fillRect(x+2,0,3,256)
    }
  })
  const archedGlass=polygons(positions,colors,false,new T.MeshStandardMaterial({
    map:archGlassMap,vertexColors:true,roughness:.3,metalness:.24,envMapIntensity:.42
  }))
  archedGlass.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))

  for(const s of [-1,1]){
    const x=s*9.28,z=3.33,w=5.18,d=1.26
    const levels=[-1,0,1].flatMap(u=>[-1,1].map(v=>ground(...world(x+u*w/2,z+v*d/2))))
    const bottom=min(...levels)-.12,top=max(...levels)+.37
    box(0x8f7f6e,x,(bottom+top)/2,z,w,top-bottom,d,0,stoneFinish)
    box(0xb6a38c,x,top+.025,z,w+.11,.106,d+.104,0,stoneFinish)
    box(0x514637,x,top+.079,z,w-.26,.02,d-.24)
    for(let i=1;i<4;i++)box(0x796c5e,x+w*(i/4-.5),top-.127,z+d/2+.006,.015,.213,.018)
    mark(x,z,w+.11,d+.104)
    // Dense clipped hedging in front of the taller burgundy crown.
    for(let i=0;i<13;i++){
      const u=x+(i-6)*.365,v=z+.182+.04*sin(i*3.9)
      campusPlants.shrub(u,top+.354,v,.422,rgb(i%3?0x95ad34:0xb1b839))
    }
    const u=s*8.37,v=z-.31
    box(0x5c4936,u,top+.25,v,.1,.38,.12)
    for(let i=0;i<12;i++){
      const a=i*2.399963,reach=.57*sqrt(i/12)
      campusPlants.shrub(u+reach*cos(a),top+.64+.42*(1-i/12),v+reach*.63*sin(a),.44,
        rgb(i%2?0x863556:0x6a3344))
    }
  }
}
