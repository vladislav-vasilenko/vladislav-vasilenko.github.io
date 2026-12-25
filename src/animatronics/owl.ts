import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { step } from './dynamics';

const pi=Math.PI;
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
const TAU=2*pi;
type Point=[number,number,number];

// Build a repeatable, layered iris in polar coordinates. The pupil and cornea rotate together.
function irisTexture(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=canvas.getContext('2d')!;
  c.translate(256,256);
  const g=c.createRadialGradient(0,0,0,0,0,255);
  for(const [t,col] of [[0,'#030508'],[.39,'#070608'],[.4,'#ffb445'],[.48,'#ec6614'],[.7,'#ff9b23'],[.89,'#ffb339'],[.96,'#833104'],[1,'#0e0606']] as const)g.addColorStop(t,col);
  c.fillStyle=g;c.fillRect(-256,-256,512,512);
  let seed=501;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<1300;i++){
    c.rotate(random()*TAU);
    c.strokeStyle=random()>.35?'#511804':'#fff79a';
    c.globalAlpha=random()*.72;
    c.lineWidth=.5+random()*3;
    c.beginPath(); c.moveTo(103+random()*75,0);
    c.lineTo(180+random()*74,random()*8);c.stroke();
  }
  c.globalAlpha=1;
  for(let i=0;i<96;i++){
    c.rotate(TAU/96);
    c.fillStyle=i%4?'#381305':'#ffe6a4';
    c.fillRect(221,0,i%4?8:17,2);
  }
  for(const r of [109,121,212,240]){
    c.strokeStyle='#ffcb73';c.lineWidth=1.6;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
  }
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

// Loft a curved metal shell from elliptical cross-sections along its centreline.
type Section=[number,number,number,number,number];
function shell(rows:Section[]){
  const points:number[]=[], indices:number[]=[];
  const sides=24;
  rows.forEach(([x,y,z,w,d],i)=>{
    const a=rows[Math.max(0,i-1)], b=rows[Math.min(rows.length-1,i+1)];
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    for(let j=0;j<sides;j++){
      const u=TAU*j/sides, r=w*Math.cos(u);
      points.push(x-r*Math.sin(angle),y+r*Math.cos(angle),z+Math.sin(u)*d);
      if(i){
        const p=i*sides+j,q=i*sides+(j+1)%sides;
        indices.push(p-sides,q-sides,p,q-sides,q,p);
      }
    }
  });
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  return geo;
}

// Batch fixed machined parts by finish. Each moving assembly retains its own pivot.
function batch(group:T.Group) {
  const sets=new Map<T.Material,T.BufferGeometry[]>();
  for (const child of [...group.children]){
    if(!(child instanceof T.Mesh)) continue;
    child.updateMatrix();
    const geometry=child.geometry.index?child.geometry.toNonIndexed():child.geometry;
    geometry.applyMatrix4(child.matrix);
    geometry.deleteAttribute('uv');
    if(!sets.has(child.material))sets.set(child.material,[]);
    sets.get(child.material)!.push(geometry);
    group.remove(child);
  }
  sets.forEach((items,material)=>group.add(new T.Mesh(mergeGeometries(items),material)));
}

