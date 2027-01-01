// The package on the main page. It opens as the visitor scrolls, and each plate is a section of the site.
// The page loads in its plain ("still") layout, so the text shows at once. The 3D library loads after the
// first paint, and only on devices that can run it well; the box then replaces the plain layout.
let T;

const root=document.documentElement,stage=document.getElementById('stage'),unpack=document.getElementById('unpack'),
 intro=document.getElementById('intro'),labels=[...document.querySelectorAll('#parts li')];
const BLUE='#1d2bd8',INK='#14151a';
// Top plate first, in the same order as the links in index.html
const PLATES=[{word:'MSI',plate:'#ffffff',text:INK},{word:'1603',plate:BLUE,text:'#ffffff'},{word:'.intunewin',plate:'#c3c9ff',text:INK},{word:'/qn',plate:INK,text:'#ffffff'},{word:'Q&A',plate:'#ffffff',text:BLUE}];
const still=()=>root.classList.add('still');
const small=matchMedia('(max-width:700px)').matches;

// Skip the 3D where it would be slow or get in the way: phones, reduced motion, data saver and slow networks
function worthIt(){
 if(small)return false;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return false;
 const c=navigator.connection;if(c&&(c.saveData||/(^|-)2g|3g/.test(c.effectiveType||'')))return false;
 if((navigator.deviceMemory||8)<4||(navigator.hardwareConcurrency||8)<4)return false;
 return true}
const idle=()=>new Promise(r=>'requestIdleCallback'in window?requestIdleCallback(r,{timeout:1500}):setTimeout(r,300));

