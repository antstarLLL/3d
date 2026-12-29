// Yunshan summit. Local +z faces the entrance. Dimensions apart from the
// 10 m dome and 1 m aperture are estimates from the roof plan and YNU photos.
const observatory=(()=>{
  const X=-167.5,Z=-210.1,A=PI+.11,c=cos(A),s=sin(A)
  const worldAt=(u,v)=>[X+c*u+s*v,Z-s*u+c*v]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(z-Z)*c+(x-X)*s]
  const base=ground(X,Z),deck=base+.92,dial=base-.46,centre=34.5,radius=6.15
  const point=(u,h,v)=>{const [x,z]=worldAt(u,v);return [x,base+h,z]}
  const hall={key:'observatory',name:'云大天文台',area:'云山顶',type:'orbit',mapOffset:[-30,-239],
    text:'橙瓦后方是直径十米的白色穹顶。播放日落，看看穹顶开启后的一米望远镜。',
    at:point(0,6,-1),eye:point(25,32,50),pin:point(0,20,-13.8),foot:[...worldAt(.2,27.4),A],look:-.19,
    portrait:[point(0,5,4),point(13,31,58)]}
  const plaza={key:'sundial',name:'太阳历广场',area:'云山顶 · 日晷',type:'day',mapOffset:[-175,96],
    text:'沿石柱间的小径走上晷面。拖动时间条，看中央表柱的影子扫过刻度。图案与时刻为模拟。',
    at:point(0,.48,centre-1),eye:point(-4,13,48),pin:point(0,4,centre),foot:[...worldAt(.55,39.2),A+.115],look:.22,
    portrait:[point(0,.48,centre),point(-3,18,52)]}
  const stone=0xddd3c4,iron=0x354041,copper=0xb88451,clay=0xb86546
  const apron=v=>mix(base+.23,dial,clamp((v-14)/15))
  const foot=ground(...worldAt(0,45))+.12
  const bottom=v=>mix(dial,foot,clamp((v-40.6)/4.4))
  function reserved(x,z){
    if(abs(x-X)>34||abs(z-Z)>52)return false
    const [u,v]=local(x,z)
    return abs(u)<28&&v> -21&&v<13||abs(u)<14&&v>=13&&v<46
  }
  function floorAt(x,z,y){
    if(abs(x-X)>17||abs(z-Z)>48)return y
    const [u,v]=local(x,z),side=abs(u)
    if(v>=6&&v<14&&side<5.6)return mix(deck,base+.23,clamp((v-11)/3))
    if(v>=10&&v<=29&&side<10)return max(y,apron(v))
    if(hypot(u,v-centre)<=radius)return dial
    if(side<2.45&&v>=39.7&&v<45)return bottom(v)
    return y
  }
  function blocked(x,z){
    if(abs(x-X)>17||abs(z-Z)>47)return false
    const [u,v]=local(x,z),side=abs(u)
    // Approach the raised southern rim via the flight from the hill path.
    if(v>centre&&side>2.22&&abs(hypot(u,v-centre)-radius)<.26)return true
    return side>2.22&&side<2.65&&v>40&&v<44.65||abs(side-5.56)<.25&&v>10.9&&v<14.1
  }
  // The graphics beneath the shadow use the same artistic solar path as
  // daylight(). Each quarter hour is projected onto the horizontal paving.
  function dialFace(g,w){
    g.translate(w/2,w/2);g.scale(w/(radius*2),w/(radius*2))
    g.fillStyle='#d7caba';g.fillRect(-radius,-radius,2*radius,2*radius)
    for(let j=-7;j<=6;j++)for(let i=-7;i<=6;i++){
      g.fillStyle=['#ddd2c1','#cfc7b8','#d7cdbf','#dcd1c2','#d8cfc1'][Math.abs(3*i*i+j*17+i*j)%5]
      g.fillRect(i+.006,j+.006,.988,.988)
    }
    function line(r,width,tint){
      g.beginPath();g.arc(0,0,r,0,TAU);g.lineWidth=width;g.strokeStyle=tint;g.stroke()
    }
    const bronze='#865035',ink='#983e23'
    line(radius-.18,.34,'#977969')
    for(const r of [.48,.56,1.04,1.1,3.57,3.65,4.36,4.42,5.72])line(r,.023,bronze)
    g.textAlign='center';g.textBaseline='middle'
    const terms='春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒 立春 雨水 惊蛰'.split(' ')
    for(let i=0;i<24;i++){
      const a=i*PI/12
      g.save();g.rotate(a)
      g.fillStyle=bronze;g.fillRect(4.42,-.009,1.29,.018)
      g.rotate(PI/24);g.translate(5.03,0);g.rotate(-PI/2)
      g.scale(.01,.01);g.font='bold 26px "Noto Serif CJK SC",serif'
      g.fillText(terms[i],0,0)
      g.restore()
    }
    for(let m=510;m<=1050;m+=15){
      const dir=CampusRender.daylight(m).axis
      g.save();g.rotate(Math.atan2(-dir.z,-dir.x)+A)
      const hour=m%60===0
      g.fillStyle=hour?ink:bronze
      g.fillRect(hour?1.1:3.3,-.013,hour?2.47:.27,.026)
      if(hour){
        g.translate(4,0);g.rotate(-PI/2)
        g.scale(.01,.01);g.font='bold 29px Georgia';g.fillText(String(m/60),0,0)
      }
      g.restore()
    }
    g.save();g.scale(.01,.01);g.fillStyle=ink;g.font='bold 38px "Noto Serif CJK SC",serif'
    g.fillText('太 阳 历',0,-233);g.restore()
    for(let i=0;i<16;i++){
      g.rotate(PI/8);g.fillStyle=i%2?'#946037':'#b27a39'
      g.beginPath();g.moveTo(.54,-.094);g.lineTo(1,0);g.lineTo(.54,.094);g.fill()
    }
  }
  function sundial(){
    const size=resources.constrained?1024:2048
    const face=new T.MeshStandardMaterial({map:texture(size,size,dialFace),roughness:.85})
    CampusRender.finishSurface(face,'masonry',1.44,.49)
    const finish=face.onBeforeCompile
    face.onBeforeCompile=(shader,renderer)=>{
      finish(shader,renderer);pathLighting(shader,'dialPoint')
      shader.vertexShader='varying vec3 dialPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',
        'dialPoint=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>')
      shader.fragmentShader='varying vec3 dialPoint;\n'+shader.fragmentShader
    }
    forms.dialFace=new T.CircleGeometry(1,128)
    part('dialFace',0xffffff,0,dial,centre,radius,radius,1,0,face,-PI/2)
    disc(0x997e6f,0,dial-.69,centre,radius,1.36)
    disc(0xe6dac7,0,dial-.116,centre,radius+.017,.12)
    // Carved bands and a low relief scroll on the shafts. All eight
    // uprights share this mesh, including their directional shadow.
    const shaft=forms.calendarPost=new T.CylinderGeometry(.96,1,1,48,96)
    const pos=shaft.attributes.position
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),z=pos.getZ(i),h=pos.getY(i)+.5,t=Math.atan2(x,z)
      const band=cos(12*PI*h)
      const scroll=cos(4*t+1.8*sin(12*PI*h))+cos(24*PI*h-2*t)
      const r=1+.08*smooth(.66,.96,band)+.105*smooth(.24,1.35,scroll)
      pos.setXYZ(i,x*r,h-.5,z*r)
    }
    shaft.computeVertexNormals()
    function pillar(u,v,h,r){
      mark(u,v,.37,.37)
      part('calendarPost',0xbeb6a9,u,dial+h/2,v,r,h,r,0,stoneFinish)
      for(const k of [.06,.15,h-.12,h-.035])disc(stone,u,dial+k,v,r*1.16,.066)
      shade(u,dial-.066,v,1.33,1.33)
    }
    pillar(0,centre,1.57,.144)
    disc(copper,0,dial+1.6,centre,.148,.082)
    for(let i=0;i<8;i++){
      const a=PI/8+i*PI/4
      frame(5.49*sin(a),centre+5.49*cos(a),a+PI,()=>{
        pillar(0,0,3.14,.187)
        // A pair of ears, seated haunches, muzzle and paws on each finial.
        const y=dial+3.14
        const carve=(x,h,z,w,b,d)=>part('ball',0x908779,x,y+h,z,w,b,d,0,stoneFinish)
        carve(0,.19,-.033,.145,.193,.162);carve(0,.36,.028,.13,.14,.114)
        carve(0,.33,.121,.078,.062,.074)
        for(const side of sides){
          carve(side*.073,.457,.006,.049,.086,.049)
          carve(side*.083,.112,.083,.045,.118,.048)
        }
      })
    }
  }
  let shutter
  const slices=96
  function update(night){
    // Roll the shutter back by revealing complete rows of the cylinder.
    // Only change the index range, keeping the same buffers and material.
    const first=Math.round(slices*.61*night)*6
    if(shutter.drawRange.start!==first){
      shutter.setDrawRange(first,slices*6-first)
    }
  }
  function dome(){
    const h=base+13.85,v=-13.8
    const shell=new T.MeshStandardMaterial({color:0xe8e6de,metalness:.32,roughness:.43,side:T.DoubleSide})
    const [x,z]=world(0,v)
    const group=new T.Group();group.position.set(x,h,z);group.rotation.y=A;scene.add(group)
    const skin=geo=>{
      const mesh=new T.Mesh(geo,shell)
      mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
    }
    // Two spherical caps leave an actual 2.3 m opening, with raised panel
    // seams in the aluminium skin and a curved retracting shutter.
    for(const side of sides){
      const cap=new T.SphereGeometry(5,96,112,0,PI,0,Math.acos(.23))
      const p=cap.attributes.position
      for(let j=0;j<p.count;j++){
        if(Math.floor(j/97)%8===0)p.setXYZ(j,p.getX(j)*1.006,p.getY(j)*1.006,p.getZ(j)*1.006)
      }
      cap.computeVertexNormals()
      skin(cap.rotateZ(side*PI/2).rotateX(-PI/2))
      forms.domeRail??=new T.TorusGeometry(4.91,.076,8,64,PI).rotateY(PI/2)
      part('domeRail',0xc0c4c5,side*1.16,h,v,1,1,1,0,casing)
    }
    shutter=new T.CylinderGeometry(5.08,5.08,2.34,slices,1,true,0,PI).rotateZ(PI/2)
    skin(shutter)
    // Bearing track and masonry drum behind the entrance roof.
    for(const [y,r,b,col] of [[-1.12,5.52,.35,stone],[-.72,5.35,.54,0x96999a],[-.35,5.27,.22,iron],[-.13,5.12,.28,0xd3d0ca]])
      part('disk',col,0,h+y,v,r,b,r,0,casing)
    disc(0x282e34,0,h-.053,v,4.94,.088)
    disc(0xaf5c41,0,base+5.6,v,5.18,13.1)
    disc(stone,0,base+.28,v,5.27,1.25)
    for(let i=0;i<24;i++)frame(0,v,i*TAU/24,()=>{
      box(stone,0,base+6,5.16,.14,11.81,.12)
      if(i%3===0)box(iron,0,base+8.83,5.18,.77,1.55,.09)
    })
    footprints.push({x,z,radius:5.3,w:10.6,d:10.6,a:0})
    // Blue fork mount, exposed truss and central secondary mirror.
    const tilt=.76,blue=0x2751a4,black=0x232934
    const tube=(x,y,t)=>[x,h+1.44+t*cos(tilt)-y*sin(tilt),v+t*sin(tilt)+y*cos(tilt)]
    const mount=new T.MeshStandardMaterial({metalness:.24,roughness:.39,envMapIntensity:.75})
    disc(blue,0,h+.24,v,1.08,.51)
    for(const side of sides){
      box(blue,.79*side,h+1.05,v,.28,1.41,.71,0,mount)
      part('disk',black,.78*side,h+1.44,v,.34,.49,.34,0,mount,0,PI/2)
      part('disk',0x9caaba,.99*side,h+1.44,v,.23,.13,.23,0,mount,0,PI/2)
    }
    for(const [t,r,b,col] of [[-.43,.68,1.18,black],[.16,.723,.18,0x454a56],[.26,.5,.033,0x91b2d5],[2.34,.22,.27,black]]){
      part('disk',col,...tube(0,0,t),r,b,r,0,mount,tilt)
    }
    forms.aperture=new T.TorusGeometry(.606,.065,10,48).rotateX(PI/2)
    part('aperture',0x6e7583,...tube(0,0,2.4),1,1,1,0,mount,tilt)
    for(let i=0;i<4;i++){
      const a=i*PI/2
      const end=tube(.61*sin(a),.61*cos(a),2.4)
      beam(black,end,tube(0,0,2.4),.029)
      for(const side of sides){
        const b=a+side*.59
        beam(black,end,tube(.635*sin(b),.635*cos(b),.17),.05)
      }
    }
  }
  function building(){
    forms.astroFan=new T.CircleGeometry(.5,32,0,PI)
    const trim=(u,h,v,w,b,d,col=stone)=>box(col,u,base+h,v,w,b,d,0,stoneFinish)
    const bar=(u,h,v,w,b,d)=>box(iron,u,base+h,v,w,b,d,0,casing)
    function opening(u,v,r,bottom,h,door=false){
      const y=base+bottom+h
      registerPane(u,y-h/2,v,2*r,h)
      part('plane',0xb4c4c9,u,y-h/2,v,2*r,h,1,0,gatePane)
      part('astroFan',0xb4c4c9,u,y,v,2*r,2*r,1,0,gatePane)
      arch(u,y,v+.03,r,.185,.32,stone)
      for(const d of sides)trim(u+d*(r+.091),bottom+h/2,v+.03,.18,h,.32)
      trim(u,bottom-.084,v+.09,2*r+.56,.17,.52)
      bar(u,bottom+h,v+.055,2*r,.09,.098)
      bar(u,bottom+(h+r)/2,v+.047,.062,h+r,.09)
      if(door)for(const d of sides){
        bar(u+d*r*.52,bottom+h/2,v+.056,.084,h,.09)
        bar(u+d*r*.73,bottom+.38,v+.05,r*.55,.063,.08)
        box(copper,u+d*.133,base+bottom+1.1,v+.16,.042,.64,.063,0,casing)
      }
    }
    function wing(u,v,w,d,h){
      mark(u,v,w,d)
      box(clay,u,base+h*.5,v,w,h,d,0,masonry)
      trim(u,.03,v,w+.19,1.92,d+.19,0xc4bbaa)
      for(const [dh,b,o] of [[-.57,.21,.25],[-.26,.46,.48],[.056,.17,.95]])trim(u,h+dh,v,w+o,b,d+o)
      roof(u,base+h+.14,v,w,d,1.97,0xcd7345)
    }
    wing(0,-.5,19,16,6.37)
    for(const d of sides){
      wing(d*16.1,-.61,13.72,13.66,5.68)
      for(let i=0;i<3;i++)opening(d*(11.51+i*4.42),6.29,1.06,1.29,2.21)
      frame(d*22.96,-.61,d*PI/2,()=>{
        for(const u of [-4.32,0,4.32])opening(u,.08,1.05,1.29,2.21)
      })
      frame(d*16.1,-7.44,PI,()=>{
        for(const u of [-4.34,0,4.34])opening(u,.08,.96,1.29,2.21)
      })
      box(clay,d*6.5,base+3.08,8.66,6,6.16,2.44,0,masonry)
      trim(d*6.5,.14,8.66,6.12,1.65,2.62)
      mark(d*6.5,8.66,6,2.44)
      opening(d*6.49,9.96,1.23,1.2,2.63)
      for(const u of [3.76,9.14]){
        trim(d*u,3.18,10,.76,5.33,.61)
        trim(d*u,1.07,10,.95,.32,.79)
        trim(d*u,5.84,10,1.07,.63,.83)
        for(let i=0;i<6;i++)bar(d*u,1.61+i*.73,10.31,.76,.014,.015)
      }
    }
    trim(0,3.64,7.57,7.19,5.6,.19,0xbeb3a2)
    opening(0,7.76,1.68,.937,2.55,true)
    trim(0,6.64,8.86,19.94,1.19,3.37)
    trim(0,7.33,8.86,20.27,.21,3.53)
    trim(0,6.11,8.86,20.17,.18,3.51)
    for(let i=-13;i<=13;i++)trim(i*.714,6.77,10.64,.42,.64,.22)
    trim(0,8,10.14,6.28,1.56,1.35,0xcac5ba)
    sign(' 天文台 ',0,base+8.02,10.831,8.46,1.37,'#252e34')
    for(const d of sides){
      part('disk',0xffedc1,d*2.42,base+5.98,9,.18,.05,.18,0,lightMat)
      warmPool(d*2.42,deck,9.53,4.28)
    }
    dome()
  }
  function forecourt(){
    box(stone,0,base+.17,9.22,11.2,1.5,3.56,0,stoneFinish)
    for(let i=0;i<5;i++){
      const h=mix(deck,base+.23,(i+1)/5)
      box(stone,0,h-.39,11.3+i*.6,11.2,.78,.6,0,stoneFinish)
    }
    for(const d of sides){
      for(let i=0;i<=5;i++){
        const h=mix(deck,base+.23,i/5)
        post(iron,d*5.56,h+.44,11+i*.6,.038,.88)
      }
      for(const h of [.51,.88])beam(iron,[d*5.56,deck+h,11],[d*5.56,base+.23+h,14],.048)
    }
    const slab=(u,v,w,d,h,k,col)=>{
      const slope=Math.atan2(k-h,d)
      part('box',col,u,(h+k)/2-.246,v,w,.49,hypot(d,k-h),0,stoneFinish,-slope)
    }
    slab(0,12,20,4,apron(10),apron(14),0xc69775)
    slab(0,21.5,20,15,apron(14),apron(29),0xc69069)
    for(const d of sides){
      slab(d*8.6,21.5,2.78,15,apron(14)+.012,apron(29)+.012,0xa36147)
      for(const v of [16,26])lamp(d*8.35,apron(v),v)
      for(let j=0;j<10;j++)hedge(d*(10.78+1.28*j),base-.22,7.59,.71)
      for(let j=0;j<9;j+=2){
        const v=40.6+j*.55,h=bottom(v)
        post(iron,d*2.39,h+.44,v,.045,.91)
      }
      for(const h of [.47,.91])beam(iron,[d*2.39,dial+h,40.6],[d*2.39,foot+h,45],.056)
    }
    // The straight landing meets the round platform across the entire stair.
    box(stone,0,dial-.46,40.15,4.9,.89,.9,0,stoneFinish)
    for(let i=0;i<8;i++){
      const h=bottom(40.6+(i+1)*.55)
      box(stone,0,h-.45,40.875+i*.55,4.9,.9,.55,0,stoneFinish)
    }
    sundial()
  }
  function build(){
    frame(X,Z,A,()=>{building();forecourt()})
  }
  return {hall,plaza,point,worldAt,local,angle:A,base,build,reserved,floorAt,blocked,update}
})()
