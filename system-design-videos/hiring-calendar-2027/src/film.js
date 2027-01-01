// Timeline: SHOTS cut on the narration; everything is a pure function of the global time T.
const W=1080,H=1920,R=new THREE.WebGLRenderer({canvas:document.createElement('canvas'),antialias:false,preserveDrawingBuffer:true});R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;
const E=Math.PI;
const walkIn=(t,a,d,x0,x1,z=1.15)=>{const k=cl((t-a)/d);return k<1?{x:x0+(x1-x0)*k,z,ry:E/2,walk:k*d*1.7}:{x:x1,z};};
// clip, from, to, set, [camA,lookA], [camB,lookB], fov, aperture, state, viewShiftY
const SH=[
[1,0,2.5,'june',[[.9,1.35,8.6],[-.1,1.55,.8]],[[.25,1.4,7.7],[-.15,1.5,.9]],42,.03,t=>({open:[1-Math.pow(cl((t-1.38)/.28),2.2)],sign:t>1.66,h:t<1.5?{x:-1.15+.75*cl(t/1.5),z:2.0,ry:E*.36,walk:t*2.7+.1,run:1,rx:.12,eyes:'wide',hx:-.1}:{x:-.4-.2*pr(t,1.66,.2),z:2.0+.25*pr(t,1.66,.2),y:.22*bump(t,1.66,.3),ry:E*.36-E*.3*pr(t,1.72,.3),m:'o',eyes:'wide',aL:[-.5,1.15,-1.2],aR:[-.5,1.15,-1.2],rx:-.1*bump(t,1.66,.5)}}),-170],
[1,2.5,6.12,'june',[[.5,1.55,6.6],[-.2,1.35,1.9]],[[-.1,1.6,5.6],[-.28,1.42,2.1]],42,.022,t=>({open:[0],sign:1,h:{x:-.5,z:2.2,ry:.12+.5*bump(t,3.2,1.5),m:'sad',hx:.1+.08*pr(t,4.6,.4),hz:.1*Math.sin(t*1.6),hy:.5*bump(t,3.2,1.5),aL:[0,.14,-.25],aR:[-.35,.14,-1.1],rz:0}}),75],
[1,6.12,7.5,'party',[[.5,1.75,6.6],[0,1.3,-.3]],[[.1,1.65,5.6],[0,1.28,-.3]],42,.03,t=>({wake:1,up:pr(t,6.3,.4)}),40],
[1,7.5,11,'cal',[[.6,2.4,7.4],[0,2.1,0]],[[-.3,2.2,6.6],[0,2.1,0]],40,.02,t=>({go:9.2}),-10],
[2,0,3.75,'q1',[[-1.6,2.1,12.6],[0,1.8,0]],[[.5,1.75,11.2],[0,1.8,0]],40,.03,t=>({open:[0,1,2].map(i=>back((t-.25-i*.42)/.5)),fly:t>1.7?t-1.7:null,h:{...walkIn(t,0,1.3,-3.4,0),eyes:t>1.6?'wide':'',aL:t>1.6?[-2.6+.2*Math.sin(t*9),.3,-.2]:null,aR:t>1.6?[-2.6+.2*Math.cos(t*9),.3,-.2]:null,hx:t>1.3?-.1:0,m:t>1.6?'o':'smile'}}),10],
[2,3.75,6.78,'q1',[[1.5,1.7,11.0],[0,1.8,0]],[[.7,1.8,10.2],[0,1.8,0]],40,.03,t=>({open:[1,1,1],fly:t-1.7,h:{x:0,z:1.15,ry:.1,hy:.2*Math.sin(t*2)}}),-60],
[2,6.78,9.25,'q1',[[-.8,1.5,7.0],[0,1.35,.9]],[[.2,1.5,6.2],[0,1.35,.9]],42,.05,t=>({open:[1,1,1],fly:t-1.7,h:{x:0,z:1.15,y:t>7.84?.35*Math.abs(Math.sin((t-7.84)*6)):0,aR:t>7.84?[-2.95,.5,-.05]:[-1.9,.35,-1.1],aL:[0,.5,-.9],hz:t<7.84?.15:0}}),-75],
[3,0,3.2,'office',[[-.9,2.5,8.8],[0,1.15,0]],[[.5,2.3,7.9],[.1,1.15,0]],40,.03,t=>({leave:cl((t-1.75)/1.75)}),30],
[3,3.2,7.15,'office',[[.9,2.1,7.2],[-.1,1.2,.1]],[[-.2,1.9,6.4],[0,1.2,.1]],40,.045,t=>({leave:cl((t-1.75)/1.75),arrow:cl((t-3.35)/.3)*(1-cl((t-5.1)/.2)),in:cl((t-3.5)/1.1),sit:cl((t-5.05)/.55)}),30],
[4,0,1.88,'june',[[1.0,1.7,8.8],[-.1,1.6,.5]],[[.5,1.65,8.0],[-.15,1.55,.6]],42,.03,t=>({open:[0],sign:1,h:{x:-.6,z:2.0,ry:E*.2,hy:.35,hz:.14*pr(t,.4,.4),gx:.6,aL:[0,.14,-.3],aR:[-.9,-.28,-2.05]}}),-130],
[4,1.88,5.5,'year',[[-.9,.3,14.4],[0,0,0]],[[.5,0,13.6],[0,0,0]],38,.02,t=>({intro:t-1.85,dim:1,c:i=>i>=5&&i<=9?1:0,pop:i=>cl((t-3.45-(i-5)*.2)/.4)}),85],
[4,5.5,8,'june28',[[1.0,1.5,8.8],[0,1.6,.4]],[[.3,1.5,7.8],[0,1.55,.5]],42,.03,t=>({open:[back((t-5.55)/.45)],h:{x:0,z:1.9,y:t>5.9?.3*Math.abs(Math.sin((t-5.9)*6)):0,aL:[-2.7+.2*Math.sin(t*9),.3,-.2],aR:[-2.7+.2*Math.cos(t*9),.3,-.2],m:'o',eyes:'wide'}}),-130],
[5,0,2.35,'campus',[[-1.1,2.0,10.6],[0,1.6,0]],[[.3,1.9,9.6],[0,1.6,0]],40,.03,t=>({}),-60],
[5,2.35,5.35,'diwali',[[.9,2.1,6.4],[0,1.4,.2]],[[-.3,1.8,5.3],[0,1.35,.2]],42,.045,t=>({read:t>4.35}),0],
[5,5.35,9.15,'dec',[[-.8,1.5,10.8],[-.1,1.75,0]],[[.4,1.8,9.9],[-.1,1.7,0]],40,.03,t=>({drop:cl((t-5.5)/.42),t0:5.92,t1:6.6,k:t>6.5?1:0}),20],
[6,0,3.1,'year',[[.7,.1,14.2],[0,0,0]],[[-.3,0,13.6],[0,0,0]],38,.02,t=>({c:i=>i==8?1:i==5?2:0,pop:i=>i==8?cl((t-1.5)/.35):cl((t-2.35)/.35),arcs:[[8,5,pr(t,1.75,.6),.5]]}),85],
[6,3.1,4.86,'year',[[-.6,.1,14],[0,0,0]],[[.1,0,13.6],[0,0,0]],38,.02,t=>({c:i=>i==5?1:i==2?2:0,pop:i=>i==5?cl((t-3.15)/.3):cl((t-4.05)/.3),arcs:[[5,2,pr(t,3.55,.5),.5]]}),85],
[6,4.86,6.4,'year',[[.5,.1,14],[0,0,0]],[[-.1,0,13.6],[0,0,0]],38,.02,t=>({c:i=>i==7?1:i==4?2:0,pop:i=>i==7?cl((t-4.9)/.3):cl((t-5.75)/.3),arcs:[[7,4,pr(t,5.25,.5),.5]]}),85],
[6,6.4,9.2,'year',[[-.4,.1,13.8],[0,0,0]],[[-.7,.3,12.2],[-.35,.12,0]],38,.02,t=>({c:i=>i==0?3:0,pop:i=>cl((t-7.6)/.35),dim:1}),85],
[7,0,99,'desk',[[-.7,2.9,7.0],[0,1.45,0]],[[.25,2.75,6.0],[0,1.4,.1]],42,.03,t=>({hat:(t-.15)/1.0}),-70]];
const LIVE={};const getSet=n=>LIVE[n]||(LIVE[n]=SETS[n]());
const Q=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.ShaderMaterial({uniforms:{t:{value:null},k:{value:1},f:{value:0},s:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D t;uniform float k,f,s;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+s)*43758.5453);}void main(){vec3 c=min(texture2D(t,v).rgb,vec3(8.))*k;if(f>.5){float d=length((v-.5)*vec2(.8,1.));c*=1.05-.85*d*d;float l=max(c.r,max(c.g,c.b));vec3 z=c*(1.+c/3.2)/(1.+c);c=mix(c/(1.+max(l-.75,0.)),z,.15);float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,.98);c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.35);c*=vec3(1.015,1.,.985);c+=(h(v)-.5)*.01;}gl_FragColor=vec4(c,1.);}',blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,depthTest:false,depthWrite:false});Q.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),qm));
const rt=(o)=>new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,...o}),RA=rt({depthBuffer:true}),RB=rt({type:THREE.FloatType,depthBuffer:false});
const cam=new THREE.PerspectiveCamera(45,W/H,.1,90),V=a=>new THREE.Vector3(...a),at=(c,t)=>S0[c-1]+t;
const SHAKE=[[at(1,1.66),.1],[at(5,5.92),.09],[at(1,9.25),.03],[at(6,7.7),.04]];
function gl(sh,t,N,T,k){const s=getSet(sh[3]);T_=T;s.upd(t,sh[8](t));const p=V(sh[4][0]).lerp(V(sh[5][0]),k),l=V(sh[4][1]).lerp(V(sh[5][1]),k);p.x+=.03*Math.sin(T*.9);
 const sk=SHAKE.reduce((a,[q,m])=>{const d=T-q;return a+(d>=0&&d<.5?m*Math.exp(-d*9)*Math.sin(d*70):0);},0);p.y+=sk;l.y+=sk*.6;
 const d=l.clone().sub(p).normalize(),r=d.clone().cross(V([0,1,0])).normalize(),u=r.clone().cross(d),F=l,vy=sh[9]||0,lp=s.lp||(s.lp=s.L.position.clone());cam.fov=sh[6];cam.updateProjectionMatrix();
 R.autoClear=true;R.setRenderTarget(RB);R.setClearColor(0,1);R.clear();
 for(let i=0;i<N;i++){const q=Math.sqrt((i+.5)/N)*sh[7],th=i*2.39996;cam.position.copy(p).addScaledVector(r,q*Math.cos(th)).addScaledVector(u,q*Math.sin(th));cam.up.copy(u);cam.lookAt(F);cam.setViewOffset(W,H,((i*.7549)%1)-.5,((i*.5698)%1)-.5+vy,W,H);
  R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=i%2==0;if(i%2==0)s.L.position.copy(lp).add(V([Math.cos(th),0,Math.sin(th)]).multiplyScalar(.5*Math.sqrt((i+.5)/N)));
  R.autoClear=true;R.setRenderTarget(RA);R.render(s.S,cam);R.autoClear=false;qm.uniforms.t.value=RA.texture;qm.uniforms.k.value=1/N;qm.uniforms.f.value=0;R.setRenderTarget(RB);R.render(Q,qc);}
 s.L.position.copy(lp);R.setRenderTarget(null);R.setClearColor(0,1);R.clear();qm.uniforms.t.value=RB.texture;qm.uniforms.k.value=1.16;qm.uniforms.f.value=1;qm.uniforms.s.value=(T*30%97);R.render(Q,qc);}
