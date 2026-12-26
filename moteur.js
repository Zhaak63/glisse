/* Glisse : le moteur partagé par toutes les pages (théorie, son, dessin, partage). */
// Dépôt GitHub qui reçoit les créations de la galerie. Vide = deviné depuis l'adresse *.github.io.
// Avec ton propre nom de domaine, écris-le ici, par exemple 'Zhaak63/accords'.
const DEPOT='';

const $=i=>document.getElementById(i), mod=(a,n)=>((a%n)+n)%n, borne=(v,a,b)=>Math.min(b,Math.max(a,v));
const COL=['#ff8a00','#f0386b','#8b63ff','#1e9bff','#00b48a'];
const CLAIR={fond:'#ffffff',encre:'#000000',doux:'#767676',trait:'#e6e6e6',c1:'#e4e4e4',c0:'#f6f6f6',tb:'#fff',tn:'#000',te:'#e6e6e6'}, SOMBRE={fond:'#000000',encre:'#ffffff',doux:'#9a9a9a',trait:'#2c2c2c',tb:'#fff',tn:'#000',te:'#000'};

// Thème de l'interface : sombre par défaut, le choix est gardé dans le navigateur
const NUIT={fond:'#141414',encre:'#e8e8e8',doux:'#9c9c9c',trait:'#2e2e2e',c1:'#343434',c0:'#1f1f1f',tb:'#c9c9c9',tn:'#141414',te:'#141414'};
const nomTheme=()=>document.documentElement.dataset.theme==='clair'?'clair':'sombre', TH=()=>nomTheme()==='clair'?CLAIR:NUIT;
function changeTheme(n){if(n==='clair')document.documentElement.dataset.theme='clair';else delete document.documentElement.dataset.theme;teinteBarre();try{localStorage.setItem('glisse-theme',n)}catch{}}
const teinteBarre=()=>{const m=document.querySelector('meta[name=theme-color]');if(m)m.content=TH().fond};
function boutonTheme(apres){const b=$('theme'),f=()=>{const c=nomTheme()==='clair';b.innerHTML=ic(c?'lune':'soleil');b.setAttribute('aria-label',c?'Passer en sombre':'Passer en clair')};f();b.onclick=()=>{changeTheme(nomTheme()==='clair'?'sombre':'clair');f();apres()}}

// ---------- Théorie. Chaque son d'accord : [demi-tons, lettres depuis la fondamentale]
const Q={maj:['','Majeur',[[0,0],[4,2],[7,4]]],min:['m','Mineur',[[0,0],[3,2],[7,4]]],maj7:['maj7','Majeur 7',[[0,0],[4,2],[7,4],[11,6]]],m7:['m7','Mineur 7',[[0,0],[3,2],[7,4],[10,6]]],7:['7','Septième',[[0,0],[4,2],[7,4],[10,6]]],maj9:['maj9','Majeur 9',[[0,0],[4,2],[7,4],[11,6],[14,1]]],m9:['m9','Mineur 9',[[0,0],[3,2],[7,4],[10,6],[14,1]]],add9:['add9','Add 9',[[0,0],[4,2],[7,4],[14,1]]],sus2:['sus2','Sus 2',[[0,0],[2,1],[7,4]]],sus4:['sus4','Sus 4',[[0,0],[5,3],[7,4]]],dim:['dim','Diminué',[[0,0],[3,2],[6,4]]],m7b5:['m7♭5','Demi-diminué',[[0,0],[3,2],[6,4],[10,6]]]};
const LET='CDEFGAB',LP=[0,2,4,5,7,9,11],FR=['Do','Ré','Mi','Fa','Sol','La','Si'];
const FLAT=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'],SHARP=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],MIX=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
const GAM={min:[0,2,3,5,7,8,10],maj:[0,2,4,5,7,9,11]};
const DIA={min:[[0,'min'],[3,'maj'],[5,'min'],[7,'min'],[8,'maj'],[10,'maj'],[7,'7'],[2,'dim']],maj:[[0,'maj'],[2,'min'],[4,'min'],[5,'maj'],[7,'maj'],[9,'min'],[7,'7'],[11,'dim']]};
const RANG=15, PAS_MAX=32*32; // lignes de la grille mélodie

const table=S=>{const m=S.mode==='min'?mod(S.key+3,12):S.key;return m===0?MIX:[5,10,3,8,1].includes(m)?FLAT:SHARP};
const dire=(S,n)=>S.fr?FR[LET.indexOf(n[0])]+n.slice(1):n;
const fond=(S,r)=>table(S)[r];
function epele(S,c,pc){const li=LET.indexOf(fond(S,c.r)[0]);
  for(const [s,d] of Q[c.q][2])if(mod(c.r+s,12)===pc){const i=mod(li+d,7),a=mod(pc-LP[i]+6,12)-6;if(Math.abs(a)<2)return LET[i]+(a>0?'♯':a<0?'♭':'')}
  return fond(S,pc)}
const nomAccord=(S,c)=>dire(S,fond(S,c.r))+Q[c.q][0]+(c.ba!=null&&c.ba!==c.r?'/'+dire(S,epele(S,c,c.ba)):'');
const nomNote=(S,c,m)=>{const n=epele(S,c,mod(m,12)),a=n[1]==='♯'?1:n[1]==='♭'?-1:0;return dire(S,n)+(Math.floor((m-a)/12)-1)};
const nomTon=S=>dire(S,fond(S,S.key))+(S.mode==='min'?' mineur':' majeur');
const degre=(S,d)=>60+S.key-(S.key>6?12:0)+12*Math.floor(d/7)+GAM[S.mode][mod(d,7)];
const sons=c=>[...new Set([...(c.ba!=null?[c.ba]:[]),...Q[c.q][2].map(i=>mod(c.r+i[0],12))])];

