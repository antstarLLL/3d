function schoolPoint(u,h,v){
  const [x,z]=softwareSchool.front(u,v)
  return [x,softwareSchool.level+h,z]
}
// The viewfinder uses the live campus camera. Only the final print is a 2D
// canvas, so a browser download never includes controls, pins or framing aids.
const studio={
  open:false,live:false,drift:null,busy:false,frame:null,format:'postcard',url:null,
  shapes:[[16,9],[3,4],[1,1]],shape:0,
  names:['春樱','盛夏','金秋','暖冬'],
  get place(){return drone.active?'校园航拍':building?.plans[building.name].label??sportsHall.plans[sportsHall.name]?.label??spots[active].name},
  // Constrain orbit angles on close shots to keep the camera outside the wall.
  details:{
    cascade:{at:[459.8,-22.35,349.4],eye:[461.23,-20.99,370.85],facing:.07,heights:[-23,-19]},
    observatory:{
      at:observatory.point(0,4.98,6),eye:observatory.point(0,4.5,31.5),
      facing:observatory.angle-TAU,heights:[observatory.base+2,observatory.base+8]
    },
    'observatory-night':{
      at:observatory.point(0,15,-13.8),eye:observatory.point(2.35,24,-.5),
      facing:observatory.angle-TAU,heights:[observatory.base+10,observatory.base+19]
    },
    'software-brick':{
      at:schoolPoint(12.45,10.2,-30),eye:schoolPoint(16.45,9,-34),facing:softwareSchool.a-PI,
      heights:[softwareSchool.level+6,softwareSchool.level+18]
    },
    brick:{at:[79,13.75,-3.24],eye:[82.35,12.54,-6.62],facing:PI/2},
    study:{at:[79,14.3,-4.5],eye:[84.05,14.63,-4.74],facing:PI/2},
    eaves:{at:[75.9,31.48,-13.5],eye:[79.7,32.53,-17.9],facing:PI},
    portico:{at:libraryPoint(-1.1,8,45.78),eye:libraryPoint(-4.7,8.3,50.9),facing:libraryAngle}
  },
  sequence:[['春晨',555],['夏午',780],['秋夕',1056],['冬夜',1140]],
  walks:{
    'ming-axis':[15,212,.153,-.157,1.39],
    'ming-stone':[-33.35,80,-.22,-.19,1.11],
    'ming-pool':[0,95,0,-.155,1.16],
    nursery:[...qinghe.houses[0].at(.41,-3.6),qinghe.houses[0].a+.03,.123,1.05],
    'glass-beds':[...qinghe.front.at(-13,qinghe.depth-2.4),qinghe.front.a,-.023,1.05],
    'palm-hall':[-653,-33,2.7,-.184,1.04],
    museum:[...museum.at(-9,19),museum.angle-.255,-.21,1.1],
    'museum-hall':[...museum.at(-1.6,-5.1),museum.angle-.34,-.165],
    'museum-court':[98,227,.99,-.203],
    visibility:[...weatherStation.at(-2.31,6.75),PI+.5,-.127,1.5],
    grove:zehuTrail.stops.grove,steles:zehuTrail.stops.steles,
    'grove-dusk':[491.42,345.86,.55,.055,1.08],
    'moon-gate':[...wancui.at(0,25.4),wancui.angle,-.055,1.5],
    stage:[...wancui.at(.4,8.6),wancui.angle+.019,-.095,1.44],
    gallery:[...wancui.at(14.53,10.64),wancui.angle+.055,-.013,1.08],
    get 'stage-night'(){return this.stage},
    'software-window':[...softwareSchool.front(14,-34),softwareSchool.a-PI-Math.atan2(5,4),-.14],
    'software-arch':[...softwareSchool.front(-2,-48),softwareSchool.a+PI+.11,-.297],
    'software-link':[...peachWalk.yard.foot,peachWalk.yard.look],
    'software-door':[...softwareSchool.front(.1,3.6),softwareSchool.a+.011,-.19,1.24],
    'software-night':[...softwareSchool.front(-6.2,4),softwareSchool.a-.58,-.154],
    get peach(){return [...peachWalk.spot.foot,peachWalk.spot.look]},
    'peach-summer':[...softwareSchool.front(-12.8,8),softwareSchool.a-.89,-.105],
    'qiu-down':[...softwareSchool.front(-.82,40.7),softwareSchool.a+PI-.022,.281],
    'qiu-up':[...softwareSchool.front(1.04,75.5),softwareSchool.a+.026,-.067,1.32],
    'qiu-seven':[...softwareSchool.front(1.37,114.8),softwareSchool.a+PI+.043,-.132],
    'peach-lake':[318,379,-1.65,-.14],
    ripples:[-1085.76,-415.15,1.596,.756,1.6],
    shuttle:[-18.98,425.74,2.21,.062,1.6],
    boarding:[-25.42,434.79,-.166,.268],
    bikes:[-20.86,433.65,-2.07,.194],
    wing:[84.4,-13.6,2.26,-.37],
    ironwork:[28.64,428.73,1.116,.759,1.6],
    inlet:[-1085.76,-415.15,1.596,.756,1.6],
    'north-canopy':[-19,302,.119,.018],
    'east-canopy':[...gateXZ(campusGates[1],4,-107),campusGates[1].a-.13,.044],
    get 'east-autumn'(){return this['east-canopy']},
    'lavender-walk':[...yunshan.walk,-.105],
    'rose-walk':[693.93,364.65,.21,.193]
  },
  routes:{
    get qinghe(){return [parkIndex,888,1]},
    get nursery(){return [parkIndex,942,0]},
    get greenhouse(){return [glassIndex,838,1]},
    get 'glass-beds'(){return [glassIndex,865,0]},
    get 'palm-hall'(){return [glassIndex,903,1]},
    get museum(){return [museumIndex,944,0]},
    get 'museum-hall'(){return [museumIndex,898,0]},
    get 'museum-court'(){return [museumIndex,818,1]},
    get 'weather-station'(){return [stationIndex,855,1]},
    get visibility(){return [stationIndex,872,1]},
    grove:[3,861,2],'grove-dusk':[3,1068,2],cascade:[3,810,1],steles:[3,905,0],
    get 'moon-gate'(){return [gardenIndex,914,0]},
    get stage(){return [gardenIndex,972,0]},
    get gallery(){return [gardenIndex,883,2]},
    get 'stage-night'(){return [gardenIndex,1135,1]},
    get observatory(){return [observatoryIndex,925,0]},
    get 'observatory-night'(){return [observatoryIndex,1140,2]},
    get sundial(){return [dialIndex,872,0]},
    get 'software-roof'(){return [peachIndex,852,0]},
    get 'software-arch'(){return [peachIndex,884,0]},
    get 'software-link'(){return [peachIndex,828,1]},
    get 'software-window'(){return [peachIndex,848,0]},
    get 'software-brick'(){return [peachIndex,888,0]},
    get software(){return [peachIndex,817,0]},
    get 'software-lobby'(){return [peachIndex,890,0]},
    get 'software-garden'(){return [peachIndex,850,0]},
    get 'software-class'(){return [peachIndex,890,0]},
    get 'software-lab'(){return [peachIndex,890,0]},
    get 'software-door'(){return [peachIndex,884,0]},
    get 'software-night'(){return [peachIndex,1155,1]},
    get 'qiu-down'(){return [peachIndex,915,0]},
    get 'qiu-up'(){return [peachIndex,877,0]},
    get 'qiu-seven'(){return [peachIndex,955,0]},
    get peach(){return [peachIndex,889,0]},
    get 'peach-summer'(){return [peachIndex,942,1]},
    'peach-lake':[3,720,0],
    umbrellas:[4,1010,1],ripples:[10,935,2],
    shuttle:[1,615,1],boarding:[1,926,1],bikes:[1,959,2],
    wing:[0,889,1],ironwork:[1,755,1],inlet:[10,949,2],
    'north-canopy':[1,605,1],'east-canopy':[10,635,1],'east-autumn':[10,995,2],'lavender-walk':[7,yunshan.time,1],
    get 'rose-walk'(){return [roseIndex,roseGarden.bloomTime,0]},
    lavender:[7,yunshan.time,1],yunshan:[7,597,0],'lavender-dusk':[7,1070,1],
    get roses(){return [roseIndex,roseGarden.bloomTime,0]},
    lake:[3,1056,2],spring:[0,562,0],brick:[0,889,1],summer:[8,775,1],
    'ming-axis':[0,552,1],'ming-stone':[0,625,2],'ming-pool':[0,1144,0],
    'class-steps':[0,624,0],'class-pair':[0,941,1],'class-cycle':[1,605,1],
    study:[0,1150,1],eaves:[0,856,1],portico:[4,640,1],
    fountain:[4,968,1],autumn:[4,956,2],winter:[2,556,3],avenue:[1,1114,0],
    'library-hall':[4,838,1],'library-stacks':[4,878,1],'library-study':[4,947,1],'library-window':[4,968,1],
    'library-am':[4,555,1],'library-noon':[4,780,1],'library-dusk':[4,1066,1],'library-rain':[4,1155,1],
    'library-life':[4,635,1],'library-lamps':[4,1147,1],
    basketball:[9,685,1],badminton:[9,936,1],
    // Walking poses relative to the hall, in metres and radians.
    morning:[9,526,0,[-66.8,24,.62,-.16]],
    dusk:[9,1114,2,[-66.1,-20,-.561,-.15]],
    rain:[9,1155,1,[-65.9,10,.289,-.166]]
  },
  init(){
    spots.forEach(({gate},i)=>{
      if(gate)this.routes['gate-'+gate.key]=[i,gate.time,1]
    })
    spots.forEach((spot,i)=>$('photoSpots').append(new Option(spot.name,String(i))))
    $('photoEntry').onclick=$('leavePhoto').onclick=()=>this.toggle()
    $('shotSelect').onchange=e=>{
      const value=e.target.value
      if(!value)return
      this.choose(value)
      e.target.value='';e.target.blur()
    }
    $('frameShape').onclick=()=>{
      this.shape=(this.shape+1)%this.shapes.length
      this.resize()
    }
    $('gridToggle').onclick=()=>{
      const grid=$('thirds')
      grid.hidden=!grid.hidden
      $('gridToggle').setAttribute('aria-pressed',String(!grid.hidden))
    }
    $('motionToggle').onclick=()=>this.animation(!this.live)
    $('replayStop').onclick=()=>{
      if(this.busy)return
      if(this.peopleShot)this.choose(this.peopleShot)
      else northShuttle.arrive(-2.6)
      this.animation(true)
    }
    $('drift').onclick=()=>{
      this.follow=null
      if(this.drift){this.stopDrift();redraw();return}
      interrupt()
      this.drift={t:0,yaw:state.yaw,r:state.r}
      $('drift').setAttribute('aria-pressed','true')
      redraw()
    }
    for(const button of document.querySelectorAll('[data-lens]')){
      button.onclick=()=>this.lens(Number(button.dataset.lens))
    }
    for(const button of document.querySelectorAll('[data-season]')){
      button.onclick=()=>this.season(Number(button.dataset.season))
    }
    for(const button of document.querySelectorAll('[data-print]')){
      button.onclick=()=>{
        this.format=button.dataset.print
        for(const b of $('prints').children)b.setAttribute('aria-pressed',String(b===button))
        $('printHint').textContent={photo:'保留取景画面',postcard:'附地点、季节与取景时刻',series:'春晨、夏午、秋夕、冬夜 · 可滑动对照'}[this.format]
      }
    }
    $('photoTime').oninput=e=>{
      setMinute(Number(e.target.value));scrubUntil=performance.now()+125;redraw()
    }
    $('photoTime').onchange=()=>{scrubUntil=0;redraw()}
    $('shutter').onclick=()=>this.shoot()
    $('retake').onclick=()=>$('proof').close()
    this.sequence.forEach(([label,time],i)=>{
      const text=label+' · '+two(floor(time/60))+':'+two(time%60)
      for(const id of ['leftSeason','rightSeason'])$(id).add(new Option(text,i))
    })
    $('showSeries').onclick=()=>this.compare(false)
    $('showSplit').onclick=()=>this.compare(true)
    $('swap').onclick=()=>{this.pair.reverse();this.paintSplit()}
    for(const [i,id] of ['leftSeason','rightSeason'].entries()){
      $(id).onchange=e=>{
        const pick=Number(e.target.value)
        if(this.pair[1-i]===pick)this.pair.reverse()
        else this.pair[i]=pick
        this.paintSplit()
      }
    }
    $('splitRange').oninput=()=>this.paintSplit()
    $('savePhoto').onclick=()=>{
      // Set the target on the user's own anchor click. Some browsers block
      // a synthetic second download from an asynchronous blob callback.
      if(!$('comparison').hidden)this.saveSplit()
    }
    $('proof').onclose=()=>{
      if(this.url)URL.revokeObjectURL(this.url)
      this.url=null;this.cards=null
      $('splitImage').width=0
      $('splitImage').height=0
      $('proofImage').removeAttribute('src');$('savePhoto').removeAttribute('href')
      prevFrame=0;redraw()
    }
  },
  toggle(){
    if(this.busy||$('proof').open)return
    if(drone.active)drone.pause()
    pauseSun();interrupt();keys.clear();pointers.clear();releaseStick()
    velocity.x=velocity.z=0
    this.follow=null
    this.open=!this.open
    document.body.classList.remove('scenery')
    document.body.classList.toggle('photographing',this.open)
    $('photoUI').hidden=!this.open
    $('toast').textContent=''
    this.lens(1)
    if(this.open){
      this.shape=innerWidth>=innerHeight?0:1
      this.resize()
      this.animation(!reduced&&!resources.constrained&&quality!=='eco')
      this.season(campusSeason.value)
      displayTime()
      $('leavePhoto').focus({preventScroll:true})
    }else{
      this.live=false
      camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
      sizeBuffers()
      $('photoEntry').focus({preventScroll:true})
    }
    redraw()
  },
  resize(){
    const slot=$('viewSlot').getBoundingClientRect(),[a,b]=this.shapes[this.shape]
    const k=Math.min(slot.width/a,slot.height/b)
    const width=Math.round(k*a),height=Math.round(k*b)
    this.frame={width,height}
    for(const [key,n] of Object.entries({width,height,left:slot.x+(slot.width-width)/2,top:slot.y+(slot.height-height)/2})){
      document.body.style.setProperty('--photo-'+key,n+'px')
    }
    $('frameShape').querySelector('span').textContent=a+':'+b
    camera.aspect=a/b;camera.updateProjectionMatrix()
    sizeBuffers();redraw()
  },
  choose(value){
    const preset=this.routes[value]
    this.lens(1)
    const lamps=value==='library-lamps'
    const libraryRoom=Object.hasOwn(libraryInterior.plans,value)
    const courtyard=value.startsWith('library-')&&!lamps&&!libraryRoom&&value!=='library-window'
    lakeClose=value==='lake';fountainClose=value==='fountain'||courtyard&&value!=='library-life';roseClose=value==='roses';gymCorner=false
    fieldView=value==='lavender'?2:preset?.[0]===7?1:0
    yardView=['software-roof','software-arch','software-link','software-window','software-brick'].includes(value)
    go(preset?preset[0]:Number(value),true)
    this.peopleShot=value.startsWith('class-')?value:null
    $('replayStop').hidden=!this.peopleShot&&value!=='boarding'&&value!=='shuttle'
    $('replayStop').textContent=this.peopleShot?'重新跟拍':'重播靠站'
    if(preset){
      if(value==='shuttle'||value==='bikes')northShuttle.arrive()
      if(value==='boarding')northShuttle.arrive(this.live?0:1.88)
      this.season(preset[2]);setMinute(preset[1])
      const wet=lamps||value==='rain'||value==='dusk'||value==='avenue'||value==='library-rain'||value==='inlet'
      campusWeather.set(value==='umbrellas'||value==='ripples'?'shower':wet?'wet':'dry')
      if(libraryRoom||Object.hasOwn(softwareInterior.plans,value))enterRoom(value)
      if(value==='library-window'){
        enterRoom('library-hall')
        state.target.set(...libraryPoint(1.62,libraryInterior.landing+1.86,42.25))
        state.yaw=libraryAngle+PI+.012;state.pitch=.045
        this.lens(1.85)
      }
      if(value==='software-garden'){
        enterRoom('software-lobby')
        const [x,z]=softwareSchool.front(0,-11.22)
        state.target.set(x,softwareSchool.landing+1.86,z)
        state.yaw=softwareSchool.a+PI;state.pitch=0
        this.lens(1.39)
      }
      if(Object.hasOwn(sportsHall.plans,value))enterCourt(value)
      if(value==='umbrellas'){
        walkMode(true)
        libraryWalkers.restart()
        state.target.set(...libraryPoint(-3.25,1.97,74.83))
        state.yaw=libraryAngle+Math.atan2(5.1,-3.29)
        state.pitch=.115
        this.lens(1.6)
      }
      if(value==='dusk'||value==='avenue')lampOverride=1
      if(value==='avenue')walkMode(true,true,false,hillStarts.uphill)
      if(this.peopleShot){
        walkMode(true)
        campusLife.restart()
        this.follow=value
        this.lens(value==='class-steps'?1.54:value==='class-pair'?2.24:2.7)
        campusLife.track(value,state)
      }
      if(this.walks[value]){
        const [x,z,yaw,pitch,zoom]=this.walks[value]
        walkMode(true)
        if(zoom)this.lens(zoom)
        state.target.set(x,floorAt(x,z)+1.86,z)
        state.yaw=yaw;state.pitch=pitch
      }
      if(lamps){
        walkMode(true)
        state.target.set(...libraryPoint(36.5,2.12,88.3))
        state.yaw=libraryAngle+Math.atan2(-4.5,3)
        state.pitch=.106
      }
      if(courtyard){
        const life=value==='library-life'
        const eye=life?libraryPoint(33,3.5,91):libraryPoint(-10,3.86,181)
        const at=life?libraryPoint(43,1.5,85):libraryPoint(0,8.6,74)
        state.target.set(...at)
        const delta=V(...eye).sub(state.target)
        state.r=delta.length()
        state.yaw=Math.atan2(delta.x,delta.z);state.pitch=Math.asin(delta.y/state.r)
      }
      if(this.details[value]){
        detailView=this.details[value]
        applyState(bookmark(active))
        this.animation(false)
      }
      if(preset[3]){
        const [x,z,yaw,pitch]=preset[3],c=cos(eastAngle),s=sin(eastAngle)
        const u=-973+x*c+z*s,v=-357+z*c-x*s
        walkMode(true)
        state.target.set(u,floorAt(u,v)+1.86,v)
        state.yaw=eastAngle-PI/2+yaw;state.pitch=pitch
      }
      if(value==='software'){softwareSchool.overview();this.lens(.375)}
      if(value==='observatory')this.lens(.695)
      if(value==='winter')state.r*=1.12
    }
    redraw()
  },
  season(value){
    if(campusSeason.value!==value){
      campusSeason.value=value
      lastSun=lastProbe=-Infinity
      renderer.shadowMap.needsUpdate=sunDirty=true
    }
    for(const b of $('seasons').children)b.setAttribute('aria-pressed',String(Number(b.dataset.season)===value))
    redraw()
  },
  lens(value){
    camera.zoom=value;camera.updateProjectionMatrix()
    for(const b of $('lenses').children)b.setAttribute('aria-pressed',String(Number(b.dataset.lens)===value))
    redraw()
  },
  animation(on){
    this.live=on
    $('motionToggle').setAttribute('aria-pressed',String(on))
    prevFrame=0;redraw()
  },
  stopDrift(){
    if(!this.drift)return
    this.drift=null
    $('drift').setAttribute('aria-pressed','false')
  },
  advance(dt){
    const path=this.drift
    if(!path)return
    // Keep the subject in frame. On foot, turn in place so the camera
    // never travels through a wall or into a pool.
    path.t+=dt
    const t=path.t*TAU/32
    state.yaw=path.yaw+sin(t)*(walking?.26:.19)/camera.zoom
    state.r=path.r*(1-.052*(1-cos(t)))
  },
  async shoot(){
    if(this.busy||!this.open||$('proof').open)return
    this.busy=true
    interrupt();keys.clear();velocity.x=velocity.z=0
    $('shutter').disabled=true
    const now=performance.now()
    let sheet
    try{
      sheet=this.print(now)
      const blob=await new Promise(resolve=>sheet.toBlob(resolve,'image/png'))
      if(!blob)throw Error('Unable to encode print')
      this.url=URL.createObjectURL(blob)
      $('proofImage').src=$('savePhoto').href=this.url
      this.fileName=['云大呈贡',this.place,this.format==='series'?'四季组照':this.names[campusSeason.value]+'-'+$('clock').value.replace(':','')].join('-')+'.png'
      $('proofModes').hidden=this.format!=='series'
      this.pair=[0,3];$('splitRange').value=50
      this.compare(false)
      $('proof').showModal()
    }catch(error){
      console.error(error)
      toast('照片生成失败，请降低画质后重试')
    }finally{
      this.busy=false;$('shutter').disabled=false
      redraw()
    }
  },
  compare(enabled){
    $('proofImage').hidden=enabled;$('comparison').hidden=!enabled
    $('savePhoto').href=this.url;$('savePhoto').download=this.fileName
    $('showSeries').setAttribute('aria-pressed',String(!enabled))
    $('showSplit').setAttribute('aria-pressed',String(enabled))
    $('savePhoto').lastChild.textContent=enabled?'保存对照图':this.cards?'保存组照':'保存照片'
    if(enabled)this.paintSplit()
  },
  paintSplit(){
    const [left,right]=this.pair
    $('leftSeason').value=left;$('rightSeason').value=right
    const pic=$('splitImage'),{width:w,height:h}=this.cards[0]
    if(pic.width!==w||pic.height!==h){pic.width=w;pic.height=h}
    const ctx=pic.getContext('2d'),percent=Number($('splitRange').value)
    const cut=Math.round(w*percent/100)
    if(cut>0)ctx.drawImage(this.cards[left],0,0,cut,h,0,0,cut,h)
    if(cut<w)ctx.drawImage(this.cards[right],cut,0,w-cut,h,cut,0,w-cut,h)
    $('divider').style.left=percent+'%'
  },
  saveSplit(){
    const pic=$('splitImage'),w=pic.width,h=pic.height,pad=Math.round(w*.024)
    const paper=document.createElement('canvas')
    paper.width=w+2*pad;paper.height=h+pad+Math.round(w*.108)
    const ctx=paper.getContext('2d')
    ctx.fillStyle='#faf7ee';ctx.fillRect(0,0,paper.width,paper.height)
    ctx.drawImage(pic,pad,pad)
    ctx.fillRect(pad+Math.round(w*Number($('splitRange').value)/100)-1,pad,2,h)
    const tags=this.pair.map(i=>this.sequence[i][0])
    printFooter(ctx,pad,pad+h,w,this.place,tags.join('   /   '))
    $('savePhoto').download=['云大呈贡',this.place,...tags].join('-')+'.png'
    $('savePhoto').href=paper.toDataURL('image/png')
  },
  print(now){
    const series=this.format==='series',plain=this.format==='photo'
    const [a,b]=this.shapes[this.shape]
    const edge=resources.constrained||quality==='eco'?1280:quality==='fine'?2560:2048
    const scale=floor(min(edge,renderer.capabilities.maxTextureSize)/max(a,b)/(series?1.6:1))
    const w=scale*a,h=scale*b,space=plain?0:Math.round(w*.024),gap=Math.round(w*.014)
    const width=series?2*w+gap:w,height=series?2*h+gap:h
    const sheet=document.createElement('canvas')
    sheet.width=width+2*space
    sheet.height=height+space+(plain?0:Math.round(width*.108))
    const ctx=sheet.getContext('2d')
    ctx.fillStyle='#faf7ee';ctx.fillRect(0,0,sheet.width,sheet.height)
    this.cards=series?[]:null
    const original={season:campusSeason.value,minute,lampOverride,lampFade}
    try{
      // Render directly at print resolution, including HDR and reflections.
      // Copy in the same task before WebGL discards its drawing buffer.
      renderer.setDrawingBufferSize(w,h,1)
      for(let i=0;i<(series?4:1);i++){
        if(series){
          this.season(i)
          setMinute(this.sequence[i][1])
        }
        updateSun(false);updateLights(now);renderCampus(false)
        const x=space+(i%2)*(w+gap),y=space+floor(i/2)*(h+gap)
        if(series){
          const tile=document.createElement('canvas')
          tile.width=w;tile.height=h
          tile.getContext('2d').drawImage(canvas,0,0,w,h)
          this.cards.push(tile)
          ctx.drawImage(tile,x,y)
          printLabel(ctx,x,y,w,this.sequence[i][0],$('clock').value)
        }else ctx.drawImage(canvas,x,y,w,h)
      }
      if(plain){
        ctx.textAlign='right';ctx.font=Math.round(w*.0105)+'px sans-serif'
        ctx.shadowBlur=4;ctx.shadowColor='#102522';ctx.fillStyle='#ffffffdf'
        ctx.fillText('地图数据 © OpenStreetMap 贡献者',w*.986,h-w*.013)
      }else{
        printFooter(ctx,space,space+height,width,this.place,
          series?'四季同景':this.names[original.season]+'   /   '+$('clock').value)
      }
      return sheet
    }finally{
      if(series){
        this.season(original.season)
        setMinute(original.minute);lampOverride=original.lampOverride;lampFade=original.lampFade
        updateSun(false);updateLights(now)
      }
      sizeBuffers()
      renderCampus(false)
    }
  }
}

