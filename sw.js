// 오프라인에서도 열리도록 파일을 저장해 두는 서비스 워커
const CACHE='gallery-v6';
const SHELL=['./','index.html','three.min.js','manifest.webmanifest','admin.js','music.js','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!=='hg-share').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// 앱 화면과 그림 목록은 인터넷이 되면 항상 새로 받고, 안 되면 저장된 것을 씀
self.addEventListener('fetch',e=>{
  const req=e.request;
  // 갤러리 앱에서 사진을 "공유"로 보내면: 사진을 잠깐 보관하고 앱을 열어 그림 걸기 칸에 넣음
  if(req.method==='POST'&&new URL(req.url).pathname.endsWith('/share')){
    e.respondWith((async()=>{try{const fd=await req.formData(),f=fd.getAll('image').find(x=>x&&x.size);
      if(f){const c=await caches.open('hg-share');await c.put('shared-image',new Response(f,{headers:{'content-type':f.type||'image/jpeg','x-name':encodeURIComponent(f.name||'shared.jpg')}}))}}catch(er){}
      return Response.redirect('./?share=1',303)})());return}
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  // GitHub API 등 다른 사이트 요청은 건드리지 않음 (글꼴만 저장)
  if(url.origin!==location.origin&&!/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname))return;
  // 음악 파일은 저장하지 않고 바로 받음 (긴 파일을 나눠 받기 때문)
  if(url.pathname.includes('/music/')&&!url.pathname.endsWith('.json'))return;
  const fresh=req.mode==='navigate'||url.pathname.endsWith('.html')||(url.pathname.endsWith('.js')&&!url.pathname.endsWith('three.min.js'))||url.pathname.endsWith('.json');
  if(fresh){e.respondWith(fetch(req,{cache:'no-cache'}).then(r=>{const c=r.clone();caches.open(CACHE).then(k=>k.put(req,c));return r}).catch(()=>caches.match(req,{ignoreSearch:true})));return}
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok||r.type==='opaque'){const c=r.clone();caches.open(CACHE).then(k=>k.put(req,c))}return r})));
});
