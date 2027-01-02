/* 배우다스피치 면접 코치: 매일 알림만 맡아요. 화면 파일은 저장하지 않아요. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const D=()=>{const x=new Date();return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
async function day(){const c=await caches.open('iv-al'),r=await c.match('al.json');if(!r)return;const s=await r.json(),h=new Date().getHours();
if(!s.on||s.done===D()||s.l===D()||h<Math.max(7,s.h-3))return;
s.l=D();await c.put('al.json',new Response(JSON.stringify(s)));
await self.registration.showNotification('오늘 할 것이에요',{body:(s.p||{})[D()]||s.t||'1분이면 오늘 칸이 채워져요.',icon:'icon-192.png',tag:'iv-day'})}
self.addEventListener('periodicsync',e=>{if(e.tag==='iv-day')e.waitUntil(day())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{const l=await self.clients.matchAll({type:'window',includeUncontrolled:true});const w=l.find(x=>x.url.startsWith(self.registration.scope));if(w)return w.focus();return self.clients.openWindow('./')})())});
