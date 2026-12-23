const brick=0xc97454, darkBrick=0xac553c, sandstone=0xe3b68d, plaster=0xf7e5cb, ivory=0xfff3da, granite=0xbdb6a6,
      roofRed=0xc35739, coping=0xe4ceb1, paving=0xe1d3be,glassBlue=0x35556a,iron=0x34494b
const sides=[-1,1]
function roof(x,y,z,w,d,rise,color=roofRed){
  const e=.56
  box(plaster,x,y-.13,z,w+e*2,.48,d+e*2)
  box(0x823e2f,x,y+.15,z,w+e*2,.25,d+e*2)
  for(let i=0;i<4;i++)frame(x,z,i*PI/2,()=>{
    const a=(i%2?d:w)/2+e,b=(i%2?w:d)/2+e,k=min(a,b)*.82
    const p=[-a,y+.27,b],q=[a,y+.27,b],u=[a-k,y+rise,b-k],v=[-a+k,y+rise,b-k]
    quad(color,p,q,u,v)
    beam(0xe18457,p,v,.25);beam(0xe18457,u,v,.26)
    if(w>22&&abs(ox)<430&&abs(oz)<435){
      for(let j=-a+k+.6;j<a-k;j+=1.65)beam(0xab4a34,[j,y+.28,b],[j,y+rise,b-k],.052)
    }
  })
  const m=min(w+1.12,d+1.12)*.82
  box(color,x,y+rise-.07,z,w+1.12-m,.15,d+1.12-m)
}
function arch(x,y,z,r,t,d,c=ivory){
  for(let j=0;j<12;j++){
    const a=(j+.5)*PI/12
    part('box',c,x+cos(a)*(r+t/2),y+sin(a)*(r+t/2),z,t,(r+t)*.269,d,0,matte,0,a)
  }
}
function column(x,y,z,h,r){
  post(ivory,x,y+h*.51,z,r,h*.88)
  for(const [f,s,l] of [[.035,1.44,.07],[.09,1.21,.04],[.90,1.14,.028],[.938,1.32,.052]]){
    post(f===.9?coping:plaster,x,y+f*h,z,s*r,l*h)
  }
  for(const f of [.025,.978])box(ivory,x,y+h*f,z,r*3.05,h*.05,r*3.05)
}
function portico(x,y,z,w,h,n,pediment=true){
  frame(x,z,0,()=>{
    const step=(w-2.5)/(n-1)
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*step
      column(u,y,0,h,min(step*.175,1.06))
      if(i<n-1&&h>14)arch(u+step/2,y+h-3.6,-.1,step*.36,.42,1.25)
    }
    box(plaster,0,y+h+.55,-1,w+1.4,2,5)
    box(ivory,0,y+h+1.6,-1,w+2,.46,5.5)
    box(coping,0,y+h-.4,-1,w+.95,.32,5.2)
    for(let u=-w/2;u<=w/2;u+=.68)box(ivory,u,y+h+1,1.56,.3,.38,.32)
    if(!pediment)return
    const b=y+h+1.86,H=w*.211
    for(const s of sides){
      triangle(plaster,[0,b,1.36],[0,b+H,1.36],[s*(w/2+1),b,1.36])
      triangle(0xeccca6,[0,b+.48,1.4],[0,b+H-.8,1.4],[s*(w/2-1.9),b+.48,1.4])
      beam(ivory,[0,b+H,1.7],[s*(w/2+1.4),b,1.7],.82,.8)
      beam(coping,[0,b+H-1,1.63],[s*(w/2-1.6),b+.17,1.63],.28,.29)
      quad(roofRed,[0,b+H,1.64],[s*(w/2+1.4),b,1.64],[s*(w/2+1.4),b,-9],[0,b+H,-9])
    }
  })
}
function windowPane(x,y,z,w,h,detail=0){
  if(detail)box(detail===2?ivory:sandstone,x,y,z,w+.47,h+.54,.24)
  part('plane',pick([0xdbe4ea,0xb0c6d0,0xffffff,0xadb7ba]),x,y,z+.135,w,h,1,0,rand()<.37?litPane:pane)
  if(detail)part('casement',0x626661,x,y,z+.17,w,h,.158,0,casing)
  if(detail===2){
    box(coping,x,y-h/2-.24,z+.1,w+.8,.25,.58)
    box(plaster,x,y+h/2+.29,z+.09,w+.72,.27,.45)
  }
}
function stairs(x,front,w,start,end,h,count=14,rail=false){
  const step=(end-start)/count,dh=h/count
  for(let i=0;i<count;i++)box(i%7===0?0xd5c9ba:0xe3d8c8,x,front-(i+.65)*dh,start+(i+.5)*step,w,dh*.8+.16,step+.015)
  if(rail)for(const s of sides){
    const u=x+s*(w/2+.18)
    beam(plaster,[u,front+.4,start],[u,front-h+.4,end],.85,1.1)
    for(const z of [start,end])box(ivory,u,front-(z===end?h:0)+.52,z,1.17,1.3,1.17)
  }
}
function mingyuan(){
  mark(0,0,162,33)
  box(granite,0,-1.7,5,176,3.36,49)
  box(0xc66a4b,0,15,0,154,29.8,23,0,masonry)
  box(coping,0,2.4,0,155,4.8,24)
  roof(0,30.3,0,156,24,4.5)
  for(const s of sides){
    frame(0,0,s<0?PI:0,()=>{
      for(let j=-18;j<=18;j++){
        const x=j*4.05
        if(abs(x)>54&&abs(x)<77)continue
        for(let i=0;i<5;i++){
          if(i===0&&abs(x)<12)continue
          const y=2.5+i*5.92
          windowPane(x,y,11.96,1.85,3.52,2)
          if(i===4)arch(x,y+1.11,12.18,1.05,.31,.45)
        }
        if(j%7===3||j%7===-3)box(sandstone,x+2,17.6,11.7,.66,24,.56)
      }
      for(const [y,h,off] of [[.28,.56,.7],[4.8,.65,.55],[5.55,.36,.49],[23.1,.48,.47],[23.85,.29,.5],[29.35,.69,.6],[30.1,.6,1]]){
        box(plaster,0,y,11.52,155,h,off*2)
      }
      for(let j=-65;j<=65;j++)box(ivory,j*1.16,29,12.03,.4,.55,.42)
    })
    const x=s*66
    box(brick,x,15,0,26,30,29,0,masonry)
    box(coping,x,2.53,0,26.6,5.06,30)
    for(let i=0;i<4;i++)frame(x,0,i*PI/2,()=>{
      const half=i%2?13:14.5
      for(let j=-2;j<=2;j++)for(let k=0;k<5;k++)windowPane(j*4.5,2.6+k*5.93,half+.12,1.98,3.36,2)
      for(const y of [5.1,23.3,29.28])box(plaster,0,y,half,i%2?30:27,.71,1)
      for(const v of sides)for(let k=0;k<17;k++)box(k%2?plaster:coping,v*(i%2?13.9:12.37),5.8+k*1.42,half,1.37,1.35,.65)
    })
    roof(x,30.52,0,27.2,30,4.45)
    box(coping,x,2.62,16,22.9,5.24,4)
    for(const j of [-1,0,1]){
      windowPane(x+j*5.6,2.32,18.04,2,3,1)
      arch(x+j*5.6,3.13,18.26,1.07,.23,.27)
    }
    portico(x,5.3,16.76,20.6,23.35,4,false)
    box(paving,s*37,2.59,14,43,5.18,4,0,stoneFinish)
    // sloped ramps each side of the ceremonial entrance
    for(let j=0;j<36;j++){
      const u=s*(15+j*1.16),h=5.18*(1-j/36)
      box(paving,u,h/2,19.1,1.17,h,5.4,0,stoneFinish)
      box(ivory,u,h+.45,21.72,1.16,.9,.35)
    }
    beam(ivory,[s*14.5,6.33,21.72],[s*56,.95,21.72],.52,.34)
  }
  box(plaster,0,2.66,15,33,5.32,9.5)
  box(darkBrick,0,16.34,12.2,30,22.16,1.5,0,masonry)
  for(let j=-2;j<=2;j++){
    for(let k=0;k<4;k++)windowPane(j*5.55,8.22+k*5.95,13.06,k?2.5:4.22,k?3.74:5.18,2)
  }
  portico(0,5.39,17.48,30.5,23.35,6)
  stairs(0,5.4,30,19,31.2,5.4,26,true)
  // Forecourt, motto wall, paired stairs and fountain
  box(paving,0,-.5,30.7,173,1,24.8,0,stoneFinish)
  for(let i=-41;i<=41;i++)box(0xc5baaa,i*2,0,36,.038,.02,13)
  for(let i=0;i<6;i++)box(0xc5baaa,0,0,31+i*2,170,.025,.046)
  box(0xe3d9c9,0,-5.53,36.5,91,11.1,14)
  box(plaster,0,.17,43.38,91.6,.47,1.37)
  box(coping,0,-10.75,43.94,92,.79,2.2)
  for(let i=-22;i<=22;i++)box(0xcfc1af,i*2,-5.3,43.51,.033,10,.03)
  sign('会泽百家　至公天下',0,-4.43,43.65,67,5.16,'#363a38')
  for(const s of sides){
    stairs(s*65.4,0,39,43,89,11,57,true)
    for(const z of [58,73])box(0xc0b8ac,s*65.4,ground(65,z)+.02,z,39,.25,1.05)
    box(granite,s*44.8,-10.94,66,1.8,.46,44)
    for(let i=0;i<46;i++){
      const z=43.5+i, top=ground(45,z)
      box(0xd5ccb9,s*45,top/2-5.6,z,1.19,11.1+top,1)
    }
    for(let i=0;i<22;i++){
      const x=s*(2*i+1),z=49+5*smooth(0,32,abs(x))
      box(coping,x,-9.42,z-4.1,2.06,3.34,9.6)
      box(0x578737,x,-7.3,z-3.8,2.1,1.2,9.3)
      for(let j=0;j<4;j++)part('ball',pick([0x879e35,0xbdd350,0x609443]),x+range(-1,1),-6.59,z-j*2.1,1.4,.71,1.34)
    }
  }
  box(paving,0,-11.48,76.1,89,1,64,0,stoneFinish)
  box(paving,0,-11.44,98.8,171,.98,19,0,stoneFinish)
  for(const [r,h,c] of [[22,-10.62,granite],[21.6,-10.28,ivory],[20.65,-10.23,0x429f9d]])disc(c,0,h,78,r,.36,r*.425)
  for(let j=-4;j<=4;j++)post(0xdef5ef,j*3,-9.8,78,.18,.73)
  stairs(0,-11,65,108,158,9,61,true)
  box(paving,0,-20.28,165,85,.78,14.5,0,stoneFinish)
  stairs(0,-20,62,172,222,9,62,true)
  for(const s of sides){
    for(let j=0;j<6;j++)hedge(s*(35+j*6.7),0,26.4,2.13)
    for(const z of [38,94,164,225])for(const u of [28,37,46,55])pot(s*u,ground(u,z),z)
  }
}
function school(x,z,w,d,h,a=0,style=0,y=ground(x,z)){
  frame(x,z,a,()=>{
    mark(0,0,w,d)
    const wall=pick([0xca7552,0xd2865d,0xc77852,0xce795a,0xd08a64])
    box(0xbfb5a2,0,y-12.1,0,w+3,24.51,d+3)
    box(wall,0,y+h/2,0,w,h,d,0,masonry)
    const high=style===1, floors=max(2,Math.round(h/4.3)), fh=h/floors
    for(const v of [1,h-fh,h-.5])box(plaster,0,y+v,0,w+.94,.51,d+.94)
    if(style===2){
      box(coping,0,y+h,0,w+.8,.54,d+.8)
      box(0xa69680,0,y+h+.34,0,w-2,.34,d-2)
    }else roof(0,y+h,0,w,d,min(d*.17,4.6),style===3?0x536273:roofRed)
    for(let i=0;i<4;i++)frame(0,0,i*PI/2,()=>{
      const len=i%2?d:w,depth=(i%2?w:d)/2,n=floor(len/(high?4.1:4.9))
      for(let j=0;j<n;j++){
        const u=(j+.5-n/2)*(len-2)/n
        if(high)box(sandstone,u,y+h*.5,depth,2.89,h-.96,.22)
        for(let l=0;l<floors;l++){
          windowPane(u,y+(l+.55)*fh,depth+.062,high?1.8:2.46,fh*(l===0?.76:.59))
        }
      }
      for(const s of sides)box(plaster,s*(len/2-.76),y+h*.51,depth,1.2,h*.98,.44)
    })
  })
}
function clockTower(){
  frame(147,-95,0,()=>{
    const y=ground(147,-95)
    mark(0,0,12.5,12.5)
    box(paving,0,y-1,0,27,3.8,27,0,stoneFinish)
    box(coping,0,y+4.4,0,13.4,7.8,13.4)
    box(brick,0,y+29.4,0,11.6,43,11.6,0,masonry)
    for(let i=0;i<4;i++)frame(0,0,i*PI/2,()=>{
      for(const x of [-4.91,-3.11,3.11,4.91])box(0xe28a5f,x,y+29.3,5.97,1.1,42.7,.62)
      for(let j=0;j<8;j++)windowPane(0,y+11.2+5.2*j,5.91,2.53,3.5,1)
      windowPane(0,y+3.84,6.75,3.34,5.68,2)
      stairs(0,y+.94,5,13.4,19,1.8,11)
      for(let j=-1;j<=1;j++){
        arch(j*3.84,y+56.32,5.81,1.44,.5,.98)
        post(ivory,(j-.5)*3.84,y+54.64,5.81,.43,4.21)
      }
      box(ivory,-5.72,y+55.31,5.75,1.31,5.59,1.31)
      beam(iron,[6,y+61,6],[0,y+74,0],.39)
      for(let j=0;j<5;j++){
        const a=6-1.2*j
        beam(coping,[-a,y+61+2.6*j,a],[a-1.2,y+63.6+2.6*j,a-1.2],.19)
        beam(iron,[a,y+61+2.6*j,a],[1.2-a,y+63.6+2.6*j,a-1.2],.14)
      }
    })
    post(0x875837,0,y+55.73,0,1.9,4)
    for(const [h,w,d] of [[1,14.4,1],[8,14,1.1],[50,12.8,.76],[51,14,.7],[52,13,1],[58.54,13,1.75],[60,14,1],[61,14.4,.47]])box(plaster,0,y+h,0,w,d,w)
    post(0xc39346,0,y+74,0,.25,3.4)
    part('ball',0xf7ce69,0,y+75.91,0,.69,.69,.69)
  })
}
function northGate(){
  box(paving,0,-29.43,287,120,1,132,0,stoneFinish)
  mark(0,339,19,2.46)
  for(const side of sides){mark(16*side,323,6,6.3);mark(52*side,347,6,6.3)}
  for(const s of sides){
    school(s*49,245,27,62,14.9,0,1,-29)
    school(s*106,262,48,32,14.9,0,1,-29)
    for(let j=0;j<3;j++){
      const x=s*(65.6+j*6.44)
      for(const b of sides)post(plaster,x+b*3.18,-25.9,269,.51,6.2)
      arch(x,-24.1,269,2.72,.53,1.04)
      box(brick,x,-21,268,6.5,1.75,4,0,masonry)
    }
    const gate=(x,z,h)=>{
      box(brick,x,-29+h/2,z,6,h,6.3,0,masonry)
      box(coping,x,-29+2.32,z,6.68,4.64,6.95)
      for(let i=0;i<4;i++)frame(x,z,i*PI/2,()=>{
        windowPane(0,-26.65,3.54,1.86,3.07,2)
        windowPane(0,-26+h*.48,3.15,1.02,h-7.8,1)
      })
      for(const v of [h,h-2])box(plaster,x,v-29,z,6.94,.98,7)
      roof(x,h-28.4,z,6.98,7,1.6)
    }
    gate(s*16,323,15.8);gate(s*52,347,11.3)
    for(let i=0;i<8;i++){
      const a=i*PI/16,b=(i+1)*PI/16
      const x=s*(19+33*sin(a)),z=323+24*(1-cos(a)),u=s*(19+33*sin(b)),v=323+24*(1-cos(b))
      const w=hypot(x-u,z-v)
      frame((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x),()=>{
        box(brick,0,-21.25,0,w+.45,2.05,2.32,0,masonry)
        box(plaster,0,-20.06,0,w+.55,.5,2.69)
        post(plaster,-w/2,-26.44,0,.59,5)
        arch(0,-24.86,0,w/2-.51,.58,1.62)
      })
    }
    for(let i=0;i<14;i++)post(iron,s*(3+i*.91),-27.84,323,.08,2.25)
    box(iron,s*9,-27.24,323,12.9,.12,.12)
  }
  box(0x994d3d,0,-27.72,339,19,2.52,2.46)
  sign('云南大学',0,-27.57,340.26,12.4,2.41,'#ffdf85')
}
function library(){
  frame(194,-472,2.649,()=>{
    box(paving,0,-1.1,26,192,2.36,210,0,stoneFinish)
    school(0,0,83,76,36,0,2,0)
    disc(plaster,0,38,0,15.29,5.8)
    disc(glassBlue,0,38.6,0,15.4,3.6)
    disc(ivory,0,40.46,0,15.9,.63)
    const dome=new T.Mesh(new T.SphereGeometry(15,40,16,0,TAU,0,PI/2),new T.MeshStandardMaterial({color:0x4e6c78,metalness:.6,roughness:.26,envMapIntensity:.64}))
    dome.position.set(194,40.8,-472);dome.scale.y=.87;scene.add(dome)
    for(let i=0;i<24;i++)frame(0,0,TAU*i/24,()=>{
      for(let j=0;j<7;j++){
        const a=j*PI/14,b=(j+1)*PI/14
        beam(0xacc1bf,[0,40.87+13.18*sin(a),15.08*cos(a)],[0,40.87+13.18*sin(b),15.08*cos(b)],.18)
      }
      post(plaster,0,38.4,15.45,.25,4.05)
    })
    for(let i=0;i<4;i++)frame(0,0,i*PI/2,()=>{
      const w=i%2?76:83,d=i%2?41.5:38
      box(glassBlue,0,29,d+.33,w,11.4,.86)
      for(let j=-9;j<=9;j++)box(plaster,w/19*j,29,d+.74,1.06,11.8,1.1)
      for(const y of [23.55,34.8,36])box(plaster,0,y,d+.8,w+2,.68,1.2)
    })
    for(const s of sides){
      school(s*64,0,22,72,17,0,2,0)
      for(const z of [-48,48])school(s*59,z,33,34,24,0,1,0)
      for(const z of [-54,54])school(s*28,z,33,22,19,0,1,0)
      school(s*79,56,13,15,33,0,2,0)
      for(let i=0;i<4;i++)frame(s*79,56,i*PI/2,()=>{
        const d=i%2?6.6:7.6
        windowPane(0,28,d,4.6,6.9,1)
        arch(0,29,d+.4,2.46,.65,.68)
      })
      for(let j=0;j<6;j++){
        box(0x568243,s*53,.42,74+10*j,11,.64,8.8)
        tree(s*53,74+10*j,8.42,'elm',.71)
      }
    }
    for(const z of [-57,57]){
      box(glassBlue,0,10,z,28,19,15)
      box(plaster,0,20,z,29.5,1.02,16)
      for(let j=-7;j<=7;j++)box(coping,j*1.94,10,z, .24,20,15.5)
      for(let j=0;j<5;j++)box(coping,0,3+j*3.8,z,28,.26,15.7)
    }
    box(plaster,0,17,65.44,27.9,3.42,1.31)
    sign('云南大学图书馆',0,17.05,66.17,20.54,3.18)
    stairs(0,3.7,36,64,75,3.7,19,true)
    for(let i=0;i<3;i++)disc(i===1?plaster:0x54a6ab,0,.63+i*.26,101,15-i,.42)
    for(const s of sides)for(let j=0;j<4;j++)lamp(s*32,.25,76+15*j)
  })
}
function hall(){
  frame(310,-186,PI/2,()=>{
    school(0,0,157,27,20,0,1,.08)
    school(0,3,58,61,24,0,1,.08)
    box(paving,0,-.12,110,151,.68,162,0,stoneFinish)
    box(glassBlue,0,11,34,34,18,2)
    portico(0,2.9,38.6,34,17.3,6)
    stairs(0,2.9,52,39.6,50,2.72,14)
    sign('学生会堂',0,20.72,40.18,13,2.43,'#644a30')
    for(const s of sides){
      for(let j=0;j<2;j++){
        school(s*87,67+j*77,23,67,21,0,1,0)
        school(s*115,48+j*114,34,23,21,0,1,0)
      }
      for(let i=0;i<7;i++){
        const z=55+i*17
        box(0x799d42,s*56,.4,z,13,.66,13)
        tree(s*56,z,10,'elm',.6)
        lamp(s*44,0,z)
        pot(s*35,.17,z)
      }
      box(0xb79c7e,s*28,.23,110,.74,.09,150)
    }
    disc(brick,0,2.23,160,26,4.52,15)
    disc(plaster,0,4.46,160,26.8,.58,15.54)
    for(let i=-5;i<=5;i++){
      const a=i*PI/12
      frame(26*sin(a),160+15*cos(a),a,()=>{
        windowPane(0,2.06,.1,2.14,3.4,1);arch(0,2.8,.26,1.24,.23,.36)
      })
    }
    post(iron,0,17.6,160,.22,26)
    box(0xe02c23,-4,28,160,8,5,.19)
    const star=(x,y,r,a)=>{
      for(let k=0;k<5;k++){
        const p=(j,t)=>[x+t*sin(a+j*PI/5),y+t*cos(a+j*PI/5),160.112]
        triangle(0xffdb5a,p(k*2-1,r*.382),p(k*2,r),p(k*2+1,r*.382))
        triangle(0xffdb5a,p(k*2-1,r*.382),p(k*2+1,r*.382),p(0,0))
      }
    }
    star(-1.34,29.25,.73,0)
    for(const [x,y] of [[2.65,.51],[3.21,1.04],[3.21,1.78],[2.65,2.31]])star(-x,30.5-y,.245,Math.atan2(x-1.34,y-1.25))
  })
}
function stadium(x,z){
  const y=ground(x,z)+.16
  frame(x,z,-.317,()=>{
    mark(0,0,134,223)
    box(0x6b9259,0,y-7.5,0,123,15,98)
    for(const side of sides)disc(0x6b9259,0,y-7.55,side*49,61.5,15)
    function oval(r,c,h){
      box(c,0,y+h,0,2*r,.032,98)
      for(const s of sides)disc(c,0,y+h,s*49,r,.032)
    }
    oval(55,0xc86346,.09)
    for(let j=0;j<7;j++){oval(54-j*1.52,ivory,.15+.03*j);oval(53.81-j*1.52,0xc86346,.17+.03*j)}
    oval(43.8,0x4e9656,.4)
    for(let j=0;j<10;j++)box(j%2?0x5ca456:0x73b25b,0,y+.43,(j-4.5)*11,70,.032,11)
    for(const s of sides){
      box(ivory,s*35,y+.49,0,.33,.05,110)
      box(ivory,0,y+.49,s*55,70,.05,.32)
      box(ivory,0,y+.49,s*39,40,.05,.32)
      for(const t of sides){
        box(ivory,t*20,y+.49,s*47,.32,.05,16)
        post(ivory,t*4,y+1.74,s*55,.16,2.59)
      }
      box(ivory,0,y+3.02,s*55,8.4,.24,.24)
      for(let j=-1;j<=1;j++){
        if(s<0&&j===0)continue
        const along=j*(s<0?86:74)
        post(iron,s*68,y+10,along,.24,20)
        box(iron,s*68,y+20,along,.28,2.75,5.2)
        for(let r=0;r<3;r++)for(let col=-2;col<=2;col++){
          box(0x859290,s*67.74,y+19.14+r*.88,along+col*.99,.32,.77,.91)
          box(0xe8efee,s*67.49,y+19.14+r*.88,along+col*.99,.22,.61,.74)
        }
      }
    }
    disc(ivory,0,y+.48,0,10,.03);disc(0x62a150,0,y+.52,0,9.6,.03)
    box(ivory,0,y+.54,0,70,.05,.29)
    for(let j=0;j<13;j++)box(j%2?0x4c91b9:ivory,57+j,y+j*.31,0,1,.75+j*.62,109)
    box(0xb1c2c0,65,y+12,0,21,.69,111)
    for(let j=-54;j<55;j+=2)box(0x94a4a5,65,y+12.38,j,21,.17,.18)
    for(let j=-48;j<=48;j+=12)beam(0xe4e5d8,[71,y+8,j],[56,y+11.86,j],.24)
    for(let j=-4;j<=4;j++)post(plaster,71,y+6,j*13,.47,12)
  })
}
function districts(){
  frame(0,125,0,northGate)
  mingyuan();clockTower();library();hall()
  stadium(-887,-181);stadium(320,-909)
  school(-167,-208,37,29,20,0,1)
  const d=new T.Mesh(new T.SphereGeometry(10,24,12,0,TAU,0,PI/2),matte)
  d.position.set(-167,ground(-167,-208)+23,-208);scene.add(d)
  campusArchitecture()
  const skyline=new T.MeshLambertMaterial({map:texture(256,512,c=>{
    c.fillStyle='#d6dce0';c.fillRect(0,0,256,512)
    for(let j=0;j<20;j++)for(let k=0;k<8;k++){
      c.fillStyle=j%3===0?'#758794':'#617581';c.fillRect(k*32+7,j*25+4,20,16)
      c.fillStyle='#c2c9c9';c.fillRect(k*32+16,j*25+4,2,16)
      c.fillStyle='#a3abb0';c.fillRect(k*32+3,j*25+20,26,3)
    }
  })})
  for(let i=0;i<140;i++){
    const a=range(0,TAU),r=range(1390,1530),x=r*sin(a),z=r*cos(a)
    if(z<-650||abs(x)>1410)continue
    const h=range(28,95)
    const w=range(23,37),d=range(20,35)
    box(0xc9c7be,x,h*.5-17,z,w,h,d,0,skyline)
    box(0xa29d91,x,h-17,z,w+.6,1.1,d+.6)
    box(0xb6b7b2,x,h-15,z,w*.42,4,d*.51)
  }
}
