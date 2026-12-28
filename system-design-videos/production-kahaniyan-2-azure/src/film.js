// Timeline: SHOTS cut on the narration; everything is a pure function of the global time T.
const W=1080,H=1920,R=new THREE.WebGLRenderer({canvas:document.createElement('canvas'),antialias:false,preserveDrawingBuffer:true});R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;
const G=[.1,1,.5],RD=[1,.09,.05],OFF=[.0,.0,.0],BL=[.25,.8,1],AM=[1,.55,.08];const hs=(r,c)=>{const x=Math.sin(r*127.1+c*311.7)*43758.5453;return x-Math.floor(x);};
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),allG=()=>G,allR=()=>RD;
const no=()=>99,go=(a,sp=.05)=>(r,i)=>a+r*.12+i*sp;
const PILL={r:'#ff4a3d',g:'#37e08a',b:'#6fd3ff',y:'#ffc83d'};
// [clip, from, to, set, camA, camB, fov, focus, aperture, state(local t), pill, extra]
const HI=[[.5,5.6,7.5],[0,.6,-6]],C=(p,l)=>[p,l];
const SH=[
[1,0,4.31,'board',C([.9,1.5,7.6],[.08,2.95,0]),C([.55,1.55,7.0],[.06,2.95,0]),48,7.3,.05,t=>({flip:no,red:0}),null,-35],
[1,4.31,8.82,'board',C([-.6,1.9,6.6],[0,2.95,0]),C([.35,1.65,6.9],[.04,2.95,0]),48,6.8,.055,t=>({flip:go(4.7,.03),red:pr(t,5,2.2)}),null,-35],
[1,8.82,9.96,'board',C([.75,2.55,3.9],[.42,2.75,0]),C([.7,2.6,3.5],[.44,2.75,0]),44,3.8,.06,t=>({flip:()=>-9,red:1}),null],
[2,0,2.15,'sw',C([-2.3,2.3,6.1],[-.6,1.95,.8]),C([-1.7,2.35,5.4],[-.55,2.0,.8]),40,3.2,.06,t=>({lev:0,cover:0,reach:0}),null,20,[-.7,2.2,1.5]],
[2,2.15,3.95,'sw',C([2.3,2.5,5.6],[-.4,1.95,.4]),C([1.9,2.3,4.9],[-.35,1.8,.4]),42,4.4,.05,t=>({lev:Math.min(1,Math.pow(cl((t-2.95)/.32),2.6)),cover:0,reach:pr(t,2.2,.5)}),['EK GALTI','r'],120],
[2,3.95,4.75,'hall',C([1.2,4.6,7.6],[0,.9,-3]),C([1.1,4.5,7.3],[0,.9,-3]),44,8.5,.05,t=>({rack:(r,c)=>t>3.98+r*.035?OFF:G,hero:null,light:1-.93*pr(t,4,.5)}),['POORI BUILDING BAND','r']],
[2,4.75,7.05,'badge',C([.5,1.9,5.6],[0,1.95,0]),C([.0,1.3,3.7],[0,1.25,0]),42,4.6,.06,t=>({swing:Math.exp(-(t-4.75)*1.1),stamp:0}),null,215],
[3,0,1.5,'hall',C([-1.8,3.6,8],[0,1,-2]),C([-1.2,3.2,7.2],[0,1,-2]),44,7.5,.03,t=>({rack:allG,hero:'ok'}),null,60],
[3,1.5,3.7,'hall',C([1.1,2.0,5.7],[-.06,1.25,.8]),C([.85,1.9,5.0],[-.06,1.3,.8]),42,3.0,.05,t=>({rack:allG,hero:'ok',pop:Math.sin(cl((t-2.35)/.5)*Math.PI)}),['HAR SERVER · HEALTH REPORT','g'],130],
[3,3.7,5.6,'hall',C([-.75,2.0,5.6],[-.06,1.25,.8]),C([-.55,1.9,5.1],[-.06,1.3,.8]),42,3.4,.05,t=>({rack:allG,hero:'ok'}),['REPORT AAYI = CHALU','g'],130],
[3,5.6,6.75,'hall',C([1.1,2.4,5.5],[-.06,1.25,.8]),C([.95,2.1,4.9],[-.06,1.3,.8]),42,3.4,.05,t=>({rack:allG,hero:'q',pop:Math.sin(cl((t-5.6)/.4)*Math.PI)*.6}),['REPORT NAHI AAYI','r'],130],
[3,6.75,7.97,'hall',C([.95,2.1,4.9],[-.06,1.3,.8]),C([1.05,2.4,5.7],[-.06,1.25,.8]),42,3.5,.05,t=>({rack:allG,hero:t<6.95?'q':'off',light:t<6.95?1:.45}),['REPORT NAHI = SERVER BAND','r'],130],
[4,0,1.65,'sw',C([-2.6,2.1,5.6],[-.5,1.95,.8]),C([-2.2,2.2,5.0],[-.5,2.0,.8]),40,2.6,.06,t=>({lev:0,cover:0,reach:0}),null,20,[-.7,2.2,1.5]],
[4,1.65,3.4,'hall',C([1.3,3.9,8.2],[0,.9,-2]),C([.9,3.5,7.6],[0,.9,-2]),44,7.5,.03,t=>({rack:(r,c)=>{const z=-1.9-r*1.75,s=4.5-13*cl((t-1.7)/1.7);return Math.abs(z-s)<1.4?BL:G;},hero:null,scan:4.5-13*cl((t-1.7)/1.7)}),['ROUTINE SECURITY SCAN','b'],70],
[4,3.4,5.85,'bug',C([1.2,2.1,4.5],[0,.25,.2]),C([.75,1.05,2.9],[.1,.4,.5]),42,3.1,.06,t=>({wake:pr(t,4.75,.5)}),['CHHUPA HUA BUG','r'],90],
[4,5.85,10.13,'hall',C([1.0,3.0,7.4],[0,1,-1.5]),C([.4,6.4,9.0],[0,.3,-5]),46,8.5,.03,t=>({rack:(r,c)=>t>6.1+3.0*Math.pow(hs(r,c),.55)?RD:G,hero:null}),['REPORTS: BAND','r'],110],
[5,0,3.08,'hall',C([.2,5.4,8.6],[0,.3,-4]),C([-.2,3.6,7.4],[0,.8,-3]),46,8,.03,t=>({rack:allR,hero:null,light:.75}),null,0],
[6,0,3.95,'hall',C([1.1,2.4,5.8],[-.06,1.25,.8]),C([.85,2.0,4.9],[-.06,1.3,.8]),42,3.7,.05,t=>({rack:allG,hero:t<2.75?'q':'off',light:t<2.75?1:.6}),['PEHLA JAWAB','y'],120],
[6,3.95,5.35,'hall',C([-1.3,3.4,7.6],[0,1.1,-1]),C([-1.1,3.2,7.2],[0,1.1,-1]),44,6.4,.05,t=>({rack:allG,hero:'off'}),['1 SERVER · SAHI ✓','g'],80],
[6,5.35,7.0,'hall',C([.2,5.0,8.8],[0,.4,-4]),C([.1,5.6,9.2],[0,.3,-4.5]),46,8.5,.03,t=>({rack:(r,c)=>t>5.45+.7*hs(r,c)?RD:G,hero:null}),['SAB EK SAATH?','r'],110],
[6,7.0,8.35,'sw',C([2.2,2.4,5.4],[-.4,1.95,.4]),C([1.8,2.2,4.7],[-.35,1.75,.4]),42,4,.05,t=>({lev:Math.min(1,Math.pow(cl((t-7.5)/.3),2.6)),cover:0,reach:1}),['TUMNE KHUD','r'],120],
[6,8.35,9.97,'hall',C([.1,5.6,9.0],[0,.3,-4.5]),C([.05,5.2,8.6],[0,.3,-4.5]),46,8.5,.03,t=>({rack:(r,c)=>t>8.4+r*.03?OFF:RD,hero:null,light:.8-.7*pr(t,8.4,.6)}),null,90],
[7,0,3.31,'azure',C([-.9,2.5,8.1],[0,2.55,0]),C([.4,2.6,7.3],[0,2.55,0]),46,5.6,.05,t=>({flip:go(.1,.035),red:0}),null,110],
[7,3.31,6.6,'hall',C([1.6,3.6,8.4],[0,.9,-2]),C([.9,3.2,7.4],[0,.9,-2]),44,7.5,.03,t=>({rack:(r,c)=>{const s=4.5-34*cl((t-3.6)/2.9),z=-1.9-r*1.75;return z>s+1?RD:Math.abs(z-s)<1.2?BL:G;},hero:null,scan:4.5-34*cl((t-3.6)/2.9)}),['HACKER NAHI · APNA SCAN','b'],70],
[7,6.6,9.55,'clock',C([1.1,2.0,7.6],[0,2.0,0]),C([.35,2.1,6.6],[0,2.0,0]),44,5,.06,t=>({min:1370+670*pr(t,6.8,2.2),cash:0}),null,80],
[7,9.55,11.81,'hall',C([1.1,2.3,5.6],[-.06,1.25,.8]),C([.8,1.95,4.8],[-.06,1.3,.8]),42,3.4,.05,t=>({rack:(r,c)=>OFF,hero:'off',card:'x',light:.55,pop:Math.sin(cl((t-9.7)/.5)*Math.PI)*.6}),['DATA SAFE · ACCESS BAND','y'],130],
[8,0,1.15,'hall',C([.1,4.6,8.4],[0,.5,-4]),C([.1,4.2,8.0],[0,.5,-4]),46,8,.03,t=>({rack:allR,hero:null,light:.8}),['SAHI JAWAB?','y'],60],
[8,1.15,4.73,'sw',C([1.5,2.4,6.4],[.1,2.0,.2]),C([.9,2.2,5.6],[.1,1.95,.2]),42,4.4,.045,t=>({guard:0,lev:.035*Math.abs(Math.sin(t*16))*pr(t,2.4,.2)*(1-pr(t,3.4,.3)),cover:t<1.2?0.001:Math.min(1,Math.pow(cl((t-1.2)/.35),2))}),['LIMIT = THODE SE SERVER HI BAND','g'],15],
[8,4.73,7.05,'hall',C([-.9,4.2,8.2],[0,.7,-3]),C([-.4,3.8,7.6],[0,.7,-3]),46,8,.03,t=>({rack:(r,c)=>t>4.8+.8*hs(r,c)?RD:G,hero:null}),['SAB EK SAATH BEEMAR?','r'],100],
[8,7.05,9.97,'badge',C([-.6,1.8,5.2],[0,1.75,0]),C([.1,1.55,4.1],[0,1.6,0]),42,4.5,.06,t=>({swing:.5*Math.exp(-(t-7.05)*1.4),stamp:pr(t,8.85,.22)}),null,140],
[9,0,3.69,'hall',C([1.2,3.8,8.2],[0,.9,-2]),C([.9,3.4,7.8],[0,.9,-2]),44,7.5,.03,t=>({rack:allG,hero:null,scan:t>1.2?.8-2*pr(t,1.2,2):null}),['SCAN BHI EK DEPLOYMENT HAI','b'],70],
[9,3.69,6.584,'hall',C([.3,5.2,8.8],[0,.4,-4]),C([.1,5.9,9.4],[0,.2,-5]),46,8.5,.03,t=>({rack:(r,c)=>{const k=r==0&&c==7?3.85:(r<2&&Math.abs(c-7)<=2)?4.93:5.67+.02*r;return t>k?mix(BL,G,pr(t,k+.5,.3)):[.10,.14,.17];},hero:null}),null,60],
[10,0,3.19,'hall',C([.9,3.6,8.2],[0,.9,-2]),C([.3,4.4,8.4],[0,.7,-3]),46,8,.03,t=>({rack:allR,hero:null,light:.8}),null,60],
[10,3.19,5.63,'sw',C([2.3,2.5,5.6],[-.4,1.95,.4]),C([1.8,2.25,4.7],[-.35,1.8,.4]),42,4.3,.05,t=>({lev:Math.min(1,Math.pow(cl((t-4.6)/.32),2.6)),cover:0,reach:pr(t,3.3,.5)}),['BINA LIMIT WALA GUARD','r'],120],
[10,5.63,99,'fin',C([.8,2.5,7.9],[0,2.5,0]),C([.0,2.6,7.3],[0,2.5,0]),46,5.7,.05,t=>({flip:go(5.7,.03),red:0}),null,-10],
[11,0,7.78,'story',C([-.9,2.5,8.0],[0,2.55,0]),C([.3,2.6,7.1],[0,2.55,0]),46,5.7,.05,t=>({flip:go(.15,.03),red:0}),['AB NAYI KAHANI','b'],90],
[11,7.78,11.16,'hall',C([1.1,2.6,6.2],[-.06,1.25,.8]),C([.85,2.0,4.9],[-.06,1.3,.8]),42,3.7,.05,t=>({rack:allG,hero:t<9.25?'ok':'q',card:t<9.25?'new':'old',pop:Math.sin(cl((t-9.25)/.4)*Math.PI)*.6}),['8 SERVERS · 1 PAR PURANA CODE','y'],120],
[11,11.16,14.8,'clock',C([.9,1.8,8.2],[0,2.0,0]),C([.2,2.0,7.0],[0,2.0,0]),46,5.4,.05,t=>({min:570+45*pr(t,11.4,2.0),cash:t>12.7?1:0,ct:Math.max(0,t-12.7)}),['PART 3 MEIN','y'],-120],
[11,14.8,99,'follow',C([.8,2.5,8.0],[0,2.5,0]),C([.0,2.6,7.2],[0,2.5,0]),46,5.7,.05,t=>({flip:go(14.9,.03),red:0}),null,85]];
const LIVE={};const getSet=n=>LIVE[n]||(LIVE[n]=SETS[n]());
const Q=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.ShaderMaterial({uniforms:{t:{value:null},k:{value:1},f:{value:0},s:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D t;uniform float k,f,s;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+s)*43758.5453);}void main(){vec3 c=min(texture2D(t,v).rgb,vec3(60.))*k;if(f>.5){float d=length((v-.5)*vec2(.8,1.));c*=1.12-.75*d*d*1.6;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h(v)-.5)*.022;}gl_FragColor=vec4(c,1.);}',blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,depthTest:false,depthWrite:false});Q.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),qm));
const rt=(o)=>new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,...o}),RA=rt({depthBuffer:true}),RB=rt({type:THREE.FloatType,depthBuffer:false});
const cam=new THREE.PerspectiveCamera(45,W/H,.1,90),V=a=>new THREE.Vector3(...a);
function gl(sh,t,N,T,k){const s=getSet(sh[3]),st=sh[9](t);s.upd(T,st);
 const p=V(sh[4][0]).lerp(V(sh[5][0]),k),l=V(sh[4][1]).lerp(V(sh[5][1]),k);p.x+=.03*Math.sin(T*.9);p.y+=.02*Math.sin(T*1.3+1);
 const sk=SHAKE.reduce((a,[q,m])=>{const d=T-q;return a+(d>=0&&d<.5?m*Math.exp(-d*9)*Math.sin(d*70):0);},0);p.y+=sk;l.y+=sk*.6;
 const d=l.clone().sub(p).normalize(),r=d.clone().cross(V([0,1,0])).normalize(),u=r.clone().cross(d),fo=V(sh[3]=='hall'?(st.hero?[0,1.4,1.72]:[0,1.4,-1.5]):sh[3]=='badge'?[0,1.7,0]:sh[3]=='sw'?(sh[12]||[0,2,.3]):sh[3]=='bug'?[.2,.5,.9]:[0,2.6,0]).sub(p).dot(d),F=p.clone().addScaledVector(d,fo),vy=sh[11]||0,lp=s.lp||(s.lp=s.L.position.clone());cam.fov=sh[6];cam.updateProjectionMatrix();
 R.autoClear=true;R.setRenderTarget(RB);R.setClearColor(0,1);R.clear();
 for(let i=0;i<N;i++){const q=Math.sqrt((i+.5)/N)*sh[8],th=i*2.39996;cam.position.copy(p).addScaledVector(r,q*Math.cos(th)).addScaledVector(u,q*Math.sin(th));cam.up.copy(u);cam.lookAt(F);cam.setViewOffset(W,H,((i*.7549)%1)-.5,((i*.5698)%1)-.5+vy,W,H);
  R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=i%4==0;if(i%4==0)s.L.position.copy(lp).add(V([Math.cos(th),0,Math.sin(th)]).multiplyScalar(.25*Math.sqrt((i+.5)/N)));
  R.autoClear=true;R.setRenderTarget(RA);R.render(s.S,cam);R.autoClear=false;qm.uniforms.t.value=RA.texture;qm.uniforms.k.value=1/N;qm.uniforms.f.value=0;R.setRenderTarget(RB);R.render(Q,qc);}
 s.L.position.copy(lp);R.setRenderTarget(null);R.setClearColor(0,1);R.clear();qm.uniforms.t.value=RB.texture;qm.uniforms.k.value=1.2;qm.uniforms.f.value=1;qm.uniforms.s.value=(T*30%97);R.render(Q,qc);}
