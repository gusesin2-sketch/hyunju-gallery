// 배경 음악: 직접 올린 노래가 있으면 그 노래를, 없으면 잔잔한 피아노를 만들어 연주해요.
(()=>{
const KEY='hg_music';
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
let on=ls.get(KEY)!=='off',started=false,song=null,audio=null,ctx=null,master=null,timer=null;

const st=document.createElement('style');
st.textContent=`#mus{position:fixed;top:10px;left:62px;z-index:5;width:44px;height:44px;border:0;border-radius:50%;background:#ffffff55;color:#8a5a52;opacity:.7;cursor:pointer;display:grid;place-items:center;padding:0}`;
document.head.appendChild(st);
const btn=document.createElement('button');btn.id='mus';
const ICON_ON='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>';
const ICON_OFF='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/><path d="M3 3l18 18"/></svg>';
const paint=()=>{btn.innerHTML=on?ICON_ON:ICON_OFF;btn.setAttribute('aria-label','배경 음악')};paint();
(document.getElementById('app')||document.body).append(btn);
['pointerdown','pointerup'].forEach(t=>btn.addEventListener(t,e=>e.stopPropagation()));

// 올린 노래가 있는지 확인
const ready=fetch('music/music.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(j=>{if(j&&j.file)song='music/'+encodeURIComponent(j.file)}).catch(()=>{});

// ---- 피아노 소리 만들기 ----
function setup(){
  const AC=window.AudioContext||window.webkitAudioContext;ctx=new AC();
  master=ctx.createGain();master.gain.value=0;
  const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;
  const dry=ctx.createGain();dry.gain.value=.8;const wet=ctx.createGain();wet.gain.value=.45;
  const rv=ctx.createConvolver(),len=ctx.sampleRate*3.2,ir=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)}
  rv.buffer=ir;master.connect(lp);lp.connect(dry);lp.connect(rv);rv.connect(wet);dry.connect(ctx.destination);wet.connect(ctx.destination);
}
function note(m,t,v,dur){
  const f=440*Math.pow(2,(m-69)/12),low=Math.max(.6,Math.min(1.6,(84-m)/24+.6));
  const g=ctx.createGain();g.connect(master);
  [[1,1],[2,.42],[3,.2],[4,.12],[5,.06],[6,.035]].forEach(([k,a])=>{
    const o=ctx.createOscillator(),og=ctx.createGain();o.type='sine';o.frequency.value=f*k*(1+.0003*k*k);
    const dec=(2.6*low)/Math.pow(k,.7),peak=v*a;
    og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(peak,t+.006);og.gain.setTargetAtTime(peak*.35,t+.006,.12/k);og.gain.setTargetAtTime(0,t+.15,dec/3);
    o.connect(og);og.connect(g);o.start(t);o.stop(t+Math.min(dur,dec*1.6)+.2)});
}
// 4마디 화음 진행을 천천히 3/4박자로 (C - Am - F - G)
const CH=[[48,[55,60,64,67,71]],[45,[52,57,60,64,67]],[41,[53,57,60,64,65]],[43,[50,55,59,62,64]],
          [48,[55,60,64,67,71]],[45,[52,57,60,64,67]],[38,[50,57,60,62,65]],[43,[50,55,59,62,65]]];
const PENT=[72,74,76,79,81,84,86,88];
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
function phrase(){const ph=[];let p=3;for(let bar=0;bar<CH.length;bar++){const tones=CH[bar][1].map(x=>x+12),ns=[];
  const pick=b=>{p=Math.max(0,Math.min(PENT.length-1,p+Math.round((rnd()-.5)*3)));let m=PENT[p];if(b===0){m=tones.reduce((a,c)=>Math.abs(c-m)<Math.abs(a-m)?c:a,tones[0])}return m};
  ns.push([0,pick(0),2]);if(rnd()<.7)ns.push([2,pick(2),1]);if(rnd()<.35)ns.push([2.5,pick(2.5),.5]);ph.push(ns)}return ph}
const A=phrase(),B=phrase();
const BEAT=60/64,BAR=BEAT*3;let next=0,barN=0;
function schedule(){
  while(next<ctx.currentTime+1.2){
    const i=barN%CH.length,sec=Math.floor(barN/CH.length)%4,mel=(sec===2?B:A)[i],[bass,tones]=CH[(sec===3&&i>5?i-2:i)];
    note(bass,next,.42,BAR*2);
    [0,1,2,3,2,1].forEach((k,e)=>note(tones[k],next+BEAT*.5*e+(e?0:.02),e?.13:.16,BAR));
    if(sec>0||i>1)mel.forEach(([b,m,l])=>note(m,next+b*BEAT+(rnd()-.5)*.02,.3+rnd()*.06,l*BEAT*2));
    next+=BAR;barN++}
}

function fadeTo(v){if(master){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(v,ctx.currentTime,.6)}}
async function play(){
  await ready;
  if(song){if(!audio){audio=new Audio(song);audio.loop=true;audio.volume=.55}audio.play().catch(()=>{});return}
  if(!ctx){setup();next=ctx.currentTime+.3}
  if(ctx.state!=='running')await ctx.resume().catch(()=>{});
  if(!timer){if(next<ctx.currentTime)next=ctx.currentTime+.2;timer=setInterval(schedule,250);schedule()}
  fadeTo(.32);
}
function stop(){
  if(audio)audio.pause();
  if(ctx){fadeTo(0);setTimeout(()=>{if(!on||document.hidden){clearInterval(timer);timer=null;ctx.suspend().catch(()=>{})}},1500)}
}
function set(v){on=!!v;ls.set(KEY,on?'on':'off');paint();started=true;on?play():stop()}
window.hgMusic={on:()=>on,set};
// 음표 버튼을 누르면 배경 음악 창이 열려요
btn.addEventListener('click',e=>{e.stopPropagation();if(window.hgOpenMusic)window.hgOpenMusic();else set(!on)});
btn.setAttribute('aria-label','배경 음악');
// 브라우저는 화면을 한 번 눌러야 소리를 낼 수 있어서, 첫 터치 때 시작해요.
const first=()=>{if(started)return;started=true;if(on)play()};
['pointerdown','touchend','click','keydown'].forEach(t=>window.addEventListener(t,first,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(!started||!on)return;document.hidden?stop():play()});
})();
