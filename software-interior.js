// Approximate teaching floor. The origin is the centre of the glass doors,
// +z points towards the peach trees. The hall, corridor and rooms share a scene.
const softwareInterior=(()=>{
  const {front,a,landing}=softwareSchool,[ox,oz]=front(0,-6.5),c=cos(a),s=sin(a)
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const plans={
    'software-lobby':{label:'软院大厅',start:[0,-.95,0,.016]},
    'software-class':{label:'软院多媒体教室',start:[-6.65,-12.21,-.015,.094]},
    'software-lab':{label:'软院实验机房',start:[6.81,-12.46,.04,.115]}
  }
  let current=null,room
  const ink='#12454b',gold='#ffda95',paper='#fff8ea'
  function text(g,str,x,y,h,color,width){
    g.fillStyle=color;g.font='bold '+h+'px "Noto Sans CJK SC",sans-serif'
    g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y,width)
  }
  function build(){
    const scene=new T.Scene(),group=new T.Group()
    group.position.set(ox,landing,oz);group.rotation.y=a;scene.add(group)
    const {solid,flat,put,box,plane,rod,obstacle,shadow,panel,finish,clear}=indoorParts(group,3.1)
    const hemi=new T.HemisphereLight(0xf8fcff,0xead4bd,1.9),key=new T.DirectionalLight(0xfff1dd,1.4)
    scene.add(hemi);group.add(key,key.target)
    key.position.set(7,23,-8);key.target.position.z=-12
    key.shadow.mapSize.set(2048,2048)
    Object.assign(key.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:1,far:54})
    key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.012;key.shadow.bias=-.0001
    const white=solid(0xf5f2e9),ivory=solid(0xe2ded2),steel=solid(0x919a9a),iron=solid(0x39454b)
    const black=solid(0x202933),bronze=solid(0xc39656),teal=solid(0x15545b),oak=solid(0xb87a48)
    const lightStrip=flat(0xfff8e0),sides=[-1,1]
    lightStrip.color.multiplyScalar(4)
    const label=(title,sub)=>panel(texture(768,192,(g,w,h)=>{
      g.fillStyle=ink;g.fillRect(0,0,w,h)
      g.fillStyle=gold;g.fillRect(0,0,11,h)
      text(g,title,w/2,sub?67:93,sub?82:104,paper,700)
      if(sub)text(g,sub,w/2,149,32,gold,700)
    }))
    // Draw tile joints, perimeter shading and pools of light into the finish.
    const tile=texture(1664,1536,(g,w,h)=>{
      g.fillStyle='#858780';g.fillRect(0,0,w,h)
      for(let i=0;i<26;i++)for(let j=0;j<24;j++){
        const tone=198+floor(7*sin(i*43+j*99))
        g.fillStyle='rgb('+tone+','+tone+','+(tone-6)+')';g.fillRect(i*64+.6,j*64+.6,63,63)
      }
      g.strokeStyle='#536362';g.lineWidth=9;g.strokeRect(7*64,17*64,12*64,6.6*64)
      g.lineWidth=2;g.strokeRect(7*64+10,17*64+10,12*64-20,6.6*64-20)
      for(const [x,z] of [[0,0],[0,-6],[6,-9.8],[-6,-9.8],[12,-16],[-12,-16],[12,-21],[-12,-21]]){
        const u=(13+x)*64,v=(24+z)*64,r=265,l=g.createRadialGradient(u,v,0,u,v,r)
        l.addColorStop(0,'#fffffbd0');l.addColorStop(1,'#fffffb00')
        g.fillStyle=l;g.fillRect(u-r,v-r,r*2,r*2)
      }
    })
    const tiles=solid(0xffffff,{map:tile,roughness:.35}),daylight={value:1}
    tiles.onBeforeCompile=shader=>{
      shader.uniforms.daylight=daylight
      shader.fragmentShader='uniform float daylight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 ray=normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz);
        mat2 local=mat2(${c},${s},${-s},${c});
        vec2 p=local*(cameraPosition.xz+ray.xz*length(vViewPosition)-vec2(${ox},${oz}));
        vec2 dir=local*ray.xz;
        vec2 ceiling=p+dir*3.85/max(.001,-ray.y);
        vec2 bars=abs(mod(ceiling+vec2(2.,.5),vec2(4.,3.))-vec2(2.,1.5));
        float lobby=1.-smoothstep(7.,8.,-p.y);
        float spill=(1.-smoothstep(2.6,3.,abs(p.x+.31*p.y)))*smoothstep(-5.8,-4.8,p.y)*
          (.36+.64*smoothstep(.02,.14,abs(mod(p.x+.31*p.y+.61,1.22)-.61)));
        float bounce=exp(-.68*dot(bars,bars))*(1.-smoothstep(5.,7.,abs(ceiling.x)));
        float side=smoothstep(8.,13.,abs(p.x))*(1.-lobby);
        outgoingLight+=daylight*(vec3(.36,.27,.19)*spill+vec3(.26,.23,.18)*side);
        outgoingLight+=lobby*bounce*vec3(.22,.2,.18);
        #include <opaque_fragment>`)
    }
    put(forms.plane,tiles,0,0,-12,26,24,1,-PI/2)
    box(ivory,0,4.08,-12,26.2,.16,24.2)
    function wall(x,z,w,d){
      box(white,x,2,z,w,4,d);box(iron,x,.072,z,w+.024,.144,d+.024)
      box(ivory,x,3.85,z,w+.1,.3,d+.1)
      obstacle(x,z,w,d)
      shadow(x,z,w*1.62+.84,d*1.62+.84)
    }
    wall(0,-24,26,.2);wall(0,-17.8,.2,12.4)
    for(const k of sides){
      wall(13*k,-15.9,.2,16.2);wall(7*k,-4,.2,8)
      wall(10*k,-7.9,6,.2);wall(5*k,0,4,.18)
      for(const offset of sides)wall(6.5*k+3.75*offset,-11.6,5.5,.2)
      const door=6.5*k
      box(white,door,3.38,-11.6,2,1.24,.2)
      for(const d of sides)box(iron,door+d,1.4,-11.6,.12,2.8,.28)
      box(iron,door,2.76,-11.6,2.1,.13,.28)
      for(const d of sides)box(steel,door+d*.67,2.648,-11.44,.017,.16,.017)
      box(iron,door,2.36,-11.44,1.76,.45,.09)
      const sign=k>0?label('实 验 机 房','COMPUTER LAB'):label('多媒体教室','LECTURE ROOM')
      plane(sign,door,2.36,-11.38,1.7,.42)
      box(iron,door,2.35,-11.6,1.78,.44,.15)
      plane(label('出 口  ↑','EXIT'),door,2.35,-11.682,1.76,.44,PI)
    }
    const lamps=(x,z,w,d,y)=>{
      box(steel,x,y,z,w,.08,d);box(lightStrip,x,y-.049,z,w*.83,.026,d*.98)
      for(const k of sides)rod(steel,[x,y,z+d*.4*k],[x,4,z+d*.4*k],.008)
    }
    for(let x=-12;x<=12;x+=3)lamps(x,-9.76,1.74,.21,3.81)
    for(const x of [-4,0,4])for(const z of [-2,-5])lamps(x,z,.62,1.28,3.92)
    // Daylight behind translucent glazing. Silhouettes are generated locally.
    const view=panel(texture(768,512,(g,w,h)=>{
      const sky=g.createLinearGradient(0,0,0,h)
      sky.addColorStop(0,'#83b6dc');sky.addColorStop(.53,'#fffbe9');sky.addColorStop(1,'#bac89f')
      g.fillStyle=sky;g.fillRect(0,0,w,h)
      for(let i=0;i<12;i++){
        const x=i*73-23,y=200+70*cos(i*1.56)
        g.fillStyle='#624838aa';g.fillRect(x,y+44,6,310)
        for(let j=0;j<780;j++){
          const u=x+sin(j*7)*cos(j*.62)*106,v=y+sin(j*19)*cos(j*2)*122
          g.fillStyle=['#56845298','#bdcd778f','#2e623883','#f5dcb677'][j%4]
          g.beginPath();g.arc(u,v,9+6*sin(j*15),0,TAU);g.fill()
        }
      }
    }))
    const doorView=courtyardView({ox,oz,landing,a,local,width:6,height:4,resolution:1152,limit:10,prepare:peachWalk.update})
    plane(doorView.material,0,2,-.025,6,4,PI)
    for(let j=-2;j<=2;j++)box(iron,j*1.22,2,-.075,.07,4,.085)
    for(const y of [.07,1,2.25,2.93,3.94])box(y===1?bronze:iron,0,y,-.08,6,.083,.09)
    for(const k of sides)box(bronze,k*.13,1.08,-.17,.04,.63,.043)
    plane(label('出 口  ↑','EXIT'),0,2.59,-.137,1.45,.36,PI)
    const drape=solid(0xffffff,{map:texture(512,128,(g,w,h)=>{
      for(let x=0;x<w;x++){
        const n=195+32*cos(x*.076)+8*sin(x*.152)+6*sin(x*.018)
        g.fillStyle='rgb('+(n+24)+','+(n-14)+','+(n-26)+')';g.fillRect(x,0,1,h)
      }
      g.fillStyle='#71463340';g.fillRect(0,h-5,w,2)
    }),side:T.DoubleSide})
    for(const k of sides){
      for(const z of [-9.75,-13.3,-16.28,-19.26,-22.24]){
        const x=k*12.87
        plane(view,x,2.12,z,2.53,2.65,-k*PI/2)
        box(ivory,x-k*.08,.77,z,.32,.09,2.76)
        for(const j of [-1,0,1])box(iron,x-k*.035,2.12,z+j*1.26,.09,2.71,.052)
        for(const y of [.81,2.84,3.46])box(iron,x-k*.04,y,z,.09,.063,2.57)
        if(z> -11)continue
        box(steel,x-k*.23,3.58,z,.08,.062,2.84)
        for(const d of sides){
          const width=k===1?1.18:.52
          plane(drape,x-k*.24,2.08,z+d*(1.37-width/2),width,2.98,-k*PI/2)
        }
      }
    }
    const greens=[0x214f38,0x3f7443,0x679248].map(col=>solid(col))
    function plant(x,z){
      obstacle(x,z,.52,.52);shadow(x,z,1.7,1.7)
      put(forms.disk,ivory,x,.31,z,.29,.62,.29)
      put(forms.disk,bronze,x,.58,z,.298,.055,.298)
      put(forms.disk,black,x,.62,z,.257,.01,.257)
      for(let j=0;j<39;j++){
        const t=j*2.4,r=.46-j*.01,y=1+j*.022+.09*sin(5*j)
        const u=x+r*cos(t),v=z+r*sin(t)
        rod(greens[0],[x,.58,z],[u,y,v],.012)
        put(forms.crown,greens[j%3],u,y,v,.11,.038,.34,-.42-j*.016,PI/2-t,.2)
      }
    }
    // Freestanding directory. Both sides lead around to the same cross aisle.
    wall(0,-7.65,6.8,.34)
    for(let j=-37;j<=37;j++)box(oak,.09*j,2,-7.42,.063,3.8,.12)
    const directory=texture(2048,768,(g,w,h)=>{
      const grad=g.createLinearGradient(0,0,0,h)
      grad.addColorStop(0,'#326767');grad.addColorStop(1,'#103239')
      g.fillStyle=grad;g.fillRect(0,0,w,h)
      for(let j=0;j<23;j++){
        g.strokeStyle='#89cbbe40';g.lineWidth=2;g.beginPath()
        for(let i=0;i<=w;i+=5)g.lineTo(i,540+j*10+sin(i*.006+j*.12)*78+cos(i*.012)*17)
        g.stroke()
      }
      text(g,'云  南  大  学',1024,119,68,gold,w)
      g.fillStyle=gold;g.fillRect(650,115,116,3);g.fillRect(1282,115,116,3)
      g.shadowColor='#031315bb';g.shadowBlur=7;g.shadowOffsetY=6
      text(g,'软件学院   ·   人工智能学院',1024,306,137,paper,1770)
      g.shadowOffsetY=0;g.shadowBlur=0
      text(g,'SCHOOL OF SOFTWARE     /     SCHOOL OF ARTIFICIAL INTELLIGENCE',1024,432,41,gold,1820)
      text(g,'←   多媒体教室',432,634,65,paper,672)
      text(g,'实验机房   →',1616,634,65,paper,672)
    })
    box(bronze,0,2.03,-7.295,5.83,2.22,.14)
    plane(panel(directory),0,2.03,-7.22,5.76,2.16)
    plane(label('学院大厅   ·   出口','LOBBY    /    EXIT'),0,1.89,-7.84,2.46,.615,PI)
    for(const y of [.89,3.17])box(lightStrip,0,y,-7.315,5.83,.022,.09)
    for(const k of sides){
      plant(k*3.15,-6.64);plant(k*11.98,-8.62)
      const x=k*5.15
      box(ivory,x,2,-5.75,.63,4,.63)
      box(iron,x,.16,-5.75,.71,.32,.71)
      for(const y of [.34,3.48])box(bronze,x,y,-5.75,.68,.035,.68)
      shadow(x,-5.75,2.6,2.6);obstacle(x,-5.75,.68,.68)
      for(let j=0;j<4;j++)box(oak,6.21*k+j*.153*k,.47,-3.06,.137,.082,3.3)
      for(const z of [-4.37,-1.75])box(iron,k*6.44,.215,z,.54,.43,.085)
      shadow(6.37*k,-3,1.84,5.5);obstacle(k*6.44,-3,.68,3.4)
    }
    function poster(title,idx){
      return panel(texture(384,544,(g,w,h)=>{
        g.fillStyle=paper;g.fillRect(0,0,w,h)
        g.fillStyle=[ink,'#275082','#97442e'][idx];g.fillRect(14,14,356,363)
        for(let i=0;i<24;i++){
          g.strokeStyle='#ffebc694';g.lineWidth=2;g.beginPath()
          g.ellipse(192,198,126,30+idx*14,i*.13,0,TAU);g.stroke()
        }
        text(g,title,192,438,42,ink,344);text(g,'Y U N N A N    U N I V E R S I T Y',192,498,15,ink,346)
      }))
    }
    for(const [i,title] of ['计算机图形学','数据科学','软件工程'].entries()){
      const mat=poster(title,i)
      for(const k of sides){
        plane(mat,k*6.885,1.98,-1.6-i*1.48,.94,1.34,-k*PI/2)
        plane(mat,k*(9.3+i*1.22),1.91,-11.48,.82,1.16)
        plane(mat,k*(9.3+i*1.22),1.91,-11.72,.82,1.16,PI)
      }
    }
    const slide=panel(texture(1280,720,(g,w,h)=>{
      g.fillStyle='#eff6f4';g.fillRect(0,0,w,h);g.fillStyle=ink;g.fillRect(0,0,w,90)
      text(g,'云南大学    /    数据结构与算法',314,43,34,paper,600)
      text(g,'二叉树的遍历',640,174,60,ink,800)
      const nodes=[[640,279],[395,411],[885,411],[270,539],[520,539],[760,539],[1010,539]]
      g.lineWidth=5;g.strokeStyle='#61968e'
      for(let i=1;i<nodes.length;i++){
        g.beginPath();g.moveTo(...nodes[floor((i-1)/2)]);g.lineTo(...nodes[i]);g.stroke()
      }
      nodes.forEach(([x,y],i)=>{
        g.fillStyle=i?'#37797c':'#bb622d';g.beginPath();g.arc(x,y,44,0,TAU);g.fill()
        text(g,'ABCDEFG'[i],x,y,44,paper,70)
      })
      text(g,'前序遍历     A   →   B   →   D   →   E   →   C   →   F   →   G',640,649,39,ink,1160)
    }))
    const chalk=panel(texture(640,512,(g,w,h)=>{
      g.fillStyle='#23463e';g.fillRect(0,0,w,h)
      for(let j=0;j<65;j++){
        g.fillStyle='#ffffff04';g.fillRect(201*sin(j*9),j*8,460,14)
      }
      for(const [j,line] of ['preorder ( node )','    if node == null :','        return','    visit ( node )','    preorder ( left )','    preorder ( right )'].entries()){
        g.fillStyle=j===0?gold:'#d9e2da';g.font='italic 39px monospace';g.fillText(line,30,80+j*70)
      }
    }))
    const labSlide=panel(texture(1280,720,(g,w,h)=>{
      g.fillStyle='#133353';g.fillRect(0,0,w,h)
      g.fillStyle='#225271';g.fillRect(0,0,423,h)
      for(let j=0;j<9;j++){
        g.lineWidth=5;g.strokeStyle='#72d6d4aa';g.beginPath()
        g.ellipse(211,360,168,68,j*.35,0,TAU);g.stroke()
      }
      text(g,'云南大学   /   软件学院',850,162,43,gold,744)
      text(g,'程序设计实验',850,312,96,paper,744)
      text(g,'PROGRAMMING     LAB',850,416,39,'#8edada',744)
      text(g,'实验三     ·     递归与二叉树遍历',850,568,44,paper,744)
    }))
    const screens=[0,1,2].map(i=>panel(texture(512,288,(g,w,h)=>{
      g.fillStyle=['#152839','#18324b','#1c2934'][i];g.fillRect(0,0,w,h)
      g.fillStyle='#364756';g.fillRect(0,0,80,h);g.fillRect(0,0,w,16)
      g.fillStyle='#237fb2';g.fillRect(0,h-12,w,12)
      for(let j=0;j<18;j++){
        g.fillStyle='#92a2ac';g.fillRect(11,29+11*j,21+18*abs(sin(j)),3)
        const x=107+floor(j%5)*14,y=34+13*j
        g.fillStyle=j%3?'#dfab72':'#79cedf';g.fillRect(x,y,32,4)
        g.fillStyle='#b4c9cc';g.fillRect(x+40,y,54+48*sin(j+i),4)
        g.fillStyle='#91c592';g.fillRect(x+155,y,39+37*cos(j*13+i),4)
      }
    })))
    const keyboard=solid(0xffffff,{map:texture(512,160,(g,w,h)=>{
      g.fillStyle='#1c2124';g.fillRect(0,0,w,h)
      for(let i=0;i<17;i++)for(let j=0;j<6;j++){
        g.fillStyle='#495256';g.fillRect(5+i*30,6+j*25,26,22)
        g.fillStyle='#d0d9d6';g.fillRect(9+i*30,10+j*25,6,4)
      }
      g.fillStyle='#51575c';g.fillRect(96,131,145,22)
    })})
    function pc(x,z,i){
      put(forms.disk,black,x,.781,z,.128,.022,.128)
      box(black,x,.921,z,.046,.27,.052)
      box(black,x,1.135,z,.596,.357,.05)
      plane(i%7?screens[i%3]:slide,x,1.14,z+.026,.566,.317)
      box(steel,x,1.169,z-.026,.097,.032,.002)
      box(keyboard,x,.788,z+.278,.429,.029,.151)
      box(iron,x+.324,.772,z+.28,.17,.005,.2)
      put(forms.crown,black,x+.324,.792,z+.28,.036,.026,.058)
      rod(black,[x+.09,.995,z-.026],[x+.25,.784,z-.194],.007)
      rod(black,[x+.25,.784,z-.194],[x+.25,.41,z-.202],.007)
    }
    const seat=solid(0x2a6170),plastic=solid(0x899c9f)
    function chair(x,z,lab){
      const shell=lab?plastic:seat
      box(shell,x,.443,z,.456,.064,.445)
      box(shell,x,.778,z+.204,.456,.306,.057,-.113)
      for(const k of sides){
        box(iron,x+.176*k,.411,z+.168,.031,.814,.034)
        box(iron,x+.176*k,.218,z-.168,.031,.436,.034)
      }
    }
    for(const k of sides){
      const mid=k*6.5,lab=k===1
      for(const dx of [-3.64,0,3.64])for(let j=0;j<4;j++)lamps(mid+dx,-13.56-j*2.85,.152,2.78,3.39)
      for(const z of [-14.94,-17.79,-20.64])box(white,mid,3.83,z,12.8,.34,.27)
      box(steel,mid,3.65,-19.6,.043,.7,.043)
      box(white,mid,3.23,-19.6,.49,.186,.36)
      rod(black,[mid-.11,3.23,-19.78],[mid-.11,3.23,-19.819],.061)
      if(lab){
        for(const d of sides){
          box(ivory,mid+4.08*d,1.34,-23.52,1.45,2.68,.69)
          for(const b of sides){
            box(steel,mid+4.08*d+b*.357,1.36,-23.16,.695,2.53,.05)
            box(ivory,mid+4.08*d+b*.357,1.36,-23.13,.672,2.51,.021)
            box(iron,mid+4.08*d+b*.081,1.21,-23.1,.022,.22,.039)
          }
          obstacle(mid+4.08*d,-23.52,1.45,.81)
        }
        plane(label('实验室安全须知','LABORATORY SAFETY'),.116,2.32,-17.5,2.44,.61,PI/2)
      }else{
        box(steel,mid,1.91,-23.812,9.64,2.21,.122)
        box(teal,mid,1.91,-23.74,9.54,2.12,.05)
        plane(chalk,mid-3.41,1.91,-23.706,2.55,2.04)
        box(steel,mid,.844,-23.65,9.56,.062,.22)
      }
      box(iron,mid,2.005,-23.62,4.25,2.44,.078)
      plane(lab?labSlide:slide,mid,2.005,-23.579,4.16,2.34)
      box(white,mid,3.28,-23.62,4.39,.126,.152)
      for(const d of sides)box(iron,mid+5.39*d,2.81,-23.68,.345,.562,.32)
      const tx=mid+2.55
      box(lab?ivory:oak,tx,.49,-22.16,1.76,.98,.766)
      box(iron,tx,1,-22.16,1.91,.07,.86)
      box(black,tx,1.21,-22.14,.56,.35,.067)
      box(steel,tx,1.22,-22.1,.13,.034,.012)
      plane(label('云 南 大 学'),tx,.56,-21.77,1.05,.262)
      shadow(tx,-22.16,3.66,1.96);obstacle(tx,-22.16,1.91,.86)
      // Two banks of paired desks, with a continuous central aisle.
      for(let row=0;row<5;row++)for(const side of sides)for(let pair=0;pair<2;pair++){
        const x=mid+side*(1.96+pair*2.32),z=-20.41+row*1.62
        box(lab?white:oak,x,.74,z,2.3,.06,.68)
        box(lab?ivory:oak,x,.48,z-.274,2.26,.43,.041)
        for(const d of sides){
          box(lab?ivory:iron,x+1.095*d,.362,z,.051,.72,.63)
          const px=x+d*.574,i=row*8+pair*2+(side>0?4:0)+(d>0?1:0)
          if(lab){
            box(ivory,px+.381,.356,z,.282,.67,.598)
            box(steel,px+.381,.564,z+.303,.108,.016,.014)
            pc(px,z-.14,i)
          }else if(i%3===1){
            box(white,px,.782,z,.32,.018,.236,0,.115)
            box(teal,px-.05,.798,z,.151,.013,.013,0,-.45)
          }
          chair(px,z+.545+.062*sin(i),lab)
        }
        obstacle(x,z+.217,2.3,1.15);shadow(x,z+.182,4.24,2.42)
      }
    }
    finish()
    return {scene,clear,update(day,moving){
      doorView.update(moving)
      daylight.value=day
      key.castShadow=quality!=='eco'&&!resources.constrained
      if(key.castShadow&&!key.shadow.map)renderer.shadowMap.needsUpdate=true
      key.intensity=.78+.68*day;hemi.intensity=1.54+.52*day
      view.color.setRGB(.038+day*2.2,.072+day*2.1,.18+day*1.99)
      drape.emissive.setRGB(day*.37,day*.25,day*.21)
    }}
  }
  const lighting={axis:V(0,-1,0),disk:rgb(0),gold:0,night:.28}
  return {
    plans,landing,
    get name(){return current},
    atDoor(x,z){
      if(abs(x-ox)>3||abs(z-oz)>3)return false
      const [u,v]=local(x,z)
      return abs(u)<1.83&&v>.4&&v<1.07
    },
    enter(name){
      if(current&&!name)renderer.shadowMap.needsUpdate=true
      current=name
      if(!name)return
      room??=build()
      const [u,v,yaw,pitch]=plans[name].start
      state.target.set(ox+u*c+v*s,landing+1.86,oz+v*c-u*s)
      state.yaw=a+yaw;state.pitch=pitch;state.r=0
    },
    free(x,z){
      const [u,v]=local(x,z)
      return abs(u)<12.61&&v> -23.61&&v<(abs(u)<1.83?-.13:-.55)&&room.clear(u,v)
    },
    locate(x,z){
      const [u,v]=local(x,z)
      if(v>-.51&&abs(u)<1.83)return null
      current=v> -11.6?'software-lobby':u>0?'software-lab':'software-class'
      return current
    },
    render(moving){
      room.update((1-light.night)*(1-rainfall.value*.46),moving)
      presentation.render(room.scene,camera,quality,moving,moving?resources.motionScale:1,lighting)
    }
  }
})()
