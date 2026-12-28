// node render.js still <samples> <outdir> t1 t2 …   |   node render.js clip <samples> <out.mp4> <firstFrame> <endFrame>
const{chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs');
(async()=>{const[mode,N,out,...r]=process.argv.slice(2);const b=await chromium.launch({args:['--allow-file-access-from-files','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1080,height:1920}});p.setDefaultTimeout(300000);p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()=='error')console.log('ERR',m.text().slice(0,600))});await p.goto('file://'+__dirname+'/film.html'+(process.env.SHORT?'?short':''));
await p.evaluate(()=>{const x=document.createElement('canvas').getContext('2d');for(const w of[600,700,800,900]){x.font=w+' 20px Inter';x.fillText('a',0,9);}});
const fr=t=>p.evaluate(([t,n])=>frame(t,n),[t,+N]);
if(mode=='still'){fs.mkdirSync(out,{recursive:true});for(const t of r){const a=Date.now(),d=await fr(+t);fs.writeFileSync(`${out}/${(+t).toFixed(2).padStart(6,'0')}.jpg`,Buffer.from(d,'base64'));console.log(t,Date.now()-a,'ms');}}
else{const[f0,f1]=r.map(Number),tmp=out.replace('.mp4','.part.mp4'),ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-threads','1','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-r','30',tmp],{stdio:['pipe','inherit','inherit']});
for(let f=f0;f<f1;f++){const d=Buffer.from(await fr(f/30),'base64');if(!ff.stdin.write(d))await new Promise(z=>ff.stdin.once('drain',z));if((f-f0)%30==0)console.log(f);}ff.stdin.end();const c=await new Promise(z=>ff.on('close',z));if(c)process.exit(1);fs.renameSync(tmp,out);console.log('done',out);}
await b.close();})().catch(e=>{console.log('FAIL',e.message.slice(0,800));process.exit(1)});
