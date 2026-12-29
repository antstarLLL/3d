// The park and the neighbouring glasshouse occupy separate hillside plots.
// Both the greenhouse split and the planting scheme are scenic estimates.
const qinghe=(()=>{
  function plan(x,z,a){
    const c=cos(a),s=sin(a)
    const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
    const local=(p,q)=>[c*(p-x)-s*(q-z),s*(p-x)+c*(q-z)]
    return {x,z,a,at,local,draw:fn=>frame(x,z,a,fn)}
  }
  const park=plan(-600,-149,PI-.55)
  const {at}=park
  const point=([x,z],h)=>[x,ground(x,z)+h,z]
  const base=2.25,radius=39,depth=1779/(2*radius),start=-.78,end=.9
  const centre=[-660,-41]
  const radial=(a,r)=>[centre[0]+sin(a)*r,centre[1]+cos(a)*r]
  const wings=[start,end].map((a,i)=>plan(...radial(a,radius/2),a+(i?1:-1)*PI/2))
  const front=wings[1]
  const focus=(p,h)=>[p[0],base+h,p[1]]
  const parkSpot={key:'qinghe',name:'青禾生态园',type:'sprout',area:'农事景观 · 模拟参观',mapOffset:[35,-25],
    text:'从青禾生态园入口沿小路向前，两边的拱棚都能穿行。沿主路下坡，穿过林带可以到达温室。',
    at:point(at(0,-6),1.3),eye:point(at(-44,78),53),pin:point(at(0,26),5),
    portrait:[point(at(0,-3),1.5),point(at(-18,68),72)],foot:[...at(0,37),park.a],look:-.127}
  const glassSpot={key:'greenhouse',name:'弧形温室',type:'sprout',area:'生态园旁 · 模拟参观',mapOffset:[-62,-81],
    text:'走进中间的玻璃门，沿种植畦到达扇形大厅。抬头看放射状屋架，两侧各有三间温室。分间和植栽为模拟。',
    at:focus(radial(.07,9),3),eye:focus([-619,-99],44),pin:focus(radial(.07,21),10),
    portrait:[focus(radial(.07,8),4),focus([-633,-103],64)],foot:[...front.at(0,depth+6.4),front.a],look:-.145}
  // The roadside plots have three parallel tunnels on each side of the bend.
  const houses=[
    [-1,14,13,54],[-1,-3,10,52],[-1,-20,3,46],
    [1,7,10,41],[1,-9,21,26],[1,-24,29,26]
  ].map(([side,v,gap,length],i)=>({
    ...plan(...at(side*gap,v),park.a-side*PI/2),side,v,gap,length,y:19.15+.04*v,i
  }))
  const walk=[at(0,35),at(0,15),at(0,-4),at(9,-21),at(12,-34),at(10,-43),
    [-621,-113],[-615,-96],[-613,-80],front.at(0,depth+12),front.at(0,depth+5.6)]
  const inFan=(x,z,margin)=>{
    const u=x-centre[0],v=z-centre[1]
    return u*u+v*v<(radius+margin)**2&&u*cos(start)-v*sin(start)>=-margin&&u*cos(end)-v*sin(end)<=margin
  }
  function inGlass(x,z,m){
    if(inFan(x,z,m))return true
    for(const w of wings){
      const [u,v]=w.local(x,z)
      if(abs(u)<radius/2+m&&v>=-m&&v<=depth+m)return true
    }
    return false
  }
  // Cut two benches into the elevation grid before the paths are draped.
  // Preserve the sloping strip and the original elevations of both roads.
  function grade(){
    for(let x=-752;x<=-512;x+=terrainStep)for(let z=-216;z<=48;z+=terrainStep){
      const k=(z/terrainStep+terrainSize/2)*(terrainSize+1)+x/terrainStep+terrainSize/2
      const [u,v]=park.local(x,z)
      const t=smooth(-46,-31,v)*(1-smooth(22,36,v))*smooth(-84,-71,u)*(1-smooth(60,76,u))
      heights[k]=mix(heights[k],19+.04*v,t)
      if(inGlass(x,z,42)){
        let d=0
        while(d<42&&!inGlass(x,z,d))d++
        heights[k]=mix(heights[k],base-.12,1-smooth(8,42,d))
      }
      // Spread the descent from the grove to the front doors over 48 m.
      // Otherwise the two independent terraces meet at a steep bank.
      if(z>=-104&&z<=-56){
        const weight=smooth(-632,-621,x)*(1-smooth(-608,-588,x))
        heights[k]=mix(heights[k],base-.12+.255*(-56-z),weight)
      }
    }
  }
  function reserved(x,z){
    if(x< -718||x> -518||z< -206||z>7)return false
    const [u,v]=park.local(x,z)
    return (u> -72&&u<60&&v> -34&&v<25)||abs(u)<13&&v>23&&v<38||inGlass(x,z,5)
  }
  function floorAt(x,z,y){
    if(x< -714||x> -521||z< -200||z>5)return y
    if(z> -78){
      if(inFan(x,z,.24))return base
      for(const w of wings){
        const [u,v]=w.local(x,z)
        if(abs(u)<radius/2&&v>=0&&v<depth+5.6)return base
      }
    }
    if(z< -96)for(const h of houses){
      const [u,v]=h.local(x,z)
      if(abs(u)<4.88&&v>=-h.length-.1&&v<.1)return h.y
    }
    return y
  }
  const steel=0xc2ceca,teal=0x23564f,iron=0x455f60,earth=0x73503b,curb=0xb9ad94
  const panes=[]
  // Split the skin per building so the transparent draw order follows the eye.
  // The internal rails, trusses, rafters and posts are ordinary batched solids.
  function skin(tint,opacity){
    const m=new T.MeshPhongMaterial({color:tint,transparent:true,opacity,depthWrite:false,
      side:T.DoubleSide,specular:0xadd1ce,shininess:58})
    m.forceSinglePass=true
    m.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{houseSky:skyUniform.horizon,houseRain:rainFilm})
      shader.fragmentShader='uniform vec3 houseSky;uniform float houseRain;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        float grazing=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
        outgoingLight=mix(outgoingLight,houseSky,.17+.33*grazing+.08*houseRain);
        diffuseColor.a+=grazing*.27;
        #include <opaque_fragment>`)
    }
    return m
  }
  const glass=skin(0x88bfc4,.28),film=skin(0xe0eee2,.51)
  function sheet(...points){
    for(const i of [0,1,2,0,2,3]){
      const [x,y,z]=points[i],[p,q]=world(x,z)
      panes.push(p,y,q)
    }
  }
  function flush(material){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(panes,3));panes.length=0
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,material)
    mesh.receiveShadow=true;scene.add(mesh)
  }
  let randomState=1779
  const random=()=>((randomState=Math.imul(randomState,1664525)+1013904223>>>0)/4294967296)
  function sow(kind,x,y,z,scale){
    qinghePlants.add(kind,x,y,z,scale*(.84+.28*random()),random()*TAU)
  }
  function bed(x,y,z,w,d,kind){
    const high=kind==='tropical',h=high?.41:.27
    mark(x,z,w,d)
    box(curb,x,y+h/2,z,w,h,d,0,stoneFinish)
    box(earth,x,y+h,z,w-.18,.062,d-.18)
    const rows=high?2:Math.round(w/.8),n=floor((d-.4)/(high?1.69:.72))
    for(let i=0;i<rows;i++){
      const u=x+w*((i+.5)/rows-.5)
      box(iron,u+.18,y+h+.041,z,.035,.039,d-.22)
      for(let j=0;j<n;j++){
        const v=z+(d-.36)*((j+.5)/n-.5)
        sow(kind,u+.12*(random()-.5),y+h+.03,v+.1*(random()-.5),high?1.08:.95)
      }
    }
  }
  function tunnel(h){
    const {y,length:L,i}=h,r=4.8,b=y+2.28
    // An elliptical hoop with vertical skirts and open sliding door bays.
    const span=(j,z)=>[r*cos(PI*j/14),b+2.34*sin(PI*j/14),z]
    const n=Math.ceil(L/3)
    for(let j=0;j<14;j++){
      sheet(span(j,0),span(j+1,0),span(j+1,-L),span(j,-L))
      for(let k=0;k<=n;k++){
        const z=-k*L/n
        beam(steel,span(j,z),span(j+1,z),.073)
      }
      if(j%3===1){
        const [x,p]=span(j,0)
        box(iron,x,p,-L/2,.055,.055,L)
      }
    }
    for(const d of sides){
      const x=d*r
      sheet([x,y,0],[x,b,0],[x,b,-L],[x,y,-L])
      for(let k=0;k<=n;k++)post(steel,x,y+1.15,-k*L/n,.058,2.43)
      for(const dy of [.38,2.25])box(steel,x,y+dy,-L/2,.091,.11,L)
      box(teal,x,y+.14,-L/2,.14,.34,L)
      mark(x,-L/2,.14,L)
      for(const z of [0,-L]){
        sheet([d*1.52,y,z],[x,y,z],[x,b,z],[d*1.52,b,z])
        mark(d*3.16,z,3.28,.11)
        box(teal,d*1.52,y+1.43,z,.115,2.86,.14)
        beam(steel,[x,y+.17,z],[d*1.65,b,z],.067)
      }
      const split=(L-6)/2
      for(const dz of sides)bed(d*2.91,y,-L/2+dz*(split+2)/2,2.36,split,(i+(d>0?1:0))%3?'crop':'bloom')
      box(iron,d*1.89,y+2.9,-L/2,.052,.061,L)
      for(let j=0;j<n;j+=2){
        const z=-(j+.5)*L/n
        post(iron,d*1.89,y+2.39,z,.019,1.02)
        post(teal,d*1.89,y+1.87,z,.066,.086)
      }
    }
    for(const z of [0,-L]){
      for(let k=0;k<14;k++){
        const a=span(k,z),b1=span(k+1,z)
        sheet(a,b1,[b1[0],b,z],[a[0],b,z])
      }
      box(steel,0,b,z,r*2,.094,.11)
    }
    for(let j=1;j<n;j++){
      const z=-j*L/n
      box(steel,0,y+2.91,z,9.24,.062,.065)
      post(iron,0,y+3.74,z,.026,1.67)
    }
    box(teal,0,y+3.19,.06,3.21,.79,.14)
    sign('育苗棚  0'+(i+1),0,y+3.21,.143,2.57,.62,'#f6f0d7','serif',1024)
    box(0xa28a6d,0,y-.41,-L/2,9.7,.82,L,0,stoneFinish)
    box(0xd3b798,0,y-.085,-L/2,2.7,.19,L,0,stoneFinish)
    flush(film)
  }
  // Three rooms per wing, each with a pair of pitched lights and a clear
  // longitudinal passage from the public-facing doors to the central fan.
  function wing(index){
    const y=base,eave=y+6.23,ridge=eave+1.46
    cutBlock(0xc7bba8,0,y-.51,depth/2,radius,1.02,depth)
    cutBlock(0xc0ad91,0,y-.46,depth+2.8,radius,.92,5.6)
    for(const d of sides){
      for(const u of [6.5*d,17.7*d]){
        box(curb,u,y+.17,depth+3.6,3.36,.34,1.67,0,stoneFinish)
        box(earth,u,y+.34,depth+3.6,3.16,.08,1.48)
        mark(u,depth+3.6,3.36,1.67)
        sow('tropical',u,y+.38,depth+3.6,1.18)
        for(const k of sides)sow('bloom',u+k*1.12,y+.38,depth+3.6,1.34)
      }
      lamp(d*9.4,y,depth+4.86)
    }
    for(let j=0;j<=6;j++){
      const u=-radius/2+j*6.5
      box(iron,u,eave,depth/2,.22,.24,depth+.24)
      if(j%2===0){
        sheet([u,y,0],[u,eave,0],[u,eave,depth],[u,y,depth])
        mark(u,depth/2,.14,depth)
        for(let k=0;k<=12;k++){
          box(k%4?steel:teal,u,y+3.1,k*depth/12,.14,6.28,k%4?.065:.15)
        }
        for(const h of [.32,2.62,4.51])box(steel,u,y+h,depth/2,.095,.087,depth)
      }
      if(j===6)break
      for(const d of sides){
        const a=u+3.25,b=a+3.25*d
        sheet([a,ridge,0],[a,ridge,depth],[b,eave,depth],[b,eave,0])
        for(let k=0;k<=12;k++){
          const v=k*depth/12
          beam(k%4?steel:iron,[a,ridge,v],[b,eave,v],k%4?.078:.137)
        }
        box(steel,(a+b)/2,(eave+ridge)/2,depth/2,.065,.079,depth)
      }
      box(steel,u+3.25,ridge,depth/2,.185,.13,depth+.35)
      for(let k=0;k<=3;k++){
        const z=k*depth/3
        box(iron,u+3.25,eave-.17,z,6.5,.116,.115)
        for(const d of sides)beam(steel,[u+3.25,ridge,z],[u+3.25+1.99*d,eave-.18,z],.09)
      }
    }
    for(let i=0;i<3;i++)frame((i-1)*13,0,0,()=>{
      const name=['花卉','热带','观叶'][i],number=index*3+i+1
      for(const z of [0,depth]){
        for(const d of sides){
          const x=d*6.5
          sheet([1.65*d,y,z],[x,y,z],[x,eave,z],[1.65*d,eave,z])
          sheet([0,eave,z],[d*3.25,ridge,z],[x,eave,z],[0,eave,z])
          mark(4.075*d,z,4.85,.115)
          box(teal,d*4.075,y+.2,z,4.85,.4,.14)
          for(const u of [1.65,3.25,4.875])box(steel,d*u,y+3.1,z,.087,6.24,.126)
          for(const h of [1.93,4.6])box(steel,d*4.075,y+h,z,4.85,.081,.121)
          box(teal,1.65*d,y+1.7,z,.155,3.4,.184)
        }
        sheet([-1.65,y+3.37,z],[1.65,y+3.37,z],[1.65,eave,z],[-1.65,eave,z])
        box(iron,0,y+3.36,z,13,.155,.17)
      }
      box(teal,0,y+3.87,depth+.12,4.03,.91,.14)
      sign('0'+number+' '+name+'室',0,y+3.87,depth+.215,3.32,.72,'#ffefc6','serif',1024)
      for(const d of sides){
        const u=3.53*d
        for(const k of sides){
          const v=depth/2+k*4.76
          bed(u,y,v,3.37,8.16,i===0?'bloom':'tropical')
          if(i!==0)sow('palm',u,y+.44,v,1.06)
        }
        box(iron,u,y+4.93,depth/2,.077,.091,depth)
        for(let k=0;k<3;k++){
          const v=depth*(k+.5)/3
          post(steel,u,y+5.54,v,.033,1.28)
          post(iron,u,y+4.79,v,.108,.19)
        }
        box(0x867961,d*1.36,y+.009,depth/2,.12,.02,depth)
      }
      warmPool(0,y,depth-1,7)
    })
    flush(glass)
  }
  function fan(){
    const [x,z]=centre,top=base+10.2,rim=base+7.96,count=18
    const polar=(t,y,r)=>{const [u,v]=radial(start+(end-start)*t/count,r);return [u,y,v]}
    const core=[x,base,z],peak=[x,top,z]
    for(let i=0;i<count;i++){
      const a=polar(i,base,radius),b=polar(i+1,base,radius)
      const p=polar(i,rim,radius),q=polar(i+1,rim,radius)
      triangle(0xd2c6af,core,a,b)
      triangle(i%2?0xe9e7d7:0xf5f2e6,peak,p,q)
      if(!i)beam(steel,peak,p,.18)
      beam(steel,peak,q,.18)
      beam(iron,p,q,.21)
      const length=hypot(b[0]-a[0],b[2]-a[2])
      frame((a[0]+b[0])/2,(a[2]+b[2])/2,start+(end-start)*(i+.5)/count,()=>{
        const w=length/2,h=rim-base
        box(0x9a9080,0,base-.39,0,length+.09,1.44,.43,0,stoneFinish)
        mark(0,0,length,.37)
        box(steel,w,base+h*.5,0,.16,h,.18)
        sheet([-w,base,0],[-w,rim,0],[w,rim,0],[w,base,0])
        for(const y of [2.3,5.28])box(steel,0,base+y,0,length,.105,.13)
      })
      if(i%3===0)post(iron,a[0],base+3.98,a[2],.174,7.96)
      for(const r of [10,22,33]){
        const y=mix(top,rim,r/radius)-.21
        beam(iron,polar(i,y,r),polar(i+1,y,r),.117)
        beam(0x947c5a,polar(i,base+.009,r),polar(i+1,base+.009,r),.094,.018)
        if(i%4===1&&r!==10){
          const [u,,v]=polar(i,y,r)
          post(iron,u,y-.73,v,.031,1.5)
          disc(teal,u,y-1.53,v,.39,.14)
          part('disk',0xffebbd,u,y-1.624,v,.324,.075,.324,0,lightMat)
          warmPool(u,base,v,8)
        }
      }
    }
    flush(glass)
    // Close the high triangular spandrels over the two ridged wings.
    for(const a of [start,end]){
      const far=radial(a,radius)
      quad(0xe4ede7,peak,[far[0],rim,far[1]],[far[0],base+6.21,far[1]],[x,base+6.21,z])
    }
    for(const [t,r,size] of [[0,12,2.24],[.04,26,3],[-.49,32,2.13],[.59,32,2.13]]){
      const [a,b]=radial(t,r)
      disc(0xb2a28c,a,base+.24,b,size,.49)
      disc(0x8a6143,a,base+.5,b,size+.12,.12)
      disc(earth,a,base+.57,b,size-.22,.058)
      footprints.push({x:a,z:b,a:0,radius:size+.12,w:size,d:size})
      sow('palm',a,base+.52,b,1.37)
      for(let j=0;j<18;j++)sow(j%3?'bloom':'tropical',a+(size-.6)*cos(j*TAU/18),base+.6,b+(size-.6)*sin(j*TAU/18),.94)
      for(let j=0;j<5;j++)sow('tropical',a+.87*cos(j*TAU/5),base+.6,b+.87*sin(j*TAU/5),1.22)
    }
    for(const t of [-.32,.4]){
      const [a,b]=radial(t,20)
      post(steel,a,base+4.48,b,.157,9.04)
      disc(iron,a,base+.21,b,.36,.42);mark(a,b,.61,.61)
      warmPool(a,base,b,8)
    }
  }
  function entrance(){
    const y=ground(...at(0,27))
    for(const d of sides){
      const u=d*5.43
      box(0xab9480,u,y+1.43,27,.64,4.46,.73,0,stoneFinish)
      box(teal,u,y+3.69,27,.83,.14,.96)
      mark(u,27,.67,.8)
      for(let i=1;i<=5;i++){
        const x=u+i*d*2.93,h=ground(...at(x,27))
        post(teal,x,h+.56,27,.066,1.88)
        const x0=x-2.93*d,h0=ground(...at(x0,27))
        for(const a of [.38,1.24])beam(teal,[x0,h0+a,27],[x,h+a,27],.085)
      }
      mark(u+d*7.34,27,14.7,.11)
      for(let j=0;j<13;j++){
        const x=u+d*(1+j*1.18)
        hedge(x,soilHeight(...at(x,28.1)),28.1,.94)
      }
    }
    box(teal,0,y+3.68,27,11.27,.26,.36)
    box(teal,0,y+3.98,27,6.82,1.33,.47)
    box(0xc4a872,0,y+4.67,27,7.12,.1,.58)
    sign('青禾生态园',0,y+3.98,27.264,4.7,1.13,'#fff3c8')
  }
  // Short shade houses and open growing beds between the longer tunnels.
  function outside(){
    for(const [u,v,len] of [[-35,-30,29],[40,-34,21],[-42,5.5,32],[33,-1,23]]){
      const y=19+.04*v
      frame(u,v,PI/2,()=>{
        bed(0,y,0,2.35,len,v>0?'bloom':'crop')
        if(v> -25)return
        const n=Math.ceil(len/4)
        for(const d of sides){
          for(let i=0;i<=n;i++)post(iron,d*1.97,y+1.04,len*(i/n-.5),.055,2.93)
          box(iron,d*1.97,y+2.51,0,.081,.105,len)
          part('box',0x365348,d*.995,y+2.71,0,2.06,.05,len,0,matte,0,-d*.19)
        }
        mark(0,0,3.96,len)
      })
    }
    for(const side of sides){
      const u=side*5.62
      for(const v of [21,1]){
        const y=ground(...at(u,v))
        lamp(u,y,v)
        mark(u,v,.35,.35)
      }
    }
  }
  function paths(){
    path(walk,4.45)
    for(const h of houses){
      // End at the skirt, keeping the ground under the growing benches intact.
      const u=h.v>=-4?0:(-h.v-4)*.55
      path([at(u,h.v),at((u+h.side*h.gap)/2,h.v),h.at(0,0)],2.35)
    }
  }
  function build(){
    const i=mapSolids.findIndex(b=>b.name==='温室')
    if(i>=0)mapSolids.splice(i,1)
    park.draw(()=>{entrance();outside()})
    for(const h of houses)h.draw(()=>tunnel(h))
    wings.forEach((w,index)=>w.draw(()=>wing(index)))
    for(const w of wings)for(const u of [-17,-9,9,17]){
      const [x,z]=w.at(u,depth+10)
      if(vergeGrass.distance(x,z)>3)tree(x,z,6.3+random()*1.72,'elm')
    }
    fan();qinghePlants.finish()
  }
  // Rain uses the same rotated rectangles as walking, and only tests the
  // frames for drops in this part of the campus.
  function mask(f,w,lo,hi,y){
    const fl=n=>n.toFixed(5)
    return `p=mat2(${[cos(f.a),sin(f.a),-sin(f.a),cos(f.a)].map(fl)})*(world.xz-vec2(${fl(f.x)},${fl(f.z)}));
      if(abs(p.x)<${fl(w)}&&p.y>${fl(lo)}&&p.y<${fl(hi)}&&world.y<${fl(y)})strength=0.;`
  }
  const rainMask=`
    if(world.x< -520.&&world.x> -716.&&world.z> -205.&&world.z<5.){
      vec2 p=world.xz-vec2(${centre[0]}.,${centre[1]}.);
      if(length(p)<${radius}.&&p.y>0.&&p.x>p.y*${Math.tan(start)}&&p.x<p.y*${Math.tan(end)}&&world.y<${base+7.96})strength=0.;
      ${houses.map(h=>mask(h,4.8,-h.length,0,h.y+3.69)).join('\n')}
      ${wings.map(w=>mask(w,radius/2,0,depth,base+6.23)).join('\n')}
    }`
  return {parkSpot,glassSpot,front,wings,houses,depth,paths,grade,build,reserved,floorAt,rainMask}
})()
