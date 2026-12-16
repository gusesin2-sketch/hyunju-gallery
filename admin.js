// 그림 관리: 앱 안에서 그림을 추가·수정·삭제하면 GitHub 저장소에 바로 저장돼요.
(()=>{
const OWNER='gusesin2-sketch',REPO='hyunju-gallery',BR='main';
const API=`https://api.github.com/repos/${OWNER}/${REPO}`;
const KEY='hg_token',AKEY='hg_artist';
const ls={get:k=>{try{return localStorage.getItem(k)||''}catch(e){return''}},set:(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const st=document.createElement('style');
st.textContent=`
#view{z-index:10}
#gear{position:fixed;top:10px;left:10px;z-index:5;width:44px;height:44px;border:0;border-radius:50%;background:#ffffff55;color:#8a5a52;font-size:22px;opacity:.7;cursor:pointer;display:grid;place-items:center;padding:0}
#adm{position:fixed;inset:0;z-index:20;background:#3a221e66;display:flex;align-items:flex-end;justify-content:center;font:16px/1.5 system-ui,sans-serif;color:#3d2a26;touch-action:pan-y;user-select:text;-webkit-user-select:text}
#adm[hidden]{display:none}
#adm .card{background:#fdf8f4;width:100%;max-width:560px;max-height:92vh;overflow:auto;border-radius:20px 20px 0 0;padding:18px 18px 28px;box-shadow:0 -10px 40px #0003}
#adm h2{font:700 22px 'Gowun Batang',serif;margin:0 0 12px;display:flex;justify-content:space-between;align-items:center}
#adm h3{font:700 17px 'Gowun Batang',serif;margin:18px 0 8px}
#adm .x{border:0;background:#efe2da;width:40px;height:40px;border-radius:50%;font-size:22px;color:#6b4740}
#adm input[type=text],#adm input[type=password]{width:100%;font-size:16px;padding:11px 12px;border:1px solid #dcc6bb;border-radius:10px;background:#fff;color:#3d2a26;margin:4px 0 10px;box-sizing:border-box}
#adm .btn{display:block;width:100%;min-height:48px;border:0;border-radius:12px;background:#b9786c;color:#fff;font-size:17px;font-weight:600;margin-top:6px}
#adm .btn:disabled{opacity:.5}
#adm .sm{border:1px solid #dcc6bb;background:#fff;border-radius:9px;min-width:44px;min-height:40px;font-size:15px;color:#6b4740;padding:0 10px}
#adm .row{display:grid;grid-template-columns:64px minmax(0,1fr);gap:10px;padding:12px 0;border-top:1px solid #eadbd2}
#adm .row img{width:64px;height:64px;object-fit:cover;border-radius:8px;background:#eee}
#adm .row input{margin:2px 0 6px;padding:8px 10px}
#adm .acts{display:flex;gap:6px;flex-wrap:wrap}
#adm .del{color:#a4423a}
#adm .card.kb{padding-bottom:60vh}
#adm .prow img,#adm .row img{cursor:zoom-in}
#admBig{position:fixed;inset:0;z-index:30;background:#1d1412e6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;box-sizing:border-box}
#admBig[hidden]{display:none}#admBig img{max-width:100%;max-height:calc(100% - 40px);object-fit:contain;border-radius:6px;box-shadow:0 8px 30px #0008}
#admBig span{color:#f3e4dc;font-size:14px;opacity:.8}
#adm .pick[hidden]{display:none}#adm .btn[hidden]{display:none}#adm .prow{display:grid;grid-template-columns:64px minmax(0,1fr);gap:10px;padding:8px 0}#adm .prow img{width:64px;height:64px;object-fit:cover;border-radius:8px;background:#eee}#adm .prow input{margin:2px 0 6px;padding:8px 10px}
#adm .alt{display:flex;align-items:center;justify-content:center;margin:-2px 0 12px;font-size:14px;cursor:pointer}
#adm .acts[hidden]{display:none}
#adm .ask{margin-top:4px}
#adm .ask span{display:block;font-size:15px;color:#6b4740;margin-bottom:8px;font-weight:600}
#adm .ask div{display:flex;gap:8px}#adm .ask button{flex:1;min-height:44px;font-size:16px}
#adm .ask .yes{background:#b5524a;border-color:#b5524a;color:#fff;font-weight:600}
#adm .msg{min-height:24px;margin:8px 0;color:#8a5a52;font-weight:600}
#adm .pick{display:block;border:2px dashed #d7b9ad;border-radius:14px;padding:16px;text-align:center;color:#8a5a52;margin-bottom:10px;cursor:pointer}
#adm .pick img{max-width:100%;max-height:220px;display:block;margin:0 auto 6px;border-radius:6px}
#adm ol{padding-left:20px;margin:6px 0 12px}
#adm a{color:#a05a4e}
#adm .note{font-size:14px;color:#7d6660}
#adm .srow{display:flex;gap:6px;align-items:center;margin:6px 0}
#adm .spick{flex:1;text-align:left;min-height:46px;border:1px solid #dcc6bb;background:#fff;border-radius:12px;padding:0 14px;font-size:16px;color:#6b4740;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#adm .spick small{display:block;font-size:13px;font-weight:400;color:#9a7f78;line-height:1.2}
#adm .spick{line-height:1.3;padding-top:6px;padding-bottom:6px}
#adm .srow.on .spick{background:#f3e1d9;border-color:#b9786c;font-weight:700}
#adm h2{gap:8px}#adm h2>span:first-child{white-space:nowrap}
#tabs{display:flex;gap:6px;flex:1;overflow-x:auto;padding:2px}
#tabs button{border:1px solid #dcc6bb;background:#fff;color:#6b4740;border-radius:999px;min-height:36px;padding:0 13px;font:600 15px system-ui,sans-serif;white-space:nowrap}
#tabs button.on{background:#b9786c;border-color:#b9786c;color:#fff}
#tabs small{font-weight:400;opacity:.8;margin-left:2px}
#adm select{font-size:15px;min-height:40px;border:1px solid #dcc6bb;border-radius:9px;background:#fff;color:#6b4740;padding:0 6px}
`;
document.head.appendChild(st);

const gear=document.createElement('button');gear.id='gear';gear.setAttribute('aria-label','그림 추가·관리');gear.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="15" height="13" rx="1.5"/><path d="M2.5 14l4-4 3.5 3.5 2.5-2.5 5 5"/><circle cx="7" cy="8" r="1.3"/><path d="M19.5 15v6M16.5 18h6"/></svg>';
const adm=document.createElement('div');adm.id='adm';adm.hidden=true;adm.innerHTML='<div class="card"><h2><span>그림 관리</span><span id="tabs"></span><button class="x" aria-label="닫기">×</button></h2><div id="admBody"></div></div>';
(document.getElementById('app')||document.body).append(gear);document.body.append(adm);
const body=adm.querySelector('#admBody');
// 글씨 칸을 누르면 그 칸이 화면 가운데로 와서 키보드에 가려지지 않게
{const card=adm.querySelector('.card'),vv=window.visualViewport;
  // 키보드가 화면 아래 절반을 차지하므로, 글씨 칸을 위쪽 절반의 가운데(화면 높이 1/4 지점)에 맞춤
  const center=()=>{const a=document.activeElement;if(!(a&&adm.contains(a)&&a.matches('input[type=text],input[type=password]')))return;
    const r=a.getBoundingClientRect(),vh=vv?vv.height:innerHeight,top=vv?vv.offsetTop:0,target=top+Math.min(vh/2,innerHeight*.25);
    card.scrollTop+=(r.top+r.height/2)-target};
  adm.addEventListener('focusin',e=>{if(!e.target.matches('input[type=text],input[type=password]'))return;card.classList.add('kb');[60,350,700].forEach(t=>setTimeout(center,t))});
  adm.addEventListener('focusout',()=>setTimeout(()=>{const a=document.activeElement;if(a&&adm.contains(a)&&a.matches('input'))return;card.classList.remove('kb')},150));
  if(vv)vv.addEventListener('resize',()=>{if(card.classList.contains('kb'))center()})}
// 작은 그림을 누르면 크게 보기 (아무 곳이나 누르면 닫힘)
const big=document.createElement('div');big.id='admBig';big.hidden=true;big.innerHTML='<img alt=""><span>아무 곳이나 누르면 닫혀요</span>';adm.append(big);
let bigRow=null;big.addEventListener('click',()=>{big.hidden=true;if(bigRow)bigRow.scrollIntoView({block:'nearest'})});
body.addEventListener('click',e=>{const im=e.target.closest('.prow img,.row img');if(!im||!im.src)return;if(document.activeElement)document.activeElement.blur();bigRow=im.closest('.prow,.row');big.querySelector('img').src=im.src;big.hidden=false});
['pointerdown','pointermove','pointerup','touchstart','touchmove','wheel'].forEach(t=>adm.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
let mode='art',shared=null,picks=[];
// 갤러리 앱에서 "공유" → 이 앱으로 보낸 사진: 서비스 워커가 잠깐 보관해 둔 것을 꺼내서 그림 걸기 칸에 넣음
if(/[?&]share=1/.test(location.search)){history.replaceState(null,'',location.pathname);
  (async()=>{try{const c=await caches.open('hg-share'),r=await c.match('shared-image');if(!r)return;const b=await r.blob();await c.delete('shared-image');
    shared=new File([b],decodeURIComponent(r.headers.get('x-name')||'shared.jpg'),{type:b.type||'image/jpeg'});mode='art';adm.hidden=false;render()}catch(e){}})()}
gear.addEventListener('click',()=>{mode='art';adm.hidden=false;render()});
window.hgOpenMusic=()=>{mode='music';adm.hidden=false;render()};
adm.querySelector('.x').addEventListener('click',close);
adm.addEventListener('click',e=>{if(e.target===adm)close()});
let changed=false;
function close(){adm.hidden=true;if(changed)body.innerHTML=''}

// GitHub API
const b64e=s=>btoa(unescape(encodeURIComponent(s)));
const b64d=s=>decodeURIComponent(escape(atob(s.replace(/\s/g,''))));
async function api(path,opt={}){
  let r;try{r=await fetch(API+path,{...opt,cache:'no-store',headers:{Authorization:'Bearer '+ls.get(KEY),Accept:'application/vnd.github+json','Content-Type':'application/json'}})}catch(er){const e=new Error('net');e.code='연결 '+(er&&er.name||'');throw e}
  if(!r.ok){let t='';try{t=(await r.json()).message||''}catch(x){}const e=new Error(r.status);e.status=r.status;e.code=r.status+' '+t;throw e}
  return r.status===204?null:r.json();
}
let list=[],sha=null,busy=false,cur=1;const NEW={};
const HALL=19,cnt=h=>list.filter(p=>p.hall===h).length;
// 관이 정해지지 않은 그림은 앞 관부터 빈자리에 채워 넣음 (전시 화면과 같은 규칙)
function normalize(){const n={};list.forEach(p=>{const h=p.hall|0;if(h>=1&&h<=50&&(n[h]||0)<HALL){p.hall=h;n[h]=(n[h]||0)+1}else p.hall=0});
  list.forEach(p=>{if(p.hall)return;let k=1;while((n[k]||0)>=HALL)k++;p.hall=k;n[k]=(n[k]||0)+1})}
let hc=1,hcSha=null;
async function loadHalls(){try{const r=await api('/contents/paintings/halls.json?ref='+BR);hcSha=r.sha;hc=Math.max(1,JSON.parse(b64d(r.content)).count|0)}catch(e){if(e.status===404){hcSha=null;hc=1}else throw e}}
async function saveHalls(n){const r=await api('/contents/paintings/halls.json',{method:'PUT',body:JSON.stringify({message:n+'관 추가',branch:BR,content:b64e(JSON.stringify({count:n})+'\n'),...(hcSha?{sha:hcSha}:{})})});hcSha=r.content.sha;hc=n;if(window.hgSetHalls)window.hgSetHalls(n)}
// "관 추가하기"(시작 화면): 관 개수를 하나 늘림 → 시작 화면과 그림 관리에 새 관이 함께 생김
window.hgAddHall=async btn=>{
  if(!ls.get(KEY)){mode='art';adm.hidden=false;return setup()}
  if(busy)return;busy=true;const old=btn&&btn.textContent;if(btn){btn.textContent='만드는 중…';btn.disabled=true}
  try{await load();await loadHalls();const n=Math.max(hc,...list.map(p=>p.hall))+1;await saveHalls(n);cur=n}
  catch(e){mode='art';adm.hidden=false;body.innerHTML=`<div class="msg">${esc(errText(e))}</div>`;if(btn){btn.textContent=old;btn.disabled=false}}
  finally{busy=false}};
async function load(){
  try{await loadHalls()}catch(e){}
  try{const r=await api('/contents/paintings/list.json?ref='+BR);sha=r.sha;list=JSON.parse(b64d(r.content));if(!Array.isArray(list))list=[];normalize()}
  catch(e){if(e.status===404){sha=null;list=[]}else throw e}
}
async function saveList(msg){
  const r=await api('/contents/paintings/list.json',{method:'PUT',body:JSON.stringify({message:msg,branch:BR,content:b64e(JSON.stringify(list,null,2)+'\n'),...(sha?{sha}:{})})});
  sha=r.content.sha;changed=true;
  if(window.hgRefresh)window.hgRefresh(JSON.parse(JSON.stringify(list)),NEW).catch(()=>{});
}
function errText(e){
  if(e.status===401)return '열쇠(토큰)가 맞지 않아요. 아래에서 열쇠를 지우고 다시 넣어주세요.';
  if(e.status===403||e.status===404)return '저장 권한이 없어요. 열쇠를 만들 때 Contents를 "Read and write"로 골랐는지 확인해주세요.';
  if(e.status===409)return '다른 곳에서 동시에 바뀌었어요. 창을 닫았다 다시 열어주세요.';
  if(e.message==='img')return '이 그림 파일을 열 수 없어요. 다른 사진으로 해보시고, 계속 안 되면 알려주세요.';
  return '저장하지 못했어요. 다시 해보시고, 계속 안 되면 이 문구를 알려주세요. (오류: '+(e.code||e.message||'알 수 없음')+')';
}
async function run(btn,fn,okMsg){
  if(busy)return;busy=true;const m=body.querySelector('.msg');if(btn)btn.disabled=true;if(m)m.textContent='저장하는 중…';
  try{await fn();render(okMsg)}catch(e){if(m)m.textContent=errText(e);if(btn)btn.disabled=false}finally{busy=false}
}

// 어떤 사진 파일이든(JPG, PNG, HEIC 등) 긴 변 2400px JPG로 바꿔서 저장
function loadScript(src){return new Promise((res,rej)=>{const sc=document.createElement('script');sc.src=src;sc.onload=res;sc.onerror=rej;document.head.appendChild(sc)})}
function viaImg(blob){return new Promise((res,rej)=>{const u=URL.createObjectURL(blob),im=new Image();im.onload=()=>res(im);im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('img'))};im.src=u})}
async function decode(blob){
  try{return await createImageBitmap(blob,{imageOrientation:'from-image'})}catch(e){}
  try{return await viaImg(blob)}catch(e){}
  return null;
}
async function shrink(file){
  let src=await decode(file);
  if(!src){ // HEIC/HEIF 같은 사진 형식은 변환 도구로 JPG로 바꿈
    try{if(!window.heic2any)await loadScript('https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js');
      let out=await heic2any({blob:file,toType:'image/jpeg',quality:.92});if(Array.isArray(out))out=out[0];src=await decode(out)}catch(e){}
  }
  if(!src)throw new Error('img');
  const W=src.width||src.naturalWidth,H=src.height||src.naturalHeight,s=Math.min(1,2400/Math.max(W,H)),c=document.createElement('canvas');
  c.width=Math.round(W*s);c.height=Math.round(H*s);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(src,0,0,c.width,c.height);
  if(src.close)src.close();
  return c.toDataURL('image/jpeg',.9).split(',')[1];
}

function setup(){
  body.innerHTML=`
  <p>그림을 저장하려면 처음 한 번만 GitHub에서 <b>열쇠(토큰)</b>를 만들어 넣어야 해요. 열쇠는 이 폰에만 저장되고, 이 미술관 저장소에만 쓸 수 있어요.</p>
  <ol>
    <li><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub 열쇠 만들기 화면</a>을 열어요.</li>
    <li>Token name에 <b>미술관</b>, Expiration은 <b>No expiration</b> 또는 가장 긴 기간을 골라요.</li>
    <li>Repository access에서 <b>Only select repositories</b> → <b>${REPO}</b>를 골라요.</li>
    <li>Permissions에서 <b>Contents</b>를 <b>Read and write</b>로 바꿔요.</li>
    <li>맨 아래 <b>Generate token</b>을 누르고, 나온 열쇠(github_pat_로 시작)를 복사해요.</li>
  </ol>
  <input type="password" id="tok" placeholder="github_pat_로 시작하는 열쇠 붙여넣기" autocomplete="off">
  <button class="btn" id="tokSave">열쇠 저장</button><div class="msg"></div>`;
  body.querySelector('#tokSave').onclick=async e=>{
    const v=body.querySelector('#tok').value.replace(/[^A-Za-z0-9_]/g,''),m=body.querySelector('.msg');if(!v){m.textContent='열쇠를 붙여넣어 주세요.';return}
    ls.set(KEY,v);e.target.disabled=true;m.textContent='확인하는 중…';
    try{const r=await api('');if(!r.permissions||!r.permissions.push)throw Object.assign(new Error(),{status:403});render('열쇠가 저장됐어요. 이제 그림을 걸 수 있어요.')}
    catch(er){ls.set(KEY,'');e.target.disabled=false;m.textContent=errText(er)}
  };
}

async function render(okMsg){
  adm.querySelector('h2>span').textContent=mode==='music'?'배경 음악':'그림 관리';adm.querySelector('#tabs').innerHTML='';
  if(mode==='music')return renderMusic(okMsg);
  if(!ls.get(KEY))return setup();
  body.innerHTML='<div class="msg">불러오는 중…</div>';
  try{await load()}catch(e){body.innerHTML=`<div class="msg">${esc(errText(e))}</div><button class="sm" id="reTok">열쇠 다시 넣기</button>`;body.querySelector('#reTok').onclick=()=>{ls.set(KEY,'');setup()};return}
  const top=Math.max(0,...list.map(p=>p.hall)),T=Math.max(1,hc,top,cur);
  const tabs=adm.querySelector('#tabs');tabs.innerHTML='';
  for(let h=1;h<=T;h++){const b=document.createElement('button');b.className=h===cur?'on':'';b.innerHTML=`${h}관<small>${cnt(h)}/${HALL}</small>`;b.onclick=()=>{if(busy)return;cur=h;render()};tabs.append(b)}
  const idx=list.map((p,i)=>p.hall===cur?i:-1).filter(i=>i>=0),full=idx.length>=HALL;
  const opts=k=>Array.from({length:T},(_,h)=>`<option value="${h+1}" ${h+1===k?'selected':''}>${h+1}관</option>`).join('');
  body.innerHTML=`
  <h3>${cur}관에 새 그림 걸기</h3>
  ${full?`<p class="note">${cur}관은 19점이 다 찼어요. 위에서 다른 관을 골라주세요.</p>`:`
  <div id="picks"></div>
  <label class="pick"><input type="file" accept="image/*,.heic,.heif,application/octet-stream" id="file" multiple hidden><span id="pv">여기를 눌러 사진을 골라요 (여러 장 가능)</span></label>
  <button class="btn" id="add" hidden>모두 벽에 걸기</button>`}
  <div class="msg">${esc(okMsg||'')}</div>
  ${changed?'<p class="note">바뀐 내용은 1~2분 뒤 모든 폰에 보여요. <button class="sm" id="rl">지금 새로고침</button></p>':''}
  <h3>${cur}관에 걸린 그림 ${idx.length}점</h3>
  ${list.length?(idx.length?'':'<p class="note">이 관에는 아직 걸린 그림이 없어요.</p>'):'<p class="note">아직 걸린 그림이 없어요.</p>'}
  <div id="rows">${idx.map((i,n)=>{const p=list[i];return`<div class="row" data-i="${i}" data-n="${n}">
     <img src="paintings/${encodeURIComponent(p.file)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
     <div><input type="text" class="t" value="${esc(p.title||'')}" aria-label="제목"><input type="text" class="a" value="${esc(p.artist||'')}" aria-label="작가">
     <div class="acts"><button class="sm up" ${n?'':'disabled'} aria-label="앞으로">↑</button><button class="sm dn" ${n<idx.length-1?'':'disabled'} aria-label="뒤로">↓</button><button class="sm sv">수정 저장</button><select class="mv" aria-label="다른 관으로 옮기기">${opts(cur)}</select><button class="sm del">내리기</button></div></div></div>`}).join('')}</div>
  <p class="note" style="margin-top:20px"><button class="sm" id="out">이 폰에서 열쇠 지우기</button></p>`;
  const f=body.querySelector('#file'),f2=body.querySelector('#file2'),pv=body.querySelector('#pv');let picked=null;
  // 사진 앱에 안 뜨는 그림(다운로드 폴더 등)은 파일 앱에서 고를 수 있게
  // 여러 장 고르기: 고른 사진마다 제목·작가 칸이 생기고, "모두 벽에 걸기"로 한꺼번에 올림
  const room=()=>HALL-cnt(cur),pbox=body.querySelector('#picks'),add=body.querySelector('#add');
  const drawPicks=()=>{if(!pbox)return;pbox.innerHTML='';
    picks.forEach((k,j)=>{const d=document.createElement('div');d.className='prow';
      d.innerHTML=`<img alt=""><div><input type="text" class="t" placeholder="그림 제목" aria-label="제목"><input type="text" class="a" placeholder="작가 이름" aria-label="작가"><div class="acts"><button class="sm del">빼기</button></div></div>`;
      d.querySelector('img').src=k.url;const ti=d.querySelector('.t'),ai=d.querySelector('.a');ti.value=k.t;ai.value=k.a;
      ti.oninput=()=>k.t=ti.value;ai.oninput=()=>k.a=ai.value;
      d.querySelector('.del').onclick=()=>{URL.revokeObjectURL(k.url);picks.splice(j,1);drawPicks()};pbox.append(d)});
    if(pv)pv.textContent=picks.length?(picks.length<room()?'사진 더 고르기':''):'여기를 눌러 사진을 골라요 (여러 장 가능)';
    if(pv)pv.parentElement.hidden=picks.length>=room();
    if(add){add.hidden=!picks.length;add.textContent=`모두 벽에 걸기 (${picks.length}점)`}};
  const addFiles=files=>{const m=body.querySelector('.msg'),def='이현주';let over=0;
    [...files].forEach(file=>{if(picks.length>=room()){over++;return}picks.push({file,url:URL.createObjectURL(file),t:'',a:def})});
    if(m)m.textContent=over?`${cur}관에는 ${room()}점까지만 더 걸 수 있어서 ${over}장은 빼 두었어요.`:'';drawPicks()};
  if(f)f.onchange=()=>{addFiles(f.files);f.value=''};
  if(f&&shared){addFiles([shared]);shared=null}
  drawPicks();
  if(!full)add.onclick=e=>{const m=body.querySelector('.msg');
    const miss=picks.findIndex(k=>!k.t.trim());if(miss>=0){m.textContent='제목을 모두 적어주세요.';const ip=pbox.querySelectorAll('.t')[miss];if(ip)ip.focus();return}
    if(picks.length>room()){m.textContent=cur+'관 자리가 모자라요.';return}
    const n=picks.length;
    run(e.target,async()=>{let done=0;
      try{for(const k of picks.slice()){m.textContent=`올리는 중… (${done+1}/${n})`;
        const t=k.t.trim(),ar=k.a.trim(),data=await shrink(k.file),d=new Date(),name=`p-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}-${Date.now().toString(36)}${done}.jpg`;
        await api('/contents/paintings/'+name,{method:'PUT',body:JSON.stringify({message:'그림 추가: '+t,branch:BR,content:data})});NEW[name]='data:image/jpeg;base64,'+data;
        list.push({file:name,title:t,artist:ar,hall:cur});ls.set(AKEY,ar);URL.revokeObjectURL(k.url);picks.splice(picks.indexOf(k),1);done++}}
      finally{if(done){m.textContent='저장하는 중…';await saveList(done>1?`목록에 ${done}점 추가`:'목록에 추가: '+list[list.length-1].title)}}
    },`${n}점을 ${cur}관에 걸었어요.`)};
  const rl=body.querySelector('#rl');if(rl)rl.onclick=()=>location.reload();
  body.querySelector('#out').onclick=()=>{ls.set(KEY,'');setup()};
  body.querySelectorAll('.row').forEach(row=>{const i=+row.dataset.i,n=+row.dataset.n,p=list[i];
    const swap=(j,btn)=>run(btn,async()=>{[list[i],list[j]]=[list[j],list[i]];await saveList('순서 변경')},'순서를 바꿨어요.');
    row.querySelector('.up').onclick=e=>swap(idx[n-1],e.target);
    row.querySelector('.dn').onclick=e=>swap(idx[n+1],e.target);
    row.querySelector('.mv').onchange=e=>{const h=+e.target.value;if(h===cur)return;const m=body.querySelector('.msg');
      if(cnt(h)>=HALL){m.textContent=h+'관은 19점이 다 찼어요.';e.target.value=cur;return}
      run(e.target,async()=>{const [it]=list.splice(i,1);it.hall=h;list.push(it);await saveList(`${h}관으로 옮김: `+(it.title||it.file))},`"${p.title||''}"을(를) ${h}관으로 옮겼어요.`)};
    row.querySelector('.sv').onclick=e=>run(e.target,async()=>{p.title=row.querySelector('.t').value.trim();p.artist=row.querySelector('.a').value.trim();await saveList('그림 정보 수정: '+p.title)},'수정했어요.');
    row.querySelector('.del').onclick=()=>{
      // 내리기를 누르면 그 자리에 확인 상자가 나옴: [내리기] [취소]
      const acts=row.querySelector('.acts'),box=document.createElement('div');box.className='ask';
      box.innerHTML=`<div><button class="sm yes">내리기</button><button class="sm no">취소</button></div>`;
      acts.hidden=true;acts.after(box);
      box.querySelector('.no').onclick=()=>{box.remove();acts.hidden=false};
      box.querySelector('.yes').onclick=e=>run(e.target,async()=>{list.splice(i,1);await saveList('그림 내리기: '+(p.title||p.file));
        try{const r=await api('/contents/paintings/'+encodeURIComponent(p.file)+'?ref='+BR);await api('/contents/paintings/'+encodeURIComponent(p.file),{method:'DELETE',body:JSON.stringify({message:'파일 삭제: '+p.file,sha:r.sha,branch:BR})})}catch(er){}
      },'그림을 내렸어요.')};
  });
}

// 배경 음악 창: 켜기/끄기, 분위기별 피아노 곡 고르기
function renderMusic(okMsg){
  const M=window.hgMusic;if(!M){body.innerHTML='<div class="msg">음악을 불러오지 못했어요.</div>';return}
  const cur=M.current();
  body.innerHTML=`
  <button class="btn" id="mtog">${M.on()?'음악 끄기':'음악 켜기'}</button>
  <h3>음악 고르기</h3>
  <div id="songs">${M.pieces.map((p,i)=>`<div class="srow${i===cur?' on':''}"><button class="spick" data-i="${i}">${i===cur?'♪ ':''}${esc(p.name)}<small>${esc(p.desc)}</small></button></div>`).join('')}</div>`;
  body.querySelector('#mtog').onclick=e=>{M.set(!M.on());e.target.textContent=M.on()?'음악 끄기':'음악 켜기'};
  body.querySelectorAll('.spick').forEach(b=>b.onclick=()=>{M.use(+b.dataset.i);if(!M.on())M.set(true);renderMusic()});
}
})();
