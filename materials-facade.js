// Local origin at the centre of the brick wall, with +Z facing the courtyard.
function materialsFacade(width,y){
  const scale=width/71, storey=4.26, base=2*storey, attic=6*storey, roofline=7*storey
  const limestone=0xcbc4b6, edge=0xdcd4c4, stoneShadow=0x999389, metal=0x475056
  const glassTints=[0x94a9b1,0xb1bab9,0x82969f,0xa4b4bb,0x718892,0xb9c0b9]
  const ashlar=[0xb8b6af,0xc0bcb1,0xbebbb3,0xc6c2b8,0xb4b2aa]
  const officeBays=[[-33.85,-29.45],[-27.6,-22.98],[-21.05,-16.18],[-14.17,-8.9],
    [-6.82,-1.76],[15.28,19.88],[21.94,26.58],[28.64,33.45]]
  const archBay=[1.33,11.68], archX=(archBay[0]+archBay[1])/2

  function block(tint,l,r,b,t,back,front,finish=stoneFinish){
    box(tint,(l+r)*scale/2,y+(b+t)/2,(back+front)/2,(r-l)*scale,t-b,front-back,0,finish)
  }
  function light(l,r,b,t,z,tint,frameDepth=.12){
    const x=(l+r)*scale/2, h=y+(b+t)/2, w=(r-l)*scale
    registerPane(x,h,z,w,t-b)
    part('plane',tint,x,h,z,w,t-b,1,0,softwareSchool.framed)
    part('casement',metal,x,h,z+.035,w,t-b,frameDepth,0,casing)
  }
  function band(b,t,front,tint=limestone){
    block(tint,-35.5,35.5,b,t,.015,front)
  }

  // Two rusticated levels. Stagger the narrow joints and carry the stone
  // below the slab so that it meets the changing grade along the wall.
  const plinthBottom=-2.6, plinthTop=base-.16, rows=16, stoneWidth=2.38
  band(plinthBottom,plinthTop,.25,0x98968e)
  for(let row=0;row<rows;row++){
    const b=plinthBottom+(plinthTop-plinthBottom)*row/rows
    const t=plinthBottom+(plinthTop-plinthBottom)*(row+1)/rows
    for(let l=-35.5-(row%2)*stoneWidth/2, i=0;l<35.5;l+=stoneWidth,i++){
      const left=Math.max(-35.5,l+.012), right=Math.min(35.5,l+stoneWidth-.012)
      block(ashlar[(row*3+i*7)%ashlar.length],left,right,b+.01,t-.01,.24,.34)
    }
  }
  band(4.22,4.36,.435,0xb5afa3)
  band(base-.23,base-.1,.53,stoneShadow)
  band(base-.1,base+.18,.72,edge)
  band(base+.18,base+.3,.58,limestone)

  // The window openings sit inside the long stone strips between brick piers.
  const bays=[...officeBays.slice(0,5),archBay,...officeBays.slice(5)]
  let pierStart=-35.5
  for(const [l,r] of [...bays,[35.5,35.5]]){
    block(0xbd795e,pierStart,l,base+.3,attic-.23,.018,.49,masonry)
    pierStart=r
  }
  for(const [bay,[l,r]] of officeBays.entries()){
    const w=r-l, a=l+.35, z=r-.35, step=(z-a)/3
    block(0xbdb6aa,l,r,base+.24,attic-.19,.021,.235)
    for(const [left,right] of [[l,a],[z,r]])
      block(limestone,left,right,base+.24,attic-.19,.21,.56)
    for(let col=1;col<3;col++){
      const x=a+col*step
      block(limestone,x-.085,x+.085,base+.24,attic-.19,.22,.51)
    }
    for(let level=2;level<6;level++){
      const bottom=level*storey+.96, top=level*storey+3.69
      block(edge,l-.074,r+.074,bottom-.16,bottom+.008,.2,.623)
      block(limestone,l,r,top+.036,top+.22,.22,.55)
      for(let col=0;col<3;col++){
        const left=a+col*step+.112, right=a+(col+1)*step-.112
        const tint=glassTints[(7*bay+3*level+col)%glassTints.length]
        light(left,right,bottom,top,.36,tint)
        block(metal,left,right,top-.66,top-.605,.377,.435,casing)
        if(col!==1)block(metal,(left+right)/2-.018,(left+right)/2+.018,
          bottom+.025,top-.61,.377,.435,casing)
        block(0xb1a99a,left+.07,right-.07,bottom-.67,bottom-.22,.23,.278)
      }
    }
  }

  // Reuse the reflective glass and half-disc used for software school
  // fanlights. The rectangular light and arch meet on the spring line.
  function archedLight(x,half,bottom,spring,rise,glassZ,front,tint,tracery){
    const rim=tracery?.17:.115, steps=tracery?32:16
    registerPane(x*scale,y+(bottom+spring+rise)/2,glassZ,2*half*scale,spring+rise-bottom)
    part('plane',tint,x*scale,y+(bottom+spring)/2,glassZ,half*2*scale,spring-bottom,1,0,softwareSchool.framed)
    part('schoolFan',tint,x*scale,y+spring,glassZ,half*2*scale,2*rise,1,0,softwareSchool.framed)
    const point=(dx,h,z)=>[(x+dx)*scale,y+h,z]
    const curve=(a,z)=>[point(half*Math.cos(a),spring+rise*Math.sin(a),z),
      point((half+rim)*Math.cos(a),spring+(rise+rim)*Math.sin(a),z)]
    for(let i=0;i<steps;i++){
      const a=i*Math.PI/steps,b=(i+1)*Math.PI/steps
      const [innerA,outerA]=curve(a,front),[innerB,outerB]=curve(b,front)
      const [backA]=curve(a,glassZ),[backB]=curve(b,glassZ)
      quad(i%7===0?limestone:edge,innerA,outerA,outerB,innerB)
      quad(stoneShadow,backA,innerA,innerB,backB)
    }
    for(const s of [-1,1]){
      const inside=x+s*half, outside=inside+s*rim
      block(edge,Math.min(inside,outside),Math.max(inside,outside),bottom,spring,glassZ,front)
      block(metal,inside-.044,inside+.044,bottom,spring,glassZ+.013,glassZ+.065,casing)
    }
    block(edge,x-half-rim-.09,x+half+rim+.09,bottom-.12,bottom+.04,glassZ,front+.068)
    for(const f of (tracery?[-.51,0,.51]:[0])){
      const end=tracery&&f===0?spring:spring+rise*Math.sqrt(1-f*f)
      block(metal,x+half*f-.029,x+half*f+.029,bottom,end,glassZ+.014,glassZ+.067,casing)
    }
    for(let row=1;row<=(tracery?4:2);row++){
      const h=bottom+(spring-bottom)*row/(tracery?4:2)
      block(metal,x-half,x+half,h-.032,h+.032,glassZ+.014,glassZ+.068,casing)
    }
    if(!tracery)return
    // A concentric fan with slim radial bars follows the semicircular head.
    const fanPoint=(a,r)=>point(half*Math.cos(a)*r,spring+rise*Math.sin(a)*r,glassZ+.046)
    for(const r of [.46,.96])for(let i=0;i<steps;i++){
      beam(metal,fanPoint(i*Math.PI/steps,r),fanPoint((i+1)*Math.PI/steps,r),.056,.056)
    }
    for(const a of [Math.PI/4,Math.PI/2,3*Math.PI/4])beam(metal,fanPoint(a,.46),fanPoint(a,.96),.057,.057)
  }

  block(0xbdb6a9,...archBay,base+.28,attic-.23,.022,.24)
  block(stoneShadow,...archBay,24.85,25.45,.22,.48)
  block(edge,archBay[0]-.12,archBay[1]+.12,25.14,25.49,.22,.73)
  archedLight(archX,2.77,9.42,21.46,2.75,.39,.565,0x9eb3b8,true)
  for(const [l,r] of bays){
    const x=(l+r)/2
    light(x-1.33,x+1.33,.53,3.47,.39,0x879994)
    block(edge,x-1.53,x+1.53,.34,.53,.32,.575)
    block(metal,x-.038,x+.038,.54,3.47,.413,.47,casing)
    archedLight(x,1.33,4.62,6.55,.66,.39,.55,0xa1ada9,false)
  }
  // Small attic windows and dentils below the stepped eave.
  band(attic-.23,attic+.04,.66,edge)
  band(attic+.04,attic+.25,.5,stoneShadow)
  band(attic+.25,roofline-.53,.32,limestone)
  for(const [bay,[l,r]] of bays.entries()){
    const count=r-l>8?4:3, pitch=(r-l-.18)/count
    for(let col=0;col<count;col++){
      const x=l+.09+(col+.5)*pitch, half=Math.min(.42,pitch*.29)
      block(edge,x-half-.17,x+half+.17,attic+.59,roofline-.84,.31,.51)
      light(x-half,x+half,attic+.81,roofline-1.06,.527,glassTints[(bay+col)%glassTints.length],.088)
      block(limestone,x-half-.19,x+half+.19,attic+.58,attic+.71,.42,.64)
    }
  }
  band(roofline-.94,roofline-.76,.55,edge)
  band(roofline-.76,roofline-.56,.52,stoneShadow)
  for(let x=-35.1;x<=35.1;x+=.58)block(limestone,x-.08,x+.08,roofline-.765,roofline-.565,.49,.6)
  band(roofline-.56,roofline-.37,.675,edge)
  band(roofline-.37,roofline-.16,.75,limestone)
  band(roofline-.16,roofline,.82,edge)
}