function printLabel(ctx,x,y,w,season,clock){
  ctx.save()
  ctx.translate(x+w*.026,y+w*.023);ctx.scale(w/1000,w/1000)
  ctx.fillStyle='#102f32c9';ctx.fillRect(0,0,144,40)
  ctx.fillStyle='#fff8e7';ctx.font='600 21px "Noto Serif CJK SC",serif'
  ctx.fillText(season,14,27)
  ctx.font='19px Georgia,serif';ctx.fillText(clock,77,27)
  ctx.restore()
}

function printFooter(ctx,x,y,w,place,caption){
  ctx.save()
  ctx.translate(x,y);ctx.scale(w/1000,w/1000)
  const serif='"Noto Serif CJK SC","Songti SC",serif'
  ctx.fillStyle='#143f3b';ctx.font='bold 32px '+serif
  ctx.fillText(place,0,50)
  ctx.font='15px '+serif
  ctx.fillText('云南大学   ·   呈贡校区',1,81)
  ctx.textAlign='right';ctx.font='22px '+serif
  ctx.fillText(caption,904,48)
  ctx.fillStyle='#547169';ctx.font='12px sans-serif'
  ctx.fillText('地图数据 © OpenStreetMap 贡献者',904,79)
  // A small ink stamp drawn as type and geometry, independent of the GUI.
  ctx.translate(965,54);ctx.rotate(-.12)
  ctx.strokeStyle=ctx.fillStyle='#aa4634'
  ctx.lineWidth=2.6;ctx.strokeRect(-29,-29,58,58)
  ctx.lineWidth=.9;ctx.strokeRect(-25,-25,50,50)
  ctx.textAlign='center';ctx.font='bold 20px '+serif
  ctx.fillText('云大',0,-3);ctx.fillText('四季',0,19)
  ctx.restore()
}
