// Wancui Garden. The parcel fixes the general alignment. Local +z runs
// through the moon gate towards the bend in the lakeside path.
const wancui=(()=>{
  const X=536,Z=540,A=-2.365,c=cos(A),s=sin(A),Y=ground(X,Z)+.23
  const at=(u,v)=>[X+c*u+s*v,Z-s*u+c*v]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const point=(u,h,v)=>{const [x,z]=at(u,v);return [x,Y+h,z]}
  const spot={key:'wancui',name:'晚翠园',type:'gate',area:'泽湖畔 · 戏曲传习',mapOffset:[-39,-113],
    text:'穿过月亮门，绕过照壁，在枇杷树下看「古色今香」戏台。沿两侧回廊走近花窗。',
    at:point(0,1.9,-1),eye:point(17,24,43),pin:point(0,8,-11),
    portrait:[point(0,2,0),point(5,34,40)],foot:[...at(0,25.4),A],look:-.055}
  const red=0x66312a,wood=0x472824,gold=0xe2b46b,wall=0xefe9db,slate=0x52575b,ink=0x34393c
  const gate=17,stage=-9
  const tile=(x,y,z,w,h,d,col=wall)=>box(col,x,Y+y,z,w,h,d,0,stoneFinish)
  const bar=(x,y,z,w,h,d,col=red)=>box(col,x,Y+y,z,w,h,d)
  function floorAt(x,z,y){
    if(abs(x-X)>31||abs(z-Z)>31)return y
    const [u,v]=local(x,z),l=abs(u)
    if(l<2.65&&v>gate&&v<33)return max(y,mix(Y,Y-.08,(v-gate)/16))
    if(l>17.15||abs(v)>17.24)return y
    if(l<5.44&&v<stage+1.8)return Y+.86*clamp((stage+1.8-v)/1.8)
    if(l<6.12&&v<stage)return Y+.86
    if(v< -12.15||l>12.92&&v<12.95)return Y+.145
    return Y
  }
  // One indexed tile mesh for the whole garden. The eaves curl up towards
  // the corners, and each rounded tile roll follows the bend to the ridge.
  const vertices=[],colors=[],faces=[]
  function roofRun(x,v,h,w,d,rise,lift=.17){
    const n=Math.round(w/.208),cols=n*4,rows=6
    const edge=(t,k,side)=>[x+w*(t-.5),Y+h+rise*(1-k)**1.56+lift*k**2*pow(abs(2*t-1),4),v+side*k*d/2]
    for(const side of sides){
      const start=vertices.length/3
      for(let j=0;j<=rows;j++){
        for(let i=0;i<=cols;i++){
          const p=edge(i/cols,j/rows,side)
          const [u,z]=world(p[0],p[2]),roll=[.046,.011,0,.011][i%4]
          vertices.push(u,p[1]+roll,z)
          const col=rgb(i%4?0x59616a:0x849097).multiplyScalar(.91+.12*sin(i*3.2+j))
          colors.push(col.r,col.g,col.b)
          if(!i||!j)continue
          const a=start+j*(cols+1)+i,b=a-cols-1
          if(side>0)faces.push(a-1,a,b,b,b-1,a-1)
          else faces.push(a,a-1,b,b,a-1,b-1)
        }
      }
      for(let i=0;i<n;i++){
        const p=edge(i/n,1,side),q=edge((i+1)/n,1,side)
        beam(ink,[p[0],p[1]-.07,p[2]],[q[0],q[1]-.07,q[2]],.15,.15)
        if(i%2===0){
          const [u,y,z]=edge((i+.5)/n,1,side)
          part('post',slate,u,y-.04,z,.082,.2,.082,0,matte,PI/2)
        }
      }
      for(const t of [0,1]){
        for(let i=0;i<rows;i++)beam(slate,edge(t,i/rows,side),edge(t,(i+1)/rows,side),.17,.16)
      }
    }
    bar(x,h+rise+.082,v,w+.16,.166,.25,ink)
    for(const side of sides){
      const a=x+w*.5*side
      beam(slate,[a-side*.43,Y+h+rise+.11,v],[a+side*.16,Y+h+rise+.18+lift*.33,v],.135)
    }
  }
  function finishRoof(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(faces);g.computeVertexNormals()
    const m=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
    m.castShadow=m.receiveShadow=true
    scene.add(m)
    vertices.length=colors.length=faces.length=0
  }
  // Real openings in plaster rather than opaque wall panels behind the lattice.
  function piercedWall(z,w,h,windows,moon=false){
    const outline=new T.Shape()
    outline.moveTo(-w/2,-.44);outline.lineTo(-w/2,h)
    if(moon)for(const [x,y] of [[-2,h],[-2,h+.28],[2,h+.28],[2,h]])outline.lineTo(x,y)
    outline.lineTo(w/2,h);outline.lineTo(w/2,-.44);outline.closePath()
    for(const x of windows){
      const hole=new T.Path(),ring=[]
      for(let k=0;k<8;k++){
        const a=PI/8+k*PI/4
        const u=x+1.14*cos(a),y=1.87+.94*sin(a)
        ring.push([u,Y+y,z]);if(k)hole.lineTo(u,y);else hole.moveTo(u,y)
      }
      hole.closePath();outline.holes.push(hole)
      for(let k=0;k<8;k++)beam(wood,ring[k],ring[(k+1)%8],.115,.41)
      // Rhombus lattice clipped to the eight-sided inner frame.
      for(const side of sides)for(let i=-3;i<=3;i++){
        const b=i*.49,end=min(1.05,1.05+b),begin=max(-1.05,-1.05+b)
        const a=max(begin,(b-1.48)*.5),c=min(end,(b+1.48)*.5)
        beam(red,[x+a,Y+1.87+side*(a-b)*.823,z],[x+c,Y+1.87+side*(c-b)*.823,z],.039)
      }
    }
    if(moon){
      const hole=new T.Path();hole.absarc(0,1.48,1.81,0,TAU,false);outline.holes.push(hole)
      forms.moonTrim=new T.TorusGeometry(1.89,.105,9,88)
      for(const side of sides)part('moonTrim',slate,0,Y+1.48,z+side*.187,1,1,1)
    }
    const g=new T.ExtrudeGeometry(outline,{depth:.32,bevelEnabled:false,curveSegments:52})
    const m=new T.Mesh(g,matteWall)
    const [x,v]=world(0,z-.16)
    m.position.set(x,Y,v);m.rotation.y=angle;m.castShadow=m.receiveShadow=true;scene.add(m)
    const cut=moon?1.79:0
    for(const side of sides){
      const span=w/2-cut,x=side*(cut+span/2)
      tile(x,.22,z,span,.44,.41,slate)
      tile(x,.47,z,span,.072,.47,0x97958a)
      mark(x,z,span,.36)
    }
  }
  const matteWall=new T.MeshLambertMaterial({color:wall})
  function board(text,x,y,z,w,h){
    bar(x,y,z,w,h,.13,wood)
    for(const k of sides){
      bar(x,y+k*(h/2-.058),z+.07,w-.086,.027,.023,gold)
      bar(x+k*(w/2-.057),y,z+.07,.027,h-.096,.025,gold)
    }
    sign('  '+text+'  ',x,Y+y,z+.079,w*.85*(1+4/text.length),h*.92,'#ffda8e','serif',1024)
  }
  function entrance(){
    piercedWall(gate,34,3.21,[-12.6,-7.2,-4.2,4.2,7.2,12.6],true)
    for(const d of sides){
      roofRun(d*9.98,gate,3.19,14.3,.91,.24,.06)
      tile(d*3.05,2.02,gate,.49,4.04,.53)
      tile(d*3.05,.36,gate,.62,.72,.62,slate)
    }
    tile(0,3.78,gate,6.1,.89,.34)
    roofRun(0,gate,4.16,7.36,1.64,.59,.24)
    board('晚翠园',0,3.827,gate+.25,2.17,.684)
    for(const d of sides){
      hangingLantern(d*2.64,Y+2.98,gate+.61,.79)
      warmPool(d*2.27,Y,gate+.96,4.4)
    }
    const z=11
    mark(0,z,4.72,.86)
    tile(0,1.4,z,4.45,2.68,.45)
    tile(0,.24,z,4.86,.5,.92,slate)
    tile(0,.53,z,4.74,.12,.66,0xa59c87)
    for(const d of sides)tile(d*2.18,1.69,z,.22,2.3,.57,slate)
    roofRun(0,z,2.77,5.34,1.12,.47,.13)
    const words=['大哉东陆','为国之珍','群英济美','文质彬彬']
    for(let i=0;i<4;i++){
      sign('  '+words[i]+'  ',0,Y+2.27-i*.413,z+.233,3.76,.472,'#463b30','serif',768)
    }
    // A framed relief of distant hills on the reverse, an interpretive detail.
    frame(0,z,PI,()=>{
      tile(0,1.64,.24,4.05,1.959,.06,ink)
      for(let i=0;i<3;i++)for(let j=0;j<34;j++){
        const p=t=>[-1.91+t*3.82,Y+1.76-i*.31+.15*sin(t*12+2*i)+.22*cos(t*19+i)+.062*sin(t*64),.29]
        beam(0xc5bbaa,p(j/34),p((j+1)/34),.019)
      }
      part('disk',gold,-1.12,Y+2.18,.29,.173,.038,.173,0,matte,PI/2)
    })
  }
  function pillar(x,v,h,r,foot=0){
    post(wood,x,Y+(foot+h)/2,v,r,h-foot)
    post(0x9a9181,x,Y+foot+.212,v,r*1.56,.43)
    post(slate,x,Y+foot+.084,v,r*1.78,.17)
    for(const y of [foot+.43,h-.57,h-.18])post(0x9d643e,x,Y+y,v,r*1.12,.067)
    for(let j=0;j<3;j++){
      bar(x,h-.45+j*.153,v,r*(2.39+j*1.89),.163,r*2.86,j===1?0x854630:wood)
      bar(x,h-.37+j*.138,v,.194,.134,r*(3.4+2.15*j))
    }
    for(const d of sides)beam(wood,[x,Y+h-.93,v],[x+d*.83,Y+h-.249,v],.109,.15)
    mark(x,v,r*2.3,r*2.3)
  }
  function gallery(length,count){
    const w=length/count,centers=Array.from({length:count},(_,i)=>(i+.5)*w-length/2)
    piercedWall(-2,length,3.44,centers)
    cutBlock(0xcfc7b9,0,Y-.068,0,length,.426,4.15)
    bar(0,3.37,1.54,length,.284,.26,wood)
    bar(0,3.37,-1.72,length,.28,.21,wood)
    roofRun(0,0,3.52,length+.49,5.21,1.18,.23)
    for(let j=0;j<=count;j++)pillar(j*w-length/2,1.54,3.4,.135,.145)
    for(const [i,x] of centers.entries()){
      bar(x,3.13,.01,.151,.224,4.86,wood)
      if(i%2===0){
        hangingLantern(x,Y+2.545,1.48,.665)
        warmPool(x,Y+.15,1.44,4.41)
      }
      // Leave alternating bays open from court to gallery.
      if(i%2){
        bar(x,.64,1.54,w-.22,.115,.45)
        bar(x,1.11,1.54,w-.22,.092,.105)
        for(let j=1;j<12;j++)bar(x+(j/12-.5)*w,.89,1.54,.065,.48,.065)
        mark(x,1.54,w-.18,.353)
      }
    }
  }
  function opera(){
    tile(0,.324,-13,12.35,1.065,8,0x918575)
    cutBlock(0xe2d8c8,0,Y+.763,-13,12.43,.194,8.181)
    for(let j=0;j<5;j++)cutBlock(0xd9cebb,0,Y+.172*j+.086,stage+(4.5-j)*.36,10.88,.172,.39)
    tile(0,3.01,-16.86,12.26,4.62,.39);mark(0,-16.86,12.26,.39)
    for(const s of sides){
      tile(s*5.94,3.07,-13.77,.29,4.46,6.3)
      mark(s*5.94,-13.14,.29,7.56)
      mark(s*5.86,-9,.58,.139)
      for(const z of [-9.68,-14.81])pillar(s*5.01,z,5.34,.24,.86)
      for(const x of [4.99,5.89])bar(x*s,5.15,-12.85,.31,.3,8.52)
      bar(s*4.99,2.996,-9.405,.307,2.89,.083,0x823626)
      for(const d of sides)bar(s*4.99+d*.138,2.996,-9.356,.018,2.87,.012,gold)
      hangingLantern(s*4.136,Y+4.08,-9.52,.806)
      warmPool(s*4.136,Y+.86,-10,6)
    }
    for(const z of [-9.68,-12.51,-15.1])bar(0,5.18,z,12.93,.28,.31,wood)
    roofRun(0,-12.83,5.34,14.15,10.16,2.63,1.099)
    bar(0,4.94,-9.644,11.43,.495,.296,wood)
    for(const h of [4.786,5.072])bar(0,h,-9.48,10.91,.039,.043,gold)
    for(let i=0;i<27;i++)bar((i-13)*.39,5.34,-8.93,.14,.131,1.991,wood)
    board('古色今香',0,4.754,-9.284,3.645,.908)
    for(const side of sides)for(let j=0;j<4;j++){
      const x=side*(1.99+j*.81)
      bar(x,4.578,-9.671,.69,.153,.211,wood)
      part('box',gold,x,Y+4.615,-9.535,.156,.156,.044,0,matte,0,PI/4)
    }
  }
  function build(){
    const parcel=mapSolids.findIndex(b=>b.name===spot.name)
    if(parcel>=0)mapSolids.splice(parcel,1)
    frame(X,Z,A,()=>{
      cutBlock(0xc5baaa,0,Y-.36,0,34.24,.72,34.22)
      cutBlock(0xcabfac,0,Y-.327,25.012,5.3,.56,16.1,.005)
      for(const d of sides){
        bar(d*5.13,.006,2.16,.185,.021,18.31,slate)
        part('box',slate,d*2.47,-.025+Y,24.44,.17,.015,14.4,0,matte,.005)
        for(const z of [-3.78,6.59]){
          const x=d*8.42
          tile(x,.12,z,3.25,.24,3.25,slate)
          tile(x,.26,z,3.38,.095,3.38,0xaba392)
          tile(x,.31,z,2.99,.055,2.99,0x67583c)
          tree(x,z,z>0?6.23:5.64,'elm',Y+.33)
          for(let i=0;i<6;i++)hedge(x+1.08*sin(i*PI/3),Y+.326,z+1.08*cos(i*PI/3),.62)
          mark(x,z,3.35,3.35)
        }
        frame(d*15,-2, -d*PI/2,()=>gallery(30,8))
        frame(d*9.53,-15,0,()=>gallery(6.94,2))
        tile(d*17,1.581,15,.34,3.27,4.12);mark(d*17,15,.34,4.12)
        frame(d*17,15,PI/2,()=>roofRun(0,0,3.22,4.27,.91,.29))
      }
      entrance();opera()
    })
    finishRoof()
  }
  return {at,local,spot,build,floorAt,angle:A}
})()