/* ---- overlay: sticker text, navy outline ---- */
const sml=document.createElement('canvas');sml.width=135;sml.height=240;const sx=sml.getContext('2d');const out=document.getElementById('o'),X=out.getContext('2d'),NAVY='#141a38';
const font=(w,s)=>`${w} ${s}px Inter,"Noto Color Emoji",Arial`,bk=x=>back(x);
function pop(cx,cy,k,f,rot=0){if(k<=0)return;X.save();X.translate(cx,cy);X.rotate(rot);X.scale(k,k);f();X.restore();}
function ink(txt,x,y,col,lw){X.lineJoin='round';X.lineWidth=lw;X.strokeStyle=NAVY;X.strokeText(txt,x,y);X.fillStyle=col;X.fillText(txt,x,y);}
function big(txt,y,size,col='#fff',k=1,rot=0){X.textAlign='center';X.textBaseline='middle';pop(540,y,k,()=>{X.font=font(900,size);const w=X.measureText(txt).width;if(w>940)X.font=font(900,size*940/w);X.shadowColor='rgba(20,26,56,.35)';X.shadowBlur=0;X.shadowOffsetY=size*.07;ink(txt,0,0,col,size*.2);X.shadowColor='transparent';X.shadowOffsetY=0;},rot);}
function plate(txt,y,size,bg,fg,k,rot=0){pop(540,y,k,()=>{X.font=font(900,size);const w=Math.min(950,X.measureText(txt).width+size*.9),h=size*1.5;X.fillStyle='rgba(20,26,56,.3)';X.beginPath();X.roundRect(-w/2,-h/2+10,w,h,h*.3);X.fill();X.fillStyle=bg;X.beginPath();X.roundRect(-w/2,-h/2,w,h,h*.3);X.fill();X.lineWidth=6;X.strokeStyle='#fff';X.stroke();X.fillStyle=fg;X.textAlign='center';X.textBaseline='middle';X.fillText(txt,0,size*.05);},rot);}
function stamp(txt,y,t,size){if(t<0)return;X.globalAlpha=cl(t/.07);plate(txt,y,size,'#f0283c','#fff',1+1.3*Math.pow(1-cl(t/.16),2),-.07);X.globalAlpha=1;}
function small(txt,y,a=1,size=30){X.globalAlpha=a;X.font=font(700,size);const w=X.measureText(txt).width+44;X.fillStyle='rgba(20,26,56,.78)';X.beginPath();X.roundRect(540-w/2,y-size*.9,w,size*1.8,size*.9);X.fill();X.textAlign='center';X.textBaseline='middle';X.fillStyle='#fff';X.fillText(txt,540,y+1);X.globalAlpha=1;}
function caption(c,t){const cu=CUES[c-1];let i=-1;cu.forEach((q,j)=>{if(t>=q[0]-.06)i=j;});if(i<0)return;const q=cu[i];if(t>q[1]+.45)return;const ws=q[2].split(' ').map(w=>({y:w.includes('~'),w:w.replace(/~/g,'')})),n=ws.reduce((a,w)=>a+w.w.length+1,0);let a=0;for(const w of ws){w.s=q[0]+(q[1]-q[0])*a/n;a+=w.w.length+1;}
 X.font=font(900,62);X.textBaseline='middle';X.textAlign='left';const sp=X.measureText(' ').width,mw=900;ws.forEach(w=>w.m=X.measureText(w.w).width);const tot=ws.reduce((a,w)=>a+w.m+sp,-sp),nl=Math.ceil(tot/mw),wrap=g=>{const o=[[]];let lw=0;for(const w of ws){if(lw+w.m>g&&o[o.length-1].length){o.push([]);lw=0;}o[o.length-1].push(w);lw+=w.m+sp;}return o;};let tgt=nl>1?tot/nl:mw,ln=wrap(tgt);while(ln.length>nl&&tgt<mw)ln=wrap(tgt=Math.min(mw,tgt+12));
 const k=.9+.1*bk((t-q[0]+.06)/.16);pop(540,c==6?1300:c==4&&t>1.88&&t<5.5?1275:1240,k,()=>ln.forEach((L,j)=>{const wd=L.reduce((a,w)=>a+w.m+sp,-sp);let x=-wd/2;const y=j*80-(ln.length-1)*40;for(const w of L){const on=t>=w.s;ink(w.w,x,y,on&&w.y?'#ffd93b':on?'#fff':'#c3cbe6',14);x+=w.m+sp;}}));}