// ---------- Réglages proposés
const SON={nappe:['Nappe',[['sawtooth',1,-7],['sawtooth',1,7]],.5],super:['Supersaw',[['sawtooth',1,-14],['sawtooth',1,0],['sawtooth',1,14],['sawtooth',2,5]],.32],orgue:['Orgue',[['sine',1,0],['sine',2,0],['sine',3,0],['sine',4,0]],.42],verre:['Verre',[['triangle',1,-3],['sine',2,4],['sine',5,0]],.6]};
const JEU={tenu:'Tenu',pulse:'Pulsé',arp:'Arpège'};
const LEAD={lead:['Lead',[['sawtooth',1,-6],['sawtooth',1,6]],.3,[.012,.75,.09],3200],flute:['Flûte',[['triangle',1,0],['sine',2,3]],.62,[.05,.9,.12],5200],cloche:['Cloche',[['sine',1,0],['sine',3.01,0],['sine',5.02,0]],.62,[.003,.06,.5],9000]};
const PISTES=[['k','Grosse caisse'],['s','Caisse claire'],['c','Clap'],['h','Charley'],['o','Charley ouvert']];
const KIT={club:['Club',.28,155,46,1],t808:['808',.75,120,40,1.1],lofi:['Lo-fi',.2,120,52,.8]};
const V='0'.repeat(16);
const RYTHME=[['Aucun',{}],['House',{k:'1000100010001000',c:'0000100000001000',h:'0010001000100010',o:'0000000000000010'}],['Boom bap',{k:'1000000110100000',s:'0000100000001000',h:'1010101010101010'}],['Trap',{k:'1000001000100000',s:'0000000010000000',h:'1010101110101111'}],['Pop',{k:'1000001010000000',s:'0000100000001000',h:'1010101010101010'}],['Techno',{k:'1000100010001000',c:'0000100000001000',h:'1111111111111111',o:'0010001000100010'}],['Lent',{k:'1000000000100000',s:'0000000010000000',h:'1000100010001000'}]];
const vide=()=>({k:V,s:V,c:V,h:V,o:V}), rythme=i=>({...vide(),...RYTHME[i][1]});
const CURS={bpm:[50,180,96],glide:[0,600,180],cut:[0,100,55],rev:[0,100,40],pump:[0,100,20],swing:[0,60,0],va:[0,100,80],vm:[0,100,75],vd:[0,100,75]};
const IDEES=[['Nocturne','min',[[0,'min'],[3,'maj'],[5,'min'],[8,'maj7']]],['Plein soleil','maj',[[0,'maj'],[7,'maj'],[9,'min'],[5,'maj']]],['House','min',[[0,'m7'],[5,'m7'],[10,'7'],[3,'maj7']]],['Jazz doux','maj',[[2,'m9'],[7,'7'],[0,'maj9'],[9,'m7']]],['Tension','min',[[0,'min'],[8,'maj'],[5,'min'],[7,'7']]],['Flottant','maj',[[0,'add9'],[5,'maj7'],[9,'m7'],[7,'sus4']]]];

// Vérifie tout état venu d'un lien, du stockage ou de la galerie. Ne garde que des valeurs connues.
function propre(o){o=o&&typeof o==='object'?o:{};const S={nom:String(o.nom??'Sans titre').slice(0,40)||'Sans titre'};
  const dans=(t,k,d)=>typeof k==='string'&&Object.hasOwn(t,k)?k:d,num=(v,[a,b,d])=>Number.isFinite(v)?borne(v,a,b):d;
  S.key=Number.isInteger(o.key)?mod(o.key,12):7;S.mode=dans(GAM,o.mode,'min');S.fr=o.fr?1:0;S.snd=dans(SON,o.snd,'nappe');S.arr=dans(JEU,o.arr,'tenu');S.lead=dans(LEAD,o.lead,'lead');S.kit=dans(KIT,o.kit,'club');
  for(const k in CURS)S[k]=num(o[k],CURS[k]);
  S.ch=(Array.isArray(o.ch)?o.ch:[]).slice(0,32).filter(c=>c&&Number.isInteger(c.r)&&Object.hasOwn(Q,c.q)&&[1,2,4,8].includes(c.b)).map(c=>{const n={r:mod(c.r,12),q:String(c.q),b:c.b};if(Number.isInteger(c.ba))n.ba=mod(c.ba,12);if(Array.isArray(c.v)&&c.v.length===5&&c.v.every(x=>Number.isInteger(x)&&x>=28&&x<=88))n.v=[...c.v];return n});
  if(!S.ch.length)S.ch=IDEES[0][2].map(([r,q])=>({r:mod(r+S.key,12),q,b:4}));
  let fin=0;S.mel=(Array.isArray(o.mel)?o.mel:[]).filter(n=>Array.isArray(n)&&n.length===3&&n.every(Number.isInteger)&&n[0]>=0&&n[0]<PAS_MAX&&n[1]>=0&&n[1]<RANG&&n[2]>0&&n[2]<=64).sort((a,b)=>a[0]-b[0]).filter(n=>n[0]>=fin&&(fin=n[0]+n[2])).map(n=>[...n]);
  S.dr=vide();if(o.dr&&typeof o.dr==='object')for(const [k] of PISTES)if(/^[01]{16}$/.test(o.dr[k]))S.dr[k]=o.dr[k];
  if(!o.dr&&o.kick>0)S.dr.k='1000100010001000';
  return S}
const coder=S=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(S)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const decoder=t=>{try{const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));return o&&Array.isArray(o.ch)?propre(o):null}catch{return null}};
const depot=()=>{if(DEPOT)return DEPOT;const m=location.hostname.match(/^([\w-]+)\.github\.io$/);if(!m)return null;const r=location.pathname.split('/')[1];return m[1]+'/'+(r&&!r.includes('.')?r:m[1]+'.github.io')};

// Calcule les 5 voix de chaque accord : basse, puis les 4 notes qui bougent le moins. Unité : la double croche.
function batir(S){
  let prev=[55,62,67,70],at=0;const notes=[],start=[];
  for(const c of S.ch){let v=c.v;
    if(!v){const ba=c.ba??c.r,pcs=[...new Set(Q[c.q][2].map(i=>mod(c.r+i[0],12)))],need=pcs.length>4?pcs.filter(p=>p!==c.r):pcs,av=[];for(let n=53;n<78;n++)if(pcs.includes(n%12))av.push(n);
      let best,bs=1e9;const N=av.length;
      for(let a=0;a<N;a++)for(let b=a+1;b<N;b++)for(let d=b+1;d<N;d++)for(let e=d+1;e<N;e++){const w=[av[a],av[b],av[d],av[e]];if(w[3]-w[0]>19||!need.every(p=>w.some(n=>n%12===p)))continue;
        let s=Math.abs((w[0]+w[1]+w[2]+w[3])/4-64)*.5;for(let i=0;i<4;i++){s+=Math.abs(w[i]-prev[i]);if(i&&w[i]-w[i-1]<2)s+=3}if(s<bs){bs=s;best=w}}
      v=[40+mod(ba-4,12),...best]}
    prev=v.slice(1);notes.push(v);start.push(at);at+=c.b*4}
  const all=notes.flat(),mel=S.mel.filter(n=>n[0]*2<at),mm=mel.map(n=>degre(S,n[1]));
  return{notes,start,total:at,mel,lo:Math.min(...all)-2,hi:Math.max(...all,...mm)+2}}
