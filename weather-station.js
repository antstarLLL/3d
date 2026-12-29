// Scenic placement on the open shelf of Yunshan. The published area is
// known, but the enclosure, gate and instrument positions are illustrative.
const weatherStation=(()=>{
  const X=-90,Z=-179,Y=34.04,D=18,W=635/D
  const at=(u,v)=>[X-u,Z-v]
  const point=(u,h,v)=>[X-u,Y+h,Z-v]
  const spot={key:'weather-station',name:'云山大气观测场',type:'wind',area:'云山 · 模拟场址',mapOffset:[192,-362],
    text:'从围栏缺口走上观测小径，左侧是双探头能见度仪，右侧是自动气象站。场址和仪器布局为估算。',
    at:point(0,2.1,.4),eye:point(-19,13,29),pin:point(5,9.8,-1),
    portrait:[point(1,2.6,.1),point(-11,18,32)],foot:[...at(0,14),PI],look:-.085}
  const reserved=(x,z)=>abs(x-X)<W/2+4&&z>Z-19&&z<Z+13
  const edge=ground(...at(0,17))+.12
  function floorAt(x,z,y){
    if(!reserved(x,z))return y
    const u=abs(x-X),v=Z-z
    if(u<1.15&&v>=9&&v<=17)return mix(Y+.045,edge,(v-9)/8)
    if(u>W/2||abs(v)>9)return y
    return u<1.15||abs(v-.6)<.78?Y+.045:Y
  }
  const white=0xeeeade,steel=0x8c999c,ink=0x303d40,green=0x486654,blue=0x284869
  const bar=(col,x,y,z,w,h,d)=>box(col,x,Y+y,z,w,h,d)
  const pole=(col,x,y,z,r,h)=>post(col,x,Y+y,z,r,h)
  function plinth(x,z,w,d){
    box(0xbcb6a6,x,Y+.085,z,w,.17,d,0,stoneFinish)
    mark(x,z,w,d)
  }
  function fence(length){
    const n=Math.ceil(length/2.5)
    mark(0,0,length,.1)
    for(let i=0;i<=n;i++){
      const x=length*(i/n-.5)
      bar(white,x,.49,0,.119,1.74,.119)
      bar(green,x,1.39,0,.145,.066,.145)
    }
    for(const y of [.24,1.23])bar(white,0,y,0,length,.071,.066)
    for(let i=0;i<n*9;i++)bar(white,length*((i+.5)/(n*9)-.5),.74,0,.034,1.05,.046)
  }
  function shelter(x,z){
    plinth(x,z,1.74,1.48)
    for(const i of sides)for(const j of sides)bar(white,x+i*.48,1.11,z+j*.4,.075,1.96,.075)
    bar(0x657273,x,1.57,z,.93,.83,.74)
    for(let i=0;i<12;i++)bar(white,x,1.19+i*.076,z,1.13,.052,.98)
    bar(white,x,2.09,z,1.32,.106,1.17)
    bar(white,x,2.24,z,1.42,.095,1.25)
    bar(ink,x,1.59,z+.502,.038,.87,.047)
    bar(steel,x+.22,1.57,z+.528,.12,.063,.084)
  }
  // Opposing hoods on the curved arms of a forward scatter sensor.
  function visibility(){
    plinth(-4.1,3.74,1.09,1.09)
    pole(white,-4.1,1.66,3.74,.092,3.3)
    for(const d of sides){
      let p=[-4.1,Y+2.68,3.74]
      for(let i=1;i<=7;i++){
        const t=i/7,q=[-4.1+d*1.03*t,Y+2.68+.44*sin(t*2.16),3.74]
        beam(white,p,q,.079);p=q
      }
      const q=[p[0]-.19*d,p[1]-.26,p[2]]
      beam(white,p,q,.34,.34)
      beam(ink,q,[q[0]-.17*d,q[1]-.24,q[2]],.28,.28)
      for(const [l,r,col] of [[.30,.136,steel],[.323,.111,ink],[.336,.07,blue]]){
        part('post',col,q[0]-.578*l*d,q[1]-.816*l,q[2],r,.024,r,0,casing,0,-d*.617)
      }
      for(const side of sides)bar(steel,p[0]-.091*d,2.934+side*.056,p[2]+.175,.038,.038,.019)
    }
    for(const h of [.42,1.86,2.68])pole(steel,-4.1,h,3.74,.111,.091)
    bar(steel,-4.1,1.4,3.91,.47,.69,.21)
    bar(white,-4.1,1.4,3.97,.43,.65,.11)
    bar(blue,-4.1,1.5,4.033,.32,.096,.02)
    for(const d of sides){
      for(const k of sides)pole(steel,-4.1+d*.18,1.4+k*.285,4.034,.016,.024)
      pole(ink,-4.1+d*.105,.924,3.96,.018,.33)
    }
    pole(steel,-5,.83,4.3,.023,1.35)
    for(let i=0;i<8;i++)pole(white,-5,1.48+i*.035,4.3,.092,.022)
  }
  // One instanced rotor, three hollow cups and three spokes.
  let rotor
  function anemometer(){
    const cup=new T.SphereGeometry(.143,14,8,0,PI)
    const n=new T.Object3D(),mat=new T.MeshLambertMaterial({color:ink,side:T.DoubleSide})
    rotor=new T.Group()
    const cups=new T.InstancedMesh(cup,mat,3)
    const arms=new T.InstancedMesh(new T.BoxGeometry(.49,.026,.026),mat,3)
    for(let i=0;i<3;i++){
      const a=i*TAU/3
      n.rotation.y=a
      n.position.set(.48*cos(a),0,-.48*sin(a));n.updateMatrix();cups.setMatrixAt(i,n.matrix)
      n.position.multiplyScalar(.5);n.updateMatrix();arms.setMatrixAt(i,n.matrix)
    }
    rotor.add(cups,arms);rotor.position.set(...point(4.5,8.13,-1.84))
    scene.add(rotor)
  }
  function mast(){
    const x=5.5,z=-1.84
    plinth(x,z,1.74,1.74)
    pole(white,x,3.92,z,.102,7.77)
    for(let i=0;i<4;i++)pole(0xbc4c32,x,4+i,z,.109,.45)
    bar(steel,x,7.51,z,2.3,.1,.11)
    for(const d of sides){
      pole(white,x+d,7.84,z,.056,.72)
      beam(steel,[x,Y+6.82,z],[x+d,Y+7.5,z],.047)
    }
    bar(ink,x+1,8.15,z,.94,.048,.05)
    bar(ink,x+1.39,8.15,z,.26,.27,.045)
    anemometer()
    bar(white,x,1.44,z+.25,.81,1.11,.41)
    bar(steel,x,1.44,z+.467,.72,1.02,.032)
    bar(white,x,1.44,z+.491,.67,.96,.027)
    bar(blue,x,1.61,z+.516,.43,.15,.034)
    frame(x,z+.53,0,()=>{
      const a=.48
      part('box',white,0,Y+2.78,0,1.87,.095,1.09,0,matte,a)
      for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
        const v=j*.202
        part('box',blue,i*.256,Y+2.78+.056*cos(a)-v*sin(a),.056*sin(a)+v*cos(a),.248,.024,.19,0,casing,a)
      }
    })
    for(const d of sides){
      beam(steel,[x,Y+5.72,z],[x+d*3.52,Y+.16,z-3.51],.018)
      plinth(x+d*3.52,z-3.51,.37,.37)
    }
  }
  function equipment(){
    // Radiation table with paired glass domes and a separate rain gauge.
    plinth(4.21,4.28,2.4,1.52)
    for(const i of sides){
      pole(steel,4.21+i*.74,.73,4.28,.05,1.23)
      pole(ink,4.21+i*.57,1.5,4.28,.124,.29)
      pole(white,4.21+i*.57,1.62,4.28,.31,.05)
      part('crown',0x7b9bb0,4.21+i*.57,Y+1.67,4.28,.129,.131,.129,0,casing)
    }
    bar(white,4.21,1.32,4.28,2.24,.074,.8)
    plinth(8.42,4.14,1.04,1.04)
    disc(white,8.42,Y+.81,4.14,.29,1.29)
    disc(steel,8.42,Y+1.47,4.14,.32,.09)
    disc(ink,8.42,Y+1.519,4.14,.292,.013)
    plinth(-12,-4.51,7.7,5.62)
    bar(0xd7d8cf,-12,1.85,-4.51,7.31,3.38,5.26)
    bar(0x8b9ca4,-12,3.62,-4.51,7.68,.22,5.53)
    for(let i=0;i<7;i++)bar(steel,-15.48+1.16*i,1.85,-1.86,.072,3.38,.084)
    bar(green,-11.42,1.38,-1.82,1.07,2.49,.14)
    bar(white,-11.14,1.29,-1.72,.22,.051,.07)
    for(const x of [-14.3,-9.61]){
      windowPane(x,Y+1.95,-1.82,1.53,1.4,1)
      pole(steel,x,4.14,-4.4,.083,1.24)
      pole(white,x,4.71,-4.4,.23,.099)
    }
    shelter(-5,-3.67);shelter(11,3.92)
    visibility();mast()
  }
  function build(){
    frame(X,Z,PI,()=>{
      box(0x829455,0,Y-.51,0,W,1.02,D,0,stoneFinish)
      cutBlock(0xc4bdad,0,Y-.04,0,2.3,.17,18)
      cutBlock(0xc4bdad,0,Y-.044,.6,W,.17,1.56)
      cutBlock(0xc4bdad,0,(Y+.045+edge)*.5-.16,13,2.3,.32,8.04,Math.atan2(Y+.045-edge,8))
      for(const d of sides){
        frame(d*W/2,0,PI/2,()=>fence(D))
        frame(d*(W/4+.66),9,0,()=>fence(W/2-1.32))
      }
      frame(0,-9,0,()=>fence(W))
      bar(green,-3.16,1.07,9.12,3.3,.83,.12)
      sign('云山大气观测场',-3.16,Y+1.09,9.195,2.93,.51,'#fff5d7')
      equipment()
    })
  }
  function update(camera,t){
    rotor.visible=rotor.position.distanceToSquared(camera.position)<110*110
    if(rotor.visible)rotor.rotation.y=t*3.48+.7*sin(t*1.32)
  }
  const near=position=>rotor.position.distanceToSquared(position)<45*45
  return {at,spot,build,reserved,floorAt,update,near}
})()
