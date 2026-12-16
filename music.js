// 배경 음악: 분위기가 다른 피아노 곡을 앱 안에서 직접 만들어 연주해요. (저작권 걱정 없는 자작곡)
(()=>{
const KEY='hg_music';
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
let on=ls.get(KEY)!=='off',started=false,ctx=null,master=null,timer=null;

const st=document.createElement('style');
st.textContent=`#mus{position:fixed;top:10px;left:62px;z-index:5;width:44px;height:44px;border:0;border-radius:50%;background:#ffffff55;color:#8a5a52;opacity:.7;cursor:pointer;display:grid;place-items:center;padding:0}`;
document.head.appendChild(st);
const btn=document.createElement('button');btn.id='mus';
const ICON_ON='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>';
const ICON_OFF='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/><path d="M3 3l18 18"/></svg>';
const paint=()=>{btn.innerHTML=on?ICON_ON:ICON_OFF;btn.setAttribute('aria-label','배경 음악')};paint();
(document.getElementById('app')||document.body).append(btn);
['pointerdown','pointerup'].forEach(t=>btn.addEventListener(t,e=>e.stopPropagation()));

// ---- 피아노 소리 만들기 ----
function setup(){
  const AC=window.AudioContext||window.webkitAudioContext;ctx=new AC();
  master=ctx.createGain();master.gain.value=0;
  const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;
  const dry=ctx.createGain();dry.gain.value=.8;const wet=ctx.createGain();wet.gain.value=.45;
  const rv=ctx.createConvolver(),len=Math.floor(ctx.sampleRate*2.4),ir=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)}
  rv.buffer=ir;master.connect(lp);lp.connect(dry);lp.connect(rv);rv.connect(wet);const comp=ctx.createDynamicsCompressor();comp.threshold.value=-10;comp.ratio.value=4;dry.connect(comp);wet.connect(comp);comp.connect(ctx.destination);
}
// 음마다 소리를 한 번만 미리 만들어 두고 재생 (폰에서 끊기거나 지지직거리지 않게)
const BUF={};
function tone(m){if(BUF[m])return BUF[m];
  const sr=ctx.sampleRate,f=440*Math.pow(2,(m-69)/12),low=Math.max(.6,Math.min(1.6,(84-m)/24+.6)),len=Math.floor(sr*Math.min(5,3.2*low)),b=ctx.createBuffer(1,len,sr),d=b.getChannelData(0);
  const P=[[1,1],[2,.42],[3,.2],[4,.12],[5,.06],[6,.035]].filter(([k])=>f*k<sr/2.2);
  for(const [k,a] of P){const w=2*Math.PI*f*k*(1+.0003*k*k)/sr,dec=(2.6*low)/Math.pow(k,.7),fast=.12/k;
    for(let i=0;i<len;i++){const t=i/sr,env=(t<.006?t/.006:1)*(.35+.65*Math.exp(-t/fast))*Math.exp(-t/(dec/3)*.9);d[i]+=a*env*Math.sin(w*i)}}
  const fo=Math.floor(sr*.3);for(let i=0;i<fo;i++)d[len-1-i]*=i/fo; // 끝을 부드럽게
  return BUF[m]=b}
// 곡마다 따로 소리 길(bus)을 두고, 곡을 바꾸면 이전 곡의 소리를 모두 멈춰서 겹치지 않게 함
let bus=null,srcs=[];
function newBus(){bus=ctx.createGain();bus.connect(master);srcs=[]}
function note(m,t,v){if(!bus)newBus();if(t<ctx.currentTime)t=ctx.currentTime;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=tone(m);g.gain.value=v;s.connect(g);g.connect(bus);s.start(t);
  srcs.push(s);s.onended=()=>{const k=srcs.indexOf(s);if(k>=0)srcs.splice(k,1)}}
