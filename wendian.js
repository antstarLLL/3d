// Local x runs across the auditorium, +z points towards the flag terrace.
// Keep the ceremonial stairs level even where the terrain grid cuts under them.
const wendian=(()=>{
  const base=ground(310,-186),deck=base+.22,stone=0xd4c7b2,clay=0xb36348
  const terrace=146,radius=22,drop=4.5
  const stairs=[
    {start:40,run:8,count:2,width:49,rise:2.88,steps:9},
    {start:139,run:6,count:3,width:82,rise:drop,steps:9}
  ]
  function descent(f,z){
    const d=clamp(z-f.start,0,f.run*f.count)
    return f.rise/f.count*(floor(d/f.run)+min(1,(d%f.run)/(f.run-1.2)))
  }
  function flight(f,y){
    const length=f.run-1.2,tread=length/f.steps,h=f.rise/f.count
    for(let i=0;i<f.count;i++){
      const z=f.start+i*f.run
      for(let j=0;j<f.steps;j++){
        const a=y-h*(i+(j+1)/f.steps),v=z+tread*(j+.5)
        box(j%2?stone:0xcec0aa,0,a-.33,v,f.width,.66,tread+.003,0,stoneFinish)
        box(0xe4d7bf,0,a-.026,v+tread*.5,f.width,.052,.064,0,stoneFinish)
      }
      box(stone,0,y-h*(i+1)-.33,z+f.run-.6,f.width,.66,1.21,0,stoneFinish)
      for(const s of sides){
        const x=s*f.width/2,a=y-i*h
        for(const t of [.06,.88]){
          const p=[x,a+t,z],q=[x,a+t-h,z+length]
          beam(t>.5?ivory:granite,p,q,t>.5?.54:.41,t>.5?.16:1.55)
          box(t>.5?ivory:granite,x,a+t-h,z+f.run-.6,t>.5?.54:.41,t>.5?.16:1.21)
        }
        cutBlock(stone,x,a+.31,z,.71,1.59,.71)
        cutBlock(ivory,x,a+1.12,z,.84,.14,.84)
      }
    }
  }
  function facade(){
    const y=base
    // Broad wings, six vertical window bays on each side of the central hall.
    mark(0,-1,129,24)
    mark(0,1,57,67)
    box(0x9f9385,0,y-2,-1,129,5.8,24,0,stoneFinish)
    box(clay,0,y+8,-1,128,15.7,23.5,0,masonry)
    box(clay,0,y+9,1,57,18.7,67,0,masonry)
    box(stone,0,y+.8,1,57.45,2.5,67.45,0,stoneFinish)
    for(const s of sides){
      const end=s*46.3
      roof(end,y+16,-1,36,24,2.8,0xc37c53)
      for(const [h,w,c] of [[1.53,.64,granite],[14.97,.38,coping],[15.55,.7,plaster]])
        box(c,end,y+h,-1,36.6,w,24.74,0,stoneFinish)
      for(const face of [0,PI])frame(end,face?-12.85:10.86,face,()=>{
        for(let j=0;j<6;j++){
          const x=(j-2.5)*5.43
          box(0x623e33,x,y+8,.05,2.99,12.74,.33)
          for(let k=0;k<3;k++){
            const v=y+3.79+4.19*k
            windowPane(x,v,.13,2.65,3.65)
            box(iron,x,v,.32,.073,3.72,.082,0,casing)
            box(iron,x,v+1.03,.32,2.67,.061,.09,0,casing)
            box(0x6f5c4c,x,v-1.96,.34,2.94,.32,.31,0,casing)
          }
          cutBlock(plaster,x,y+14.25,.25,3.66,.54,.81)
        }
      })
      frame(s*64,0,s*PI/2,()=>{
        mark(0,4,11,8)
        box(clay,0,y+6.2,3.8,11,12.4,8,0,masonry)
        roof(0,y+12.5,3.8,11,8,1.72,0xbd7650)
        for(let j=-1;j<=1;j++)for(let k=0;k<3;k++)
          windowPane(2.94*j,y+2.66+3.74*k,7.89,1.64,2.44,1)
      })
      frame(s*28.55,1,s*PI/2,()=>{
        for(let j=-5;j<=5;j++){
          if(abs(j)<2||abs(j)===5)continue
          for(let k=0;k<3;k++)windowPane(j*6.7,y+4.72+4.95*k,0,2.45,3.58,1)
        }
      })
      // Pale service roofs flank the raised, pitched centre.
      box(0xd9ceb9,s*23.35,y+18.5,1,10.9,.56,67.4,0,stoneFinish)
      for(let j=0;j<3;j++)box(0x8e9994,s*22,y+19.1,15+j*4.8,2,.84,2.16,0,casing)
    }
    frame(0,-32.59,PI,()=>{
      for(let j=-5;j<=5;j++){
        const u=j*4.71
        for(let k=0;k<3;k++)windowPane(u,y+4.29+k*5.06,0,2.43,3.58,1)
        cutBlock(coping,u,y+16.64,.04,4.73,.38,.74)
      }
    })
    for(const [z,d] of [[12,43],[-19,18]])roof(0,y+20.7,z,34.1,d,3.22,0xcc8657)
    box(0xc59051,0,y+19.38,3,34.2,2.75,63,0,masonry)
    for(let j=-3;j<=3;j++)windowPane(j*4.39,y+19.56,34.57,2.88,1.04)
    // The photographed entrance has a horizontal entablature and five
    // tall arched lights. Event banners are omitted from the permanent facade.
    const high=deck+stairs[0].rise
    box(granite,0,high-1.61,36.93,49.3,3.22,6.19,0,stoneFinish)
    for(const s of sides){
      for(let k=0;k<8;k++){
        const h=(8-k)*.16,d=2.12+k*.64
        box(stone,s*46.3,deck+h/2,10.8+d/2,29,h,d,0,stoneFinish)
      }
      const t=s*19.85
      windowPane(t,y+5.44,34.61,2.7,4.45,2)
      windowPane(t,y+10.14,34.61,2.74,2.85,2)
      part('post',ivory,t,y+14.39,34.73,1.53,.41,1.53,0,stoneFinish,PI/2)
      part('post',0x415562,t,y+14.39,34.98,1.19,.15,1.19,0,casing,PI/2)
      windowPane(s*25.22,y+10.01,34.64,2.87,11.25,1)
      for(const v of [7,11,14])box(iron,s*25.22,y+v,34.88,2.9,.11,.16)
      cutBlock(plaster,s*23.24,y+18.29,34.35,11.34,.61,1.53)
    }
    for(let j=-2;j<=2;j++)frame(j*6.1,34.57,0,()=>{
      const r=2.51
      gateGlass(0,y+8.33,.1,2*r,10.42)
      gymPane(0,y+13.54+r/2,.12,2*r,r,'gymArchGlass')
      arch(0,y+13.54,.23,r,.24,.57,stone)
      for(let k=-2;k<=2;k++){
        const h=13.54+sqrt(r*r-(k*.95)**2)
        box(iron,k*.95,y+(h+3.12)/2,.23,.076,h-3.12,.159,0,casing)
      }
      for(const v of [6.07,7.06,10.26,13.54])box(iron,0,y+v,.23,5.04,.125,.23,0,casing)
      for(const s of sides)box(0xe4d6b7,s*.126,y+4.35,.42,.057,.96,.11,0,casing)
    })
    for(let j=0;j<6;j++){
      const u=(j-2.5)*6.1
      column(u,high,38.37,13.56,1.01)
      for(const h of [1.1,12.24,12.6])post(stone,u,high+h,38.37,1.1,.107)
    }
    for(const [v,w,h,d,c] of [[16.86,34.4,.48,6,coping],[17.8,34.8,1.42,6.1,ivory],
      [18.65,35.12,.38,6.6,coping],[19,35.53,.32,6.86,plaster]])
      box(c,0,y+v,36.93,w,h,d,0,stoneFinish)
    for(let j=-25;j<=25;j++)box(ivory,j*.67,y+18.41,40.04,.31,.33,.47)
    flight(stairs[0],high)
  }
  function forecourt(){
    box(paving,0,deck-.37,84,151,.74,110,0,stoneFinish)
    for(const s of sides){
      box(0xb19a82,s*25.7,deck+.009,97.55,.84,.018,82.8,0,stoneFinish)
      for(const v of [75,83,104,119]){
        const x=s*37.5
        box(granite,x,deck+.09,v,4.72,.27,6.12,0,stoneFinish)
        box(0x688139,x,deck+.22,v,4.35,.095,5.77)
        qinghePlants.add('palm',x,deck+.24,v,2.24,s*v)
        mark(x,v,.68,.68)
      }
    }
    flight(stairs[1],deck)
    const low=deck-drop
    box(paving,0,low-.36,173.5,84,.72,33,0,stoneFinish)
    for(const s of sides){
      for(const v of [172,179,186])for(const u of [15,21]){
        const x=s*u
        cutBlock(granite,x,low+.04,v,3.84,.14,3.84)
        box(0x688041,x,low+.13,v,3.52,.067,3.52)
        tree(x,v,6.3+.53*cos(u+v),'elm',low+.16)
      }
      for(let j=0;j<10;j++){
        const u=s*(51+3*cos(j*.47)),v=146+4*j
        const [x,z]=world(u,v)
        tree(u,v,7.1+1.3*sin(j*2.7),'elm',ground(x,z))
      }
    }
    // Semicircular retaining facade, with a continuous walking surface above.
    box(brick,0,deck-drop/2-.12,142.5,radius*2,drop,7,0,masonry)
    disc(brick,0,deck-drop/2-.19,terrace,radius,drop-.31)
    disc(stone,0,deck-.22,terrace,radius+.2,.38)
    for(let i=-5;i<=5;i++)frame(0,terrace,i*PI/11,()=>{
      const flat=i===0||i===1
      box(0xa7583b,0,low+2.02,21.93,6.35,4.13,.45,0,masonry)
      if(flat)box(0x884742,0,low+1.58,22.22,3.43,2.75,.16,0,masonry)
      else gateGlass(0,low+1.92,22.26,3.48,2.04)
      for(const s of sides)box(plaster,s*1.83,low+1.94,22.21,.21,2.34,.42,0,stoneFinish)
      for(let k=0;k<9;k++){
        const a=(k+.5)*PI/9
        part('box',plaster,1.84*cos(a),low+3.07+.56*sin(a),22.21,.71,.22,.42,0,stoneFinish,0,-Math.atan2(.56*cos(a),1.84*sin(a)))
      }
      box(coping,0,deck+.26,22.02,6.47,.77,.46,0,stoneFinish)
      box(ivory,0,deck+.69,22.02,6.51,.11,.54,0,stoneFinish)
    })
    for(const s of sides)box(coping,s*22,deck+.28,142.5,.45,.81,7,0,stoneFinish)
    // Fan-shaped parterre behind the pole, facing the lower forecourt.
    for(let i=0;i<36;i++){
      const a=i*PI/36,b=(i+1)*PI/36
      const p=(r,u)=>[r*cos(u),deck+.49,151+r*sin(u)]
      triangle(i%12<6?0x7f9e28:0x51762d,p(0,0),p(10,a),p(10,b))
      beam(0xcbb59b,p(10,a),p(10,b),.32,.84)
      for(let j=1;j<=4;j++){
        const [x,y,z]=p(j*2.1,(a+b)/2)
        part('crown',i%12<6?0xa5b735:0x68873b,x,y,z,.41+j*.158,.49,.99)
      }
    }
    box(stone,0,deck+.19,151,20,.5,.36,0,stoneFinish)
    for(let j=0;j<3;j++)cutBlock(j===2?plaster:granite,0,deck+.15+.3*j,146,6.7-j*.79,.3,5.7-j*.77)
  }
  function floorAt(x,z,y){
    const u=abs(z+186),v=x-310
    if(u>75.5||v>190)return y
    if(v<29){
      if(v>11&&abs(u-46.3)<14.5)return max(y,deck+1.28*clamp((17.4-v)/5.12,0,1))
      return y
    }
    if(v<139){
      if(u<=24.5&&v>=34)return deck+stairs[0].rise-descent(stairs[0],v)
      return deck
    }
    if(v>146&&hypot(u,v-146)<radius)return deck
    if(u<radius&&v<=146)return deck
    return u<=41?deck-descent(stairs[1],v):y
  }
  function blocked(x,z){
    const u=abs(z+186),v=x-310
    if(u>43||v<33||v>171)return false
    if(v<56){
      const column=u<17&&abs(v-38.37)<1.42&&abs(u-(floor(u/6.1)+.5)*6.1)<1.36
      return column||abs(u-24.5)<.62&&v>39||u<28.5&&v<35
    }
    if(v<138.7)return false
    if(abs(u-41)<.57&&v<157.4||abs(u-radius)<.67&&v<146)return true
    const r=hypot(u,max(0,v-terrace))
    return abs(r-radius)<.91||u<3.75&&abs(v-146)<3.25||v>150.6&&hypot(u,v-151)<10.51
  }
  return {facade,forecourt,floorAt,blocked}
})()
