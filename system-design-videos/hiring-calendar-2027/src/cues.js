// voice clips (assets/audio/vo) and phrase cues, seconds local to each clip. ~word~ = yellow
window.D=[8.352,9.072,6.96,8.568,8.976,8.76,4.584];
window.GAP=[.3,.35,.35,.35,.35,.35,1.7];
window.CUES=[
[[0,1.58,"Happy New Year!"],[1.72,2.35,"~Party~ ho gayi?"],[2.8,4.27,"Ab thoda ~hiring~ ka trend dekhein?"],[4.69,6.58,"Kyunki ~galat~ ~month~ mein taiyari shuru ki,"],[6.73,8.3,"to ~poora~ ~saal~ nikal jayega!"]],
[[0,1.48,"~January~ se ~March:~"],[1.67,3.62,"naya budget, nayi openings."],[3.87,5.4,"~71~ ~percent~ employers"],[5.4,6.66,"team badhane wale hain."],[6.9,7.53,"Job chahiye?"],[7.84,9.05,"~Aaj~ ~se~ apply karo."]],
[[0,1.4,"~April~ se ~June:~"],[1.54,3.07,"appraisal ke baad log switch karte hain,"],[3.27,4.55,"aur unki kursi ~khaali~ hoti hai."],[4.74,6.9,"Woh kursi ~tumhari~ ho sakti hai!"]],
[[0,1.28,"Ab ~sabse~ ~badi~ ~galti.~"],[1.57,3.59,"Summer internship ke liye, summer mein apply kiya?"],[3.82,4.49,"~Late!~"],[4.77,6.5,"Badi companies agle saal ki internship"],[6.5,8.5,"~June~ se ~October~ mein hi khol deti hain."]],
[[0,2.12,"~July-August~ mein campus registration."],[2.56,4.24,"~Diwali~ par hiring thodi slow,"],[4.43,5.22,"to revision karo."],[5.52,6.55,"Aur ~1~ ~December~ se"],[6.55,8.9,"~IIT~ placements shuru!"]],
[[0,1.31,"To taiyari kab?"],[1.62,3,"~3~ ~mahine~ ~pehle!~"],[3.18,4.79,"Internship chahiye, to ~March~ se."],[4.93,6.32,"Campus placement, to ~May~ se."],[6.49,8.7,"Job chahiye, to ~aaj~ ~se!~"]],
[[0,1.42,"Tumhara target kaunsa month hai?"],[1.74,2.25,"~Comment~ karo."],[2.48,4.5,"Aur follow karo, ~@dsalgo_ai~"]]];
window.S0=[];{let t=0;D.forEach((d,i)=>{S0.push(+t.toFixed(3));t+=d+GAP[i];});window.TOTAL=+t.toFixed(3);}
