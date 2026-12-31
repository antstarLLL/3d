// Diners and counter staff in the dining room's local metre coordinates.
function mealPeople(group,seats,stalls,style){
  const {abs,cos,sin,exp,floor,round,max,min,atan2,PI}=Math,tau=2*PI
  const profiles=[[480,730,1080],[465,724,1070],[495,742,1088]]
  const [breakfast,lunch,dinner]=profiles[style]||profiles[0]
  const apron=[0x426358,0x883d3b,0x3a4e62][style]??0x426358
  const trayColor=[0x654638,0x485a54,0x665241][style]??0x654638
  const shirts=[0x56778a,0xc6b69a,0x80575a,0x475657,0x4f7163,0xb27b52,0xd7d4ca,0x67678a,0xa4adb2,0x984c40]
  const pants=[0x353e4a,0x514b46,0x324857,0x8c8072,0x454749]
  const skins=[0xd2a081,0xdba988,0xc69172,0xe2b599,0xbc886d]
  const hairs=[0x242325,0x2e2826,0x3b302b,0x27262b]
  let randomState=(style??0)+867
  function random(){
    randomState=(Math.imul(randomState,1664525)+1013904223)>>>0
    return randomState/4294967296
  }
  const pick=palette=>palette[floor(random()*palette.length)]
  function student(place){
    return {...place,shirt:pick(shirts),pants:pick(pants),skin:pick(skins),hair:pick(hairs),
      shoes:random()>.38?0xe6ddcb:0x423e42,scale:.91+.16*random(),width:.88+.22*random(),
      phase:tau*random(),pace:.82+.42*random(),cut:floor(random()*4),noodles:random()>.73}
  }

  // Prefer a spread of occupied tables near the main aisle. Keep a diner's
  // seat and appearance stable as the room fills and empties.
  const rowNoise=new Map()
  const diners=seats.map(seat=>{
    const table=Math.round((seat.z-.73*seat.side)*100)
    if(!rowNoise.has(table))rowNoise.set(table,random())
    const rank=random()+.17*rowNoise.get(table)+.027*abs(seat.x)+.017*abs(seat.z+7.7)
    return student({...seat,rank,yaw:seat.side>0?PI:0})
  }).sort((a,b)=>a.rank-b.rank)
  diners.length=min(diners.length,[27,25,29][style]??27)
  const workers=stalls.map((x,index)=>student({x:x+((index%2)*2-1)*.26,z:-18.68,yaw:0}))
  const lines=stalls.map(x=>{
    const offset=.25*(random()-.5),interest=.84+.28*random()
    const members=Array.from({length:4},(_,i)=>
      student({x:x+offset+.25*(random()-.5),z:-16.63+i*.70,yaw:PI+.24*(random()-.5)}))
    return {members,interest}
  })
  const walking=student({x:0,z:0,yaw:0})

  // One instance batch per primitive. Tight contact shading anchors the feet
  // while the sun shadow map remains independent of the moving people.
  const capacity=diners.length+workers.length*5+1
  const solid=new T.MeshStandardMaterial({color:0xffffff,roughness:.83})
  const shade=new T.MeshBasicMaterial({color:0x48362d,map:contact,transparent:true,opacity:.54,depthWrite:false})
  function lathe(profile,count){
    return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),count)
  }
  const batches=[]
  function batch(name,geometry,material,parts){
    const mesh=new T.InstancedMesh(geometry,material,capacity*parts)
    mesh.name='dining-'+name
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.visible=false
    mesh.frustumCulled=false
    mesh.receiveShadow=material===solid
    mesh.count=0
    group.add(mesh)
    batches.push(mesh)
    return mesh
  }
  const oval=batch('rounded',new T.SphereGeometry(.5,10,7),solid,36)
  const rod=batch('limbs',new T.CylinderGeometry(.46,.5,1,8),solid,14)
  const body=batch('clothing',lathe([[0,-.5],[.34,-.5],[.46,-.37],[.5,.29],[.43,.42],[.22,.5],[0,.5]],10),solid,2)
  const box=batch('accessories',new T.BoxGeometry(1,1,1),solid,9)
  const dishes=batch('bowls',lathe([[0,-.5],[.3,-.5],[.48,.34],[.5,.47],[.47,.5],[.43,.42],[.27,-.35],[0,-.35]],16),solid,1)
  const shadow=batch('contacts',new T.PlaneGeometry(1,1),shade,1)
  const temp=new T.Object3D(),actorRotation=new T.Quaternion(),headRotation=new T.Quaternion()
  const limb=new T.Vector3(),headOffset=new T.Vector3(),up=new T.Vector3(0,1,0)
  const headAngles=new T.Euler(0,0,0,'YXZ'),colors=new Map()
  let ax,az,ca,sa,writeColors
  function actor(x,z,yaw){
    ax=x;az=z;ca=cos(yaw);sa=sin(yaw)
    actorRotation.setFromAxisAngle(up,yaw)
  }
  function put(mesh,color,x,y,z,w,h,d,pitch=0,yaw=0,roll=0,rotation=null){
    const i=mesh.count++
    temp.position.set(ax+ca*x+sa*z,y,az-sa*x+ca*z)
    temp.scale.set(w,h,d)
    if(rotation)temp.quaternion.copy(rotation)
    else temp.rotation.set(pitch,yaw,roll)
    temp.quaternion.premultiply(actorRotation)
    temp.updateMatrix()
    mesh.setMatrixAt(i,temp.matrix)
    if(writeColors&&mesh!==shadow){
      if(!colors.has(color))colors.set(color,new T.Color(color))
      mesh.setColorAt(i,colors.get(color))
    }
  }
  function link(color,ax,ay,az,bx,by,bz,width,depth=width,overlap=.018){
    limb.set(bx-ax,by-ay,bz-az)
    const length=limb.length()
    temp.quaternion.setFromUnitVectors(up,limb.divideScalar(length))
    put(rod,color,(ax+bx)*.5,(ay+by)*.5,(az+bz)*.5,width,length+overlap,depth,0,0,0,temp.quaternion)
  }

  function head(person,x,y,z,pitch,turn,staff){
    const {skin,hair,cut,scale:s}=person
    headRotation.setFromEuler(headAngles.set(pitch,turn,0))
    function feature(color,dx,dy,dz,w,h,d){
      headOffset.set(dx*s,dy*s,dz*s).applyQuaternion(headRotation)
      put(oval,color,x+headOffset.x,y+headOffset.y,z+headOffset.z,w*s,h*s,d*s,0,0,0,headRotation)
    }
    feature(skin,0,0,0,.166,.211,.182)
    feature(hair,0,.033,-.024,.184,.173,.19)
    feature(hair,cut<2?-.034:.027,.055,.049,.116,.089,.103)
    feature(skin,0,-.011,.088,.029,.040,.034)
    for(const side of [-1,1]){
      feature(skin,side*.079,-.004,-.004,.031,.045,.035)
      feature(0x423435,side*.035,.012,.084,.019,.010,.009)
    }
    if(staff){
      feature(0xe7e1d4,0,.113,-.018,.174,.079,.17)
      feature(0xdfd7c7,0,.089,.06,.166,.023,.145)
    }else if(cut===2){
      feature(hair,0,-.012,-.104,.087,.163,.094)
      feature(hair,0,-.119,-.13,.074,.137,.065)
    }else if(cut===3){
      feature(hair,0,-.016,-.048,.180,.163,.119)
    }
  }
  function meal(person,x,y,z){
    put(box,trayColor,x,y+.009,z,.446,.018,.334)
    for(const side of [-1,1]){
      put(box,trayColor,x+side*.219,y+.021,z,.009,.012,.334)
      put(box,trayColor,x,y+.021,z+side*.162,.432,.012,.009)
    }
    put(dishes,0xe5e2d5,x-.077,y+.053,z+.016,.215,.070,.215)
    put(oval,person.noodles?0xebc993:0xf0e6d0,x-.077,y+.080,z+.016,.168,.043,.158)
    put(oval,0xebe2d1,x+.103,y+.031,z+.018,.137,.022,.177)
    put(oval,0x738747,x+.106,y+.050,z+.059,.099,.033,.066)
    put(oval,0xaa5b3d,x+.105,y+.048,z-.025,.109,.029,.071,.05,.2)
    put(oval,0xce913f,x+.083,y+.058,z-.038,.040,.023,.039)
    put(oval,0x587145,x+.137,y+.052,z+.057,.048,.032,.059)
  }

  function pose(person,time,role,position=person){
    const seated=role==='seated',staff=role==='staff',walker=role==='walking'
    const {scale:s,width,shirt,skin,shoes,phase,pace}=person
    const clock=time*pace+phase
    const stride=walker?position.stride:0
    const sway=walker?.017*sin(stride):.015*sin(clock*.88)
    const bob=walker?.025*abs(sin(stride)):.007*sin(clock*1.37)
    const pelvis=seated?.535:.88*s+bob
    const forward=seated?.061:walker?.038:.011
    const shoulderY=pelvis+.426*s
    const shoulderZ=forward+.021
    const span=(staff?.190:.185)*width
    const trousers=staff?0x3e4144:person.pants
    actor(position.x,position.z,position.yaw)
    if(!staff)put(shadow,0,sway,.017,seated?.21:0,.55,seated?.65:.61,1,-PI/2)
    put(oval,trousers,sway,pelvis,0,.307*width,.175*s,.221)
    put(body,staff?0xd8d2c9:shirt,sway,pelvis+.225*s,forward*.5,.397*width,.483*s,.237,.17*forward/.061)
    put(oval,skin,sway,shoulderY+.070*s,shoulderZ,.091,.137*s,.093)

    // Pick up a bite, pause at the mouth, then reach back to the bowl.
    const cycle=(time*.162*pace+phase/tau)%1
    const bite=seated?ease(.16,.37,cycle)*(1-ease(.52,.74,cycle)):0
    const serve=staff?.5+.5*sin(clock*.8):0
    const glance=seated?.10*sin(clock*.61)*(1-bite):.21*sin(clock*.48)
    head(person,sway,shoulderY+.192*s,shoulderZ+.004,
      seated?.23-.11*bite:staff?.12+.08*serve:.036,glance,staff)

    if(staff){
      put(box,apron,sway,pelvis+.27*s,.135,.236*width,.244*s,.018,-.04)
      put(box,apron,sway,pelvis+.035*s,.137,.305*width,.262*s,.022,.06)
      put(box,0xd8cbc0,sway-.060,pelvis+.257*s,.149,.046,.024,.004)
    }else if(!seated&&person.cut!==1){
      const bag=[0x334252,0x524944,0x945739,0x555749][person.cut]
      const y=pelvis+.209*s
      put(body,bag,sway,y,-.166,.322*width,.418*s,.156,.045)
      put(body,bag,sway,y-.067,-.233,.261*width,.197*s,.078)
      put(box,0xc9b58c,sway,y+.061,-.244,.065,.031,.008)
      put(box,0x292b31,sway,y+.005,-.266,.21*width,.009,.009)
      for(const side of [-1,1]){
        const x=sway+side*.119*width
        link(bag,x,shoulderY-.043,-.142,x,shoulderY+.018,.019,.041,.04,.029)
        link(bag,x,shoulderY+.018,.019,x,shoulderY-.093,.115,.041,.039,.026)
        link(bag,x,shoulderY-.093,.115,x+side*.069,y-.12,.039,.04,.04,.023)
      }
    }
    let chopX,chopY,chopZ
    for(const side of [-1,1]){
      const legX=side*.096*width
      const footPhase=(stride/tau+(side>0?.5:0))%1
      const swing=max(0,(footPhase-.57)/.43)
      const step=walker?.276-(.97*min(.57,footPhase))+.552*ease(0,1,swing):0
      const lift=walker?sin(PI*swing)*.079:0
      const kneeY=seated?.468:pelvis-.396*s+lift*.55
      const kneeZ=seated?.372:.071+step*.53
      const footY=.083+lift,footZ=seated?.367:-.018+step
      link(trousers,legX+sway,pelvis,0,legX+side*.027,kneeY,kneeZ,.148*width,.137,.06)
      put(oval,trousers,legX+side*.027,kneeY,kneeZ,.136*width,.118,.128)
      link(trousers,legX+side*.027,kneeY,kneeZ,legX+side*.042,footY,footZ,.107*width,.110,.062)
      put(oval,shoes,legX+side*.042,footY-.023,footZ+.052,.118,.106,.235,-lift*2.3,side*.083)
      put(oval,0x393633,legX+side*.042,footY-.066,footZ+.063,.112,.027,.224,-lift*2.3,side*.083)

      const upperX=sway+side*span
      const elbowX=sway+side*(seated?.216:walker?.222:.232)
      const elbowY=seated?.817+.017*s:shoulderY-.237*s
      const elbowZ=seated?.186+.034*bite:walker?.095:staff?.125:.044
      let handX=elbowX+side*.019,handY=elbowY-.244*s,handZ=elbowZ+.023
      if(seated){
        handX=side>0?.134-.110*bite:-.209
        handY=side>0?.902+(shoulderY+.110*s-.902)*bite:.831
        handZ=side>0?.339-.131*bite:.375+.013*sin(clock)
        if(side>0){chopX=handX;chopY=handY;chopZ=handZ}
      }else if(staff){
        handX=side*.18+.067*sin(clock*.8)
        handY=max(1.052,elbowY-.065)+(side>0?.027:.014)*serve
        handZ=.330+(side>0?.083:.040)*serve
      }else if(walker){
        handX=side*.203;handY=1.022+bob;handZ=.367
      }else if(side>0){
        const gesture=ease(.12,.94,sin(clock*.41))
        handX-=.154*gesture;handY+=.223*gesture;handZ+=.179*gesture
      }
      const short=staff||seated||person.cut%2===0
      const sleeve=short?.61:.84
      const cuffX=upperX+(elbowX-upperX)*sleeve,cuffY=shoulderY+(elbowY-shoulderY)*sleeve
      const cuffZ=shoulderZ+(elbowZ-shoulderZ)*sleeve
      const top=staff?0xd8d2c9:shirt
      put(oval,top,upperX,shoulderY-.025,shoulderZ,.115,.128,.123)
      link(top,upperX,shoulderY,shoulderZ,cuffX,cuffY,cuffZ,.108,.100,.025)
      link(short?skin:top,cuffX,cuffY,cuffZ,elbowX,elbowY,elbowZ,.080,.077,.034)
      put(oval,short?skin:top,elbowX,elbowY,elbowZ,.076,.076,.078)
      link(skin,elbowX,elbowY,elbowZ,handX,handY,handZ,.067,.071,.028)
      put(oval,skin,handX,handY,handZ,.067,.082,.072,seated||walker?-.54:0)
    }
    if(seated){
      meal(person,0,.766,.514)
      for(const offset of [-.007,.007]){
        const x=chopX+offset
        link(0xb88956,x+.022,chopY+.049-.042*bite,chopZ-.045+.092*bite,
          x-.022,chopY-.067+.120*bite,chopZ+.129-.176*bite,.005,.005,0)
      }
    }else if(walker){
      meal(person,0,1.037+bob,.417)
    }
  }

  // Use the side aisle between tables, leaving the centre for arrivals.
  const turnRadius=.34,front=-2.58,back=-13.04,straight=front-back,turn=PI*turnRadius
  const loop=2*(straight+turn),walkerPlace={}
  function walkingPosition(time){
    const distance=(time*.82+3.5)%loop
    const half=distance>=straight+turn,side=half?-1:1
    const leg=distance-(half?straight+turn:0)
    let x,z,yaw
    if(leg<straight){
      x=side*turnRadius;z=half?back+leg:front-leg;yaw=half?0:PI
    }else{
      const angle=(leg-straight)/turnRadius
      x=side*turnRadius*cos(angle)
      z=(half?front:back)-side*turnRadius*sin(angle)
      yaw=atan2(-side*sin(angle),-side*cos(angle))
    }
    walkerPlace.x=x-4.715;walkerPlace.z=z;walkerPlace.yaw=yaw
    walkerPlace.stride=time*.82*tau/.97
    return walkerPlace
  }

  function ease(low,high,value){
    const f=max(0,min(1,(value-low)/(high-low)))
    return f*f*(3-2*f)
  }
  const bell=(minute,peak,width)=>exp(-((minute-peak)**2)/(width*width))
  const lineCounts=new Uint8Array(lines.length)
  let lastMinute=-1,lastPose=-Infinity,lastDiners=0,lastWorkers=0,lastWalker=false,active=false
  return function update(minute,time){
    let changed=false
    if(minute!==lastMinute){
      const open=minute>=400&&minute<1230
      const closing=1-ease(1150,1225,minute)
      const demand=open?(.067
        +.61*bell(minute,breakfast,52)+.93*bell(minute,lunch,56)+.83*bell(minute,dinner,49))*closing:0
      const dinerCount=min(diners.length,round(diners.length*demand))
      const workerCount=open?min(workers.length,max(1,round(workers.length*(.38+.69*demand)))):0
      const hasWalker=demand>.57
      changed=dinerCount!==lastDiners||workerCount!==lastWorkers||hasWalker!==lastWalker
      active=dinerCount>0||workerCount>0||hasWalker
      for(let i=0;i<lines.length;i++){
        const count=min(4,round(4*ease(.14,.94,demand*lines[i].interest)))
        changed=changed||count!==lineCounts[i]
        lineCounts[i]=count
        active=active||count>0
      }
      lastDiners=dinerCount;lastWorkers=workerCount;lastWalker=hasWalker;lastMinute=minute
    }
    if(!active){
      for(const mesh of batches)mesh.visible=false
      return false
    }
    if(!changed&&time>=lastPose&&time-lastPose<1/24)return true
    lastPose=time
    writeColors=changed||!oval.instanceColor
    for(const mesh of batches)mesh.count=0
    for(let i=0;i<lastDiners;i++)pose(diners[i],time,'seated')
    for(let i=0;i<lastWorkers;i++)pose(workers[i],time,'staff')
    for(let i=0;i<lines.length;i++){
      for(let j=0;j<lineCounts[i];j++)pose(lines[i].members[j],time,'queue')
    }
    if(lastWalker)pose(walking,time,'walking',walkingPosition(time))
    for(const mesh of batches){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      const matrix=mesh.instanceMatrix
      matrix.clearUpdateRanges()
      matrix.addUpdateRange(0,mesh.count*16)
      matrix.needsUpdate=true
      if(writeColors&&mesh.instanceColor){
        mesh.instanceColor.clearUpdateRanges()
        mesh.instanceColor.addUpdateRange(0,mesh.count*3)
        mesh.instanceColor.needsUpdate=true
      }
    }
    return true
  }
}
