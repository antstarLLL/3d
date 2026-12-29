// Local +z looks out from the glazed hall towards the covered approach.
// The two orthogonal wings use campus axes. Their courtyard faces the hall.
const museum=(()=>{
  const X=128,Z=235,A=.79,c=cos(A),s=sin(A),Y=-19.4,rise=.9
  const at=(u,v)=>[X+c*u+s*v,Z-s*u+c*v]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const point=(u,h,v)=>{const [x,z]=at(u,v);return [x,Y+h,z]}
  const spot={key:'museum',name:'校史馆',type:'hall',area:'明远楼旁 · 校史馆',mapOffset:[-119,46],
    text:'沿白石台阶走进门厅，右手边是校史年表。在校训墙前左转，穿过侧门就到三角内院。通道为模拟。',
    at:point(-7,6,-25),eye:point(-41,62,69),pin:point(0,15,-6),
    portrait:[point(-6,5,-17),point(-27,61,50)],foot:[...at(0,19),A],look:-.206}
  const clay=0xbc6245,cream=0xeed5af,metal=0x374146,bronze=0xb69461
  const block=(col,x,y,z,w,h,d)=>box(col,x,Y+y,z,w,h,d)
  const stone=(col,x,y,z,w,h,d)=>box(col,x,Y+y,z,w,h,d,0,stoneFinish)
  // Keep the retaining walls and streets on their hillside grades. Only
  // cut a bench for the public hall, court and first landing.
  function grade(){
    for(let z=160;z<=264;z+=terrainStep)for(let x=64;x<=168;x+=terrainStep){
      const [u,v]=local(x,z)
      const k=(z/terrainStep+terrainSize/2)*(terrainSize+1)+x/terrainStep+terrainSize/2
      const pad=(1-smooth(17,30,abs(u)))*smooth(-65,-51,v)*(1-smooth(30,42,v))
      heights[k]=mix(heights[k],Y-rise,pad)
    }
  }
  function floorAt(x,z,y){
    if(x<74||x>164||z<182||z>271)return y
    const [u,v]=local(x,z)
    if(abs(u)<15&&v> -5&&v<32){
      if(abs(u)<10.2&&v<4)return Y-rise*clamp((v-1)/3)
      return Y-rise
    }
    if(abs(u)<=10.1&&v>=-52&&v<=-5||x<=114&&z<=237&&z>=199)return Y
    return y
  }
  function reserved(x,z){
    if(x<100||x>176||z<210||z>277)return false
    const [u,v]=local(x,z)
    return abs(u)<17&&v>0&&v<36
  }
  // Dark reveals and high, narrow windows continue around the outside.
  function facade(length,bays,court,clerestory=true){
    const step=length/bays
    for(let i=0;i<bays;i++){
      const x=(i-(bays-1)/2)*step
      block(0x813f31,x,5.5,.06,2.2,10.54,.15)
      for(const y of [2.64,8.16])windowPane(x,Y+y,.04,1.64,4.42,1)
      if(court){
        stone(cream,x,5.44,.35,2.38,.19,1.08)
        block(clay,x+step*.5,5.34,.19,.51,10.76,.48)
      }
      if(clerestory)windowPane(x,Y+12.41,.04,1.19,1.97)
    }
    stone(cream,0,10.85,.14,length,.28,.52)
  }
  function wing(x,z,w,d){
    mark(x,z,w,d)
    block(clay,x,1.3,z,w,19,d)
    stone(cream,x,12.46,z,w,3.32,d)
    roof(x,Y+14.36,z,w+.46,d+.46,3.49)
  }
  function wings(){
    wing(65.5,226.5,19,61)
    wing(96,246.5,42,21)
    frame(86.5,257,0,()=>facade(61,12,false))
    frame(56,226.5,-PI/2,()=>facade(61,12,false))
    frame(75,216,PI/2,()=>facade(40,8,true))
    frame(95,236,PI,()=>facade(40,8,true))
    // Flat-roofed side galleries behind the blue-green clerestory.
    frame(X,Z,A,()=>{
      for(const [u,v,w,d,h] of [[18,-13,18,30,11.7],[19,-39,20,21,10.8],[19,-70,20,23,11.9]]){
        mark(u,v,w,d)
        block(clay,u,h/2-2,v,w,h+4,d)
        stone(cream,u,h,v,w+.25,.36,d+.25)
        stone(0xada796,u,h+.21,v,w-.81,.1,d-.81)
        frame(u+w/2,v,PI/2,()=>facade(d,Math.round(d/5),false,false))
      }
      mark(0,-66,20,32)
      block(clay,0,4,-66,20,16,32)
      block(clay,-11,4,-75,8,16,15)
      mark(-11,-75,8,15)
      stone(cream,-2.5,12,-78.4,25,.39,7.4)
    })
  }
  // A single piece of reflective glazing per row, then projecting mullions.
  // The central door bay is open on both sides of the glass wall.
  function curtain(width,h,door=false){
    const bays=Math.round(width/1.48),step=width/bays
    function glassPane(x,y,w,height){
      registerPane(x,Y+y,0,w,height)
      part('plane',0xb0cddd,x,Y+y,0,w,height,1,0,pane)
      part('plane',0xa2b2b7,x,Y+y,-.024,w,height,1,PI,litPane)
    }
    if(door){
      glassPane(0,(h+3.65)/2,width,h-3.65)
      for(const d of sides){
        glassPane(d*(width+4)/4,1.825,(width-4)/2,3.65)
        block(metal,d*2,1.825,0,.135,3.65,.24)
        block(bronze,d*2,1.825,.131,.083,3.65,.026)
        mark(d*(width+4)/4,0,(width-4)/2,.17)
      }
      block(metal,0,3.65,0,width,.14,.28)
    }else{
      glassPane(0,h/2,width,h)
      mark(0,0,width,.17)
    }
    for(let j=0;j<=bays;j++){
      const u=step*j-width/2,bottom=door&&abs(u)<2.1?3.65:0
      block(metal,u,(bottom+h)/2,0,.084,h-bottom,.185)
    }
    for(let y=1.82;y<h;y+=1.82){
      if(door&&y<3.72)continue
      block(metal,0,y,0,width,.071,.155)
    }
  }
  function entrance(){
    cutBlock(0xc3b298,0,Y-rise-1.4,13.5,30,2.8,37)
    for(let i=0;i<6;i++){
      const v=3.75-i*.5,h=.15*(i+1)
      cutBlock(0xe8dfce,0,Y-rise+h-.12,v,20.4,.24,.504)
      stone(0xc2b5a1,0,h-rise-.044,v+.24,20.41,.05,.075)
    }
    for(let i=0;i<7;i++)stone(0xa18e78,0,-rise+.006,5.7+i*3.72,30,.014,.18)
    block(clay,-13.5,5.65,-7,7,14,18);mark(-13.5,-7,7,18)
    block(clay,1.5,11.74,0,23,2.02,4)
    stone(cream,-2,12.86,0,30,.24,4.26)
    stone(cream,0,10.33,1.7,20,.89,.53)
    sign('云南大学校史馆',-13.5,Y+5.18,2.028,5.25,1.02,'#fff1cc')
    sign('云南大学',-13.5,Y+6.03,2.028,2.25,.65,'#4a2c25')
    frame(0,-4,0,()=>curtain(20,10.8,true))
    frame(9.95,-1,-PI/2,()=>curtain(6,10.83))
    for(const d of sides){
      const x=d*13.65
      stone(0xb4a798,x,-.73,14,1.9,.41,13.2)
      mark(x,14,1.9,13.2)
      for(let j=0;j<13;j++)hedge(x,Y-.5,8+j,1.34)
    }
    // Covered approach, supported along its outer edge.
    block(clay,11,6.65,17,4.3,1.44,30.1)
    stone(cream,11,5.91,17,4.43,.15,30.25)
    for(let i=0;i<5;i++){
      const z=2.34+i*7.28
      block(metal,12.65,2.33,z,.42,6.5,.47)
      mark(12.65,z,.42,.47)
      block(metal,11,5.69,z,4.25,.36,.19)
      block(0xffde9f,11,5.79,z+1.88,2.64,.1,.29)
    }
    for(const d of sides)for(let i=0;i<4;i++){
      const u=d*(4.6+1.45*i)
      part('cone',0xf1dfbd,u,Y+.36,-3.1,.43,.71,.43)
      hedge(u,Y+.59,-3.1,.92)
    }
    for(const d of sides)mark(d*6.75,-3.1,5.3,.69)
    warmPool(0,Y,0,15,8)
  }
  function timeline(){
    // Read left to right when facing the wall.
    const width=resources.constrained?2048:4096
    const map=texture(width,width/8,g=>{
      g.scale(width/4096,width/4096)
      const w=4096,h=512
      g.fillStyle='#ede1ca';g.fillRect(0,0,w,h)
      const entries=[['1922','私立东陆大学始建'],['1923','东陆大学正式开学'],['1934','更名为省立云南大学'],['1938','改为国立云南大学']]
      g.fillStyle='#ab8654';g.fillRect(0,320,w,5)
      entries.forEach(([year,title],i)=>{
        const x=i*1024+115
        g.fillStyle='#87372a';g.font='bold 212px Georgia,serif'
        g.fillText(year,x,260)
        g.beginPath();g.arc(x+38,322,19,0,TAU);g.fill()
        g.fillStyle='#533b2e';g.font='bold 67px "Noto Serif CJK SC",serif'
        g.fillText(title,x,440)
        g.fillStyle='#b5925a';g.fillRect(x+780,45,4,205)
        g.font='42px Georgia';g.fillText('0'+(i+1),x+797,93)
      })
    })
    const finish=new T.MeshLambertMaterial({map})
    frame(9.23,-23,-PI/2,()=>{
      block(0x733c2a,0,2.71,0,28.6,4.58,.38)
      block(bronze,0,2.71,.21,28.16,3.66,.1)
      part('plane',0xffffff,0,Y+2.71,.279,28,3.5,1,0,finish)
      mark(0,0,28.6,.61)
      for(let i=-2;i<=2;i++){
        block(metal,5.74*i,5.26,.45,.095,.09,1.57)
        part('box',0xffedd3,5.74*i,Y+5.24,1.22,2.85,.12,.28,0,lightMat,.58)
        warmPool(5.74*i,Y,1.3,7,5)
      }
    })
  }
  function atrium(){
    timeline()
    cutBlock(0xd6cfc0,0,Y-1,-24.5,20,2,51)
    const skylight=new T.MeshStandardMaterial({roughness:.31,metalness:.22,transparent:true,opacity:.66,depthWrite:false})
    for(const d of sides){
      stone(0x696257,d*6.54,.008,-24.5,.29,.019,51)
      for(let i=0;i<8;i++){
        const v=-6.5-i*5.7
        if(d<0&&i===6)continue
        block(cream,d*9.55,5.65,v,.48,11.3,.5)
        mark(d*9.55,v,.48,.5)
      }
      // Long pitched skylight with regular standing seams and exposed trusses.
      part('box',0x63898d,d*7,Y+11.89,-38.5,6.18,.23,73,0,matte,0,-d*.174)
      part('box',0x80bbc2,d*2,Y+12.77,-38.5,4.12,.14,73,0,skylight,0,-d*.174)
      for(let j=0;j<6;j++)block(0x7fa4a5,d*(.25+1.91*j),13.25-j*.336,-38.5,.1,.34,73)
      for(let j=0;j<14;j++){
        const v=-2.5-j*5.55
        beam(metal,[0,Y+13.06,v],[10*d,Y+11.31,v],.18,.31)
        block(metal,5*d,10.7,v,10,.16,.14)
        for(let k=0;k<4;k++)beam(metal,[d*k*2.5,Y+12.94-k*.44,v],[d*(k+1)*2.5,Y+10.7,v],.093)
      }
    }
    block(0x738d91,0,13.18,-38.5,.34,.31,73)
    block(cream,9.94,5.61,-27,.32,11.22,46);mark(9.94,-27,.32,46)
    block(cream,-9.94,5.61,-11,.32,11.22,14);mark(-9.94,-11,.32,14)
    frame(-9.95,-26,-PI/2,()=>curtain(16,11.28))
    frame(-9.95,-42,-PI/2,()=>curtain(16,11.28,true))
    frame(-9.56,-42,PI/2,()=>{
      block(0x58352c,0,4.03,0,4.06,.82,.12)
      sign('三角内院',0,Y+4.04,.081,2.33,.72,'#f7dfae')
    })
    frame(-10,-58,-PI/2,()=>curtain(16,11.28))
    block(0x734233,0,5.54,-49.96,18.95,11.08,.18)
    sign('会泽百家　至公天下',0,Y+4.93,-49.85,13,1.85,'#ffdda0')
    for(let i=0;i<5;i++){
      const v=-8-i*8.1
      stone(0x676058,0,.01,v,13,.02,.12)
      block(metal,7.34,9.4,v,.045,2.6,.045)
      part('post',0xfff0cf,7.34,Y+7.72,v,.18,.81,.18,0,lightMat)
      warmPool(7.34,Y,v,5)
    }
  }
  function court(){
    cutBlock(0xbbb29f,94.1,Y-3.018,218,40,6,38)
    for(const [x,z,h] of [[81,214,6.5],[83,230,8.2],[99,231,5.6]]){
      stone(0x8e8173,x,.185,z,4.4,.37,4.4)
      stone(0xe6d8c2,x,.404,z,4.6,.12,4.6)
      block(0x65533e,x,.47,z,4.04,.065,4.04)
      mark(x,z,4.6,4.6)
      tree(x,z,h,'elm',Y+.5)
      for(let i=0;i<9;i++)hedge(x+1.44*cos(i*TAU/9),Y+.5,z+1.44*sin(i*TAU/9),.96)
      for(const d of sides){
        for(let i=0;i<5;i++)block(0x855739,x,.49,z+d*(2.36+i*.117),3.56,.091,.098)
        for(const j of sides)block(metal,x+j*1.4,.23,z+2.58*d,.11,.46,.56)
      }
    }
  }
  function build(){
    const parcel=mapSolids.findIndex(b=>b.name==='云大校史馆')
    if(parcel>=0)mapSolids.splice(parcel,1)
    wings()
    frame(X,Z,A,()=>{entrance();atrium()})
    court()
  }
  const rainMask=`
    vec2 hall=mat2(${c},${s},${-s},${c})*(world.xz-vec2(${X}.,${Z}.));
    if(abs(hall.x)<10.&&hall.y>-50.&&hall.y<2.&&world.y<${Y+11.3})strength=0.;
    if(abs(hall.x-11.)<2.15&&hall.y>=2.&&hall.y<32.&&world.y<${Y+6.65})strength=0.;
  `
  return {spot,at,angle:A,grade,floorAt,reserved,build,rainMask}
})()
