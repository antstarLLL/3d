// Flight shares the campus camera, terrain and frame clock. In flight state.target
// is the eye, as in walk mode. The orbit bookmark is kept for an exact return.
const drone=(()=>{
  let orbit,home,route,routePath,length,cruising=false,paused=false,progress=0,joinTime=0,joinDuration,joinYaw,joinPitch
  let lastRead=-Infinity,speed=0,lookingUp=false,pan=0
  const offset=V(),previous=V(),ahead=V(),velocity=V(),desired=V()
  const controls=['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ShiftLeft','ShiftRight',
    'ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
  const snapshot=()=>({...state,target:state.target.clone()})
  const axis=(positive,negative)=>Number(keys.has(positive))-Number(keys.has(negative))
  const wrap=a=>Math.atan2(sin(a),cos(a))
  function buildRoute(){
    // North approach, Mingyuan, bell tower, library, east sports grounds, Zehu.
    route=new T.CatmullRomCurve3([
      [0,68,308],[-8,79,120],[80,118,-50],[218,98,-183],[302,105,-404],
      [176,100,-580],[-178,90,-541],[-499,104,-444],[-843,99,-417],
      [-1105,98,-330],[-972,91,-122],[-650,104,-70],[-322,104,-189],
      [-80,126,-176],[209,121,39],[468,85,206],[530,69,381],[350,74,482],[83,75,461]
    ].map(p=>V(...p)),true)
    route.arcLengthDivisions=760
    length=route.getLength()
    routePath=new Path2D()
    for(let i=0;i<180;i++){
      const p=route.getPoint(i/180,ahead)
      routePath.lineTo(...mapXY(p.x,p.z))
    }
    routePath.closePath()
  }
  function drawRoute(c){
    c.strokeStyle='#835527b5';c.lineWidth=9;c.stroke(routePath)
    c.strokeStyle='#ffdd88';c.lineWidth=5;c.stroke(routePath)
  }
  function constrain(p){
    // The far city blocks start at radius 1390 and stop south of z = -650.
    p.z=clamp(p.z,-1092,611)
    p.x=clamp(p.x,max(-1280,-sqrt(1350**2-max(-675,p.z)**2)),974)
    const y=ground(p.x,p.z)
    // Reserve extra headroom over the tower and the library dome, with ramps
    // so a lateral pass does not jump abruptly at the edge of a roof.
    const tower=86-.7*max(0,hypot(p.x-147,p.z+95)-18)
    const dome=56-.5*max(0,hypot(p.x-194,p.z+472)-100)
    p.y=clamp(p.y,max(y+38,tower,dome),y+300)
  }
  function resetInput(){
    keys.clear();pointers.clear();releaseStick()
    velocity.set(0,0,0);speed=0;lastRead=-Infinity
  }
  function setMode(auto){
    cruising=auto
    $('flightMode').lastChild.textContent=auto?'自动巡航':'自由飞行'
    $('cruise').setAttribute('aria-pressed',String(auto))
    $('cruise').innerHTML=auto?icon('pause')+'暂停巡航':icon('play')+'自动巡航'
    $('flightHint').textContent=auto?'拖动环顾　·　空格暂停　·　移动即可接管':'W A S D 移动　·　Q 降 E 升　·　Shift 加速　·　拖动环顾'
    redraw()
  }
  function pause(){
    resetInput()
    paused=false
    if(cruising)setMode(false)
  }
  function enter(view){
    if(orbit||walking||studio.open)return
    if(!route)buildRoute()
    interrupt();resetInput()
    orbit=snapshot()
    if(view||state.r>680){
      route.getPointAt(0,state.target)
      state.yaw=0;state.pitch=.21
    }else{
      const {target,yaw,pitch,r}=orbit
      const distance=max(94,r*cos(pitch))
      const p=state.target.set(sin(yaw)*distance,sin(pitch)*r,cos(yaw)*distance).add(target)
      const terrain=ground(p.x,p.z)
      p.y=clamp(p.y,terrain+70,terrain+195)
      constrain(p)
      state.pitch=clamp(Math.atan2(p.y-target.y,hypot(p.x-target.x,p.z-target.z)),.18,.75)
    }
    state.r=0
    camera.fov=62;camera.updateProjectionMatrix()
    home=snapshot()
    $('droneUI').hidden=$('walkUI').hidden=false
    document.body.classList.add('flying')
    setMode(false)
    if(view==='drone-night')stargaze()
    if(view==='cruise')toggleCruise()
  }
  function exit(){
    pause()
    applyState(orbit);orbit=null
    camera.fov=43;camera.updateProjectionMatrix()
    document.body.classList.remove('flying')
    $('droneUI').hidden=$('walkUI').hidden=true
    projected.active=-1
    redraw()
  }
  function restore(){
    pause();applyState(home);redraw()
  }
  const starsVisible=()=>state.pitch<-.12&&minute>=1155&&skyUniform.storm.value<.1
  function stargaze(){
    if(starsVisible())state.pitch=.38
    else{
      pauseSun();setMinute(1200);campusWeather.set('dry')
      state.pitch=-.34
    }
    joinPitch=0;lastRead=-Infinity;redraw()
  }
  function heading(p){
    route.getPointAt((progress+118/length)%1,ahead)
    return Math.atan2(p.x-ahead.x,p.z-ahead.z)
  }
  function toggleCruise(){
    resetInput()
    if(cruising||paused){
      paused=cruising
      setMode(!cruising)
      return
    }
    // Smoothly intercept the closest stretch of the loop from any takeoff.
    let best=Infinity
    for(let i=0;i<480;i++){
      const d=route.getPointAt(i/480,ahead).distanceToSquared(state.target)
      if(d<best){best=d;progress=i/480}
    }
    route.getPointAt(progress,previous)
    offset.subVectors(state.target,previous)
    joinDuration=max(2,offset.length()/40);joinTime=0
    pan=0;joinYaw=wrap(state.yaw-heading(previous))
    joinPitch=state.pitch<-.12?0:.39-state.pitch
    setMode(true)
  }
  function flyRoute(dt){
    const blend=smooth(0,joinDuration,joinTime)
    joinTime+=dt
    const next=smooth(0,joinDuration,joinTime)
    progress=(progress+dt*29/length)%1
    const p=route.getPointAt(progress,state.target)
    state.yaw+=wrap(heading(p)+joinYaw*(1-next)+pan-state.yaw)
    state.pitch+=joinPitch*(next-blend)
    p.addScaledVector(offset,1-next)
  }
  function look(yaw,pitch){
    state.yaw+=yaw;state.pitch=clamp(state.pitch+pitch,-1.53,1.53)
    if(cruising||paused){
      // Keep the pilot's pan relative to the changing course, even around bends.
      pan+=yaw
      if(pitch)joinPitch=0
    }
    lastRead=-Infinity
  }
  function wheel(factor){
    paused=false
    if(cruising)setMode(false)
    state.target.y+=Math.log(factor)*58
    constrain(state.target);lastRead=-Infinity;redraw()
  }
  function move(dt){
    if(modal.open)return false
    const yaw=axis('ArrowLeft','ArrowRight'),pitch=axis('ArrowDown','ArrowUp')
    if(yaw||pitch)look(yaw*dt*1.28,pitch*dt*.93)
    const x=axis('KeyD','KeyA')+joy.x,z=axis('KeyS','KeyW')+joy.y,y=axis('KeyE','KeyQ')
    if(x||z||y){
      paused=false
      if(cruising)setMode(false)
    }
    const p=state.target
    previous.copy(p)
    if(cruising)flyRoute(dt)
    else{
      const rate=keys.has('ShiftLeft')||keys.has('ShiftRight')?68:26
      desired.set(x*cos(state.yaw)+z*sin(state.yaw),y*.68,z*cos(state.yaw)-x*sin(state.yaw))
      desired.multiplyScalar(rate/max(1,hypot(x,z)))
      velocity.lerp(desired,reduced?1:1-exp(-dt*9))
      if(velocity.lengthSq()<.01)velocity.set(0,0,0)
      p.addScaledVector(velocity,dt)
    }
    constrain(p)
    speed=p.distanceTo(previous)/dt
    return cruising||!!(x||y||z||yaw||pitch||speed)
  }
  function projectFlight(){
    const now=performance.now(),up=starsVisible()
    if(up!==lookingUp||!$('stargaze').hasChildNodes()){
      lookingUp=up
      $('stargaze').innerHTML=up?icon('down')+'俯瞰':icon('moon')+'观星'
    }
    if(now-lastRead<100&&speed)return
    lastRead=now
    const bearing=(Math.round((PI-.314-state.yaw)*180/PI)%360+360)%360
    const dir=['北','东北','东','东南','南','西南','西','西北'][Math.round(bearing/45)%8]
    $('flightHeading').textContent=dir+' '+String(bearing).padStart(3,'0')+'°'
    const p=state.target
    $('flightHeight').textContent=Math.round(p.y-ground(p.x,p.z))
    $('flightSpeed').textContent=Math.round(speed)
    drawMini()
  }
  function key(e){
    if(e.code==='Escape'||e.code==='KeyR'||e.code==='Space'){
      e.preventDefault()
      if(!e.repeat){
        if(e.code==='Escape')exit()
        else if(e.code==='KeyR')restore()
        else toggleCruise()
      }
      return true
    }
    if(!controls.includes(e.code))return false
    e.preventDefault();interrupt();keys.add(e.code);redraw()
    return true
  }
  function init(){
    $('droneEntry').onclick=()=>enter()
    $('exitFlight').onclick=exit
    $('flightHome').onclick=restore
    $('stargaze').onclick=stargaze
    $('cruise').onclick=toggleCruise
    for(const [id,code] of [['ascend','KeyE'],['descend','KeyQ']]){
      const b=$(id)
      b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(code);redraw()}
      b.onlostpointercapture=()=>keys.delete(code)
    }
  }
  return {init,enter,exit,pause,resetInput,move,look,wheel,key,drawRoute,project:projectFlight,get active(){return !!orbit}}
})()
