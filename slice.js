import * as T from './vendor/three.module.js';
import {OrbitControls} from './vendor/OrbitControls.js';
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const tiles=all('.case-tile'),tabs=all('[data-scan]'),dialog=q('#single-scan'),stage=q('#slice-stage'),status=q('#slice-status');
let selected=0,refresh=()=>{};
tabs.forEach((b,i)=>b.onclick=()=>{
 selected=i;tabs.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 tiles.forEach((t,j)=>t.hidden=Math.floor(j/4)!==i);refresh();
});
tabs[0].click();
tiles.forEach(t=>t.onclick=()=>{
 const img=t.querySelector('img');dialog.querySelector('img').src=img.src;dialog.querySelector('img').alt=img.alt;dialog.showModal();
});
dialog.querySelector('button').onclick=()=>dialog.close();
async function init(){
 const renderer=new T.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setClearColor(0xeff5fc);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,1,2000);
 const canvas=renderer.domElement;stage.append(canvas);
 const controls=new OrbitControls(cam,canvas);controls.enablePan=false;controls.minDistance=180;controls.maxDistance=1200;
 const draw=()=>renderer.render(scene,cam);
 controls.addEventListener('change',draw);
 const reset=()=>{cam.position.set(300,460,410);controls.update();draw()};
 q('#oblique').onclick=reset;q('#axial').onclick=()=>{cam.position.set(0,0,620);controls.update();draw()};
 new ResizeObserver(()=>{cam.aspect=stage.clientWidth/stage.clientHeight;cam.updateProjectionMatrix();renderer.setSize(stage.clientWidth,stage.clientHeight);draw()}).observe(stage);
 reset();
 const plane=new T.Mesh(new T.PlaneGeometry(370,370),new T.MeshBasicMaterial({side:T.DoubleSide}));
 scene.add(plane);
 const tex=new Map();
 refresh=()=>{
 const img=tiles[selected*4+q('#slice-method').selectedIndex].querySelector('img');
 if(!tex.has(img.src)){const map=new T.TextureLoader().load(img.src,draw);map.colorSpace=T.SRGBColorSpace;tex.set(img.src,map)}
 plane.material.map=tex.get(img.src);plane.material.needsUpdate=true;draw();
 };
 q('#slice-method').onchange=refresh;refresh();
 const [vertices,faces]=await (await fetch('assets/teeth52.json')).json();
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));geo.setIndex(faces);geo.computeVertexNormals();
 const material=new T.MeshStandardMaterial({color:0x5ca6ff,transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false});
 scene.add(new T.Mesh(geo,material),new T.AmbientLight(0xffffff,1.1));
 const key=new T.DirectionalLight(0xffffff,2);key.position.set(2,3,4);scene.add(key);
 q('#tooth-alpha').oninput=e=>{material.opacity=e.target.value/100;draw()};
 status.hidden=true;draw();
}
init().catch(()=>{status.textContent='3D view unavailable. Select a scan above to inspect the slice.'});
