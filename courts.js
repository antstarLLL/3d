// Roof edges traced in campus metres. Keep the source parcels intact so the
// building mesh, map and walking checks can all use the same smaller rings.
const campusCourts=(()=>{
  const outlines=new Map([
    ['信息学院',[[[35,-422],[-5,-407],[-20,-421],[-36,-463],[-38,-488],[21,-515],[28,-497],[-22,-479],[-16,-470],[0,-428],[30,-438]]]],
    ['建筑与规划学院',[[[-65,-404],[-87,-396],[-108,-443],[-145,-432],[-154,-453],[-110,-468],[-86,-449]]]],
    ['农学院',[
      [[-171,-348],[-200,-350],[-200,-414],[-173,-413]],
      [[-215,-355],[-254,-357],[-254,-366],[-269,-368],[-267,-410],[-246,-410],[-247,-375],[-215,-374]],
      [[-187,-421],[-254,-422],[-254,-442],[-190,-441]]
    ]]
  ])
  // The two seams of the chemistry connector bound the covered drive.
  const chemistry='化学科学与工程学院'
  const parcel=campusBlocks.find(([name])=>name===chemistry)[2]
  const westWing=parcel.slice(9,19).map(([x,z])=>[x-1.4,z])
  outlines.set(chemistry,[westWing,parcel.slice(19).concat(parcel.slice(0,9))])
  const interpolate=([x,z],[u,v],t)=>[mix(x,u,t),mix(z,v,t)]
  const walks=[
    [[64,-447],[42,-450],[24,-454],[7,-451],[-7.9,-449]],
    [[-206,-333],[-207,-359],[-207,-385],[-220,-393],[-232,-393],[-246.4,-392]],
    [[-211,-389],[-208,-407],[-204,-417],[-188,-417],[-181,-425],[-178,-459]],
    [[-255,-460],[-263,-432],[-261,-416],[-240,-415],[-232,-393]],
    [[-108,-358],[-115,-390],[-120,-414],[-125,-437.8]]
  ]
  // Each row starts with the two tips of the wings, then the two back
  // corners in perimeter order and the approach on the nearest lane.
  const dorms=[
    ['楸苑1幢',[-230,-699],[-290,-697],[-296,-744],[-225,-742],[-263,-683]],
    ['楸苑2幢',[-327,-652],[-255,-652],[-262,-600],[-323,-600],[-291,-677]],
    ['楸苑3幢',[-313,-684],[-372,-677],[-379,-721],[-319,-727],[-341,-663]],
    ['楸苑4幢',[-408,-630],[-349,-637],[-344,-585],[-404,-581],[-378,-656]],
    ['梓苑1幢',[766,-7],[710,-15],[716,-71],[775,-62],[737,5]],
    ['梓苑2栋',[706,27],[765,35],[757,90],[699,82],[737,8]],
    ['梓苑3幢',[659,-20],[596,-17],[596,-75],[655,-77],[627,-11]],
    ['梓苑4幢',[599,8],[657,17],[651,71],[592,63],[627,-7]],
    ['桦苑2幢',[492,-560],[509,-505],[439,-491],[431,-543],[518,-537]],
    ['桦苑3幢',[657,-568],[674,-508],[614,-493],[599,-552],[687,-545]],
    ['桦苑4幢',[635,-651],[652,-589],[593,-572],[575,-637],[664,-626]],
    ['楠苑3幢',[-19,-786],[-63,-767],[-90,-836],[-48,-850],[-31,-757]],
    ['楠苑4幢',[-49,-733],[2,-752],[23,-697],[-24,-676],[-31,-754]],
    ['楠苑5幢',[-121,-701],[-76,-720],[-55,-657],[-96,-638],[-105,-721]]
  ]
  const entries=[]
  for(const [name,a,b,c,d,lane] of dorms){
    const at=(u,v)=>interpolate(interpolate(a,d,v),interpolate(b,c,v),u)
    outlines.set(name,[[a,at(.3,0),at(.3,.8),at(.7,.8),at(.7,0),b,c,d]])
    walks.push([lane,at(.5,0),at(.5,.42),at(.5,.799)])
    entries.push([name,at(.5,.8),at(.3,.8)])
  }
  function gallery(){
    const [x,z]=interpolate(parcel[8],parcel[19],.5)
    const [u,v]=interpolate(westWing[0],westWing.at(-1),.5)
    const y=max(ground(x,z),ground(u,v))+5,w=hypot(u-x,v-z)+.55
    frame((x+u)/2,(z+v)/2,Math.atan2(v-z,x-u),()=>{
      box(coping,0,y,0,w,.52,5.95)
      box(glassBlue,0,y+1.96,0,w,3.42,5.38)
      box(plaster,0,y+3.85,0,w,.4,5.92)
      for(let j=-2;j<=2;j++)box(iron,j*2,y+1.96,0,.13,3.56,5.51)
    })
  }
  function entry(name,[x,z],[u,v]){
    // The point on the left edge defines the tangent of the rear wall.
    const y=ground(x,z)
    frame(x,z,Math.atan2(z-v,u-x),()=>{
      box(iron,0,y+1.33,0,5.1,3.24,.43)
      for(const s of sides){
        box(glassBlue,s*1.14,y+1.38,.21,2.16,2.86,.16)
        box(ivory,s*.24,y+1.25,.34,.058,.76,.09)
        box(coping,s*2.76,y+1.45,.12,.5,4.3,.76)
      }
      box(iron,0,y+3.02,1.27,6.28,.19,2.86)
      box(ivory,0,y+2.91,1.77,3.8,.05,.16,0,lightMat)
      box(plaster,0,y+3.67,.09,6.08,.98,.41)
      sign(name,0,y+3.66,.32,4.55,.72,'#65462f','serif',512)
    })
  }
  function build(){
    gallery()
    for(const args of entries)entry(...args)
    entry('信息学院',[-8,-449],[-16,-470])
    entry('农学院',[-246.5,-392],[-246,-410])
    entry('建筑与规划学院',[-125,-438],[-108,-443])
  }
  function landscape(bench){
    // The open side of each residence faces its pedestrian approach.
    for(const [,a,b,c,d] of dorms){
      for(const s of sides){
        const t=.5+s*.113
        const [x,z]=interpolate(interpolate(a,b,t),interpolate(d,c,t),.34)
        tree(x,z,7.4,s>0?'elm':'cherry')
        hedge(x,soilHeight(x,z),z,1.45)
      }
    }
    for(const [x,z,h] of [[8,-439,8],[19,-441,10],[31,-443,8],[41,-435,10],
      [4,-467,10],[18,-479,9],[32,-469,11],[42,-480,9],[-9,-472,7],
      [-220,-382,7],[-234,-384,8],[-223,-406,7],[-239,-404,6],[-110,-414,9],[-132,-402,8]]){
      tree(x,z,h,h===8?'cherry':'elm')
      for(let i=-2;i<=2;i++){
        const u=x+i*1.31,v=z+sin(i)*1.14
        hedge(u,soilHeight(u,v),v,1.1+.21*cos(i))
      }
    }
    for(const [x,z,a] of [[9,-447,PI+.17],[24,-458,0],[32,-449,PI],[-227,-389,PI],[-237,-397,0]]){
      const y=ground(x,z)
      box(granite,x,y-.39,z,3.5,.84,1.73,a,stoneFinish)
      bench(x,z,y+.03,a)
      const u=x+2.34*cos(a),v=z-2.34*sin(a)
      lamp(u,ground(u,v),v)
    }
  }
  return {outlines,walks,build,landscape}
})()
