// The two road crossings, the square landing and the open side of the
// dormitory follow the aerial view. Individual risers are an approximation.
const qiuWalk=(()=>{
  const {x,z,a,local,front}=softwareSchool
  const name='楸苑7幢'
  const [p,q,...back]=campusBlocks.find(b=>b[0]===name)[2]
  const dorm=[p,front(6.5,141.75),front(6.5,174),front(40,174.8),front(40,142.64),q,...back]
  // Separate the wings on either side of the central landing. The source
  // land parcels otherwise close in the crosswalk with continuous facades.
  const ring=pts=>pts.map(p=>front(...p))
  const outlines=new Map([
    [name,dorm],
    ['力行楼',ring([[14,24],[76,24],[76,43],[136,43],[136,66],[68,66],[68,99],[16,99],[16,70],[24,70],[24,43],[14,43]])],
    ['物理与天文学院',ring([[-88,21],[-11,21],[-11,46],[-25,46],[-25,56],[-88,56]])],
    ['材料与能源学院',ring([[-89,68],[-13,68],[-13,103],[-89,103]])]
  ])
  const half=3.42,rail=3.31,threshold=139.2
  // [station along the route, finished elevation, steps since last station].
  // Landings drain gently downhill. Never cover the two existing roads.
  const profile=[
    [0,ground(x,z)+.045],[8.9,19.09],
    [18.8,18.94],[31,18.88],[33.4,18.30,4],[42,18.28],[46,17.32,7],
    [53,17.24],[56.6,16.49,5],[68,16.19],[72.84,14.96,9],[80.8,14.91],
    [85.3,13.82,8],[93.4,13.75],[97.88,12.67,8],[105,12.56],
    [108.9,11.81,5],[117.7,11.55],
    [131,11.36],[140,11.23]
  ]
  const segments=[]
  for(let i=1;i<profile.length;i++){
    if(i===2||i===profile.length-2)continue
    const [start,top]=profile[i-1],[end,bottom,count=0]=profile[i]
    const width=start===0?5.5:start===56.6?9.2:start>=131?5:half
    segments.push({start,end,top,bottom,count,width})
  }
  const height=(seg,v)=>mix(seg.top,seg.bottom,clamp((v-seg.start)/(seg.end-seg.start)))
  // Ease onto the existing kerbs instead of dropping to the soil in the
  // narrow gap between the road triangles and the first paving course.
  function floorAt(u,v,y){
    if(abs(u)<half+.2){
      for(const i of [1,profile.length-3]){
        const [l,ly]=profile[i],[r,ry]=profile[i+1]
        if(v>=l&&v<=r){
          const t=(v-l)/(r-l)
          return mix(ly,ry,t)-.075*sin(PI*t)
        }
      }
    }
    const seg=segments.find(p=>v>=p.start&&v<=p.end&&abs(u)<=p.width+.17)
    return seg?height(seg,v):y
  }
  function blocked(u,v){
    if(abs(v-61.23)<.92&&abs(abs(u)-6.21)<2.12)return true
    if(v>threshold&&v<142&&abs(u)<4.86)return true
    if(abs(abs(u)-rail)<.28&&v>30.7&&v<109.2&&(v<56.8||v>67.8))return true
    return false
  }
  function reserved(xw,zw){
    if(abs(xw-x)>36||zw>z+3||zw<z-145)return false
    const [u,v]=local(xw,zw)
    return v>=0&&v<142&&abs(u)<(v<10?16.9:v>55&&v<69?9.55:4.7)
  }
  const point=(u,y,v)=>{
    const [px,pz]=front(u,v)
    return [px,y,pz]
  }
  function paving(u,r,v,w,top,bottom,tint){
    stoneBand(tint,point(u,top,v),point(r,top,v),point(r,bottom,w),point(u,bottom,w),u+12,r+12,v,w)
  }
  function run(seg){
    const {start,end,top,bottom,count,width}=seg
    const n=count||1
    for(let i=0;i<n;i++){
      const v=mix(start,end,i/n),w=mix(start,end,(i+1)/n)
      const y=height(seg,v),h=count?y:bottom
      paving(-width+.28,width-.28,v,w,y,h,0xbab1a1)
      for(const d of sides){
        const u=d*width
        paving(u-(d>0?.28:0),u+(d<0?.28:0),v,w,y,h,0x867f70)
        quad(0x938879,[u,y,v],[u,h,w],[u,h-1.52,w],[u,y-1.52,v])
      }
      if(!count)continue
      const rise=(top-bottom)/count
      box(0x988d7e,0,y-rise/2,w,width*2,rise+.025,.026,0,stoneFinish)
      box(0xe4dac5,0,y-.022,w-.036,width*2,.051,.105,0,stoneFinish)
      for(const gap of [.126,.165])box(0x706d60,0,y+.003,w-gap,width*2-.58,.008,.015)
    }
    if(start<31||end>108.9||start===56.6)return
    for(const d of sides){
      const u=d*rail
      for(const [h,r,color] of [[.085,.155,0x9c9180],[.48,.034,0x505958],[.93,.064,0x39423f]]){
        beam(color,[u,top+h,start],[u,bottom+h,end],r)
      }
      const posts=Math.ceil((end-start)/1.85)
      for(let j=0;j<=posts;j++){
        if(!j&&start!==31&&start!==68)continue
        const v=mix(start,end,j/posts),y=height(seg,v)
        post(0x46504f,u,y+.47,v,.029,.94)
        post(0x696b62,u,y+.161,v,.069,.108)
      }
    }
  }
  function landing(){
    // Nested stone borders on the broad landing between the two stair runs.
    const middle=62.3,seg=segments.find(s=>s.start===56.6)
    for(const r of [1.12,2.48,3.28]){
      for(const d of sides){
        const v=middle+r*d
        beam(0x85705e,[-r,height(seg,v)+.002,v],[r,height(seg,v)+.002,v],.105,.011)
        beam(0x85705e,[d*r,height(seg,middle-r)+.002,middle-r],[d*r,height(seg,middle+r)+.002,middle+r],.105,.011)
      }
    }
  }
  function crossing(v){
    for(let j=-4;j<=4;j++){
      const u=j*.76
      for(let i=0;i<18;i++){
        const b=v-4.5+i*.5
        const patch=(dx,dz)=>{
          const [px,pz]=front(u+dx,b+dz)
          return [u+dx,roadFloor(px,pz,ground(px,pz))+.018,b+dz]
        }
        quad(0xe4e0ca,patch(-.218,0),patch(-.218,.5),patch(.218,.5),patch(.218,0))
      }
    }
  }
  function residence(){
    // Align the doorway and number to the near wing of the U-shaped block.
    frame(0,141.54,PI-.026,()=>{
      const y=11.23
      box(0xbfb5a2,0,y-.32,.91,10,.64,1.95,0,stoneFinish)
      box(0x404444,0,y+1.69,.19,5.9,3.39,.43)
      for(let i=-2;i<=2;i++)box(0x9aacac,i*1.15,y+1.62,.416,1.054,3,.053,0,pane)
      for(const d of sides){
        box(0xd1c8b6,3.44*d,y+1.92,.29,.93,3.99,.84,0,stoneFinish)
        box(0x997951,.23*d,y+1.36,.48,.065,.83,.08)
      }
      box(0x504038,0,y+3.86,.42,6.1,1.03,.79)
      sign('楸苑 7 幢',0,y+3.86,.826,4.52,.858,'#ffe1a1')
      box(0xd6c9b0,0,y+4.47,.89,8.55,.29,2.63,0,stoneFinish)
      box(0x60584e,0,y+4.64,.9,8.68,.107,2.78)
      for(const d of sides)part('disk',0xffefce,d*2.67,y+4.31,1.63,.161,.043,.161,0,lightMat)
    })
  }
  function build(){
    const prior=seed
    frame(x,z,a,()=>{
      for(const seg of segments)run(seg)
      landing();crossing(13.82);crossing(123.96)
      for(const d of sides){
        for(const v of [26,48,60,76.7,96.1,116]){
          const u=(v===60?9.6:3.93)*d
          lamp(u,ground(...front(u,v)),v)
        }
        for(let i=0;i<13;i++){
          const u=d*(d>0?6.65:5.75),v=33.7+i*6.49
          if(v>53&&v<71||d>0&&v<52)continue
          tree(u,v,10.3+1.29*sin(i*5+d),'elm',ground(...front(u,v)))
        }
      }
      for(const d of sides){
        for(let j=0;j<3;j++){
          const u=d*(5+j*1.21),v=61.23
          box(0x797064,u,16.05,v,1.18,.94,1.14,0,stoneFinish)
          box(0xbfb6a4,u,16.56,v,1.21,.12,1.21,0,stoneFinish)
          hedge(u,16.6,v,1.17)
        }
        for(const v of [8,19,115,134]){
          const u=d*(v===8?17.4:8.45)
          tree(u,v,8.6,'elm',ground(...front(u,v)))
        }
      }
      frame(-4.39,23.58,PI,()=>{
        const y=ground(...front(-4.39,23.58))
        post(0x414f4d,0,y+1.22,0,.072,2.45)
        box(0x244e4c,0,y+2.06,0,2.31,.616,.108)
        sign('↑ 楸苑7幢',0,y+2.06,.061,2.04,.426,'#fff5dd','sans-serif')
      })
      residence()
    })
    seed=prior
  }
  function index(){
    // The last paving slab runs under the landing beyond the walking line.
    const pts=profile.map(([v,y])=>V(...point(0,y,min(v,threshold-.05))))
    paths.push({pts,w:half*2,road:false})
  }
  return {outlines,reserved,floorAt,blocked,index,build,threshold}
})()
