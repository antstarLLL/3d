// Generates a real GPU PMREM equirectangular sky environment map from the offline Poly Haven CC0 sky_2k.hdr (512x256 JPEG).
// Enhances reflections & image-based lighting on all MeshStandardMaterials (glass, metal, wet roads, granite, scanned trees).
(()=>{
  function applyEnv(){
    if(typeof scene==='undefined'||typeof renderer==='undefined'||typeof T==='undefined'||typeof envSkySource==='undefined')return
    try{
      const img=new Image()
      img.onload=()=>{
        try{
          const eqTex=new T.Texture(img)
          eqTex.mapping=T.EquirectangularReflectionMapping
          eqTex.colorSpace=T.SRGBColorSpace
          eqTex.needsUpdate=true
          const pmrem=new T.PMREMGenerator(renderer)
          pmrem.compileEquirectangularShader()
          const envRT=pmrem.fromEquirectangular(eqTex)
          scene.environment=envRT.texture
          eqTex.dispose()
          pmrem.dispose()
          if(typeof redraw==='function')redraw()
          window.envPMREMReady=true
        }catch(e){
          console.warn('PMREM 环境贴图初始化跳过:',e)
        }
      }
      img.src=envSkySource
    }catch(e){
      console.warn('PMREM 环境贴图加载跳过:',e)
    }
  }
  if(document.readyState==='complete')setTimeout(applyEnv,300)
  else window.addEventListener('load',()=>setTimeout(applyEnv,300))
})()
