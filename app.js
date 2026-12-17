// Scroll so a bar sits just below the sticky transport bar, leaving the rest of the screen for what comes next.
function barToTop(el,smooth){if(!el||!el.offsetParent)return;const t=document.querySelector('.transport');const off=(t?t.getBoundingClientRect().bottom:0)+6;const y=Math.max(0,el.getBoundingClientRect().top+scrollY-off);if(Math.abs(y-scrollY)>2)scrollTo({top:y,behavior:smooth?'smooth':'auto'})}
{
const D=SONG.data,GRID=SONG.grid;
const OPEN={1:64,2:59,3:55,4:50,5:45,6:40},SN={1:'e',2:'B',3:'G',4:'D',5:'A',6:'E'};
const SH=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],FL=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const KEY=SONG.key;
const NB=D.bars.length;const CAPO=b=>(D.bars[b]&&D.bars[b][4])||0;const ROM=['','I','II','III','IV','V','VI','VII'];
const base=D.notes.map((r,i)=>({id:i,b:r[0],t:r[1],d:r[2],s:r[3],f:r[4],p:r[5],v:r[6],fg:r[7]||0,pos:r[8]||'',harm:r[4][0]==='h',vel:r[6]==='m'?.9:(r[1]%8===0?.72:.55)}));
let ed={},hist=[],sel=null,PS={};
const POS=D.pos||{};
try{PS=JSON.parse(localStorage.getItem(KEY+'-pos')||'{}')}catch(e){}
const pkey=n=>n.pos.slice(0,n.pos.lastIndexOf('.'));
const inactive=n=>!!n.pos&&n.pos!==pkey(n)+'.'+(PS[pkey(n)]||0);
try{ed=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const hd=window.claude?.hot?.data; if(hd&&hd.ed) ed=hd.ed;
window.claude?.hot?.snapshot?.(()=>({ed}));
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(ed))}catch(e){}};
const N=i=>{const n=base[i],e=ed[i]||{};const s=e.s??n.s,f=e.f??n.f;const harm=String(f)[0]==='h';return {...n,s,f,harm,p:harm?n.p:OPEN[s]+CAPO(n.b)+(+f),vel:e.vel??n.vel,mute:!!e.mute||inactive(n),off:inactive(n),flag:!!e.flag,c:e.c||'',edited:['s','f','vel','mute'].some(k=>k in e)}};
const MX=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'];const nm=SONG.spell==='key'?(p,b)=>(D.bars[b][3]<=-3?FL:SH)[p%12]+(Math.floor(p/12)-1):(p,b)=>MX[p%12]+(Math.floor(p/12)-1);
const fl=f=>String(f)[0]==='h'?'<'+String(f).slice(1)+'>':String(f);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function setE(i,patch){hist.push(JSON.stringify(ed));if(hist.length>200)hist.shift();ed[i]={...(ed[i]||{}),...patch};for(const k in ed[i])if(ed[i][k]===undefined||ed[i][k]==='')delete ed[i][k];if(!Object.keys(ed[i]).length)delete ed[i];save();renderNote(i);renderSide();if(typeof fbRef==='function'){fbDirty=true;showAt(fbStep)}}
const $=id=>document.getElementById(id);

// ---------- tab ----------
const X=t=>((t+.5)/16*100), Y=s=>(8+(s-1)*26.8);
const RN=l=>l.startsWith('Position ')?l.slice(9).replace(/ .*/,''):l.startsWith('Open')?'open':'';
function chordLab(b,h,c,show){
 const k=b+'.'+h,o=POS[k],left=h?'50%':'0';
 if(c==='-')return '';
 if(!o)return show?`<span style="left:${left}">${esc(c)}</span>`:'';
 const cur=PS[k]||0,lab=o[cur][0].replace(' (original)','');
 return `<button class="chb${cur?' moved':''}" style="left:${left}" data-ch="${k}" aria-haspopup="true" aria-label="${esc(c)}, ${esc(lab)}. Choose another position" title="Choose where on the neck to play this chord"><span class="${show?'':'dim'}">${esc(c)}</span><small>${esc(RN(lab))}</small></button>`;
}
const VOC=(D.voc||[]).map((v,k)=>({k,b:v[0],t:v[1],d:v[2],p:v[3],sb:v[4]??v[0]}));
const VNM=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'];
let LYT='';try{LYT=localStorage.getItem(KEY+'-lyr')||''}catch(e){}
function parseLyr(text){const out=new Array(VOC.length).fill('');let i=0,extra=0;
 for(const raw of text.split('\n')){const ln=raw.trim();if(!ln||ln[0]==='#')continue;const m=ln.match(/^@\s*(\d+)/);if(m){const j=VOC.findIndex(v=>v.sb>=+m[1]-1);i=j<0?VOC.length:j;continue}
  for(const tok of ln.split(/\s+/)){if(tok==='_'){i++;continue}const parts=tok.split('-').filter(x=>x);parts.forEach((p,k)=>{if(i<VOC.length)out[i]=p+(k<parts.length-1?'-':'');else extra++;i++})}}
 return {out,used:out.filter(x=>x).length,extra}}
let LY=parseLyr(LYT).out;
function vocHTML(b){
 const vs=VOC.filter(v=>v.b===b);if(!vs.length)return '';
 let lo=Math.min(...vs.map(v=>v.p)),hi=Math.max(...vs.map(v=>v.p));if(hi-lo<6){const m=(hi+lo)/2;lo=m-3;hi=m+3}
 return `<div class="voc" aria-label="Voice melody, bar ${b+1}"><span class="vl">♪</span>`+vs.map(v=>`<button class="vn" id="nv${v.k}" data-vi="${v.k}" style="left:${v.t/16*100}%;width:calc(${Math.min(16-v.t,v.d)/16*100}% - 2px);top:${(hi-v.p)/(hi-lo)*28}px" title="Voice: ${VNM[v.p%12]}${Math.floor(v.p/12)-1}" aria-label="Voice note ${VNM[v.p%12]}${Math.floor(v.p/12)-1}">${VNM[v.p%12]}${Math.floor(v.p/12)-1}</button><span class="ly" id="ly${v.k}" style="left:${v.t/16*100}%">${esc(LY[v.k]||'')}</span>`).join('')+'</div>';
}
function barHTML(b){
 const [lab,c1,c2]=D.bars[b];
 const ch=chordLab(b,0,c1,true)+chordLab(b,1,c2,c2!==c1);
 const strings=[1,2,3,4,5,6].map(s=>`<div class="s" style="top:${Y(s)}px"></div><span class="sl" style="top:${Y(s)}px">${SN[s]}</span>`).join('');
 const beats=[0,4,8,12].map(t=>`<div class="bt${t?'':' b0'}" style="left:${t/16*100}%"></div>`).join('');
 const notes=base.filter(n=>n.b===b).map(n=>`<div class="dur" id="d${n.id}"></div><button class="n" id="n${n.id}" data-i="${n.id}"></button>`).join('');
 return `<div class="bar${(D.hl||[]).some(h=>b>=h[0]&&b<=h[1])?' hl':''}" id="b${b}"><div class="bh"><b>${b+1}</b>${lab?`<span class="sec">${esc(lab)}</span>`:''}${CAPO(b)&&(b===0||CAPO(b)!==CAPO(b-1))?`<span class="sec">Capo ${ROM[CAPO(b)]}</span>`:''}<button data-pb="${b}" aria-label="Play from bar ${b+1}">Play from here</button></div>${vocHTML(b)}<div class="ch">${ch}</div><div class="tab">${strings}${beats}${notes}<div class="ph" id="ph${b}"></div></div><div class="pl" id="pl${b}" aria-hidden="true"></div></div>`;
}
$('bars').innerHTML=D.bars.map((_,b)=>barHTML(b)).join('');
function renderNote(i){
 const n=N(i),el=$('n'+i),d=$('d'+i);
 el.textContent=fl(n.f);el.style.left=X(n.t)+'%';el.style.top=Y(n.s)+'px';
 el.style.display=d.style.display=n.off?'none':'';el.className='n '+n.v+(n.flag?' flag':'')+(n.mute?' mute':'')+(n.edited?' ed':'')+(sel===i?' sel':'');
 el.title=`${nm(n.p,n.b)} · ${n.v==='m'?'melody':'accompaniment'} · strength ${Math.round(n.vel*100)}%`;
 el.setAttribute('aria-label',`Bar ${n.b+1}, string ${SN[n.s]}, fret ${fl(n.f)}, ${nm(n.p,n.b)}${n.flag?', flagged':''}`);
 d.style.left=X(n.t)+'%';d.style.top=Y(n.s)+'px';d.style.width=Math.max(0,(Math.min(16,n.t+n.d)-n.t-.5)/16*100)+'%';d.style.opacity=n.v==='m'?.25:.12;
}
base.forEach(n=>renderNote(n.id));
$('bars').addEventListener('click',e=>{const v=e.target.closest('[data-vi]');if(v){initAudio();ctx.resume?.();const o=VOC[+v.dataset.vi];playVoice({p:o.p,vel:.8,v:'v'},ctx.currentTime+.02,.6);if(synced()&&vid.paused)vid.currentTime=Math.max(0,g2t(o.b*16+o.t)+off()-.05)}},true);
$('bars').addEventListener('click',e=>{const t=e.target.closest('[data-i]');if(t){const i=+t.dataset.i;select(i);audition(i);if(synced()&&vid.paused)vid.currentTime=Math.max(0,g2t(base[i].b*16+base[i].t)+off()-.05);return}const p=e.target.closest('[data-pb]');if(p){const b=+p.dataset.pb;if(synced()){vid.currentTime=Math.max(0,g2t(b*16)+off()-.4);vplay()}else start(b)}});
function select(i){const o=sel;sel=i;if(o!=null)renderNote(o);if(i!=null)renderNote(i);renderSide();if(i!=null&&!playing&&typeof showAt==='function')showAt(base[i].b*16+base[i].t)}