const quel=(P,x)=>{const l=mod(x,P.total);let i=P.start.length-1;while(P.start[i]>l+1e-6)i--;return i};
const pasDur=S=>15/S.bpm, glisse=(S,i)=>Math.min(S.glide/1000/pasDur(S),S.ch[i].b*3.2);
const adouci=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const hz=m=>440*2**((m-69)/12);

// ---------- Synthèse
const IR=new WeakMap(),BR=new WeakMap();
function salle(c){if(!IR.has(c)){const n=Math.floor(c.sampleRate*1.9),b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3}IR.set(c,b)}return IR.get(c)}
function bruit(c){if(!BR.has(c)){const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;BR.set(c,b)}return BR.get(c)}
function synthe(c,out,S){
  const G=v=>{const g=c.createGain();g.gain.value=v;return g},m=G(.7),comp=c.createDynamicsCompressor(),cv=c.createConvolver(),wet=G(0),pump=G(1),va=G(0),vm=G(0),vd=G(0),f=c.createBiquadFilter(),lf=c.createBiquadFilter(),dl=c.createDelay(2),fb=G(.32),dw=G(.26),dt=c.createBiquadFilter();
  comp.connect(m);m.connect(out);cv.buffer=salle(c);cv.connect(wet);wet.connect(comp);f.type=lf.type=dt.type='lowpass';f.frequency.automationRate=lf.frequency.automationRate=f.Q.automationRate=lf.Q.automationRate='k-rate';f.Q.value=1.2;dt.frequency.value=16000;
  f.connect(pump);pump.connect(va);va.connect(comp);va.connect(cv);lf.connect(vm);vm.connect(comp);vm.connect(cv);vm.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(dw);dw.connect(comp);vd.connect(dt);dt.connect(comp);
  const faire=(os,lv,g,b)=>os.map(([t,mul,det],i)=>{const x=c.createOscillator(),a=G(lv/(1+i*(t==='sine'?.8:.15))*b);x.type=t;x.detune.value=det;x.connect(a);a.connect(g);x.start();return{x,mul}});
  const [,os,lv]=SON[S.snd],vs=COL.map((_,k)=>{const g=G(0),p=c.createStereoPanner();p.pan.value=k?(k-2.5)*.28:0;g.connect(p);p.connect(f);return{g,o:faire(os,lv,g,k?.42:.6)}});
  const lg=G(0);lg.connect(lf);const lead={g:lg,o:faire(LEAD[S.lead][1],LEAD[S.lead][2],lg,.62)};
  const y={c,m,f,lf,pump,wet,va,vm,vd,dl,dt,vs,lead,cur:null,lc:null,src:[],mort(){m.gain.setTargetAtTime(0,c.currentTime,.03);setTimeout(()=>{[...vs,lead].forEach(v=>v.o.forEach(o=>{o.x.stop();o.x.disconnect()}));m.disconnect();cv.disconnect();fb.disconnect()},300)}};
  timbre(y,S,true);return y}
function timbre(y,S,net){const t=y.c.currentTime,s=(p,v)=>net?p.value=v:p.setTargetAtTime(v,t,.03);s(y.f.frequency,180*2**(S.cut/100*6));s(y.wet.gain,S.rev/100*.6);s(y.va.gain,(S.va/80)**2);s(y.vm.gain,(S.vm/80)**2);s(y.vd.gain,(S.vd/80)**2);s(y.lf.frequency,LEAD[S.lead][4]);s(y.dl.delayTime,Math.min(1.9,pasDur(S)*3));y.dt.frequency.value=S.kit==='lofi'?5200:18000}
function vers(o,de,a,t,g){o.forEach(({x,mul})=>{x.frequency.setValueAtTime(hz(de)*mul,t);if(g>.004)x.frequency.exponentialRampToValueAtTime(hz(a)*mul,t+g);else x.frequency.setValueAtTime(hz(a)*mul,t+.001)})}
function accord(y,n,t,g){y.vs.forEach((v,k)=>vers(v.o,y.cur?y.cur[k]:n[k],n[k],t,g));y.cur=n}
function noteLead(y,S,m,t,d){const [a,r,s]=LEAD[S.lead][3],g=y.lead.g.gain;vers(y.lead.o,y.lc??m,m,t,y.lc==null?0:Math.min(S.glide/1000*.35,d*.4));y.lc=m;g.setTargetAtTime(1,t,a);if(S.lead==='cloche')g.setTargetAtTime(.0,t+.03,.5);else g.setTargetAtTime(r,t+.08,.12);g.setTargetAtTime(0,t+d*.94,s*.5)}
function frappe(y,S,k,t){const c=y.c,note=(n,a,b)=>{n.start(a,...(n.buffer?[Math.random()*.5]:[]));n.stop(b);y.src.push([n,a])},[,dk,f1,f2,gn]=KIT[S.kit],env=(v,d)=>{const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);g.connect(y.vd);return g};
  const br=(type,fr,v,d,at=t)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=bruit(c);f.type=type;f.frequency.value=fr;g.gain.setValueAtTime(v,at);g.gain.exponentialRampToValueAtTime(.0008,at+d);s.connect(f);f.connect(g);g.connect(y.vd);note(s,at,at+d)};
  const os=(a,b,g,d,type='sine')=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+.09);o.connect(g);note(o,t,t+d)};
  if(k==='k')os(f1,f2,env(gn,dk+.05),dk+.05);
  if(k==='s'){br('highpass',S.kit==='t808'?1800:1100,.42,.17);os(210,165,env(.4,.12),.12,'triangle')}
  if(k==='c'){for(const d of [0,.011,.022])br('bandpass',1500,.55,.03,t+d);br('bandpass',1400,.6,.16,t+.03)}
  if(k==='h')br('highpass',7800,.24,.05);
  if(k==='o')br('highpass',7200,.22,.3)}
