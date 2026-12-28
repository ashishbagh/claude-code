// voice clips (assets/audio/vo) and phrase cues, seconds local to each clip. ~word~ = yellow
window.D=[9.84,6.888,7.848,9.984,2.328,9.816,11.664,9.816,6.384,8.208,17.904];
window.GAP=[.75,.65,.65,.8,1.6,.75,.8,.8,.8,1.7,1.5];      // silence after each clip
// extra pauses inside clips: [after phrase n (from 0), seconds]; everything after the pause shifts with it
const PZ=[[[2,.3],[4,.25]],[[1,.4]],[[0,.2],[2,.3],[3,.3]],[[0,.35],[1,.35]],[],[[1,.45],[3,.45]],[[0,.4],[1,.25],[2,.3]],[[0,.3],[2,.35],[4,.25]],[[1,.3]],[[1,.3],[2,.35]],[[1,.25],[3,.2],[5,.25],[7,.15]]];
window.CUES=[
[[0,1.05,"Sunday ki raat,"],[1.45,2.26,"paune barah baje."],[2.5,4.12,"Airport khachakhach bhara hai!"],[4.48,6.08,"Aur agle kuch ghanton mein"],[6.39,8.62,"~287~ ~flights~..."],[9,9.84,"~cancel~ ho jayengi!"]],
[[0,1.93,"Kyunki ek ~security~ ~guard~ ne"],[2.23,4.36,"galti se poori building band kar di!"],[4.88,5.53,"Aur woh guard..."],[6.04,6.89,"~tumne~ rakha hai."]],
[[.27,1.2,"Rule simple hai."],[1.59,3.55,"Har server apni ~health~ ~report~ bhejta hai."],[3.85,5.37,"Report aayi, to server chalu."],[5.74,6.58,"Report nahi aayi?"],[6.85,7.85,"~Server~ ~band!~"]],
[[0,3.12,"Us raat guard ne ek routine ~security~ ~scan~ chalaya."],[3.46,5.62,"Scan ne ek chhupa hua ~bug~ jaga diya."],[6.05,8.11,"Aur dher saare servers ki report"],[8.46,9.98,"~ek~ ~saath~ aani band!"]],
[[0,1.36,"Interview mein yahi poocha jaata hai:"],[1.69,2.33,"~ab~ ~kya~ ~karoge?~"]],
[[0,1.78,"Sabse pehle yahi dimaag mein aata hai:"],[1.94,3.52,"jiski report nahi, use band kar do."],[4.03,5.3,"Ek server ho, to sahi hai."],[5.41,6.57,"Par ~sab~ ~ek~ ~saath?~"],[7.07,8.18,"To tumne khud hi"],[8.51,9.82,"~poora~ ~cloud~ band kar diya!"]],
[[0,3.06,"13 December ko ~Microsoft~ ~Azure~ mein yahi hua."],[3.54,6.45,"Koi hacker nahi, unka ~apna~ security scan!"],[6.69,9.18,"Kareeb ~11~ ~ghante,~ services thap."],[9.7,11.66,"Data safe tha, bas khul nahi raha tha."]],
[[0,.82,"To sahi jawab?"],[1.2,2.06,"~Ek~ ~limit!~"],[2.34,4.59,"Ek baar mein thode se servers hi band hone do."],[4.85,6.86,"Kyunki jab sab ek saath beemar dikhein,"],[7.21,8.45,"to shayad server nahi..."],[8.77,9.82,"~checker~ beemar hai!"]],
[[0,.92,"Aur yaad rakho,"],[1.19,3.51,"security scan bhi ek ~deployment~ hai."],[3.85,4.68,"Pehle ek server,"],[4.93,5.41,"phir das,"],[5.67,6.38,"phir ~sab.~"]],
[[0,1.2,"To us raat,"],[1.34,3.1,"cloud ko kisi ~hacker~ ne nahi..."],[3.26,5.34,"~bina~ ~limit~ wale guard ne giraya."],[5.9,8.2,"Bas, yahi thi ~Part~ ~2~ ki kahani."]],
[[.12,1.12,"Ab ~Part~ ~3~ mein,"],[1.38,2.76,"ek bilkul ~nayi~ kahani!"],[3.07,4.35,"Saal 2012."],[4.67,7.72,"America ki ek ~trading~ ~company.~"],[7.82,9.09,"8 servers mein se,"],[9.3,10.99,"ek par ~purana~ ~code~ reh gaya."],[11.31,13.85,"Aur 45 minute mein ~44~ ~crore~ ~dollar~"],[14.32,14.62,"~swaha!~"],[14.97,16,"Kaise? Woh Part 3 mein."],[16.23,17.9,"~@dsalgo_ai~ ko follow kar lo."]]];
window.SHORT=typeof location!='undefined'&&location.search=='?short';   // opening of the short cut
window.PAUSE=PZ.map((l,c)=>l.map(([n,d])=>[+((CUES[c][n][1]+CUES[c][n+1][0])/2).toFixed(3),d]));
window.WARP=(c,t)=>t+PAUSE[c-1].reduce((a,[x,d])=>a+(t>x?d:0),0);            // clip time -> time with pauses
window.UNWARP=(c,t)=>{for(const [x,d] of PAUSE[c-1]){if(t<=x)return t;if(t<x+d)return x;t-=d;}return t;};
window.S0=[];{let t=0;D.forEach((d,i)=>{S0.push(+t.toFixed(3));t+=WARP(i+1,d)+GAP[i];});window.TOTAL=+t.toFixed(3);}

if(window.SHORT)CUES[0][4][0]=6.2;
