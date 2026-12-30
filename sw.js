// 先用手機裡存的網頁打開，同時在背景抓新版；只管網頁本身，股價和持股資料不存這裡
const C='fz-page-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.mode!=='navigate'||e.request.method!=='GET')return;
  e.respondWith((async()=>{
    const c=await caches.open(C),key=new URL('./',self.registration.scope).href,old=await c.match(key);
    const net=fetch(key,{cache:'no-cache'}).then(async r=>{
      if(!r.ok)return r;
      const t=await r.clone().text();if(!/<\/html>\s*$/.test(t))return r;
      const o=old?await old.clone().text():null;if(o!==t){await c.put(key,r.clone());
        if(o!==null)setTimeout(async()=>{(await self.clients.matchAll({type:'window'})).forEach(w=>w.postMessage('fz-new'));},1500);}
      return r;});
    if(old){e.waitUntil(net.catch(()=>{}));return old.clone();}
    return net;
  })());
});
