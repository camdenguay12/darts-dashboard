(()=>{"use strict";
const root=document.getElementById("worldApp");if(!root)return;
const mode=root.dataset.mode, rounds=["Round 1","Round 2","Round 3","Round 4","Quarterfinal","Semifinal","Final"], esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])), name=s=>s.replace(/^\(\d+\) /,""), key=(r,i)=>r+"-"+i, pct=(a,b)=>b?Math.round(100*a/b)+"%":"—";
let draw=[],results={},actual={},eliminated=new Set(),legs={},picks=load("wc27-picks",{}),draft=load("wc27-draft-v2",[]),query="",round=0,source="",updated=null,missing=0,publishedDraft=false;
function load(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{alert("Browser storage unavailable. Export your progress before leaving.");return false}}
const ballNumbers={"Luke Littler":1,"Gian van Veen":2,"Gerwyn Price":3,"Luke Humphries":4,"Jonny Clayton":5,"Michael van Gerwen":6,"Ross Smith":7,"James Wade":8,"Nathan Aspinall":9,"Stephen Bunting":10,"Wessel Nijman":11,"Martin Schindler":12,"Josh Rock":13,"Ryan Searle":14,"Danny Noppert":15,"Chris Dobey":16,"Kevin Doets":17,"Gary Anderson":18,"Luke Woodhouse":19,"Jermaine Wattimena":20,"Krzysztof Ratajski":21,"Damon Heta":22,"Dirk van Duijvenbode":23,"Rob Cross":24,"Cameron Menzies":25,"Niels Zonneveld":26,"Ryan Joyce":27,"Andrew Gilding":28,"William O’Connor":29,"Niko Springer":30,"Daryl Gurney":31,"Joe Cullen":32,"Dave Chisnall":33,"Ricardo Pietreczko":34,"Mike De Decker":35,"Peter Wright":36,"Michael Smith":37,"Karel Sedlacek":38,"Justin Hood":39,"Jeffrey de Graaf":40,"Sebastian Bialecki":41,"Callan Rydz":42,"Gabriel Clemens":43,"Kim Huybrechts":44,"James Hurrell":45,"Ricky Evans":46,"Brendan Dolan":47,"Mickey Mansell":48,"Madars Razma":49,"Raymond van Barneveld":50,"Scott Williams":51,"Bradley Brooks":52,"Mensur Suljovic":53,"Keane Barry":54,"Connor Scutt":55,"Alan Soutar":56,"Richard Veenstra":57,"Ritchie Edhouse":58,"Ian White":59,"Rob Owen":60,"Maik Kuivenhoven":61,"Cristo Reyes":62,"Max Hopp":63,"Lukas Wenig":64,"Cam Crabtree":65,"Tommy Morris":66,"Mario Vandenbogaerde":67,"Beau Greaves":68,"Tom Sykes":69,"Tom Bissell":70,"Charlie Manby":71,"Darryl Pilgrim":72,"Cor Dekker":73,"Christian Kist":74,"Joe Hunt":75,"Henry Coates":76,"Jim Long":77,"Darius Labanauskas":78,"Jimmy van Schie":79,"Alexander Merkx":80,"Leon Weber":81,"Owen Bates":82,"Adam Gawlas":83,"Jurjen van der Velde":84,"Greg Ritchie":85,"Jeffrey de Zwaan":86,"Derek Coulson":87,"Rusty-Jake Rodriguez":88,"Anton Ostlund":89,"Daniel Klose":90,"Paolo Nebrida":91,"Paul Krohne":92,"Archie Self":93,"Lisa Ashton":94,"Adam Sevada":95,"Raymond Smith":96,"Andras Borbely":97,"Jamai van den Herik":98,"Jesus Salate":99,"Ryuta Arihara":100,"Kaya Baysal":101,"David Cameron":102,"Kam Weng Cheng":103,"Mal Cuming":104,"Jack Drayton":105,"David Fidler":106,"Brayden Hall":107,"Gemma Hayter":108,"Dawid Herberg":109,"Brody Klinge":110,"Stef Kosters":111,"Fred Krueger":112,"Nitin Kumar":113,"Daniel Larsson":114,"Lok Yin Lee":115,"Man Lok Leung":116,"Jose Marques":117,"Gary Mawson":118,"David Munyua":119,"Haruki Muramatsu":120,"Christian Perez":121,"Vicky Pruim":122,"Ben Robb":123,"Motomu Sakai":124,"Fallon Sherrock":125,"Rudie van Staden":126,"Lihao Wen":127,"Carl Wilson":128};function playerLabel(n){const plain=name(n);return (ballNumbers[plain]?'<span class="wc-seed">'+ballNumbers[plain]+'</span> ':'')+esc(plain)}
function pair(r,i,w){return r===0?draw[i].map(name):[w[key(r-1,i*2)],w[key(r-1,i*2+1)]]}
function walk(w,fn){for(let r=0;r<7;r++)for(let i=0;i<64/2**r;i++)fn(r,i,key(r,i),pair(r,i,w))}
function reconcile(){actual={};eliminated=new Set();legs={};missing=0;walk(actual,(r,i,k,p)=>{const v=results[k];if(!v||!p.every(Boolean)||!p.includes(v.winner)||v.status!=="final")return;actual[k]=v.winner;eliminated.add(p.find(n=>n!==v.winner));if(v.legs&&p.every(n=>Number.isInteger(v.legs[n])&&v.legs[n]>=0)){p.forEach(n=>legs[n]=(legs[n]||0)+v.legs[n])}else missing++})}
function clean(){const w={};walk(w,(r,i,k,p)=>{if(typeof picks[k]==='string'&&p.includes(picks[k]))w[k]=picks[k]});picks=w}
function status(){return '<p class="wc-note">Results: '+(updated?esc(updated):"Awaiting tournament results")+' • <a href="'+esc(source)+'" target="_blank" rel="noopener">Official PDC draw ↗</a></p>'}
const preTournamentOdds={"Alan Soutar":-175,"Alexander Merkx":155,"Andrew Gilding":-400,"Lok Yin Lee":340,"Bradley Brooks":-200,"Paul Krohne":200,"Brendan Dolan":-177,"Ryuta Arihara":150,"Callan Rydz":-198,"Kaya Baysal":188,"Cameron Menzies":-300,"Jack Drayton":265,"Lukas Wenig":-1300,"Vicky Pruim":950,"Luke Humphries":-1400,"Owen Bates":920,"Luke Littler":-2500,"Christian Kist":1500,"Luke Woodhouse":-440,"Ben Robb":400,"Madars Razma":-162,"Paolo Nebrida":148,"Maik Kuivenhoven":-230,"Adam Sevada":215,"Martin Schindler":-350,"Mario Vandenbogaerde":335,"Max Hopp":-146,"Greg Ritchie":130,"Mensur Suljovic":-300,"Stef Kosters":290,"Ryan Searle":-118,"Tom Sykes":117,"Scott Williams":-156,"Jeffrey de Zwaan":145,"Sebastian Bialecki":-350,"Christian Perez":360,"Stephen Bunting":-400,"Motomu Sakai":360,"Wessel Nijman":-650,"Jamai van den Herik":500,"William O’Connor":-900,"Lihao Wen":700,"Connor Scutt":-250,"Carl Wilson":215,"Cristo Reyes":-130,"Archie Self":126,"Damon Heta":-300,"Anton Ostlund":280,"Danny Noppert":-800,"Brayden Hall":700,"Daryl Gurney":-560,"Andras Borbely":430,"Dave Chisnall":-1000,"Lisa Ashton":750,"Dirk van Duijvenbode":-2000,"Rudie van Staden":1600,"Gabriel Clemens":-235,"Mal Cuming":220,"Gary Anderson":-1300,"Jurjen van der Velde":950,"Michael Smith":-136,"Brody Klinge":120,"Michael van Gerwen":-2500,"Jose Marques":1480,"Mickey Mansell":-125,"Cam Crabtree":120,"Mike De Decker":-500,"Nitin Kumar":410,"Nathan Aspinall":-450,"Jimmy van Schie":370,"Niels Zonneveld":-650,"Gary Mawson":540,"Niko Springer":-138,"Tom Bissell":115,"Peter Wright":230,"Henry Coates":-215,"Keane Barry":-278,"Fallon Sherrock":245,"Gian van Veen":-1000,"Fred Krueger":650,"Richard Veenstra":-208,"Man Lok Leung":175,"Krzysztof Ratajski":-455,"Jim Long":330,"Karel Sedlacek":-667,"David Munyua":425,"Gerwyn Price":-909,"Raymond Smith":500,"Ross Smith":-667,"Rusty-Jake Rodriguez":425,"Jermaine Wattimena":-1111,"Jesus Salate":600,"Ian White":-455,"Kam Weng Cheng":310,"Chris Dobey":-600,"Cor Dekker":425,"Kevin Doets":-2000,"Dawid Herberg":1600,"Josh Rock":-370,"Adam Gawlas":340,"Jonny Clayton":-385,"Joe Hunt":350,"Kim Huybrechts":-400,"Haruki Muramatsu":360,"Justin Hood":-350,"Daniel Larsson":310,"Joe Cullen":130,"Tommy Morris":-143,"James Wade":-205,"Beau Greaves":192,"Jeffrey de Graaf":-600,"David Fidler":480,"Rob Cross":-235,"Derek Coulson":200,"Ricardo Pietreczko":-118,"Daniel Klose":110,"Ritchie Edhouse":110,"Darius Labanauskas":-113,"James Hurrell":135,"Charlie Manby":-146,"Ricky Evans":-120,"Darryl Pilgrim":112,"Rob Owen":-250,"David Cameron":225,"Raymond van Barneveld":-500,"Gemma Hayter":440,"Ryan Joyce":-333,"Leon Weber":310};const oddsSources={"Carl Wilson":"Oddschecker","Connor Scutt":"Oddschecker","Archie Self":"Oddschecker","Cristo Reyes":"Oddschecker","Anton Ostlund":"Oddschecker","Damon Heta":"Oddschecker","Brayden Hall":"Oddschecker","Danny Noppert":"Oddschecker","Andras Borbely":"Oddschecker","Daryl Gurney":"Oddschecker","Lisa Ashton":"Oddschecker","Dave Chisnall":"Oddschecker","Rudie van Staden":"Oddschecker","Dirk van Duijvenbode":"Oddschecker","Mal Cuming":"Oddschecker","Gabriel Clemens":"Oddschecker","Jurjen van der Velde":"Oddschecker","Gary Anderson":"Oddschecker","Brody Klinge":"Oddschecker","Michael Smith":"Oddschecker","Jose Marques":"Oddschecker","Michael van Gerwen":"Oddschecker","Cam Crabtree":"Oddschecker","Mickey Mansell":"Oddschecker","Nitin Kumar":"Oddschecker","Mike De Decker":"Oddschecker","Jimmy van Schie":"Oddschecker","Nathan Aspinall":"Oddschecker","Gary Mawson":"Oddschecker","Niels Zonneveld":"Oddschecker","Tom Bissell":"Oddschecker","Niko Springer":"Oddschecker","Henry Coates":"Oddschecker","Peter Wright":"Oddschecker","Fallon Sherrock":"OddsPortal","Keane Barry":"OddsPortal","Fred Krueger":"OddsPortal","Gian van Veen":"OddsPortal","Man Lok Leung":"OddsPortal","Richard Veenstra":"OddsPortal","Jim Long":"OddsPortal","Krzysztof Ratajski":"OddsPortal","David Munyua":"OddsPortal","Karel Sedlacek":"OddsPortal","Raymond Smith":"OddsPortal","Gerwyn Price":"OddsPortal","Rusty-Jake Rodriguez":"OddsPortal","Ross Smith":"OddsPortal","Jesus Salate":"OddsPortal","Jermaine Wattimena":"OddsPortal","Kam Weng Cheng":"OddsPortal","Ian White":"OddsPortal","Cor Dekker":"Oddschecker","Chris Dobey":"Oddschecker","Dawid Herberg":"Oddschecker","Kevin Doets":"Oddschecker","Adam Gawlas":"Oddschecker","Josh Rock":"Oddschecker","Joe Hunt":"Oddschecker","Jonny Clayton":"Oddschecker","Haruki Muramatsu":"Oddschecker","Kim Huybrechts":"Oddschecker","Daniel Larsson":"Oddschecker","Justin Hood":"Oddschecker","Tommy Morris":"Oddschecker","Joe Cullen":"Oddschecker","Beau Greaves":"Oddschecker","James Wade":"Oddschecker","David Fidler":"Oddschecker","Jeffrey de Graaf":"Oddschecker","Derek Coulson":"Oddschecker","Rob Cross":"Oddschecker","Daniel Klose":"Oddschecker","Ricardo Pietreczko":"Oddschecker","Darius Labanauskas":"Oddschecker","Ritchie Edhouse":"Oddschecker","Charlie Manby":"Oddschecker","James Hurrell":"Oddschecker","Darryl Pilgrim":"Oddschecker","Ricky Evans":"Oddschecker","David Cameron":"Oddschecker","Rob Owen":"Oddschecker","Gemma Hayter":"Oddschecker","Raymond van Barneveld":"Oddschecker","Leon Weber":"Oddschecker","Ryan Joyce":"Oddschecker"};// Static, pre-tournament form snapshot. Only loaded from this site's own data file.
let formPromise, matchDialog, lastMatchTrigger, lastMatchIndex=null, todaySearch="",todayRound=3,valueRound=3;
const roundTwoOdds={"Cor Dekker":-105,"Ian White":100,"Andrew Gilding":-275,"Haruki Muramatsu":230,"Jack Drayton":163,"Jeffrey de Graaf":-175,"Joe Cullen":105,"Scott Williams":-125,"Kevin Doets":-350,"Connor Scutt":300,"Beau Greaves":-187,"Gabriel Clemens":150,"Luke Littler":-2500,"Adam Sevada":1800,"Jermaine Wattimena":-225,"Ricky Evans":220,"Adam Gawlas":180,"Charlie Manby":-200,"Joe Hunt":138,"Archie Self":-150,"Luke Humphries":-700,"Bradley Brooks":500,"Martin Schindler":-187,"Karel Sedlacek":175,"Daryl Gurney":110,"Mensur Suljovic":-111,"Dirk van Duijvenbode":-333,"Raymond van Barneveld":275,"Gary Anderson":-162,"Michael Smith":150,"Gian van Veen":-182,"Henry Coates":175,"Niels Zonneveld":-600,"Paolo Nebrida":500,"Ross Smith":-500,"Rob Owen":450,"Stephen Bunting":-350,"Lukas Wenig":350,"Niko Springer":-300,"Ryuta Arihara":290,"Raymond Smith":100,"Alan Soutar":100,"Wessel Nijman":-500,"Max Hopp":400};
const roundThreeOdds={"Luke Littler":-1600,"Scott Williams":1200,"Cor Dekker":600,"Kevin Doets":-800,"Beau Greaves":-250,"Jack Drayton":215,"Callan Rydz":200,"Rob Cross":-225,"Luke Humphries":-1600,"Ritchie Edhouse":1000,"Adam Gawlas":275,"Jermaine Wattimena":-333,"Archie Self":-175,"Andrew Gilding":150,"Martin Schindler":-150,"Krzysztof Ratajski":130,"Gian van Veen":-650,"Daryl Gurney":500,"Justin Hood":225,"Gary Anderson":-250,"Ross Smith":-200,"Niels Zonneveld":163,"Stephen Bunting":-500,"Raymond van Barneveld":400,"Alan Soutar":120,"Niko Springer":-137,"Cam Crabtree":-125,"Man Lok Leung":110,"Michael van Gerwen":-400,"Ryan Joyce":333,"Max Hopp":-120,"Dave Chisnall":108};
const roundFourOdds={'Beau Greaves':110,'Rob Cross':-133,'Luke Littler':-2000,'Cor Dekker':2500,'Andrew Gilding':220,'Martin Schindler':-250,'Daryl Gurney':400,'Gary Anderson':-450,'Luke Humphries':-450,'Jermaine Wattimena':400,'Alan Soutar':-125,'Cam Crabtree':130,'Ross Smith':-163,'Stephen Bunting':150};
const oddsForRound=r=>[preTournamentOdds,roundTwoOdds,roundThreeOdds,roundFourOdds][r];
const roundNames=['First Round','Second Round','Third Round','Fourth Round'];
function roundPairs(r){return r===0?draw:Array.from({length:64/2**r},(_,i)=>pair(r,i,actual).map(n=>n||'TBD'))}
function roundSelector(id,r){return '<select id="'+id+'" aria-label="Championship round">'+roundNames.map((n,i)=>'<option value="'+i+'" '+(r===i?'selected':'')+'>World Championship '+n+'</option>').join('')+'</select>'}
function loadForm(){return formPromise||(formPromise=fetch("data/world-championship-form-2027.json").then(r=>{if(!r.ok)throw Error("Form data unavailable");return r.json()}).catch(()=>null))}
function oddsLabel(n,r=0){const v=oddsForRound(r)[name(n)];return v===undefined?"—":v>0?"+"+v:String(v)}
const worldsR1Averages={"Joe Cullen":96.96,"Max Hopp":97.73,"Luke Littler":102.1,"Jeffrey de Graaf":94.98,"Scott Williams":93.59,"Jack Drayton":89.84,"Callan Rydz":93.24,"Wessel Nijman":95.55,"Adam Sevada":87.51,"Niels Zonneveld":97.73,"Beau Greaves":94.81,"Gabriel Clemens":89.86,"Ian White":96.39,"Connor Scutt":100.1,"Andrew Gilding":96.58,"Cor Dekker":91.98,"Paolo Nebrida":87.22,"Lukas Wenig":82.42,"Gian van Veen":100.95,"Gary Anderson":93.94,"Haruki Muramatsu":92.46,"Rob Cross":97.11,"Ross Smith":99.47,"Michael Smith":105.98,"Justin Hood":93.6,"Daryl Gurney":88.41,"Alan Soutar":96.69,"Ryan Searle":95.96,"Archie Self":88.31,"Charlie Manby":90.69,"Joe Hunt":87.45,"Damon Heta":92.09,"Christian Perez":93.1,"Rob Owen":104.01,"Kevin Doets":84.45,"Adam Gawlas":89.9,"Karel Sedlacek":80.93,"Raymond van Barneveld":84.73,"Luke Humphries":96.76,"Niko Springer":91.25,"Mensur Suljovic":88.2,"Ritchie Edhouse":92.25,"Dirk van Duijvenbode":88.92,"Stephen Bunting":86.2,"Bradley Brooks":82.68,"Jermaine Wattimena":91.94,"Raymond Smith":92.52,"Ricky Evans":88.27,"Ryuta Arihara":90.99,"Martin Schindler":95.2,"Michael van Gerwen":96.19,"Keane Barry":94.46,"Cam Crabtree":86.8};
Object.assign(worldsR1Averages,{"Krzysztof Ratajski":97.48,"Man Lok Leung":90.23,"Dave Chisnall":88.32,"Ryan Joyce":89.49,"Martin Schindler":95.98,"Henry Coates":99.17,"William O’Connor":95.53});
const worldsR2Averages={"Cor Dekker":88.08,"Andrew Gilding":92.6,"Jack Drayton":99.12,"Scott Williams":93.85,"Kevin Doets":100.3,"Beau Greaves":97.88,"Luke Littler":96.09,"Jermaine Wattimena":89.56,"Ritchie Edhouse":95.48,"Krzysztof Ratajski":93.76,"Adam Gawlas":94.95,"Rob Cross":98.36,"Martin Schindler":94.88,"Archie Self":96,"Luke Humphries":98.58,"Callan Rydz":90.96,"Daryl Gurney":96.4,"Niels Zonneveld":88.24,"Justin Hood":97.18,"Stephen Bunting":93.19,"Raymond van Barneveld":93.33,"Gary Anderson":98.18,"Gian van Veen":103.64,"Ross Smith":102,"Niko Springer":92.99,"Ryan Joyce":88.82,"Alan Soutar":89.35,"Man Lok Leung":92.84,"Max Hopp":100.64,"Cam Crabtree":91.23,"Michael van Gerwen":97.61,"Dave Chisnall":94.96};
function championshipForm(n,entry,r){const added=[];for(let j=0;j<r;j++){const k=Object.keys(actual).find(k=>k.startsWith(j+"-")&&actual[k]===n),v=results[k],avg=v?.averages?.[n]??[worldsR1Averages,worldsR2Averages][j]?.[n];if(!v||!Number.isFinite(avg))continue;const opponent=Object.keys(v.sets||{}).find(p=>p!==n);added.unshift({date:v.date||"Dec 2026",opponent,event:"World Championship Round "+(j+1)+" · "+v.sets[n]+"–"+v.sets[opponent],avg,worlds:true,worldRound:j+1});}return {...entry,matches:[...added,...(entry?.matches||[]).slice(0,10)]};}
function formChart(players,entries,low,high,r=0){
 const colors=["#79d6a2","#efc65d"], series=players.map((n,j)=>({name:n,color:colors[j],matches:(entries[j]?.matches||[]).slice(0,10+r).reverse()}));
 if(!series.some(s=>s.matches.length))return '<section class="wc-form-card"><p class="wc-note">No verified match averages in this snapshot.</p></section>';
 const width=380,height=175,left=34,right=12,top=12,bottom=27;
 const count=10+r;const x=i=>left+i*(width-left-right)/(count-1),y=v=>top+(high-v)*(height-top-bottom)/(high-low);
 const ticks=Array.from({length:5},(_,i)=>low+(high-low)*i/4);
 const grid=ticks.map(v=>'<line x1="'+left+'" y1="'+y(v)+'" x2="'+(width-right)+'" y2="'+y(v)+'" stroke="#52665a" stroke-opacity=".45"/><text x="'+(left-5)+'" y="'+(y(v)+4)+'" text-anchor="end">'+Math.round(v)+'</text>').join("");
 const labels=Array.from({length:count},(_,i)=>'<text x="'+x(i)+'" y="'+(height-7)+'" text-anchor="middle">'+(i>=10?'R'+(i-9):i+1)+'</text>').join("");
 const lines=series.map((s,j)=>{const offset=10-s.matches.filter(m=>!m.worlds).length;const slot=(m,i)=>m.worlds?9+m.worldRound:i+offset;
 const path=s.matches.map((m,i)=>x(slot(m,i))+","+y(m.avg)).join(" ");
 const dots=s.matches.map((m,i)=>{const px=x(slot(m,i)),py=y(m.avg),title='<title>'+esc(s.name+" · "+m.date+" · vs "+m.opponent+" · "+m.avg.toFixed(2))+'</title>';if(m.worlds)return '<circle cx="'+px+'" cy="'+py+'" r="5.5" fill="'+s.color+'" stroke="white" stroke-width="2">'+title+'</circle>';return j?'<rect x="'+(px-3)+'" y="'+(py-3)+'" width="6" height="6" rx="1" fill="'+s.color+'" stroke="#17231e" stroke-width="1">'+title+'</rect>':'<circle cx="'+px+'" cy="'+py+'" r="3.5" fill="'+s.color+'" stroke="#17231e" stroke-width="1">'+title+'</circle>'}).join("");
 return '<polyline fill="none" stroke="'+s.color+'" stroke-width="2.5" '+'stroke-dasharray="'+(j?'6 3':'4 3')+'" '+'points="'+path+'"/>'+dots}).join("");
 const legend=series.map((s,j)=>{const count=s.matches.length,mean=count?(s.matches.reduce((sum,m)=>sum+m.avg,0)/count).toFixed(2):"—";return '<div style="min-width:0;display:flex;align-items:flex-start;gap:7px"><span aria-hidden="true" style="flex:0 0 20px;margin-top:9px;border-top:3px '+'dashed'+' '+s.color+'"></span><div style="min-width:0"><strong style="color:'+s.color+';overflow-wrap:anywhere">'+esc(s.name)+'</strong><small style="display:block;color:#b7c4b8;margin-top:3px">'+mean+' · mean of '+count+'</small></div></div>'}).join("");
 return '<section class="wc-form-card"><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;font-size:13px">'+legend+'</div><svg class="wc-form-chart" style="max-width:660px;margin-inline:auto" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+esc(players.join(" and ")+" three-dart averages, oldest to newest")+'">'+grid+lines+labels+'</svg><p class="wc-note wc-chart-caption">'+(r===3?"Matches 1–10 + R1 + R2 + R3 (outlined points)":r===2?"Matches 1–10 + R1 + R2 (outlined points)":r?"Matches 1–10 + R1 (outlined point)":"Match 1–10")+' · oldest → newest · three-dart average</p></section>';
}
function formHistory(n,entry,r=0){
 const matches=(entry?.matches||[]).slice(0,10+r).reverse(),count=matches.length;
 return '<section class="wc-form-card"><h3>'+esc(n)+' · opponents</h3>'+(count?'<ol class="wc-form-history">'+matches.map(m=>'<li><div><strong>'+esc(m.opponent)+'</strong><small>'+esc(m.date+' · '+m.event+(m.source?' · '+m.source:''))+'</small></div><b>'+m.avg.toFixed(2)+'</b></li>').join("")+'</ol>':'<p class="wc-note">No verified match averages in this snapshot.</p>')+
 (entry?.note?'<p class="wc-note">'+esc(entry.note)+'</p>':'')+(entry?.formNote?'<p class="wc-note">'+esc(entry.formNote)+'</p>':'')+(entry?.source?'<a class="wc-form-source" href="'+esc(entry.source)+'" target="_blank" rel="noopener">Source: Darts Orakel ↗</a>':'')+(entry?.secondarySource?' <a class="wc-form-source" href="'+esc(entry.secondarySource)+'" target="_blank" rel="noopener">Mastercaller ↗</a>':'')+'</section>';

}
function ensureDialog(){
 if(matchDialog)return matchDialog;
 matchDialog=document.createElement("dialog");matchDialog.className="wc-match-dialog";matchDialog.setAttribute("aria-labelledby","wcDialogTitle");
 matchDialog.innerHTML='<div class="wc-modal-head"><div><p class="eyebrow">World Championship · Match details</p><h2 id="wcDialogTitle">Match preview</h2></div><button type="button" class="wc-modal-close" aria-label="Close match details">×</button></div><div id="wcDialogBody"></div>';
 document.body.append(matchDialog);
 matchDialog.querySelector(".wc-modal-close").onclick=()=>matchDialog.close();
 matchDialog.addEventListener("click",e=>{if(e.target===matchDialog){const r=matchDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)matchDialog.close()}});
 matchDialog.addEventListener("close",()=>{document.body.classList.remove("wc-modal-open");(lastMatchTrigger?.isConnected?lastMatchTrigger:root.querySelector('[data-match="'+lastMatchIndex+'"]')||root.querySelector('[data-value-match="'+lastMatchIndex+'"]'))?.focus({preventScroll:true});lastMatchIndex=null});
 return matchDialog;
}
async function openMatch(i,trigger,r=0){
 const dialog=ensureDialog(),p=roundPairs(r)[i]?.map(name);if(!p||p.includes("TBD"))return;
 lastMatchIndex=i;lastMatchTrigger=trigger||null;
 dialog.querySelector("#wcDialogTitle").textContent=p.join(" vs ");
 const body=dialog.querySelector("#wcDialogBody");
 const odds='<section class="wc-odds-section"><h3>Match winner odds</h3><div class="wc-odds-grid">'+p.map(n=>'<div><span>'+playerLabel(n)+'</span><strong>'+oddsLabel(n,r)+'</strong><small>'+esc(r?(oddsForRound(r)[n]===undefined?"Price pending":"Oddschecker · "+(r===3?"Dec 29, 2026":r===2?"Dec 23, 2026":"Dec 18, 2026")):oddsSources[n]||"Oddschecker (earlier snapshot)")+'</small></div>').join("")+'</div><p class="wc-note">'+(r===3?"Round 4 Oddschecker winner prices · Dec 29, 2026 · snapshot; missing prices pending.":r===2?"Round 3 Oddschecker UK winner prices · retrieved Dec 23, 2026 · snapshot, not live.":r?"Round 2 Oddschecker UK best match-winner prices · Dec 18, 2026 · snapshot, not live.":"American moneyline · pre-tournament snapshot, Dec 1, 2026 · not live prices.")+'</p></section>';
 body.innerHTML=odds+'<section><h3>Recent form · '+(r===3?"10 historical averages + World Championship R1–R3":r===2?"10 historical averages + World Championship R1 & R2":r?"10 historical averages + World Championship R1":"last 10 recorded averages")+'</h3><p class="wc-note">Loading saved match histories…</p></section>';
 if(!dialog.open){dialog.showModal();document.body.classList.add("wc-modal-open")}
 dialog.scrollTop=0;
 const data=await loadForm();if(!dialog.open||lastMatchIndex!==i)return;
 const entries=p.map(n=>r?championshipForm(n,data?.players?.[n],r):data?.players?.[n]),values=entries.flatMap(e=>(e?.matches||[]).map(m=>m.avg));
 let low=values.length?Math.floor((Math.min(...values)-3)/5)*5:60,high=values.length?Math.ceil((Math.max(...values)+3)/5)*5:120;
 if(high-low<20){low-=5;high+=10}
 // Use a shared scale with labels at integer five-point intervals.
 high=low+Math.ceil((high-low)/20)*20;
 const chart=formChart(p,entries,low,high,r),histories=p.map((n,j)=>formHistory(n,entries[j],r));
 body.innerHTML=odds+'<section><h3>Recent form · '+(r===3?"10 historical averages + World Championship R1–R3":r===2?"10 historical averages + World Championship R1 & R2":r?"10 historical averages + World Championship R1":"last 10 recorded averages")+'</h3><p class="wc-note">'+(data?'Static snapshot · '+esc(data.asOf)+' · latest published matches with recorded averages; both players share one comparison chart.':'Saved match histories unavailable. Please reload the page.')+'</p>'+chart+'<div class="wc-form-grid">'+histories.join("")+'</div></section>';
}
function today(){
 const rows=roundPairs(todayRound).map((p,i)=>{let k=key(todayRound,i),v=results[k],w=actual[k];return '<button type="button" class="wc-match" data-match="'+i+'" aria-label="Match '+(i+1)+': '+esc(p.map(name).join(" versus "))+' — view odds and form"><span class="wc-match-num">'+String(i+1).padStart(2,"0")+'</span><span class="wc-match-player '+(w===name(p[0])?"wc-win":"")+'">'+playerLabel(p[0])+'</span><span class="wc-match-vs">'+(w&&v.sets&&p.every(n=>Number.isInteger(v.sets[name(n)]))?esc(v.sets[name(p[0])]+"–"+v.sets[name(p[1])]):"vs")+'</span><span class="wc-match-player '+(w===name(p[1])?"wc-win":"")+'">'+playerLabel(p[1])+'</span><span class="wc-match-chevron" aria-hidden="true">›</span></button>'}).join("");
 root.innerHTML='<h2>World Championship '+roundNames[todayRound]+'</h2><p>'+(["64 matches • December 11–19","32 matches • December 20–23","16 matches • December 27–29 · first to 4 sets","8 matches • December 29–30 · first to 4 sets"][todayRound])+'</p><div class="wc-tools wc-today-tools">'+roundSelector("todayRound",todayRound)+'<input id="wcSearch" placeholder="Find a player" aria-label="Find a player"></div><div id="wcRows">'+rows+'</div>'+status();
 root.querySelector("#todayRound").onchange=e=>{todayRound=Number(e.target.value);today()};const search=root.querySelector("#wcSearch");search.value=todaySearch;function filter(){for(const row of root.querySelectorAll(".wc-match"))row.hidden=!row.textContent.toLowerCase().includes(todaySearch.toLowerCase())}search.oninput=e=>{todaySearch=e.target.value;filter()};filter();
 root.querySelectorAll("[data-match]").forEach(row=>row.onclick=()=>openMatch(Number(row.dataset.match),row,todayRound));
}
const predictionDeadline=Date.parse("2026-12-11T19:00:00Z");
function predictionLocked(){return Date.now()>=predictionDeadline}
let leaderboardOpen=true;
const pointsFor=k=>2**Number(k.split('-')[0]);
const sumPoints=rows=>rows.reduce((sum,[k])=>sum+pointsFor(k),0);
function rankBrackets(saved,decided){
 const finals=Object.entries(decided),total=finals.length;
 const scored=saved.map(entry=>({entry,picked:Object.keys(entry.picks||{}).length,correct:finals.filter(([k,w])=>entry.picks?.[k]===w).length,points:sumPoints(finals.filter(([k,w])=>entry.picks?.[k]===w))}));
 scored.sort((a,b)=>Number(b.picked>0)-Number(a.picked>0)||b.points-a.points||a.entry.name.localeCompare(b.entry.name));
 let rank=0,previous=null,ranked=0;
 return scored.map(row=>{if(row.picked&&total){ranked++;if(row.points!==previous)rank=ranked;previous=row.points;return {...row,rank,total}}return {...row,rank:null,total}});
}
function bracketLeaderboard(){
 const count=Object.keys(actual).length,ranked=rankBrackets(entries,actual),leaders=ranked.filter(x=>x.rank===1);
 const headline=!entriesLoaded?"Loading saved brackets…":!count?"Awaiting opening results":!leaders.length?"No scored brackets yet":leaders.length===1?leaders[0].entry.name+" leads · "+leaders[0].points+' pts':leaders.length+" tied for first · "+leaders[0].points+' pts';
 return '<details class="wc-bracket-leaderboard" id="bracketLeaderboard" '+(leaderboardOpen?'open':'')+'><summary><span class="wc-leader-kicker">BRACKET LEADERBOARD</span><strong>'+esc(headline)+'</strong><small>'+count+' of 127 matches completed</small></summary><div class="wc-leader-body">'+(ranked.length?'<div class="wc-leader-columns"><span>Rank</span><span>Bracket</span><span>Points</span><span>Accuracy</span></div>'+ranked.map(row=>'<button type="button" class="wc-leader-row '+(row.rank===1?'wc-leader-first':'')+'" data-leader-id="'+esc(row.entry.id)+'" aria-label="View '+esc(row.entry.name)+' bracket"><span>'+ (row.rank??"—")+'</span><span>'+esc(row.entry.name)+(row.rank===1?'<small>LEADER</small>':!row.picked?'<small>No picks saved</small>':'')+'</span><span>'+(row.picked&&count?row.points+' / '+sumPoints(Object.entries(actual)):'—')+'</span><strong>'+(row.picked&&count?row.correct+'/'+count+' ('+pct(row.correct,count)+')':'—')+'</strong></button>').join(""):'<p class="wc-note">'+(entriesLoaded?'No saved brackets.':'Loading saved brackets…')+'</p>')+'<p class="wc-note">Points per correct winner: R1 1 · R2 2 · R3 4 · R4 8 · QF 16 · SF 32 · Final 64. Maximum 448 points. Ranked by points; accuracy = correct predictions ÷ all completed matches. Unpicked completed matches count as incorrect; empty brackets are unranked. Ties share a rank.</p></div></details>';
}
function wireLeaderboard(){
 const panel=root.querySelector("#bracketLeaderboard");if(!panel)return;
 panel.ontoggle=()=>{leaderboardOpen=panel.open};
 panel.querySelectorAll("[data-leader-id]").forEach(b=>b.onclick=()=>{const entry=entries.find(e=>e.id===b.dataset.leaderId);if(entry)showSaved(entry)});
}
function predictor(){clean();let entries=Object.entries(picks),graded=entries.filter(([k])=>actual[k]),correct=graded.filter(([k,n])=>actual[k]===n).length,remaining=entries.filter(([k,n])=>!actual[k]&&!eliminated.has(n)).length,completed=Object.keys(actual).length;const earned=sumPoints(graded.filter(([k,n])=>actual[k]===n)),possible=earned+sumPoints(entries.filter(([k,n])=>!actual[k]&&!eliminated.has(n)));const locked=!!viewId||predictionLocked();root.innerHTML='<h2>Bracket Predictor</h2>'+bracketLeaderboard()+'<p class="wc-note wc-lock-note">'+(viewId?"Viewing saved bracket (read-only).":locked?"Predictions are locked.":"Predictions lock Friday, December 11 at 2:00 PM Eastern (EST).")+'</p><div class="wc-metrics"><div><strong>'+earned+' / 448</strong> Points earned</div><div><strong>'+correct+'/'+completed+' ('+pct(correct,completed)+')</strong> Correct picks</div><div><strong>'+pct(remaining,entries.length)+'</strong> Remaining · '+remaining+' viable undecided picks</div><div><strong>'+possible+' / 448</strong> Maximum possible points</div></div><div class="wc-tools wc-predictor-actions"><button id="clearPicks" '+(locked?"disabled":"")+'>Reset predictions</button><button id="exportPicks">Export picks</button></div><div class="wc-quarter-legend"><span class="wc-quarter-0">Quarter 1 · Littler</span><span class="wc-quarter-1">Quarter 2 · Humphries</span><span class="wc-quarter-2">Quarter 3 · Van Veen</span><span class="wc-quarter-3">Quarter 4 · Price</span></div><div class="wc-bracket">'+rounds.map((label,r)=>'<section class="wc-round"><h3>'+label+'</h3><p class="wc-note" style="margin:0 0 8px;color:#d9c89b">First to '+[3,3,4,4,5,6,7][r]+' sets · '+2**r+' pts per correct pick</p>'+Array.from({length:64/2**r},(_,i)=>{let k=key(r,i),p=pair(r,i,picks);const q=r<5?Math.floor(i/(16/2**r)):null;return '<div class="wc-pair '+(q===null?'wc-cross-quarter':'wc-quarter-'+q)+'"><small>'+(q!==null&&i%(16/2**r)===0?'<strong class="wc-quarter-label">Quarter '+(q+1)+'</strong>':'')+'Match '+(i+1)+' '+(actual[k]?(picks[k]===actual[k]?"✓ +"+pointsFor(k)+" pts":"Final: "+esc(actual[k])):picks[k]&&eliminated.has(picks[k])?"Eliminated":"")+'</small>'+p.map(n=>'<button data-k="'+k+'" data-n="'+esc(n||"")+'" class="'+(n&&picks[k]===n?"chosen ":"")+(n&&actual[k]===n?"wc-right":"")+'" '+(!n||locked?"disabled":"")+'>'+(n?playerLabel(n):"Pick previous winner")+'</button>').join("")+'</div>'}).join("")+'</section>').join("")+'</div>'+status();wireLeaderboard();mountShared();const scroll=root.querySelector(".wc-bracket");scroll.scrollLeft=Number(sessionStorage.getItem("wc-scroll")||0);root.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{if(viewId||predictionLocked()){predictor();return}sessionStorage.setItem("wc-scroll",scroll.scrollLeft);picks[b.dataset.k]=b.dataset.n;clean();setOwn(picks,true);predictor()});document.getElementById("clearPicks").onclick=()=>{if(viewId||predictionLocked()){predictor();return}if(confirm("Clear all bracket picks?")){picks={};setOwn(picks,true);predictor()}};document.getElementById("exportPicks").onclick=()=>download("oche-bracket.json",{picks})}
function owner(i){return ["Jackson","Camden"][i%2]}
function download(n,d){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:"application/json"}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const fantasyRanks={"Luke Littler":"1","Christian Kist":"82","Maik Kuivenhoven":"67","Adam Sevada":"158","Joe Cullen":"33","Tommy Morris":"69","Scott Williams":"50","Jeffrey de Zwaan":"100+","Chris Dobey":"15","Cor Dekker":"80","Ian White":"58","Kam Weng Cheng":"100+","Kevin Doets":"21","Dawid Herberg":"100+","Connor Scutt":"55","Carl Wilson":"100+","James Wade":"7","Beau Greaves":"74","Gabriel Clemens":"43","Mal Cuming":"100+","Cameron Menzies":"25","Jack Drayton":"100+","Jeffrey de Graaf":"41","David Fidler":"100+","Nathan Aspinall":"9","Jimmy van Schie":"89","Callan Rydz":"40","Kaya Baysal":"100+","Rob Cross":"24","Derek Coulson":"116","Ricardo Pietreczko":"34","Daniel Klose":"100+","Luke Humphries":"4","Owen Bates":"96","Bradley Brooks":"51","Paul Krohne":"145","William O’Connor":"29","Lihao Wen":"100+","Ritchie Edhouse":"59","Darius Labanauskas":"88","Josh Rock":"12","Adam Gawlas":"98","James Hurrell":"45","Charlie Manby":"77","Jermaine Wattimena":"18","Jesus Salate":"228","Ricky Evans":"44","Darryl Pilgrim":"78","Jonny Clayton":"5","Joe Hunt":"85","Cristo Reyes":"63","Archie Self":"151","Andrew Gilding":"27","Lok Yin Lee":"100+","Kim Huybrechts":"46","Haruki Muramatsu":"100+","Martin Schindler":"20","Mario Vandenbogaerde":"70","Karel Sedlacek":"38","David Munyua":"100+","Krzysztof Ratajski":"19","Jim Long":"84","Sebastian Bialecki":"42","Christian Perez":"100+","Gian van Veen":"2","Fred Krueger":"100+","Peter Wright":"36","Henry Coates":"86","Daryl Gurney":"31","Andras Borbely":"188","Mensur Suljovic":"52","Stef Kosters":"230","Danny Noppert":"14","Brayden Hall":"100+","Justin Hood":"39","Daniel Larsson":"100+","Gary Anderson":"16","Jurjen van der Velde":"99","Michael Smith":"37","Brody Klinge":"100+","Ross Smith":"6","Rusty-Jake Rodriguez":"118","Rob Owen":"60","David Cameron":"100+","Niels Zonneveld":"28","Gary Mawson":"100+","Madars Razma":"48","Paolo Nebrida":"138","Stephen Bunting":"11","Motomu Sakai":"100+","Lukas Wenig":"62","Vicky Pruim":"100+","Dirk van Duijvenbode":"23","Rudie van Staden":"100+","Raymond van Barneveld":"49","Gemma Hayter":"100+","Gerwyn Price":"3","Raymond Smith":"158","Alan Soutar":"56","Alexander Merkx":"95","Niko Springer":"30","Tom Bissell":"75","Brendan Dolan":"47","Ryuta Arihara":"100+","Ryan Searle":"13","Tom Sykes":"72","Mickey Mansell":"53","Cam Crabtree":"66","Luke Woodhouse":"17","Ben Robb":"100+","Richard Veenstra":"57","Man Lok Leung":"100+","Michael van Gerwen":"8","Jose Marques":"100+","Keane Barry":"54","Fallon Sherrock":"100+","Ryan Joyce":"26","Leon Weber":"91","Mike De Decker":"35","Nitin Kumar":"100+","Wessel Nijman":"10","Jamai van den Herik":"223","Max Hopp":"64","Greg Ritchie":"100","Damon Heta":"22","Anton Ostlund":"131","Dave Chisnall":"32","Lisa Ashton":"158"};
function restorePublishedFantasy(data){
 if(mode!=="fantasy")return;
 const teams=data.fantasyTeams,field=new Set(data.draw.flat().map(name));
 if(!teams||!["Jackson","Camden"].every(t=>Array.isArray(teams[t])&&teams[t].length===25))return;
 const all=[...teams.Jackson,...teams.Camden];
 if(new Set(all).size!==50||all.some(n=>!field.has(n)))return;
 draft=teams.Jackson.flatMap((n,i)=>[n,teams.Camden[i]]);publishedDraft=true;
}
function fantasy(){
 const target=50, rank=n=>ballNumbers[n]||9999;
 const field=draw.flat().map(name).sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b)),valid=new Set(field);
 const positions=new Map(field.map((n,i)=>[n,i])),quarters=new Map(draw.flatMap((p,i)=>p.map(n=>[name(n),Math.floor(i/16)+1])));
 draft=Array.isArray(draft)?[...new Set(draft.filter(n=>valid.has(n)))]:[];
 const available=field.filter(n=>!draft.includes(n)),complete=draft.length>=target;
 if(!draft.length){
  root.innerHTML='<h2>Fantasy Darts 2026</h2><div class="wc-fantasy-summary"><div><small>ROSTER UNAVAILABLE ON THIS DEVICE</small><strong>Restore the finalized draft</strong></div></div><p>The original draft was saved in the browser used for drafting. Its 50 picks have not been published online yet.</p><p>On the drafting device, choose <b>Export draft</b>, then import that file here. Once the finalized rosters are published, both teams will appear on every device.</p><div class="wc-tools wc-draft-tools"><label class="wc-draft-import"><span>Import finalized draft</span><input id="importDraft" type="file" accept=".json"></label></div><p class="wc-note">Verified tournament results are ready; team scores will be calculated when the roster is restored.</p>'+status();
  document.getElementById("importDraft").onchange=async e=>{try{const v=JSON.parse(await e.target.files[0].text()).draft;if(!Array.isArray(v)||v.length!==target||v.some(n=>!valid.has(n))||new Set(v).size!==target)throw Error();draft=v;save("wc27-draft-v2",draft);fantasy()}catch{alert("Choose the finalized draft export containing 50 unique players.")}};
  return;
 }

 const locked=complete||Date.now()>=Date.parse("2026-12-11T00:00:00Z")||Object.keys(actual).length>0;
 const teams=["Jackson","Camden"].map(t=>{const players=draft.filter((n,i)=>owner(i)===t);return {t,players,total:players.reduce((s,n)=>s+(legs[n]||0),0),out:players.filter(n=>eliminated.has(n)).length}});
 const finalWinner=actual[key(6,0)],gameOver=!!finalWinner,delta=teams[0].total-teams[1].total;
 const lead=delta?teams[delta>0?0:1].t+(gameOver&&!missing?" wins by ":" leads by ")+Math.abs(delta)+" "+(Math.abs(delta)===1?"leg":"legs"):(gameOver&&!missing?"Final score tied":"Teams tied");
 const quarter=n=>'<small class="wc-fantasy-quarter wc-quarter-'+(quarters.get(n)-1)+'">Q'+quarters.get(n)+'</small>';
 const importAllowed=!publishedDraft&&(!locked||!complete);
 const scoreNote=missing?missing+" completed "+(missing===1?"match is":"matches are")+" missing verified leg totals. Scores are partial.":"Scores count all verified legs won, including legs won in a losing match.";
 root.innerHTML='<h2>Fantasy Darts 2026</h2><div class="wc-fantasy-summary"><div><small>'+(complete?"DRAFT FINALIZED":locked?"DRAFT LOCKED":"DRAFT IN PROGRESS")+'</small><strong>'+esc(lead)+(missing?" · provisional":"")+'</strong></div><span>'+draft.length+'/'+target+' picks</span></div><div class="wc-teams wc-fantasy-teams">'+teams.map(t=>'<article><div class="wc-fantasy-team-head"><h3>'+t.t+'</h3><div class="wc-fantasy-total"><strong>'+t.total+'</strong><small> TOTAL LEGS WON</small></div><p>'+t.players.length+' drafted · '+(t.players.length-t.out)+' '+(gameOver?"finished":"remaining")+' · '+t.out+' eliminated</p></div><div class="wc-fantasy-roster-head"><span>Player</span><span>Legs won</span></div><ul class="wc-roster">'+t.players.map(n=>{const out=eliminated.has(n);return '<li class="'+(out?'wc-fantasy-out':'')+'"><span class="wc-fantasy-player"><span>'+esc(n)+'</span> '+quarter(n)+(out?' <small class="wc-fantasy-out-label">OUT</small>':finalWinner===n?' <small class="wc-fantasy-champion">CHAMPION</small>':'')+'</span><b>'+(legs[n]||0)+'</b></li>'}).join("")+'</ul></article>').join("")+'</div><p class="wc-note">'+esc(scoreNote)+' Eliminated players keep all legs previously earned.</p>'+
 (locked?'':'<h3>Pick '+(draft.length+1)+' · '+owner(draft.length)+'</h3>')+
 '<div class="wc-tools wc-draft-tools">'+(locked?'':'<input id="draftSearch" placeholder="Search available players" aria-label="Search available players"><button id="undo" '+(!draft.length?'disabled':'')+'>Undo last pick</button><button id="resetDraft" '+(!draft.length?'disabled':'')+'>Reset draft</button>')+'<button id="saveDraft">Save draft</button><button id="exportDraft">Export draft</button>'+(importAllowed?'<label class="wc-draft-import"><span>Import draft</span><input id="importDraft" type="file" accept=".json"></label>':'')+'</div><p class="wc-note" id="draftSaveStatus" role="status">'+(publishedDraft?'Published finalized rosters · available on every device.':complete?'Finalized rosters are saved in this browser. Export a backup to keep a copy.':'Draft automatically saved in this browser · Export/import to switch devices.')+'</p>'+(locked?'':'<div class="wc-available" id="available"></div>')+status();
 const search=document.getElementById("draftSearch");
 if(search){
  search.value=query;
  function list(){
   document.getElementById("available").innerHTML=available.filter(n=>n.toLowerCase().includes(query.toLowerCase())).map(n=>'<button class="wc-gold-'+Math.floor(positions.get(n)/20)+'" data-player="'+esc(n)+'"><span class="wc-draft-rank wc-seed">'+esc(ballNumbers[n]||"—")+'</span><span>'+esc(n)+' '+quarter(n)+'</span></button>').join("");
   root.querySelectorAll("[data-player]").forEach(b=>b.onclick=()=>{if(!locked&&draft.length<target&&!draft.includes(b.dataset.player)){draft.push(b.dataset.player);save("wc27-draft-v2",draft);query="";fantasy()}});
  }
  search.oninput=()=>{query=search.value;list()};list();
  document.getElementById("undo").onclick=()=>{if(!locked){draft.pop();save("wc27-draft-v2",draft);fantasy()}};
  document.getElementById("resetDraft").onclick=()=>{if(!locked&&confirm("Reset the entire fantasy draft? Both teams will be cleared.")){draft=[];save("wc27-draft-v2",draft);query="";fantasy()}};
 }
 document.getElementById("saveDraft").onclick=()=>{const ok=save("wc27-draft-v2",draft);document.getElementById("draftSaveStatus").textContent=ok?"Draft saved on this device · "+draft.length+"/"+target+" picks.":"Draft not saved. Export a backup.";};
 document.getElementById("exportDraft").onclick=()=>download("oche-fantasy.json",{draft});
 const importer=document.getElementById("importDraft");
 if(importer)importer.onchange=async e=>{try{const v=JSON.parse(await e.target.files[0].text()).draft;if(!Array.isArray(v)||v.length>target||v.some(n=>!valid.has(n))||new Set(v).size!==v.length||(locked&&v.length!==target))throw Error();if(confirm("Restore this fantasy draft?")){draft=v;save("wc27-draft-v2",draft);fantasy()}}catch{alert("Invalid draft file")}};
}
const API=window.OCHE_BRACKET_API||"";
let viewId="",entries=[],own=load("wc27-picks",{}),identity=load("wc27-identity",null),displayName=identity?.name||"",sharedMessage="",ownDirty=load("wc27-picks-dirty",false),entryLoadVersion=0,entriesLoaded=false,saving=false;
const nameKey=v=>String(v??"").trim().toLocaleLowerCase();
const samePicks=(a,b)=>Object.keys(a||{}).length===Object.keys(b||{}).length&&Object.entries(a||{}).every(([k,v])=>b?.[k]===v);
function findSaved(name){return entries.find(e=>nameKey(e.name)===nameKey(name))}
function setOwn(next,dirty){own={...next};ownDirty=dirty;save("wc27-picks",own);save("wc27-picks-dirty",dirty);if(!viewId)picks={...own}}
function ownEntry(){return identity?.id?entries.find(e=>e.id===identity.id):null}
function showSaved(entry){
 if(!entry)return;
 if(!viewId)own={...picks};
 viewId=entry.id;picks={...entry.picks};
 sharedMessage="Viewing "+entry.name+"'s saved bracket · "+Object.keys(entry.picks).length+" picks · read-only";
 if(entry.id===identity?.id)sharedMessage+=". Find by name to restore for editing.";
 else sharedMessage+=". Editing requires the original browser.";
 predictor();
}
function mountShared(){
 const bar=document.createElement("div");bar.className="wc-tools wc-shared-tools";
 bar.innerHTML='<label class="wc-shared-name"><span>Your name</span><input id="entryName" maxlength="40" placeholder="Enter your name" value="'+esc(displayName)+'"></label><button id="submitBracket">Save online</button><label class="wc-shared-view"><span>View saved bracket</span><select id="viewBracket"><option value="">My editable bracket</option>'+entries.map(e=>'<option value="'+esc(e.id)+'" '+(viewId===e.id?"selected":"")+'>'+esc(e.name)+' · '+Object.keys(e.picks).length+' picks</option>').join("")+'</select></label><button id="reloadEntries">Refresh users</button><button id="findSavedBracket" style="grid-column:1/-1">Find my saved bracket by name</button><span id="sharedStatus" class="wc-note" role="status">'+esc(sharedMessage||(!API?"Shared storage awaiting setup.":!entriesLoaded?"Loading saved brackets…":entries.length?entries.length+" saved bracket"+(entries.length===1?"":"s")+" available.":"No saved brackets found."))+'</span>';
 (root.querySelector("#bracketLeaderboard")||root.querySelector("h2")).after(bar);
 const n=bar.querySelector("#entryName");
 n.oninput=()=>displayName=n.value;
 bar.querySelector("#viewBracket").onchange=e=>{
   const id=e.target.value;
   if(id){const entry=entries.find(x=>x.id===id);if(entry)showSaved(entry);return}
   viewId="";picks={...own};sharedMessage="My editable bracket · "+Object.keys(own).length+" picks";predictor()
 };
 bar.querySelector("#findSavedBracket").onclick=async()=>{
  if(!displayName.trim()){n.focus();return}
  if(!await loadEntries()){return}
  const entry=findSaved(displayName);
  if(!entry){sharedMessage="No online bracket found for that name. Check spelling or save your picks first.";predictor();return}
  if(entry.id===identity?.id){
    if((ownDirty||Object.keys(own).length)&&!samePicks(own,entry.picks)&&!confirm("Load your saved online bracket? This will replace unsaved changes on this device.")){showSaved(entry);return}
    viewId="";setOwn(entry.picks,false);sharedMessage="Restored your saved bracket · "+Object.keys(own).length+" picks";predictor();
  }else showSaved(entry);
 };
 n.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();bar.querySelector("#findSavedBracket").click()}};
 const submit=bar.querySelector("#submitBracket");submit.disabled=saving||!!viewId||!API||!entriesLoaded||predictionLocked();
 submit.onclick=async()=>{
  if(saving||viewId||predictionLocked()){predictor();return}
  if(!displayName.trim())return alert("Enter your name");
  const existing=findSaved(displayName);
  if(existing&&existing.id!==identity?.id){showSaved(existing);return}
  if(!identity){identity={id:crypto.randomUUID(),token:crypto.randomUUID()+crypto.randomUUID()}}
  identity.name=displayName.trim();save("wc27-identity",identity);
  const submitted={...picks},submittedName=identity.name,submittedId=identity.id;
  saving=true;submit.disabled=true;
  try{
   const payload=JSON.stringify({...identity,picks:submitted});let confirmed=false;
   try{const res=await fetch(API,{method:"POST",headers:{"Content-Type":"text/plain"},body:payload});const d=await res.json();if(!d.ok){const err=new Error(d.error||"Save failed");err.serverRejected=true;throw err}confirmed=true}
   catch(err){if(err.serverRejected)throw err;await fetch(API,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain"},body:payload})}
   if(!confirmed){for(let attempt=0;attempt<5;attempt++){await new Promise(r=>setTimeout(r,1000));try{const check=await(await fetch(API+"?t="+Date.now(),{cache:"no-store"})).json();const entry=check.entries?.find(e=>String(e.id)===submittedId);if(entry&&entry.name===submittedName&&samePicks(submitted,entry.picks)){confirmed=true;break}}catch{}}}
   if(!confirmed)throw Error("Save could not be verified. Check the spreadsheet before retrying.");
   if(samePicks(own,submitted))setOwn(own,false);
   sharedMessage="Saved online · "+Object.keys(submitted).length+" picks";await loadEntries();
  }catch(e){
   sharedMessage=e.message;
   if(await loadEntries()){const found=findSaved(submittedName);if(found&&found.id!==submittedId){saving=false;showSaved(found);return}}
   predictor();
  }finally{saving=false;if(draw.length&&mode==="predictor")predictor()}
 };
 bar.querySelector("#reloadEntries").onclick=()=>loadEntries();
}
async function loadEntries(){
 if(!API)return false;
 const version=++entryLoadVersion;
 try{
  const response=await fetch(API+(API.includes("?")?"&":"?")+"t="+Date.now(),{cache:"no-store"});
  const d=await response.json();if(!Array.isArray(d.entries))throw Error(d.error||"Invalid response");
  if(version!==entryLoadVersion)return false;
  entries=d.entries.filter(e=>e&&e.id&&e.name).map(e=>{
    let p=e.picks;if(typeof p==="string"){try{p=JSON.parse(p)}catch{p=null}}
    return {id:String(e.id),name:String(e.name),picks:p&&typeof p==="object"&&!Array.isArray(p)?p:{},updated:e.updated}
  });
  entriesLoaded=true;
  if(sharedMessage.startsWith("Unable to load shared brackets"))sharedMessage="";
  if(viewId){const entry=entries.find(x=>x.id===viewId);if(entry){picks={...entry.picks};sharedMessage="Viewing "+entry.name+"'s saved bracket · "+Object.keys(entry.picks).length+" picks · read-only."}else{viewId="";picks={...own};sharedMessage="Saved bracket no longer listed; returned to your local draft."}}
  else{
   const entry=ownEntry();
   if(entry&&!ownDirty&&!samePicks(own,entry.picks)){
    if(!Object.keys(own).length){setOwn(entry.picks,false);sharedMessage="Restored your saved bracket · "+Object.keys(own).length+" picks"}
    else sharedMessage="Saved bracket differs from this device. Find your saved bracket by name to restore it.";
   }
  }
  if(draw.length&&mode==="predictor")predictor();return true;
 }catch(e){if(version===entryLoadVersion){sharedMessage="Unable to load shared brackets. Local picks are still available; retry Refresh users.";if(draw.length&&mode==="predictor")predictor()}return false}
}
async function valuePage(){
 const percent=v=>Number.isFinite(v)?(v*100).toFixed(1)+"%":"—",decimal=(v,d=2)=>Number.isFinite(v)?v.toFixed(d):"—";
 const signed=(v,d=2)=>Number.isFinite(v)?(v>0?"+":"")+v.toFixed(d):"—";
 const scoringOdds=p=>!Number.isFinite(p)||p<=0||p>=1?"—":p<=.5?"+"+Math.round(100*(1-p)/p):"-"+Math.round(100*p/(1-p));
 const pval=v=>Number.isFinite(v)?v<.001?"<0.001":v.toFixed(3):"—";
 try{
  const [response,data]=await Promise.all([fetch("https://raw.githubusercontent.com/camdenguay12/darts-dashboard/main/data/world-championship-2027.json?t="+Date.now(),{cache:"no-store"}).catch(()=>fetch("data/world-championship-2027.json")),loadForm()]);
  if(!response.ok||!data?.players||!window.OCHE_VALUE_MODEL)throw Error("Snapshot unavailable");
  const bracket=await response.json();if(bracket.draw?.length!==64)throw Error("Invalid draw");
  draw=bracket.draw;results=bracket.results||{};reconcile();
  const pairs=roundPairs(valueRound),confirmed=pairs.map((p,i)=>({p,i})).filter(x=>!x.p.includes("TBD"));
  const ranked=window.OCHE_VALUE_MODEL.rankMatchups(confirmed.map(x=>x.p),valueRound===3?Object.fromEntries(Object.entries(data.players).map(([n,e])=>[n,championshipForm(n,e,valueRound)])):data.players,oddsForRound(valueRound)).map(x=>({...x,match:confirmed[x.match].i}));
  const gapValue=r=>Number.isFinite(r.edge)?r.edge:-Infinity;
  const byGap=(a,b)=>gapValue(b)-gapValue(a)||a.name.localeCompare(b.name);
  const complete=ranked.filter(r=>Number.isFinite(r.edge)).sort(byGap),positive=complete.filter(r=>r.edge>0);
  const topTen=positive.slice(0,10);

  root.innerHTML='<p class="eyebrow">World Championship · Statistical preview</p><h2>Value Analysis</h2>'+
  '<details class="wc-value-method"><summary>How the value model works (scoring, not win odds)</summary>'+
  '<div class="wc-value-warning"><strong>Form-based screening, not calibrated match-win probabilities.</strong> The scoring chance estimates who will record the higher three-dart average, which is not necessarily who will win the match. A positive proxy gap identifies a discrepancy worth examining, not a proven betting edge or expected return.</div>'+
  '<p><b>1. Form:</b> take each player’s last ten recorded averages, then calculate their mean and standard deviation.</p><p><b>2. Scoring chance:</b> divide the mean difference by the predictive standard error, √[sA²(1 + 1/nA) + sB²(1 + 1/nB)], and convert that statistic to a probability using a Student-t distribution with approximate Welch–Satterthwaite degrees of freedom. More variability pulls the estimate towards 50%. <b>Form odds</b> convert scoring chance p into American odds: +100(1−p)/p for p ≤ 50%, or −100p/(1−p) for p > 50%. These represent scoring superiority, not calibrated match-win odds.</p><p><b>3. Gap:</b> scoring chance minus the moneyline’s raw implied break-even probability, in percentage points. The separate Welch t-test p-value tests the difference in historical mean averages; it is not a win probability.</p>'+
  '<p><b>Welch two-sample t-test (two-sided):</b> compares the two historical mean averages without assuming equal variances. t = (mean A − mean B) / √(sA²/nA + sB²/nB). The p-value is not the probability of winning. q is the Benjamini–Hochberg adjusted p-value across the available unique matchup tests; both players in a matchup share p and q.</p>'+
  '<p><b>Scoring chance:</b> an approximate predictive Student-t probability of a higher average in an independent future match uses the same mean difference, predictive variance sA²(1 + 1/nA) + sB²(1 + 1/nB), and Welch–Satterthwaite degrees of freedom. This allows for match-to-match variability rather than treating certainty about a mean as certainty about winning.</p>'+
  '<p><b>Moneyline:</b> for positive American odds +X, break-even = 100/(X+100); for negative odds −X, break-even = X/(X+100). No-vig probability divides each implied probability by the sum for the two players, as an approximate market reference. Proxy gap = scoring chance − raw break-even probability, in percentage points.</p>'+
  '<p><b>Limitations:</b> ten matches is a small sample; the model assumes roughly independent, stationary, approximately normal scoring performances. Different opponents, tournament levels, match formats, finishing accuracy, set play and stale histories can distort estimates. Odds snapshots are round-specific (Round 1 Dec 1, Round 2 Dec 18, Round 3 retrieved Dec 23, 2026); form was collected Dec 2, 2026 (Darts Orakel, plus Mastercaller for José Marques). No live prices, model calibration, or historical backtesting. <a href="https://www.itl.nist.gov/div898/handbook/eda/section3/eda353.htm" target="_blank" rel="noopener">Welch test reference ↗</a></p></details>'+
  '<h3 class="wc-value-full-heading">Player comparisons</h3>'+(valueRound===3?'<p class="wc-note">Round 4 · Oddschecker snapshot Dec 29 · seven matchups priced; missing prices pending. Model uses latest ten available averages including championship rounds.</p>':valueRound===2?'<p class="wc-note">Round 3 · Oddschecker UK winner prices retrieved Dec 23, 2026 · all 16 matchups priced. Model uses pre-tournament form; Round 2 averages not yet incorporated. <a href="https://www.oddschecker.com/darts/pdc-world-championship" target="_blank" rel="noopener">Odds source</a></p>':valueRound?'<p class="wc-note">Round 2 preliminary analysis · pre-tournament form only; Oddschecker UK best match-winner prices as of Dec 18, 2026; unlisted prices remain blank. '+confirmed.length+' of 32 matchups confirmed.</p>':"")+'<div class="wc-tools wc-value-tools">'+roundSelector("valueRound",valueRound)+'<input id="valueSearch" placeholder="Find player or opponent" aria-label="Find player or opponent"><label class="wc-value-sort"><span>Sort by</span><select id="valueSort"><option value="edge" selected>Gap: highest to lowest</option><option value="p">Smallest p-value</option><option value="diff">Largest average advantage</option><option value="proxy">Highest scoring chance</option><option value="marketFavorite">Moneyline: favorites first</option><option value="marketUnderdog">Moneyline: underdogs first</option></select></label><label class="wc-value-sort"><span>Show</span><select id="valueView"><option value="all" selected>All players</option><option value="positive">Positive gaps only</option><option value="top10">Top 10 positive gaps</option></select></label></div><p id="valueCount" class="wc-note" aria-live="polite"></p>'+
  '<div class="wc-value-head" aria-hidden="true"><span>Player / opponent</span><span>Last 10 means</span><span>Mean Δ</span><span>Welch test</span><span>Market odds</span><span>Form odds</span><span>Proxy gap</span></div><div id="valueRows"></div><p class="wc-note">Tap a row for the original odds, comparison chart and match histories. † indicates the matchup includes older records; inspect the dates.</p>';
  const search=root.querySelector("#valueSearch"),sort=root.querySelector("#valueSort"),view=root.querySelector("#valueView"),rows=root.querySelector("#valueRows");
  function show(){
    let q=search.value.trim().toLowerCase();
    const pool=view.value==="top10"?topTen:view.value==="positive"?positive:ranked;
    const selected=pool.filter(r=>!q||(r.name+" "+r.opponent).toLowerCase().includes(q));
    const value=r=>{const k=sort.value;if(k==="p")return r.p??Infinity;if(k==="marketFavorite"||k==="marketUnderdog")return Number.isFinite(r.implied)?(k==="marketFavorite"?-r.implied:r.implied):Infinity;return -(r[k]??-Infinity)};
    selected.sort(sort.value==="edge"?byGap:(a,b)=>value(a)-value(b)||byGap(a,b));
    root.querySelector("#valueCount").textContent=selected.length+" of "+pool.length+" players · "+(view.value==="top10"?"top 10 positive gaps":view.value==="positive"?"positive proxy gaps only":"all proxy gaps")+".";
    rows.innerHTML=selected.map(r=>{
      const gap=Number.isFinite(r.edge)?signed(r.edge*100,1)+" pp":"—",gapClass=r.edge>0?"wc-value-positive":r.edge<0?"wc-value-negative":"";
      return '<button type="button" class="wc-value-row" data-value-match="'+r.match+'" aria-label="'+esc(r.name+" versus "+r.opponent+", proxy gap "+gap+", open match details")+'">'+
      '<span class="wc-value-player"><strong>'+playerLabel(r.name)+(r.older?' <sup title="Includes older match history">†</sup>':'')+'</strong><small>vs '+esc(r.opponent)+'</small></span>'+
      '<span><small class="wc-value-mobile-label">Last 10 means</small><strong>'+decimal(r.a?.mean)+' / '+decimal(r.b?.mean)+'</strong><small>SD '+decimal(r.a?.sd,1)+' / '+decimal(r.b?.sd,1)+' · n '+(r.a?.n??0)+'/'+(r.b?.n??0)+'</small></span>'+
      '<span><small class="wc-value-mobile-label">Mean difference</small><strong class="'+(r.diff>0?"wc-value-positive":r.diff<0?"wc-value-negative":"")+'">'+signed(r.diff)+'</strong></span>'+
      '<span><small class="wc-value-mobile-label">Welch test</small><strong>t '+signed(r.t)+'</strong><small>p '+esc(pval(r.p))+' · q '+esc(pval(r.q))+'</small><small>df '+decimal(r.df,1)+'</small></span>'+
      '<span><small class="wc-value-mobile-label">Market odds</small><strong class="wc-value-price">'+oddsLabel(r.name,valueRound)+'</strong><small>Break-even '+percent(r.implied)+'</small><small>No-vig '+percent(r.fair)+'</small></span>'+
      '<span><small class="wc-value-mobile-label">Form odds</small><strong class="wc-value-model-odds">'+scoringOdds(r.proxy)+'</strong><small>'+percent(r.proxy)+' scoring chance</small></span>'+
      '<span><small class="wc-value-mobile-label">Proxy gap</small><strong class="'+gapClass+'">'+gap+'</strong></span></button>';
    }).join("")||'<p class="wc-note">No players match your filters.</p>';
    rows.querySelectorAll("[data-value-match]").forEach(b=>b.onclick=()=>openMatch(Number(b.dataset.valueMatch),b,valueRound));
  }
  root.querySelector("#valueRound").onchange=e=>{valueRound=Number(e.target.value);valuePage()};sort.value="edge";view.value="all";
  search.oninput=show;sort.onchange=show;view.onchange=show;show();
 }catch(error){root.innerHTML='<h2>Value Analysis</h2><p>Unable to load the saved comparison snapshot. Please reload the page.</p>';console.error(error)}
}
async function refresh(){try{const response=await fetch("https://raw.githubusercontent.com/camdenguay12/darts-dashboard/main/data/world-championship-2027.json?t="+Date.now(),{cache:"no-store"});if(!response.ok)throw Error();const d=await response.json();if(d.draw.length!==64)throw Error();draw=d.draw;results=d.results||{};source=d.source;updated=d.updatedAt;restorePublishedFantasy(d);reconcile();({today,predictor,fantasy}[mode])()}catch(e){if(!draw.length){try{const d=await (await fetch("data/world-championship-2027.json")).json();draw=d.draw;results=d.results||{};source=d.source;updated=d.updatedAt;restorePublishedFantasy(d);reconcile();({today,predictor,fantasy}[mode])()}catch{root.textContent="Unable to load championship draw. Please refresh."}}}}
if(mode==='value'){valuePage()}else{refresh();if(mode==='predictor')loadEntries();setInterval(refresh,60000);}
})();