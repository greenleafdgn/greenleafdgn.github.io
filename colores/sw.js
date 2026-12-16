// colores: funciona sin conexión. Versión 07e5c7783b
const VER='colores-07e5c7783b', LAM='colores-laminas-07e5c7783b', NUCLEO=["./", "index.html", "colorear.html", "lamina.html", "estudio.html", "galeria.html", "comunidad.html", "i18n.js", "conversor.js", "catalogo.json", "explosion-luz.jpg", "manifest.json", "iconos/icono-192.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VER).then(c=>c.addAll(NUCLEO)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('colores-')&&k!==VER&&k!==LAM).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url); if(u.origin!==location.origin)return;
  if(u.pathname.includes('/laminas/')){
    // imágenes de láminas: de la caché si ya se vieron; si no, de la red y se guardan
    e.respondWith(caches.open(LAM).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));
    return;
  }
  // resto: red primero (para recibir cambios), caché si no hay conexión
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(VER).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})));
});
