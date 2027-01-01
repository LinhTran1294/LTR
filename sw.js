// phục vụ game từ kho trong máy, không cần mạng
const SHELL='ltr-vo',S=['./','index.html','manifest.json','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(S.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// âm thanh trên iPhone luôn xin từng đoạn
async function part(r,q){const m=/bytes=(\d*)-(\d*)/.exec(q.headers.get('range')||'');if(!m)return r;const b=await r.blob(),n=b.size;let a=m[1]?+m[1]:n-+m[2],z=m[1]&&m[2]?Math.min(+m[2],n-1):n-1;if(a>=n)return new Response('',{status:416,headers:{'Content-Range':'bytes */'+n}});return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream','Content-Range':`bytes ${a}-${z}/${n}`,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}})}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET'||u.origin!=location.origin||/goi\d*\.(bin|json)$/.test(u.pathname))return;
 if(u.pathname.includes('/g/')){e.respondWith(caches.match(u.origin+u.pathname).then(r=>r?part(r,q):new Response('Chưa tải dữ liệu',{status:404})));return}
 // vỏ: có mạng thì lấy bản mới, mất mạng thì dùng bản trong máy
 e.respondWith((async()=>{const c=await caches.open(SHELL);try{const r=await Promise.race([fetch(q,{cache:'no-cache'}),new Promise((_,j)=>setTimeout(j,2500))]);if(r.ok){c.put(u.origin+u.pathname,r.clone());return r}}catch(_){}return (await c.match(u.origin+u.pathname))||(await c.match('index.html'))||Response.error()})())});
