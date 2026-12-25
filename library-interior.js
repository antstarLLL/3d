// Entrance level only. The open rotunda and red slats are based on the
// photograph in 家园, issue 24. Bay spacing and furniture are illustrative.
const libraryInterior=(()=>{
  const threshold=45.715,landing=libraryFloor(0,threshold),a=libraryAngle
  const [ox,,oz]=libraryPoint(0,landing,threshold),center=-17.5,radius=7.8
  function local(x,z){
    const [u,v]=libraryLocal(x,z)
    return [u,v-threshold]
  }
  const plans={
    'library-hall':{label:'图书馆中庭',start:[0,-4.6,0,-.065]},
    'library-stacks':{label:'图书馆书库',start:[-14.24,-8.7,.106,.13]},
    'library-study':{label:'图书馆自习区',start:[10.1,-7.75,-.59,.117]}
  }
  let current=null,room
  function build(){
    const scene=new T.Scene(),group=new T.Group()
    group.position.set(ox,landing,oz);group.rotation.y=a;scene.add(group)
    const {solid,flat,put,box,plane,rod,obstacle,shadow,panel,clear,finish}=indoorParts(group,3.5)
    const hemi=new T.HemisphereLight(0xf9fbff,0xe6d0bf,1.94),key=new T.DirectionalLight(0xffeed8,1.28)
    scene.add(hemi);group.add(key,key.target)
    key.position.set(14,28,-6);key.target.position.z=center
    key.shadow.mapSize.set(2048,2048)
    Object.assign(key.shadow.camera,{left:-30,right:30,top:28,bottom:-28,near:1,far:72})
    key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.018;key.shadow.bias=-.00012
    const white=solid(0xf4f2eb),cream=solid(0xe3d4bf),iron=solid(0x384448)
    const red=solid(0x9d302a,{roughness:.37}),wine=solid(0x67221c),brass=solid(0xc69957,{metalness:.28})
    // Diffused side glazing. Only the entrance overlooks the live square.
    const glass=flat(0xffffff)
    glass.map=texture(1024,768,(g,w,h)=>{
      const sky=g.createLinearGradient(0,0,0,h)
      sky.addColorStop(0,'#92b4cc');sky.addColorStop(.61,'#f6f9f7');sky.addColorStop(1,'#bfcbc3')
      g.fillStyle=sky;g.fillRect(0,0,w,h)
      for(let layer=0;layer<3;layer++){
        g.fillStyle=['#9ab4c268','#7d9caa74','#6a8f8989'][layer]
        g.beginPath();g.moveTo(0,h)
        for(let i=0;i<=w;i+=4)g.lineTo(i,406+layer*58+31*sin(i*.009+layer*4)+14*cos(i*.027+layer)+6*sin(i*.068))
        g.lineTo(w,h);g.fill()
      }
      for(let j=0;j<2200;j++){
        const x=j*124.419%w,y=675+90*sin(j*7)+55*cos(x*.012)
        g.fillStyle=['#41695155','#53744744','#c4ca7988'][j%3]
        g.beginPath();g.arc(x,y,18+13*sin(j*11),0,TAU);g.fill()
      }
    })
    const green=solid(0x185244),dark=solid(0x302b28),light=flat(0xfff6df)
    light.color.multiplyScalar(4)
    const sides=[-1,1],daylight={value:1}
    const door=courtyardView({ox,oz,landing,a,local,width:10.56,height:4.32,resolution:2048,limit:36,
      extra:()=>[libraryPump.value,libraryPump.value&&studio.live?floor(waterClock.value*8):0]})
    const grain=texture(512,256,(g,w,h)=>{
      g.fillStyle='#f2d6b9';g.fillRect(0,0,w,h)
      for(let i=0;i<500;i++){
        g.strokeStyle=i%3?'#52210110':'#ffeecd50';g.beginPath()
        for(let j=0;j<=32;j++)g.lineTo(j*16,i*.52+sin(i*.073+j*.28)*1.7+sin(i*32+j*.4))
        g.stroke()
      }
    })
    const walnut=solid(0x995438,{map:grain}),honey=solid(0xd79c63,{map:grain,roughness:.42})
    function sign(title,sub){
      return panel(texture(768,208,(g,w,h)=>{
        g.fillStyle='#61352a';g.fillRect(0,0,w,h)
        g.strokeStyle='#d9b579';g.lineWidth=4;g.strokeRect(9,9,w-18,h-18)
        g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff7df'
        g.font='bold 86px "Noto Sans CJK SC",sans-serif';g.fillText(title,w/2,77,710)
        g.fillStyle='#f2d394';g.font='bold 29px sans-serif';g.fillText(sub,w/2,158,702)
      }))
    }
    // Both elevated floors have real openings. UVs follow the room, so
    // the polished tiles and joint lines run continuously around the rim.
    const shape=new T.Shape()
    shape.moveTo(-21.12,-17.5);shape.lineTo(21.12,-17.5);shape.lineTo(21.12,17.5);shape.lineTo(-21.12,17.5);shape.closePath()
    const hole=new T.Path()
    hole.absarc(0,0,radius,0,TAU,true);shape.holes.push(hole)
    const slab=new T.ShapeGeometry(shape,64),uv=slab.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/42.24+.5,uv.getY(i)/35+.5)
    const stone=texture(1536,1280,(g,w,h)=>{
      g.fillStyle='#a59886';g.fillRect(0,0,w,h)
      for(let i=0;i<48;i++)for(let j=0;j<40;j++){
        const n=217+floor(sin(i*45+j*83)*4)
        g.fillStyle='rgb('+n+','+(n-3)+','+(n-12)+')';g.fillRect(i*32,j*32,31.6,31.6)
      }
      for(const r of [289,303,354]){
        g.strokeStyle=r===303?'#ac9273':'#7f6754';g.lineWidth=r===303?7:2
        g.beginPath();g.ellipse(w/2,h/2,r,r*1.006,0,0,TAU);g.stroke()
      }
    })
    const tiles=solid(0xffffff,{map:stone,roughness:.36})
    tiles.onBeforeCompile=shader=>{
      shader.uniforms.daylight=daylight
      shader.fragmentShader='uniform float daylight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 ray=normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz);
        mat2 inv=mat2(${libraryCos},${librarySin},${-librarySin},${libraryCos});
        vec2 p=inv*(cameraPosition.xz+ray.xz*length(vViewPosition)-vec2(${ox},${oz}));
        vec2 ceiling=p+inv*ray.xz*4.25/max(.001,-ray.y);
        vec2 d=mod(ceiling+vec2(1.75,1.5),vec2(3.5,3.))-vec2(1.75,1.5);
        float lamps=exp(-2.7*dot(d,d))*smoothstep(7.5,8.,length(ceiling+vec2(0.,17.5)));
        float sun=smoothstep(-8.,0.,p.y)*smoothstep(.05,.44,abs(mod(p.x+.34*p.y+2.64,5.28)-2.64));
        float rim=1.-smoothstep(7.8,10.,length(p+vec2(0.,17.5)));
        outgoingLight+=lamps*vec3(.25,.22,.17)+daylight*(sun*vec3(.57,.49,.35)+rim*.18);
        #include <opaque_fragment>`)
    }
    const liner=new T.CylinderGeometry(radius,radius,.42,128,1,true)
    const fascia=solid(0xe2daca,{side:T.DoubleSide})
    const circle=new T.TorusGeometry(radius+.12,.054,8,128)
    for(const base of [0,4.65]){
      put(slab,tiles,0,base,center,1,1,1,-PI/2)
      put(slab,white,0,base-.42,center,1,1,1,PI/2)
      put(liner,fascia,0,base-.21,center,1,1,1)
      for(const y of [.055,1.12])put(circle,y<1?wine:red,0,base+y,center,1,1,1,PI/2)
      for(let j=0;j<192;j++){
        const t=j*TAU/192,r=radius+.12
        box(red,r*sin(t),base+.59,center+r*cos(t),j%4===0?.248:.043,1.076,.082,0,t)
      }
    }
    // The lower reading court is visible through the opening from all sides.
    box(cream,0,-4.76,center,42.24,.22,35)
    const mosaic=texture(1024,1024,(g,w,h)=>{
      g.translate(w/2,h/2)
      for(const [r,color] of [[510,'#8b5845'],[499,'#dbc8ae'],[481,'#af8667'],[459,'#e5ddcd'],[350,'#f2ede0']]){
        g.fillStyle=color;g.beginPath();g.arc(0,0,r,0,TAU);g.fill()
      }
      for(let j=0;j<24;j++){
        g.rotate(PI/12);g.strokeStyle='#ad8863';g.lineWidth=4
        g.beginPath();g.ellipse(0,207,53,198,0,0,TAU);g.stroke()
      }
    })
    put(forms.plane,solid(0xffffff,{map:mosaic,transparent:true,alphaTest:.5}),0,-4.637,center,9,9,1,-PI/2)
    const upholstery=solid(0x3d6257),terra=solid(0xac5942)
    for(let j=0;j<8;j++){
      const t=(j+.5)*PI/4,px=6*sin(t),pz=center+6*cos(t)
      put(forms.disk,walnut,px,-4.22,pz,.56,.069,.56)
      put(forms.disk,iron,px,-4.44,pz,.105,.42,.105)
      box(white,px,-4.15,pz,.34,.056,.235,0,t+.26)
      for(const k of sides){
        const x=px+k*cos(t)*1.04,z=pz-k*sin(t)*1.04
        box(j%2?terra:upholstery,x,-4.36,z,.77,.56,.81,0,t)
        box(j%2?terra:upholstery,x+k*.34*cos(t),-4.01,z-k*.34*sin(t),.14,.52,.81,0,t)
      }

    }
    put(forms.disk,walnut,0,-4.35,center,1.32,.6,1.32)
    put(forms.disk,green,0,-4.02,center,1.23,.106,1.23)
    for(let j=0;j<72;j++){
      const t=j*2.4,r=1.11-j*.015
      put(forms.crown,j%2?upholstery:green,r*sin(t),-3.88+j*.014,center+r*cos(t),.147,.071,.49,-.33-j*.01,t)
    }
    box(white,0,9.04,center,42.24,.14,35)
    const well=flat(0xfffaf1)
    put(forms.disk,well,0,8.94,center,6,.08,6)
    for(let i=0;i<10;i++)box(white,0,8.84,center,12,.16,.09,0,i*PI/10)
    for(const r of [1,3,5.97])put(circle,cream,0,8.84,center,r/7.92,r/7.92,1,PI/2)
    for(const k of sides){
      box(white,21.23*k,2.18,center,.22,13.72,35)
      box(iron,21.09*k,.073,center,.073,.146,35)
    }
    box(white,0,2.18,-35.1,42.24,13.72,.2)
    box(white,0,-2.41,.092,42.24,4.82,.184)
    box(white,0,6.63,.092,42.24,4.62,.184)
    plane(door.material,0,2.16,-.025,10.56,4.32,PI)
    for(const k of sides)box(glass,k*13.2,2.16,.01,15.84,4.32,.02)
    for(let i=-8;i<=8;i++){
      const x=i*2.64
      box(iron,x,2.16,-.084,.104,4.32,.101)
      if(i%2===0)box(cream,x,2.16,-.14,.86,4.32,.23)
      else for(const d of sides)box(brass,x+.32*d,1.58,-.193,.04,.81,.05)
    }
    for(const y of [.11,1.226,3.06,4.06])box(y===1.226?brass:iron,0,y,-.086,42.24,.067,.11)
    for(const k of sides)plane(sign('出 口','EXIT'),2.64*k,3.46,-.15,1.52,.412,PI)
    // Alternating illuminated window bays, stone piers and recessed lights.
    for(const y of [-4.65,0,4.65]){
      for(let x=-17.5;x<=17.5;x+=3.5){
        box(glass,x,y+2.26,-34.952,2.06,3.32,.045)
        box(iron,x,y+2.26,-34.902,.046,3.32,.06)
        box(iron,x,y+3.1,-34.902,2.06,.052,.06)
        box(cream,x,y+.566,-34.84,2.33,.11,.31)
        for(let z=-3;z>=-33;z-=3){
          if(y<4&&hypot(x,z-center)<8)continue
          put(forms.post,light,x,y+4.21,z,.119,.043,.119)
        }
      }
      for(const k of sides)for(const z of [-4,-8,-12,-16,-20,-24,-28,-32]){
        box(glass,k*21.06,y+2.26,z,.05,3.32,2.77)
        box(iron,k*21,y+2.26,z,.066,3.32,.063)
        box(iron,k*21,y+3.03,z,.072,.078,2.77)
        box(cream,k*20.94,y+.57,z,.29,.12,2.92)
      }
      for(const k of sides)for(const x of [-8.6,0,8.6]){
        const z=center+k*(x?7.4:10.26)
        if(!x&&k>0)continue
        box(cream,x,y+2.13,z,.81,4.26,.81)
        box(wine,x,y+.135,z,.89,.27,.89)
        box(white,x,y+4.03,z,1.09,.41,1.09)
        for(const h of [1,2,3])box(white,x,y+h,z,.818,.013,.818)
        box(light,x,y+2.86,z+.414,.19,.32,.032)
        if(!y){obstacle(x,z,.9,.9);shadow(x,z,3.41,3.41)}
      }
    }
    // A shelf bay has a recessed back and two ranks of books. Vary the
    // spines on small reusable strips instead of drawing one mesh per book.
    const books=['云南通史','唐诗选','边城','春秋','植物志','西南联大','古典文学','地理学','自然史','山海经','滇池','楚辞','史记','人文地理','明清史','云岭']
    const colors=['#725448','#bda286','#3c635a','#773e34','#455460','#ceb881','#638383','#934749','#c8cab9','#354969']
    const strips=Array.from({length:12},(_,n)=>{
      const map=texture(1024,256,(g,w,h)=>{
        for(let i=0,x=0;x<w-22;i++){
          const b=min(w-x,24+floor(25*(.5+.5*sin(n*35+i*4)))),top=6+floor(45*(.5+.5*sin(i*27+n)))
          g.fillStyle=colors[(n*9+i*7+floor(i/5))%10];g.fillRect(x,top,b-2,h-top)
          const shade=g.createLinearGradient(x,0,x+b,0)
          shade.addColorStop(0,'#0c080597');shade.addColorStop(.24,'#fff2d52b');shade.addColorStop(1,'#06030299')
          g.fillStyle=shade;g.fillRect(x,top,b-2,h-top)
          g.fillStyle='#f2d9a5';g.fillRect(x+2,top+7,b-6,2);g.fillRect(x+2,h-58,b-6,2)
          g.font='bold 18px "Noto Sans CJK SC",sans-serif';g.textAlign='center'
          Array.from(books[(i+n*3)%books.length]).forEach((v,j)=>g.fillText(v,x+b/2,top+36+j*23))
          g.fillStyle='#e5e1d1';g.fillRect(x+2,209,b-6,29)
          g.fillStyle='#222922';g.font='11px monospace';g.fillText(''+(210+i+n*4),x+b/2,222,b-6)
          g.fillRect(x+5,229,b-13,3);x+=b
        }
      })
      return solid(0xffffff,{map,alphaTest:.45})
    })
    const stacks=['文 学','历 史','地 理']
    function bookcase(x,z,bay){
      const depth=6.65
      box(dark,x,1.146,z,.17,2.185,depth)
      for(let j=0;j<=6;j++)box(walnut,x,.134+j*.352,z,.75,.045,depth)
      for(let j=0;j<=5;j++)box(walnut,x,1.151,z-3.3+j*1.32,.78,2.302,.056)
      for(const side of sides){
        for(let row=0;row<6;row++)for(let b=0;b<5;b++){
          const i=(row*7+b*5+bay+side+1)%12
          plane(strips[i],x+side*(.299+.028*sin(i*9)),.32+.352*row,z+(b-2)*1.32,1.27,.331,side*PI/2)
        }
        box(walnut,x,1.15,z+side*3.34,.81,2.3,.08)
        plane(sign(stacks[bay],['I    LITERATURE','K    HISTORY','K9    GEOGRAPHY'][bay]),x,1.695,z+side*3.388,.758,.205,side===1?0:PI)
      }
      obstacle(x,z,.82,depth+.12);shadow(x,z,2.33,depth*1.65)
    }
    for(let i=0;i<3;i++)for(const z of [-13.7,-23.43])bookcase(-11.76-i*3.36,z,i)
    for(const level of [-4.65,0,4.65])for(let j=-4;j<=4;j++){
      const x=j*4.32
      box(walnut,x,level+1.14,-31.86,3.97,2.28,.54)
      for(let b=-1;b<=1;b++)for(let r=0;r<6;r++){
        plane(strips[(j+5+b+7*r)%12],x+1.305*b,level+.294+r*.356,-31.563,1.258,.327)
      }
      if(!level){obstacle(x,-31.86,3.97,.54);shadow(x,-31.86,6.32,2.18)}
    }
    const leaves=[0x2a5835,0x507e40,0x74904c].map(n=>solid(n))
    function palm(x,z){
      put(forms.disk,walnut,x,.286,z,.297,.57,.297)
      put(forms.disk,wine,x,.54,z,.328,.098,.328)
      put(forms.disk,dark,x,.594,z,.296,.016,.296)
      for(let j=0;j<18;j++){
        const t=j*2.4,y=.96+j*.045,r=.78-j*.032,u=x+r*sin(t),v=z+r*cos(t)
        rod(leaves[0],[x,.56,z],[u,y,v],.013)
        for(let i=1;i<=5;i++)for(const k of sides){
          const d=.21+.15*i,w=.115*sin(d*PI)*k
          put(forms.crown,leaves[j%3],mix(x,u,d)+w*cos(t),mix(.56,y,d)+.075,mix(z,v,d)-w*sin(t),.036,.017,.22,-.41,t+k*.82)
        }
      }
      obstacle(x,z,.74,.74);shadow(x,z,1.74,1.74)
    }
    const paper=solid(0xfff5d9),blue=solid(0x36566b)
    const notebook=solid(0xffffff,{map:texture(512,352,(g,w,h)=>{
      g.fillStyle='#fff9e6';g.fillRect(0,0,w,h)
      g.fillStyle='#c5b596';g.fillRect(254,0,4,h)
      for(let j=0;j<2;j++)for(let i=0;i<21;i++){
        g.fillStyle=i===0?'#473e34':'#a29682'
        g.fillRect(21+j*256,22+i*15,i%6===0?124:210,4)
      }
    })})
    const pool=flat(0xffdd92,{map:glow,transparent:true,opacity:.26,blending:T.AdditiveBlending,depthWrite:false})
    function desk(x,z,id){
      box(honey,x,.754,z,4.23,.086,1.32)
      for(const d of sides){
        box(walnut,x+1.97*d,.358,z,.114,.716,1.17)
        const u=x+1.14*d
        box(brass,u,1.02,z,.036,.48,.036)
        box(green,u,1.284,z,1.33,.116,.221)
        box(light,u,1.218,z,1.21,.022,.166)
        put(forms.plane,pool,u,.799,z,2.14,1.32,1,-PI/2)
        const shift=.24*sin(id*21+d)
        box(notebook,u+shift,.815,z+.413*d,.424,.035,.303,0,.11*d+.17*shift)
        box(blue,u+shift+.241,.816,z+.36*d,.017,.014,.167,0,-.33)
        for(let j=0;j<3;j++){
          const a=x+1.36*(j-1),b=z+d*(1+.074*cos(id+d+j))
          box(honey,a,.446,b,.468,.059,.465)
          box(honey,a,.818,b+.212*d,.469,.212,.054,-d*.12)
          for(const t of sides)for(const l of sides){
            const h=l===d?.836:.433
            box(walnut,a+t*.182,h/2,b+l*.182,.041,h,.043)
          }
        }
      }
      box(walnut,x,.544,z,3.94,.336,.074)
      if(id%2){
        box(blue,x,.829,z,.214,.059,.302,0,.14)
        box(paper,x,.88,z,.207,.042,.28,0,-.163)
      }else{
        put(forms.post,id%4?green:terra,x,.928,z,.049,.262,.049)
        put(forms.post,iron,x,1.077,z,.051,.038,.051)
      }
      obstacle(x,z,4.23,2.58);shadow(x,z,7.46,4.63)
    }
    for(let j=0;j<5;j++)for(let col=0;col<2;col++)desk(12.85+col*5.57,-10.76-j*4.14,j+col)
    for(const x of [-19.76,-8.1,8.1,19.76])for(const z of [-5.28,-29.2])palm(x,z)
    const directory=sign('云南大学图书馆','Y U N N A N    U N I V E R S I T Y    L I B R A R Y')
    for(const k of sides){
      const x=k*6.3
      box(walnut,x,3.32,-7.51,3.04,.855,.086)
      for(const d of sides)rod(iron,[x+d,3.74,-7.51],[x+d,4.23,-7.51],.009)
      plane(k<0?sign('←  开架书库','OPEN STACKS'):sign('自习区  →','STUDY AREA'),x,3.32,-7.462,3,.812)
      plane(sign('出 口','EXIT'),x,3.32,-7.56,3,.812,PI)
    }
    plane(directory,0,2.58,-27.32,3.27,.886)
    box(walnut,0,2.58,-27.39,3.32,.94,.12)
    finish()
    return {scene,clear,update(day,moving){
      door.update(moving)
      daylight.value=day
      glass.color.setRGB(.06+day*1.43,.099+day*1.56,.175+day*1.65)
      well.color.setRGB(.79+day*2,.77+day*2,.68+day*2)
      key.castShadow=quality!=='eco'&&!resources.constrained
      if(key.castShadow&&!key.shadow.map)renderer.shadowMap.needsUpdate=true
      key.intensity=.68+.83*day;hemi.intensity=1.44+.47*day
    }}
  }
  const lighting={axis:V(0,-1,0),disk:rgb(0),gold:0,night:.28}
  const opening=u=>abs(abs(u)-2.64)<1.64
  return {
    plans,landing,
    get name(){return current},
    atDoor(x,z){
      const [u,v]=local(x,z)
      return opening(u)&&v>.15&&v<1.03
    },
    enter(name){
      if(current&&!name)renderer.shadowMap.needsUpdate=true
      current=name
      if(!name)return
      room??=build()
      const [u,v,yaw,pitch]=plans[name].start
      state.target.set(...libraryPoint(u,landing+1.86,threshold+v))
      state.yaw=a+yaw;state.pitch=pitch;state.r=0
    },
    free(x,z){
      const [u,v]=local(x,z)
      return abs(u)<20.61&&v> -34.38&&v<(opening(u)?-.16:-.64)&&hypot(u,v-center)>radius+.48&&room.clear(u,v)
    },
    locate(x,z){
      const [u,v]=local(x,z)
      if(v>-.54&&opening(u))return null
      current=v> -7.6||abs(u)<9.5?'library-hall':u<0?'library-stacks':'library-study'
      return current
    },
    render(moving){
      room.update((1-light.night)*(1-rainfall.value*.46),moving)
      presentation.render(room.scene,camera,quality,moving,moving?resources.motionScale:1,lighting)
    }
  }
})()
