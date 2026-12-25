// Read the actual offline scene, including the arched windows and the railings.
// Pass a temporary output path. Playwright is only needed for re-baking.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path'),fs=require('node:fs')

async function exportHall(target){
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
  try{
    const page=await browser.newPage({offline:true,viewport:{width:480,height:320}})
    page.on('pageerror',e=>console.error(e))
    await page.addInitScript(()=>localStorage.setItem('ynu.quality','eco'))
    await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
    await page.waitForFunction(()=>window.ready)
    const info=await page.evaluate(()=>{
      hallModel.build()
      return {stamp:hallModel.stamp,angle:eastAngle,layers:hallModel.solids.length+1,count:hallModel.groups.length+1}
    })
    const meshes=[]
    for(let i=0;i<info.count;i++){
      const mesh=await page.evaluate(i=>{
        const {solids,groups,arches}=hallModel
        const list=[...solids,null,...groups.filter(g=>!g.fine)]
        const g=list[i],m=g?g.fine||g.mesh:arches
        const src=m.material
        if(src.transparent)return null
        const name=new Map([[gymBrick,'Brick'],[gymRoof,'Roof'],[gymTrim,'Trim'],
          [gymGlass,'Glass'],[lightMat,'Lights'],[stoneFinish,'Stone'],[matte,'Structure']]).get(g?.material)||'Arches'
        const encode=array=>{
          const bytes=new Uint8Array(array.buffer,array.byteOffset,array.byteLength)
          let binary=''
          for(let k=0;k<bytes.length;k+=16384)binary+=String.fromCharCode(...bytes.subarray(k,k+16384))
          return btoa(binary)
        }
        const geo=m.geometry,{position,normal,color}=geo.attributes
        return {name,roughness:src.roughness??.85,metallic:src.metalness??0,tint:src.color.toArray(),
          position:encode(position.array),normal:encode(normal.array),color:color&&encode(color.array),
          index:geo.index&&encode(new Uint32Array(geo.index.array)),
          matrices:m.isInstancedMesh&&encode(m.instanceMatrix.array),
          colors:m.isInstancedMesh&&encode(m.instanceColor.array)}
      },i)
      if(mesh)meshes.push(mesh)
    }
    // Preserve the canvas lettering and use a repeating, staggered masonry
    // texture in viewers which cannot run the campus GLSL shaders.
    const extras=await page.evaluate(()=>{
      const png=canvas=>canvas.toDataURL('image/png').split(',')[1]
      const signs=hallModel.signs.map(m=>{
        m.updateMatrixWorld()
        const geo=m.geometry.clone().applyMatrix4(m.matrixWorld)
        return {name:'Lettering',roughness:.88,metallic:0,tint:m.material.color.toArray(),
          positions:Array.from(geo.attributes.position.array),normals:Array.from(geo.attributes.normal.array),
          indices:Array.from(geo.index.array),uv:Array.from(geo.attributes.uv.array),image:png(m.material.map.image)}
      })
      const canvas=document.createElement('canvas')
      canvas.width=1024;canvas.height=1024
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='#9ab0b9';ctx.fillRect(0,0,1024,1024)
      for(let y=0;y<32;y++)for(let x=0;x<16;x++){
        const n=(37*x+29*y+31*x*y)%27
        ctx.fillStyle='rgb('+(229+n)+','+(225+n)+','+(220+n)+')'
        const u=64*x+(y%2)*32
        ctx.fillRect(u+1.4,32*y+1.35,61.2,29.3)
        if(u>960)ctx.fillRect(u-1024+1.4,32*y+1.35,61.2,29.3)
      }
      return {signs,brick:png(canvas)}
    })
    meshes.find(m=>m.name==='Brick').image=extras.brick
    meshes.push(...extras.signs)
    console.log(info,meshes.map(m=>m.name))
    fs.writeFileSync(target,JSON.stringify({...info,meshes}))
  }finally{await browser.close()}
}
exportHall(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1})