function pas(y,S,P,n,t){
  const l=mod(n,P.total),i=quel(P,l),d=pasDur(S),e=l>>1;
  if(l===P.start[i]||!y.cur)accord(y,P.notes[i],t,y.cur?glisse(S,i)*d:0);
  const neuf=y.arr!==S.arr;y.arr=S.arr;
  y.vs.forEach(({g},k)=>{const a=g.gain;
    if(S.arr==='tenu'||(S.arr==='arp'&&!k)){if(neuf)a.setTargetAtTime(1,t,.03)}
    else if(l%2)return;
    else if(S.arr==='pulse'||[1,2,3,4,3,2][e%6]===k){a.setTargetAtTime(S.arr==='arp'?1.7:1.1,t,.006);a.setTargetAtTime(0,t+d,S.arr==='arp'?.14:.05)}
    else a.setTargetAtTime(0,t,.14)});
  if(l%4===0&&S.pump){y.pump.gain.setTargetAtTime(1-S.pump/100*.9,t,.008);y.pump.gain.setTargetAtTime(1,t+.07,d*.9)}
  if(l%2===0){const m=P.mel.find(m=>m[0]===e);if(m)noteLead(y,S,degre(S,m[1]),t,Math.min(m[2]*2,P.total-l)*d)}
  const ts=t+(l%2?S.swing/100*d*.66:0);for(const [k] of PISTES)if(S.dr[k][l%16]==='1')frappe(y,S,k,ts)}

let AC;const contexte=()=>{AC??=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'});if(AC.state!=='running')AC.resume();return AC};

// Horloge dans un fil séparé : elle ne ralentit pas quand l'affichage est chargé
const AVANCE=.4;let horloge;const abonnes=new Set(),sonne=()=>abonnes.forEach(f=>f());
function bat(f,oui){if(!oui){abonnes.delete(f);if(!abonnes.size)horloge?.postMessage(0);return}abonnes.add(f);if(!horloge){try{horloge=new Worker(URL.createObjectURL(new Blob(['let i;onmessage=e=>{clearInterval(i);if(e.data)i=setInterval(()=>postMessage(0),50)}'],{type:'text/javascript'})));horloge.onmessage=sonne}catch{let i;horloge={postMessage(v){clearInterval(i);if(v)i=setInterval(sonne,50)}}}}horloge.postMessage(1)}
const eveilles=new Set(); // lecteurs qui ont un synthé allumé

// ---------- Lecteur : une progression, sa position, son son
class Lecteur{
  constructor(S){this.pos=0;this.joue=false;this.q=[];this.tic=()=>this.avance();this.mettre(S)}
  mettre(S){const a=this.S,tot=this.P?.total;this.S=S;this.P=batir(S);
    if(this.y&&a&&(a.snd!==S.snd||a.lead!==S.lead)){this.y.src.forEach(([n,a])=>{if(a>AC.currentTime)n.stop()});this.y.mort();this.y=synthe(AC,AC.destination,S);if(this.joue){const n=AC.currentTime+.03,i=this.q.findIndex(e=>e.t>n);if(i>=0){this.nx=this.q[i].s;this.nt=this.q[i].t;this.q.length=i}accord(this.y,this.P.notes[quel(this.P,this.nx-1)],AC.currentTime,0)}}else if(this.y)timbre(this.y,S);
    if(tot&&tot!==this.P.total){this.nx=mod(this.nx??0,this.P.total);this.q=this.q.map(e=>({...e,s:mod(e.s,this.P.total)}));this.pos=mod(this.pos,this.P.total)}}
  eveil(){clearTimeout(this.dodo);eveilles.add(this);contexte();this.y??=synthe(AC,AC.destination,this.S)}
  // Après l'arrêt, laisse finir la réverbe puis éteint tout pour ne plus rien consommer
  repos(){clearTimeout(this.dodo);this.dodo=setTimeout(()=>{if(this.joue)return;this.y?.mort();this.y=null;eveilles.delete(this);setTimeout(()=>{if(!eveilles.size)AC?.suspend()},400)},3500)}
  taire(){if(!this.y)return;const y=this.y,t=AC.currentTime;y.src.forEach(([n,a])=>{if(a>t)n.stop()});y.src=[];y.arr=null;for(const v of [...y.vs,y.lead]){v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,.06);v.o.forEach(o=>o.x.frequency.cancelScheduledValues(t))}y.pump.gain.cancelScheduledValues(t);y.pump.gain.setTargetAtTime(1,t,.02);y.cur=y.lc=null}
  lire(de=this.P.start[quel(this.P,this.pos)]){if(this.joue)this.stop();this.eveil();clearTimeout(this.pt);this.taire();this.nx=de;this.nt=AC.currentTime+.1;this.q=[];this.pos=de;this.joue=true;this.avance();bat(this.tic,true);this.onetat?.()}
  avance(){const n=AC.currentTime;if(this.nt<n-.05)this.nt=n+.05;this.y.src=this.y.src.filter(x=>x[1]>n);while(this.nt<n+AVANCE){pas(this.y,this.S,this.P,this.nx,this.nt);this.q.push({t:this.nt,s:this.nx});this.nx++;this.nt+=pasDur(this.S)}}
  stop(){this.joue=false;bat(this.tic,false);this.taire();this.repos();this.pos=mod(this.pos,this.P.total);this.onetat?.()}
  maj(){if(!this.joue)return;const n=AC.currentTime-(AC.outputLatency||0),q=this.q;while(q[1]&&q[1].t<=n)q.shift();if(q[0])this.pos=q[0].s+borne((n-q[0].t)/pasDur(this.S),0,1)}
  gouter(i){if(this.joue)return;this.eveil();this.taire();const t=AC.currentTime+.03;accord(this.y,this.P.notes[i],t,0);this.y.vs.forEach(v=>v.g.gain.setTargetAtTime(1,t,.02));clearTimeout(this.pt);this.pt=setTimeout(()=>this.taire(),900);this.repos();this.pos=this.P.start[i]+glisse(this.S,i)+.01}
  gouterNote(d){if(this.joue)return;this.eveil();this.taire();noteLead(this.y,this.S,degre(this.S,d),AC.currentTime+.02,.3);this.repos()}
  gouterFrappe(k){if(this.joue)return;this.eveil();frappe(this.y,this.S,k,AC.currentTime+.02);this.repos()}
}

