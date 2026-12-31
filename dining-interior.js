// Ground-floor dining studies. Only the doors follow the modelled facades.
// Furniture, counter names and the meal rush are illustrative.
const diningInterior=(()=>{
  const plans=Object.fromEntries(diningDoors.map(d=>[d.name,d]))
  const views={entrance:[0,-1.84,0,.072],tables:[-7.37,-2.28,-.67,.132],counter:[-4.15,-12.95,-.51,.082]}
  const lighting={axis:V(0,-1,0),disk:rgb(0),gold:0,night:.28}
  let current=null
  function jump(stop){
    const [u,v,yaw,pitch]=views[stop],[x,z]=current.at(u,v)
    state.target.set(x,current.landing+1.86,z)
    state.yaw=current.a+yaw;state.pitch=pitch;state.r=0
  }
  function build(door){
    const {ox,oz,landing,a,local,width,style}=door
    const room=new T.Scene(),group=new T.Group()
    group.position.set(ox,landing,oz);group.rotation.y=a;room.add(group)
    const {solid,flat,put,box,plane,rod,obstacle,shadow,panel,finish,clear}=indoorParts(group,3.04)
    const hemi=new T.HemisphereLight(0xfffcf9,0xf2d6bb,1.85),key=new T.DirectionalLight(0xffefda,1.4)
    room.add(hemi);group.add(key,key.target)
    key.position.set(-11,19,-2);key.target.position.set(0,0,-10)
    key.shadow.mapSize.set(2048,2048)
    Object.assign(key.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:1,far:50})
    key.shadow.camera.updateProjectionMatrix()
    key.shadow.normalBias=.009;key.shadow.bias=-.00012
    const ink=['#20534a','#823b30','#304a66'][style],cream='#fff2cd'
    const accent=solid(ink),iron=solid(0x303739),trim=solid(0xcf9d5f)
    const wood=texture(512,128,(g,w,h)=>{
      g.fillStyle='#ebdfcd';g.fillRect(0,0,w,h)
      for(let j=0;j<249;j++){
        g.beginPath()
        for(let x=0;x<=w;x+=8)g.lineTo(x,j*.52+1.95*sin(x*.024+j*.04)+.62*cos(x*.063+j))
        g.strokeStyle=j%3?'#fff7db45':'#924a192f';g.stroke()
      }
    })
    const white=solid(0xfff9ec),plaster=solid(0xebe2cf),oak=solid([0xc78b58,0xac633f,0xb57640][style],{map:wood})
    const steel=solid(0xb7c2bf,{roughness:.34,metalness:.19}),glass=solid(0xc5e8ed,{transparent:true,depthWrite:false,opacity:.17})
    const glowStrip=flat(0xffedc1),coolStrip=flat(0xf6fffd)
    glowStrip.color.multiplyScalar(3.6);coolStrip.color.multiplyScalar(2.3)
    const seat=solid([0x478478,0xc68b4f,0x65859c][style]),leaf=solid(0x386838)
    const post=(m,x,y,z,r,h)=>put(forms.post,m,x,y,z,r,h,r)
    function text(g,label,x,y,size,color,w){
      g.font='bold '+size+'px "Noto Sans CJK SC",sans-serif'
      g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(label,x,y,w)
    }
    function plaque(label,color=ink){
      return panel(texture(512,128,(g,w,h)=>{
        g.fillStyle=color;g.fillRect(0,0,w,h)
        text(g,label,w/2,61,70,cream,459)
      }))
    }

    // Stone joints, aggregate and soft light under the ceiling strips.
    const tile=texture(1024,832,(g,w,h)=>{
      g.fillStyle='#998e80';g.fillRect(0,0,w,h)
      const k=w/32
      for(let i=0;i<32;i++)for(let j=0;j<26;j++){
        const n=Math.round(211+4*sin(i*43+j*78))
        g.fillStyle='rgb('+n+','+(n-7)+','+(n-20)+')'
        g.fillRect(i*k,j*k,k-.72,k-.72)
      }
      for(let j=0;j<38000;j++){
        g.fillStyle=j%2?'#45362c19':'#ffffff3b'
        g.fillRect((sin(j*127.45)+1)*3741%w,(cos(j*26.13)+1)*2519%h,1.4,.87)
      }
      for(let i=0;i<7;i++)for(let j=0;j<4;j++){
        const x=w/2+(i-3)*143,y=102+192*j
        const bloom=g.createRadialGradient(x,y,2,x,y,111)
        bloom.addColorStop(0,'#fff8d979');bloom.addColorStop(1,'#ffefd400')
        g.fillStyle=bloom;g.fillRect(x-111,y-111,222,222)
      }
      for(const x of [0,w]){
        const edge=g.createLinearGradient(x,0,w/2,0)
        edge.addColorStop(0,'#3e281a68');edge.addColorStop(.18,'#4f302000')
        g.fillStyle=edge;g.fillRect(x===0?0:w/2,0,w/2,h)
      }
    })
    const daylight={value:1},floorStone=solid(0xffffff,{map:tile,roughness:.42})
    // Translucent bays cast a broad, broken band of daylight across the stone.
    // Use floor UVs so it stays tied to the window grid as the viewer turns.
    floorStone.onBeforeCompile=shader=>{
      shader.uniforms.hallDay=daylight
      shader.fragmentShader='uniform float hallDay;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        float wall = 13. - abs(vMapUv.x - .5) * 26.4;
        float along = vMapUv.y * 21.3 - .1 - wall * .37;
        float bay = abs(mod(along - .25, 4.14) - 2.07);
        float panes = 1. - smoothstep(1.68, 1.92, bay);
        float frames = smoothstep(.01, .09, abs(mod(bay+.455,.91)-.455));
        float spill = smoothstep(.04,1.6,wall) * (1.-smoothstep(4.8,6.6,wall)) * step(.25,along);
        diffuseColor.rgb *= vec3(.86,.86,.88) + hallDay * spill * panes * (.17 + .33 * frames) * vec3(1.,.965,.84);
      `)
    }
    put(forms.plane,floorStone,0,0,-10.55,26.4,21.3,1,-PI/2)
    for(const s of sides){
      box(accent,s*1.86,.003,-6.4,.075,.004,12.8)
      box(trim,s*1.75,.003,-6.4,.023,.004,12.8)
    }
    box(plaster,0,4.33,-10.5,26.6,.22,21.4)
    box(plaster,0,2.13,-21.11,26.4,4.3,.23)
    // Deep soffits, recessed light strips and a central timber raft.
    for(let i=-7;i<=7;i++)box(oak,i*.205,4.04,-7.15,.10,.28,14.3)
    for(const z of [-2.7,-7.7,-12.7]){
      box(iron,0,3.83,z,2.94,.11,.21)
      box(glowStrip,0,3.765,z,2.76,.03,.143)
    }
    for(const s of sides){
      for(let j=0;j<4;j++){
        const z=-2-j*4.04
        for(const x of [3.08,6.32,9.6]){
          box(white,x*s,4.12,z,2.34,.15,.38)
          box(coolStrip,x*s,4.035,z,2.17,.025,.30)
        }
        box(plaster,s*7.36,4.018,z-1.96,11.78,.38,.31)
      }
      for(const z of [-6.13,-14.42]){
        const x=s*8.02
        box(plaster,x,2.02,z,.56,4.04,.56)
        box(oak,x,.58,z,.62,1.16,.62)
        box(trim,x,1.17,z,.65,.057,.65)
        box(iron,x,.08,z,.65,.15,.65)
        obstacle(x,z,.65,.65);shadow(x,z,2.15,2.15)
      }
    }
    // High translucent side bays with shadowed foliage beyond the blinds.
    const vista=flat(0xffffff,{map:texture(768,384,(g,w,h)=>{
      const sky=g.createLinearGradient(0,0,0,h)
      sky.addColorStop(0,'#abcadd');sky.addColorStop(.61,'#f4f2da');sky.addColorStop(1,'#aac19b')
      g.fillStyle=sky;g.fillRect(0,0,w,h)
      g.filter='blur(7px)'
      for(let j=0;j<175;j++){
        const x=(1+sin(j*1.81))*1781%w,y=h-65+sin(x*.029)*39+sin(j*8)*79
        g.fillStyle=j%3?'#66805a6b':'#b4c17798';g.beginPath();g.arc(x,y,12+j%32,0,TAU);g.fill()
      }
    })})
    for(const s of sides){
      const wall=s*13.06
      box(plaster,wall,2.11,-10.5,.14,4.22,21)
      box(oak,s*12.955,.57,-8.7,.09,1.15,17.4)
      box(iron,s*12.89,.09,-8.7,.075,.18,17.4)
      for(let i=0;i<4;i++){
        const z=-2.32-i*4.14
        plane(vista,s*12.961,2.42,z,3.62,2.34,-s*PI/2)
        for(let j=-2;j<=2;j++)box(iron,s*12.9,2.425,z+j*.91,.132,2.42,.053)
        for(const y of [1.24,2.98,3.59])box(iron,s*12.9,y,z,.13,.061,3.68)
        box(white,s*12.85,1.185,z,.32,.093,3.84)
        for(let j=0;j<5+i%3;j++)box(plaster,s*12.82,3.51-j*.083,z,.1,.04,3.62,0,0,.32*s)
      }
    }
    // Keep the view back to the real plaza, steps and portico through the doors.
    const panels=afterClass.insideDoors(group,door)
    const entrance=courtyardView({ox,oz,landing,a,local,width,height:3.7,resolution:width>10?2048:1024,limit:19,
      extra:()=>afterClass.windowFrame(door),
      prepare(){detailManager.update(camera,true,quality)}})
    plane(entrance.material,0,1.85,-.025,width,3.7,PI)
    box(plaster,0,3.96,0,26.2,.52,.18)
    for(const s of sides){
      const span=13-width/2
      box(plaster,s*(13-span/2),1.86,0,span,3.72,.18)
      for(let x=1.62;x<width/2;x+=1.52)box(iron,x*s,1.85,-.098,.069,3.7,.1)
      box(iron,width/2*s,1.85,-.098,.1,3.7,.13)
      box(trim,s*(width/2+1.62)/2,1,-.085,width/2-1.62,.069,.11)
    }
    for(const y of [.07,2.46,3.68])box(iron,0,y,-.085,width,.069,.11)
    plane(plaque('安 全 出 口 ↑','#166547'),0,2.7,-.16,1.58,.395,PI)
    // Tray return and the campus card service point near the entrance.
    for(const s of sides){
      const x=s*11.91,card=style!==0&&s===1
      box(iron,x,.12,-.72,1.77,.24,.84)
      box(card?accent:steel,x,.57,-.72,1.73,.84,.81)
      box(white,x,1,-.74,1.84,.055,.88)
      box(oak,x,1.57,-.37,1.76,1.13,.16)
      plane(plaque(card?'校园卡充值':'餐具回收'),x,1.87,-.46,1.46,.365,PI)
      if(card){
        box(iron,x,1.356,-.69,.79,.57,.19)
        plane(plaque('一 卡 通','#17656f'),x,1.37,-.797,.674,.183,PI)
        box(iron,x,1.06,-1,.41,.059,.2)
      }else for(const t of sides){
        box(iron,x+t*.42,1.041,-.74,.66,.028,.57)
        for(let i=0;i<5;i++)box(steel,x+t*.42,1.077+i*.033,-.74,.55,.027,.373)
      }
      obstacle(x,-.72,1.84,.88);shadow(x,-.75,3.1,2.1)
    }
    const seats=[],stalls=[-10,-6,-2,2,6,10]
    for(const s of sides)for(const col of [3.15,6.28,9.65])for(const z of [-4.32,-7.85,-11.28]){
      const x=s*col
      box(oak,x,.719,z,1.52,.063,.86)
      box(style===1?plaster:white,x,.752,z,1.53,.026,.87)
      for(const t of sides){
        box(iron,x+t*.56,.36,z,.061,.71,.48)
        box(steel,x+t*.56,.038,z,.085,.069,.74)
      }
      box(iron,x,.29,z,1.14,.068,.06)
      for(const side of sides)for(const t of sides){
        const u=x+t*.36,v=z+side*.73
        seats.push({x:u,z:v,side})
        box(seat,u,.432,v,.423,.046,.409)
        box(seat,u,.734,v+side*.21,.429,.204,.044,side*.094)
        for(const k of sides){
          const px=u+k*.168
          rod(iron,[px,.016,v+side*.196],[px,.696,v+side*.214],.016)
          rod(iron,[px,.016,v-side*.194],[px,.413,v-side*.153],.017)
        }
        shadow(u,v,.98,.93)
      }
      // Tissue dispenser and chopstick pot shared by each table.
      box(oak,x,.826,z,.173,.122,.106)
      box(white,x,.902,z,.119,.048,.017,0,0,.17)
      post(accent,x+.158,.825,z,.046,.119)
      for(let j=0;j<5;j++)rod(trim,[x+.154,.839,z],[x+.157+.012*(j-2),.973+.012*sin(j),z+.018*cos(j)],.005)
      obstacle(x,z,1.55,1.96);shadow(x,z,3.48,3.65)
      const y=style===1?3.36:3.09
      post(iron,x,(y+4.2)*.5,z,.014,4.2-y)
      if(style===2){
        put(forms.crown,glowStrip,x,y,z,.174,.186,.174)
        post(accent,x,y+.129,z,.132,.089)
      }else{
        put(forms.cone,style===1?oak:accent,x,y,z,.265,.224,.265)
        post(glowStrip,x,y-.123,z,.252,.026)
      }
      post(trim,x,y+.17,z,.058,.126)
    }
    for(const s of sides)for(const z of [-2.36,-14.59]){
      const x=s*11.92
      put(forms.cone,white,x,.33,z,.328,.63,.328,PI)
      post(iron,x,.642,z,.294,.04)
      for(let j=0;j<18;j++){
        const a=j*2.4,h=.43+.12*sin(j*1.57)
        put(forms.crown,j%3?leaf:seat,x+.19*sin(a),.69+h*.64,z+.19*cos(a),.106,h,.048,.24+.57*j/18,a)
      }
      obstacle(x,z,.72,.72);shadow(x,z,1.92,1.92)
    }
    const menus=[
      ['早点面点','小锅米线','家常荤菜','时令小炒','田园时蔬','米饭热汤'],
      ['云大烘焙','包子馒头','风味热菜','家常小炒','新鲜时蔬','米饭例汤'],
      ['面点蒸食','风味炒饭','特色套饭','家常热菜','清炒时蔬','米饭热汤']
    ][style]
    const food=[0xdca040,0xa54522,0x6b9039,0xe8bd61,0xe46736,0x97b94e].map(c=>solid(c))
    const till=plaque('校园卡','#16616b')
    const banner=panel(texture(1536,192,(g,w,h)=>{
      g.fillStyle=ink;g.fillRect(0,0,w,h)
      for(let j=0;j<3;j++){
        g.fillStyle=['#fff3c033','#ead29547','#162a2d55'][j]
        g.beginPath();g.moveTo(0,h)
        for(let x=0;x<=w;x+=3){
          const y=68+j*33+18*sin(.021*x+j*3)+8*sin(.065*x)+4*cos(.19*x)+80*sin(x*PI/w)
          g.lineTo(x,y)
        }
        g.lineTo(w,h);g.fill()
      }
      text(g,diningSites[style].name.split('').join('  '),w/2,84,102,cream,746)
      for(const x of [218,1032]){g.fillStyle='#e6c586';g.fillRect(x,89,286,2)}
    }))
    box(oak,0,3.65,-17.92,26,1.19,1.28)
    for(let i=-50;i<=50;i++)box(trim,i*.254,3.68,-17.26,.049,1.18,.085)
    plane(banner,0,3.635,-17.175,7.43,.93)
    box(glowStrip,0,3.08,-17.175,25.85,.043,.096)
    box(accent,0,.46,-17.85,25.89,.92,.8)
    box(steel,0,.105,-17.43,25.95,.21,.064)
    box(steel,0,.942,-17.78,25.96,.076,.86)
    box(iron,0,2.61,-17.7,26,.84,.7)
    box(steel,0,.48,-20.52,25,.96,.87)
    for(const [i,x] of stalls.entries()){
      const sign=panel(texture(768,160,(g,w,h)=>{
        g.fillStyle=ink;g.fillRect(0,0,w,h)
        g.fillStyle='#e3b374';g.fillRect(12,12,3,136)
        text(g,'0'+(i+1),106,76,86,'#f3c789',148)
        g.fillRect(190,31,2,98)
        text(g,menus[i].split('').join(' '),476,75,82,cream,495)
      }))
      plane(sign,x,2.641,-17.336,3.95,.81)
      box(glowStrip,x,2.203,-17.69,3.76,.058,.19)
      box(glass,x,1.78,-17.524,3.94,.84,.015)
      box(steel,x,1.36,-17.52,4,.034,.048)
      for(const s of sides){
        box(steel,x+s*1.974,1.58,-17.52,.048,1.22,.055)
        box(oak,x+s*1.94,.546,-17.423,.037,.731,.071)
        box(iron,x+s*.87,.48,-20.03,1.6,.712,.036)
        box(steel,x+s*.87,.48,-20,1.56,.68,.042)
        box(iron,x+s*.87,.75,-19.95,.42,.024,.05)
        post(steel,x+s*1.08,1.18,-20.44,.286,.42)
        post(iron,x+s*1.08,1.42,-20.44,.074,.08)
      }
      box(steel,x,2.22,-20.32,3.84,.32,1.31)
      box(steel,x,3.26,-20.57,1.36,1.95,.68)
      for(let j=-6;j<=6;j++)box(iron,x+j*.255,2.22,-19.65,.174,.144,.055)
      // A low food rail below the glass, leaving room to pass a tray.
      for(let j=0;j<5;j++){
        const u=x-1.15+j*.476
        box(steel,u,1.014,-17.869,.461,.068,.522)
        box(iron,u,1.05,-17.87,.425,.011,.48)
        const dish=i===0?trim:i===5?white:food[(i+j+style)%food.length]
        box(dish,u,1.066,-17.87,.415,.027,.473)
        for(let k=0;k<12;k++){
          const x=u+(k%3-1)*.124,z=-18.04+floor(k/3)*.115
          put(forms.crown,dish,x,1.084+.018*cos(j+k),z,.072,.045,.067,0,k*1.7)
          if(i>0&&k%2===0)put(forms.ball,k%3?leaf:food[4],x+.021,1.13,z,.037,.013,.021,0,k-j)
        }
        rod(steel,[u-.019,1.086,-17.97],[u+.048,1.226,-18.22],.012)
      }
      for(let j=0;j<6;j++)post(i===0?oak:white,x-1.655,1.002+j*(i===0?.073:.029),-17.82,.17,i===0?.066:.024)
      box(iron,x+1.56,1.12,-17.631,.073,.28,.073)
      box(iron,x+1.56,1.296,-17.63,.35,.208,.091)
      plane(till,x+1.56,1.3,-17.581,.294,.091)
      shadow(x,-17.6,6.38,1.71)
      // Floor marks stop short of the cross aisle behind the queues.
      for(let j=0;j<4;j++)box(trim,x,.005,-17.07+j*.7,.56,.008,.045)
    }
    finish()
    const people=mealPeople(group,seats,stalls,style)
    return {room,clear,update(moving){
      panels()
      entrance.update(moving)
      const day=(1-light.night)*(1-rainfall.value*.48)
      daylight.value=day
      key.castShadow=quality!=='eco'&&!resources.constrained
      if(key.castShadow&&!key.shadow.map)renderer.shadowMap.needsUpdate=true
      key.intensity=.72+1.52*day;hemi.intensity=1.35+.47*day
      vista.color.setRGB(.07+day*2.15,.13+day*2.13,.32+day*1.95)
      people(minute,breezeTime.value)
    }}
  }
  return {
    plans,jump,
    get name(){return current?.name},
    get landing(){return current.landing},
    atDoor(x,z){
      for(const d of diningDoors){
        if(abs(x-d.ox)>3||abs(z-d.oz)>3)continue
        const [u,v]=d.local(x,z)
        if(abs(u)<1.52&&v>0&&v<d.reach)return d.name
      }
    },
    enter(name){
      current=plans[name]
      renderer.shadowMap.needsUpdate=true
      if(!current)return
      current.interior??=build(current)
      jump('entrance')
    },
    free(x,z){
      const [u,v]=current.local(x,z)
      return abs(u)<12.53&&v> -16.94&&v<(abs(u)<1.52?-.13:-.55)&&current.interior.clear(u,v)
    },
    locate(x,z){
      const [u,v]=current.local(x,z)
      return v>-.51&&abs(u)<1.52?null:current.name
    },
    render(moving){
      const {interior}=current
      interior.update(moving)
      presentation.render(interior.room,camera,quality,moving,moving?resources.motionScale:1,lighting)
    }
  }
})()
