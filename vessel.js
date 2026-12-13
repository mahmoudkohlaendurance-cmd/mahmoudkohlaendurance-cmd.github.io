(() => {
"use strict";
function buildModel(){
 const T=THREE, el=document.querySelector('#viewport'),scene=new T.Scene(), group=new T.Group();
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));el.append(renderer.domElement);scene.add(group);
 const cam=new T.OrthographicCamera(-4,4,3,-3,.1,100);cam.position.set(0,0,12);
 const pi=Math.PI,metal=new T.MeshStandardMaterial({metalness:.62,roughness:.32}),trim=metal.clone(),dark=metal.clone(),accent=metal.clone();
 // A procedural reflection map keeps the model independent of image services.
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
 const ctx=canvas.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,256);
 ['#8093a4','#fefefe','#ffffff','#374854','#d3e2ee','#35434a','#202a31','#a0b1ba','#e5eef2'].forEach((c,i)=>gradient.addColorStop(i/8,c));
 ctx.fillStyle=gradient;ctx.fillRect(0,0,512,256);
 const env=new T.CanvasTexture(canvas);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;scene.environment=env;
 scene.add(new T.HemisphereLight(0xf0fbff,0x718999,1.65));
 for(const [x,y,z,k] of [[-4,6,3,2.4],[4,3,-5,3],[1,-1,5,.5]]){
 const l=new T.DirectionalLight(0xffffff,k);l.position.set(x,y,z);scene.add(l)}
 function add(g,m,x,y,z,axis='y'){
 const obj=new T.Mesh(g,m);obj.position.set(x,y,z);
 if(axis==='x')obj.rotation.z=pi/2;if(axis==='z')obj.rotation.x=pi/2;
 group.add(obj);return obj}
 const cyl=(r,h,m,x,y,z,a,n=48)=>add(new T.CylinderGeometry(r,r,h,n),m,x,y,z,a);
 const box=(a,b,c,m,x,y,z)=>add(new T.BoxGeometry(a,b,c),m,x,y,z);
 cyl(1,4.65,metal,0,0,0,'x',80);
 for(const side of [-1,1]){
 const cap=add(new T.SphereGeometry(1,48,28),metal,side*2.325,0,0);cap.scale.x=.58;
 cyl(1.014,.036,trim,side*2.32,0,0,'x');
 const x=1.57*side;
 cyl(1.012,.19,trim,x,0,0,'x');
 box(.26,.67,1.46,dark,x,-.995,0);box(.56,.1,1.84,trim,x,-1.36,0);
 for(const dz of [-.63,0,.63])box(.44,.53,.075,trim,x,-1.07,dz);
 for(const dz of [-.79,.79])for(const dx of [-.19,.19])cyl(.044,.05,dark,x+dx,-1.29,dz,'y',6)
 }
 // Decorative geometry only. No model dimensions feed the calculators.
 function port(x,r,a,h){
 const top=a==='y', place=(rad,len,mat,d)=>cyl(rad,len,mat,x,top?d:0,top?0:d,a);
 place(r*1.28,.07,trim,.98);place(r,h+.2,metal,.86+h/2);
 place(r*1.52,.09,trim,1+h);place(r*1.38,.026,dark,1.06+h);place(r*1.52,.074,accent,1.107+h);
 place(r*.98,.018,dark,1.15+h);place(r*.86,.022,trim,1.153+h);
 for(let i=0;i<12;i++){
 const t=i*pi/6,u=Math.sin(t)*r*1.26,v=Math.cos(t)*r*1.26;
 cyl(.032,.26,dark,x+u,top?1.06+h:v,top?v:1.06+h,a,6);
 cyl(.043,.042,metal,x+u,top?1.17+h:v,top?v:1.17+h,a,6)}
 }
 port(-1.66,.205,'y',.32);port(1.45,.29,'y',.29);port(.26,.39,'z',.21);
 for(let x of [-.82,.92])cyl(1.004,.018,trim,x,0,0,'x');
 // Schematic surface indication on the shell. No measured flaw or computed stresses.
 const flaw = new T.Group();
 const marker = new T.MeshBasicMaterial({color:0x982c15});
 const halo = new T.MeshBasicMaterial({color:0xffbf66});
 const points = [[-.93,.07],[-.88,.15],[-.895,.19],[-.8,.26],[-.76,.34]]
   .map(([x,y])=>new T.Vector3(x,y,Math.sqrt(1.016**2-y*y)));
 const path = new T.CatmullRomCurve3(points);
 flaw.add(new T.Mesh(new T.TubeGeometry(path,32,.025,8,false),marker));
 const ring = new T.Mesh(new T.TorusGeometry(.32,.017,8,64),halo);
 ring.position.set(-.84,.2,1.035);
 ring.rotation.x=-.2;
 flaw.add(ring);
 group.add(flaw);
 flaw.visible=false;
 const vessel=new T.Group();
 vessel.add(...group.children.slice());
 group.add(vessel);
 const models=[vessel];
 let active=0;
 let angle=.48,tilt=.28,mesh=false;
 // Render only when the view, container or material changes.
 function draw(){
 group.rotation.set(tilt,angle,0,'XYZ');
 if (!el.clientWidth || !el.clientHeight) return;
 const w=el.clientWidth,h=el.clientHeight,s=Math.max(3.5,(2.12+1.22*Math.abs(Math.sin(tilt)*Math.sin(angle)))*w/h);
 cam.left=-s;cam.right=s;cam.top=s*h/w;cam.bottom=-cam.top;cam.updateProjectionMatrix();
 renderer.render(scene,cam)}
 function resize(){if(!el.clientWidth || !el.clientHeight)return;renderer.setSize(el.clientWidth,el.clientHeight);draw()}
 new ResizeObserver(resize).observe(el);
 function color(){
 if(active) models[active].traverse(obj=>{
   if(obj.isMesh) obj.material.wireframe=mesh || !!obj.userData.lattice;
 });
 const palette=[0xe3e3dc,0x657e80,0x13434a,0xc56632];
 [metal,trim,dark,accent].forEach((m,i)=>{m.color.setHex(palette[i]);m.wireframe=mesh});draw()}
 function reset() {
   flaw.visible = false;
   mesh = false;
   angle = -Math.PI / 4;
   tilt = Math.atan(1 / Math.sqrt(2));
   color();
 }
 let prev;
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);prev=[e.clientX,e.clientY]};
 el.onlostpointercapture=()=>prev=null;
 function rotate(dx,dy){document.querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-pressed","false"));angle+=dx;tilt=Math.max(-1.25,Math.min(1.25,tilt+dy));draw()}
 el.onpointermove=e=>{if(!prev)return;rotate((e.clientX-prev[0])*.01,(e.clientY-prev[1])*.01);prev=[e.clientX,e.clientY]};
 el.onkeydown=e=>{const d={ArrowUp:[0,-.1],ArrowDown:[0,.1],ArrowLeft:[-.14,0],ArrowRight:[.14,0]}[e.key];if(d){e.preventDefault();rotate(...d)}};
 resize();
 return {
   choose(id) {
     if(!models[id]){
       models[id]=equipmentDrawing(T,id);
       group.add(models[id]);
     }
     models[active].visible=false;
     active=id;
     models[id].visible=true;
   },
   indicate(on) {
     flaw.visible = on;
     if (on) {angle = 0; tilt = 0;}
     draw();
   },
   view(v) {
     angle = v === "front" ? 0 : v === "end" ? pi / 2 : -pi / 4;
     tilt = v === "iso" ? Math.atan(1 / Math.sqrt(2)) : 0;
     draw();
   },
   reset,
   toggle() {
     mesh = !mesh;
     color();
     return mesh;
   }
 };
}

