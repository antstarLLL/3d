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
  const gate=17,stage=-9,stageRun=2.3
  const tile=(x,y,z,w,h,d,col=wall)=>box(col,x,Y+y,z,w,h,d,0,stoneFinish)
  const bar=(x,y,z,w,h,d,col=red)=>box(col,x,Y+y,z,w,h,d)
  function floorAt(x,z,y){
    if(abs(x-X)>31||abs(z-Z)>31)return y
    const [u,v]=local(x,z),l=abs(u)
    if(l<2.65&&v>gate&&v<33)return max(y,mix(Y,Y-.08,(v-gate)/16))
    if(l>17.15||abs(v)>17.24)return y
    if(l<5.44&&v<stage+stageRun)return Y+.86*clamp((stage+stageRun-v)/stageRun)
    if(l<6.12&&v<stage)return Y+.86
    if(v< -12.15||l>12.92&&v<12.95)return Y+.145
    return Y
  }
  // One indexed tile mesh for the whole garden. The eaves curl up towards
  // the corners, and each rounded tile roll follows the bend to the ridge.
  const vertices=[],colors=[],faces=[]
  function roofRun(x,v,h,w,d,rise,lift=.17,stageRoof=false){
    const n=Math.round(w/.208),cols=n*4,rows=6
    const centerEnd=.67,wingStart=.69
    const edge=(t,k,side)=>{
      const end=abs(2*t-1),corner=end**4
      // The stage's raised central ridge blends into the same row of eave tiles.
      const crest=stageRoof ? .66*clamp((2*wingStart-1-end)/(2*(wingStart-centerEnd))) : 0
      const overhang=stageRoof ? .46*corner : 0
      return [x+w*(t-.5),Y+h+(rise+crest)*(1-k)**1.56+lift*k**2*corner,v+side*k*(d/2+overhang)]
    }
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
    if(stageRoof){
      const ridge=[0,1-wingStart,1-centerEnd,centerEnd,wingStart,1]
      const crown=t=>{const [u,y,z]=edge(t,0,1);return [u,y+.08,z]}
      for(let i=1;i<ridge.length;i++)beam(ink,crown(ridge[i-1]),crown(ridge[i]),.25,.166)
    }else bar(x,h+rise+.082,v,w+.16,.166,.25,ink)
    for(const side of sides){
      const a=x+w*.5*side
      beam(slate,[a-side*.43,Y+h+rise+.11,v],[a+side*.16,Y+h+rise+.18+lift*.33,v],.135)
      if(stageRoof){
        const u=x+(centerEnd-.5)*w*side
        for(const face of sides)beam(slate,[u,Y+h+rise+.84,v],[u,Y+h+.37,v+face*d*.445],.135,.16)
        part('cone',slate,u,Y+h+rise+.89,v,.21,.37,.21)
      }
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
    // Identical sill heights keep the triangulator from making hairline
    // faces between openings that collapse to zero area in GPU precision.
    const a=cos(PI/8),b=sin(PI/8)
    const roundWindow=[[a,b],[b,a],[-b,a],[-a,b],[-a,-b],[-b,-a],[b,-a],[a,-b]]
    const clippedWindow=[[.75,1],[-.75,1],[-1,.62],[-1,-.62],[-.75,-1],[.75,-1],[1,-.62],[1,.62]]
    const profile=moon?roundWindow:clippedWindow,halfWidth=moon?1.14:1.06,halfHeight=moon?.94:.63
    for(const x of windows){
      const hole=new T.Path(),ring=[]
      for(const [k,[p,q]] of profile.entries()){
        const u=x+halfWidth*p,y=1.87+halfHeight*q
        ring.push([u,Y+y,z]);if(k)hole.lineTo(u,y);else hole.moveTo(u,y)
      }
      hole.closePath();outline.holes.push(hole)
      const jamb=moon?wood:ink
      for(let k=0;k<8;k++)beam(jamb,ring[k],ring[(k+1)%8],.115,.41)
      // Clip the diagonal bars against the opening profile in normalized coordinates.
      for(const side of sides)for(let i=-3;i<=3;i++){
        const offset=i*.42,ends=[]
        for(let k=0;k<profile.length;k++){
          const [ax,ay]=profile[k],[bx,by]=profile[(k+1)%profile.length]
          const a=ay-side*ax-offset,b=by-side*bx-offset
          if((a>=0)===(b>=0))continue
          const t=a/(a-b)
          ends.push([x+halfWidth*mix(ax,bx,t),Y+1.87+halfHeight*mix(ay,by,t),z])
        }
        if(ends.length===2)beam(moon?red:jamb,ends[0],ends[1],.035)
      }
    }
    if(moon){
      // Close at the exact first vertex. Evaluating sin(2π) again leaves
      // coincident vertices when the finished extrusion is stored as floats.
      const ring=Array.from({length:104},(_,i)=>{
        const t=TAU*i/104
        return new T.Vector2(1.81*cos(t),1.48+1.81*sin(t))
      })
      outline.holes.push(new T.Path(ring))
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
  // A schematic engraving follows the photographed black stone panels of Xixiangji.
  function screenEngraving(){
    const size=resources.constrained?1024:2048
    const map=texture(size,size/4,(g,w,h)=>{
      g.scale(w/400,h/110)
      const dark='#262829',chalk='#ded9c9'
      g.fillStyle=dark;g.fillRect(0,0,400,110)
      g.lineJoin=g.lineCap='round'
      const draw=(d,width=.36,tone=chalk,fill=false)=>{
        const path=new Path2D(d)
        if(fill){g.fillStyle=dark;g.fill(path)}
        g.lineWidth=width;g.strokeStyle=tone;g.stroke(path)
      }
      // Irregular cloud-like clusters of pine needles at the outer edges.
      function pine(x,y,r){
        g.save();g.translate(x,y);g.scale(r,r)
        draw('M-10 85 Q9 61 -4 31 Q-6 20 -2 1 L2 0 Q0 21 7 41 C12 55 3 78 23 88 M-4 32 Q15 22 18 6 M4 44 Q-16 29 -15 14',.64)
        for(let j=0;j<9;j++)draw('M'+(j-5)+' 85 q10 -24 4 -44 t-2 -39',.21)
        for(let i=0;i<61;i++){
          const dx=sin(i*2.41)*sqrt(i)*4.7,dy=cos(i*2.41)*sqrt(i)*2.8
          g.save();g.translate(dx,dy)
          for(let j=-6;j<=6;j++){
            const a=j*.23+i*.57,l=3.1+1.6*sin(i+j*3)
            draw('M0 0 q'+(sin(a)*l)+' '+(-cos(a)*l)+' '+(sin(a+.3)*l*1.44)+' '+(-cos(a+.3)*l*1.34),.27)
          }
          g.restore()
        }
        g.restore()
      }
      pine(14,17,1.07);pine(392,8,1.08);pine(324,30,.51)
      // Robes, turned profiles and trailing ribbons at several depths.
      function figure(x,y,scale,dir){
        g.save();g.translate(x,y);g.scale(dir*scale,scale)
        draw('M-3 -35 C-9 -37 -6 -44 -3 -45 Q-7 -49 -2 -50 Q2 -51 2 -47 Q6 -46 5 -42 L6 -40 L5 -40 Q5 -36 2 -36 L1 -33 Q12 -29 11 -24 Q16 -26 17 -21 Q11 -10 7 -12 L12 -3 Q15 -1 20 -2 Q16 2 5 0 C-8 3 -11 -2 -18 0 Q-13 -5 -10 -21 Q-11 -30 -3 -35Z',.55,chalk,true)
        draw('M-3 -35 Q-1 -40 0 -43 L5 -43 M3 -41 l1 .2 M-6 -43 l9 -4 M-6 -41 l8 -4 M-5 -39 l6 -4 M-4 -35 L2 -31 L4 -32 M-7 -32 L3 -25 M-2 -34 L5 -27 M-9 -25 Q-3 -32 7 -23 L13 -25 M-8 -24 C-8 -9 9 -13 14 -22 M-8 -27 Q-3 -15 12 -21 M-10 -17 Q0 -13 6 -16 M-10 -19 Q-2 -11 7 -14 M-3 -31 Q-18 -17 -7 -6 M-3 -15 Q-4 -5 5 -1 M2 -16 Q4 -4 14 -1 M2 -14 Q8 -3 17 -1')
        for(let k=0;k<8;k++)draw('M'+(-9+k)+' -16 q1 8 '+(k*1.4-5)+' '+(14.1+.65*sin(k)),.21)
        g.restore()
      }
      // Folding screen and bamboo behind the central group.
      for(let j=0;j<4;j++){
        const x=119+25*j,dy=j%2?8:-8
        g.save();g.translate(x,17-dy/2);g.transform(1,-dy/25,0,1,0,0)
        draw('M0 0 H25 V77 H0Z M1 1 H24 V76 H1Z',.34)
        for(let i=0;i<3;i++){
          const u=4+i*6+j
          draw('M'+u+' 74 q-6 -36 3 -64')
          for(let k=0;k<15;k++){
            const d=sin(i*7+k*4+j)*8,b=14+k*3
            draw('M'+(u-1)+' '+b+' q'+d+' -2 '+d+' -7 q0 4 '+(-d)+' 7',.25)
          }
        }
        g.restore()
      }
      draw('M18 73 H59 M17 75 H59 M20 77 H59 M25 78 L18 89 M33 79 L26 89 M39 79 L32 89 M45 79 L38 89 M51 79 L44 89')
      for(const [x,y] of [[246,80],[331,63]]){
        g.save();g.translate(x,y)
        draw('M0 0 H51 V3 H0Z M2 4 H49 M5 4 L3 22 H6 L9 7 H42 L45 22 H47 L46 4 M2 -2 H38 Q35 -5 6 -4 Z M8 -6 H40 L44 -9 H15Z',.47)
        for(let i=0;i<9;i++)draw('M'+(i*4+4)+' 1 h2',.69)
        g.restore()
      }
      draw('M259 73 C270 68 272 76 279 72 Q285 64 290 72 Q307 83 317 76 L316 89 Q288 91 279 76 M272 71 C270 49 307 63 314 54 C282 59 287 28 265 49 C259 55 278 49 271 46',.51)
      for(const pose of [[39,96,1.03,1],[68,104,.82,1],[90,98,.84,1],[99,83,1.04,-1],
        [111,104,.66,-1],[140,100,1.01,1],[162,104,1.17,-1],[231,100,1.24,-1],[358,90,1.26,-1]])figure(...pose)
      for(const x of [61,119,183,248,321]){
        g.fillStyle='#131718';g.fillRect(x,0,1.12,110)
        g.fillStyle='#656459';g.fillRect(x+1.12,0,.31,110)
      }
      draw('M376 90 H390 V104 H376Z M379 92 V99 H381 V93 H387 V96 H383 V102 H389 M386 98 V101 M378 102 H381',1.2,'#c34432')
    })
    const panel=new T.Mesh(new T.PlaneGeometry(4.05,1.10),new T.MeshLambertMaterial({map}))
    const [x,z]=world(0,.284)
    panel.position.set(x,Y+1.65,z);panel.rotation.y=angle;panel.receiveShadow=true
    scene.add(panel)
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
    frame(0,z,PI,()=>{
      tile(0,1.65,.24,4.16,1.21,.072,ink)
      screenEngraving()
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
    for(let j=0;j<5;j++)cutBlock(0xd9cebb,0,Y+.172*j+.086,stage+(4.5-j)*stageRun/5,10.88,.172,stageRun/5+.03)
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
    roofRun(0,-12.83,5.34,14.15,10.16,2.46,1.22,true)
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