// ---------- side panels ----------
function beatLabel(t){const b=Math.floor(t/4)+1,r=t%4;if(r%1)return `beat ${b}, triplet`;return r?`beat ${b} + ${['','16th','8th','3rd 16th'][r]}`:`beat ${b}`}
function renderSide(){
 const ib=$('ib');
 if(sel==null){ib.innerHTML='<p class="meta">Nothing selected. Click a fret number in the tab.</p>'}
 else{const n=N(sel);
  ib.innerHTML=`<div class="big">${esc(nm(n.p,n.b))} <span class="meta">string ${SN[n.s]}, fret ${esc(fl(n.f))}</span></div>
  <div class="meta">Bar ${n.b+1}, ${beatLabel(n.t)} · ${n.v==='m'?'melody':'accompaniment'}</div>
  <div class="row" style="margin-top:8px"><label for="ivel">Strength</label><input type="range" id="ivel" min="0" max="1" step=".01" value="${n.vel}"><output>${Math.round(n.vel*100)}%</output></div>
  <div class="btns" style="margin:8px 0"><button id="iflag" class="${n.flag?'on':''}">${n.flag?'Flagged as wrong':'Flag as wrong'}</button><button id="imute">${n.mute?'Unmute':'Mute'}</button><button id="iplay">Hear it</button></div>
  <div class="btns" style="margin-bottom:8px">${n.harm?'':'<button id="fd" aria-label="Fret down">Fret −1</button><button id="fu" aria-label="Fret up">Fret +1</button>'}<button id="sd" aria-label="Same pitch on lower string">String ↓</button><button id="su" aria-label="Same pitch on higher string">String ↑</button><button id="irev">Revert</button></div>
  <input type="text" id="icom" placeholder="What sounds wrong? (optional)" value="${esc(n.c)}" style="width:100%" aria-label="Comment">
  <p class="hint">Keys: F flag, M mute, ←/→ previous/next note, ↑/↓ fret.</p>`;
  $('ivel').oninput=e=>{e.target.nextElementSibling.textContent=Math.round(e.target.value*100)+'%'};
  $('ivel').onchange=e=>setE(sel,{vel:+e.target.value});
  $('iflag').onclick=()=>setE(sel,{flag:!N(sel).flag||undefined});
  $('imute').onclick=()=>setE(sel,{mute:!N(sel).mute||undefined});
  $('iplay').onclick=()=>audition(sel);
  if($('fd')){$('fd').onclick=()=>fret(-1);$('fu').onclick=()=>fret(1)}
  $('sd').onclick=()=>moveString(1);$('su').onclick=()=>moveString(-1);
  $('irev').onclick=()=>{const e=ed[sel]||{};setE(sel,{s:undefined,f:undefined,vel:undefined,mute:undefined,flag:e.flag,c:e.c})};
  $('icom').onchange=e=>setE(sel,{c:e.target.value.trim(),flag:e.target.value.trim()?true:(ed[sel]||{}).flag});
 }
 const fls=base.map(n=>N(n.id)).filter(n=>n.flag);
 $('fc').textContent=fls.length?`(${fls.length})`:'';
 $('flist').innerHTML=fls.length?fls.map(n=>`<li data-go="${n.id}">Bar ${n.b+1}, ${beatLabel(n.t)}: ${esc(SN[n.s])} string fret ${esc(fl(n.f))} (${esc(nm(n.p,n.b))})${n.c?' – '+esc(n.c):''}</li>`).join(''):'<li style="list-style:none;margin-left:-18px" class="meta">No notes flagged yet.</li>';
 const eds=base.map(n=>N(n.id)).filter(n=>n.edited);
 const lines=[];
 if(fls.length){lines.push('Notes I think are wrong:');fls.forEach(n=>lines.push(`- Bar ${n.b+1}, ${beatLabel(n.t)}, ${n.v==='m'?'melody':'accomp.'}: ${SN[n.s]} string fret ${fl(base[n.id].f)}${base[n.id].s!==n.s?' (orig. string '+SN[base[n.id].s]+')':''} = ${nm(base[n.id].p,n.b)}${n.c?' — '+n.c:''}`))}
 if(eds.length){lines.push('My edits:');eds.forEach(n=>{const o=base[n.id];const ch=[];if(n.s!==o.s||String(n.f)!==String(o.f))ch.push(`${SN[o.s]}${fl(o.f)} (${nm(o.p,n.b)}) → ${SN[n.s]}${fl(n.f)} (${nm(n.p,n.b)})`);if(n.vel!==o.vel)ch.push(`strength ${Math.round(o.vel*100)}% → ${Math.round(n.vel*100)}%`);if(n.mute)ch.push('muted');lines.push(`- Bar ${n.b+1}, ${beatLabel(n.t)}: ${ch.join(', ')}`)})}
 const pc=Object.keys(PS);if(pc.length){lines.push('Chord positions I changed:');pc.forEach(k=>{const [b,h]=k.split('.').map(Number);lines.push(`- Bar ${b+1}, ${h?'second':'first'} half, ${chordName(k)}: ${POS[k][PS[k]][0]}`)})}
 lines.push(`Sound: ${$('presets').querySelector('.act')?.textContent||'custom'}, tempo ${$('tempo').value}`);
 $('report').value=lines.length>1?lines.join('\n'):'Nothing flagged or edited yet.';
}
$('flist').addEventListener('click',e=>{const li=e.target.closest('[data-go]');if(li){const i=+li.dataset.go;select(i);$('n'+i).scrollIntoView({block:'center',behavior:'smooth'})}});
function fret(dlt){const n=N(sel);const f=+n.f+dlt;if(f<0||f>15)return;setE(sel,{f:f===+base[sel].f&&n.s===base[sel].s?undefined:f})}
function moveString(dir){const n=N(sel);if(n.harm)return;for(let s=n.s+dir;s>=1&&s<=6;s+=dir){const f=n.p-OPEN[s];if(f>=0&&f<=15){setE(sel,{s,f});return}}}
$('copy').onclick=async()=>{const t=$('report').value;try{await navigator.clipboard.writeText(t);$('copymsg').textContent='Copied. Paste it into the chat.'}catch(e){$('report').select();$('copymsg').textContent='Copy was blocked here: the text is selected below, copy it manually.'}};
$('undo').onclick=()=>{if(!hist.length)return;ed=JSON.parse(hist.pop());save();base.forEach(n=>renderNote(n.id));renderSide()};
$('reset').onclick=e=>{if(e.target.dataset.c){hist.push(JSON.stringify(ed));ed={};save();PS={};savePS();for(let b=0;b<NB;b++)refreshBar(b);base.forEach(n=>renderNote(n.id));renderSide();e.target.textContent='Clear all edits';delete e.target.dataset.c}else{e.target.dataset.c=1;e.target.textContent='Click again to clear'}};
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,textarea,select'))return;
 if(e.code==='Space'){e.preventDefault();$('play').click();return}
 if(sel==null)return;
 const order=base.filter(n=>!inactive(n)).map(n=>n.id).sort((a,b)=>(base[a].b*16+base[a].t)-(base[b].b*16+base[b].t)||base[a].s-base[b].s);
 const k=order.indexOf(sel);
 if(e.key==='f'||e.key==='F')setE(sel,{flag:!N(sel).flag||undefined});
 else if(e.key==='m'||e.key==='M')setE(sel,{mute:!N(sel).mute||undefined});
 else if(e.key==='ArrowRight'&&k<order.length-1){e.preventDefault();select(order[k+1]);audition(sel);$('n'+sel).scrollIntoView({block:'nearest'})}
 else if(e.key==='ArrowLeft'&&k>0){e.preventDefault();select(order[k-1]);audition(sel);$('n'+sel).scrollIntoView({block:'nearest'})}
 else if(e.key==='ArrowUp'&&!N(sel).harm){e.preventDefault();fret(1);audition(sel)}
 else if(e.key==='ArrowDown'&&!N(sel).harm){e.preventDefault();fret(-1);audition(sel)}
});

// ---------- sound controls ----------
const FX=[['drive','Drive',0,1,.01,0],['tone','Tone',0,1,.01,.62],['body','Body',-1,1,.01,.2],['chorus','Chorus',0,1,.01,0],['delay','Echo mix',0,1,.01,0],['dtime','Echo time',.08,.8,.01,.32],['fb','Echo repeats',0,.85,.01,.3],['verb','Reverb',0,1,.01,.25],['room','Room size',.3,6,.1,2.2]];
const MIX=[['vol','Guitar volume',0,1,.01,.8],['voc','Voice melody',0,1.5,.01,.6],['mel','Melody level',0,1.5,.01,1],['acc','Accompaniment',0,1.5,.01,.8],['bass','Bass strings',0,1.5,.01,1],['ring','Let ring',.3,2.5,.05,1],['human','Humanize',0,1,.01,.55],['bright','Pick attack',0,1,.01,.5]];
const PRE={'Nylon':{drive:0,tone:.55,body:.35,chorus:0,delay:0,verb:.25,room:2.2,bright:.35},'Steel string':{drive:0,tone:.85,body:0,chorus:.1,delay:0,verb:.2,room:1.8,bright:.8},'Jazz box':{drive:.08,tone:.3,body:.6,chorus:0,delay:0,verb:.15,room:1.5,bright:.3},'Ambient':{drive:0,tone:.65,body:.1,chorus:.55,delay:.35,dtime:.42,fb:.45,verb:.6,room:5,bright:.45},'Overdrive':{drive:.7,tone:.5,body:.2,chorus:0,delay:.15,dtime:.3,fb:.25,verb:.2,room:2,bright:.6}};
let P={};[...FX,...MIX].forEach(r=>P[r[0]]=r[5]);
try{Object.assign(P,JSON.parse(localStorage.getItem(KEY+'-fx')||'{}'))}catch(e){}
const sliders=(rows,el)=>{el.innerHTML=rows.map(([k,l,mi,ma,st])=>`<div class="row"><label for="p_${k}">${l}</label><input type="range" id="p_${k}" min="${mi}" max="${ma}" step="${st}" value="${P[k]}"><output id="o_${k}"></output></div>`).join('')};
sliders(FX,$('fx'));sliders(MIX,$('mix'));
const show=k=>{const r=[...FX,...MIX].find(r=>r[0]===k);$('o_'+k).textContent=k==='dtime'?Math.round(P[k]*1000)+'ms':k==='room'?(+P[k]).toFixed(1)+'s':Math.round(P[k]*100)+'%'};
Object.keys(P).forEach(k=>$('p_'+k)&&show(k));
$('presets').innerHTML=Object.keys(PRE).map(n=>`<button class="pre" data-p="${esc(n)}">${esc(n)}</button>`).join('');
const markPre=n=>[...$('presets').children].forEach(b=>b.classList.toggle('act',b.dataset.p===n));
$('presets').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;Object.assign(P,PRE[b.dataset.p]);Object.keys(P).forEach(k=>{if($('p_'+k)){$('p_'+k).value=P[k];show(k)}});markPre(b.dataset.p);applyFx(true);persist();renderSide()};
document.querySelectorAll('aside input[type=range][id^=p_]').forEach(el=>el.addEventListener('input',()=>{const k=el.id.slice(2);P[k]=+el.value;show(k);markPre(null);applyFx(k==='room');persist()}));
const persist=()=>{try{localStorage.setItem(KEY+'-fx',JSON.stringify(P))}catch(e){}};
markPre('Nylon');

