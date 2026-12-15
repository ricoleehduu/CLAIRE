const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const tiles=all('.case-tile'),tabs=all('[data-scan]'),dialog=q('#single-scan');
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
const box=q('.wipes'),pause=q('#motion');
let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,visible=false,time=0,last=0,raf;
function setup(c,j){
 c.width=c.height=370;
 const g=c.getContext('webgl',{alpha:false,preserveDrawingBuffer:true});
 if(!g)throw Error('WebGL unavailable');
 const p=g.createProgram();
 function shader(type,src){const s=g.createShader(type);g.shaderSource(s,src);g.compileShader(s);g.attachShader(p,s)}
 shader(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 uv;void main(){uv=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}');
 shader(g.FRAGMENT_SHADER,'precision mediump float;varying vec2 uv;uniform sampler2D raw,restored;uniform float split;void main(){gl_FragColor=abs(uv.x-split)<.003?vec4(.48,.84,1.,1.):(uv.x<split?texture2D(restored,uv):texture2D(raw,uv));}');
 g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error('Shader');g.useProgram(p);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
 const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
 const textures=['raw','restored'].map((name,i)=>{g.uniform1i(g.getUniformLocation(p,name),i);return g.createTexture()});
 const loc=g.getUniformLocation(p,'split');
 return {load(){textures.forEach((tex,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,tex);for(const param of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,param,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,tiles[selected*4+(i?j+1:0)].querySelector('img'))})},draw(x){g.uniform1f(loc,x);g.drawArrays(g.TRIANGLES,0,3)}};
}
try{
 await Promise.all(tiles.map(t=>t.querySelector('img').decode()));
 const views=all('.wipes canvas').map(setup);
 function render(){views.forEach(v=>v.draw(.5-.54*Math.cos(time/1150)))}
 function tick(now){if(last)time+=now-last;last=now;render();raf=requestAnimationFrame(tick)}
 function sync(){cancelAnimationFrame(raf);last=0;pause.textContent=playing?'Pause comparisons':'Play comparisons';if(visible&&playing&&!document.hidden)raf=requestAnimationFrame(tick)}
 refresh=()=>{time=playing?700:1806;views.forEach(v=>v.load());render()};refresh();sync();
 pause.onclick=()=>{playing=!playing;sync()};
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(box);
 document.addEventListener('visibilitychange',sync);
}catch{box.hidden=true}
