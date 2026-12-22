import * as THREE from './three.module.min.js';
import {freq,inten,pinene} from './data.js';
const $=i=>document.getElementById(i),root=document.documentElement,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=matchMedia('(pointer:coarse)').matches;
const INK=0x1b1d1f,LIME=0xd9e86a;

/* ---------- menu ---------- */
$('menu').onclick=()=>{const o=$('nav').classList.toggle('open');$('menu').textContent=o?'Close':'Menu';$('menu').setAttribute('aria-expanded',o)};
$('nav').onclick=()=>{if($('nav').classList.contains('open'))$('menu').click()};
const marks=[...document.querySelectorAll('nav a')],seen=new IntersectionObserver(es=>es.forEach(e=>{const a=marks.find(m=>m.hash==='#'+e.target.id);e.isIntersecting?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')}),{rootMargin:'-55% 0px -44% 0px'});
marks.forEach(a=>seen.observe(document.querySelector(a.hash)));
new IntersectionObserver(([e])=>$('name').classList.toggle('off',e.isIntersecting),{rootMargin:'-64px 0px 0px 0px'}).observe($('h1'));

/* ---------- the spectrum as a line of trees ---------- */
const FROM=1800,TO=700,N=1100,curve=[];let top=0;
for(let i=0;i<=N;i++){const x=FROM+(TO-FROM)*i/N;let y=0;freq.forEach((f,k)=>{y+=inten[k]/(1+((x-f)/4.5)**2)});curve.push(y);top=Math.max(top,y)}
const high=curve.map(y=>y/top*.92+.04);
document.querySelector('#ridge path').setAttribute('d','M0 100 '+high.map((y,i)=>`L${(i/N*1000).toFixed(1)} ${(100-y*100).toFixed(2)}`).join(' ')+' L1000 100 Z');
const peaks=high.map((y,i)=>({t:i/N,y,w:Math.round(FROM+(TO-FROM)*i/N)})).filter((p,i)=>i&&i<N&&p.y>high[i-1]&&p.y>=high[i+1]&&curve[i]/top>.12);
const read=e=>{const b=$('ridge').getBoundingClientRect(),t=(e.clientX-b.left)/b.width,p=peaks.reduce((a,c)=>Math.abs(c.t-t)<Math.abs(a.t-t)?c:a),l=$('peak');l.hidden=false;l.textContent=p.w+' cm⁻¹';l.style.left=p.t*100+'%';l.style.bottom=p.y*100+'%'};
$('ridge').addEventListener('pointermove',read);$('ridge').addEventListener('pointerdown',read);$('ridge').addEventListener('pointerleave',()=>$('peak').hidden=true);

/* ---------- where the viewer's eye is. Metres; the screen is the plane z = 0 ---------- */
const REST=4.3,eye={x:0,y:0,z:REST},want={x:0,y:0,z:REST};let touched=false,following=false;
const aim=(x,y,z)=>{want.x=clamp(x,-1,1);want.y=clamp(y,-1,1);if(z)want.z=clamp(z,3.4,5.6)};
addEventListener('pointermove',e=>{if(following||e.pointerType!=='mouse')return;touched=true;aim(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)});
let finger=null;                                  // a sideways drag looks around, an upward one still scrolls
addEventListener('touchstart',e=>finger={x:e.touches[0].clientX,w:want.x},{passive:true});
addEventListener('touchmove',e=>{if(!finger||following)return;touched=true;aim(finger.w-(e.touches[0].clientX-finger.x)/innerWidth*2,want.y)},{passive:true});

/* ---------- 3D ---------- */
const FOG=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}`;
async function start(){
  const canvas=$('view'),R=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
  R.setClearColor(0xe6eaec);R.autoClear=false;R.outputColorSpace=THREE.SRGBColorSpace;
  const T=new THREE.TextureLoader(),[far,mid,near,depth]=await Promise.all(['far.jpg','mid.webp','near.webp','depth.png'].map(f=>T.loadAsync(f)));
  await document.fonts.load('800 100px "National Park"','Camilla');
  for(const t of[far,mid,near]){t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.premultiplyAlpha=false}
  for(const t of[far,mid,near,depth])t.wrapS=THREE.MirroredRepeatWrapping;     // the photo carries on, mirrored, past its sides
  const scene=new THREE.Scene(),sky=new THREE.Scene(),cam=new THREE.PerspectiveCamera(),time={value:0};
  let W=1,H=1,ratio=Math.min(devicePixelRatio||1,2);

  /* The valley: one drone photo cut into three layers. Every point is pushed to its own distance,
     measured from how far it moved between frames of the video. */
  const land=new THREE.Group();sky.add(land);
  const uni={uK:{value:1},uOff:{value:0}},SCALE=.031;
  const layer=(tex,ch,max,order)=>{const g=new THREE.PlaneGeometry(1,1,ch==='r'?60:380,ch==='r'?24:146);
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:order>0,depthTest:false,depthWrite:false,uniforms:{...uni,tC:{value:tex},tD:{value:depth}},
      vertexShader:`varying vec2 u;uniform sampler2D tD;uniform float uK,uOff;void main(){u=vec2((uv.x-.5)*1.7+.5,uv.y);float i=max(texture2D(tD,vec2(u.x,clamp(u.y,.003,.997))).${ch}*${max},.00006);
        float d=min(${SCALE}/i,170.);vec2 dir=vec2((u.x-.5)*1.28,(u.y-.5)*.72)*uK+vec2(0.,uOff);
        gl_Position=projectionMatrix*viewMatrix*vec4(dir*d,${REST.toFixed(2)}-d,1.);}`,
      fragmentShader:`varying vec2 u;uniform sampler2D tC;void main(){vec4 c=texture2D(tC,u);${order?'if(c.a<.01)discard;':`c.rgb=mix(c.rgb,vec3(.905,.92,.93),smoothstep(.80,1.,u.y));`}
        float haze=${['0.','.10','0.'][order]}+${['0.','.16','.05'][order]}*smoothstep(.2,.6,u.y);c.rgb=mix(c.rgb,vec3(.86,.885,.89),haze);gl_FragColor=c;}`}));
    m.frustumCulled=false;m.renderOrder=order*2;land.add(m)};
  const flat=(t)=>{t.colorSpace=THREE.NoColorSpace;return t};
  layer(flat(far),'r','.0011',0);layer(flat(mid),'g','.004',1);layer(flat(near),'b','.0065',2);
  /* mist that drifts between the layers */
  for(const[d,y,h,a,o]of[[40,-2.5,13,.62,1],[9.6,-2.9,3.2,.42,3],[5.6,-1.75,1.9,.5,5]]){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(d*4,h),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{uT:time,uA:{value:a},uS:{value:new THREE.Vector2(d*4/h*1.1,1.6)}},
      vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:FOG+'varying vec2 u;uniform float uT,uA;uniform vec2 uS;void main(){vec2 p=u*uS+vec2(uT*.035,0.);float n=vn(p)*.55+vn(p*2.3+uT*.03)*.3+vn(p*5.)*.15;float e=smoothstep(0.,.45,u.y)*smoothstep(1.,.45,u.y);gl_FragColor=vec4(.90,.915,.925,uA*e*smoothstep(.2,.75,n));}'}));
    m.position.set(0,y,REST-d);m.userData.y=y;m.renderOrder=o;m.frustumCulled=false;land.add(m)}

  /* Thick letters: slices of the name, lime behind and ink in front */
  const raw=c=>new THREE.Color().setHex(c,THREE.LinearSRGBColorSpace);
  const plain=o=>{const m=new THREE.MeshBasicMaterial({toneMapped:false,...o});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <colorspace_fragment>','')};return m};
  const Z=-1.1,ZS=(REST-Z)/REST,name=new THREE.Group();name.renderOrder=20;scene.add(name);
  const lines=[...$('h1').children];let made='';
  const drawName=()=>{const cs=getComputedStyle($('h1')),fs=parseFloat(cs.fontSize),key=fs+'|'+innerWidth;if(key===made)return;made=key;
    name.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.alphaMap?.dispose();o.material.dispose()}});name.clear();
    const px=2*H/innerHeight,box=$('h1').getBoundingClientRect(),q=Math.min(3,2048/(fs*5));
    for(const l of lines){const r=l.getBoundingClientRect(),pad=fs*.12,c=document.createElement('canvas'),w=r.width+2*pad,h=fs*1.3;c.width=w*q;c.height=h*q;const g=c.getContext('2d');g.scale(q,q);
      g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font=`800 ${fs}px "National Park","Trebuchet MS",sans-serif`;const s=l.textContent,base=fs*1.0;
      for(let i=0;i<s.length;i++)g.fillText(s[i],pad+g.measureText(s.slice(0,i+1)).width-g.measureText(s[i]).width-i*.035*fs,base);
      const m=g.measureText('H'),lineTop=r.top+(r.height-(m.fontBoundingBoxAscent+m.fontBoundingBoxDescent))/2+m.fontBoundingBoxAscent; // baseline on the page
      const t=new THREE.CanvasTexture(c);t.anisotropy=8;const geo=new THREE.PlaneGeometry(w*px*ZS,h*px*ZS),n=24,D=.27*fs/132*(H/1.62);
      const x=(r.left-pad+w/2-innerWidth/2)*px*ZS,y=-(lineTop-base+h/2-box.top)*px*ZS;
      for(let i=0;i<n;i++){const k=i/(n-1),m=new THREE.Mesh(geo,plain({alphaMap:t,alphaTest:.5,color:k===1?raw(INK):raw(0x8d9a3c).lerp(raw(LIME),k),transparent:k===1,depthTest:true}));if(k===1)m.material.alphaTest=.08;m.position.set(x,y,Z-D*(1-k));m.renderOrder=20+i;name.add(m)}}
    name.userData.top=box.top+scrollY};

  /* the ridge, cut from a solid block */
  const ridge=new THREE.Group();scene.add(ridge);
  {const s=new THREE.Shape();s.moveTo(0,-.6);high.forEach((y,i)=>s.lineTo(i/N,y));s.lineTo(1,-.6);s.closePath();
   const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:1});g.translate(-.5,0,-1);
   const side=new THREE.ShaderMaterial({vertexShader:'varying vec3 n;varying float z;void main(){n=normal;z=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:'varying vec3 n;varying float z;void main(){vec3 m=normalize(n*vec3(.12,1.,1.));float l=clamp(m.y*.55+m.x*.45,0.,1.);vec3 c=mix(vec3(.13,.14,.15),vec3(.47,.51,.51),l);gl_FragColor=vec4(mix(c,vec3(.78,.81,.82),-z*.3),1.);}'});
   const m=new THREE.Mesh(g,[plain({color:raw(INK)}),side]);m.renderOrder=60;m.frustumCulled=false;m.position.z=0;ridge.add(m)}

  /* the molecule, once as balls and sticks and once as a graph */
  const lamps=new THREE.Group();lamps.add(new THREE.HemisphereLight(0xffffff,0x59605f,2.3));const key=new THREE.DirectionalLight(0xffffff,2.6);key.position.set(-4,6,5);lamps.add(key);scene.add(lamps);
  {const s=new THREE.Scene();s.background=new THREE.Color(.55,.58,.6);const p=(w,h,x,y,z,b)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(b,b,b),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};p(7,4,-2,6,3,5);p(3,6,-7,1,2,2.5);p(16,16,0,-5,0,.12);const g=new THREE.PMREMGenerator(R);scene.environment=g.fromScene(s,.04).texture}
  const V=pinene.at.map(p=>new THREE.Vector3(...p)),up=new THREE.Vector3(0,1,0);
  const stick=(a,b,r,mat,side=0,axis)=>{const d=b.clone().sub(a),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),16),mat);m.position.copy(a).add(b).multiplyScalar(.5);if(side)m.position.addScaledVector(axis,side);m.quaternion.setFromUnitVectors(up,d.normalize());return m};
  const std=o=>new THREE.MeshStandardMaterial({roughness:.28,...o});
  const balls=new THREE.Group(),graph=new THREE.Group();scene.add(balls,graph);
  {const C=std({color:0x23272a}),Hm=std({color:0xf2f4f3}),B=std({color:0x8b9396}),L=std({color:0xc6d83c});
   V.forEach((p,i)=>{const h=pinene.atoms[i]==='H',m=new THREE.Mesh(new THREE.SphereGeometry(h?.27:.43,32,24),h?Hm:C);m.position.copy(p);balls.add(m)});
   const ax=V[0].clone().sub(V[1]).cross(V[2].clone().sub(V[1])).normalize().cross(V[2].clone().sub(V[1]).normalize());
   for(const[a,b,o]of pinene.bonds)o===2?balls.add(stick(V[a],V[b],.085,L,.15,ax),stick(V[a],V[b],.085,L,-.15,ax)):balls.add(stick(V[a],V[b],.1,B))}
  const nodes=[],pulses=[];
  {const heavy=V.map((_,i)=>i).filter(i=>pinene.atoms[i]==='C'),E=pinene.bonds.filter(([a,b])=>heavy.includes(a)&&heavy.includes(b)),K=1.3,P=V.map(p=>p.clone().multiplyScalar(K));
   for(const i of heavy){const m=new THREE.Mesh(new THREE.SphereGeometry(.3,32,24),std({color:INK,emissive:LIME,emissiveIntensity:0,roughness:.35}));m.position.copy(P[i]);graph.add(m);nodes[i]=m}
   const wire=std({color:0x3c4145,roughness:.6}),glow=new THREE.MeshBasicMaterial({color:0xdcf03c});
   E.forEach(([a,b])=>{graph.add(stick(P[a],P[b],.035,wire));for(const[s,t]of[[a,b],[b,a]]){const m=new THREE.Mesh(new THREE.SphereGeometry(.1,16,12),glow);graph.add(m);pulses.push({m,a:P[s],b:P[t]})}})}
  for(const g of[balls,graph])g.traverse(o=>{o.renderOrder=40;if(o.material){o.material.transparent=false}});

  /* ---------- the window ---------- */
  function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(ratio);R.setSize(w,canvas.clientHeight,false);H=1.62;W=H*w/h;
    const need=Math.max(W*1.22/REST/.64,1.05);uni.uK.value=need;                                // cover the glass with room to move
    // horizon of the photo (63% up) sits a little below the middle of the first screen
    uni.uOff.value=-.13*.72*need-(W<H?.03:.085)*H;drawName();land.children.forEach(m=>{if(m.userData.y)m.position.y=m.userData.y});dirty=true}
  let dirty=true;const toY=(px,z)=>(.5-px/innerHeight)*2*H*(REST-z)/REST;
  let tall=canvas.clientHeight;
  function frame(){
    const s=scrollY,vh=innerHeight,k=2*H/vh,hero=$('home').getBoundingClientRect(),t=time.value;
    const inHero=hero.bottom>0,A=$('gapA').getBoundingClientRect(),B=$('gapB').getBoundingClientRect(),inA=A.bottom>0&&A.top<vh,inB=B.bottom>0&&B.top<vh;
    if(!inHero&&!inA&&!inB)return;
    name.visible=ridge.visible=inHero;balls.visible=inA;graph.visible=inB;
    if(inHero){name.position.y=toY(name.userData.top-s,0)*1.0*ZS;
      const r=$('ridge').getBoundingClientRect();ridge.position.set((r.left+r.width/2-innerWidth/2)*k,toY(r.bottom,0),0);ridge.scale.set(r.width*k,r.height*k,.42)}
    const fit=clamp(W/2.6,.42,1);
    if(inA){const z=-1.6;balls.position.set(W>2?W*.12:0,toY(A.top+A.height*.45,z),z);balls.scale.setScalar(.52*fit);balls.rotation.set(.35+Math.sin(t*.3)*.12,t*.22+.5,0)}
    if(inB){const z=-1.6;graph.position.set(W>2?W*.12:0,toY(B.top+B.height*.45,z),z);graph.scale.setScalar(.56*fit);graph.rotation.set(-.25+Math.sin(t*.25)*.12,-t*.18+.9,0);
      const c=(t*.42)%1,q=c<.72?c/.72:1,e=q*q*(3-2*q);for(const p of pulses){p.m.position.lerpVectors(p.a,p.b,.16+.68*e);p.m.scale.setScalar(Math.sin(Math.PI*q)*1.05+.001)}
      const lit=Math.max(0,1-Math.abs(c-.76)/.2);for(const n of nodes)if(n){n.material.emissiveIntensity=lit*.75;n.scale.setScalar(1+lit*.13)}}
    /* the picture moves closer as you go down the page */
    const go=clamp((inHero?-hero.top/vh:inA?(1-A.top/vh)*.5+.3:(1-B.top/vh)*.5+.9),-.1,2)*.55;
    const X=eye.x*.85,Y=eye.y*.42,Zz=eye.z;
    land.position.set(0,go*.25,go*.9);
    cam.position.set(X,Y,Zz);const n=.4,f=n/Zz,extra=(canvas.clientHeight/vh-1)*2*H;
    cam.projectionMatrix.makePerspective((-W-X)*f,(W-X)*f,(H-Y)*f,(-H-extra-Y)*f,n,400);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld();
    R.clear();R.render(sky,cam);R.clearDepth();R.render(scene,cam)}
  addEventListener('resize',()=>{size();frame()});size();
  let last=0,sum=0,cnt=0,px=9,py=9;
  function loop(now){if(!window.__still)requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000||0);
    if(last&&document.visibilityState==='visible'){sum+=now-last;if(++cnt===60){if(sum/60>28&&ratio>1){ratio=Math.max(1,ratio-.35);size()}sum=cnt=0}}last=now;
    if(!calm)time.value+=dt;
    if(!touched&&!following&&!calm)aim(Math.sin(now*.0004)*.6,Math.sin(now*.00027)*.3);
    const k=1-Math.exp(-dt*(following?9:6));for(const a in eye)eye[a]+=(want[a]-eye[a])*k;
    if(Math.abs(eye.x-px)+Math.abs(eye.y-py)>.004){px=eye.x;py=eye.y;root.style.setProperty('--ex',px.toFixed(3));root.style.setProperty('--ey',py.toFixed(3))}
    frame()}
  window.__cami={frame,eye,time};
  frame();root.className='wait on';if(!window.__still)requestAnimationFrame(loop)}

/* ---------- follow the viewer's head ---------- */
const say=t=>$('msg').textContent=t,camBtn=$('cam');let stream=null,hush;
const tell=(t,ms)=>{clearTimeout(hush);say(t);if(ms)hush=setTimeout(()=>say(''),ms)};
function stop(text=''){stream?.getTracks().forEach(t=>t.stop());stream=null;following=false;want.z=REST;camBtn.textContent='Follow my head';tell(text,6000)}
camBtn.onclick=async()=>{
  if(stream)return stop();
  camBtn.disabled=true;tell('Waiting for the camera');
  try{
    if(!navigator.mediaDevices?.getUserMedia)throw 0;
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}}});
    const{pico,classify}=await import('./face.js'),v=document.createElement('video');v.muted=v.playsInline=true;v.srcObject=stream;await v.play();
    camBtn.textContent='Stop camera';following=true;tell('Looking for your face');
    const w=240,h=Math.round(w*v.videoHeight/v.videoWidth),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true}),grey=new Uint8Array(w*h),mem=pico.instantiate_detection_memory(4),mine=stream;
    stream.getVideoTracks()[0].onended=()=>stop('The camera stopped');
    let at=0,ref=0,had=null;
    (function look(){if(stream!==mine)return;
      g.drawImage(v,0,0,w,h);const d=g.getImageData(0,0,w,h).data;for(let i=0,j=0;i<grey.length;i++,j+=4)grey[i]=(2*d[j]+7*d[j+1]+d[j+2])/10;
      const best=pico.cluster_detections(mem(pico.run_cascade({pixels:grey,nrows:h,ncols:w,ldim:w},classify,{shiftfactor:.1,minsize:36,maxsize:h,scalefactor:1.1})),.2).filter(q=>q[3]>40).sort((a,b)=>b[2]*Math.sqrt(b[3])-a[2]*Math.sqrt(a[3]))[0];
      if(best){const[r,x,s]=best;ref=ref?ref+(s-ref)*.004:s;at=performance.now();aim(-(x/w*2-1)*1.7,-(r/h*2-1)*1.4,REST*ref/s);if(had!==true){had=true;tell('Move your head. The camera picture stays on this page.',6000)}}
      else if(performance.now()-at>2500&&had!==false){had=false;tell('No face in view. Sit in front of the camera, with light on your face.')}
      setTimeout(look,40)})()
  }catch{stop(phone?'The camera is not available here. Swipe sideways to look around.':'The camera is not available here. Move the mouse to look around.')}
  camBtn.disabled=false};

/* ---------- tilt a phone ---------- */
if(phone&&'DeviceOrientationEvent'in window)(async()=>{let p=null,s='';try{p=await window.claude?.use?.('permissions');s=await p?.state?.('motion')}catch{}
  if(s==='unavailable')return;const b=$('tilt');b.hidden=false;
  b.onclick=async()=>{let got=false,zero=null;const fail=()=>{tell('Tilt is not available here. Swipe sideways to look around.',6000);b.hidden=true};
    try{await p?.request?.(['motion']);if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')return fail()}catch{return fail()}
    addEventListener('deviceorientation',e=>{if(e.gamma==null||following)return;got=true;touched=true;zero??={g:e.gamma,b:e.beta};aim((e.gamma-zero.g)/22,(e.beta-zero.b)/-26)});
    setTimeout(()=>got?b.hidden=true:fail(),1200)}})();
/* the control shows only where there is 3D to look into */
const open3d=new Set();new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?open3d.add(e.target):open3d.delete(e.target));$('look').classList.toggle('away',!open3d.size&&!stream)},{rootMargin:'-30% 0px -35% 0px'}).observe($('home'));
for(const g of['gapA','gapB'])new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?open3d.add(e.target):open3d.delete(e.target));$('look').classList.toggle('away',!open3d.size&&!stream)},{rootMargin:'-30% 0px -35% 0px'}).observe($(g));

start().catch(e=>{root.className='';console.error('3D is off, showing the flat page:',e)});   // the page reads fully without it