// ---------- audio ----------
let playStart=0,nextClick=0,nextClickV=0,ending=false,ctx=null,nodes={},bufs={},playing=false,timer=null,anchorT=0,anchorStep=0,ev=[],evi=0,lastBar=-1;
function initAudio(){
 if(ctx)return;
 ctx=new (window.AudioContext||window.webkitAudioContext)();
 const c=ctx;
 nodes.in=c.createGain();
 nodes.drive=c.createWaveShaper();nodes.drive.oversample='4x';
 nodes.pre=c.createGain();
 nodes.body=c.createBiquadFilter();nodes.body.type='peaking';nodes.body.frequency.value=220;nodes.body.Q.value=.9;
 nodes.tone=c.createBiquadFilter();nodes.tone.type='lowpass';nodes.tone.Q.value=.5;
 nodes.dry=c.createGain();
 nodes.chD=c.createDelay(.1);nodes.chD.delayTime.value=.018;nodes.lfo=c.createOscillator();nodes.lfo.frequency.value=.9;nodes.lfoG=c.createGain();nodes.lfoG.gain.value=.004;nodes.lfo.connect(nodes.lfoG).connect(nodes.chD.delayTime);nodes.lfo.start();nodes.chW=c.createGain();
 nodes.dl=c.createDelay(2);nodes.fb=c.createGain();nodes.dlW=c.createGain();nodes.dlF=c.createBiquadFilter();nodes.dlF.type='lowpass';nodes.dlF.frequency.value=3500;
 nodes.rv=c.createConvolver();nodes.rvW=c.createGain();
 nodes.comp=c.createDynamicsCompressor();nodes.comp.threshold.value=-14;nodes.comp.ratio.value=3;
 nodes.out=c.createGain();{const L=c.sampleRate,nb=c.createBuffer(1,L,L),nd=nb.getChannelData(0);for(let i=0;i<L;i++)nd[i]=Math.random()*2-1;nodes.noise=nb}nodes.vout=c.createGain();nodes.vout.connect(c.destination);
 nodes.in.connect(nodes.pre).connect(nodes.drive).connect(nodes.body).connect(nodes.tone);
 const bus=c.createGain();nodes.tone.connect(bus);
 bus.connect(nodes.dry).connect(nodes.comp);
 bus.connect(nodes.chD).connect(nodes.chW).connect(nodes.comp);
 bus.connect(nodes.dl);nodes.dl.connect(nodes.dlF).connect(nodes.fb).connect(nodes.dl);nodes.dl.connect(nodes.dlW).connect(nodes.comp);
 bus.connect(nodes.rv).connect(nodes.rvW).connect(nodes.comp);
 nodes.comp.connect(nodes.out).connect(c.destination);
 applyFx(true);
}
function curve(k){const n=2048,a=new Float32Array(n),amt=k*60;for(let i=0;i<n;i++){const x=i/(n-1)*2-1;a[i]=amt?((1+amt)*x/(1+amt*Math.abs(x)))/((1+amt)/(1+amt)) :x}return a}
function impulse(sec){const c=ctx,len=Math.floor(c.sampleRate*sec),b=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}return b}
function applyFx(ir){
 if(!ctx)return;const t=ctx.currentTime;
 nodes.drive.curve=curve(P.drive);nodes.pre.gain.setTargetAtTime(1+P.drive*2,t,.02);
 nodes.body.gain.setTargetAtTime(P.body*9,t,.02);
 nodes.tone.frequency.setTargetAtTime(600*Math.pow(30,P.tone),t,.02);
 nodes.dry.gain.setTargetAtTime(1/(1+P.drive*1.5),t,.02);
 nodes.chW.gain.setTargetAtTime(P.chorus*.8,t,.02);nodes.lfoG.gain.setTargetAtTime(.001+P.chorus*.005,t,.02);
 nodes.dl.delayTime.setTargetAtTime(P.dtime,t,.05);nodes.fb.gain.setTargetAtTime(P.fb,t,.02);nodes.dlW.gain.setTargetAtTime(P.delay*.7,t,.02);
 if(ir)nodes.rv.buffer=impulse(P.room);
 nodes.rvW.gain.setTargetAtTime(P.verb*1.2,t,.02);
 nodes.out.gain.setTargetAtTime(P.vol,t,.02);
}
function pluck(p,harm,vr=0){
 const key=p+(harm?'h':'')+'_'+Math.round(P.bright*10)+'_'+vr;
 if(bufs[key])return bufs[key];
 const sr=ctx.sampleRate,f=440*Math.pow(2,(p-69)/12),len=Math.floor(sr*4),b=ctx.createBuffer(1,len,sr),d=b.getChannelData(0);
 if(harm){for(let i=0;i<len;i++)d[i]=Math.sin(2*Math.PI*f*i/sr)*Math.exp(-i/sr*1.1)*Math.min(1,i/80)*.7}
 else{
  const N=sr/f,n=Math.floor(N),frac=N-n,buf=new Float32Array(n+1);
  let lp=0;const br=.25+P.bright*.7;
  for(let i=0;i<=n;i++){const r=Math.random()*2-1;lp=lp+(r-lp)*br;buf[i]=lp}
  {const pp=Math.max(1,Math.round(n*(.1+.05*vr+Math.random()*.05)));const cp=buf.slice();for(let i=pp;i<=n;i++)buf[i]=cp[i]-.8*cp[i-pp]}
  const decay=Math.pow(.5,1/(sr*(p<52?3.4:p<64?2.4:1.6)/N));
  let idx=0,prev=0;
  for(let i=0;i<len;i++){const a=buf[idx],nx=buf[(idx+1)%(n)];const y=(a*(1-frac)+nx*frac);const out=.5*(y+prev);prev=y;buf[idx]=out*decay*1.0;d[i]=a;idx=(idx+1)%n}
  let m=0;for(let i=0;i<4000;i++)m=Math.max(m,Math.abs(d[i]));if(m)for(let i=0;i<len;i++)d[i]/=m*1.4;
 }
 return bufs[key]=b;
}
function click(when,accent){
 const v=+$('metv').value;if(v<=0)return;
 const o=ctx.createOscillator(),g=ctx.createGain();o.type='square';o.frequency.value=accent?1760:1100;
 g.gain.setValueAtTime(0.0001,when);g.gain.exponentialRampToValueAtTime(.35*v*(accent?1:.7),when+.002);g.gain.exponentialRampToValueAtTime(.0001,when+.06);
 const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=4000;
 o.connect(f).connect(g).connect(ctx.destination);o.start(when);o.stop(when+.08);
}
function voiceGain(n){if(n.v==='v')return $('vocon').checked?n.vel*P.voc:0;let g=n.vel*(n.v==='m'?P.mel:P.acc);if(n.v==='a'&&n.s>=4)g*=P.bass;if($('solo').checked&&n.v!=='m')g=0;return g}
function playVoice(n,when,dur){
 const g0=voiceGain(n);if(g0<=0)return;const c=ctx,h=P.human,fq=p=>440*Math.pow(2,(p-69)/12),f=fq(n.p),len=Math.max(.12,Math.min(dur,4)*.95),R=Math.random;
 const f0=n.prevP?fq(n.prevP):f*Math.pow(2,-(.25+.45*h)/12),gl=n.prevP?.05+.03*h:.07+.06*h;
 const o1=c.createOscillator(),o2=c.createOscillator(),og=c.createGain();o1.type='sawtooth';o2.type='square';og.gain.value=.12;
 [o1,o2].forEach((o,i)=>{o.frequency.setValueAtTime(f0,when);o.frequency.exponentialRampToValueAtTime(f,when+gl);if(i)o.detune.value=4});
 // vibrato that grows while the note is held, plus slow pitch drift
 const vib=c.createOscillator(),vg=c.createGain();vib.frequency.value=4.8+R()*1.2;vg.gain.setValueAtTime(0,when);
 if(len>.3){vg.gain.setValueAtTime(0,when+.18);vg.gain.linearRampToValueAtTime(f*(.004+.005*h),when+Math.min(len,.7))}
 const dr=c.createOscillator(),dg=c.createGain();dr.frequency.value=.5+R()*.5;dg.gain.value=f*.0025*h;
 vib.connect(vg);dr.connect(dg);[vg,dg].forEach(x=>{x.connect(o1.frequency);x.connect(o2.frequency)});
 // vowel-like formants, varied a little per note like changing syllables
 const src=c.createGain();o1.connect(src);o2.connect(og).connect(src);
 const sum=c.createGain();const F=[[650+R()*150,6,1],[1080+R()*300,8,.5],[2500+R()*250,10,.22]];
 F.forEach(([fr,q,gn])=>{const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=fr;bp.Q.value=q;const gg=c.createGain();gg.gain.value=gn*3;src.connect(bp).connect(gg).connect(sum)});
 const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1100;const lg=c.createGain();lg.gain.value=.35;src.connect(lp).connect(lg).connect(sum);
 // breath noise, stronger at the start of a note
 const nz=c.createBufferSource();nz.buffer=nodes.noise;nz.loop=true;const nb=c.createBiquadFilter();nb.type='bandpass';nb.frequency.value=1900;nb.Q.value=.8;const ng=c.createGain();
 ng.gain.setValueAtTime(0,when);ng.gain.linearRampToValueAtTime(.05*h*g0,when+.02);ng.gain.linearRampToValueAtTime(.012*h*g0,when+.09);ng.gain.setValueAtTime(.012*h*g0,when+len);ng.gain.linearRampToValueAtTime(0,when+len+.1);
 nz.connect(nb).connect(ng);
 const g=c.createGain(),pk=g0*.22*(1+(R()-.5)*.2*h),at=.045+R()*.04*h,rel=n.last?.22:.1;
 g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(pk,when+at);g.gain.linearRampToValueAtTime(pk*(.78+R()*.1),when+Math.max(at+.01,len));g.gain.linearRampToValueAtTime(0,when+len+rel);
 sum.connect(g);ng.connect(g);g.connect(nodes.vout);g.connect(nodes.rv);
 [o1,o2,vib,dr,nz].forEach(o=>{o.start(when);o.stop(when+len+rel+.05)});return {src:o1,g};
}
function playNote(n,when,dur){
 if(n.v==='v')return playVoice(n,when,dur);
 if(n.mute)return;const g0=voiceGain(n);if(g0<=0)return;
 const src=ctx.createBufferSource();src.buffer=pluck(n.p,n.harm,Math.floor(Math.random()*3));src.detune.value=(Math.random()-.5)*5*P.human;
 const g=ctx.createGain();const len=Math.min(dur,3.8);
 const vl=ctx.createBiquadFilter();vl.type='lowpass';vl.Q.value=.3;vl.frequency.value=1600+9000*Math.pow(Math.min(1.2,n.vel),1.4)*(1-.35*P.human)+3000*(1-P.human);
 g.gain.setValueAtTime(g0*.55,when);g.gain.setValueAtTime(g0*.55,when+len);g.gain.linearRampToValueAtTime(0,when+len+.08);
 src.connect(vl).connect(g).connect(nodes.in);src.start(when);src.stop(when+len+.1);return {src,g};
}
function audition(i){initAudio();ctx.resume?.();const n=N(i);playNote(n,ctx.currentTime+.02,1.4)}
let speedMul=1,lastSd=60/SONG.tempo/4;
const stepDur=()=>60/((+$('tempo').value||SONG.tempo)*speedMul)/4;
let ug=true;const useG=()=>$('rect').checked&&speedMul===1;
// Recording's timing. Steps before playStart (the count-in) run evenly at the tempo of the first bar played,
// not at the recorded timing of the bar before it, which may be slower or faster.
const cinSlope=()=>(g2t(playStart+16)-g2t(playStart))/16;
const G2=a=>a<playStart?g2t(playStart)+(a-playStart)*cinSlope():g2t(a);
const sT=a=>anchorT+(ug?G2(a)-G2(anchorStep):(a-anchorStep)*lastSd);
const stepAt=t=>{if(!ug)return anchorStep+(t-anchorT)/lastSd;const x=G2(anchorStep)+(t-anchorT),x0=g2t(playStart);return x<x0?playStart+(x-x0)/cinSlope():t2g(x)};
function rebase(){if(playing&&ctx&&mode!=='video'){const step=stepAt(ctx.currentTime);anchorStep=step;anchorT=ctx.currentTime}lastSd=stepDur();ug=useG()}
let drift=0;
function humz(e){
 const h=P.human,R=Math.random;
 if(e.v==='v')return {dt:(R()-.5)*.03*h+drift*.5,v:1+(R()-.5)*.2*h};
 drift=Math.max(-.012*h,Math.min(.012*h,drift*.97+(R()-.5)*.005*h));
 const t=e.t,acc=t%16===0?1.08:t%8===0?1.04:t%4===0?1:t%2===0?.93:.88;
 return {dt:drift+(R()-.5)*.008*h+(e.v==='m'?.004*h:0)+(e.ci||0)*(.006+.012*h),v:(1+(acc-1)*Math.min(1,h*1.6))*(1+(R()-.5)*.22*h)};
}
function buildEvents(){
 const all=base.map(n=>N(n.id)).filter(n=>!n.mute).map(n=>({...n,abs:n.b*16+n.t}));
 all.sort((a,b)=>a.abs-b.abs);
 all.forEach((n,k)=>{const nxt=all.slice(k+1).find(m=>m.s===n.s&&m.abs>n.abs);let ring=nxt?nxt.abs-n.abs:24;if(n.v==='m')ring=Math.min(ring,Math.max(n.d,ring*P.ring));else ring=Math.min(ring,8*P.ring+n.d*.5);if(n.b===NB-1)ring=24;n.ring=Math.max(1,ring)});
 {const grp={};all.forEach(n=>{(grp[n.abs]=grp[n.abs]||[]).push(n)});Object.values(grp).forEach(g=>{if(g.length<2)return;g.sort((x,y)=>y.s-x.s);const up=g[0].t%4===2&&Math.random()<.5;g.forEach((n,i)=>{n.ci=up?g.length-1-i:i})})}
 VOC.forEach((v,i)=>{const pv=VOC[i-1],nx=VOC[i+1],abs=v.b*16+v.t;all.push({id:'v'+v.k,v:'v',b:v.b,t:v.t,d:v.d,p:v.p,s:0,f:'0',abs,ring:v.d,vel:.8,mute:false,prevP:pv&&pv.b*16+pv.t+pv.d>=abs-.5&&pv.p!==v.p?pv.p:0,last:!nx||nx.b*16+nx.t>abs+v.d+2})});
 all.sort((a,b)=>a.abs-b.abs);
 return all;
}
function start(fromBar,countIn){
 initAudio();ctx.resume?.();stop(true);
 ev=buildEvents();fbEv=ev;fbDirty=false;playing=true;ending=false;$('play').textContent='Pause';
 const lp=$('loop').checked;let fb=fromBar;if(lp){const a=+$('lf').value-1,b=+$('lt').value-1;if(fb<a||fb>b)fb=a}
 lastSd=stepDur();ug=useG();playStart=fb*16;anchorStep=playStart-((countIn??$('cin').checked)?16:0);nextClick=anchorStep;nextPerc=playStart;anchorT=ctx.currentTime+.08;evi=ev.findIndex(e=>e.abs>=playStart);if(evi<0)evi=ev.length;
 timer=setInterval(tick,25);tick();requestAnimationFrame(draw);
}
function stop(keep){playing=false;lastBeat=-9;beatDots.forEach(d=>d.classList.remove('on'));clearInterval(timer);$('play').textContent='Play';if(!keep){document.querySelectorAll('.ph').forEach(p=>p.style.display='none');document.querySelectorAll('.n.hit').forEach(n=>n.classList.remove('hit'))}if(ctx&&!keep){nodes.out.gain.cancelScheduledValues(ctx.currentTime);nodes.out.gain.setValueAtTime(0,ctx.currentTime);nodes.out.gain.setTargetAtTime(P.vol,ctx.currentTime+.15,.05)}}
function tick(){
 if(!playing)return;const sd=stepDur(),horizon=ctx.currentTime+.15;
 const lf=(+$('lf').value-1)*16,lt=(+$('lt').value)*16,lp=$('loop').checked&&lt>lf;
 while(true){
  const endStep=lp?lt:NB*16;
  const e=ev[evi];
  const nextAbs=e&&e.abs<endStep?e.abs:endStep;
  const when=sT(nextAbs);
  if(when>horizon)break;
  if(!e||e.abs>=endStep){
   if(lp){
    // With the microphone check: stop at the end of the pass until its last notes are scored (ckPassDone carries on)
    if(PR.on&&CK.on){if(!CK.wait)CK.wait={at:when,lf};break}
    // In practice, decide the next pass now (not when it starts) so its count-in clicks can be scheduled at the new speed.
    let ci=0;if(PR.on){ci=prNext()?16:0;speedMul=PR.speed;lastSd=stepDur();ug=useG();setTimeout(()=>{vidRate(PR.speed);prStatus()},Math.max(0,(when-ctx.currentTime)*1000))}
    anchorT=when;anchorStep=lf-ci;playStart=lf;nextClick=lf-ci;nextPerc=lf;evi=ev.findIndex(x=>x.abs>=lf);continue}
   if(!ending){ending=true;setTimeout(()=>{ending=false;if(playing)stop()},Math.max(0,(when-ctx.currentTime)*1000+3000))}evi=ev.length;break;
  }
  const hz=humz(e);
  if(PR.on&&CK.on)ckExpect(e,when);else playNote({...e,vel:e.vel*hz.v},Math.max(ctx.currentTime,when+hz.dt),(ug?G2(e.abs+e.ring)-G2(e.abs):e.ring*sd)*1.05);
  const id=e.id;setTimeout(()=>{const el=$('n'+id);if(el){el.classList.add('hit');setTimeout(()=>el.classList.remove('hit'),Math.max(120,e.d*lastSd*1000))}},Math.max(0,(when-ctx.currentTime)*1000));
  evi++;
 }
 while(true){
  if(nextClick>=(lp?lt:NB*16))break;
  const w=sT(nextClick);if(w>horizon)break;
  const counting=nextClick<playStart;
  if(($('met').checked||counting)&&w>=ctx.currentTime-.02)click(Math.max(ctx.currentTime,w),((nextClick%16)+16)%16===0);
  nextClick+=4;
 }
 while($('percon').checked){
  if(nextPerc>=(lp?lt:NB*16))break;
  const w=sT(nextPerc);if(w>horizon)break;
  const k=percAt(nextPerc);if(k&&w>=ctx.currentTime-.02){const at=Math.max(ctx.currentTime,w);percHit(k,at);flashPerc(nextPerc,at)}
  nextPerc++;
 }
}
const beatDots=[...document.querySelectorAll('#beats i')];let lastBeat=-9;
function showBeat(step){const k=Math.floor(step/4);if(k===lastBeat)return;lastBeat=k;const bi=((k%4)+4)%4;beatDots.forEach((d,i)=>{d.classList.toggle('on',i===bi&&($('met').checked||step<playStart));d.classList.toggle('acc',i===0)})}
// Bring bar b to the top of the screen (once per bar). A loop back to its first bar jumps at once rather than gliding,
// so the start of the loop is in place before it, or its count-in, begins.
function followTo(b){if(b===lastBar)return;const back=b<lastBar;lastBar=b;if($('follow').checked)barToTop($('b'+b),!back&&!matchMedia('(prefers-reduced-motion: reduce)').matches)}
function draw(){
 if(!playing)return;
 if(CK.wait){$('pos').textContent='Checking…';requestAnimationFrame(draw);return}
 const sd=stepDur();const step=mode==='video'?t2g(vid.currentTime-off()):stepAt(ctx.currentTime);
 showBeat(step);
 if(mode!=='video'&&step<playStart-.01&&step>=anchorStep-.01){$('pos').textContent=`Count-in: ${Math.floor((step-anchorStep)/4)+1}`;followTo(Math.floor(playStart/16))}
 else if(step>=Math.max(0,mode==='video'?-99:playStart)-.01){const b=Math.max(0,Math.min(NB-1,Math.floor(step/16))),t=Math.max(0,step-b*16);
  if(b!==lastBar){document.querySelectorAll('.ph').forEach(p=>p.style.display='none');followTo(b)}
  const ph=$('ph'+b);ph.style.display='block';const fs=Math.floor(step*2)/2;if(fs!==fbStep)showAt(fs);ph.style.left=Math.min(100,t/16*100)+'%';
  $('pos').textContent=`Bar ${b+1}, beat ${Math.floor(t/4)+1}`+(mode==='video'?` · ${vid.currentTime.toFixed(1)}s`:'');
 }
 requestAnimationFrame(draw);
}
$('play').onclick=()=>{if(synced()){vid.paused?vplay():vid.pause();return}
 if(!vid.currentSrc)vmsg('Playing the guitar alone. Load the video above to play them together.');playing?stop():start(sel!=null?base[sel].b:0)};