function assemble(){
  const head=new T.Group(), base=new T.Group();
  const metal=(color:number,roughness=.34,metalness=.86)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
  const black=metal(0x15191e,.42), steel=metal(0x62676c), nickel=metal(0xb1b1a7,.27);
  const ivory=metal(0xd3cbb9,.43,.57), bronze=metal(0xb46a32,.4), graphite=metal(0x292f34,.32);
  const amber=new T.MeshBasicMaterial({color:0xff781f,toneMapped:false});
  const iris=new T.MeshBasicMaterial({map:irisTexture(),toneMapped:false});
  const glass=metal(0x090b0f,.19,.3);
  const eyes:T.Group[]=[], lids:T.Mesh[]=[];
  const part=(parent:T.Group,geometry:T.BufferGeometry,material:T.Material,x=0,y=0,z=0)=>{
    const m=new T.Mesh(geometry,material);
    m.position.set(x,y,z);parent.add(m);return m;
  };
  const disc=(p:T.Group,m:T.Material,x:number,y:number,z:number,r:number,d:number,n=64)=>{
    const obj=part(p,new T.CylinderGeometry(r,r,d,n),m,x,y,z);
    obj.rotation.x=pi/2;return obj;
  };
  const rim=(p:T.Group,m:T.Material,x:number,y:number,z:number,r:number,d:number)=>
    part(p,new T.TorusGeometry(r,d,8,80),m,x,y,z);
  const cable=(p:T.Group,m:T.Material,r:number,...pts:Point[])=>
    part(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>v(...a))),20,r,8),m);
  const plate=(m:T.Material,...rows:Section[])=>part(head,shell(rows),m);
  const bolt=(p:T.Group,x:number,y:number,z:number,r:number)=>{
    disc(p,nickel,x,y,z,r,.038,16);
    disc(p,black,x,y,z+.022,r*.53,.012,6);
  };
  part(head,new T.SphereGeometry(1,48,32),black,0,.03,-.08).scale.set(1.7,1.18,1.08);
  part(head,new T.SphereGeometry(1,48,32),graphite,0,.22,-.28).scale.set(1.63,1.08,.96);
  for(const s of [-1,1]){
    const x=s*.86,y=.06;
    // Concentric bearing, brass retaining clips and the recessed optical unit.
    disc(head,graphite,x,y,.43,.87,.52);
    disc(head,black,x,y,.735,.825,.17);
    rim(head,steel,x,y,.73,.848,.04);
    rim(head,bronze,x,y,.812,.783,.034);
    rim(head,black,x,y,.84,.708,.07);
    rim(head,nickel,x,y,.881,.663,.018);
    rim(head,bronze,x,y,.88,.637,.018);
    for(let i=0;i<48;i++){
      const a=i*TAU/48;
      const t=part(head,new T.BoxGeometry(.035,.076,.04),i%4?steel:bronze,x+.763*Math.cos(a),y+.763*Math.sin(a),.826);
      t.rotation.z=a-pi/2;
      if(i%6===0)bolt(head,x+.754*Math.cos(a),y+.754*Math.sin(a),.866,.045);
    }
    const eye=new T.Group();eyes.push(eye);head.add(eye);eye.position.set(x,y,.76);
    part(eye,new T.SphereGeometry(.611,48,32),glass);
    rim(eye,bronze,0,0,.368,.475,.024);
    rim(eye,amber,0,0,.399,.452,.009);
    const cap=new T.SphereGeometry(.615,64,18,0,TAU,0,Math.asin(.446/.615));
    cap.rotateX(pi/2);
    const {position,uv}=cap.attributes;
    for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/.892,.5+position.getY(i)/.892);
    part(eye,cap,iris);
    rim(eye,bronze,0,0,.581,.207,.009);
    part(eye,new T.SphereGeometry(.202,32,20),glass,0,0,.581).scale.z=.234;
    const glint=new T.MeshBasicMaterial({color:0xfff6dd,toneMapped:false});
    part(eye,new T.SphereGeometry(.037,12,8),glint,-.105,.115,.618);
    part(eye,new T.SphereGeometry(.015,12,8),glint,-.039,.078,.632);
    // Upper eyelids pivot around the horizontal axle through each globe.
    const lid=part(head,new T.SphereGeometry(.637,48,24,0,TAU,0,pi/2),graphite,x,y,.76);
    const edge=new T.Mesh(new T.TorusGeometry(.637,.012,8,64),bronze);edge.rotation.x=pi/2;lid.add(edge);
    lids.push(lid);
    // Swept brow and overlapping cheek feathers.
    plate(steel,[.04*s,.39,1,.04,.05],[.45*s,.68,.94,.18,.14],[1.08*s,.96,.78,.28,.21],[1.55*s,1.12,.52,.24,.22],[1.94*s,1.49,.18,.01,.01]);
    plate(ivory,[.035*s,.26,1.075,.008,.01],[.27*s,.57,1.055,.122,.103],[.68*s,.83,.98,.171,.144],[1.08*s,.963,.9,.20,.17],[1.46*s,1.11,.7,.183,.16],[1.75*s,1.32,.48,.088,.09],[1.97*s,1.56,.29,.003,.003]);
    cable(head,bronze,.031,[.18*s,.36,1.11],[.65*s,.648,1.022],[1.15*s,.806,.912],[1.6*s,.98,.64],[1.87*s,1.35,.38]);
    for(let i=0;i<3;i++){
      const f=i*.16;
      plate(i===0?ivory:steel,[1.49*s,(.61-f),.55-f,.07,.07],[1.72*s,(.83-f),.51-f,.113,.1],[1.89*s,(1.13-f),.3-f,.07,.07],[2.015*s,(1.39-f),.13-f,.004,.005]);
    }
    for(let i=0;i<5;i++){
      const k=i*.185;
      plate(i%2?steel:graphite,[(1.61-k)*s,-.06-k,.36,.07,.08],[(1.68-k)*s,-.31-k*.8,.43,.18,.12],[(1.62-k)*s,-.61-k*.7,.32,.15,.1],[(1.48-k)*s,-.94-k*.7,.15,.01,.01]);
    }
    plate(ivory,[1.78*s,.38,.58,.02,.03],[1.755*s,-.067,.68,.09,.11],[1.62*s,-.48,.69,.126,.14],[1.34*s,-.75,.71,.145,.12],[.92*s,-.986,.75,.112,.09],[.39*s,-1.27,.62,.005,.006]);
    plate(steel,[1.71*s,.04,.68,.01,.02],[1.5*s,-.478,.82,.072,.064],[1.22*s,-.702,.84,.092,.1],[.78*s,-.875,.83,.068,.07],[.43*s,-1.117,.74,.003,.003]);
    cable(head,bronze,.038,[1.79*s,.48,.34],[1.85*s,.04,.4],[1.7*s,-.5,.4],[1.38*s,-.87,.43],[.6*s,-1.19,.46]);
    bolt(head,1.36*s,-.76,.829,.047);
    bolt(head,1.31*s,1.025,1.005,.046);
    for(let i=0;i<4;i++){
      const a=i*.085;
      cable(head,steel,.033,[(.06+a)*s,.42,1-a*.28],[(.21+a)*s,.92,.72],[(.26+a)*s,1.197,.15],[(.23+a)*s,1.17,-.37]);
    }
    for(let i=0;i<3;i++){
      cable(base,i===1?bronze:black,.053,[s*(.55+i*.145),-.74,-.08],[s*(.67+i*.11),-1.25,-.01],[s*(.51+i*.12),-1.69,.2],[s*(.8+i*.10),-2.16,.33]);
    }
    cable(base,nickel,.065,[s*.58,-1.02,.37],[s*.27,-1.84,.46]);
    cable(base,graphite,.099,[s*.4,-1.52,.42],[s*.22,-2.06,.53]);
    bolt(base,s*.39,-1.54,.51,.074);
  }
  plate(steel,[0,.51,.96,.02,.05],[0,.14,1.05,.113,.122],[0,-.28,1.053,.233,.22],[0,-.6,1.06,.205,.28],[0,-1.03,1.04,.02,.05]);
  plate(bronze,[0,.18,1.1,.017,.05],[0,-.165,1.169,.128,.145],[0,-.345,1.219,.195,.174],[0,-.56,1.28,.157,.175],[0,-.854,1.29,.072,.11],[0,-1.095,1.15,.003,.004]);
  for(let i=0;i<9;i++){
    const r=.372+.18*Math.abs(4-i)/4;
    part(base,new T.CylinderGeometry(r,r,.096,48),i%3===0?bronze:steel,0,-1.1-i*.11,0);
  }
  for(let i=0;i<4;i++){
    const r=.73+i*.185;
    part(base,new T.CylinderGeometry(r,r+.125,.16,64),i===1?bronze:graphite,0,-1.98-i*.137,0);
  }
  for(const lid of lids)head.remove(lid);
  batch(head);batch(base);
  head.add(...lids);
  return {head,base,eyes,lids};
}