async function start(){
 if(!worthIt())return still();
 await new Promise(r=>document.readyState==='complete'?r():addEventListener('load',r,{once:true}));
 await idle();
 T=await import('./three.module.min.js');
 let gl;try{gl=new T.WebGLRenderer({antialias:!small,alpha:true,powerPreference:'low-power'})}catch{return still()}
 try{await document.fonts.load('600 100px "Host Grotesk"')}catch{}
 // If the visitor has already scrolled down to the box, leave the plain layout rather than jump
 if(unpack.getBoundingClientRect().top<innerHeight*.35){gl.dispose();return still()}
 gl.setPixelRatio(Math.min(devicePixelRatio,small?1.5:2));
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;
 gl.domElement.setAttribute('aria-hidden','true');root.classList.remove('still');stage.prepend(gl.domElement);

 const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,80),pack=new T.Group();scene.add(pack);

 // Soft studio reflections, made from a few bright panels in a grey room
 const room=new T.Scene();room.add(new T.Mesh(new T.BoxGeometry(20,20,20),new T.MeshBasicMaterial({color:'#c9cacc',side:T.BackSide})));
 for(const[x,y,z,w,h,b]of[[0,9.5,0,12,12,2.6],[-9.5,3,2,8,8,1.9],[9.5,1,3,4,9,.45]]){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(b,b,b),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)}
 const pm=new T.PMREMGenerator(gl);scene.environment=pm.fromScene(room,.04).texture;

 const sun=new T.DirectionalLight('#ffffff',1.5);sun.position.set(-5,11,5);sun.castShadow=true;sun.shadow.mapSize.set(small?1024:2048,small?1024:2048);sun.shadow.radius=7;sun.shadow.normalBias=.03;
 Object.assign(sun.shadow.camera,{left:-5,right:5,top:7,bottom:-5,near:1,far:26});scene.add(sun);

 // A box with softly rounded edges
 const soft=(w,h,d,r=.03,k=4)=>{const n=2*k+1,g=new T.BoxGeometry(w,h,d,n,n,n),p=g.attributes.position,q=g.attributes.normal,v=new T.Vector3(),c=new T.Vector3();
  const at=(x,s)=>{const i=Math.round((x/s+.5)*n);return i<=k?-s/2+r*i/k:s/2-r*(n-i)/k};
  for(let i=0;i<p.count;i++){v.set(at(p.getX(i),w),at(p.getY(i),h),at(p.getZ(i),d));
   c.set(T.MathUtils.clamp(v.x,-w/2+r,w/2-r),T.MathUtils.clamp(v.y,-h/2+r,h/2-r),T.MathUtils.clamp(v.z,-d/2+r,d/2-r));
   v.sub(c).normalize();q.setXYZ(i,v.x,v.y,v.z);v.multiplyScalar(r).add(c);p.setXYZ(i,v.x,v.y,v.z)}
  return g};
 const mat=(color,rough=.62)=>new T.MeshStandardMaterial({color,roughness:rough,envMapIntensity:.62});
 const put=(to,g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;to.add(o);return o};
 const shell=(to,W,H,t,y,m)=>{for(const s of[-1,1]){put(to,soft(W,H,t,t*.35),m,0,y,s*(W-t)/2);put(to,soft(t,H,W,t*.35),m,s*(W-t)/2,y,0)}};

 const white=mat('#ffffff'),blue=mat(BLUE,.5),W=2.5,H=1.15;
 shell(pack,W,H,.07,H/2,white);shell(pack,W-.13,H-.06,.03,H/2-.02,blue);put(pack,soft(W-.1,.06,W-.1),blue,0,.03,0);
 const lid=new T.Group();pack.add(lid);
 shell(lid,W+.12,.44,.055,-.22,white);put(lid,soft(W+.12,.07,W+.12),white,0,-.02,0);put(lid,soft(W-.02,.02,W-.02,.008),blue,0,-.07,0);

 // Words printed on a surface, sized to fit the given width
 const print=(to,word,color,S,y,max,wide)=>{const c=document.createElement('canvas');c.width=c.height=small?512:1024;const x=c.getContext('2d');if(small)x.scale(.5,.5);x.fillStyle=color;x.textBaseline='alphabetic';
  let f=max;do{f-=4;x.font=`600 ${f}px "Host Grotesk",sans-serif`;x.letterSpacing=-f*.04+'px'}while(x.measureText(word).width>wide);
  x.fillText(word,62,944);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=gl.capabilities.getMaxAnisotropy();
  const top=new T.Mesh(new T.PlaneGeometry(S,S),new T.MeshStandardMaterial({map,transparent:true,roughness:.6,envMapIntensity:.62}));
  top.rotation.x=-Math.PI/2;top.position.y=y;top.receiveShadow=true;to.add(top)};
 print(lid,'Software Packager',INK,W+.12,.017,96,900);

 const plates=PLATES.map(({word,plate,text})=>{
  const g=new T.Group(),S=2.16;pack.add(g);put(g,soft(S,.13,S,.03),mat(plate,.48),0,0,0);
  print(g,word,text,S,.067,460,890);g.pull=0;return g});

 // Ground shadow
 const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({color:'#1a1d3a',opacity:.17}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const bc=document.createElement('canvas');bc.width=bc.height=256;const bx=bc.getContext('2d'),gr=bx.createRadialGradient(128,128,30,128,128,128);
 gr.addColorStop(0,'rgba(15,17,40,.42)');gr.addColorStop(.55,'rgba(15,17,40,.13)');gr.addColorStop(1,'rgba(15,17,40,0)');bx.fillStyle=gr;bx.fillRect(0,0,256,256);
 const blob=new T.Mesh(new T.PlaneGeometry(5.4,5.4),new T.MeshBasicMaterial({map:new T.CanvasTexture(bc),transparent:true,depthWrite:false}));blob.rotation.x=-Math.PI/2;blob.position.y=.004;pack.add(blob);

 const mix=T.MathUtils.lerp,ease=(p,a,b)=>{const t=T.MathUtils.clamp((p-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10)};
 let w,h,phone,p=-.12,px=0,py=0,tx=0,ty=0,hot=-1,busy=false;
 const v=new T.Vector3(),look=new T.Vector3();
 const goal=()=>T.MathUtils.clamp(-unpack.getBoundingClientRect().top/(unpack.offsetHeight-h),0,1);

 function draw(){
  const gap=phone?1.06:.7,out=ease(p,.2,.82),base=H+(phone?.62:.42);
  lid.position.y=H+.1+.16*ease(p,-.12,0)+(phone?17:9)*Math.pow(ease(p,.04,.75),1.6);
  lid.rotation.z=-.05*ease(p,-.12,0)-.35*ease(p,.1,.6);
  plates.forEach((g,i)=>{const n=PLATES.length-1-i,t=ease(p,.16+i*.05,.62+i*.07);g.position.y=mix(.15+n*.19,base+n*gap,t);g.position.x=g.pull*.5;g.t=t});
  pack.rotation.y=mix(-.98,-.52,out)+px*.09;
  const near=ease(p,.06,.6),a=w/h,high=mix(.36,.46,out)+py*.05,need=phone?5.5:0;
  const dist=mix(Math.max(9.2,phone?4.3/(a*.4617):0),Math.max(14.2,need/(a*.4617)),near);
  look.set(0,mix(.75,phone?2.7:2.3,near),0);
  cam.position.set(0,look.y+Math.sin(high)*dist,Math.cos(high)*dist);cam.lookAt(look);
  cam.aspect=a;cam.setViewOffset(w,h,phone?mix(0,.2,near)*w:mix(-.2,.16,near)*w,phone?mix(-.2,-.05,near)*h:mix(.07,-.045,near)*h,w,h);
  floor.material.opacity=mix(.17,.02,near);
  gl.render(scene,cam);
  const f=1-ease(p,.04,.24);intro.style.opacity=f;intro.style.transform=`translateY(${(1-f)*-40}px)`;
  const lx=phone?w*.62:w*.6;
  labels.forEach((l,i)=>{v.set(1.08,0,-1.08);const r=[[1.08,1.08],[1.08,-1.08]].map(([x,z])=>plates[i].localToWorld(v.set(x,0,z)).project(cam).clone()).sort((m,n)=>n.x-m.x)[0];
   const sx=(r.x+1)/2*w,sy=(1-r.y)/2*h,o=ease(p,.5+i*.05,.66+i*.06);
   l.style.visibility=o>.02?'visible':'hidden';l.style.opacity=o;l.style.transform=`translate(${lx}px,${sy}px)`;l.style.setProperty('--l',Math.max(0,lx-sx-(phone?14:28))*o+'px')});
 }
 function tick(){
  let move=0;const to=(a,b,k)=>{const d=b-a;if(Math.abs(d)>.0004){move=1;return a+d*k}return b};
  p=to(p,goal(),.11);px=to(px,tx,.06);py=to(py,ty,.06);
  plates.forEach((g,i)=>g.pull=to(g.pull,i===hot?1:0,.14));
  draw();if(move)requestAnimationFrame(tick);else busy=false}
 const wake=()=>{if(!busy){busy=true;requestAnimationFrame(tick)}};
 const size=()=>{w=stage.clientWidth;h=stage.clientHeight;phone=w<=700;gl.setSize(w,h,false);wake()};
 new ResizeObserver(size).observe(stage);size();
 addEventListener('scroll',wake,{passive:true});
 if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{tx=e.clientX/w*2-1;ty=e.clientY/h*2-1;wake()},{passive:true});
 labels.forEach((l,i)=>{const a=l.firstElementChild,on=()=>{hot=i;wake()},off=()=>{hot=-1;wake()};a.addEventListener('pointerenter',on);a.addEventListener('pointerleave',off);a.addEventListener('focus',on);a.addEventListener('blur',off)});
}
start().catch(e=>{console.error(e);still()});