$('stop').onclick=()=>{if(PR.on){endPractice();return}if(synced()){vid.pause();vid.currentTime=0}stop();$('pos').textContent='Bar 1'};
$('tempo').onchange=()=>{if(Math.abs(+$('tempo').value-SONG.tempo)>.05)$('rect').checked=false;rebase();renderSide()};
$('rect').onchange=()=>{if($('rect').checked)$('tempo').value=SONG.tempo;rebase()};
$('tempo').dataset.old=$('tempo').value;
const markLoop=()=>{const on=$('loop').checked,a=+$('lf').value,b=+$('lt').value;document.querySelectorAll('.bar').forEach((el,i)=>el.classList.toggle('loop',on&&i+1>=a&&i+1<=b))};
['loop','lf','lt'].forEach(id=>$(id).addEventListener('change',markLoop));

$('p_bright').addEventListener('change',()=>{bufs={}});
// ---------- chord positions ----------
const pop=document.createElement('div');pop.id='chpop';pop.hidden=true;pop.setAttribute('role','dialog');document.body.appendChild(pop);let popKey=null;
function savePS(){try{localStorage.setItem(KEY+'-pos',JSON.stringify(PS))}catch(e){}}
function chordName(k){const [b,h]=k.split('.').map(Number);return D.bars[b][1+h]}
function refreshBar(b){const el=$('b'+b);const tmp=document.createElement('div');tmp.innerHTML=barHTML(b);el.querySelector('.ch').replaceWith(tmp.querySelector('.ch'));base.forEach(n=>{if(n.b===b)renderNote(n.id)})}
function setPos(k,i){if(i)PS[k]=i;else delete PS[k];
 const b=+k.split('.')[0];const n=sel!=null?base[sel]:null;if(n&&n.pos&&pkey(n)===k)select(null);refreshBar(b)}
