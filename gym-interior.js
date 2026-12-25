// Walkable reconstructions in the two solid shells in east.js. Keep their
// geometry out of the exterior's baked batches and allocate only on entry.
const sportsHall=(()=>{
  const rooms={},c=cos(eastAngle),s=sin(eastAngle)
  const plans={
    basketball:{label:'篮球馆',wing:29,X:20,start:[-15.9,8.45,-1.06,-.098]},
    badminton:{label:'羽毛球馆',wing:-29,X:36,start:[-33.85,10.2,-.98,-.068]}
  }
  const Z=13.6
  let current=null
  const local=(x,z)=>[(x+973)*c-(z+357)*s,(x+973)*s+(z+357)*c]
  const ink='#153e51',gold='#edb449',white='#fffcf1'
  function lettering(g,text,x,y,h,color,width){
    g.fillStyle=color;g.font='bold '+h+'px "Noto Sans CJK SC",sans-serif'
    g.textAlign='center';g.textBaseline='middle';g.fillText(text,x,y,width)
  }
  function courtMap(X,basket){
    // Metre coordinates, with canvas +y along the building's local +z.
    return texture(3072,2048,(g,w,h)=>{
      g.scale(w/(2*X),h/(2*Z));g.translate(X,Z)
      let n=312
      const random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
      g.fillStyle='#855531';g.fillRect(-X,-Z,2*X,2*Z)
      for(let z=-Z;z<Z;z+=.138){
        for(let x=-X-random()*2;x<X;){
          const len=1.16+random()*1.7
          g.fillStyle='hsl('+(31+random()*5)+' 60% '+(66+random()*12)+'%)'
          g.fillRect(x,z,len-.006,.132)
          for(let k=0;k<9;k++){
            g.fillStyle=k%2?'#ffe19d65':'#70340326'
            g.fillRect(x+random()*len*.54,z+random()*.13,random()*len*.46,.009)
          }
          x+=len
        }
      }
      if(basket){
        const circle=(x,r)=>{g.beginPath();g.arc(x,0,r,0,TAU);g.stroke()}
        g.fillStyle='#103848eb'
        for(const d of sides){
          g.fillRect(-16,d*7.5,32,d*1.54)
          g.fillRect(14*d,-7.5,2*d,15)
        }
        g.strokeStyle=white;g.lineWidth=.055
        g.strokeRect(-14,-7.5,28,15)
        for(const d of sides){
          g.save();g.scale(d,d)
          g.fillStyle='#205669e0';g.fillRect(-14,-2.45,5.8,4.9)
          g.strokeRect(-14,-2.45,5.8,4.9)
          circle(-8.2,1.8)
          const a=Math.asin(6.6/6.75)
          g.beginPath();g.moveTo(-14,-6.6);g.arc(-12.425,0,6.75,-a,a);g.lineTo(-14,6.6);g.stroke()
          g.beginPath();g.arc(-12.425,0,1.3,-PI/2,PI/2);g.stroke()
          for(const y of sides)for(const x of [-12.25,-11.3,-10.35,-9.4])g.strokeRect(x,y*2.45,.023,.16*y)
          lettering(g,'Y U N N A N    U N I V E R S I T Y',0,8.23,.54,white,13)
          g.translate(-15,0);g.rotate(PI/2);lettering(g,'云 南 大 学',0,0,.86,white,7)
          g.restore()
        }
        g.fillStyle=white;g.fillRect(-.026,-7.5,.052,15)
        circle(0,1.8);g.fillStyle=ink;g.fill()
        g.strokeStyle=gold;circle(0,1.62)
        lettering(g,'YNU',0,-.18,1.07,white,2.7)
        lettering(g,'1 9 2 3',0,.62,.36,gold,2)
      }
      // Soft falloff under the stands and by the perimeter pads.
      for(const d of sides){
        const fade=(edge)=>{
          const grad=g.createLinearGradient(0,edge,0,edge-d*3.6)
          grad.addColorStop(0,'#130e0caa');grad.addColorStop(.36,'#1c131120');grad.addColorStop(1,'#1c131100')
          g.fillStyle=grad;g.fillRect(-X,edge,2*X,-d*3.6)
        }
        fade(d*(basket?9.6:Z));g.save();g.rotate(PI/2);fade(d*X);g.restore()
      }
    })
  }
  function matMap(){
    return texture(1024,2048,(g,w,h)=>{
      g.scale(w/7.5,h/15.6);g.translate(3.75,7.8)
      g.fillStyle='#17795f';g.fillRect(-3.75,-7.8,7.5,15.6)
      g.fillStyle='#218e70';g.fillRect(-3.05,-6.7,6.1,13.4)
      for(let x=-3.75;x<3.75;x+=1.5){
        g.fillStyle='#003b3129';g.fillRect(x,-7.8,.014,15.6)
      }
      g.fillStyle=white
      for(const d of sides){
        for(const x of [2.59,3.05])g.fillRect(x*d-.02,-6.72,.04,13.44)
        for(const z of [1.98,5.94,6.7])g.fillRect(-3.05,z*d-.02,6.1,.04)
        g.fillRect(-.02,1.98*d,.04,4.72*d)
        g.save();g.scale(d,d);lettering(g,'云 南 大 学    /    Y N U',0,7.19,.285,white,5);g.restore()
      }
    })
  }
  // From the entry end (+x facing), each successive row has three
  // side-by-side courts. Both the guide and the meshes use these centres.
  const rows=Array.from({length:4},(_,row)=>({
    x:(row-1.5)*17,
    courts:Array.from({length:3},(_,col)=>({
      z:(col-1)*8.2,id:String(3*row+col+1).padStart(2,'0')
    }))
  }))
  function courtGuide(){
    return texture(768,1024,(g,w,h)=>{
      g.fillStyle=ink;g.fillRect(0,0,w,h)
      lettering(g,'羽 毛 球 馆',w/2,66,50,white,600)
      lettering(g,'B A D M I N T O N    /    1 2    C O U R T S',w/2,124,18,gold,670)
      rows.forEach(({courts},row)=>{
        const y=819-row*184
        lettering(g,'0'+(row+1)+' 排',82,y,27,gold,104)
        courts.forEach(({id},col)=>{
          const x=230+col*186
          g.fillStyle='#197d67';g.fillRect(x-79,y-74,158,148)
          g.strokeStyle='#92d2bd';g.lineWidth=2;g.strokeRect(x-71,y-66,142,132)
          lettering(g,id,x,y,56,white,130)
        })
      })
      lettering(g,'↑    入  场    ↑',w/2,963,31,gold,560)
    })
  }
  function build(plan){
    const {X,wing,label}=plan,basket=plan===plans.basketball
    const room=new T.Scene(),group=new T.Group()
    group.position.set(-973+wing*s,0,-357+wing*c);group.rotation.y=eastAngle
    room.add(group)
    const hemi=new T.HemisphereLight(0xf8fbff,0xd9bea4,1.8)
    const key=new T.DirectionalLight(0xffedd2,1.1)
    key.position.set(-5,27,-14);room.add(hemi);group.add(key,key.target)
    key.castShadow=true
    key.shadow.mapSize.set(2048,1024)
    Object.assign(key.shadow.camera,{left:-X-5,right:X+5,top:24,bottom:-21,near:1,far:65})
    key.shadow.camera.updateProjectionMatrix()
    key.shadow.normalBias=.021;key.shadow.bias=-.00021
    const daylight={value:1},sunSlope={value:0}
    const {solid,flat,put,box,plane,rod,obstacle,shadow,panel,finish,clear}=indoorParts(group,5.5)
    const metal=solid(0x445568),steel=solid(0x9aa5aa),black=solid(0x182431),ivory=solid(0xe9e6db)
    const navy=solid(0x153b51),teal=solid(0x166978),timber=solid(0xca8b53),amber=solid(0xf4aa38)
    const lamp=flat(0xffffff),windowMat=flat(0xffffff)
    lamp.color.multiplyScalar(4.5)
    const plaque=(text,col,bg,ratio=4)=>panel(texture(ratio<2?256:1024,Math.round((ratio<2?256:1024)/ratio),(g,w,h)=>{
      g.fillStyle=bg;g.fillRect(0,0,w,h)
      lettering(g,text,w/2,h*.49,h*.67,col,w*.89)
    }))
    // A rough reflected image of the high windows and strip lights. Project
    // from the current eye so the highlights move while walking or shooting.
    function finishFloor(map,gloss){
      const m=solid(0xffffff,{map})
      m.customProgramCacheKey=()=>'hall-'+wing+'-'+gloss
      m.onBeforeCompile=shader=>{
        shader.uniforms.daylight=daylight
        shader.uniforms.sunSlope=sunSlope
        shader.fragmentShader='uniform float daylight, sunSlope;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 ray=normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz);
          vec3 origin=cameraPosition+ray*length(vViewPosition)-vec3(${group.position.x},0.,${group.position.z});
          mat2 invRot=mat2(${c},${s},${-s},${c});
          vec2 p=invRot*origin.xz, dir=invRot*ray.xz;
          float t=(13.45-sign(dir.y)*p.y)/max(.001,abs(dir.y));
          vec2 win=vec2(p.x+dir.x*t,-ray.y*t);
          float panes=smoothstep(0.,.3,abs(fract(win.x/4.)-.5)) *
            smoothstep(4.,7.,win.y)*(1.-smoothstep(9.,12.,win.y))*
            (1.-smoothstep(${X-2}.,${X+1}.,abs(win.x)));
          vec2 roof=p+dir*10.3/max(.001,-ray.y);
          vec2 k=(abs(fract(roof/vec2(4.,6.))-.5)-vec2(.25,.04))*vec2(4.,6.);
          float bars=exp(-2.*dot(max(k,0.),max(k,0.)))*
            (1.-smoothstep(9.,10.,abs(roof.y)))*(1.-smoothstep(${X-2}.,${X}.,abs(roof.x)));
          // Soft mullion shadows across the floor, fading in overcast weather.
          vec2 projection=vec2(p.x-(p.y+13.6)*sunSlope,(p.y+13.6)*.94);
          float sunlit=smoothstep(5.9,6.33,projection.y)*(1.-smoothstep(10.58,11.1,projection.y))*
            (1.-smoothstep(${X-1}.,${X}.,abs(projection.x)))*
            smoothstep(.02,.31,abs(mod(projection.x+2.,4.)-2.))*
            (.56+.44*smoothstep(.0,.16,abs(fract(projection.y/1.22)-.5)));
          outgoingLight*=.92+vec3(.49,.39,.27)*sunlit*daylight*daylight;
          outgoingLight+=vec3(.85,.94,1.)*(panes*daylight+bars*.48)*${gloss}*(.32+pow(max(0.,1.+ray.y),2.));
          #include <opaque_fragment>`)
      }
      return m
    }
    put(forms.plane,finishFloor(courtMap(X,basket),.36),0,0,0,X*2,Z*2,1,-PI/2)
    // Acoustic slats, padded lower walls, recessed window bays and trusses.
    const slats=solid(0xffffff,{map:texture(512,512,(g,w,h)=>{
      for(let i=0;i<w;i+=16){
        g.fillStyle=i%48?'#c48d5a':'#be8452';g.fillRect(i,0,14,h)
        g.fillStyle='#573f2f';g.fillRect(i+14,0,2,h)
        g.fillStyle='#e6b88a';g.fillRect(i,0,1,h)
      }
    })})
    const glazing=texture(256,256,(g,w,h)=>{
      const grad=g.createLinearGradient(0,0,0,h)
      grad.addColorStop(0,'#8eb6d8');grad.addColorStop(.62,'#f3fcff');grad.addColorStop(1,'#bbcfbc')
      g.fillStyle=grad;g.fillRect(0,0,w,h)
      for(let i=0;i<24;i++){
        g.fillStyle='#29485708';g.fillRect(0,i*11,w,2)
      }
    })
    windowMat.map=glazing
    box(metal,0,13.3,0,X*2+.4,.38,Z*2+.4)
    for(let z=-13;z<=13;z+=.5)box(steel,0,13.02,z,X*2,.16,.095)
    const wallSign=plaque('云 南 大 学    ·    '+label,white,ink,7)
    const motto=plaque('会 泽 百 家     至 公 天 下',white,'#a0392c',8)
    const exit=plaque('安全出口   EXIT',white,'#087755',5)
    for(const d of sides){
      const z=d*Z,x=d*X,face=d===1?PI:0
      box(ivory,0,6.6,z+d*.16,X*2,13.3,.32)
      box(ivory,x+d*.16,6.6,0,.32,13.3,Z*2+.6)
      for(let u=-X+2;u<X;u+=4){
        plane(slats,u,3.05,z-d*.018,3.99,5.85,face)
        plane(windowMat,u,8.46,z-d*.07,3.83,4.9,face)
        for(let k=-1;k<=1;k++)box(metal,u+k*.94,8.46,z-d*.13,.063,5,.13)
        for(let k=-2;k<=2;k++)box(metal,u,8.46+k*1.22,z-d*.14,3.94,.089,.17)
        box(steel,u-2,6.6,z-d*.19,.32,13.2,.44)
        box(ivory,u-2,6.6,z-d*.43,.28,13.2,.067)
        box(black,u,1.28,z-d*.22,4,2.56,.16)
        for(let k=0;k<4;k++)box(navy,u-1.5+k,1.28,z-d*.32,.985,2.56,.3)
        if(!basket){
          box(teal,u,4.38,z-d*.12,3.62,2.77,.1)
          for(let k=-8;k<=8;k++)box(navy,u+k*.205,4.38,z-d*.19,.046,2.76,.09)
        }
      }
      for(const y of [2.58,5.9,11])box(metal,0,y,z-d*.23,X*2,.18,.55)
      box(amber,0,2.73,z-d*.28,X*2,.075,.13)
      // End wall markings, acoustic fins and pairs of double doors.
      for(let j=-3;j<=3;j++){
        plane(slats,x-d*.04,6.47,j*3.82,3.8,12.96,-d*PI/2)
        box(metal,x-d*.14,6.56,j*3.82-1.91,.25,13.1,.106)
        for(let k=0;k<4;k++)box(navy,x-d*.18,1.28,j*3.82-1.43+k*.955,.3,2.56,.94)
      }
      box(navy,x-d*.19,5.98,0,.35,.52,27)
      box(amber,x-d*.29,5.66,0,.19,.094,27)
      for(const a of sides){
        const v=a*7.64
        box(black,x-d*.22,1.35,v,.45,2.7,2.62)
        for(const k of sides){
          box(teal,x-d*.47,1.28,v+k*.606,.12,2.55,1.18)
          box(metal,x-d*.55,1.62,v+k*.65,.07,.95,.53)
          box(windowMat,x-d*.59,1.62,v+k*.65,.018,.84,.43)
          box(steel,x-d*.58,1.02,v+k*.2,.09,.52,.045)
        }
        plane(exit,x-d*.28,3.01,v,1.36,.29,-d*PI/2)
        shadow(d*(X-.74),v,1.7,4)
      }
      plane(d>0?wallSign:motto,x-d*.32,10,0,13,1.58,-d*PI/2)
      for(const y of [10.86,12.68])box(steel,x-d*.42,y,0,.48,.16,27)
    }
    for(let x=-X;x<=X;x+=4){
      for(const h of [10.94,12.72])box(ivory,x,h,0,.18,.19,26.8)
      for(let j=0;j<16;j++){
        const a=(j-8)*1.66
        rod(steel,[x,j%2?12.72:10.94,a],[x,j%2?10.94:12.72,a+1.66],.077)
        if(j%2===0)rod(ivory,[x,10.94,a],[x,12.72,a],.05)
      }
      if(x===X)continue
      for(const z of [-9,-3,3,9]){
        for(const a of [.74,3.26])rod(metal,[x+a,10.42,z],[x+a,12.96,z],.022)
        box(black,x+2,10.48,z,3.13,.21,.47)
        for(const d of sides)box(lamp,x+2,10.36,z+d*.096,2.97,.042,.145)
      }
    }
    for(const d of sides){
      box(metal,0,11.17,d*9,X*2,.22,.22)
      rod(steel,[-X,11.89,d*11.9],[X,11.89,d*11.9],.32)
      for(let x=-X+2;x<X;x+=4)box(black,x,11.62,d*11.9,1.4,.2,.42)
    }
    if(basket){
      const scoreboard=panel(texture(1024,384,(g,w,h)=>{
        g.fillStyle='#0c1723';g.fillRect(0,0,w,h)
        for(const d of sides){
          lettering(g,d<0?'主 队   HOME':'客 队   GUEST',512+d*338,71,44,white,280)
          lettering(g,'00',512+d*338,228,165,'#ffb43a',270)
        }
        lettering(g,'10:00',512,130,87,'#ff5438',330)
        lettering(g,'第  1  节',512,259,54,'#bfffe5',240)
      }))
      const shotClock=plaque('24','#ff4b22','#12171e',1.35)
      const glass=solid(0xbce5ed,{transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide})
      const rim=solid(0xff4916),hoop=new T.TorusGeometry(.225,.012,8,48)
      const seats=[solid(0x226696),solid(0x26899f),solid(0xe9ad48)]
      for(const d of sides){
        box(black,d*(X-.36),7.66,0,.25,2.59,6.83)
        plane(scoreboard,d*(X-.51),7.66,0,6.51,2.37,-d*PI/2)
        // Retractable base, braced boom, glass and an open diamond net.
        const back=d*12.8,ring=d*12.425
        box(black,d*16.38,.17,0,2.79,.34,1.41)
        box(teal,d*16.35,.7,0,2.58,.98,1.32)
        box(navy,d*15.34,1.19,0,.76,2.18,1.38)
        box(ivory,d*15.34,2.22,0,.8,.095,1.42)
        for(const a of sides){
          rod(metal,[d*17.4,.95,a*.5],[d*15.34,3.37,a*.43],.093)
          rod(steel,[d*15.34,1.2,a*.48],[d*14.77,3.32,a*.32],.12)
          rod(ivory,[d*15.35,3.33,a*.39],[back,3.19,a*.54],.074)
          rod(steel,[d*14.89,3.3,a*.3],[back,3.86,a*.73],.045)
        }
        shadow(d*16.2,0,6.45,3.78);obstacle(d*16.38,0,2.79,1.41)
        plane(glass,back,3.475,0,1.8,1.05,-d*PI/2)
        for(const a of sides){
          box(ivory,back,3.475,a*.89,.06,1.07,.045)
          box(ivory,back,3.475+a*.515,0,.06,.05,1.8)
          box(ivory,back-d*.04,3.27,a*.287,.024,.45,.04)
          box(ivory,back-d*.04,3.27+a*.208,0,.024,.04,.59)
        }
        box(navy,back,2.938,0,.112,.078,1.86)
        box(rim,back-d*.079,3.045,0,.19,.048,.16)
        put(hoop,rim,ring,3.05,0,1,1,1,PI/2)
        box(black,back+d*.08,4.36,0,.19,.54,.73)
        plane(shotClock,back-d*.023,4.36,0,.69,.5,-d*PI/2)
        rod(metal,[back+d*.13,3.32,0],[back+d*.13,4.32,0],.04)
        const knot=(j,i)=>{
          const a=(i+j*.5)*TAU/12,r=[.22,.186,.148,.13,.125,.133][j]
          return [ring+r*cos(a),3.044-j*.083,r*sin(a)]
        }
        for(let i=0;i<12;i++)for(let j=0;j<5;j++){
          for(const k of [0,-1])rod(ivory,knot(j,i),knot(j+1,i+k),.004)
        }
        for(let j=-3;j<3;j++){
          const left=max(-19,j*7+.72),right=min(19,(j+1)*7-.72)
          obstacle((left+right)/2,d*11.58,right-left,4.1)
        }
        for(let row=0;row<6;row++){
          const z=d*(9.86+row*.61),h=.32*(row+1)
          box(metal,0,h/2,z,38,h,.625)
          box(steel,0,h,z,38,.04,.62)
          for(const x of [-14,-7,0,7,14]){
            box(amber,x,h,z-d*.3,1.1,.06,.06)
            box(steel,x,h-.22,z-d*.43,1.1,.13,.26)
          }
          for(let i=-33;i<=33;i++){
            const x=i*.55
            if(abs(x-Math.round(x/7)*7)<.78)continue
            const seat=seats[abs(x)>16||row===4?2:floor(abs(x)/7+.5)%2]
            box(black,x,h+.18,z,.081,.32,.2)
            box(seat,x,h+.35,z,.485,.093,.4)
            box(seat,x,h+.56,z+d*.17,.484,.417,.086,d*.15)
          }
        }
        for(const x of [-10.5,0,10.5]){
          const sector=plaque(String.fromCharCode(66+x/10.5+(d>0?3:0))+'  区',white,ink,2)
          box(navy,x,3.85,d*13.1,2.36,1.16,.22)
          plane(sector,x,3.85,d*12.98,2.34,1.14,d>0?PI:0)
        }
      }
      // A training ball by the sideline, with recessed dark seams.
      const ball=new T.SphereGeometry(.12,36,24),seam=new T.TorusGeometry(.119,.0026,5,48)
      put(ball,solid(0xc55523),-11.8,.121,6.8,1,1,1)
      for(const a of [0,PI/2])put(seam,black,-11.8,.121,6.8,1,1,1,.41,a)
      put(seam,black,-11.8,.121,6.8,1,1,1,1.98)
      shadow(-11.8,6.8,.53,.44)
    }else{
      const rubber=finishFloor(matMap(),.105)
      const weave=texture(64,64,(g,w,h)=>{
        g.fillStyle='#170f12';g.fillRect(0,0,w,10);g.fillRect(0,0,10,h)
      })
      weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(320,40)
      const net=flat(0xffffff,{map:weave,side:T.DoubleSide,transparent:true,depthWrite:false})
      const cloth=new T.PlaneGeometry(6.1,.76,32,1)
      const p=cloth.attributes.position
      for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-.026*(1-(p.getX(i)/3.05)**2))
      // The long axis of play is x. Rotate both the mat and the cloth,
      // leaving the full 13.4 x 6.1 m line layout intact.
      const flatCourt=new T.Quaternion().setFromEuler(new T.Euler(-PI/2,PI/2,0,'YXZ'))
      const guide=panel(courtGuide())
      box(navy,-X+.4,2.61,0,.14,3.65,2.76)
      plane(guide,-X+.48,2.61,0,2.7,3.6,PI/2)
      for(const {x,courts} of rows){
        const range=plaque(courts[0].id+'  –  '+courts[2].id,white,ink,3)
        for(const d of sides){
          box(navy,x,3.96,d*13.08,3.7,1.27,.16)
          plane(range,x,3.96,d*12.99,3.68,1.22,d>0?PI:0)
          box(amber,x,3.28,d*13.02,3.7,.074,.095)
          // Leave the cross aisles and the ends of the nets clear.
          for(const offset of [-4.15,4.15]){
            const u=x+offset
            for(let k=0;k<4;k++)box(timber,u,.456,d*(12.31+k*.13),3.6,.075,.116)
            for(const j of sides)box(metal,u+j*1.48,.213,d*12.51,.109,.426,.49)
            shadow(u,d*12.51,5,1.63);obstacle(u,d*12.51,3.6,.52)
          }
        }
        for(const {z,id} of courts){
          put(forms.plane,rubber,x,.009,z,7.5,15.6,1,flatCourt)
          put(cloth,net,x,1.17,z,1,1,1,0,PI/2)
          obstacle(x,z,.38,6.76)
          for(const d of sides){
            const post=z+d*3.05
            box(black,x,.061,post+d*.13,.38,.12,.4)
            rod(amber,[x,.1,post],[x,1.573,post],.034)
            box(ivory,x,1.55,post,.084,.079,.081)
            box(ivory,x,1.163,post,.028,.76,.029)
            shadow(x,.02+post,.86,1.26)
            const pt=k=>[x,1.532-.026*(1-(k/8)**2),z+d*k*3.05/8]
            for(let j=0;j<8;j++)rod(ivory,pt(j),pt(j+1),.021)
          }
          // Umpire ladder with a number visible from either baseline.
          const u=z+3.86,number=plaque(id,white,ink,1.28)
          for(const d of sides){
            rod(metal,[x+d*.29,0,u-.36],[x+d*.29,1.69,u-.18],.027)
            rod(metal,[x+d*.29,0,u+.32],[x+d*.29,1.86,u+.2],.027)
            rod(amber,[x+d*.29,1.69,u+.21],[x+d*.29,1.69,u-.18],.026)
            box(navy,x+d*.31,1.22,u,.04,.42,.54)
            plane(number,x+d*.335,1.22,u,.52,.4,d*PI/2)
          }
          for(let j=1;j<=5;j++)box(steel,x,j*.27,u-.36+j*.031,.61,.042,.086)
          box(teal,x,1.44,u,.59,.091,.43)
          box(teal,x,1.68,u+.22,.58,.45,.085)
          shadow(x,u,1.48,1.68);obstacle(x,u,.68,.76)
        }
      }
    }
    finish()
    return {
      plan,room,
      free(x,z){
        return abs(x)<X-.93&&abs(z)<Z-.74&&clear(x,z)
      },
      light(day){
        daylight.value=day
        sunSlope.value=clamp((800-minute)/470,-.7,.7)
        key.castShadow=quality!=='eco'&&!resources.constrained
        if(key.castShadow&&!key.shadow.map)renderer.shadowMap.needsUpdate=true
        windowMat.color.setRGB(.023+day*2,.055+day*2.25,.13+day*2.5)
        hemi.intensity=1.48+day*.33
        key.intensity=1.14+day*.56
      }
    }
  }
  const lighting={axis:V(0,-1,0),disk:rgb(0),gold:0,night:.28}
  return {
    plans,
    get name(){return current},
    atDoor(x,z){
      const [u,v]=local(x,z)
      return u>=-40.95&&u< -39&&abs(v)<2.23
    },
    enter(name){
      if(current&&!name)renderer.shadowMap.needsUpdate=true
      current=name
      if(!name)return
      const plan=plans[name]
      rooms[name]??=build(plan)
      const [x,z,yaw,pitch]=plan.start,v=z+plan.wing
      state.target.set(-973+x*c+v*s,1.86,-357+v*c-x*s)
      state.yaw=eastAngle+yaw;state.pitch=pitch;state.r=0
    },
    free(x,z){
      const [u,v]=local(x,z),room=rooms[current]
      return room.free(u,v-room.plan.wing)
    },
    floor(x,z){
      if(current!=='basketball')return 0
      const [,v]=local(x,z)
      return clamp((abs(v-plans.basketball.wing)-9.18)/.61,0,6)*.32
    },
    render(moving){
      const room=rooms[current]
      room.light((1-light.night)*(1-rainfall.value*.46))
      presentation.render(room.room,camera,quality,moving,moving?resources.motionScale:1,lighting)
    }
  }
})()