const equipment=document.getElementById("equipment");
const title=document.querySelector('[data-i18n="vessel_title"]');
const related=document.getElementById("related");
const caseIds=[1,0,3,5,4,8];
const viewport = document.getElementById("viewport");
const controls = document.querySelector(".vessel figcaption");
const fallback = viewport.querySelector("img");
const flawButton = document.getElementById("vesselFlaw");
const note = document.querySelector('[data-i18n="vessel_note"]');
const wire = document.getElementById("vesselMesh");
const views = document.querySelectorAll(".vessel [data-view]");
const portal = window.MKPortal;
function markView(name) {
  views.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.view === name)));
}
function translate() {
  if (controls.hidden) return;
  equipment.setAttribute("aria-label",portal.t("choose_model"));
  const showing = flawButton.getAttribute("aria-pressed") === "true";
  note.textContent = portal.t(showing ? "flaw_note" : "vessel_note");
  flawButton.textContent = portal.t(showing ? "flaw_off" : "flaw_on");
  viewport.setAttribute("aria-label", portal.t("model"+equipment.value)+" · "+portal.t("vessel_aria"));
  wire.textContent = portal.t(wire.getAttribute("aria-pressed") === "true" ? "vessel_solid" : "vessel_wire");
}
function showDrawing() {
  if (portal) note.textContent = portal.t("vessel_note");
  equipment.hidden=true;
  title.hidden=false;
  fallback.hidden = false;
  controls.hidden = true;
  viewport.removeAttribute("tabindex");
  viewport.removeAttribute("aria-label");
  const canvas = viewport.querySelector("canvas");
  if (canvas) canvas.hidden = true;
}
try {
  const model = buildModel();
  viewport.querySelector("canvas").addEventListener("webglcontextlost", showDrawing);
  viewport.tabIndex = 0;
  title.hidden=true;
  equipment.value="0";
  equipment.hidden=false;
  equipment.onchange=()=>{
    const id=Number(equipment.value);
    model.choose(id);
    flawButton.hidden=id!==0;
    reset();
  };
  related.onclick=()=>{
    const target=document.querySelector('[aria-controls="study'+caseIds[equipment.value]+'"]');
    target.click();
    target.focus({preventScroll:true});
  };
  controls.hidden = false;
  fallback.hidden = true;
  function reset() {
    model.reset();
    flawButton.setAttribute("aria-pressed","false");
    markView("iso");
    wire.setAttribute("aria-pressed","false");
    translate();
  }
  views.forEach(button => button.onclick = () => {
    model.view(button.dataset.view);
    markView(button.dataset.view);
  });
  flawButton.onclick = () => {
    const on = flawButton.getAttribute("aria-pressed") !== "true";
    model.indicate(on);
    if (on) markView("front");
    flawButton.setAttribute("aria-pressed", String(on));
    translate();
  };
  wire.onclick = () => {
    wire.setAttribute("aria-pressed", String(model.toggle()));
    translate();
  };
  document.getElementById("vesselReset").onclick = reset;
  portal.onLangChange(translate);
  reset();
} catch (error) {
  showDrawing();
  console.warn("Using the static vessel drawing.", error.message);
}
})();