function auditionHalf(k){initAudio();ctx.resume?.();const [b,h]=k.split('.').map(Number);const sd=Math.min(.18,stepDur());const t0=ctx.currentTime+.05;
 base.forEach(n=>{if(n.b===b&&n.t>=h*8&&n.t<h*8+8){const m=N(n.id);if(!m.mute)playNote(m,t0+(n.t-h*8)*sd,Math.max(.4,n.d*sd*1.5))}})}
function posChanged(){savePS();renderSide();if(typeof fbRef==='function'){fbDirty=true;showAt(fbStep)}}
function openPop(btn){
 const k=btn.dataset.ch,o=POS[k],cur=PS[k]||0,c=chordName(k);popKey=k;
 const same=Object.keys(POS).filter(x=>x!==k&&chordName(x)===c).length;
 pop.innerHTML=`<h3>${esc(c)} · bar ${+k.split('.')[0]+1}, ${k.endsWith('.0')?'first':'second'} half</h3>`+
  o.map((v,i)=>`<button class="opt${i===cur?' act':''}" data-opt="${i}"><span>${esc(v[0])}</span><code title="Strings E A D G B e">${esc(v[1])}</code></button>`).join('')+
  (same?`<label><input type="checkbox" id="chall"> Use for every ${esc(c)} (${same} more) where it fits</label>`:'')+
  `<p class="hint" style="margin:6px 0 0">Melody notes in this half-bar move to the same position. Choosing plays it.</p>`;
 const r=btn.getBoundingClientRect();pop.hidden=false;
 pop.style.left=Math.max(8,Math.min(window.scrollX+r.left,window.scrollX+document.documentElement.clientWidth-316))+'px';pop.style.top=(window.scrollY+r.bottom+6)+'px';
 pop.querySelector('.opt.act')?.focus();
}
pop.addEventListener('click',e=>{const b=e.target.closest('[data-opt]');if(!b)return;const i=+b.dataset.opt,k=popKey,lab=POS[k][i][0].replace(' (original)','');
 setPos(k,i);
 if($('chall')?.checked){const c=chordName(k);Object.keys(POS).forEach(x=>{if(x===k||chordName(x)!==c)return;const j=i===0?0:POS[x].findIndex(v=>v[0]===lab);if(j>=0)setPos(x,j)})}
 posChanged();auditionHalf(k);const btn=document.querySelector(`[data-ch="${k}"]`);openPop(btn)});
