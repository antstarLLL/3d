// The three 95-riser sections run downhill in +Z. The two upper flights
// are alternatives, and the portico steps beyond the court are separate.
const mingyuanSteps=(()=>{
  const groups=5,perGroup=19,rest=2,count=groups*perGroup
  const sections=[
    {start:43,end:89,top:0,drop:11,centres:[-44,44],width:24},
    {start:108,end:158,top:-11,drop:9,centres:[0],width:40},
    {start:172,end:222,top:-20,drop:9,centres:[0],width:40}
  ]
  for(const f of sections){
    f.run=(f.end-f.start-rest*(groups-1))/groups
    f.rise=f.drop/count
    f.tread=f.run/perGroup
  }
  // Hold the camera level on each landing and interpolate along the flights.
  function descent(f,z){
    const span=f.run+rest,offset=z-f.start
    const g=min(groups-1,floor(offset/span))
    return g*perGroup+clamp((offset-g*span)/f.tread,0,perGroup)
  }
  function height(z){
    for(const f of sections){
      if(z<=f.start)return f.top
      if(z<f.end)return f.top-f.rise*descent(f,z)
    }
    return -29
  }
  // One heel strike per slab. Fill the flat rests with longer strides.
  // These points are at the actual tread tops, independent of camera smoothing.
  function footfalls(upper){
    const out=[]
    function flat(a,b,y,n){
      for(let i=0;i<n;i++)out.push({y,z:mix(a,b,(i+.5)/n),depth:(b-a)/n})
    }
    for(const f of sections){
      if((f.centres.length===2)!==upper)continue
      if(out.length)flat(sections[1].end,f.start,f.top,24)
      for(let g=0;g<groups;g++){
        const start=f.start+g*(f.run+rest)
        for(let i=0;i<perGroup;i++)out.push({z:start+(i+.5)*f.tread,y:f.top-(g*perGroup+i)*f.rise,depth:f.tread})
        if(g<groups-1)flat(start+f.run,start+f.run+rest,f.top-(g+1)*perGroup*f.rise,4)
      }
    }
    return out
  }
  // Centre a student's soles on adjacent slabs, with one knee lifted.
  // On a level rest, leave enough room for both feet on the same slab.
  function stance(z){
    const f=sections.find(f=>z>f.start&&z<f.end)
    if(!f)return null
    const g=floor((z-f.start)/(f.run+rest)),start=f.start+g*(f.run+rest)
    if(z>=start+f.run)return {z:start+f.run+rest/2,y:height(z),rise:0,stride:.14}
    const n=clamp(Math.round((z-start)/f.tread),1,perGroup-1)
    return {z:start+n*f.tread,y:f.top-(g*perGroup+n-.5)*f.rise,rise:f.rise,stride:f.tread/2}
  }
  function level(x,z){
    const u=abs(x)
    if(z<30||z>242||u>(z<108?57:21))return null
    if(z<43)return 285
    if(z<89&&u<32)return 190
    for(const [i,f] of sections.entries()){
      const top=(sections.length-i)*count
      if(z<=f.start)return top
      if(z<f.end)return top-floor(descent(f,z)+1e-8)
    }
    return 0
  }
  function planter(x){return 49+5.8*smooth(0,23,abs(x))}
  // The coping, water, map and walking boundary share this scalloped outline.
  const basin=new T.Shape()
  basin.moveTo(-13,-6)
  basin.lineTo(-6,-6);basin.quadraticCurveTo(0,-10.4,6,-6)
  basin.lineTo(13,-6);basin.lineTo(13,-3.3)
  basin.absarc(13,0,3.3,-PI/2,PI/2,false)
  basin.lineTo(13,6);basin.lineTo(6,6);basin.quadraticCurveTo(0,10.4,-6,6)
  basin.lineTo(-13,6);basin.lineTo(-13,3.3)
  basin.absarc(-13,0,3.3,PI/2,PI*1.5,false)
  basin.closePath()
  const rim=basin.getPoints(16).map(p=>[p.x,78-p.y])
  const lamps=[[55,91],[55,104],[22,160],[22,170]]
  const pots=[[38,[20,23,61,64]],[94,[24,27,51,54]],[105,[24,27,48,51]],[163,[22,24]],[167,[22,24]]]
  function blocked(x,z){
    if(z<24||z>223||abs(x)>72)return false
    const u=abs(x)
    if(z<36)return z<28.7&&abs(u-51.75)<20.1
    if(abs(u-25.5)<1.45&&abs(z-91)<.89)return true
    for(const [a,b] of lamps)if((u-a)**2+(z-b)**2<.42)return true
    for(const [b,row] of pots)if(abs(z-b)<1.12){
      for(const a of row)if((u-a)**2+(z-b)**2<1.24)return true
    }
    if(z<90){
      if(u<32.6&&z>42&&z<planter(x)+1)return true
      if(z>42&&abs(u-32)<.88)return true
      if(z>42&&abs(u-56)<.88)return true
      if(u<17&&abs(z-78)<9&&containsPoint(x*.96,78+(z-78)*.94,rim))return true
    }
    return abs(u-20)<.87&&(z>107&&z<159||z>171)
  }
  function flight(f,x){
    const {start,top,width,run,rise,tread}=f
    const graniteTones=[0xb7b1a4,0xbab5aa,0xbab4a7,0xb4afa5,0xb8b4aa]
    for(let g=0;g<groups;g++){
      const a=start+g*(run+rest),b=a+run,h=top-g*perGroup*rise,k=h-perGroup*rise
      for(let i=0;i<perGroup;i++){
        const z=a+(i+.5)*tread,y=h-i*rise
        cutBlock(graniteTones[(i*3+g)%5],x,y-.125,z,width,.25,tread+.007)
        // Shadow under the rounded projecting nosing.
        box(0x736f65,x,y-.038,z+tread/2,width-.04,.016,.013)
      }
      if(g<groups-1)cutBlock(0xa6a299,x,k-.18,b+rest/2,width,.36,rest)
      for(const s of sides){
        const u=x+s*width/2,rail=u-s*.28
        // Continuous stone coping and bronze handrail, level at every rest.
        function edge(z0,z1,y0,y1,n){
          const beamAt=(x,dy,w,d,c)=>beam(c,[x,y0+dy,z0],[x,y1+dy,z1],w,d)
          beamAt(u,-.14,.58,.98,0x9b9689)
          beamAt(u,.355,.67,.12,0xe4ddcc)
          beamAt(rail,1.05,.067,.068,0x53463a)
          beamAt(rail,.68,.037,.038,0x66594d)
          for(let j=0;j<n;j++)post(0x544c41,rail,mix(y0,y1,j/n)+.72,mix(z0,z1,j/n),.037,.72)
        }
        edge(a,b,h,k,4)
        if(g<groups-1)edge(b,b+rest,k,k,1)
        for(const [z,y] of (g===0?[[a,h],[b,k]]:[[b,k]])){
          cutBlock(0xc4bbaa,u,y+.35,z,.78,1.54,.78)
          cutBlock(ivory,u,y+1.15,z,.89,.13,.89)
          box(iron,u-s*.392,y+.51,z,.044,.26,.41)
          box(0xffdba3,u-s*.42,y+.51,z,.025,.15,.31,0,lightMat)
          warmPool(u-s*.59,y,z+.5,3.2,2)
        }
      }
    }
  }
  function build(){
    for(const f of sections)for(const x of f.centres)flight(f,x)
    // Intermediate terrace, the lip of the north walk and the fountain square.
    cutBlock(0xbeb7a9,0,-20.45,165,50,.90,14)
    cutBlock(0xbeb7a9,0,-29.45,223,41,.90,2)
    cutBlock(0xc5bfb2,0,-11.5,66.25,64,1,45.5)
    cutBlock(0xc5bfb2,0,-11.5,98.5,114,1,19)
    for(const s of sides){
      // Clad the full drop along the inner side of each branch.
      for(let i=0;i<46;i++){
        const z=43.5+i,h=height(z)+11.25
        box(0xcac3b4,s*32,h/2-11.25,z,.54,h,1.001,0,stoneFinish)
      }
      for(const [x,z] of lamps)lamp(s*x,height(z),z)
    }
  }
  return {height,level,stance,footfalls,blocked,planter,build,basin,rim,pots}
})()
