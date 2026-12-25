// No requests or audio device access until the listener opts in.
// All distances below use the same metres and camera basis as the renderer.
const campusAudio=(()=>{
  let ctx,master,filter,wind,rain,fountain,tyres,motor,door,birds
  let enabled=false,birdTimer,sleepTimer,volume=.58
  const targets=new WeakMap()
  const rate=24000
  // Keep sound generation independent of planting and other seeded scenery.
  let seed=384927
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function noise(kind,seconds,channels=1){
    const n=Math.round(seconds*rate),overlap=rate/3
    const buffer=ctx.createBuffer(channels,n,rate)
    for(let c=0;c<channels;c++){
      const a=new Float32Array(n+overlap)
      let bass=0,mid=0,high=0,gust=0,goal=0
      for(let i=0;i<a.length;i++){
        const x=random()*2-1
        bass+=.028*(x-bass);mid+=.23*(x-mid);high+=.74*(x-high)
        if(i%9300===0)goal=random()
        gust+=.000115*(goal-gust)
        if(kind==='leaves')a[i]=(.26+gust)*(1.25*bass+.36*mid+.18*(high-mid)*gust)
        if(kind==='rain')a[i]=.34*mid+.13*high+.025*x+.32*bass
        if(kind==='water')a[i]=(.84+.34*gust)*(.5*mid+.26*high+.52*bass)
        if(kind==='road')a[i]=1.76*bass+.17*mid
        if(kind==='door')a[i]=high-mid
      }
      // Short filtered noise bursts suggest leaves and individual drops.
      // Longer, lower splashes give the jets a distinct bubbling undertone.
      const count=seconds*({leaves:82,rain:570,water:273}[kind]||0)
      for(let i=0;i<count;i++){
        const start=floor(random()*a.length),leaf=kind==='leaves'
        const splash=kind==='water'
        const length=floor(rate*(leaf?.014+.09*random():splash?.02+.05*random():.003+.014*random()))
        const pitch=(splash?352:1320)*(1+3*random())*TAU/rate
        const amp=(leaf?.16:splash?.95:1.45)*random()**3
        const damping=.21+.72*random()
        let low=0
        for(let j=0;j<length&&start+j<a.length;j++){
          const t=j/length,x=random()*2-1
          low+=damping*(x-low)
          if(leaf)a[start+j]+=amp*(x-.67*low)*sin(PI*t)**2
          else{
            const bubble=(splash?.21:.07)*sin(pitch*j*(1+.12*t))
            a[start+j]+=amp*(low+bubble)*(1-t)**4
          }
        }
      }
      // Crossfade the tail across the first third of a second for a
      // click-free loop. Compensate for the different filter bandwidths.
      let energy=0
      for(let i=0;i<n;i++){
        if(i<overlap){
          const q=i*PI/(2*overlap)
          a[i]=a[n+i]*cos(q)+a[i]*sin(q)
        }
        energy+=a[i]*a[i]
      }
      const out=buffer.getChannelData(c),scale=.103/sqrt(energy/n)
      for(let i=0;i<n;i++)out[i]=clamp(a[i]*scale,-.95,.95)
    }
    return buffer
  }
  function layer(source,spatial=false){
    const gain=ctx.createGain(),pan=spatial?ctx.createStereoPanner():null
    gain.gain.value=0
    source.connect(gain)
    if(pan)gain.connect(pan).connect(filter)
    else gain.connect(filter)
    source.start()
    return {source,gain:gain.gain,pan:pan?.pan}
  }
  function bed(kind,length,channels=1){
    const source=ctx.createBufferSource()
    source.buffer=noise(kind,length,channels);source.loop=true
    return layer(source,channels===1)
  }
  function glide(param,target,time=.14){
    if(targets.get(param)===target)return
    targets.set(param,target)
    param.setTargetAtTime(target,ctx.currentTime,time)
  }
  function place(track,point,radius){
    const d=point.clone().sub(camera.position),distance=d.length()
    const right=camera.matrixWorld.elements
    glide(track.pan,(d.x*right[0]+d.z*right[2])/max(1,distance),.08)
    return (1-smooth(radius*3,radius*5,distance))/(1+(distance/radius)**2)
  }
  function create(){
    const Audio=window.AudioContext||window.webkitAudioContext
    ctx=new Audio()
    master=ctx.createGain();master.gain.value=0
    filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=11000
    const limiter=ctx.createDynamicsCompressor()
    limiter.threshold.value=-10;limiter.ratio.value=6;limiter.knee.value=6
    filter.connect(master).connect(limiter).connect(ctx.destination)
    wind=bed('leaves',9.7,2)
    rain=bed('rain',7.4,2)
    fountain=bed('water',5.7)
    tyres=bed('road',3.3)
    door=bed('door',1.1)
    const drive=ctx.createOscillator()
    drive.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(9),
      Float32Array.of(0,1,.31,.083,.036,.012,.1,.009,.044)))
    motor=layer(drive,true)
    const bytes=Uint8Array.from(atob(birdCallWav),ch=>ch.charCodeAt(0))
    ctx.decodeAudioData(bytes.buffer).then(sample=>{
      birds={sample,gain:ctx.createGain(),pan:ctx.createStereoPanner(),point:V()}
      birds.gain.gain.value=0
      birds.gain.connect(birds.pan).connect(filter)
      if(enabled&&!document.hidden)scheduleBird()
    }).catch(()=>toast('鸟鸣素材解码失败，其他环境音仍可使用'))
  }
  function scheduleBird(){
    clearTimeout(birdTimer)
    if(!birds||!enabled||document.hidden)return
    const chirp=()=>{
      if(!enabled||document.hidden)return
      if(!indoor&&light.night<.63&&rainfall.value<.76){
        // Keep the bird in the same world position while the listener turns.
        const a=random()*TAU,r=6+random()*11
        const x=camera.position.x+r*cos(a),z=camera.position.z+r*sin(a)
        birds.point.set(x,ground(x,z)+4+random()*4,z)
        const call=ctx.createBufferSource()
        call.buffer=birds.sample;call.playbackRate.value=.89+.21*random()
        call.connect(birds.gain);birdLevel()
        const part=floor(random()*3)
        if(part===2)call.start()
        else call.start(0,part*1.24,1.27)
      }
      birdTimer=setTimeout(chirp,6200+random()*11000)
    }
    birdTimer=setTimeout(chirp,1200+random()*2400)
  }
  function birdLevel(){
    const strength=(1-light.night)*(1-rainfall.value)**2
    glide(birds.gain.gain,indoor?0:strength*.32*place({pan:birds.pan.pan},birds.point,14))
  }
  function update(animated){
    if(!enabled||!master||document.hidden)return
    const eye=camera.position,wet=rainfall.value
    const high=smooth(12,245,eye.y-ground(eye.x,eye.z))
    const air=indoor?.11:1-.86*high
    glide(filter.frequency,indoor?920:11000)
    glide(wind.gain,air*(.225+.1*wet)*(1-.43*light.night))
    glide(rain.gain,wet*(indoor?.14:.72-.32*high))
    glide(rain.source.playbackRate,.76+.24*wet)
    if(birds)birdLevel()
    // The fountain is a wide line of jets, with its closest audible
    // point moving along the basins as the camera crosses the square.
    const [x,z]=libraryLocal(eye.x,eye.z)
    const jets=V(...libraryPoint(clamp(x,-32,32),1.8,clamp(z,122,153)))
    glide(fountain.gain,.76*libraryPump.value*place(fountain,jets,32),.28)
    const bus=northShuttle.sound()
    const level=bus&&animated?place(tyres,bus.position,9):0
    const speed=bus?clamp(bus.speed/3.25):0
    if(level){
      place(motor,bus.position,9);place(door,bus.position,9)
      glide(tyres.source.playbackRate,.62+.62*speed,.08)
      glide(motor.source.frequency,79+133*speed,.09)
    }
    glide(tyres.gain,level*speed*(.47+.22*rainFilm.value),.09)
    glide(motor.gain,level*speed*.039,.07)
    glide(door.gain,level*(bus?.door??0)*.47,.039)
  }
  function reflect(){
    for(const button of document.querySelectorAll('[data-sound]')){
      button.setAttribute('aria-pressed',String(enabled))
      button.title=(enabled?'关闭':'开启')+'环境音（M）'
      button.setAttribute('aria-label',button.title)
    }
  }
  function quiet(){
    clearTimeout(birdTimer);clearTimeout(sleepTimer)
    if(!ctx)return
    if(document.hidden)ctx.suspend()
    else{
      glide(master.gain,0,.027)
      sleepTimer=setTimeout(()=>ctx.suspend(),180)
    }
  }
  async function enable(){
    clearTimeout(sleepTimer)
    try{
      if(!ctx)create()
      await ctx.resume()
      if(!enabled||document.hidden)return
      glide(master.gain,volume)
      scheduleBird();redraw()
    }catch{
      enabled=false;reflect()
      ctx?.close();ctx=master=birds=null
      toast('无法开启环境音，请检查浏览器的声音权限')
    }
  }
  function toggle(){
    enabled=!enabled
    if(enabled){
      if(!volume)setVolume(58)
      enable()
    }else quiet()
    reflect()
  }
  function setVolume(percent){
    volume=percent/100
    $('volume').value=percent
    $('volumeValue').value=percent+'%'
    try{localStorage.setItem('ynu.volume',String(percent))}catch{}
    if(enabled&&master)glide(master.gain,volume,.055)
  }
  function init(){
    for(const b of document.querySelectorAll('[data-sound]'))b.onclick=toggle
    try{
      const saved=Number(localStorage.getItem('ynu.volume')??58)
      if(Number.isFinite(saved))setVolume(clamp(saved,0,100))
    }catch{}
    $('volume').oninput=e=>{
      setVolume(Number(e.target.value))
      if(enabled!==!!volume)toggle()
    }
    document.addEventListener('visibilitychange',()=>{
      if(enabled)document.hidden?quiet():enable()
    })
  }
  return {init,toggle,update}
})()