$('bars').addEventListener('click',e=>{const b=e.target.closest('[data-ch]');if(b){e.stopPropagation();if(!pop.hidden&&popKey===b.dataset.ch){pop.hidden=true;return}openPop(b)}},true);
document.addEventListener('click',e=>{if(!pop.hidden&&!pop.contains(e.target)&&!e.target.closest('[data-ch]'))pop.hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pop.hidden){pop.hidden=true;document.querySelector(`[data-ch="${popKey}"]`)?.focus()}});
// ---------- slow practice ----------
const PR={on:false,speed:1,count:0};
const pv=id=>+$(id).value;
['ps','pg','pst','prp'].forEach(id=>{const o=$('o'+id);const upd=()=>o.textContent=id==='prp'?$(id).value:$(id).value+'%';$(id).addEventListener('input',upd);upd()});
const PRK=['pf','pt','ps','pg','pst','prp','pcin'];
try{const sv=JSON.parse(localStorage.getItem(KEY+'-prac')||'{}');PRK.forEach(k=>{if(sv[k]!=null){$(k).value=sv[k];$(k).dispatchEvent(new Event('input'))}})}catch(e){}
const savePr=()=>{try{const o={};PRK.forEach(k=>o[k]=$(k).value);localStorage.setItem(KEY+'-prac',JSON.stringify(o))}catch(e){}};
function vidRate(m){if(!vid.currentSrc)return;vid.playbackRate=Math.max(.5,Math.min(1,m));$('v_rate').value=vid.playbackRate;$('o_rate').textContent=Math.round(vid.playbackRate*100)+'%'}
function setSpeed(m){rebase();speedMul=m;lastSd=stepDur();ug=useG();vidRate(m)}
// A pass of the loop has finished: count it and raise the speed after each set of repeats.
// With the microphone check on, only a clean pass (every note heard) counts.
// Returns whether the next pass should start with a count-in bar (always, with the check on).
function prNext(clean=true){
 if(clean)PR.count++;let up=false;
 if(PR.count>=pv('prp')){PR.count=0;const tgt=pv('pg')/100;if(PR.speed<tgt-1e-6){PR.speed=Math.min(tgt,PR.speed+pv('pst')/100);up=true}}
 const m=$('pcin').value;return CK.on||m==='rep'||(m==='step'&&up);
}
// ---------- play-along check (microphone) ----------
// Every note the arrangement expects in a pass is looked for in the microphone's spectrum near its time:
// the note's pitch, measured over a few of its harmonics, has to stand above the semitones on either side
// and rise at that moment (so a note still ringing from before doesn't count). Chords are checked note by note.
// While listening, the playback guitar and the video's sound are silent; the metronome stays.
const CK={on:false,an:null,buf:null,stream:null,timer:null,exp:[],lats:[],wait:null,last:null,thr:6,vm:false};
window.songbookCheck=CK; // for inspecting the check from the browser console
const midiF=p=>440*Math.pow(2,(p-69)/12);
const ckMsg=t=>{$('ckst').textContent=t};
async function ckMic(){
 if(CK.an)return true;
 initAudio();ctx.resume?.();
 try{CK.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
 catch(e){ckMsg(`The microphone isn't available (${e.name}). Allow it for this site to use the check.`);return false}
 // two views of the microphone: a long window (170 ms) fine enough to tell semitones apart,
 // and a short one (43 ms) quick enough to catch each pluck, even of a note that is still ringing
 const mk=n=>{const an=ctx.createAnalyser();an.fftSize=n;an.smoothingTimeConstant=0;an.minDecibels=-120;an.maxDecibels=0;return an};
 const src=ctx.createMediaStreamSource(CK.stream);CK.an=mk(8192);CK.an2=mk(2048);src.connect(CK.an);src.connect(CK.an2);
 CK.buf=new Float32Array(CK.an.frequencyBinCount);CK.buf2=new Float32Array(CK.an2.frequencyBinCount);
 CK.timer=setInterval(ckFrame,20);ckMsg('Listening.');return true;
}
function ckStopMic(){clearInterval(CK.timer);CK.timer=null;CK.stream?.getTracks().forEach(t=>t.stop());CK.stream=null;CK.an=CK.an2=null}
const db=v=>v>-140?v:-140;
// pitch level in the long window: mean dB over up to 4 harmonics far enough from the next semitone to tell apart
function ckSal(p){
 const b=CK.buf,bw=ctx.sampleRate/CK.an.fftSize,f0=midiF(p);let s=0,n=0;
 for(let h=1;h<=12&&n<4;h++){const f=f0*h;if(f>5000)break;if(f*.0595/bw<1.6)continue;const i=Math.floor(f/bw);s+=db(Math.max(b[i],b[i+1]));n++}
 return n?s/n:-140;
}
// energy around the note's first harmonics in the short window, for spotting the pluck
function ckNrg(p){
 const b=CK.buf2,bw=ctx.sampleRate/CK.an2.fftSize,f0=midiF(p);let s=0,n=0;
 for(let h=1;h<=6;h++){const f=f0*h;if(f>5000)break;const i=Math.floor(f/bw);s+=db(Math.max(b[i],b[i+1]));n++}
 return s/n;
}
// the microphone trails what the speaker plays by the output and input delays: learnt from the plucks it hears
function ckLat(){if(CK.lats.length<6)return (ctx.outputLatency||ctx.baseLatency||0)+.05;const a=[...CK.lats].sort((x,y)=>x-y);return Math.max(0,a[a.length>>1]-.02)}
function ckExpect(e,when){
 if(e.v==='v'||e.mute||($('solo').checked&&e.v!=='m'))return;
 $('n'+e.id)?.classList.remove('ckok','ckmiss');
 CK.exp.push({p:e.p,T:when,id:e.id,b:e.b,t:e.t,h:[],on:null,pk:false,done:false,hit:false,bd:-99,br:-99});
}
function ckMark(x,ok){x.done=true;x.hit=ok;$('n'+x.id)?.classList.add(ok?'ckok':'ckmiss')}
// A note counts when, near its time, (1) it is plucked: energy at its harmonics jumps by 3.5 dB within ~100 ms,
// and (2) its pitch is there: it stands 6 dB above both neighbouring semitones and well above the noise floor.
function ckFrame(){
 if(!CK.an)return;CK.an.getFloatFrequencyData(CK.buf);CK.an2.getFloatFrequencyData(CK.buf2);
 const now=ctx.currentTime,L=ckLat(),early=.12,late=CK.lats.length>=6?.3:.6,b=CK.buf,bw=ctx.sampleRate/CK.an.fftSize;
 const lv=[];for(let i=Math.ceil(80/bw),j=Math.floor(4000/bw),k=Math.max(1,(j-i)>>7);i<j;i+=k)lv.push(db(b[i]));lv.sort((x,y)=>x-y);const floor=lv[lv.length>>1];
 for(const x of CK.exp){
  if(x.done)continue;const a=x.T+L-early,z=x.T+L+late;
  if(now<a-.15)continue;
  const e=ckNrg(x.p);x.h.push([now,e]);while(x.h.length&&x.h[0][0]<now-.12)x.h.shift();
  if(now<a)continue;
  const lo=Math.min(...x.h.filter(h=>h[0]<now-.025).map(h=>h[1]));
  if(isFinite(lo)){x.br=Math.max(x.br,e-lo);if(x.on==null&&e-lo>=3.5&&now<=z){x.on=now;CK.lats.push(now-x.T);if(CK.lats.length>30)CK.lats.shift()}}
  const s=ckSal(x.p),d=s-Math.max(ckSal(x.p-1),ckSal(x.p+1));x.bd=Math.max(x.bd,d);
  if(d>=CK.thr&&s>floor+12)x.pk=true;
  if(x.on!=null&&x.pk)ckMark(x,true);
  else if(now>z+.15)ckMark(x,false);
 }
 if(CK.wait&&(CK.exp.every(x=>x.done)||now>CK.wait.at+1.5)){CK.exp.forEach(x=>{if(!x.done)ckMark(x,false)});ckPassDone()}
}// the pass has been scored: decide the next one and start it, always with a count-in
function ckPassDone(){
 const w=CK.wait;CK.wait=null;if(!w||!PR.on)return;
 const bad=CK.exp.filter(x=>!x.hit),tot=CK.exp.length;CK.prev=CK.exp;CK.exp=[];
 CK.last={tot,bad:bad.length,bars:[...new Set(bad.map(x=>x.b+1))]};
 prNext(!bad.length);
 if(w.video){setSpeed(PR.speed);prStatus();vidCountIn(w.lf);return}
 speedMul=PR.speed;lastSd=stepDur();ug=useG();vidRate(PR.speed);
 anchorT=ctx.currentTime+.12;anchorStep=w.lf-16;playStart=w.lf;nextClick=w.lf-16;nextPerc=w.lf;evi=ev.findIndex(x=>x.abs>=w.lf);if(evi<0)evi=ev.length;
 prStatus();
}
function ckReset(){CK.exp=[];CK.wait=null;document.querySelectorAll('.ckok,.ckmiss').forEach(x=>x.classList.remove('ckok','ckmiss'))}
function ckEnd(){ckReset();CK.on=false;CK.last=null;ckStopMic();if(CK.vm){vid.muted=false;CK.vm=false}ckMsg('')}
$('ckon').addEventListener('change',()=>{try{localStorage.setItem(KEY+'-ck',$('ckon').checked?'1':'')}catch(e){}
 if(!$('ckon').checked&&CK.on){const w=CK.wait;CK.on=false;if(w){CK.wait=w;CK.exp.forEach(x=>{if(!x.done)ckMark(x,false)});ckPassDone()}if(CK.vm){vid.muted=false;CK.vm=false}ckMsg('Check off: takes effect now. The guitar plays again.')}
 else if($('ckon').checked&&PR.on)ckMsg('Starts with the next Start practice or ⏮.')});
try{$('ckon').checked=localStorage.getItem(KEY+'-ck')==='1'}catch(e){}
// With the video: hold it at the loop start, click one bar at its current speed, then let it run.
let ciTimers=[];
function vidCountIn(fromStep){
 ciTimers.forEach(clearTimeout);ciTimers=[];
 vid.pause();vid.currentTime=Math.max(0,g2t(fromStep)+off());followTo(Math.floor(fromStep/16));
 initAudio();ctx.resume?.();const beat=(g2t(fromStep+4)-g2t(fromStep))/(vid.playbackRate||1),t0=ctx.currentTime+.1;
 for(let i=0;i<4;i++){click(t0+i*beat,i===0);ciTimers.push(setTimeout(()=>{if(PR.on)$('pos').textContent=`Count-in: ${i+1}`},(.1+i*beat)*1000))}
 ciTimers.push(setTimeout(()=>{if(PR.on)vplay()},(.1+4*beat)*1000-60));
}
function prStatus(){
 const pct=Math.round(PR.speed*100),tgt=pv('pg'),bpm=Math.round((+$('tempo').value||SONG.tempo)*PR.speed);
 const span=Math.max(1,tgt-pv('ps'));$('pbar').style.width=!PR.on?'0%':Math.min(100,Math.max(0,(pct-pv('ps'))/span*100))+'%';
 $('pstat').textContent=!PR.on?`Not practising. Speed ${Math.round(speedMul*100)}%.`:pct>=tgt?`Target reached: ${pct}% (${bpm} bpm). Keep looping or stop.`:`Speed ${pct}% (${bpm} bpm) · ${CK.on?'clean pass':'repeat'} ${PR.count+1} of ${pv('prp')} · next ${Math.min(tgt,pct+pv('pst'))}%`+(vid.currentSrc&&$('sync').checked&&PR.speed<.5?' · video held at 50%':'');
 const l=CK.on&&CK.last;
 if(l)ckMsg(!l.tot?'Last pass: no notes to check.':!l.bad?`Last pass: all ${l.tot} notes right.`:`Last pass: ${l.bad} of ${l.tot} notes missed (bar${l.bars.length>1?'s':''} ${l.bars.join(', ')}), marked in red. Same speed again.`);
}
function startPractice(){
 // the microphone has to be granted (from this click) before the first pass
 if($('ckon').checked&&!CK.an){ckMic().then(ok=>{if(!ok)$('ckon').checked=false;startPractice()});return}
 ckReset();CK.last=null;CK.on=$('ckon').checked&&!!CK.an;
 if(CK.on&&!vid.muted){vid.muted=true;CK.vm=true}
 let a=Math.max(1,Math.min(NB,pv('pf'))),b=Math.max(a,Math.min(NB,pv('pt')));$('pf').value=a;$('pt').value=b;savePr();
 $('lf').value=a;$('lt').value=b;$('loop').checked=true;markLoop();$('met').checked=true;
 setView(true);
 PR.on=true;placePrac();PR.count=0;PR.speed=pv('ps')/100;const ci=CK.on||$('pcin').value!=='off';
 if(synced()){stopSync();vid.pause();setSpeed(PR.speed);if(ci)vidCountIn((a-1)*16);else{vid.currentTime=Math.max(0,g2t((a-1)*16)+off()-.3);vplay()}}
 else{stop();speedMul=PR.speed;start(a-1,ci||$('cin').checked)}
 $('pgo').textContent='Restart';markHard();prStatus();barToTop($('b'+(a-1)),false);
}
function endPractice(){PR.on=false;ckEnd();ciTimers.forEach(clearTimeout);ciTimers=[];if(playing){mode==='video'?vid.pause():stop()}setSpeed(1);$('pgo').textContent='Start practice';prStatus();if(document.body.classList.contains('pv')){placePrac();barToTop($('pracpage'),false)}}
$('pgo').onclick=startPractice;$('pend').onclick=endPractice;
// Restart: back to the beginning and play. In practice that is the first bar of the practised range, at the current speed, with the count-in if it is on;
// otherwise bar 1, or the loop start when looping.
function restart(){
 if(PR.on&&$('ckon').checked&&!CK.on){startPractice();return} // check switched on mid-practice: start it properly
 if(PR.on)ckReset();
 const ci=PR.on?(CK.on||$('pcin').value!=='off'):$('cin').checked;
 const from=PR.on?pv('pf')-1:($('loop').checked?+$('lf').value-1:0);
 if(PR.on)PR.count=0;
 if(synced()){stopSync();vid.pause();if(PR.on&&ci)vidCountIn(from*16);else{vid.currentTime=Math.max(0,g2t(from*16)+off()-.3);vplay()}}
 else start(from,ci);
 if(PR.on)prStatus();lastBar=-1;barToTop($('b'+from),false);
}
$('rst').onclick=restart;
['pf','pt'].forEach(id=>$(id).addEventListener('change',()=>{savePr();markHard();showRange()}));
['ps','pg','pst','prp','pcin'].forEach(id=>$(id).addEventListener('change',()=>{savePr();prStatus()}));
// ---------- practice page ----------
// The practice card moves to the top of the page and only the practised bars stay visible, so its settings are always a short scroll away.
const pracHome=$('prac').parentElement;
function showRange(){const a=pv('pf')-1,b=pv('pt')-1;document.querySelectorAll('.bar').forEach((el,i)=>el.classList.toggle('poff',i<a||i>b))}
// While practice runs the settings sit below the bars, so the bars fill the screen under the controls.
function placePrac(){if(document.body.classList.contains('pv'))(PR.on?$('pracbot'):$('pracpage')).appendChild($('prac'))}
function setView(pr){
 if(document.body.classList.contains('pv')===pr)return;
 document.body.classList.toggle('pv',pr);$('view').setAttribute('aria-pressed',pr);
 if(pr){placePrac();showRange()}else pracHome.prepend($('prac'));
 try{localStorage.setItem(KEY+'-view',pr?'practice':'workbench')}catch(e){}
 if(pr)barToTop($('pracpage'),false);else scrollTo({top:0});
}
$('view').onclick=()=>setView(!document.body.classList.contains('pv'));
// ---------- keep the screen on ----------
// While practising or playing, hold a screen wake lock so the phone doesn't dim or lock mid-bar.
// The browser drops the lock whenever the page is hidden, so this re-checks every second and takes it back.
let wake=null,wakeAsk=false;
function keepAwake(){
 const want=(PR.on||playing||(!vid.paused&&!!vid.currentSrc))&&document.visibilityState==='visible';
 if(want&&!wake&&!wakeAsk&&navigator.wakeLock){wakeAsk=true;navigator.wakeLock.request('screen').then(l=>{wake=l;l.addEventListener('release',()=>{if(wake===l)wake=null})},()=>{}).finally(()=>{wakeAsk=false})}
 else if(!want&&wake){const l=wake;wake=null;l.release().catch(()=>{})}
}
setInterval(keepAwake,1000);document.addEventListener('visibilitychange',keepAwake);
try{if(localStorage.getItem(KEY+'-view')==='practice')setView(true)}catch(e){}
// difficulty of each bar
const hardBars=(()=>{
 const res=[],seen=new Set();
 const fr=n=>String(n.f)[0]==='h'?null:+n.f;
 for(let b=0;b<NB;b++){
  const ns=base.filter(n=>n.b===b&&!inactive(n)).sort((x,y)=>x.t-y.t);
  const sig=ns.map(n=>n.t+':'+n.s+':'+n.f).join(',');if(seen.has(sig))continue;seen.add(sig);
  let shift=0,prev=null;for(const n of ns){const f=fr(n);if(f>0){if(prev!=null)shift+=Math.max(0,Math.abs(f-prev)-3);prev=f}}
  let stretch=0;for(const w of [0,4,8,12]){const fs=ns.filter(n=>n.t>=w&&n.t<w+4).map(fr).filter(f=>f>0);if(fs.length)stretch=Math.max(stretch,Math.max(...fs)-Math.min(...fs)-2)}
  stretch=Math.max(0,stretch);
  const ts=[...new Set(ns.map(n=>n.t))];let fast=0;for(let i=1;i<ts.length;i++)if(ts[i]-ts[i-1]<=1)fast++;
  const high=Math.max(0,...ns.map(fr).filter(f=>f!=null))>=7?1:0;
  const [,c1,c2]=D.bars[b];const change=c1!==c2&&c2!=='-'?1:0;
  const barre=ns.some(n=>fr(n)>0&&ns.filter(m=>m.t===n.t&&fr(m)===fr(n)).length>=3)?1:0;
  const harm=ns.some(n=>n.harm)?1:0;
  const parts=[[shift*1.2,'position shifts'],[stretch*1.5,'stretch'],[fast*.8+ts.length*.08,'quick notes'],[high*1.5,'high frets'],[change*1.2,'chord change'],[barre*1.4,'barre'],[harm*1.5,'harmonics']];
  const score=parts.reduce((a,p)=>a+p[0],0);
  const why=parts.filter(p=>p[0]>.9).sort((x,y)=>y[0]-x[0]).slice(0,2).map(p=>p[1]).join(', ')||'busy';
  res.push({b,score,why});
 }
 return res.sort((x,y)=>y.score-x.score).slice(0,10).sort((x,y)=>x.b-y.b);
})();
$('hard').innerHTML=hardBars.map(h=>`<button data-hb="${h.b}">Bar ${h.b+1}<small>${esc(h.why)}</small></button>`).join('');
function markHard(){const a=pv('pf')-1,b=pv('pt')-1;[...$('hard').children].forEach(c=>c.classList.toggle('act',+c.dataset.hb>=a&&+c.dataset.hb<=b))}
$('hard').onclick=e=>{const c=e.target.closest('[data-hb]');if(!c)return;const b=+c.dataset.hb;$('pf').value=b+1;$('pt').value=Math.min(NB,b+1);markHard();startPractice()};
markHard();prStatus();
// ---------- fretboard ----------
const fbs=$('fb');const FMAXN=Math.min(20,Math.max(12,1+Math.max(...base.map(n=>(parseInt(String(n.f).replace(/^h/,''))||0)+CAPO(n.b)))));let fbEv=[],fbStep=32,fbDirty=true;
const fbRef=()=>{fbEv=buildEvents();fbDirty=false};
function fingerOf(n){const o=base[n.id];if(n.harm||+n.f===0)return 0;if(String(n.f)===String(o.f)&&n.s===o.s)return o.fg||1;const d=(+n.f)-(+o.f||0);return Math.max(1,Math.min(4,(o.fg||1)+d))}
let vPrev=null;const vprobe=document.createElement('span');vprobe.style.cssText='color:var(--voc);display:none';document.body.appendChild(vprobe);
const vocCol=()=>getComputedStyle(vprobe).color;
function showAt(step){
 fbStep=step;if($('fbw').classList.contains('off'))return;
 if(fbDirty)fbRef();
 const css=getComputedStyle(document.body),ink=css.color,bg=css.backgroundColor,line=getComputedStyle($('pos')).color;
 const W=fbs.clientWidth||600,H=fbs.clientHeight||150,nut=W<560?40:50,F=W<560?FMAXN:20,top=14,bot=H-16,gap=(bot-top)/5;
 const fx=f=>nut+(W-nut-8)*(1-2**(-f/12))/(1-2**(-F/12)),sy=s=>top+(s-1)*gap;const cap=CAPO(Math.max(0,Math.min(NB-1,Math.floor(step/16)))),cx=f=>(fx(f+cap-1)+fx(f+cap))/2;
 let g='';
 g+=`<rect x="${nut}" y="${top-6}" width="${W-nut-8}" height="${bot-top+12}" rx="4" fill="${ink}" opacity=".07"/>`;
 [3,5,7,9,15,17,19].filter(f=>f<=F).forEach(f=>g+=`<circle cx="${(fx(f-1)+fx(f))/2}" cy="${(top+bot)/2}" r="4" fill="${ink}" opacity=".18"/>`);
 g+=`<circle cx="${(fx(11)+fx(12))/2}" cy="${top+gap*1.5}" r="4" fill="${ink}" opacity=".18"/><circle cx="${(fx(11)+fx(12))/2}" cy="${top+gap*3.5}" r="4" fill="${ink}" opacity=".18"/>`;
 for(let f=1;f<=F;f++){g+=`<line x1="${fx(f)}" x2="${fx(f)}" y1="${top-6}" y2="${bot+6}" stroke="${line}" stroke-width="1.5" opacity=".6"/>`;if([3,5,7,9,12,15,17,19].includes(f))g+=`<text x="${(fx(f-1)+fx(f))/2}" y="${H-1}" font-size="11" text-anchor="middle" fill="${line}">${f}</text>`}
 g+=`<rect x="${nut-4}" y="${top-6}" width="5" height="${bot-top+12}" fill="${ink}"/>`;
 if(cap)g+=`<rect x="${fx(cap)-7}" y="${top-9}" width="9" height="${bot-top+18}" rx="4" fill="${line}" opacity=".85"/><text x="${fx(cap)-3}" y="${top-11}" font-size="11" text-anchor="middle" fill="${line}">capo</text>`;
 for(let s=1;s<=6;s++)g+=`<line x1="${nut-22}" x2="${W-8}" y1="${sy(s)}" y2="${sy(s)}" stroke="${ink}" stroke-width="${.8+s*.35}" opacity=".55"/><text x="2" y="${sy(s)+4}" font-size="12" fill="${line}">${SN[s]}</text>`;
 const by={};
 for(const e of fbEv){if(e.abs>step)break;if(e.v==='v')continue;const len=e.v==='m'?Math.min(e.ring,Math.max(e.d,2)):Math.min(e.ring,8-(e.t%8));if(step<e.abs+len){by[e.s]=e}}
 for(const e of Object.values(by)){const hit=step-e.abs<1&&step>=e.abs,mel=e.v==='m',fl=String(e.f),y=sy(e.s);
  const col=hit?'#1f63e0':mel?ink:line;const fing=fingerOf(e);
  if(e.harm){const x=fx(+fl.slice(1)+cap);g+=`<path d="M${x} ${y-11}L${x+11} ${y}L${x} ${y+11}L${x-11} ${y}Z" fill="${col}"/>`}
  else if(+fl===0){const ox=cap?fx(cap)+11:nut-14;g+=`<circle cx="${ox}" cy="${y}" r="9" fill="${bg}" stroke="${col}" stroke-width="2.5"/><text x="${ox}" y="${y+4}" font-size="11" font-weight="700" text-anchor="middle" fill="${col}">0</text>`}
  else{const x=cx(+fl);g+=`<circle cx="${x}" cy="${y}" r="${Math.min(11,gap/2+1)}" fill="${col}" ${mel||hit?'':'opacity=".8"'}/><text x="${x}" y="${y+4}" font-size="12" font-weight="700" text-anchor="middle" fill="${bg}">${fing||''}</text>`}
 }
 if($('vocon').checked){let vv=null;for(const e of fbEv){if(e.abs>step)break;if(e.v==='v'&&step<e.abs+e.d)vv=e}
  if(vv){const fr=Object.values(by).map(e=>String(e.f)[0]==='h'?0:+e.f).filter(f=>f>0);const hc=fr.length?fr.reduce((a,c)=>a+c,0)/fr.length:(vPrev??5);
   let best=null;for(let s2=1;s2<=6;s2++){const f2=vv.p-OPEN[s2]-cap;if(f2<0||f2>15)continue;const cost=Math.abs(f2-hc)+(vPrev==null?0:Math.abs(f2-vPrev)*.5)+(s2>=5?1.5:0);if(!best||cost<best.c)best={s:s2,f:f2,c:cost}}
   if(best){vPrev=best.f;const y=sy(best.s),x=best.f===0?(cap?fx(cap)+11:nut-14):cx(best.f),hit=playing&&step-vv.abs<1,col=hit?'#1f63e0':vocCol(),shared=by[best.s]&&String(by[best.s].f)===String(best.f),r=Math.min(12,gap/2+2);
    const nmv=VNM[vv.p%12];
    g+=shared?`<rect x="${x-r-3}" y="${y-r-3}" width="${2*r+6}" height="${2*r+6}" rx="5" fill="none" stroke="${col}" stroke-width="3"/>`
     :`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" rx="5" fill="${col}"/><text x="${x}" y="${y+4}" font-size="11" font-weight="700" text-anchor="middle" fill="${bg}">${nmv}</text>`}}}
 fbs.innerHTML=g;
 const b=Math.max(0,Math.min(NB-1,Math.floor(step/16))),t=step-b*16,[,c1,c2]=D.bars[b],c=t<8?c1:c2;
 $('fbt').textContent=`Bar ${b+1}, beat ${Math.floor(Math.max(0,t)/4)+1}`+(c&&c!=='-'?` · ${c}`:'');
}
const fbRO=new ResizeObserver(()=>showAt(fbStep));fbRO.observe(fbs);
$('met').onchange=()=>{if(mode==='video')nextClickV=Math.max(0,Math.ceil(t2g(vid.currentTime-off())/4)*4);else if(playing&&ctx){nextClick=Math.ceil(stepAt(ctx.currentTime)/4)*4}if(!$('met').checked)beatDots.forEach(d=>d.classList.remove('on'))};
try{if(localStorage.getItem(KEY+'-voc')==='0')$('vocon').checked=false}catch(e){}
document.body.classList.toggle('novoc',!$('vocon').checked);
$('vocon').onchange=e=>{document.body.classList.toggle('novoc',!e.target.checked);showAt(fbStep);try{localStorage.setItem(KEY+'-voc',e.target.checked?'1':'0')}catch(x){}};
{const ta=$('lyr');ta.value=LYT;let tmr=null;
 const secs=[];D.bars.forEach(([l],b)=>{if(l)secs.push([l,b])});
 $('lyrsec').textContent='Sung notes per section: '+secs.map(([l,b],i)=>{const e=i+1<secs.length?secs[i+1][1]:NB;const c=VOC.filter(v=>v.sb>=b&&v.sb<e).length;return c?`${l} (@${b+1}): ${c}`:''}).filter(x=>x).join(' · ');
 const upd=()=>{const r=parseLyr(ta.value);LY=r.out;VOC.forEach(v=>{const el=$('ly'+v.k);if(el)el.textContent=LY[v.k]||''});$('lyrst').textContent=ta.value.trim()?`${r.used} of ${VOC.length} sung notes have a syllable`+(r.extra?` · ${r.extra} syllables run past the last note`:''):'No lyrics yet.'};
 upd();ta.addEventListener('input',()=>{clearTimeout(tmr);tmr=setTimeout(()=>{upd();try{localStorage.setItem(KEY+'-lyr',ta.value)}catch(e){}},250)})}
$('fbon').onchange=e=>{$('fbw').classList.toggle('off',!e.target.checked);showAt(fbStep)};
showAt(32);


// ---------- percussion ----------
const PATS={ballad:{0:'k',8:'s'},pop:{0:'k',4:'s',8:'k',10:'k',12:'s'},drive:{0:'k',2:'g',4:'s',6:'g',8:'k',10:'k',12:'s',14:'g'}};
const inHL=b=>(D.hl||[]).some(h=>b>=h[0]&&b<=h[1]);
function patFor(b){const v=$('perpat').value;if(v!=='auto')return PATS[v];if(inHL(b))return PATS.drive;return (SONG.tempo||90)>=100?PATS.ballad:PATS.pop}
function percAt(a){if(!$('percon').checked||a<0)return null;const b=Math.floor(a/16),t=a-b*16;if(b>=NB||t%1)return null;return patFor(b)[t]||null}
function percHit(kind,when){
 const v=+$('perv').value*(kind==='g'?.35:1)*P.vol*1.4;if(v<=0||!ctx)return;const c=ctx;
 if(kind==='k'){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(150,when);o.frequency.exponentialRampToValueAtTime(60,when+.09);
  g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(.9*v,when+.004);g.gain.exponentialRampToValueAtTime(.0001,when+.22);o.connect(g).connect(c.destination);o.start(when);o.stop(when+.25);
  const n=c.createBufferSource();n.buffer=nodes.noise;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=420;f.Q.value=1.2;const ng=c.createGain();
  ng.gain.setValueAtTime(.0001,when);ng.gain.exponentialRampToValueAtTime(.5*v,when+.002);ng.gain.exponentialRampToValueAtTime(.0001,when+.05);n.connect(f).connect(ng).connect(c.destination);n.start(when,Math.random()*.5);n.stop(when+.06);return}
 const n=c.createBufferSource();n.buffer=nodes.noise;const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=900;const bp=c.createBiquadFilter();bp.type='peaking';bp.frequency.value=2800;bp.gain.value=8;
 const g=c.createGain();g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(.55*v,when+.002);g.gain.exponentialRampToValueAtTime(.0001,when+.11);n.connect(hp).connect(bp).connect(g).connect(c.destination);n.start(when,Math.random()*.5);n.stop(when+.13);
 const o=c.createOscillator(),og=c.createGain();o.type='triangle';o.frequency.setValueAtTime(210,when);o.frequency.exponentialRampToValueAtTime(110,when+.05);
 og.gain.setValueAtTime(.0001,when);og.gain.exponentialRampToValueAtTime(.45*v,when+.003);og.gain.exponentialRampToValueAtTime(.0001,when+.08);o.connect(og).connect(c.destination);o.start(when);o.stop(when+.1);
}
const PSYM={k:'▼',s:'✕',g:'·'};
function renderPerc(){document.body.classList.toggle('perc',$('percon').checked);if(!$('percon').checked)return;
 for(let b=0;b<NB;b++){const el=$('pl'+b);if(!el)continue;const pt=patFor(b);el.innerHTML=Object.entries(pt).map(([t,k])=>`<span class="pm p${k}" id="pm${b}_${t}" style="left:${X(+t)}%" title="${{k:'knock',s:'slap',g:'ghost slap'}[k]}">${PSYM[k]}</span>`).join('')}}
function flashPerc(a,when){const b=Math.floor(a/16),el=$('pm'+b+'_'+(a-b*16));if(!el)return;setTimeout(()=>{el.classList.add('hit');setTimeout(()=>el.classList.remove('hit'),160)},Math.max(0,(when-ctx.currentTime)*1000))}
let nextPerc=0,nextPercV=0;
try{const s=JSON.parse(localStorage.getItem(KEY+'-perc')||'null');if(s){$('percon').checked=!!s.on;if(PATS[s.pat]||s.pat==='auto')$('perpat').value=s.pat;$('perv').value=s.v}}catch(e){}
const savePerc=()=>{try{localStorage.setItem(KEY+'-perc',JSON.stringify({on:$('percon').checked,pat:$('perpat').value,v:+$('perv').value}))}catch(e){}};
['percon','perpat','perv'].forEach(id=>$(id).addEventListener(id==='perv'?'input':'change',()=>{savePerc();if(id!=='perv')renderPerc();
 if(playing&&ctx){if(mode==='video')nextPercV=Math.max(0,Math.ceil(t2g(vid.currentTime-off())));else nextPerc=Math.ceil(stepAt(ctx.currentTime))}}));
renderPerc();
// ---------- mobile ----------
{const tx=document.querySelector('.transport');tx.id='txopts';
 $('txmore').onclick=()=>{const o=tx.classList.toggle('txopen');$('txmore').setAttribute('aria-expanded',o);$('txmore').textContent=o?'Hide options':'Options'};
 const narrow=matchMedia('(max-width:700px)');
 document.querySelectorAll('aside .card').forEach(c=>{if(c.id==='insp')return;const h=c.querySelector('h2');
  h.setAttribute('role','button');h.tabIndex=0;if(narrow.matches){c.classList.add('shut');h.setAttribute('aria-expanded','false')}
  const t=e=>{if(!narrow.matches)return;if(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' ')return;e.preventDefault();const s=c.classList.toggle('shut');h.setAttribute('aria-expanded',!s)};
  h.addEventListener('click',t);h.addEventListener('keydown',t)});
 $('iclose').onclick=e=>{e.stopPropagation();select(null)};
 const os=select;select=function(i){os(i);document.body.classList.toggle('hassel',i!=null)};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sel!=null&&narrow.matches)select(null)})}