export function mountOwl(stage:HTMLElement){
  const canvas=stage.querySelector('canvas')!;
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(29,1,.1,60);
  const studio=new RoomEnvironment();
  const pmrem=new T.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(studio,.04).texture;scene.environmentIntensity=.43;
  pmrem.dispose();studio.dispose();
  const {head,base,eyes,lids}=assemble();
  scene.add(head,base);
  const light=(color:number,power:number,x:number,y:number,z:number)=>{
    const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l);
  };
  light(0xffeed9,3.2,-4,5,4);
  light(0xbedfff,3.5,4,1,-2);
  light(0xff8024,5,-4,1,-3);
  light(0xffb05b,.65,0,-2,2);
  const yaw={position:-.24,velocity:0},pitch={position:-.04,velocity:0};
  const output=stage.querySelector('output')!;
  const toggle=stage.querySelector<HTMLButtonElement>('[data-track]')!;
  const blink=stage.querySelector<HTMLButtonElement>('[data-blink]')!;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let active=true,tracking=!reduced.matches,tx=-.24,ty=-.04,last=0,blinkAt=-400,nextBlink=performance.now()+3800;
  let frame=0,timer=0,dirty=true,blinking=false;
  function draw(now:number){
    frame=0;
    if(!active)return;
    const dt=Math.min(.05,(now-last)/1000);last=now;
    if(now>nextBlink&&tracking){blinkAt=now;nextBlink=now+4400;}
    const close=Math.sin(pi*T.MathUtils.clamp((now-blinkAt)/280,0,1));
    step(yaw,tx,dt,2.1,.8);step(pitch,ty,dt,2.5,.84);
    head.rotation.set(pitch.position,yaw.position,-.16*yaw.position,'YXZ');
    for(const eye of eyes)eye.rotation.set(ty*.45,tx*.46,0);
    for(const lid of lids)lid.rotation.x=-1.145+close*2.39;
    const moving=Math.abs(yaw.velocity)+Math.abs(pitch.velocity)+Math.abs(yaw.position-tx)+Math.abs(pitch.position-ty)>.0005;
    if(dirty||moving||blinking||now-blinkAt<350){
      blinking=now-blinkAt<350;
      renderer.render(scene,camera);
      const degrees=(rad:number)=>Math.round(rad*180/pi)+'°';
      output.textContent='YAW '+degrees(yaw.position)+'   /   PITCH '+degrees(-pitch.position);
      dirty=false;
    }
    if(moving||blinking)wake();
    else if(tracking)timer=window.setTimeout(wake,Math.max(1,nextBlink-now));
  }
  function wake(){
    clearTimeout(timer);
    if(!frame&&active)frame=requestAnimationFrame(draw);
  }
  function aim(x:number,y:number){
    tx=T.MathUtils.clamp(x,-1,1)*.52;ty=T.MathUtils.clamp(y,-1,1)*.31;
    dirty=true;wake();
  }
  function point(e:PointerEvent){
    if(!active||!tracking||e.target instanceof Element&&e.target.closest('button'))return;
    const r=canvas.getBoundingClientRect();
    aim((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1);
  }
  stage.addEventListener('pointermove',point);canvas.addEventListener('pointerdown',point);
  canvas.onkeydown=e=>{
    const d:Record<string,number[]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(d[e.key]){e.preventDefault();aim(tx/.52+d[e.key][0]*.3,ty/.31+d[e.key][1]*.3);}
  };
  const status=()=>{toggle.setAttribute('aria-pressed',String(tracking));toggle.textContent=tracking?'Tracking on':'Tracking off';};
  toggle.onclick=()=>{tracking=!tracking;status();wake();};
  blink.onclick=()=>{blinkAt=performance.now();nextBlink=blinkAt+4000;wake();};
  new ResizeObserver(()=>{
    const {clientWidth:w,clientHeight:h}=canvas;
    if(!w||!h)return;
    camera.aspect=w/h;
    camera.position.set(0,-.1,Math.max(9.12,9.25/camera.aspect));
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));
    renderer.setSize(w,h,false);dirty=true;wake();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;wake();}).observe(stage);
  status();wake();
}