function overlay(sh,t,T){const c=sh[0];
 if(c==1&&t<2.5){if(t<1.62){big('Summer Internship',372,108,'#fff');big('CHAHIYE? 👀',510,120,'#ffd93b',1+.03*Math.sin(t*9));}else stamp('LATE!',400,t-1.66,205);}
 if(c==1&&t>=2.5&&t<6.12){plate('LATE HO GAYE! 😭',372,92,'#f0283c','#fff',1,-.03);if(t>4.9)big('Applications OCTOBER tak 🔒',520,70,'#ffd93b',bk((t-5.05)/.22));else big('Zyadatar BADI companies',520,70,'#fff',bk((t-2.95)/.22));}
 if(c==1&&t>=6.12&&t<7.5)big('PARTY HO GAYI? 🎉',392,112,'#fff',bk((t-6.2)/.2));
 if(c==1&&t>=7.5){if(t<9.15)plate('HIRING CALENDAR 2027',372,74,'#ffc83d',NAVY,bk((t-7.6)/.22));else big('JOB BHI MISS? 😱',410,108,'#ff5d6c',bk((t-9.28)/.2),-.03);}
 if(c==2&&t<3.75){big('JAN – MAR',372,124,'#ffd93b',bk((t-.1)/.25));if(t>1.6)big('Naya budget, nayi openings',498,60,'#fff',bk((t-1.7)/.25));}
 if(c==2&&t>=3.75&&t<6.78){big(Math.round(71*pr(t,3.85,.9))+'%',410,230,'#ffd93b',1+.06*bump(t,4.7,.3));big('employers team badhayenge',580,62,'#fff',bk((t-4.9)/.25));small('ManpowerGroup, Jan–Mar 2027 · sabhi industries',664,pr(t,4.0,.3));}
 if(c==2&&t>=6.78){big('Job chahiye?',392,104,'#fff',bk((t-6.85)/.22));if(t>7.8)plate('AAJ SE APPLY! 🚀',540,80,'#19b8a6','#fff',bk((t-7.84)/.22),-.03);}
 if(c==3){big('APR – JUN',372,124,'#ffd93b',bk((t-.05)/.25));if(t>1.5&&t<3.2)big('Appraisal ➜ log switch',498,62,'#fff',bk((t-1.55)/.25));if(t>=3.2&&t<4.9)plate('KURSI KHAALI!',520,76,'#f0283c','#fff',bk((t-3.9)/.22));if(t>=5.0)plate('Ab TUMHARI 😎',520,76,'#19b8a6','#fff',bk((t-5.15)/.22));}
 if(c==4&&t<1.88)big('Yeh kab KHULEGA? 🤔',392,100,'#fff',bk((t-.1)/.22));
 if(c==4&&t>=1.88&&t<5.5){big('Internship 2028',372,104,'#fff',bk((t-2.05)/.25));if(t>3.4)plate('JUN – OCT 2027 mein',500,62,'#27c98a',NAVY,bk((t-3.5)/.25));small('2027 season ke hisaab se · company ki site check karo',1405,pr(t,2.4,.3));}
 if(c==4&&t>=5.5){big('Is baar',372,92,'#fff',bk((t-5.6)/.2));plate('MISS MAT KARNA! 🔔',510,84,'#19b8a6','#fff',bk((t-5.85)/.22),-.03);}
 if(c==5&&t<2.35){big('JUL – AUG',372,124,'#ffd93b',bk((t-.05)/.25));if(t>1)big('Campus registration',498,72,'#fff',bk((t-1.12)/.25));}
 if(c==5&&t>=2.35&&t<5.35){big('DIWALI 🪔',372,124,'#ffd93b',bk((t-2.45)/.25));if(t<4.35)big('Hiring thodi slow 🐢',498,72,'#fff',bk((t-3.1)/.25));else plate('REVISION TIME 📚',505,70,'#7a5cff','#fff',bk((t-4.42)/.22));}
 if(c==5&&t>=5.35){if(t>6.5)big('IIT PLACEMENTS',372,112,'#ffd93b',bk((t-6.6)/.25));if(t>7.3)big('shuru! 🎓',490,92,'#fff',bk((t-7.4)/.25));if(t>6.5)small('Baaki colleges ki dates alag ho sakti hain',1400,pr(t,6.8,.3));}
 if(c==6){if(t<3.1){if(t<1.5)big('Taiyari KAB?',400,120,'#fff',bk((t-.2)/.25));else big('3 MAHINE PEHLE!',400,112,'#ffd93b',bk((t-1.6)/.22));}
  else if(t<4.86){big('Internship',380,112,'#fff',bk((t-3.15)/.22));if(t>4)plate('MARCH se taiyari',505,68,'#ffc83d',NAVY,bk((t-4.05)/.22));}
  else if(t<6.4){big('Campus placement',380,112,'#fff',bk((t-4.9)/.22));if(t>5.7)plate('MAY se taiyari',505,68,'#ffc83d',NAVY,bk((t-5.75)/.22));}
  else{big('Job chahiye?',380,112,'#fff',bk((t-6.5)/.22));if(t>7.5)plate('AAJ SE! 🔥',510,92,'#f0283c','#fff',bk((t-7.7)/.22),-.03);}}
 if(c==7){big('Tumhara target month?',380,84,'#fff',bk((t-.05)/.25));if(t>1.6)plate('Comment karo 👇',500,70,'#ffc83d',NAVY,bk((t-1.74)/.22));if(t>2.4)plate('Follow @dsalgo_ai',618,60,'#7a5cff','#fff',bk((t-2.5)/.22));}
 if(!(c==7&&t>4.6))caption(c,t);X.globalAlpha=.85;X.font=font(800,28);X.textAlign='center';X.textBaseline='middle';ink('@dsalgo_ai',540,1462,'#fff',6);X.globalAlpha=1;}
const SRT=SH.map(s=>({s,a:at(s[0],s[1])})).sort((p,q)=>p.a-q.a);SRT.forEach((q,i)=>q.b=i+1<SRT.length?SRT[i+1].a:TOTAL);
window.frame=(T,N)=>{let q=SRT[0];for(const z of SRT)if(T>=z.a-1e-4)q=z;const sh=q.s,t=T-S0[sh[0]-1];gl(sh,t,N,T,sm((T-q.a)/(q.b-q.a)*.94+.03));
 X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.drawImage(R.domElement,0,0);sx.filter='brightness(.8) contrast(2.2) blur(3px)';sx.drawImage(R.domElement,0,0,135,240);X.globalCompositeOperation='screen';X.globalAlpha=.3;X.imageSmoothingQuality='high';X.drawImage(sml,0,0,W,H);X.globalCompositeOperation='source-over';X.globalAlpha=1;const f=T-q.a;if(f<.08&&T>.1){X.fillStyle=`rgba(255,255,255,${.35*(1-f/.08)})`;X.fillRect(0,0,W,H);}
 overlay(sh,t,T);return out.toDataURL('image/jpeg',.95).slice(23);};
