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

// 노래 목록: music/music.json = {"songs":[{"file":"..","name":".."}],"cur":"파일 이름 또는 빈칸(기본 피아노)"}
// 이 폰에서 고른 노래가 있으면 그걸, 없으면 목록에 정해 둔 노래를 틀어요.
const SKEY='hg_song',RAW='https://raw.githubusercontent.com/gusesin2-sketch/hyunju-gallery/main/music/';
let lib={songs:[],cur:''};
const fixLib=j=>{j=j||{};if(!Array.isArray(j.songs))j={songs:j.file?[{file:j.file,name:j.name||j.file}]:[],cur:j.file||''};j.cur=j.cur||'';return j};
const pickSong=()=>{const c=ls.get(SKEY),f=c===null?lib.cur:c;return f&&lib.songs.some(s=>s.file===f)?f:''};
const ready=fetch('music/music.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(j=>{lib=fixLib(j);song=pickSong()}).catch(()=>{});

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
function note(m,t,v){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=tone(m);g.gain.value=v;s.connect(g);g.connect(master);s.start(t)}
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
let blobs={};
async function play(){
  await ready;
  if(song){if(ctx&&timer){fadeTo(0);clearInterval(timer);timer=null}
    if(!audio||audio.dataset.f!==song){if(audio)audio.pause();audio=new Audio();audio.loop=true;audio.volume=.55;audio.dataset.f=song;
      const f=song;audio.onerror=()=>{if(audio.dataset.f===f&&!audio.dataset.raw){audio.dataset.raw=1;audio.src=RAW+encodeURIComponent(f);audio.play().catch(()=>{})}};
      audio.src=blobs[f]||('music/'+encodeURIComponent(f))}
    audio.play().catch(()=>{});return}
  if(audio)audio.pause();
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
// 노래 고르기 (file이 빈칸이면 기본 피아노). blob은 방금 올린 노래를 바로 틀 때 씀
function use(file,blob){if(blob)blobs[file]=URL.createObjectURL(blob);ls.set(SKEY,file||'');song=file||'';started=true;if(on)play()}
window.hgMusic={on:()=>on,set,use,lib:async()=>{await ready;return lib},current:()=>song,setLib:j=>{lib=fixLib(j)}};
// 음표 버튼을 누르면 배경 음악 창이 열려요
btn.addEventListener('click',e=>{e.stopPropagation();if(window.hgOpenMusic)window.hgOpenMusic();else set(!on)});
btn.setAttribute('aria-label','배경 음악');
// 브라우저는 화면을 한 번 눌러야 소리를 낼 수 있어서, 첫 터치 때 시작해요.
const first=()=>{if(started)return;started=true;if(on)play()};
['pointerdown','touchend','click','keydown'].forEach(t=>window.addEventListener(t,first,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(!started||!on)return;document.hidden?stop():play()});
})();
