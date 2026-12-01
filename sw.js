const CACHE="nihongo-all-v5";
const FILES=["./","index.html","kaiwa.html","basic.html","kanji.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
// 설치: 브라우저 HTTP 캐시를 건너뛰고 항상 서버의 최신 파일을 받아 저장
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
// 화면(HTML)은 인터넷이 되면 항상 최신 버전, 안 되면 저장본 / 나머지 파일은 저장본 우선
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET") return;
  const isPage=r.mode==="navigate"||r.destination==="iframe"||/\.html?$|\/$/.test(new URL(r.url).pathname);
  if(isPage){
    e.respondWith(fetch(r,{cache:"no-cache"}).then(res=>{ if(res.ok){const cp=res.clone(); caches.open(CACHE).then(c=>c.put(r,cp));} return res; })
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(hit=>hit||caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r)));
});