// ---------- video sync ----------
const vid=$('vid');let mode='tempo',active=[],vtimer=null;
const g2t=a=>{a=Math.max(0,Math.min(GRID.length-1.001,a));const i=Math.floor(a),f=a-i;return GRID[i]+(GRID[i+1]-GRID[i])*f};
const t2g=t=>{if(t<=GRID[0])return (t-GRID[0])/((GRID[16]-GRID[0])/16);let lo=0,hi=GRID.length-1;if(t>=GRID[hi])return hi;while(hi-lo>1){const m=(lo+hi)>>1;GRID[m]<=t?lo=m:hi=m}return lo+(t-GRID[lo])/(GRID[hi]-GRID[lo])};
const off=()=>+$('v_off').value;
const synced=()=>$('sync').checked&&!!vid.currentSrc;
function kill(){const now=ctx?ctx.currentTime:0;active.forEach(a=>{try{a.g.gain.cancelScheduledValues(now);a.g.gain.setTargetAtTime(0,now,.02);a.src.stop(now+.1)}catch(e){}});active=[]}
function resetIdx(){const s=t2g(vid.currentTime-off());evi=ev.findIndex(e=>e.abs>=s-.05);if(evi<0)evi=ev.length;nextClickV=Math.max(0,Math.ceil((s-.05)/4)*4);nextPercV=Math.max(0,Math.ceil(s-.05))}
function startSync(){initAudio();ctx.resume?.();stop(true);mode='video';ev=buildEvents();fbEv=ev;fbDirty=false;playing=true;resetIdx();vtimer=setInterval(tickSync,25);$('play').textContent='Pause';requestAnimationFrame(draw)}
function stopSync(){playing=false;clearInterval(vtimer);kill();mode='tempo';$('play').textContent='Play'}
function tickSync(){
 if(!playing||vid.paused)return;const now=vid.currentTime,rate=vid.playbackRate||1,o=off();
 const lf=(+$('lf').value-1)*16,lt=(+$('lt').value)*16;
 if($('loop').checked&&lt>lf&&now>=g2t(lt)+o){
  if(PR.on&&CK.on){vid.pause();CK.wait={at:ctx.currentTime,lf,video:true};return}
  if(PR.on){const ci=prNext();setSpeed(PR.speed);prStatus();if(ci){vidCountIn(lf);return}}
  vid.currentTime=Math.max(0,g2t(lf)+o-.15);return}
 while(evi<ev.length){const e=ev[evi],te=g2t(e.abs)+o;if(te>now+.2*rate)break;
  const when=ctx.currentTime+(te-now)/rate;
  if(when>=ctx.currentTime-.03&&PR.on&&CK.on)ckExpect(e,when);
  else if(when>=ctx.currentTime-.03){const dur=(g2t(e.abs+e.ring)-g2t(e.abs))/rate*1.05;const hz=humz(e);const r=playNote({...e,vel:e.vel*hz.v},Math.max(ctx.currentTime,when+hz.dt/rate),dur);if(r)active.push(r);
   const id=e.id;setTimeout(()=>{const el=$('n'+id);if(el){el.classList.add('hit');setTimeout(()=>el.classList.remove('hit'),180)}},Math.max(0,(when-ctx.currentTime)*1000))}
  evi++}
 while($('met').checked&&nextClickV<GRID.length-1){const te=g2t(nextClickV)+o;if(te>now+.2*rate)break;const when=ctx.currentTime+(te-now)/rate;if(when>=ctx.currentTime-.03)click(Math.max(ctx.currentTime,when),nextClickV%16===0);nextClickV+=4}
 while($('percon').checked&&nextPercV<GRID.length-1){const te=g2t(nextPercV)+o;if(te>now+.2*rate)break;const when=ctx.currentTime+(te-now)/rate;const k=percAt(nextPercV);if(k&&when>=ctx.currentTime-.03){const at=Math.max(ctx.currentTime,when);percHit(k,at);flashPerc(nextPercV,at)}nextPercV++}
 if(active.length>80)active=active.slice(-60);
}
vid.addEventListener('play',()=>{if(synced())startSync()});
vid.addEventListener('pause',()=>{if(mode==='video')stopSync()});
vid.addEventListener('seeking',()=>{if(mode==='video'){kill();resetIdx();lastBar=-1}});
vid.addEventListener('ratechange',()=>{if(mode==='video'){kill();resetIdx()}});
vid.addEventListener('ended',()=>{if(mode==='video')stopSync()});
const vmsg=t=>{$('vmsg').textContent=t};
function loadFile(f){if(!f)return;vmsg('');vid.src=URL.createObjectURL(f);vid.load();vid.volume=+$('v_vol').value;$('vsec').classList.add('has');$('sync').disabled=false;$('sync').checked=true;$('tempo').disabled=true}
$('ref').onchange=e=>loadFile(e.target.files[0]);
const ph0=$('ph0');ph0.addEventListener('dragover',e=>{e.preventDefault();ph0.classList.add('over')});ph0.addEventListener('dragleave',()=>ph0.classList.remove('over'));ph0.addEventListener('drop',e=>{e.preventDefault();ph0.classList.remove('over');loadFile(e.dataTransfer.files[0])});
vid.addEventListener('error',()=>vmsg("This browser can't play that file"+(vid.error?` (code ${vid.error.code})`:'')+'. Try the .mp4 version or another browser.'));
vid.addEventListener('loadedmetadata',()=>vmsg(''));
const vplay=()=>{const p=vid.play();if(p&&p.catch)p.catch(err=>vmsg('The video did not start: '+err.message+' Press play on the video itself.'))};
$('sync').onchange=()=>{$('tempo').disabled=$('sync').checked;if(!$('sync').checked&&mode==='video')stopSync();else if($('sync').checked&&!vid.paused)startSync()};
$('v_rate').oninput=e=>{vid.playbackRate=+e.target.value;$('o_rate').textContent=Math.round(e.target.value*100)+'%'};
$('v_vol').oninput=e=>{vid.volume=+e.target.value;$('o_vvol').textContent=Math.round(e.target.value*100)+'%'};
$('v_off').oninput=e=>{$('o_off').textContent=Math.round(e.target.value*1000)+' ms';if(mode==='video'){kill();resetIdx()}};
renderSide();
}