// ---- 곡 목록 ----  화음: [베이스, [화음 음 5개]], 반주: 8분음표마다 몇 번째 화음 음을 칠지 ('block'은 재즈풍 화음 치기)
const PIECES=[
 {name:'잔잔한 오후',desc:'따스한 햇살 같은 왈츠',bpm:64,beats:3,vol:1,
  ch:[[48,[55,60,64,67,71]],[45,[52,57,60,64,67]],[41,[53,57,60,64,65]],[43,[50,55,59,62,64]],[48,[55,60,64,67,71]],[45,[52,57,60,64,67]],[38,[50,57,60,62,65]],[43,[50,55,59,62,65]]],
  arp:[0,1,2,3,2,1],sc:[72,74,76,79,81,84,86,88],rh:[[0,1,2],[2,.7,1],[2.5,.35,.5]],seed:7},
 {name:'봄날 산책',desc:'가볍고 산뜻한 발걸음',bpm:84,beats:4,vol:.9,
  ch:[[43,[50,55,59,62,67]],[42,[50,54,57,62,66]],[40,[52,55,59,64,67]],[48,[52,55,60,64,67]],[43,[50,55,59,62,67]],[38,[50,54,57,62,66]],[48,[52,55,60,64,67]],[38,[50,54,57,62,66]]],
  arp:[0,2,1,3,2,4,3,2],sc:[67,69,71,74,76,79,81,83],rh:[[0,1,1],[1,.5,.5],[1.5,.6,.5],[2,.8,1],[3,.6,.5],[3.5,.4,.5]],seed:21},
 {name:'비 오는 창가',desc:'조용하고 차분한 단조',bpm:56,beats:4,vol:.95,
  ch:[[45,[52,57,60,64,69]],[41,[53,57,60,65,69]],[48,[52,55,60,64,67]],[43,[50,55,59,62,67]],[45,[52,57,60,64,69]],[38,[50,53,57,62,65]],[41,[53,57,60,65,69]],[40,[52,56,59,64,68]]],
  arp:[0,1,2,3,4,3,2,1],sc:[69,71,72,74,76,77,79,81,84],rh:[[0,1,2],[2,.6,1],[3,.35,1]],seed:33},
 {name:'별밤 자장가',desc:'높고 여린 소리의 자장가',bpm:50,beats:3,vol:.8,
  ch:[[41,[53,57,60,65,69]],[46,[53,58,62,65,70]],[41,[53,57,60,65,69]],[48,[52,55,60,64,67]],[38,[50,53,57,62,65]],[46,[53,58,62,65,70]],[43,[50,53,58,62,65]],[48,[52,55,60,64,67]]],
  arp:[0,2,4,3,2,1],sc:[77,79,81,84,86,89],rh:[[0,1,1.5],[1.5,.4,.5],[2,.5,1]],seed:45},
 {name:'따뜻한 차 한 잔',desc:'느긋한 재즈 카페 느낌',bpm:72,beats:4,vol:.9,swing:.16,
  ch:[[38,[54,57,61,64,69]],[47,[54,57,62,64,69]],[40,[55,59,62,64,67]],[45,[55,57,61,64,67]],[43,[54,57,59,62,66]],[42,[52,57,61,64,69]],[40,[55,59,62,64,67]],[45,[55,57,61,64,67]]],
  arp:'block',sc:[74,76,78,81,83,86,88],rh:[[0,.9,1],[1.5,.5,.5],[2,.6,1],[2.5,.4,.5],[3.5,.5,.5]],seed:58},
];
const PKEY='hg_piece';let pi=Math.min(PIECES.length-1,Math.max(0,parseInt(ls.get(PKEY)||'0')||0)),P,A,B,seed=1,BEAT,BAR,next=0,barN=0;
const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
function phrase(){const ph=[],S=P.sc;let p=Math.floor(S.length/2);for(let bar=0;bar<P.ch.length;bar++){const tones=P.ch[bar][1].map(x=>x+12),ns=[];
  P.rh.forEach(([b,pr,l],j)=>{if(j&&rnd()>pr)return;p=Math.max(0,Math.min(S.length-1,p+Math.round((rnd()-.5)*3)));let m=S[p];
    if(b===0)m=tones.reduce((a,c)=>Math.abs(c-m)<Math.abs(a-m)?c:a,tones[0]);ns.push([b,m,l])});ph.push(ns)}return ph}
