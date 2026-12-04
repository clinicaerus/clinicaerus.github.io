/* HoloMente · visor del cerebro 3D
   Modelo: BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution 4.0 International. */
(function(){
var REGIONS={
 pref:{n:'Corteza prefrontal',c:0x4fd1c5,t:'Giros frontal superior, medio e inferior y orbitario. Planificación, control de impulsos, memoria de trabajo y atención sostenida.'},
 mot:{n:'Giros pre y poscentral',c:0xf6ad55,t:'Corteza motora (precentral) y sensorial (poscentral): movimiento voluntario y sensaciones del cuerpo.'},
 par:{n:'Lóbulo parietal',c:0x9f7aea,t:'Parietal superior, supramarginal y angular. Integra sentidos, orientación espacial y atención al entorno.'},
 tem:{n:'Lóbulo temporal',c:0xf56565,t:'Giros temporales, fusiforme y parahipocampal. Lenguaje, reconocimiento y memoria.'},
 occ:{n:'Lóbulo occipital',c:0x63b3ed,t:'Procesamiento visual.'},
 cer:{n:'Cerebelo',c:0x68d391,t:'Coordinación, equilibrio y aprendizaje de rutinas automáticas.'},
 estriado:{n:'Estriado (caudado y putamen)',c:0xecc94b,t:'Núcleos profundos que reciben dopamina del mesencéfalo. Intervienen en hábitos, motivación y control del movimiento.'},
 limbico:{n:'Hipocampo, amígdala y cingulado',c:0xed64a6,t:'Memoria (hipocampo), emoción y alerta (amígdala) y regulación atencional y emocional (cingulado).'},
 tal:{n:'Tálamo e hipotálamo',c:0xfc8181,t:'El tálamo es la estación de relevo sensorial; el hipotálamo regula sueño, hambre, estrés y hormonas.'},
 tronco:{n:'Tronco del encéfalo',c:0xa0aec0,t:'Mesencéfalo, protuberancia y bulbo: funciones vitales y sueño.'}};
var CORTEX=['pref','mot','par','tem','occ'];
function loadScript(src){return new Promise(function(res,rej){
 var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=function(){rej(new Error('script '+src));};document.head.appendChild(s);});}
var libs=null,dataP=null;
function ensureLibs(){
 if(!libs)libs=(window.THREE?Promise.resolve():loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'))
  .then(function(){return window.THREE.OrbitControls?0:loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js');});
 return libs;}
function ensureData(){if(!dataP)dataP=fetch('cerebro3d/brain.json').then(function(r){if(!r.ok)throw new Error('brain.json');return r.json();});return dataP;}
function b64(s,T){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer);}
function load(){return Promise.all([ensureLibs(),ensureData()]).then(function(r){return{data:r[1]};});}
function mount(el,opts,pack){
 opts=opts||{};var THREE=window.THREE,data=pack.data;
 var W=el.clientWidth||320,H=el.clientHeight||320;
 var sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,W/H,.1,50);cam.position.set(3.2,1.1,1.4);
 var rd=new THREE.WebGLRenderer({antialias:true,alpha:true});rd.setSize(W,H);rd.setPixelRatio(Math.min(window.devicePixelRatio||1,2));el.appendChild(rd.domElement);
 rd.domElement.style.touchAction='none';
 sc.add(new THREE.AmbientLight(0xffffff,.7));var dl=new THREE.DirectionalLight(0xffffff,.8);dl.position.set(3,4,5);sc.add(dl);
 var groups={},all=[],geoms=[],mats=[];
 Object.keys(data).forEach(function(k){var grp=new THREE.Group();groups[k]=grp;
  data[k].forEach(function(m){var g=new THREE.BufferGeometry();var q=b64(m.v,Int16Array),p=new Float32Array(q.length);
   for(var i=0;i<q.length;i++)p[i]=q[i]/10000;
   g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(new THREE.BufferAttribute(b64(m.f,Uint16Array),1));g.computeVertexNormals();
   var mat=new THREE.MeshStandardMaterial({color:0xd9a5a5,roughness:.75,transparent:true,side:THREE.DoubleSide});
   var ms=new THREE.Mesh(g,mat);ms.userData.k=k;grp.add(ms);all.push(ms);geoms.push(g);mats.push(mat);});
  sc.add(grp);});
 var sel=null,op=1,hi=opts.highlight||[],tint={};
 function muted(k){return CORTEX.indexOf(k)>=0?0xd9a5a5:(k==='cer'?0xb8a0a0:0x9aa8bb);}
 function paint(){Object.keys(groups).forEach(function(k){groups[k].children.forEach(function(m){
  var on=sel===k||hi.indexOf(k)>=0;
  var t=tint[k];if(t!==undefined){m.material.color.set(t);m.material.emissive.set(t);m.material.emissiveIntensity=(sel===k)?.5:.22;}else{m.material.color.set(on?REGIONS[k].c:muted(k));m.material.emissive.set(on?REGIONS[k].c:0x000000);m.material.emissiveIntensity=on?.18:0;}
  m.material.opacity=(on||(t!==undefined&&sel===k))?1:(CORTEX.indexOf(k)>=0?op:1);m.material.depthWrite=m.material.opacity>.95;});});}
 var ray=new THREE.Raycaster(),mv=new THREE.Vector2(),moved=0;
 var ctl=new THREE.OrbitControls(cam,rd.domElement);ctl.enablePan=false;ctl.minDistance=2;ctl.maxDistance=7;ctl.addEventListener('change',function(){moved=1;});
 rd.domElement.addEventListener('pointerdown',function(){moved=0;});
 rd.domElement.addEventListener('pointerup',function(e){if(moved)return;var r=rd.domElement.getBoundingClientRect();
  mv.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mv,cam);
  var vis=all.filter(function(x){return x.material.opacity>.3;});var h=ray.intersectObjects(vis)[0];
  if(h){sel=h.object.userData.k;paint();if(opts.onPick)opts.onPick(sel);}});
 var raf=0,dead=false;function loop(){if(dead)return;raf=requestAnimationFrame(loop);ctl.update();rd.render(sc,cam);}
 var ro=null;if(window.ResizeObserver){ro=new ResizeObserver(function(){var w=el.clientWidth,h=el.clientHeight;if(w&&h){rd.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();}});ro.observe(el);}
 paint();loop();
 return{
  setHighlight:function(a){hi=a||[];paint();},
  setTint:function(o){tint=o||{};paint();},
  setSelected:function(k){sel=k;paint();},
  setOpacity:function(v){op=v;paint();},
  destroy:function(){dead=true;cancelAnimationFrame(raf);if(ro)ro.disconnect();ctl.dispose();geoms.forEach(function(g){g.dispose();});mats.forEach(function(m){m.dispose();});rd.dispose();if(rd.domElement.parentNode)rd.domElement.parentNode.removeChild(rd.domElement);}};
}
window.HM3D={REGIONS:REGIONS,CORTEX:CORTEX,load:load,mount:function(el,opts){return load().then(function(p){return mount(el,opts,p);});}};
})();