// ---------- Dessin des voix
const alpha=(h,a)=>h+Math.round(a*255).toString(16).padStart(2,'0');
function rubans(c,x0,y0,w,h,L,o={}){
  const {S,P,pos}=L,u=o.u||1,T=o.t||TH(),ph=x0+w*(o.ph??.36),sx=w/(o.vue||(w>720*u?72:40)),haut=o.noms?30*u:0,ep=o.ep||5*u;
  const Y=m=>y0+h-14*u-(m-P.lo)/(P.hi-P.lo)*(h-haut-24*u),a=pos-(ph-x0)/sx-1,b=pos+(x0+w-ph)/sx+1,X=v=>ph+(v-pos)*sx;
  c.save();c.beginPath();c.rect(x0,y0,w,h);c.clip();const seg=[];
  for(let z=Math.floor(a/P.total)*P.total;z<b;z+=P.total)P.start.forEach((s,i)=>{const e=S.ch[i].b*4;if(z+s+e>=a&&z+s<=b)seg.push([z+s,i,e])});
  c.font=`500 ${14*u}px "Host Grotesk",system-ui,sans-serif`;c.textBaseline='middle';c.textAlign='left';
  if(o.noms)for(const [s,i,e] of seg){const x=X(s);c.fillStyle=T.trait;c.fillRect(x,y0+haut,u,h-haut);const n=nomAccord(S,S.ch[i]);if(c.measureText(n).width<e*sx-6*u){c.fillStyle=mod(s,P.total)===P.start[quel(P,pos)]&&s<=pos&&pos<s+e?T.encre:T.doux;c.fillText(n,x,y0+14*u)}}
  c.lineJoin='round';c.lineCap='round';
  const trace=k=>{c.beginPath();let f=1;for(const [s,i,e] of seg){const p=P.notes[mod(i-1,P.notes.length)][k],n=P.notes[i][k],g=Math.max(.05,glisse(S,i));if(f){c.moveTo(X(s),Y(p));f=0}if(p!==n)for(let j=0;j<=10;j++)c.lineTo(X(s+g*j/10),Y(p+(n-p)*adouci(j/10)));c.lineTo(X(s+e),Y(n))}};
  for(const passe of [0,1]){c.save();c.beginPath();passe?c.rect(x0,y0,ph-x0,h):c.rect(ph,y0,w,h);c.clip();
    for(let k=0;k<5;k++){if(passe){const g=c.createLinearGradient(x0,0,ph,0);g.addColorStop(0,alpha(COL[k],.0));g.addColorStop(.55,COL[k]);g.addColorStop(1,COL[k]);c.strokeStyle=g}else c.strokeStyle=alpha(COL[k],.24);c.lineWidth=ep;trace(k);c.stroke()}
    c.strokeStyle=T.encre;c.globalAlpha=passe?1:.24;c.lineWidth=ep*.8;
    for(let z=Math.floor(a/P.total)*P.total;z<b;z+=P.total)for(const [s,d,l] of P.mel){const A=z+s*2,B=Math.min(z+P.total,A+l*2);if(B<a||A>b)continue;const y=Y(degre(S,d));c.beginPath();c.moveTo(X(A)+ep*.6,y);c.lineTo(Math.max(X(A)+ep*.7,X(B)-ep*1.1),y);c.stroke()}
    c.restore()}
  const i=quel(P,pos),pr=P.notes[mod(i-1,P.notes.length)],q=adouci((mod(pos,P.total)-P.start[i])/Math.max(.05,glisse(S,i)));let der=1e9;
  P.notes[i].map((m,k)=>[Y(pr[k]+(m-pr[k])*q),k,m]).sort((a,b)=>b[0]-a[0]).forEach(([y,k,m])=>{c.fillStyle=T.fond;c.beginPath();c.arc(ph,y,ep*1.75,0,7);c.fill();c.fillStyle=COL[k];c.beginPath();c.arc(ph,y,ep*1.2,0,7);c.fill();
    if(o.notes){const ly=Math.min(y,der-18*u);der=ly;const t=nomNote(S,S.ch[i],m),tw=c.measureText(t).width;c.fillStyle=T.fond;c.fillRect(ph+13*u,ly-9*u,tw+9*u,18*u);c.fillStyle=T.encre;c.fillText(t,ph+17*u,ly+u)}});
  const lm=mod(pos,P.total)/2,m=P.mel.find(n=>n[0]<=lm&&lm<n[0]+n[2]);if(m){c.fillStyle=T.encre;c.beginPath();c.arc(ph,Y(degre(S,m[1])),ep*1.2,0,7);c.fill()}
  c.restore()}
function clavier(c,x,y,w,h,n,T=CLAIR){const B=[0,2,4,5,7,9,11],kw=w/28,at=m=>{const k=B.indexOf(m%12);return k<0?null:(Math.floor(m/12)-3)*7+k};
  c.fillStyle=T.te;c.fillRect(x,y,w,h);
  for(let m=36;m<84;m++){const p=at(m);if(p===null)continue;const k=n.indexOf(m);c.fillStyle=k<0?T.tb:COL[k];c.fillRect(x+p*kw+1,y+1,kw-1,h-2)}
  for(let m=36;m<84;m++){if(at(m)!==null)continue;const k=n.indexOf(m);c.fillStyle=k<0?T.tn:COL[k];c.fillRect(x+(at(m-1)+1)*kw-kw*.3,y,kw*.6,h*.6)}}
// Limite l'animation à 60 images par seconde, même sur un écran 120 ou 144 Hz
let derniere=0;const tropTot=t=>{if(t-derniere<14)return true;derniere=t;return false};
// Prépare un canvas net, redessiné à chaque changement de taille
function toile(cv,dessin){const c=cv.getContext('2d'),o={w:0,h:0,c};const f=()=>{if(o.w&&o.h){c.clearRect(0,0,o.w,o.h);dessin(c,o.w,o.h)}};const ro=new ResizeObserver(()=>{const D=Math.min(cv.clientWidth>900?1.5:2,devicePixelRatio||1);o.w=cv.clientWidth;o.h=cv.clientHeight;cv.width=o.w*D;cv.height=o.h*D;c.setTransform(D,0,0,D,0,0);f()});ro.observe(cv);o.f=f;return o}

