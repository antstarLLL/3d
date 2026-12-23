const $=id=>document.getElementById(id)
const glyphs={
 rain:'<path d="M6 15H5a4 4 0 0 1-.55-7.96A6.2 6.2 0 0 1 16.5 6a4.5 4.5 0 1 1 2 8.8H18M9 13l-2 5m6-4-3 8m7-8-2 5"/>',
 lamp:'<path d="M9 18v-2c0-2-4-3-4-8a7 7 0 1 1 14 0c0 5-4 6-4 8v2ZM10 21h4"/>',
 tune:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 swim:'<path d="M2 16q2-2 5 0t5 0 5 0 5 0M2 21q2-2 5 0t5 0 5 0 5 0M5 13l6-4-3-3 5-3m-2 6 4 4"/><circle cx="18" cy="9" r="2.25"/>',
 gym:'<path d="M2 20h20M3 20V9l9-5 9 5v11M6 19v-5a2 2 0 0 1 4 0v5m4 0v-5a2 2 0 0 1 4 0v5"/>',
 day:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 sunset:'<path d="M2 17h20M5 21h14M7 16a5 5 0 0 1 10 0M12 3v5M9.5 6 12 8.5 14.5 6M4 9l1.5 1.5M20 9l-1.5 1.5M2 13h1m18 0h1"/>',
 moon:'<path d="M20.5 14.2A9 9 0 0 1 9.8 3.5a9 9 0 1 0 10.7 10.7Z"/><path d="M17 3v5m-2.5-2.5h5"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.4 2.6Q12 12.3 12 14m0 3h.01"/>',
 full:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 focus:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
 tag:'<path d="M19 10q0 5-7 12-7-7-7-12a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
 prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 play:'<path d="M6 4.7q0-2 1.8-.9l12 7.1q1.6 1 0 2.1l-12 7.1Q6 21.2 6 19.2Z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 walk:'<circle cx="14" cy="4.3" r="2"/><path d="m6 13 1.4-4L12 7l3.4 4.1L19 12m-7-5-2 7 4 3 1.3 5m-5-8-1.6 4.8L5 22"/>',
 map:'<path d="m2 5 7-2 6 2 7-2v16l-7 2-6-2-7 2Zm7-2v16m6-14v16"/>',
 expand:'<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6m0 6 7-7"/>',
 back:'<path d="M4 12h16M4 12l7-7m-7 7 7 7"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',
 hall:'<path d="m2 9 10-6 10 6ZM3 21h18M4 18h16M6 11v5m4-5v5m4-5v5m4-5v5"/>',
 tower:'<path d="M6 21h12M8 21V8h8v13M6 8l6-6 6 6Zm6 3v2m0 3v2"/>',
 gate:'<path d="M2 21V6h4v15m12 0V6h4v15M6 10h12M6 19a6 6 0 1 1 12 0M2 3h4m12 0h4"/>',
 book:'<path d="M12 7Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 2v13"/>',
 water:'<path d="M2 11q2-3 5 0t5 0 5 0 5 0M2 16q2-3 5 0t5 0 5 0 5 0M2 21q2-3 5 0t5 0 5 0 5 0M8 6a4 4 0 0 1 8 0"/>',
 ball:'<circle cx="12" cy="12" r="10"/><path d="M5 5l14 14M5 19 19 5M3 9q9-1 12-6M9 21q2-8 12-10"/>',
 hill:'<path d="m2 19 8-15 5 9 3-5 5 11ZM7 10l3 2 3-2"/>'
}
const icon=k=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+glyphs[k]+'</svg>'
document.querySelectorAll('[data-icon]').forEach(b=>{
  b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon))
  if(b.title)b.setAttribute('aria-label',b.title)
})
// Each bookmark has its own orbit centre, eye position, label anchor and walking start.
const spots=[
  {name:'明远楼',type:'hall',area:'礼仪轴',text:'长阶尽头，校训墙上刻着「会泽百家，至公天下」。',at:[0,7,14],eye:[-49,39,229],pin:[0,37,8],foot:[-60,104,-.17]},
  {name:'北门',type:'gate',area:'礼仪轴',text:'穿过弧形拱廊，沿着校园中轴线望向远处的明远楼。',at:[0,-16,429],eye:[-20,2,550],pin:[0,-11,452],foot:[-12,482,-.08]},
  {name:'钟楼',type:'tower',area:'云山',text:'红砖塔身从林间升起，镂空尖顶勾勒出校园的天际线。',at:[147,39,-95],eye:[214,57,14],pin:[147,79,-95],foot:[147,-52,0]},
  {name:'泽湖',type:'water',area:'滨水园林',text:'沿曲折湖岸漫步，穿过小桥，看看水面上的白天鹅。',at:[410,-23,411],eye:[279,43,558],pin:[403,-7,404],foot:[418,454,0]},
  {name:'图书馆',type:'book',area:'书香轴',text:'玻璃穹顶与两翼的红瓦屋面，围合出对称的阅览空间。',at:[194,14,-472],eye:[193,88,-713],pin:[194,55,-472],foot:[255,-581,2.649]},
  {name:'文典广场',type:'hall',area:'庆典轴',text:'站在广场中轴线上，远眺学生会堂与后方的云山。',at:[374,6,-186],eye:[590,71,-165],pin:[314,33,-186],foot:[424,-186,PI/2]},
  {name:'东门田径场',type:'ball',area:'东区',text:'红色跑道环抱绿茵场，从看台上方俯瞰校园东侧。',at:[-898,4,-177],eye:[-723,125,-82],pin:[-887,18,-181],foot:[-887,-181,-.317]},
  {name:'云山',type:'hill',area:'山顶公园',text:'从云山上空回望校园，连绵山色环绕着成片的红屋顶。',at:[-6,15,-123],eye:[-139,148,-324],pin:[-32,55,-173],foot:[28,-127,2.95]},
  {name:'游泳馆',type:'swim',area:'东门 · 云湖畔',text:'顺着云湖岸线，弧形屋面下的玻璃长窗面向湖水。',at:[-1053,6,-109],eye:[-956,24,-166],pin:[-1058,19,-107],foot:[-1046,-155,2.94],look:-.07},
  {name:'东门体育馆',type:'gym',area:'综合训练馆',text:'两翼的高窗之间，多边形门厅连着内院回廊。',at:[-986.6,9.6,-350.65],eye:[-1088.12,43,-303.21],pin:[-971,24,-355],foot:[-1035.74,-335.24,-1.293],look:-.245},
  {name:'东门',type:'gate',area:'兴园路',text:'由兴园路进入校园，沿林荫道走向东门运动区。',at:[-1168,4,-370],eye:[-1261,28,-326],pin:[-1189,8,-360],foot:[-1208,-351,-1.134],look:-.09},
  {name:'东门球场',type:'ball',area:'网球 · 篮球 · 羽毛球',text:'网球场和篮球场之间是林荫带，羽毛球场沿路排开。',at:[-1112,2,-301],eye:[-1248,104,-392],pin:[-1104,7,-309],foot:[-1102,-304,2.01],look:-.025},
  {name:'校园全景',type:'map',area:'呈贡校区',text:'拖动环顾校园，选择任一地标，即可飞抵观景位置。',at:[-151,-12,-236],eye:[-360,1510,1284],foot:[-12,482,-.08]}

]
const count=spots.length-1
let indoor=false,active=0,walking=false,automatic=false,labels=true,timeOfDay=-1,travel=null
const two=i=>String(i).padStart(2,'0')
const pins=[]
const joy={x:0,y:0},keys=new Set(),pointers=new Map()
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let gymCorner=false,lakeClose=false
let quality='auto',waveMotion=false,zoomGoal=null,lastGesture=-Infinity
const velocity={x:0,z:0}
try{
  const saved=localStorage.getItem('ynu.quality')
  if(['eco','auto','fine'].includes(saved))quality=saved
}catch{}
resources.set(quality)
const state={target:V(),yaw:0,pitch:0,r:0}
let dirty=true,raf=0,prevFrame=0,rideStart=0,turn=0
function updateInfo(){
  const s=spots[active]
  $('lakeView').hidden=active!==3
  $('lakeView').innerHTML=icon('water')+(lakeClose?'空中俯瞰':'湖畔观景')
  $('indoor').hidden=active!==8
  $('gymView').hidden=active!==9
  $('gymView').innerHTML=icon('gym')+(gymCorner?'正面视角':'转角视角')
  $('toEast').title=active===8?'前往东门体育馆':'前往游泳馆'
  $('toEast').setAttribute('aria-label',$('toEast').title)
  $('toEast').innerHTML=icon(active===8?'gym':'swim')
  $('spot').textContent=s.name;$('story').textContent=active===3&&lakeClose?'点时钟旁的播放键看日落，按 E 开关湖畔的亭灯。':s.text;$('region').textContent=s.area
  $('number').textContent=active===count?'全景':two(active+1)
  $('total').textContent=active===count?'云大':two(count)
  $('list').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('selected',i===active))
  $('mapspots').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('selected',i===active))
}
const atlas=document.querySelector('#bigmap canvas')
const baseMap=document.createElement('canvas')
baseMap.width=1600;baseMap.height=1100
const mapXY=(x,z)=>[635-.505*x-.164*z,368+.164*x-.505*z]
function paintRing(c,ring,fill,edge){
  c.beginPath()
  for(const [x,z] of ring)c.lineTo(x,z)
  c.closePath();c.fillStyle=fill;c.fill()
  if(edge){c.strokeStyle=edge;c.lineWidth=1.2;c.stroke()}
}
function paintMap(){
  const c=baseMap.getContext('2d')
  c.fillStyle='#e0e7df';c.fillRect(0,0,1600,1100)
  c.save();c.transform(-.505,.164,-.164,-.505,635,368)
  paintRing(c,campusSites['云南大学（呈贡校区）'],'#e4ecd8','#94ad97')
  c.save();c.clip()
  paintRing(c,campusSites['云山'],'#b7d49f')
  paintRing(c,campusSites['青禾生态园'],'#b6d7aa')
  c.lineJoin='round';c.lineCap='round'
  for(let i=0;i<420;i++){
    c.fillStyle=pick(['#7abb9259','#9fca8c61','#e9edac6b'])
    c.beginPath();c.ellipse(range(-1300,930),range(-1060,590),range(18,70),range(15,78),rand(),0,TAU);c.fill()
  }
  c.restore()
  for(const poly of waters){
    c.fillStyle='#66bfc0';c.beginPath();poly.forEach(p=>c.lineTo(p.x,p.z));c.closePath();c.fill()
  }
  for(const {pts,w,road} of paths){
    c.strokeStyle=road?'#fffdf0':'#f2f4dc';c.lineWidth=w+4;c.beginPath()
    pts.forEach(p=>c.lineTo(p.x,p.z));c.stroke()
  }
  c.fillStyle='#f5e9cd';c.fillRect(-33,10,66,451);c.fillRect(-82,19,164,80);c.fillRect(322,-252,160,134)
  for(const {ring} of mapSolids)paintRing(c,ring,'#eac5a3','#c99976')
  for(const key of ['东门网球场','东门羽毛球场','东门篮球场','桦苑足球场','楠苑网球场','楠苑篮球场']){
    paintRing(c,campusSites[key],'#79b5a9','#faf4e5')
  }
  for(const f of footprints){
    c.save();c.translate(f.x,f.z);c.rotate(-f.a)
    if(f.d===223){
      c.lineWidth=12;c.strokeStyle='#dd9377';c.fillStyle='#89c789';c.beginPath();c.roundRect(-59,-105,118,210,56);c.fill();c.stroke()
    }else{
      c.fillStyle='#b78b73';c.fillRect(-f.w/2-1,-f.d/2-4,f.w+2,f.d+4)
      c.fillStyle='#f0b893';c.fillRect(-f.w/2,-f.d/2,f.w,f.d)
    }
    c.restore()
  }
  c.restore()
  c.fillStyle='#36554c';c.font='bold 31px Georgia';c.textAlign='center'
  c.fillText('N',1531,55)
  c.beginPath();c.moveTo(1531,69);c.lineTo(1545,104);c.lineTo(1531,97);c.lineTo(1517,104);c.closePath();c.fill()
  const ctx=atlas.getContext('2d')
  ctx.drawImage(baseMap,0,0)
  ctx.strokeStyle='#467b69';ctx.lineWidth=2.7
  spots.slice(0,count).forEach((s,i)=>{
    const [x,y]=mapXY(s.pin[0],s.pin[2]),[u,v]=markerXY(i)
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
    ctx.beginPath();ctx.fillStyle='#14524b';ctx.arc(x,y,6,0,TAU);ctx.fill()
  })
}
function drawMini(){
  const c=$('map').getContext('2d'),w=540,h=364
  const [tx,ty]=mapXY(state.target.x,state.target.z)
  const scale=active===count?.338:active>=8?1.44:.85
  const mapX=clamp(tx,w/(2*scale),max(w/(2*scale),1600-w/(2*scale)))
  const mapY=clamp(ty,h/(2*scale),max(h/(2*scale),1100-h/(2*scale)))
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#d4e9c6';c.fillRect(0,0,w,h)
  c.save();c.translate(w/2,h/2);c.scale(scale,scale);c.translate(-mapX,-mapY);c.drawImage(baseMap,0,0)
  spots.slice(0,count).forEach((s,i)=>{
    const [x,y]=mapXY(s.pin[0],s.pin[2])
    c.beginPath();c.arc(x,y,8/scale,0,TAU);c.fillStyle='#fdf9e9';c.fill();c.beginPath();c.arc(x,y,5/scale,0,TAU);c.fillStyle='#478577';c.fill()
  })
  c.restore()
  const x=(tx-mapX)*scale+w/2,y=(ty-mapY)*scale+h/2
  c.save();c.translate(x,y);c.rotate(-state.yaw-.314)
  const g=c.createRadialGradient(0,0,5,0,0,102);g.addColorStop(0,'#006b63a0');g.addColorStop(1,'#006b6300')
  c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.arc(0,0,102,PI*.29,PI*.71);c.fill()
  c.restore()
  c.lineWidth=5;c.strokeStyle='white';c.fillStyle='#09655d';c.beginPath();c.arc(x,y-15,15,PI*.8,PI*2.2);c.lineTo(x,y+8);c.closePath();c.fill();c.stroke()
  c.fillStyle='white';c.beginPath();c.arc(x,y-15,5,0,TAU);c.fill()
}
function markerXY(i){
  const p=spots[i].pin
  const [x,y]=mapXY(p[0],p[2])
  const offsets=[[0,-33],[0,-40],[-61,0],[0,-41],[0,51],[-68,49],[-107,-30],[47,74],[30,-76],[0,94],[138,28],[91,-31]]
  return [x+offsets[i][0],y+offsets[i][1]]
}
spots.forEach((s,i)=>{
  const b=document.createElement('button')
  b.innerHTML=icon(s.type)+'<div><small>'+(i===count?'':two(i+1)+' · ')+s.area+'</small><b>'+s.name+'</b></div>'
  b.onclick=()=>{modal.close();go(i)}
  $('list').append(b)
  if(!s.pin)return
  const p=document.createElement('button')
  p.className='pin';p.hidden=true;p.innerHTML=icon(s.type)+s.name;p.onclick=()=>go(i)
  $('pins').append(p);pins.push(p)
  const m=document.createElement('button')
  const [x,y]=markerXY(i)
  m.className='mapspot';m.dataset.spot=s.type;m.innerHTML='<span>'+s.name+'</span><b>'+(i+1)+'</b>';m.setAttribute('aria-label',s.name);m.style.left=x/16+'%';m.style.top=y/11+'%'
  m.onclick=b.onclick;$('mapspots').append(m)
  const item=document.createElement('button')
  item.innerHTML='<b>'+two(i+1)+'</b>'+s.name;item.onclick=b.onclick;$('mapKey').append(item)
})
function project(){
  const w=innerWidth,h=innerHeight,mobile=w<720
  const drawn=[]
  const ordering=spots.slice(0,count).map((s,i)=>[i,camera.position.distanceTo(V(...s.pin))]).sort((a,b)=>a[1]-b[1])
  const overview=state.r>680
  for(const [i,dist] of ordering){
    const p=pins[i],s=spots[i]
    let show=labels&&!walking&&i!==active&&dist<max(686,state.r*2.3)
    if(!overview&&i===7)show=false
    if(active===0&&state.r<350&&dist>420&&i!==4)show=false
    const v=V(...s.pin).project(camera)
    const x=(v.x*.5+.5)*w,y=(-v.y*.5+.5)*h
    const side=i===2&&y<171&&x<w-157&&y>93&&!mobile
    const stem=side?21:overview?15:mobile?15:23
    const top=side?y-14:y-stem-(mobile?28:35)
    if(v.z>1||v.z<0||x<48||x>w-56||top<(mobile?65:98)||y>h*.78||
      (x<480&&y>h-268)||(x>w-111&&top<h*.65&&y>h*.29)||
      drawn.some(([a,b])=>abs(a-x)<115&&abs(b-y)<72))show=false
    if(!overview&&mobile&&dist>state.r*2.15)show=false
    if(!overview&&active===0&&state.r<300&&i===4&&v.z>0&&v.z<1&&dist<770&&top>105&&y<h*.55&&x>70&&x<w-120&&!mobile)show=true
    if(top<136&&x>w-365&&!overview)show=false
    if(show&&!overview){
      const end=V(...s.pin)
      for(let j=1;j<20;j++){
        const u=camera.position.clone().lerp(end,j/20)
        if(u.y<ground(u.x,u.z)+6){show=false;break}
      }
    }
    p.hidden=!show
    if(show){
      p.style.setProperty('--stem',stem+'px')
      p.classList.toggle('side',side)
      p.style.transform=side?'translate(0,-50%) translate('+Math.round(x+stem)+'px,'+Math.round(y)+'px)':
        'translate(-50%,-100%) translate('+Math.round(x)+'px,'+Math.round(y-stem)+'px)' 
      drawn.push([x,y])
    }
  }
  if(!walking)drawMini()
}
const modal=$('modal')
function openModal(id,title){
  pauseSun();interrupt();keys.clear();velocity.x=velocity.z=0;redraw()
  modal.classList.toggle('atlas',id==='bigmap')
  modal.querySelector('h2').textContent=title
  for(const s of ['list','bigmap','guide','preferences'])$(s).hidden=s!==id
  $('mapKey').hidden=id!=='bigmap'
  modal.showModal()
}
$('places').onclick=()=>openModal('list','地标导览')
$('mini').onclick=()=>openModal('bigmap','校园地图')
$('quality').onclick=()=>{
  for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===quality))
  $('waves').checked=waveMotion
  $('deviceNote').textContent=!supportsHDR?'浏览器使用基础渲染，仍可调节分辨率。':resources.software?'检测到软件渲染。若同时使用其他程序，建议选择节能。':'默认停下后不再重绘，切到后台时暂停渲染。'
  openModal('preferences','画质与性能')
}
$('waves').onchange=()=>{waveMotion=$('waves').checked;redraw()}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
  modal.close()
  const next=b.dataset.mode
  if(quality===next)return
  quality=next;resources.set(quality)
  try{localStorage.setItem('ynu.quality',quality)}catch{}
  sizeBuffers()
  sunDirty=true;redraw()
})
$('help').onclick=()=>openModal('guide','漫游指南')
$('close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal&&e.clientX!==0){
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
}}
let toastTimer
function toast(t){
  $('toast').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',2200)
}
$('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{toast('此浏览器暂不支持全屏')}
}
document.addEventListener('fullscreenchange',()=>{
  const text=document.fullscreenElement?'退出全屏':'全屏'
  $('full').title=text;$('full').setAttribute('aria-label',text)
})
// The clock only schedules frames while the user is changing time or playing
// the sunset. The sun and the independent, staggered lamp circuits share a frame.
const presets=[780,1056,1155]
let minute=presets[2],light=CampusRender.daylight(minute),lapse=null,lampFade=null,lampOverride=null
let scrubUntil=0,sunDirty=true,lastProbe=-Infinity,lastSun=-Infinity
const facadeLight={value:0}
for(const m of [gymGlass,pane,litPane])CampusRender.glazing(m,skyUniform,fineNoise,facadeLight,m===gymGlass)
let lampLevel=-1,litState=null
function playState(on){
  const b=$('sunPlay')
  b.title=on?'暂停日落':'播放日落与亮灯'
  b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(on))
  b.innerHTML=icon(on?'pause':'play')
}
function pauseSun(){
  if(!lapse)return
  lapse=null;playState(false);sunDirty=true;redraw()
}
function setMinute(value){
  minute=clamp(value,510,1200)
  lampOverride=lampFade=null;sunDirty=true
}
function setLight(i){
  pauseSun();setMinute(presets[i]);scrubUntil=0;redraw()
}
function displayTime(){
  const m=Math.round(minute)
  const label=two(floor(m/60))+':'+two(m%60)
  if($('clock').value!==label)$('clock').value=label
  if(Number($('sunTime').value)!==m)$('sunTime').value=m
  $('sunTime').setAttribute('aria-valuetext',label)
  const selected=m<996?0:m<1116?1:2
  if(selected!==timeOfDay){
    timeOfDay=selected
    document.querySelectorAll('[data-time]').forEach(b=>{
      const on=Number(b.dataset.time)===selected
      b.classList.toggle('active',on);b.setAttribute('aria-pressed',on)
    })
  }
}
function updateSun(live){
  light=CampusRender.daylight(minute)
  displayTime()
  skyUniform.zenith.value.copy(light.sky);skyUniform.horizon.value.copy(light.rim)
  skyUniform.cloud.value.copy(light.cloud);skyUniform.sunColor.value.copy(light.disk)
  skyUniform.stars.value=light.stars;skyUniform.gold.value=light.gold;skyUniform.night.value=light.night
  skyUniform.sunDir.value.copy(light.axis)
  scene.fog.color.copy(light.haze);sun.color.copy(light.sun);sun.intensity=light.power
  ambient.color.copy(light.up);ambient.groundColor.copy(light.ground);ambient.intensity=light.fill
  waterTint.value.copy(light.water)
  // Once the solar disc sets, use a weak high skylight for silhouettes.
  if(minute!==lastSun&&(!live||abs(minute-lastSun)>=8)){
    sunDir.copy(light.axis);sunDir.y=max(.085,light.axis.y)+smooth(1092,1130,minute)*.89
    sunDir.normalize()
    if(shadowSize)shadows(shadowX,shadowZ,shadowSize)
    lastSun=minute
  }
  if(quality==='eco')scene.environment=null
  else if(!live||abs(minute-lastProbe)>24){
    skyLight?.refresh(scene,minute,light);lastProbe=minute
  }
  sunDirty=live
}
function updateLights(now){
  let power=lampOverride??light.lamps
  if(lampFade){
    const f=clamp((now-lampFade.start)/1800)
    power=mix(lampFade.from,lampOverride,f)
    if(f>=1)lampFade=null
  }
  if(light===litState&&lampLevel===power)return
  litState=light;lampLevel=power
  const lamps=smooth(0,.42,power),walls=smooth(.15,.82,power),windows=smooth(.36,1,power)
  gymLight.value=lamps;facadeLight.value=walls;halos.opacity=lamps*.69
  litPane.emissive.set(0xffb05c);litPane.emissiveIntensity=windows*1.21
  urbanMaterials.forEach(m=>m.emissiveIntensity=windows*.58)
  poolLamplight.emissiveIntensity=.14+.41*walls
  poolLamplight.emissive.set(0xffeac8)
  poolGlass.emissive.set(0x182c3a).lerp(poolGlow,windows)
  lightMat.color.copy(light.up).multiplyScalar(light.fill*light.fill*.32).add(lampColor.clone().multiplyScalar(lamps))
  const on=(lampOverride??power)>.12
  if($('lamps').getAttribute('aria-pressed')===String(on))return
  $('lamps').setAttribute('aria-pressed',String(on))
  $('lamps').querySelector('span').textContent=on?'熄灯':'点灯'
}
const poolGlow=rgb(0x756046),lampColor=rgb(0xffc16d).multiplyScalar(3.6)
function toggleLamps(){
  pauseSun()
  const current=lampOverride??light.lamps
  lampOverride=current>.12?0:1
  lampFade=reduced?null:{from:lampLevel,start:performance.now()}
  redraw()
}
$('lamps').onclick=toggleLamps
function toggleRain(){
  rainFilm.value=1-rainFilm.value
  $('rain').setAttribute('aria-pressed',String(!!rainFilm.value))
  toast(rainFilm.value?(quality==='eco'?'雨后路面 · 节能档简化反射':'雨后路面'):'干燥路面')
  redraw()
}
$('rain').onclick=toggleRain
$('sunPlay').onclick=()=>{
  if(lapse){pauseSun();return}
  stopTour()
  const start=minute>=1150||minute<980?998:minute
  lapse={start,at:performance.now(),duration:max(1800,(1160-start)*85)}
  playState(true);redraw()
}
$('sunTime').oninput=e=>{
  pauseSun();setMinute(Number(e.target.value));scrubUntil=performance.now()+140;redraw()
}
$('sunTime').onchange=()=>{scrubUntil=0;redraw()}
document.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>setLight(Number(b.dataset.time)))
function bookmark(i){
  const narrow=1-smooth(.47,1.26,camera.aspect)
  let s=spots[i]
  if(i===3&&lakeClose)s={at:[404,-18,393+9.6*narrow],eye:[348,-19.55,396+20*narrow]}
  if(i===9&&gymCorner)s={at:[-1004,10.25,-361.87],eye:[-1069,22,-398.5]}
  const target=V(...s.at),d=V(...s.eye).sub(target)
  const scale=i===3&&lakeClose?1:clamp((i===9?1.22:1.33)/camera.aspect,1,i===9?(gymCorner?2.07:2.52):i===count?1.72:1.41)
  return {target,yaw:Math.atan2(d.x,d.z),pitch:Math.asin(d.y/d.length()),r:d.length()*scale}
}
function applyState(q){
  state.target.copy(q.target);state.yaw=q.yaw;state.pitch=q.pitch;state.r=q.r
}
function go(i,instant=false,keepTour=false){
  if(!keepTour)stopTour()
  zoomGoal=null;velocity.x=velocity.z=0
  if(walking)walkMode(false,false)
  if(i!==9)gymCorner=false
  if(i!==3)lakeClose=false
  const to=bookmark(i)
  const from={...state,target:state.target.clone()}
  active=i;updateInfo()
  const dist=from.target.distanceTo(to.target)
  const dur=reduced||instant?0:clamp(660+dist*1.55,660,1900)
  to.yaw=from.yaw+Math.atan2(sin(to.yaw-from.yaw),cos(to.yaw-from.yaw))
  if(!dur){applyState(to);travel=null}
  else travel={to,from,dur,start:performance.now(),lift:min(180,dist*.45)}
  rideStart=performance.now()+dur;turn=to.yaw;redraw()
}
function step(n){go(active===count?(n>0?0:count-1):(active+n+count)%count)}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1)
$('toEast').onclick=()=>go(active===8?9:8)
$('lakeView').onclick=()=>{lakeClose=!lakeClose;go(3)}
$('gymView').onclick=()=>{gymCorner=!gymCorner;go(9)}
$('reset').onclick=()=>go(active)
$('labels').onclick=()=>{
  labels=!labels;$('labels').classList.toggle('off',!labels)
  $('labels').title=labels?'隐藏地标标签':'显示地标标签'
  $('labels').setAttribute('aria-label',$('labels').title);redraw()
}
function stopTour(){
  if(!automatic)return
  automatic=false;$('tour').innerHTML=icon('play')+'自动游览';$('tour').classList.remove('on')
}
$('tour').onclick=()=>{
  if(automatic){interrupt();return}
  automatic=true
  $('tour').innerHTML=icon('pause')+'暂停游览';$('tour').classList.add('on')
  go(active===count?0:active,false,true)
}
function interrupt(){stopTour();travel=null;zoomGoal=null}
function zoom(factor){
  if(walking)return
  const dest=clamp((zoomGoal??state.r)*factor,16,2680)
  interrupt()
  if(reduced||pointers.size)state.r=dest
  else zoomGoal=dest
  redraw()
}
$('closer').onclick=()=>zoom(.78);$('farther').onclick=()=>zoom(1.28)
function pan(x,z){
  const u=state.target
  u.x=clamp(u.x+x*cos(state.yaw)+z*sin(state.yaw),-1365,980)
  u.z=clamp(u.z-x*sin(state.yaw)+z*cos(state.yaw),-1111,620)
  u.y=mix(u.y,ground(u.x,u.z)+6,clamp(hypot(x,z)*.007))
}
function onBridge(x,z){return abs(z-454)<2.5&&x>369&&x<467}
function inPond(x,z){return !onBridge(x,z)&&nearWater(x,z)}
function inTrack(x,z){
  return [[-887,-181],[320,-909]].some(([u,v])=>{
    const a=x-u,b=z-v
    return abs(.95*a+.312*b)<67&&abs(-.312*a+.95*b)<111
  })
}
function floorAt(x,z){
  if(indoor)return .82
  let y=ground(x,z)
  if(z>42&&z<89&&abs(x)<45)y=-11
  if(z>19&&z<31&&abs(x)<15)y=(31-z)*.45
  if(onBridge(x,z))y=-23.51+2.87*cos((x-418)*PI/94.3)
  if(inTrack(x,z))y=.71
  if(hypot(x-147,z+95)<14)y=max(y,ground(147,-95)+1)
  if(abs(x-194)<100&&abs(z+472)<110)y=max(.25,y)
  if(insideSports(x,z))y=max(.38,y)
  return y
}
function free(x,z){
  if(indoor){
    const [u,v]=toPool(x,z)
    return abs(u)<19.9&&v> -31&&v<33.2&&!(abs(u)<13.05&&v> -25.99&&v<28)
  }
  if(x<-1365||x>974||z>611||z< -1092||inPond(x,z))return false
  if(abs(x)<45&&z>42&&z<56||abs(x)<17&&z<20&&z>0)return false
  if(abs(x)>15&&abs(x)<56&&z>15&&z<22)return false
  if(abs(x)<45&&z>43&&z<87&&abs(x)>43.9)return false
  if((x/22)**2+((z-78)/9.7)**2<1)return false
  if(abs(x-310)<40&&abs(z+186)<18||abs(x-470)<27&&abs(z+186)<16)return false
  if(abs(x-194)<16&&abs(z+472)<17)return false
  if(inTrack(x,z))return true
  return !inBlock(x,z,.65)
}
function walkMode(on,restore=true,enterPool=false){
  indoor=on&&enterPool
  interrupt();walking=on;keys.clear();joy.x=joy.y=velocity.x=velocity.z=0
  document.body.classList.toggle('walking',walking)
  $('walkUI').hidden=!on
  camera.fov=on?68:43
  camera.updateProjectionMatrix()
  if(on){
    const [x,z,a]=indoor?[-1038.5,-82.95,.608]:spots[active].foot
    state.target.set(x,floorAt(x,z)+1.86,z);state.yaw=a;state.pitch=indoor?-.006:spots[active].look??[-.14,-.065,-.48,.06,-.18,-.11,-.03,.025,-.065][active];state.r=0
  }else if(restore)go(active,true)
  redraw()
}
$('indoor').onclick=()=>walkMode(true,true,true)
$('walk').onclick=()=>walkMode(true);$('exitWalk').onclick=()=>walkMode(false)
function motion(dt){
  let x=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+joy.x
  let z=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+joy.y
  const ease=reduced?1:1-exp(-dt*17)
  velocity.x=mix(velocity.x,x,ease);velocity.z=mix(velocity.z,z,ease)
  if(!x&&abs(velocity.x)<.022)velocity.x=0
  if(!z&&abs(velocity.z)<.022)velocity.z=0
  x=velocity.x;z=velocity.z
  if(!x&&!z)return false
  const dv=(walking?7:state.r*.48)*dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?2.6:1)/max(1,hypot(x,z))
  if(walking){
    const u=state.target,dx=(x*cos(state.yaw)+z*sin(state.yaw))*dv,dz=(z*cos(state.yaw)-x*sin(state.yaw))*dv
    const n=Math.ceil(dv/.35)
    for(let j=0;j<n;j++){
      if(free(u.x+dx/n,u.z))u.x+=dx/n
      if(free(u.x,u.z+dz/n))u.z+=dz/n
    }
    u.y=floorAt(u.x,u.z)+1.86
  }else pan(x*dv,z*dv)
  return true
}
function toggleScenery(){
  const clean=document.body.classList.toggle('scenery')
  if(clean)toast('按 H 或双击画面恢复界面')
  else $('toast').textContent=''
}
canvas.addEventListener('dblclick',toggleScenery)
addEventListener('keydown',e=>{
  if(modal.open||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.code==='KeyH'||e.code==='Escape'&&document.body.classList.contains('scenery')){
    if(!e.repeat)toggleScenery()
    return
  }
  if(e.code==='KeyP'&&!e.repeat){toggleRain();return}
  if(e.code==='KeyE'&&!e.repeat){toggleLamps();return}
  if(e.target===$('sunTime')&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
  if(e.key==='Escape'){pauseSun();if(walking)walkMode(false);else interrupt();return}
  if(!walking&&['ArrowRight','ArrowLeft'].includes(e.key)){if(!e.repeat)step(e.key==='ArrowRight'?1:-1);return}
  if(e.code==='KeyR'){if(walking)walkMode(true,true,indoor);else go(active);return}
  if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.code)){
    e.preventDefault();interrupt();keys.add(e.code);redraw()
  }
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{keys.clear();pointers.clear();velocity.x=velocity.z=0;releaseStick()})
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-220,220)*.00125))},{passive:false})
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
  if(document.activeElement===$('sunTime'))$('sunTime').blur()
  interrupt();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
}
canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId)
  if(!p)return
  const dx=e.clientX-p.x,dy=e.clientY-p.y
  if(pointers.size===2&&!walking){
    const o=Array.from(pointers.values()).find(v=>v!==p)
    const a=hypot(o.x-p.x,o.y-p.y),b=hypot(o.x-e.clientX,o.y-e.clientY)
    if(a>8&&b>8)zoom(a/b)
    pan(-dx*state.r*.00053,-dy*state.r*.0006)
  }else if((e.buttons===2||e.shiftKey)&&!walking){
    pan(-dx*state.r*.001,-dy*state.r*.0012)
  }else{
    state.yaw-=dx*(walking?.0047:.004)
    state.pitch=walking?clamp(state.pitch+dy*.004,-1.27,1.2):clamp(state.pitch+dy*.004,-.07,1.51)
  }
  p.x=e.clientX;p.y=e.clientY;lastGesture=performance.now();redraw()
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(pointers.delete(e.pointerId)) {lastGesture=-Infinity;redraw()}
}
const stick=$('stick')
function updateStick(e){
  if(!stick.hasPointerCapture(e.pointerId))return
  const r=stick.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,n=max(1,hypot(x,y)/36)
  joy.x=x/n/36;joy.y=y/n/36
  stick.firstChild.style.transform='translate('+x/n+'px,'+y/n+'px)';redraw()
}
function releaseStick(){joy.x=joy.y=0;stick.firstChild.style.transform=''}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);updateStick(e)}
stick.onpointermove=updateStick;stick.onlostpointercapture=releaseStick
function drawCamera(){
  const {target,yaw,pitch,r}=state
  if(walking){
    camera.position.copy(target)
    camera.rotation.order='YXZ';camera.rotation.set(-pitch,yaw,0)
  }else{
    camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(r).add(target)
    camera.position.y=max(camera.position.y,ground(camera.position.x,camera.position.z)+3.5)
    camera.lookAt(target)
  }
  const near=walking?.1:clamp(r*.009,.38,23)
  if(abs(camera.near-near)>.001){camera.near=near;camera.updateProjectionMatrix()}
  scene.fog.density=mix(light.density,.000163,smooth(280,1320,r))
  lakeMaterial.uniforms.density.value=scene.fog.density
  sky.position.copy(camera.position);camera.updateMatrixWorld()
  const size=indoor?60:active===9&&r<175?82:r>500?max(400,r*.64):walking?103:max(139,r*.81)
  if(!shadowSize||!travel&&(hypot(target.x-shadowX,target.z-shadowZ)>size*.34||size>shadowSize*1.5||size<shadowSize*.64)){
    shadows(target.x,target.z,size)
  }
}
function redraw(){
  dirty=true
  if(!raf&&!document.hidden)raf=requestAnimationFrame(tick)
}
let waterTimer=0,hiddenSince=0,wasMoving=false
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    hiddenSince=performance.now()
    if(raf)cancelAnimationFrame(raf)
    raf=0;clearTimeout(waterTimer)
    keys.clear();pointers.clear();velocity.x=velocity.z=0;releaseStick()
    resources.idle()
  }else{
    const pause=performance.now()-hiddenSince
    if(travel)travel.start+=pause
    if(lapse)lapse.at+=pause
    if(lampFade)lampFade.start+=pause
    rideStart+=pause;prevFrame=0;redraw()
  }
})
function tick(now){
  raf=0
  if(document.hidden)return
  const fps=lapse||lampFade?min(resources.frameLimit,quality==='eco'?10:16):resources.frameLimit
  if(wasMoving&&now-prevFrame<1000/fps-1.1){
    raf=requestAnimationFrame(tick);return
  }
  const dt=clamp((now-prevFrame)/1000,.001,.1);prevFrame=now
  if(travel){
    const {start,from,to,dur,lift}=travel,t=clamp((now-start)/dur),a=t*t*t*(t*(t*6-15)+10)
    state.target.lerpVectors(from.target,to.target,a)
    state.target.y+=sin(a*PI)*lift*.45
    state.yaw=mix(from.yaw,to.yaw,a)
    state.pitch=mix(from.pitch,to.pitch,a)+sin(PI*a)*.16
    state.r=mix(from.r,to.r,a)+sin(PI*a)*lift
    if(t>=1)travel=null
  }else if(automatic){
    const t=(now-rideStart)/7800
    if(t>=1)go((active+1)%count,false,true)
    else if(!reduced)state.yaw=turn+.33*smooth(0,1,t)
  }
  if(zoomGoal!==null){
    state.r=mix(state.r,zoomGoal,1-exp(-dt*20))
    if(abs(state.r-zoomGoal)<max(.01,zoomGoal*.0015)){state.r=zoomGoal;zoomGoal=null}
  }
  if(lapse){
    const f=clamp((now-lapse.at)/lapse.duration)
    setMinute(mix(lapse.start,1160,f))
    if(f>=1){lapse=null;playState(false)}
  }
  const lightingLive=!!lapse||now<scrubUntil
  const continuous=motion(dt)||lightingLive||!!lampFade||!!travel||zoomGoal!==null||now-lastGesture<115
  const moving=continuous||automatic&&!reduced
  if(dirty||moving||wasMoving){
    if(moving)resources.frame(now);else resources.idle()
    if(sunDirty)updateSun(lightingLive)
    updateLights(now)
    drawCamera()
    detailManager.update(camera,moving,quality)
    updatePlantLOD(camera,moving,quality)
    updatePedestrianLOD(camera.position)
    showBeds(camera.position,moving)
    project()
    waterClock.value=now*.001
    renderer.info.reset()
    prepareWater(camera,moving,quality)
    presentation.render(scene,camera,quality,moving,moving?resources.motionScale:1,light)
    dirty=false
  }
  wasMoving=moving
  clearTimeout(waterTimer)
  if(moving){raf=requestAnimationFrame(tick)}
  else if(automatic){
    waterTimer=setTimeout(redraw,max(40,rideStart+7800-performance.now()))
  }else if(waveMotion&&(active===3||active===8)&&!modal.open){
    waterTimer=setTimeout(redraw,quality==='eco'||resources.constrained?300:130)
  }
}
modal.addEventListener('close',redraw)
function sizeBuffers(){
  const ratio=resources.pixelRatio(innerWidth,innerHeight,devicePixelRatio)
  renderer.setDrawingBufferSize(innerWidth,innerHeight,ratio)
  const size=quality==='eco'||innerWidth<720?1024:2048
  if(size!==shadow.mapSize.x){
    shadow.map?.dispose();shadow.map=null
    shadow.mapSize.setScalar(size);renderer.shadowMap.needsUpdate=true
    if(shadowSize)shadows(shadowX,shadowZ,shadowSize)
  }
}
function resize(){
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  sizeBuffers()
  if(!walking){travel=null;applyState(bookmark(active));turn=state.yaw}
  redraw()
}
build()
paintMap()
resize()
const entryView={'#east':8,'#gym':9,'#gate':10,'#map':count,'#lake':3,'#main':0,'#sunset':3,'#lanterns':3}
function startView(instant){
  lakeClose=['#sunset','#lanterns'].includes(location.hash)
  if(instant||lakeClose)setLight(location.hash==='#sunset'?1:2)
  go(entryView[location.hash]??9,instant)
}
startView(true)
addEventListener('hashchange',()=>{if(Object.hasOwn(entryView,location.hash))startView(false)})
addEventListener('resize',resize)
requestAnimationFrame(()=>{
  $('loading').hidden=true;window.ready=true
})