function load(i){pi=i;P=PIECES[i];seed=P.seed;A=phrase();B=phrase();BEAT=60/P.bpm;BAR=BEAT*P.beats;barN=0}
load(pi);
function schedule(){
  if(hold)return;
  while(next<ctx.currentTime+1.2){
    const n=P.ch.length,i=barN%n,sec=Math.floor(barN/n)%4,mel=(sec===2?B:A)[i],[bass,tones]=P.ch[(sec===3&&i>n-3?i-2:i)],v=P.vol,sw=e=>e%2?(P.swing||0)*BEAT:0;
    note(bass,next,.42*v);
    if(P.beats===4)note(bass+(P.arp==='block'?7:12),next+BEAT*2,.22*v);
    if(P.arp==='block')[1,3].forEach(b=>[1,2,3].forEach(k=>note(tones[k],next+BEAT*b+.01*k,.1*v)));
    else P.arp.forEach((k,e)=>note(tones[k],next+BEAT*.5*e+sw(e)+(e?0:.02),(e?.13:.16)*v));
    if(sec>0||i>1)mel.forEach(([b,m])=>note(m,next+b*BEAT+(b%1?(P.swing||0)*BEAT:0)+(rnd()-.5)*.02,(.3+rnd()*.06)*v));
    next+=BAR;barN++}
}
function fadeTo(x){if(master){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(x,ctx.currentTime,.4)}}
async function play(){
  if(!ctx){setup();next=ctx.currentTime+.3}
  if(ctx.state!=='running')await ctx.resume().catch(()=>{});
  if(!timer){if(next<ctx.currentTime)next=ctx.currentTime+.2;timer=setInterval(schedule,250);schedule()}
  fadeTo(.32);
}
function stop(){if(ctx){fadeTo(0);setTimeout(()=>{if(!on||document.hidden){clearInterval(timer);timer=null;ctx.suspend().catch(()=>{})}},1500)}}
function set(v){on=!!v;ls.set(KEY,on?'on':'off');paint();started=true;on?play():stop()}
// 곡 바꾸기: 소리를 살짝 줄였다가 새 곡을 처음부터
let sw=null,hold=false;
function use(i){pi=i;ls.set(PKEY,String(i));started=true;if(!ctx||!timer){load(i);if(on)play();return}
  // 이전 곡: 0.4초 동안 소리를 줄이고 완전히 멈춤 → 잠깐 쉬었다가 새 곡 시작
  hold=true;const now=ctx.currentTime,ob=bus,os=srcs;
  if(ob){ob.gain.cancelScheduledValues(now);ob.gain.setValueAtTime(ob.gain.value,now);ob.gain.linearRampToValueAtTime(0,now+.4);os.forEach(s=>{try{s.stop(now+.45)}catch(e){}});setTimeout(()=>ob.disconnect(),700)}
  newBus();clearTimeout(sw);sw=setTimeout(()=>{load(i);next=ctx.currentTime+.1;hold=false;schedule()},1200)}
window.hgMusic={on:()=>on,set,use,current:()=>pi,pieces:PIECES.map(p=>({name:p.name,desc:p.desc}))};
// 음표 버튼을 누르면 배경 음악 창이 열려요
btn.addEventListener('click',e=>{e.stopPropagation();if(window.hgOpenMusic)window.hgOpenMusic();else set(!on)});
btn.setAttribute('aria-label','배경 음악');
// 브라우저는 화면을 한 번 눌러야 소리를 낼 수 있어서, 첫 터치 때 시작해요.
const first=()=>{if(started)return;started=true;if(on)play()};
['pointerdown','touchend','click','keydown'].forEach(t=>window.addEventListener(t,first,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(!started||!on)return;document.hidden?stop():play()});
})();
