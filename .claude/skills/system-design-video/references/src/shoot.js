const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:800},deviceScaleFactor:1});
for(const n of ['hook','nodes','layout','structure']){await p.goto('file://'+__dirname+'/'+n+'.html');await p.screenshot({path:__dirname+'/../'+n+'.png',fullPage:true});}
await b.close();})();
