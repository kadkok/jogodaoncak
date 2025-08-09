export async function initGameWithDeps({ THREE, OrbitControls, RoomEnvironment, WebGPURenderer }){
  const toast=(m)=>{ let t=document.getElementById('toast'); t.textContent=m; t.style.opacity=1; clearTimeout(t._to); t._to=setTimeout(()=>t.style.opacity=0, 1600); };
  // Renderer with safe fallback
  const canvasSize={ w:innerWidth, h:innerHeight };
  let renderer;
  if (WebGPURenderer && 'gpu' in navigator) {
    try { renderer = new WebGPURenderer({ antialias:true, alpha:false }); } catch(e){ /* ignore */ }
  }
  if (!renderer){
    renderer = new THREE.WebGLRenderer({ antialias:true, powerPreference:'high-performance' });
  }
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(55, canvasSize.w/canvasSize.h, .1, 200);
  camera.position.set(7,10,14);
  document.body.appendChild(renderer.domElement);
  const controls=new OrbitControls(camera, renderer.domElement);
  controls.enableDamping=true; controls.target.set(2,0,2.2);
  const pmrem=new THREE.PMREMGenerator(renderer); scene.environment=pmrem.fromScene(new RoomEnvironment(renderer), .05).texture;
  renderer.setSize(canvasSize.w, canvasSize.h, false); renderer.setAnimationLoop(()=>{ controls.update(); renderer.render(scene,camera); });

  // Minimal board so we can verify rendering works
  scene.add(new THREE.HemisphereLight(0xffffff,0x080808,.7));
  const base=new THREE.Mesh(new THREE.BoxGeometry(9.2,.4,11.2), new THREE.MeshStandardMaterial({ color:0x1a1a1a, roughness:.7 }));
  base.position.set(2,-.2,2.4); scene.add(base);
  const dotGeo=new THREE.SphereGeometry(.07,16,12); const dotMat=new THREE.MeshStandardMaterial({ color:0xaaaaaa, metalness:.2, roughness:.5 });
  for(let z=0;z<5;z++) for(let x=0;x<5;x++){ const d=new THREE.Mesh(dotGeo,dotMat); d.position.set(x,.06,z); scene.add(d); }
  toast(WebGPURenderer? 'OK: WebGPU disponível (ou fallback aplicado).' : 'OK: WebGL em uso (WebGPU indisponível)');
}