const ICONE={soleil:'<circle cx="12" cy="12" r="3.800"/><path d="M12 4v1.500M12 18.500V20M4 12h1.500M18.500 12H20M6.300 6.300l1.100 1.100M16.600 16.600l1.100 1.100M17.700 6.300l-1.100 1.100M7.400 16.600l-1.100 1.100"/>',lune:'<path d="M19 14.500A7.500 7.500 0 0 1 9.500 5a7.500 7.500 0 1 0 9.500 9.500z"/>',lire:'<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',stop:'<rect x="7" y="6" width="3.6" height="12" rx="1" fill="currentColor" stroke="none"/><rect x="13.4" y="6" width="3.6" height="12" rx="1" fill="currentColor" stroke="none"/>',retour:'<path d="M9 7 4.5 11.5 9 16M5 11.5h9a5 5 0 0 1 0 10h-3"/>',refaire:'<path d="m15 7 4.5 4.5L15 16M19 11.5h-9a5 5 0 0 0 0 10h3"/>',bas:'<path d="m7 10 5 5 5-5"/>',gauche:'<path d="m14 7-5 5 5 5"/>',droite:'<path d="m10 7 5 5-5 5"/>',copie:'<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.500 5.500a2 2 0 0 0-2-1h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 1 2"/>',jeter:'<path d="M5 7.500h14M10 4.500h4M7 7.500l.8 12h8.400l.8-12"/>',plus:'<path d="M12 5.500v13M5.500 12h13"/>',moins:'<path d="M5.500 12h13"/>',fermer:'<path d="m7 7 10 10M17 7 7 17"/>',accords:'<path d="M3 7h5c3 0 3 3 6 3h7M3 12.500h6c3 0 3-0 6 0h6M3 18h5c3 0 3-2.500 6-2.500h7"/>',melodie:'<path d="M4 17h4M9 12h3.500M13.500 7H20M13.500 17H17"/>',batterie:'<circle cx="7" cy="7.500" r="2.200"/><circle cx="17" cy="7.500" r="2.200" fill="currentColor"/><circle cx="7" cy="16.500" r="2.200" fill="currentColor"/><circle cx="17" cy="16.500" r="2.200"/>',son:'<path d="M6 4.500v6M6 15v4.500M12 4.500v2M12 11v8.500M18 4.500v8M18 17v2.500"/><circle cx="6" cy="12.700" r="2.100"/><circle cx="12" cy="8.700" r="2.100"/><circle cx="18" cy="14.700" r="2.100"/>'};
teinteBarre();
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONE[n]}</svg>`;

// ---------- Exemples (accueil et galerie)
const ex=(nom,key,mode,ch,mel,dr,r)=>propre({nom,key,mode,ch:ch.map(([a,q,b=4])=>({r:mod(a+key,12),q,b})),mel,dr:rythme(dr),...r});
const EXEMPLES=[
 ex('Nocturne',7,'min',IDEES[0][2],[[0,4,3],[3,3,1],[4,2,4],[8,4,3],[11,6,1],[12,2,4],[16,3,3],[19,4,1],[20,5,4],[24,4,3],[27,2,1],[28,4,4]],6,{bpm:84,glide:320,cut:46,rev:55,lead:'flute',kit:'lofi',swing:20}),
 ex('Salle du fond',0,'min',IDEES[2][2],[[0,7,1],[3,6,1],[6,4,2],[8,7,1],[11,5,1],[14,3,2],[16,8,1],[19,6,1],[22,3,2],[24,6,1],[27,4,1],[30,2,2]],1,{snd:'super',arr:'pulse',bpm:124,glide:90,cut:60,rev:32,pump:70}),
 ex('Plein soleil',2,'maj',IDEES[1][2],[[0,4,2],[2,2,2],[4,4,4],[8,6,2],[10,4,2],[12,8,4],[16,9,2],[18,7,2],[20,5,4],[24,5,2],[26,3,2],[28,7,4]],4,{snd:'verre',arr:'arp',bpm:104,cut:80,rev:45,lead:'cloche'}),
 ex('Dimanche',5,'maj',IDEES[3][2],[[1,5,1],[2,3,2],[4,4,3],[8,6,2],[10,3,2],[12,4,4],[16,2,3],[19,4,1],[20,6,4],[25,7,1],[26,5,2],[28,2,4]],2,{snd:'orgue',bpm:78,glide:240,cut:50,rev:40,kit:'lofi',swing:40,lead:'flute'}),
 ex('Minuit passé',9,'min',IDEES[4][2],[[0,4,1],[1,4,1],[2,2,2],[6,1,1],[7,2,1],[8,5,3],[12,4,1],[14,2,2],[16,3,3],[20,5,4],[24,4,4],[28,1,4]],3,{bpm:140,cut:42,rev:50,kit:'t808',lead:'cloche',pump:0}),
 ex('Apesanteur',3,'maj',IDEES[5][2],[[0,4,6],[8,2,6],[16,4,4],[20,6,4],[24,3,8]],0,{snd:'verre',bpm:66,glide:560,cut:70,rev:80,pump:0,lead:'flute'})];

// ---------- Musiques de la galerie
// Mélodie en texte : « degré:durée » en croches, « - » pour un silence, « | » entre les mesures.
const suite=t=>{let s=0;return t.split(/[\s|]+/).flatMap(x=>{const [d,l]=x.split(':'),n=[s,+d,+l];s+=+l;return d==='-'?[]:[n]})};
const mu=(nom,key,mode,ch,mel,dr,r)=>propre({nom,key,mode,ch:ch.map(([a,q,b=4,ba])=>({r:mod(a+key,12),q,b,...(ba!=null&&{ba:mod(ba+key,12)})})),mel:suite(mel),dr:{...vide(),...dr},...r});
const MUSIQUES={
paysages:[
 mu('Au-dessus des nuages',2,'maj',[[0,'add9'],[7,'maj',4,11],[9,'m7'],[5,'maj7'],[0,'add9'],[7,'sus4'],[5,'maj7'],[5,'add9']],'4:6 2:2|4:4 8:4|7:6 5:2|4:8|4:4 7:4|8:6 4:2|5:4 4:4|4:8',{},{bpm:72,glide:480,cut:48,rev:75,pump:0,lead:'flute'}),
 mu('Marée basse',5,'maj',[[0,'maj9'],[9,'m7'],[5,'maj7'],[7,'sus4'],[0,'maj9'],[9,'m7'],[5,'maj7'],[7,'sus4']],'-:2 4:2 6:4|4:4 2:4|2:2 4:2 5:4|4:8|-:2 4:2 8:4|7:4 4:4|5:3 4:1 2:4|1:8',{},{snd:'verre',arr:'arp',bpm:66,glide:300,cut:66,rev:75,pump:0,lead:'cloche'}),
 mu('Crête au matin',4,'min',[[0,'min'],[8,'maj7'],[3,'maj'],[10,'maj'],[5,'m7'],[8,'maj'],[10,'sus4'],[10,'maj']],'4:6 7:2|7:4 4:4|6:6 4:2|8:4 6:4|9:4 7:4|7:4 5:4|9:6 6:2|8:4 6:4',RYTHME[6][1],{bpm:88,glide:260,cut:52,rev:60,pump:0,vd:62}),
 mu('Route du désert',9,'min',[[0,'m7'],[10,'maj'],[8,'maj7'],[7,'m7'],[0,'m7'],[10,'maj'],[8,'maj7'],[7,'m7']],'0:3 2:3 4:2|3:3 1:3 3:2|2:4 4:4|1:8|0:3 2:3 7:2|6:3 4:3 3:2|4:6 2:2|1:4 -:4',RYTHME[2][1],{snd:'orgue',bpm:92,glide:200,cut:46,rev:50,pump:10,kit:'lofi',swing:30,vd:65}),
 mu('Nuit polaire',1,'min',[[0,'m9'],[8,'maj7'],[5,'m7'],[10,'sus4'],[0,'m9'],[3,'maj7'],[8,'maj7'],[7,'m7']],'-:4 4:4|2:8|-:4 7:4|6:8|8:4 7:4|6:4 4:4|2:6 4:2|1:8',{},{snd:'verre',bpm:60,glide:600,cut:58,rev:90,pump:0,lead:'flute'})],
reportage:[
 mu('Enquête',2,'min',[[0,'min'],[0,'sus4'],[8,'maj'],[5,'min'],[0,'min'],[10,'maj'],[8,'maj7'],[7,'7']],'0:1 4:1 2:1 4:1 0:1 4:1 2:2|0:1 4:1 3:1 4:1 0:1 4:1 3:2|0:1 5:1 2:1 5:1 0:1 5:1 2:2|0:1 5:1 3:1 5:1 0:1 5:1 3:2|0:1 4:1 2:1 4:1 0:1 4:1 2:2|1:1 6:1 3:1 6:1 1:1 6:1 3:2|2:1 5:1 4:1 5:1 2:1 5:1 4:2|1:2 3:2 4:4',{k:'1000000010000000',h:'0010001000100010'},{bpm:102,glide:120,cut:34,rev:45,pump:15,lead:'cloche',vd:60}),
 mu('Portrait',7,'maj',[[0,'maj'],[4,'m7'],[5,'maj7'],[7,'sus4'],[9,'m7'],[4,'m7'],[5,'maj7'],[7,'maj']],'2:3 4:1 4:4|6:3 4:1 2:4|2:3 4:1 5:4|4:8|7:3 5:1 4:4|6:4 4:4|5:3 4:1 2:4|1:8',{h:'0000100000001000'},{snd:'verre',arr:'arp',bpm:80,glide:220,cut:62,rev:50,pump:0,lead:'flute',kit:'lofi',vd:45}),
 mu('La ville s\u2019éveille',10,'maj',[[5,'maj7'],[7,'maj'],[4,'m7'],[9,'m7'],[5,'maj7'],[7,'maj'],[4,'m7'],[9,'m7']],'2:2 4:1 5:3 4:2|4:2 1:1 4:3 8:2|6:2 4:1 2:3 4:2|5:4 4:2 2:2|2:2 4:1 5:3 7:2|8:2 6:1 4:3 1:2|2:2 4:1 6:3 4:2|7:6 -:2',RYTHME[4][1],{snd:'verre',arr:'pulse',bpm:112,glide:120,cut:74,rev:40,pump:25,lead:'cloche'}),
 mu('Compte à rebours',0,'min',[[0,'min'],[8,'maj'],[3,'maj'],[10,'maj'],[0,'min'],[8,'maj'],[3,'maj'],[10,'maj']],'0:3 2:3 4:2|5:3 4:3 2:2|4:3 6:3 4:2|3:3 1:3 6:2|7:3 4:3 2:2|7:3 5:3 4:2|6:3 4:3 2:2|8:4 6:4',RYTHME[5][1],{snd:'super',arr:'pulse',bpm:128,glide:80,cut:56,rev:35,pump:55})],
classiques:[
 mu('Ode à la joie, Beethoven',2,'maj',[[0,'maj'],[7,'maj'],[9,'min'],[7,'maj'],[0,'maj'],[7,'maj'],[9,'min'],[7,'maj',2],[0,'maj',2]],'2:2 2:2 3:2 4:2|4:2 3:2 2:2 1:2|0:2 0:2 1:2 2:2|2:3 1:1 1:4|2:2 2:2 3:2 4:2|4:2 3:2 2:2 1:2|0:2 0:2 1:2 2:2|1:3 0:1 0:4',RYTHME[4][1],{snd:'orgue',bpm:108,glide:140,cut:60,rev:45,pump:15,vd:55}),
 mu('Canon, Pachelbel',2,'maj',[0,1].flatMap(()=>[[0,'maj',2],[7,'maj',2],[9,'min',2],[4,'min',2],[5,'maj',2],[0,'maj',2],[5,'maj',2],[7,'maj',2]]),'9:4 8:4|7:4 6:4|5:4 4:4|5:4 6:4|7:4 6:4|5:4 4:4|3:4 2:4|3:4 1:4',{},{snd:'verre',arr:'arp',bpm:76,glide:160,cut:66,rev:60,pump:0,lead:'flute'}),
 mu('Largo du Nouveau Monde, Dvořák',1,'maj',[[0,'maj'],[9,'min'],[5,'maj7'],[7,'maj'],[0,'maj'],[9,'min'],[5,'maj',2],[7,'maj',2],[0,'maj']],'2:3 4:1 4:4|2:3 1:1 0:4|1:3 2:1 4:3 2:1|1:8|2:3 4:1 4:4|2:3 1:1 0:4|1:3 2:1 1:3 0:1|0:8',{},{bpm:62,glide:380,cut:44,rev:70,pump:0,lead:'flute'}),
 mu('Petite musique de nuit, Mozart',7,'maj',[[0,'maj'],[0,'maj'],[7,'7'],[7,'7']],'7:2 -:1 4:1 7:2 -:1 4:1|7:1 4:1 7:1 9:1 11:2 -:2|10:2 -:1 8:1 10:2 -:1 8:1|10:1 8:1 6:1 8:1 4:2 -:2',{},{snd:'orgue',arr:'pulse',bpm:126,glide:60,cut:62,rev:35,pump:0,va:62}),
 mu('Symphonie n° 40, Mozart',7,'min',[[0,'min'],[0,'min'],[8,'maj'],[5,'min']],'4:2 5:1 4:1 4:2 5:1 4:1|4:2 9:2 -:2 9:1 8:1|7:2 7:1 6:1 5:2 5:1 4:1|3:2 3:2 -:2 5:1 4:1',{},{arr:'pulse',bpm:176,glide:60,cut:48,rev:40,pump:0,va:66}),
 mu('Sonate facile, Mozart',0,'maj',[[0,'maj'],[7,'7',2],[0,'maj',2],[5,'maj',2],[0,'maj',2],[7,'7',2],[0,'maj',2]],'7:4 9:2 11:2|6:3 8:1 7:2 -:2|12:4 11:2 14:2|11:2 10:2 9:2 -:2',{},{snd:'verre',arr:'arp',bpm:126,glide:60,cut:70,rev:35,pump:0,lead:'cloche'}),
 mu('Ah ! vous dirai-je, maman, Mozart',0,'maj',(()=>{const a=[[0,'maj'],[5,'maj',2],[0,'maj',2],[5,'maj',2],[0,'maj',2],[7,'7',2],[0,'maj',2]],b=[[0,'maj',2],[5,'maj',2],[0,'maj',2],[7,'maj',2]];return[...a,...b,...b,...a]})(),'0:2 0:2 4:2 4:2|5:2 5:2 4:4|3:2 3:2 2:2 2:2|1:2 1:2 0:4|4:2 4:2 3:2 3:2|2:2 2:2 1:4|4:2 4:2 3:2 3:2|2:2 2:2 1:4|0:2 0:2 4:2 4:2|5:2 5:2 4:4|3:2 3:2 2:2 2:2|1:2 1:2 0:4',{},{snd:'verre',arr:'arp',bpm:116,glide:80,cut:68,rev:40,pump:0,lead:'cloche'}),
 mu('Cinquième symphonie, Beethoven',0,'min',[[0,'min'],[7,'maj'],[0,'min',8],[7,'maj',8]],'-:1 4:1 4:1 4:1 2:4|-:1 3:1 3:1 3:1 1:4|-:1 4:1 4:1 4:1 2:1 5:1 5:1 5:1|4:1 9:1 9:1 9:1 7:4|-:1 4:1 4:1 4:1 1:1 5:1 5:1 5:1|4:1 10:1 10:1 10:1 8:4',{},{snd:'super',bpm:168,glide:40,cut:40,rev:45,pump:0,va:58}),
 mu('Le Printemps, Vivaldi',4,'maj',[[0,'maj'],[0,'maj'],[0,'maj'],[0,'maj'],[0,'maj'],[7,'maj']],'2:2 2:2 2:2 1:1 0:1|4:6 4:1 3:1|2:2 2:2 2:2 1:1 0:1|4:6 4:1 3:1|2:2 3:1 4:1 3:2 2:2|1:6 0:2',{},{snd:'orgue',arr:'pulse',bpm:104,glide:60,cut:66,rev:40,pump:0,va:60})],
// Compositions originales, ambiance synthé des années 80
annees80:[
 mu('Talkie-walkie',8,'min',[[0,'min',8],[8,'maj7',8],[5,'m7',8],[10,'sus4',8]],['0:1 7:1 4:1 8:1 7:1 4:1 2:1 4:1','0:1 7:1 5:1 9:1 7:1 5:1 2:1 4:1','3:1 10:1 7:1 9:1 7:1 5:1 3:1 5:1','6:1 10:1 9:1 13:1 10:1 9:1 6:1 9:1'].flatMap(b=>[b,b]).join('|'),{k:'1000000010000000',s:'0000000000001000'},{snd:'super',bpm:94,glide:260,cut:34,rev:55,pump:15,kit:'t808',vm:66,vd:62}),
 mu('Ruelle au néon',2,'min',[[0,'min'],[8,'maj'],[10,'maj'],[7,'min'],[0,'min'],[8,'maj'],[10,'maj'],[7,'min']],'4:6 3:1 2:1|5:4 7:4|6:4 8:2 6:2|4:8|7:6 6:1 5:1|5:4 7:4|8:4 6:4|8:2 6:2 4:4',{k:'1000000010000000',s:'0000100000001000',h:'1010101010101010'},{snd:'super',arr:'pulse',bpm:108,glide:110,cut:50,rev:50,pump:50,kit:'t808'}),
 mu('Sous-sol',4,'min',[[0,'min'],[0,'sus2'],[8,'maj7'],[8,'maj7'],[5,'min'],[5,'min'],[7,'min'],[7,'sus4']],'0:2 4:2 -:4|1:2 4:2 -:4|2:2 5:2 -:4|4:2 2:2 -:4|3:2 7:2 -:4|5:2 3:2 -:4|4:2 8:2 -:4|7:4 8:4',{k:'1000000000000000'},{snd:'super',bpm:80,glide:420,cut:26,rev:85,pump:0,kit:'t808',lead:'cloche',vd:70}),
 mu('Dernier jour d\u2019école',9,'maj',[[0,'add9'],[9,'m7'],[5,'maj7'],[7,'maj'],[0,'add9'],[9,'m7'],[5,'maj7'],[7,'maj']],'2:3 4:3 7:2|7:3 5:3 4:2|7:3 9:3 7:2|8:4 6:4|9:3 7:3 4:2|5:3 7:3 9:2|10:3 9:3 7:2|8:8',RYTHME[4][1],{snd:'super',arr:'arp',bpm:106,glide:140,cut:52,rev:55,pump:25,kit:'t808'})]};