const at=(c,t)=>S0[c-1]+WARP(c,t);
const SHAKE=[[at(2,3.27),.09],[at(3,6.95),.03],[at(6,7.8),.09],[at(6,8.95),.05],[at(8,1.55),.05],[at(8,9.07),.05],[at(10,4.92),.09]];
/* ---- overlay ---- */
const out=document.getElementById('o'),X=out.getContext('2d'),sml=document.createElement('canvas');sml.width=135;sml.height=240;const sx=sml.getContext('2d');
const font=(w,s,f='Inter')=>`${w} ${s}px ${f},"Noto Color Emoji",Arial`,bk=x=>{x=cl(x);const c=1.70158;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
function pop(cx,cy,k,f,rot=0){if(k<=0)return;X.save();X.translate(cx,cy);X.rotate(rot);X.scale(k,k);f();X.restore();}
function pill(txt,col,y,k){X.font=font(800,42);const w=X.measureText(txt).width+76;pop(540,y,k,()=>{X.fillStyle='rgba(6,12,16,.88)';X.strokeStyle=col;X.lineWidth=4;X.beginPath();X.roundRect(-w/2,-42,w,84,42);X.fill();X.stroke();X.fillStyle='#fff';X.textAlign='center';X.textBaseline='middle';X.fillText(txt,0,3);});}
function big(txt,y,size,col,k=1,cx=540){X.font=font(900,size);X.textAlign='center';X.textBaseline='middle';pop(cx,y,k,()=>{X.shadowColor='rgba(0,0,0,.85)';X.shadowBlur=26;X.shadowOffsetY=6;X.fillStyle=col;X.fillText(txt,0,0);X.fillText(txt,0,0);X.shadowColor='transparent';});}
function stamp(txt,y,t,size=104){if(t<0)return;const k=1+1.1*Math.pow(1-cl(t/.16),2);X.font=font(900,size);const w=X.measureText(txt).width+90;X.globalAlpha=cl(t/.08);pop(540,y,k,()=>{X.fillStyle='#e0231a';X.beginPath();X.roundRect(-w/2,-size*.78,w,size*1.56,22);X.fill();X.lineWidth=7;X.strokeStyle='#fff';X.beginPath();X.roundRect(-w/2+13,-size*.78+13,w-26,size*1.56-26,14);X.stroke();X.fillStyle='#fff';X.textAlign='center';X.textBaseline='middle';X.fillText(txt,0,6);},-.06);X.globalAlpha=1;}
function rules(y,t,on){const L=[['1','Report aayi  →  server chalu','#37e08a'],['2','Report nahi  →  server band','#ff4a3d'],['3','Aaj raat: sabki report band','#ffc83d']];L.forEach((q,i)=>{const k=bk((t-i*.13)/.3)*on;if(t-i*.13<=0)return;pop(540,y+i*112,k,()=>{X.fillStyle='rgba(8,13,18,.9)';X.strokeStyle='rgba(255,255,255,.16)';X.lineWidth=2;X.beginPath();X.roundRect(-420,-47,840,94,24);X.fill();X.stroke();X.fillStyle=q[2];X.beginPath();X.arc(-368,0,28,0,7);X.fill();X.fillStyle='#0a0f14';X.font=font(900,34);X.textAlign='center';X.textBaseline='middle';X.fillText(q[0],-368,2);X.fillStyle='#fff';X.font=font(700,42);X.textAlign='left';X.fillText(q[1],-318,2);});});}
function small(txt,y,a=1){X.globalAlpha=a*.86;X.font=font(600,29);X.textAlign='center';X.textBaseline='middle';X.shadowColor='#000';X.shadowBlur=10;X.fillStyle='#fff';X.fillText(txt,540,y);X.shadowColor='transparent';X.shadowBlur=0;X.globalAlpha=1;}
function caption(c,t){const cu=CUES[c-1];let i=-1;cu.forEach((q,j)=>{if(t>=q[0]-.06)i=j;});if(i<0)return;const q=cu[i];if(t>q[1]+.7)return;const ws=q[2].split(' ').map(w=>({y:w.includes('~'),w:w.replace(/~/g,'')})),n=ws.reduce((a,w)=>a+w.w.length+1,0);let a=0;for(const w of ws){w.s=q[0]+(q[1]-q[0])*a/n;a+=w.w.length+1;}
 X.font=font(800,58);X.textBaseline='middle';X.textAlign='left';const sp=X.measureText(' ').width,mw=930;ws.forEach(w=>w.m=X.measureText(w.w).width);const tot=ws.reduce((a,w)=>a+w.m+sp,-sp),nl=Math.ceil(tot/mw),wrap=g=>{const o=[[]];let lw=0;for(const w of ws){if(lw+w.m>g&&o[o.length-1].length){o.push([]);lw=0;}o[o.length-1].push(w);lw+=w.m+sp;}return o;};let tgt=nl>1?tot/nl:mw,ln=wrap(tgt);while(ln.length>nl&&tgt<mw)ln=wrap(tgt=Math.min(mw,tgt+12));
 X.shadowColor='rgba(0,0,0,.95)';X.shadowBlur=16;X.shadowOffsetY=4;ln.forEach((L,j)=>{const wd=L.reduce((a,w)=>a+w.m+sp,-sp);let x=540-wd/2;const y=1262+j*72-(ln.length-1)*30;for(const w of L){const k=cl((t-w.s)/.1);X.globalAlpha=.42+.58*k;X.fillStyle=w.y&&k>0?'#ffc83d':'#fff';X.fillText(w.w,x,y);X.fillText(w.w,x,y);x+=w.m+sp;}});X.globalAlpha=1;X.shadowColor='transparent';X.shadowBlur=0;X.shadowOffsetY=0;}
// white story tag with the Microsoft four-square mark (editorial use: names the company the story is about)
function msTag(y,k,txt,size=50){X.font=font(800,size);const q=size*.98,g=size*.09,w=X.measureText(txt).width+q+24+72,h=size*1.8;pop(540,y,k,()=>{X.shadowColor='rgba(0,0,0,.6)';X.shadowBlur=24;X.fillStyle='#fff';X.beginPath();X.roundRect(-w/2,-h/2,w,h,20);X.fill();X.shadowColor='transparent';X.shadowBlur=0;const a=(q-g)/2,x0=-w/2+36;[['#f25022',0,0],['#7fba00',1,0],['#00a4ef',0,1],['#ffb900',1,1]].forEach(([c,i,j])=>{X.fillStyle=c;X.fillRect(x0+i*(a+g),-q/2+j*(a+g),a,a);});X.fillStyle='#1b1f24';X.textAlign='left';X.textBaseline='middle';X.fillText(txt,x0+q+24,3);});}
function overlay(sh,t,T){const c=sh[0],a=t-sh[1];
 if(sh[10])pill(sh[10][0],PILL[sh[10][1]],312,sh[10]===undefined?0:.86+.14*bk(a/.22));
 if(c==1){const x=1-pr(t,8.55,.2);msTag(296,1,'Microsoft outage ki kahani');
  if(window.SHORT&&t<8.815){big('287 flights CANCEL',412,96,'#ff5a4a');big('Galti kiski? 👀',512,72,'#fff');}else if(t<4.305){big('Ek galti.',398,80,'#fff');big('287 flights CANCEL',488,92,'#ff5a4a');}else if(t<8.815){const n=Math.round(287*pr(t,5.2,2.2));big(String(n),420,140,'#ff5a4a',1+.05*Math.sin(cl((t-7.4)/.3)*3.14));big('flights cancel',514,50,'#fff');}else stamp('287 CANCEL!',460,t-8.95,110);
  if(t>5&&t<8.815)small('IndiGo, 14 Dec 2026 · Civil Aviation Ministry',1452,pr(t,5,.3));}
 if(c==2&&t>4.75){if(t<6)big('Aur woh guard…',330,84,'#fff',bk(a/.25));}
 if(c==3&&sh[1]==0)big('Rule simple hai',340,84,'#fff',bk((t-.27)/.25));
 if(c==5){rules(330,t+.4,1);const k=bk((t-1.6)/.22);if(t>1.6)big('Ab kya karoge?',790,112,'#ffc83d',k*(1+.04*Math.sin((t-1.6)*12)));if(t>2.1)small('Comment karo, phir aage dekho',890,pr(t,2.1,.2));}
 if(c==6&&sh[1]==0&&t>1.94)big('“Band kar do!”',430,92,'#fff',bk((t-2.55)/.25));
 if(c==6&&t>8.35)stamp('✕ GALAT JAWAB',420,t-8.9,96);
 if(c==7&&sh[1]==0)msTag(336,bk((t-.15)/.25),'Microsoft Azure outage',62);
 if(c==7&&t<11.7)small('Microsoft ki preliminary review, Dec 2026',1452,.95);
 if(c==7&&sh[1]==6.6)big('11 ghante band',330,104,'#ff5a4a',bk((t-6.9)/.25));
 if(c==9&&t>3.65){const q=[['1',3.85],['10',4.93],['SAB',5.67]];q.forEach(([w,z],i)=>{const x=250+i*290,on=t>z;if(i){X.fillStyle='rgba(255,255,255,.7)';X.font=font(800,60);X.textAlign='center';X.textBaseline='middle';X.fillText('→',x-145,380);}pop(x,380,on?.9+.1*bk((t-z)/.25):.86,()=>{X.fillStyle=on?'#37e08a':'rgba(10,16,20,.85)';X.strokeStyle=on?'#fff':'rgba(255,255,255,.35)';X.lineWidth=4;X.beginPath();X.roundRect(-100,-72,200,144,34);X.fill();X.stroke();X.fillStyle=on?'#05240f':'#fff';X.font=font(900,76);X.textAlign='center';X.textBaseline='middle';X.fillText(w,0,4);});});}
 if(c==10&&t>1.9&&t<3.19)big('Hacker nahi ❌',330,96,'#fff',bk((t-2.0)/.25));
 if(c==10&&t>=5.63){msTag(300,1,'Microsoft outage ki kahani');big('Kahani khatam ✓',430,92,'#37e08a',bk((t-6.0)/.25));}
 if(c==11&&t>=11.16&&t<14.8){big('45 minute',425,100,'#fff',bk((t-11.6)/.25));if(t>12.8)big('$44 crore swaha!',540,100,'#ff5a4a',bk((t-12.9)/.25));}
 if(c==11&&t>=14.8)big('Part 3 ke liye Follow 🔔',330,78,'#ffc83d',bk((t-15.4)/.25));
 caption(c,t);
 small('',0);X.globalAlpha=.6;X.font=font(700,28);X.textAlign='center';X.fillStyle='#fff';X.fillText('@dsalgo_ai',540,1400);X.globalAlpha=1;}
const SRT=SH.map(s=>({s,a:at(s[0],s[1])})).sort((p,q)=>p.a-q.a);SRT.forEach((q,i)=>q.b=i+1<SRT.length?SRT[i+1].a:TOTAL);
window.frame=(T,N)=>{let q=SRT[0];for(const z of SRT)if(T>=z.a-1e-4)q=z;const sh=q.s,t=UNWARP(sh[0],T-S0[sh[0]-1]);gl(sh,t,N,T,sm((T-q.a)/(q.b-q.a)*.94+.03));
 X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.filter='none';X.drawImage(R.domElement,0,0);
 sx.filter='brightness(.75) contrast(1.9) blur(3.4px)';sx.drawImage(R.domElement,0,0,135,240);X.globalCompositeOperation='screen';X.globalAlpha=.42;X.imageSmoothingQuality='high';X.drawImage(sml,0,0,W,H);X.globalCompositeOperation='source-over';X.globalAlpha=1;
 const g=X.createLinearGradient(0,0,0,H);[[0,.45],[.2,.32],[.32,0],[.55,0],[.66,.55],[.8,.68],[1,.85]].forEach(([p,a])=>g.addColorStop(p,`rgba(0,0,0,${a})`));X.fillStyle=g;X.fillRect(0,0,W,H);
 const f=T-q.a;if(f<.07&&T>.1){X.fillStyle=`rgba(255,255,255,${.16*(1-f/.07)})`;X.fillRect(0,0,W,H);}
 overlay(sh,t,T);if(T>TOTAL-.35){X.fillStyle=`rgba(0,0,0,${cl((T-TOTAL+.35)/.35)})`;X.fillRect(0,0,W,H);}
 return out.toDataURL('image/jpeg',.95).slice(23);};
