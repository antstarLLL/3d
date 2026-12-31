const $=id=>document.getElementById(id)
const glyphs={
 drone:'<circle cx="5" cy="5" r="3.2"/><circle cx="19" cy="5" r="3.2"/><circle cx="5" cy="19" r="3.2"/><circle cx="19" cy="19" r="3.2"/><path d="m5 5 5 5m4 4 5 5M5 19l5-5m4-4 5-5"/><rect x="9" y="9" width="6" height="6" rx="2"/>',
 up:'<path d="m5 15 7-7 7 7"/>',
 sprout:'<path d="M12 21v-7C5 14 3 10 3 5c6 0 9 3 9 9Zm0 2C12 7 16 4 22 4c0 7-4 11-10 12ZM5 21h14"/>',
 speaker:'<path d="M3 9h4l5-4v14l-5-4H3z"/><path class="soundOn" d="M15.5 8.3a5.4 5.4 0 0 1 0 7.4M18.5 5.4a9.4 9.4 0 0 1 0 13.2"/><path class="soundOff" d="m16.5 9.5 5 5m0-5-5 5"/>',
 lavender:'<path d="M6 21 16 5M10 15Q5 14 6 10q4 1 4 5Zm3-5Q9 9 10 5q4 1 3 5Zm-3 5q5 2 7-2-4-1-7 2Zm3-5q5 2 7-2-4-1-7 2Zm3-5q-1-3 3-4 0 4-3 4ZM7 20q6-4 9-1-4 3-9 1Z"/>',
 rose:'<path d="M5 5c4 0 9 2 10 7M5 5c0 6 2 10 7 10s7-5 7-10c-3 0-5 1-7 2M7 5c2-4 8-4 10 0m-5 10v7m0-2c-4 0-6-1-8-4 4 0 6 1 8 4Zm0 1c4 0 7-2 8-5-4 0-7 2-8 5Z"/>',
 swap:'<path d="M3 9h17l-4-4m5 10H4l4 4"/>',
 camera:'<path d="M3 6h4l2-3h6l2 3h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4.3"/><path d="M18.5 9h.1"/>',
 orbit:'<path d="M5 7a10 5 0 1 1-2 6m1-10 1 4 4-1"/><circle cx="12" cy="12" r="2.3"/>',
 down:'<path d="m5 9 7 7 7-7"/>',
 wind:'<path d="M3 8h10a3 3 0 1 0-3-3M2 12h17a2.5 2.5 0 1 0-2.5-2.5M5 16h8a2.5 2.5 0 1 1-2.5 2.5"/>',
 ratio:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 12V9h3m6 6h3v-3"/>',
 thirds:'<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M9 3v18m6-18v18M2 9h20M2 15h20"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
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
 dining:'<path d="M3 4v5a4 4 0 0 0 8 0V4M7 4v16M19 4c-3 1-4 5-4 9h4m0-9v16"/>',
 dorm:'<path d="M3 21h18M5 21V4h14v17M9 8h1m4 0h1M9 12h1m4 0h1m-5 9v-5h4v5"/>',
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
const [libraryStartX,,libraryStartZ]=libraryPoint(-9,0,171)
const spots=[
  {name:'明远楼',type:'hall',area:'礼仪轴',text:'沿礼仪轴登上长阶，绕过喷泉，从校训墙两侧走向明远楼。',at:[0,7,14],eye:[-49,39,229],pin:[0,37,8],foot:[-44,104,0]},
  gateBookmark(campusGates[0]),
  {name:'钟楼',type:'tower',area:'云山',text:'红砖塔身从林间升起，镂空尖顶勾勒出校园的天际线。',at:[147,39,-95],eye:[220,57,24],pin:[147,79,-95],foot:[147,-52,0]},
  {name:'泽湖',type:'water',area:'滨水园林',text:'沿湖看黑天鹅与锦鲤，在院士林、叠水、东陆碑廊和晚翠园之间漫游。',at:[410,-23,411],eye:[279,43,558],pin:[403,-7,404],foot:[418,454,0]},
  {name:'图书馆',type:'book',area:'书香轴',text:'沿三级水池望向穹顶，台阶前的花坛像一排琴键。',at:libraryPoint(0,9,85),eye:libraryPoint(0,69,286),pin:[194,48,-472],foot:[libraryStartX,libraryStartZ,libraryAngle-.07],look:-.092},
  {name:'文典广场',type:'hall',area:'庆典轴',text:'从半圆旗台沿棕榈树走向学生会堂，两侧的台阶通往下层广场。',at:[374,hallBase+6,-186],eye:[590,hallBase+71,-165],pin:[314,hallBase+33,-186],foot:[424,-186,PI/2]},
  {name:'呈东体育场',type:'ball',area:'东门田径场',text:'红色跑道环抱绿茵场，从看台上方俯瞰校园东侧。',at:[-898,4,-184.6],eye:[-723,125,-82],pin:[-898,18,-184.6],foot:[...tracks[0],trackAngle]},
  {name:'云山',type:'hill',area:'山顶公园',text:'从云山上空回望校园，连绵山色环绕着成片的红屋顶。',at:[-6,15,-123],eye:[-139,148,-324],pin:[-32,55,-173],foot:[28,-127,2.95]},
  {name:'游泳馆',type:'swim',area:'东门 · 云湖畔',text:'顺着云湖岸线，弧形屋面下的玻璃长窗面向湖水。',at:[-1053,6,-109],eye:[-956,24,-166],pin:[-1058,19,-107],foot:[-1046,-155,2.94],look:-.07},
  {name:'东门体育馆',type:'gym',area:'综合训练馆',text:'正门通往篮球馆。沿门厅两侧走进露天中庭，穿过架空层可到馆后。',at:[-986.6,9.6,-350.65],eye:[-1088.12,29.2,-303.21],pin:[-971,24,-355],foot:[-1035.74,-335.24,-1.397],look:-.14},
  gateBookmark(campusGates[1]),
  {name:'东门球场',type:'ball',area:'网球 · 篮球 · 羽毛球',text:'网球场和篮球场之间是林荫带，羽毛球场沿路排开。',at:[-1112,2,-301],eye:[-1248,104,-392],pin:[-1104,7,-309],foot:[-1102,-304,2.01],look:-.025},
  ...diningSites.map(studentBookmark),
  {name:'呈西体育场',type:'ball',area:'楠苑 · 桦苑',text:'从桦苑沿校道走向楠苑，途中能看到呈西体育场的跑道和看台。',at:[383,-13,-906],eye:[272,166,-1133],pin:[311.5,-5,-918.4],foot:[...tracks[1],trackAngle],look:-.04},
  roseGarden.spot,
  ...campusGates.slice(2).map(gateBookmark),
  peachWalk.spot,
  {key:'info',mapOffset:[69,55],name:'信息学院',type:'hall',area:'教学区',text:'从校道拐进三面围合的内院，沿树荫下的步道走向门厅。',at:[7,12,-461],eye:[111,115,-440],pin:[-7,33,-448],foot:[36,-452,1.64],look:-.11},
  {key:'agriculture',mapOffset:[-15,-138],name:'农学院',type:'hall',area:'教学区',text:'沿两栋楼之间的步道走进庭院，转向树丛后方的门厅。',at:[-222,21,-397],eye:[-183,131,-304],pin:[-224,41,-390],foot:[-207,-370,.04],look:-.075},
  observatory.hall,observatory.plaza,wancui.spot,museum.spot,weatherStation.spot,
  qinghe.parkSpot,qinghe.glassSpot,
  {name:'校园全景',type:'map',area:'呈贡校区',text:'拖动环顾校园，选择任一地标，即可飞抵观景位置。',at:[-151,-12,-236],eye:[-360,1510,1284],foot:[-12,482,-.08]}

]
const count=spots.length-1
const gardenIndex=spots.indexOf(wancui.spot)
const museumIndex=spots.indexOf(museum.spot),stationIndex=spots.indexOf(weatherStation.spot)
const parkIndex=spots.indexOf(qinghe.parkSpot),glassIndex=spots.indexOf(qinghe.glassSpot)
const observatoryIndex=spots.indexOf(observatory.hall),dialIndex=spots.indexOf(observatory.plaza)
const roseIndex=spots.indexOf(roseGarden.spot),peachIndex=spots.indexOf(peachWalk.spot)
let indoor=false,active=0,walking=false,automatic=false,labels=true,timeOfDay=-1,travel=null
const two=i=>String(i).padStart(2,'0')
const pins=[]
const joy={x:0,y:0},keys=new Set(),pointers=new Map()
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let gymCorner=false,lakeClose=false,fountainClose=false,roseClose=false,detailView=null
let yardView=false
const currentSpot=i=>yardView&&i===peachIndex?peachWalk.yard:spots[i]
let fieldView=0
let waveMotion=false,zoomGoal=null,lastGesture=-Infinity
const velocity={x:0,z:0}
resources.set(quality)
const state={target:V(),yaw:0,pitch:0,r:0}
let dirty=true,raf=0,prevFrame=0,rideStart=0,turn=0
function updateInfo(){
  const s=currentSpot(active)
  $('lakeView').hidden=active!==3
  $('lakeView').innerHTML=icon('water')+(lakeClose?'空中俯瞰':'湖畔观景')
  $('fountainView').hidden=$('spray').hidden=active!==4
  $('fountainView').innerHTML=icon('water')+(fountainClose?'广场全景':'喷泉近景')
  $('indoor').hidden=active!==8
  $('libraryEnter').hidden=active!==4
  $('diningEnter').hidden=!diningDoors.some(door=>door.index===active)
  $('mingSteps').hidden=active!==0
  $('yardView').hidden=$('qiuSteps').hidden=$('schoolEnter').hidden=active!==peachIndex
  $('yardView').textContent=yardView?'看正门':'看内院'
  $('toGarden').hidden=active!==3&&active!==gardenIndex
  $('toGarden').textContent=active===3?'晚翠园':'泽湖'
  $('skySpot').hidden=active!==7&&active!==observatoryIndex&&active!==dialIndex&&active!==stationIndex
  $('skySpot').textContent=active===observatoryIndex?'看日晷':active===dialIndex?'观测场':'天文台'
  $('greenSpot').hidden=active!==parkIndex&&active!==glassIndex
  $('greenSpot').textContent=active===parkIndex?'弧形温室':'生态园'
  $('gymView').hidden=$('gymEnter').hidden=active!==9
  $('gymView').innerHTML=icon('gym')+(gymCorner?'正面视角':'转角视角')
  $('roseView').hidden=active!==roseIndex
  $('roseView').innerHTML=icon('rose')+(roseClose?'花园全景':'花田近景')
  $('fieldView').hidden=active!==2&&active!==7
  $('fieldView').innerHTML=icon('lavender')+['云山花海','花穗近景','云山全景'][fieldView]
  $('toEast').title=active===8?'前往东门体育馆':'前往游泳馆'
  $('toEast').setAttribute('aria-label',$('toEast').title)
  $('toEast').innerHTML=icon(active===8?'gym':'swim')
  $('photoPlace').textContent=s.name
  $('spot').textContent=s.name;$('story').textContent=active===3&&lakeClose?'点时钟旁的播放键看日落，按 E 开关湖畔的亭灯。':active===4&&fountainClose?'按 F 或点右侧水波图标开关喷泉，看看水中的倒影。':s.text;$('region').textContent=s.area
  $('number').textContent=active===count?'全景':two(active+1)
  if(fieldView){
    $('spot').textContent=$('photoPlace').textContent='云山花海'
    $('region').textContent='钟楼下的草坡'
    $('story').textContent=fieldView===1?'沿花丛间的草径往前走，钟楼就在坡上。':'风从草坡上吹过，蝴蝶在紫色花穗间时停时飞。'
  }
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
  for(const lawn of yunshan.lawns)paintRing(c,lawn.ring,'#a089cb')
  paintRing(c,campusSites['青禾生态园'],'#b6d7aa')
  paintRing(c,campusSites['玫瑰园'],'#db7990')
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
  c.fillStyle='#f5e9cd';c.fillRect(-20,108,40,116);c.fillRect(-57,43,114,65);c.fillRect(-86,19,172,24);c.fillRect(322,-252,160,134)
  paintRing(c,mingyuanSteps.rim,'#66bfc0','#fff')
  c.save();c.translate(194,-472);c.rotate(-libraryAngle)
  c.fillStyle='#f5e9cd';c.fillRect(-56,45,112,135)
  for(const {ring} of libraryPools)paintRing(c,ring,'#66bfc0','#fff')
  c.restore()
  for(const {ring} of mapSolids)paintRing(c,ring,'#eac5a3','#c99976')
  for(const key of ['东门网球场','东门羽毛球场','东门篮球场','桦苑足球场','楠苑网球场','楠苑篮球场']){
    paintRing(c,campusSites[key],'#79b5a9','#faf4e5')
  }
  for(const f of footprints){
    c.save();c.translate(f.x,f.z);c.rotate(-f.a)
    if(f.radius){
      c.fillStyle='#b78b73';c.beginPath();c.arc(0,0,f.radius,0,TAU);c.fill()
    }else if(f.track){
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
  const scale=drone.active?.68:active===count?.338:active>=8?1.44:.85
  const mapX=clamp(tx,w/(2*scale),max(w/(2*scale),1600-w/(2*scale)))
  const mapY=clamp(ty,h/(2*scale),max(h/(2*scale),1100-h/(2*scale)))
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#d4e9c6';c.fillRect(0,0,w,h)
  c.save();c.translate(w/2,h/2);c.scale(scale,scale);c.translate(-mapX,-mapY);c.drawImage(baseMap,0,0)
  if(drone.active)drone.drawRoute(c)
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
  const offsets=[[0,-33],[0,-40],[-61,0],[15,-41],[0,51],[-140,69],[23,-63],[102,74],[-3,-146],[0,47],[195,66],[97,-69],[-40,53],[-4,50],[-57,65],[148,34],[-114,-70],[-65,38],[-28,-100],[-100,8],[61,137],[100,72],[24,-48]]
  const [dx,dy]=spots[i].mapOffset??offsets[i]
  return [x+dx,y+dy]
}
spots.forEach((s,i)=>{
  const b=document.createElement('button')
  b.innerHTML=icon(s.type)+'<div><small>'+(i===count?'':two(i+1)+' · ')+s.area+'</small><b>'+s.name+'</b></div>'
  b.onclick=()=>{modal.close();if(i===roseIndex)visitRoses();else if(i===peachIndex)visitPeach();else go(i)}
  $('list').append(b)
  if(!s.pin)return
  const p=document.createElement('button')
  p.className='pin';p.hidden=true;p.innerHTML=icon(s.type)+s.name;p.onclick=b.onclick
  $('pins').append(p);pins.push(p)
  const m=document.createElement('button')
  const [x,y]=markerXY(i)
  m.className='mapspot';m.dataset.spot=s.type;m.innerHTML='<span>'+s.name+'</span><b>'+(i+1)+'</b>';m.setAttribute('aria-label',s.name);m.style.left=x/16+'%';m.style.top=y/11+'%'
  m.onclick=b.onclick;$('mapspots').append(m)
  const item=document.createElement('button')
  item.innerHTML='<b>'+two(i+1)+'</b>'+s.name;item.onclick=b.onclick;$('mapKey').append(item)
})
// Labels and the minimap depend on the camera, not on solar time.
const projected={view:new T.Matrix4(),lens:new T.Matrix4()}
function project(){
  if(drone.active){drone.project();return}
  const w=innerWidth,h=innerHeight,mobile=w<720
  if(projected.active===active&&projected.walking===walking&&projected.labels===labels&&
    projected.field===fieldView&&projected.w===w&&projected.h===h&&projected.r===state.r&&
    projected.view.equals(camera.matrixWorld)&&projected.lens.equals(camera.projectionMatrix))return
  Object.assign(projected,{active,walking,labels,field:fieldView,w,h,r:state.r})
  projected.view.copy(camera.matrixWorld)
  projected.lens.copy(camera.projectionMatrix)
  const drawn=[]
  const ordering=spots.slice(0,count).map((s,i)=>[i,camera.position.distanceTo(V(...s.pin))]).sort((a,b)=>a[1]-b[1])
  const overview=state.r>680
  for(const [i,dist] of ordering){
    const p=pins[i],s=spots[i]
    let show=labels&&!walking&&i!==active&&dist<max(686,state.r*2.3)
    // The spire is the focal point from the meadow, especially in portrait.
    if(fieldView&&i===2)show=false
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
  if(drone.active)drone.resetInput()
  pauseSun();interrupt();keys.clear();velocity.x=velocity.z=0;redraw()
  modal.classList.toggle('atlas',id==='bigmap')
  modal.querySelector('h2').textContent=title
  for(const s of ['list','bigmap','guide','preferences'])$(s).hidden=s!==id
  $('mapKey').hidden=id!=='bigmap'
  $('slopes').hidden=id!=='list'
  modal.showModal()
}
$('places').onclick=()=>openModal('list','地标导览')
$('mini').onclick=()=>openModal('bigmap','校园地图')
$('quality').onclick=()=>{
  for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===quality))
  $('waves').checked=waveMotion
  const adapter=resources.adapter?'当前图形设备 · '+resources.adapter:'浏览器未提供显卡型号。'
  $('deviceNote').textContent=resources.software?'检测到软件渲染，建议选择节能。':
    supportsHDR?adapter:adapter+'　当前使用基础渲染。'
  openModal('preferences','画质、性能与音量')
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
CampusRender.glazing(gatePane,skyUniform,fineNoise,facadeLight,rainFilm,'gate')
for(const m of [gymGlass,pane,litPane])CampusRender.glazing(m,skyUniform,fineNoise,facadeLight,rainFilm,m===gymGlass)
for(const m of [softwareSchool.framed,softwareSchool.framedLit])CampusRender.glazing(m,skyUniform,fineNoise,facadeLight,rainFilm,'framed')
for(const m of residenceGlass)CampusRender.glazing(m,skyUniform,fineNoise,facadeLight,rainFilm,'residence')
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
  if(building===diningInterior)for(const b of mealTimes)
    b.setAttribute('aria-pressed',String(Number(b.dataset.minute)===m))
  const label=two(floor(m/60))+':'+two(m%60)
  if(timeOfDay!==-1&&$('clock').value===label&&Number($('sunTime').value)===m&&
     (!studio.open||$('photoClock').value===label&&Number($('photoTime').value)===m))return
  if(studio.open){$('photoClock').value=label;$('photoTime').value=m}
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
  light=CampusRender.daylight(minute,campusSeason.value)
  observatory.update(light.night)
  campusWeather.tint(light)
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
    if(shadowSize)shadows(shadowX,shadowZ,shadowSize,shadowY)
    lastSun=minute
  }
  if(quality==='eco')scene.environment=null
  else if(!live||abs(minute-lastProbe)>24){
    // Cache sky probes in five cloud-cover bands during a clearing.
    skyLight?.refresh(scene,minute+campusSeason.value*1440+Math.round(skyUniform.storm.value*4)*6000,light);lastProbe=minute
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
  gymLight.value=pathPower.value=lamps;facadeLight.value=walls;halos.opacity=lamps*.21
  for(const m of [litPane,softwareSchool.framedLit,residenceGlass[1]]){
    m.emissive.set(0xffb05c);m.emissiveIntensity=windows*1.21
  }
  urbanMaterials.forEach(m=>m.emissiveIntensity=windows*.77)
  poolLamplight.emissiveIntensity=.14+.41*walls
  poolLamplight.emissive.set(0xffeac8)
  poolGlass.emissive.set(0x182c3a).lerp(poolGlow,windows)
  lightMat.color.copy(light.up).multiplyScalar(light.fill*light.fill*.32).add(lampColor.clone().multiplyScalar(lamps))
  const on=(lampOverride??power)>.12
  if($('lamps').getAttribute('aria-pressed')===String(on))return
  $('lamps').setAttribute('aria-pressed',String(on))
  $('lamps').querySelector('span').textContent=on?'熄灯':'点灯'
}
const poolGlow=rgb(0x756046),lampColor=rgb(0xffd19b).multiplyScalar(5.2)
function toggleLamps(){
  pauseSun()
  const current=lampOverride??light.lamps
  lampOverride=current>.12?0:1
  lampFade=reduced?null:{from:lampLevel,start:performance.now()}
  redraw()
}
$('lamps').onclick=toggleLamps
function toggleRain(){
  campusWeather.set(rainFilm.value?'dry':'wet')
  toast(rainFilm.value?(quality==='eco'?'雨后 · 节能档简化反射':'雨后 · 路面积水与墙面雨痕'):'干燥')
  redraw()
}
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
  let s=currentSpot(i)
  if(s.portrait&&camera.aspect<.91)s={...s,at:s.portrait[0],eye:s.portrait[1]}
  if(detailView)s=detailView
  if(i===3&&lakeClose)s={at:[404,-18,393+9.6*narrow],eye:[348,-19.55,396+20*narrow]}
  if(i===4&&fountainClose)s={at:libraryPoint(0,9.8,78),eye:libraryPoint(-14+8*narrow,7.6+5.4*narrow,196)}
  if(i===9&&gymCorner)s={at:[-1004,10.25,-361.87],eye:[-1069,22,-398.5]}
  if(i===roseIndex&&roseClose)s=roseGarden.close
  if(i===7&&fieldView){
    const view=fieldView===1?yunshan.panorama:yunshan.close
    s={at:camera.aspect<.91?view.portrait:view.at,eye:view.eye}
  }
  const target=V(...s.at),d=V(...s.eye).sub(target)
  const closeView=detailView||i===3&&lakeClose||i===4&&fountainClose||i===roseIndex&&roseClose||i===7&&fieldView||s.type==='dining'
  const scale=closeView?1:clamp((i===9?1.22:1.33)/camera.aspect,1,i===9?(gymCorner?2.07:2.52):i===count?1.72:1.41)
  return {target,yaw:Math.atan2(d.x,d.z),pitch:Math.asin(d.y/d.length()),r:d.length()*scale}
}
function applyState(q){
  state.target.copy(q.target);state.yaw=q.yaw;state.pitch=q.pitch;state.r=q.r
}
function go(i,instant=false,keepTour=false){
  if(drone.active)drone.exit()
  $('replayStop').hidden=true
  $('classStops').hidden=true
  studio.follow=null
  studio.street=null
  studio.stopDrift()
  if(!keepTour)stopTour()
  zoomGoal=null;velocity.x=velocity.z=0
  if(walking)walkMode(false,false)
  if(i!==9)gymCorner=false
  detailView=null
  if(i!==roseIndex)roseClose=false
  if(i!==peachIndex)yardView=false
  if(i!==7)fieldView=0
  if(i!==3)lakeClose=false
  if(i!==4)fountainClose=false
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
$('fountainView').onclick=()=>{fountainClose=!fountainClose;go(4)}
$('spray').onclick=()=>{
  libraryPump.value=1-libraryPump.value
  libraryPump.spray.visible=!!libraryPump.value
  $('spray').setAttribute('aria-pressed',String(!!libraryPump.value))
  toast(libraryPump.value?'喷泉已开启':'喷泉已关闭')
  redraw()
}
$('gymView').onclick=()=>{gymCorner=!gymCorner;go(9)}
$('roseView').onclick=()=>{roseClose=!roseClose;go(roseIndex)}
function visitField(instant=false){
  if(modal.open)modal.close()
  pauseSun();studio.season(1);setMinute(yunshan.time)
  fieldView=1;go(7,instant)
}
$('findLavender').onclick=()=>visitField()
$('fieldView').onclick=()=>{
  if(!fieldView){visitField();return}
  fieldView=fieldView===1?2:0
  go(7)
}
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
function interrupt(){studio.stopDrift();stopTour();travel=null;zoomGoal=null}
function zoom(factor){
  if(drone.active){drone.wheel(factor);return}
  if(walking)return
  const dest=clamp((zoomGoal??state.r)*factor,detailView?1.65:fieldView===2?2.4:16,2680)
  interrupt()
  if(reduced||pointers.size)state.r=dest
  else zoomGoal=dest
  redraw()
}
$('closer').onclick=()=>zoom(.78);$('farther').onclick=()=>zoom(1.28)
function pan(x,z){
  const u=state.target
  if(detailView){
    const {at,facing}=detailView
    const along=(u.x-at[0])*cos(facing)-(u.z-at[2])*sin(facing)+x
    const roof=detailView===studio.details.eaves
    const a=clamp(along,roof?-2.5:-8,8)
    u.x=at[0]+a*cos(facing);u.z=at[2]-a*sin(facing)
    const bounds=detailView.heights??(roof?[31.15,35]:[6,detailView===studio.details.portico?13:28])
    u.y=clamp(u.y+z,...bounds)
    return
  }
  u.x=clamp(u.x+x*cos(state.yaw)+z*sin(state.yaw),-1365,980)
  u.z=clamp(u.z-x*sin(state.yaw)+z*cos(state.yaw),-1111,620)
  u.y=mix(u.y,ground(u.x,u.z)+6,clamp(hypot(x,z)*.007))
}
function onBridge(x,z){return abs(z-454)<2.5&&x>369&&x<467}
function inPond(x,z){return !onBridge(x,z)&&nearWater(x,z)}
function trackRadius(x,z){
  let r=Infinity
  for(const [u,v] of tracks){
    const a=x-u,b=z-v
    if(abs(a)<110&&abs(b)<110)r=min(r,hypot(.95*a+.312*b,max(0,abs(-.312*a+.95*b)-42.2)))
  }
  return r
}
function inTrack(x,z){return trackRadius(x,z)<52.5}
function floorAt(x,z){
  if(sportsHall.name)return sportsHall.floor(x,z)
  if(building)return building.landing
  if(indoor)return .82
  let y=observatory.floorAt(x,z,roadFloor(x,z,ground(x,z)))
  y=wancui.floorAt(x,z,y)
  y=museum.floorAt(x,z,y)
  y=weatherStation.floorAt(x,z,y)
  y=qinghe.floorAt(x,z,y)
  y=zehuTrail.floorAt(x,z,y)
  if(abs(x-softwareSchool.x)<42&&z<softwareSchool.z+48&&z>softwareSchool.z-144){
    const [u,v]=softwareSchool.local(x,z)
    y=v<=0?softwareSchool.floorAt(x,z,y):qiuWalk.floorAt(u,v,y)
  }
  if(northShuttle.onPlatform(x,z))y=northShuttle.deck
  if(z>42&&z<89&&abs(x)<32)y=-11
  if(z>19&&z<31&&abs(x)<15)y=(31-z)*.45
  if(onBridge(x,z))y=-23.51+2.87*cos((x-418)*PI/94.3)
  // Follow the outer grass lip and then the raised lanes, including where
  // the path by the west field crosses the edge of the oval twice.
  const radius=trackRadius(x,z)
  if(radius<54)y=max(y,ground(x,z)+.18*(1-smooth(52,54,radius))+.53*(1-smooth(37,50,radius)))
  y=wendian.floorAt(x,z,y)
  // A path already includes its rise above the parcel's original ground.
  if(studentParcels.some(b=>inOutline(x,z,b)))y=max(y,ground(x,z)+.21)
  y=diningFloor(x,z,y)
  y=towerFloor(x,z,y)
  if(abs(x-194)<185&&abs(z+472)<206){
    const floor=libraryFloor(...libraryLocal(x,z))
    if(floor)y=floor
  }
  if(abs(x)<40.5&&z>440&&z<518)y=max(y,-28.83)
  y=eastFloorAt(x,z,y)
  const paving=gymPaving(x,z,y)
  if(paving!==null)return paving
  if(insideSports(x,z)||onWestCourts(x,z))y=max(ground(x,z)+.38,y)
  return y
}
function free(x,z){
  if(sportsHall.name)return sportsHall.free(x,z)
  if(building)return building.free(x,z)
  if(northShuttle.blocked(x,z)||softwareSchool.blocked(x,z)||observatory.blocked(x,z)||zehuTrail.blocked(x,z))return false
  if(abs(x-softwareSchool.x)<42&&z<softwareSchool.z&&z>softwareSchool.z-144&&qiuWalk.blocked(...softwareSchool.local(x,z)))return false
  if(indoor){
    const [u,v]=toPool(x,z)
    return abs(u)<19.9&&v> -31&&v<33.2&&!(abs(u)<13.05&&v> -25.99&&v<28)
  }
  if(x<-1365||x>974||z>611||z< -1092||inPond(x,z))return false
  if(mingyuanSteps.blocked(x,z)||abs(x)<17&&z<20&&z>0)return false
  if(abs(x)>15&&abs(x)<56&&z>15&&z<22)return false
  if(wendian.blocked(x,z))return false
  if(onLibrarySquare(x,z)){
    const [u,v]=libraryLocal(x,z)
    if(libraryFixtures.some(([a,b,w,d])=>abs(u-a)<w*.5+.26&&abs(v-b)<d*.5+.26))return false
    if(v>=113&&v<166&&libraryPools.some(p=>containsPoint(u,v,p.ring)))return false
    if(abs(abs(u)-47)<2.3&&(abs(v-128)<6||abs(v-145)<6))return false
    if(v>92.4&&v<105.6&&abs(u)<15.6)return false
    if(v>=60&&v<74&&abs(u)<31.8&&!librarySteps.some(([x,w])=>abs(u-x)<w/2-.44))return false
    if(v<60&&abs(u)>37&&abs(u)<39||v>59&&v<61&&abs(u)>31&&abs(u)<39)return false
    if(v<46.05&&abs(u)<21.2)return false
    if(v<54&&abs(u)<22&&abs(u-Math.round(u/5.28)*5.28)<.91&&(v<47.2||v>51.7))return false
  }
  if(eastTrackBlocked(x,z))return false
  if(inTrack(x,z))return true
  return !inBlock(x,z,.65)
}
// Views start on map nodes and face the next node, so the user can head
// straight along the climb. These are walking starts, not new map POIs.
const hillStarts={
  'mingyuan-steps':{spot:0,foot:[0,234,0],pitch:-.16},
  'qiu-steps':{spot:peachIndex,foot:[...softwareSchool.front(0,-3.8),softwareSchool.a+PI],pitch:.135},
  uphill:{spot:1,road:200,node:6,step:1,pitch:.003},
  downhill:{spot:7,road:200,node:13,step:-1,pitch:.081},
  ridge:{spot:7,road:30,node:38,step:1,pitch:.055}
}
let hillWalk=null,startHeight=0
function startHill(key){
  if(modal.open)modal.close()
  fieldView=0
  yardView=false
  const hill=hillStarts[key]
  go(hill.spot,true)
  walkMode(true,true,false,hill)
}
function visitPeach(instant=false,insideYard=false){
  if(modal.open)modal.close()
  yardView=insideYard
  const summer=campusSeason.value===1
  pauseSun();studio.season(summer?1:0);setMinute(insideYard?857:summer?615:889)
  go(peachIndex,instant)
}
$('findPeach').onclick=()=>visitPeach()
$('yardView').onclick=()=>{yardView=!yardView;go(peachIndex)}
$('toGarden').onclick=()=>go(active===3?gardenIndex:3)
$('greenSpot').onclick=()=>go(active===parkIndex?glassIndex:parkIndex)
$('skySpot').onclick=()=>{
  if(active===observatoryIndex){
    if(light.axis.y<.1){pauseSun();setMinute(872)}
    go(dialIndex)
  }else go(active===dialIndex?stationIndex:observatoryIndex)
}
$('qiuSteps').onclick=()=>startHill('qiu-steps')
$('mingSteps').onclick=()=>startHill('mingyuan-steps')
function visitRoses(instant=false){
  if(modal.open)modal.close()
  pauseSun();studio.season(0);setMinute(roseGarden.bloomTime)
  roseClose=false
  go(roseIndex,instant)
}
$('findRoses').onclick=()=>visitRoses()
for(const button of $('slopes').querySelectorAll('[data-hill]'))button.onclick=()=>startHill(button.dataset.hill)
function showGrade(x,z,yaw){
  const dx=sin(yaw)*5,dz=cos(yaw)*5
  const surface=hillWalk.foot?floorAt:ground
  const rise=surface(x-dx,z-dz)-surface(x+dx,z+dz)
  const grade=Math.round(10*abs(rise))
  const delta=Math.round((surface(x,z)-startHeight)*10)/10
  const panel=$('grade')
  panel.firstElementChild.textContent=grade?(rise>0?'上坡':'下坡')+' 约 '+grade+'%':'平缓路段'
  if(hillWalk===hillStarts['mingyuan-steps']){
    const n=mingyuanSteps.level(x,z)
    if(n!==null){
      panel.firstElementChild.textContent=(n===285?'明远楼前':'礼仪轴')+' · '+n+' / 285 级'
      if(n===190&&abs(x)<33){
        panel.lastElementChild.textContent=z>=90?'沿平台向左或右转，再登 95 级':'回到喷泉前的平台，从两侧上楼'
        return
      }
    }
  }else if(hillWalk.foot){
    const [u,v]=softwareSchool.local(x,z)
    if(abs(u)<9.5&&v>=-5&&v<141){
      const down=cos(yaw-softwareSchool.a)<0
      const goal=down?'楸苑 7 幢':'软件学院'
      const remaining=Math.round(down?qiuWalk.threshold-v:v+4)
      panel.firstElementChild.textContent=remaining>1?goal+' · 约 '+remaining+' 米':goal+' · 楼前'
    }
  }
  panel.lastElementChild.textContent='相对起点 '+(delta>0?'+':'')+delta.toFixed(1)+' 米'
}
let shoreStart=null
function walkMode(on,restore=true,enterPool=false,hill=null,shore=null){
  if(drone.active)drone.exit()
  shoreStart=shore
  if(building===diningInterior)$('walkHint').textContent=walkHint
  building?.enter(null)
  building=null
  $('lakeStops').hidden=!on||hill!==null||active!==3&&active!==gardenIndex
  if(!$('lakeStops').hidden){
    for(const b of $('lakeStops').children)b.setAttribute('aria-pressed',String(b.dataset.lake===(shore??(active===gardenIndex?'garden':''))))
  }
  $('reading').hidden=true
  $('mealStops').hidden=true
  $('rooms').hidden=true
  sportsHall.enter(null)
  $('courts').hidden=!on||active!==9
  if(!$('courts').hidden)for(const button of $('courts').children)
    button.setAttribute('aria-pressed',String(button.dataset.court==='gym-court'))
  hillWalk=on?hill:null
  $('grade').hidden=!hillWalk
  indoor=on&&enterPool
  interrupt();walking=on;keys.clear();joy.x=joy.y=velocity.x=velocity.z=0
  document.body.classList.toggle('walking',walking)
  $('walkUI').hidden=!on
  camera.fov=on?68:43
  camera.updateProjectionMatrix()
  if(on){
    const spot=currentSpot(active)
    let [x,z,a]=indoor?[-1038.5,-82.95,.608]:fieldView?yunshan.walk:spot.foot
    if(shore)[x,z,a]=zehuTrail.stops[shore]
    if(hillWalk){
      if(hillWalk.foot){
        [x,z,a]=hillWalk.foot
        startHeight=floorAt(x,z)
      }else{
        const {road,node,step}=hillWalk,line=campusRoads[road][1]
        const [u,v]=line[node+step]
        ;[x,z]=line[node]
        a=Math.atan2(x-u,z-v)
        startHeight=ground(x,z)
      }
    }
    state.target.set(x,floorAt(x,z)+1.86,z);state.yaw=a;state.pitch=indoor?-.006:zehuTrail.stops[shore]?.[3]??hillWalk?.pitch??spot.look??[-.14,-.065,-.48,.06,-.18,-.11,-.03,.025,-.065][active];state.r=0
    if(fieldView)state.pitch=-.087
  }else if(restore)go(active,true)
  redraw()
}
let building=null
const walkHint=$('walkHint').textContent,mealTimes=$('mealStops').querySelectorAll('[data-minute]')
function showRoom(name){
  $('photoPlace').textContent=building.plans[name].label
  if(building===diningInterior){
    $('mealStops').hidden=false
    $('walkHint').textContent=building.plans[name].label+'　·　模拟布局与客流'
    displayTime()
    return
  }
  const buttons=$(building===libraryInterior?'reading':'rooms')
  buttons.hidden=false
  for(const button of buttons.children)button.setAttribute('aria-pressed',String(button.dataset.room===name))
}
function enterRoom(name){
  const library=Object.hasOwn(libraryInterior.plans,name),meal=diningInterior.plans[name]
  const index=meal?.index??(library?4:peachIndex)
  if(active!==index)go(index,true)
  walkMode(true)
  building=meal?diningInterior:library?libraryInterior:softwareInterior
  building.enter(name)
  indoor=true
  showRoom(name)
}
function leaveBuilding(){
  const library=building===libraryInterior
  const door=building===diningInterior&&building.plans[building.name]
  const side=library?Math.sign(libraryLocal(state.target.x,state.target.z)[0]):0
  walkMode(true)
  if(door){
    const [x,z]=door.at(0,door.reach+.96)
    state.target.set(x,floorAt(x,z)+1.86,z)
    state.yaw=door.a+PI
  }else if(library){
    state.target.set(...libraryPoint(side*2.64,libraryInterior.landing+1.86,47.6))
    state.yaw=libraryAngle+PI
  }else{
    const [x,z]=softwareSchool.front(0,-4.8)
    state.target.set(x,floorAt(x,z)+1.86,z)
    state.yaw=softwareSchool.a+PI
  }
  state.pitch=.06
  $('photoPlace').textContent=spots[active].name
}
$('schoolEnter').onclick=()=>enterRoom('software-lobby')
$('libraryEnter').onclick=()=>enterRoom('library-hall')
$('diningEnter').onclick=()=>enterRoom(diningDoors.find(door=>door.index===active).name)
$('mealExit').onclick=leaveBuilding
for(const b of $('mealStops').querySelectorAll('[data-meal]'))b.onclick=()=>{
  diningInterior.jump(b.dataset.meal);redraw()
}
for(const b of mealTimes)b.onclick=()=>{
  pauseSun();setMinute(Number(b.dataset.minute));redraw()
}
for(const button of document.querySelectorAll('[data-room]'))button.onclick=()=>enterRoom(button.dataset.room)
function enterCourt(name){
  if(active!==9)go(9,true)
  walkMode(true)
  if(name==='gym-court'){
    const [x,z]=gymPoint(-21,0)
    state.target.set(x,floorAt(x,z)+1.86,z)
    state.yaw=eastAngle-PI/2;state.pitch=-.18
    $('photoPlace').textContent='体育馆中庭'
    return
  }
  sportsHall.enter(name)
  indoor=true
  $('photoPlace').textContent=sportsHall.plans[name].label
  $('courts').hidden=false
  for(const button of $('courts').children)button.setAttribute('aria-pressed',String(button.dataset.court===name))
}
$('gymEnter').onclick=()=>enterCourt('basketball')
for(const button of $('courts').children)button.onclick=()=>enterCourt(button.dataset.court)
$('indoor').onclick=()=>walkMode(true,true,true)
function lakeStop(name){
  const index=name==='garden'?gardenIndex:3
  if(active!==index)go(index,true)
  walkMode(true,true,false,null,name)
}
for(const b of $('lakeStops').children)b.onclick=()=>lakeStop(b.dataset.lake)
$('walk').onclick=()=>walkMode(true);$('exitWalk').onclick=()=>walkMode(false)
function motion(dt){
  if(drone.active)return drone.move(dt)
  let x=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+joy.x
  let z=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+joy.y
  const ease=reduced?1:1-exp(-dt*17)
  velocity.x=mix(velocity.x,x,ease);velocity.z=mix(velocity.z,z,ease)
  if(!x&&abs(velocity.x)<.022)velocity.x=0
  if(!z&&abs(velocity.z)<.022)velocity.z=0
  x=velocity.x;z=velocity.z
  if(!x&&!z)return false
  studio.follow=null
  const dv=(walking?7:state.r*.48)*dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?2.6:1)/max(1,hypot(x,z))
  if(walking){
    const u=state.target,dx=(x*cos(state.yaw)+z*sin(state.yaw))*dv,dz=(z*cos(state.yaw)-x*sin(state.yaw))*dv
    const n=Math.ceil(dv/.35)
    for(let j=0;j<n;j++){
      if(free(u.x+dx/n,u.z))u.x+=dx/n
      if(free(u.x,u.z+dz/n))u.z+=dz/n
      if(building){
        const previous=building.name,name=building.locate(u.x,u.z)
        if(!name){leaveBuilding();return true}
        if(name!==previous)showRoom(name)
      }else if(!indoor&&softwareInterior.atDoor(u.x,u.z)){enterRoom('software-lobby');return true}
      if(!indoor&&libraryInterior.atDoor(u.x,u.z)){enterRoom('library-hall');return true}
      if(!indoor&&sportsHall.atDoor(u.x,u.z)){enterCourt('basketball');return true}
      if(!indoor){
        const hall=diningInterior.atDoor(u.x,u.z)
        if(hall){enterRoom(hall);return true}
      }
    }
    u.y=floorAt(u.x,u.z)+1.86
  }else pan(x*dv,z*dv)
  return true
}
function toggleScenery(){
  if(studio.open)return
  const clean=document.body.classList.toggle('scenery')
  if(clean)toast('按 H 或双击画面恢复界面')
  else $('toast').textContent=''
}
canvas.addEventListener('dblclick',toggleScenery)
addEventListener('keydown',e=>{
  if(modal.open||$('proof').open||studio.busy||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.code==='KeyC'){if(!e.repeat)studio.toggle();return}
  if(e.code==='KeyM'){if(!e.repeat)campusAudio.toggle();return}
  if(studio.open){
    if(e.code==='Escape'){studio.toggle();return}
    if(e.target.tagName==='SELECT')return
    if(e.code==='Space'){
      e.preventDefault()
      if(!e.repeat)studio.shoot()
      return
    }
    if(e.code==='KeyG'){if(!e.repeat)$('gridToggle').click();return}
  }
  if(e.code==='KeyH'||e.code==='Escape'&&document.body.classList.contains('scenery')){
    if(!e.repeat)toggleScenery()
    return
  }
  if(e.code==='KeyF'&&active===4&&!e.repeat){$('spray').click();return}
  if(e.code==='KeyP'&&!e.repeat){toggleRain();return}
  if(e.target.type==='range'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
  if(e.code==='KeyV'&&!walking&&!studio.open){
    if(!e.repeat){if(drone.active)drone.exit();else drone.enter()}
    return
  }
  if(drone.active&&drone.key(e))return
  if(e.code==='KeyE'&&!e.repeat){toggleLamps();return}
  if(e.key==='Escape'){pauseSun();if(walking)walkMode(false);else interrupt();return}
  if(!walking&&['ArrowRight','ArrowLeft'].includes(e.key)){if(!e.repeat)step(e.key==='ArrowRight'?1:-1);return}
  if(e.code==='KeyR'){if(building)enterRoom(building.name);else if(sportsHall.name)enterCourt(sportsHall.name);else if(walking)walkMode(true,true,indoor,hillWalk,shoreStart);else go(active);return}
  if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.code)){
    if(!e.code.startsWith('Shift'))studio.follow=null
    e.preventDefault();interrupt();keys.add(e.code);redraw()
  }
})
addEventListener('keyup',e=>keys.delete(e.code))
function resetControls(){
  if(drone.active)drone.resetInput()
  else{keys.clear();pointers.clear();velocity.x=velocity.z=0;releaseStick()}
}
addEventListener('blur',resetControls)
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-220,220)*.00125))},{passive:false})
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
  studio.follow=null
  if(document.activeElement.matches('input,select,button'))document.activeElement.blur()
  interrupt();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
}
canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId)
  if(!p)return
  const dx=e.clientX-p.x,dy=e.clientY-p.y
  if(drone.active)drone.look(-dx*.004,dy*.004)
  else if(pointers.size===2&&!walking){
    const o=Array.from(pointers.values()).find(v=>v!==p)
    const a=hypot(o.x-p.x,o.y-p.y),b=hypot(o.x-e.clientX,o.y-e.clientY)
    if(a>8&&b>8)zoom(a/b)
    pan(-dx*state.r*.00053,-dy*state.r*.0006)
  }else if((e.buttons===2||e.shiftKey)&&!walking){
    pan(-dx*state.r*.001,-dy*state.r*.0012)
  }else{
    state.yaw-=dx*(walking?.0047:.004)
    if(!walking&&detailView){
      state.yaw=clamp(state.yaw,detailView.facing-.93,detailView.facing+.93)
      state.pitch=detailView.water?clamp(state.pitch+dy*.004,.017,1.53):
        clamp(state.pitch+dy*.004,detailView===studio.details.eaves?.07:-.58,.58)
    }else state.pitch=walking?clamp(state.pitch+dy*.004,-1.27,1.2):clamp(state.pitch+dy*.004,fieldView?-.46:-.07,1.51)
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
  const {yaw,pitch,r}=state
  const target=detailView===studio.details.swans&&!walking&&!drone.active?zehuSwim.follow(state.target):state.target
  if(walking||drone.active){
    if(hillWalk)showGrade(target.x,target.z,yaw)
    camera.position.copy(target)
    camera.rotation.order='YXZ';camera.rotation.set(-pitch,yaw,0)
  }else{
    camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(r).add(target)
    const clearance=detailView?.clearance??(fieldView===2?.62:active===roseIndex&&roseClose?1.14:3.5)
    const overLake=detailView?.water&&containsPoint(camera.position.x,camera.position.z,campusSites['泽湖1'])
    camera.position.y=max(camera.position.y,overLake?zehuTrail.upper+.25:ground(camera.position.x,camera.position.z)+clearance)
    camera.lookAt(target)
  }
  const near=walking?.1:clamp(r*.009,.38,23)
  if(abs(camera.near-near)>.001){camera.near=near;camera.updateProjectionMatrix()}
  scene.fog.density=mix(light.density,.000163,smooth(280,1320,r))
  lakeMaterial.uniforms.density.value=scene.fog.density
  sky.position.copy(camera.position);camera.updateMatrixWorld()
  const close=!!detailView&&!walking&&!drone.active&&quality!=='eco'&&!resources.constrained&&r<24
  const size=drone.active?230:close?clamp(r*5,28,102):indoor?60:active===9&&r<175?82:r>500?max(400,r*.64):walking?103:max(139,r*.81)
  if(!shadowSize||!travel&&(close!==(shadowY!==null)||hypot(target.x-shadowX,target.z-shadowZ)>size*.34||size>shadowSize*1.5||size<shadowSize*.64)){
    shadows(target.x,target.z,size,close?target.y:null)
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
    resetControls()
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
  if(document.hidden||studio.busy||$('proof').open)return
  const spraying=active===4&&fountainClose&&libraryPump.value&&!reduced&&!resources.constrained&&quality!=='eco'&&
    state.r<236&&state.target.distanceToSquared(fountainCenter)<180*180
  const meadow=fieldView&&!reduced&&!resources.constrained&&quality!=='eco'&&state.r<180
  const transit=!reduced&&!resources.constrained&&quality!=='eco'&&northShuttle.near(camera.position)
  const students=!reduced&&!resources.constrained&&quality!=='eco'&&campusLife.near(camera.position)
  const raining=campusWeather.playing&&(!reduced||campusWeather.mode==='clearing')
  const windCups=!reduced&&!resources.constrained&&quality!=='eco'&&weatherStation.near(camera.position)
  const swimming=detailView?.water&&!walking&&!drone.active&&!reduced&&!resources.constrained&&quality!=='eco'
  const dining=building===diningInterior&&!reduced&&!resources.constrained&&quality!=='eco'
  const live=studio.open?studio.live:!modal.open&&(dining||!sportsHall.name&&!building&&(spraying||meadow||waveMotion||transit||students||raining||windCups||swimming))
  if(wasMoving&&prevFrame&&!resources.due(now)){
    raf=requestAnimationFrame(tick);return
  }
  const elapsed=prevFrame?min(.35,(now-prevFrame)/1000):0
  const dt=clamp(elapsed,.001,.1);prevFrame=now
  studio.advance(dt)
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
  const moving=continuous||automatic&&!reduced||!!studio.drift||studio.open&&live
  if(live||moving&&!studio.open&&!reduced&&!resources.constrained&&quality!=='eco'){
    breezeTime.value+=wasMoving||live?elapsed:dt
  }
  if(dirty||moving||wasMoving){
    if(moving)resources.frame(now);else resources.idle()
    campusWeather.step()
    if(sunDirty)updateSun(lightingLive)
    updateLights(now)
    if(!studio.open)waterClock.value=now*.001
    else if(live)waterClock.value+=elapsed
    renderCampus(moving)
    campusAudio.update(live||moving&&!studio.open&&!reduced&&!resources.constrained&&quality!=='eco')
    dirty=false
  }
  wasMoving=moving
  clearTimeout(waterTimer)
  if(moving){raf=requestAnimationFrame(tick)}
  else if(automatic){
    waterTimer=setTimeout(redraw,max(40,rideStart+7800-performance.now()))
  }else if(live){
    waterTimer=setTimeout(redraw,dining?42:quality==='eco'||resources.constrained?raining?96:300:raining||students||swimming?32:spraying||meadow||transit||windCups?55:130)
  }
}
function renderCampus(moving){
  if(studio.follow){
    if(studio.follow.startsWith('lunch-'))afterClass.track(studio.follow)
    else campusLife.track(studio.follow,state)
  }
  drawCamera()
  const interior=building??sportsHall
  if(!interior.name||building===diningInterior)campusLife.update(camera.position)
  if(interior.name){
    if(!studio.open)project()
    renderer.info.reset()
    interior.render(moving)
    return
  }
  detailManager.update(camera,moving,quality)
  hallModel.update(camera.position,quality)
  updateTiledRoofs(camera.position,quality)
  updatePlantLOD(camera,moving,quality)
  peachWalk.update(camera.position)
  northShuttle.update(camera.position,breezeTime.value)
  weatherStation.update(camera,breezeTime.value)
  qinghePlants.update(camera.position)
  updatePedestrianLOD(camera.position)
  showBeds(camera.position,moving)
  roseGarden.update(camera.position)
  yunshan.update(camera.position)
  vergeGrass.update(camera.position)
  if(!studio.open)project()
  updateLakeLife(camera,breezeTime.value,campusSeason.value,light.night)
  renderer.info.reset()
  campusWeather.beforeReflections()
  prepareWater(camera,moving,quality)
  prepareGlass(camera,moving,quality)
  campusWeather.draw()
  const focus=fieldView===2&&!walking&&!travel&&state.r<14&&camera.position.y-ground(camera.position.x,camera.position.z)<1.9?1.62:0
  presentation.render(scene,camera,quality,moving,moving?resources.motionScale:1,light,focus)
}
modal.addEventListener('close',redraw)
function sizeBuffers(){
  fineDetail.value=quality==='fine'&&!resources.constrained
  schoolFinish.setDetail(fineDetail.value)
  brickFinish.setQuality(quality)
  const {width,height}=studio.open?studio.frame:{width:innerWidth,height:innerHeight}
  const ratio=resources.pixelRatio(width,height,devicePixelRatio)
  renderer.setDrawingBufferSize(width,height,ratio)
  const target=quality==='eco'||innerWidth<720?1024:quality==='fine'&&!resources.constrained?4096:2048
  const size=min(renderer.capabilities.maxTextureSize,target)
  if(size!==shadow.mapSize.x){
    shadow.map?.dispose();shadow.map=null
    shadow.mapSize.setScalar(size);renderer.shadowMap.needsUpdate=true
    if(shadowSize)shadows(shadowX,shadowZ,shadowSize,shadowY)
  }
}
function resize(){
  if(studio.open){studio.resize();return}
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  sizeBuffers()
  if(!walking&&!drone.active){travel=null;applyState(bookmark(active));turn=state.yaw}
  redraw()
}
build()
campusWeather.init()
campusAudio.init()
studio.init()
drone.init()
paintMap()
resize()
const entryView={'#wendian':5,'#peach':peachIndex,'#roses':roseIndex,'#west-track':spots.findIndex(s=>s.name==='呈西体育场'),'#east-track':6,'#library':4,'#fountain':4,'#east':8,'#gym':9,'#gate':10,'#map':count,'#lake':3,'#main':0,'#sunset':3,'#lanterns':3}
entryView['#software-yard']=peachIndex
for(const site of diningSites)entryView['#'+site.key]=spots.findIndex(s=>s.name===site.name)
spots.forEach((spot,i)=>{
  if(spot.key)entryView['#'+spot.key]=i
  if(spot.gate)entryView['#gate-'+spot.gate.key]=i
})
function startView(instant){
  const shot=location.hash.startsWith('#photo/')?location.hash.slice(7):''
  const preset=Object.hasOwn(studio.routes,shot)
  const hill=location.hash.slice(1)
  const flight=['drone','drone-night','cruise'].includes(hill)
  const shore=Object.hasOwn(zehuTrail.stops,hill)&&hill!=='garden'
  const court=hill==='gym-court'||Object.hasOwn(sportsHall.plans,hill)
  const room=Object.hasOwn(softwareInterior.plans,hill)||Object.hasOwn(libraryInterior.plans,hill)||Object.hasOwn(diningInterior.plans,hill)
  if(!instant&&!flight&&!preset&&!shore&&!court&&!room&&hill!=='lavender'&&!Object.hasOwn(hillStarts,hill)&&!Object.hasOwn(entryView,location.hash))return
  if(studio.busy)return
  if($('proof').open)$('proof').close()
  if(modal.open)modal.close()
  if(preset){
    if(!studio.open)studio.toggle()
    studio.choose(shot)
    return
  }
  if(studio.open)studio.toggle()
  if(flight){
    go(0,true);setLight(0);drone.enter(hill)
    return
  }
  if(shore){pauseSun();setMinute(studio.routes[hill][1]);lakeStop(hill);return}
  if(room){go(studio.routes[hill][0],true);pauseSun();setMinute(studio.routes[hill][1]);enterRoom(hill);return}
  if(court){go(9,true);pauseSun();setMinute(studio.routes[hill][1]);enterCourt(hill);return}
  if(entryView[location.hash]===peachIndex){visitPeach(instant,hill==='software-yard');return}
  if(location.hash==='#roses'){visitRoses(instant);return}
  if(hill==='lavender'){visitField(instant);return}
  if(Object.hasOwn(hillStarts,hill)){
    pauseSun();setMinute(904);startHill(hill);return
  }
  lakeClose=['#sunset','#lanterns'].includes(location.hash)
  fountainClose=location.hash==='#fountain'
  if(hill==='wancui'){pauseSun();setMinute(910)}
  else if(hill==='qinghe'||hill==='greenhouse'){pauseSun();setMinute(hill==='qinghe'?888:838)}
  else if(hill==='museum'||hill==='weather-station'){pauseSun();setMinute(hill==='museum'?944:855)}
  else if(hill==='observatory'||hill==='sundial'){pauseSun();setMinute(hill==='sundial'?872:945)}
  else if(fountainClose||location.hash==='#library'){pauseSun();setMinute(968)}
  else if(spots[entryView[location.hash]]?.gate){pauseSun();setMinute(spots[entryView[location.hash]].gate.time)}
  else if(hill==='wendian'||['dining','dorm','ball'].includes(spots[entryView[location.hash]]?.type)){pauseSun();setMinute(873)}
  else if(instant||lakeClose)setLight(location.hash==='#sunset'?1:2)
  go(entryView[location.hash]??9,instant)
}
startView(true)
addEventListener('hashchange',()=>startView(false))
addEventListener('resize',resize)
requestAnimationFrame(()=>{
  $('loading').hidden=true;window.ready=true
})
