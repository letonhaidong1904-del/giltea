var C="giltea-v1";
var FILES=["./","./index.html","./icon.png"];
self.addEventListener("install",function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(function(c){
    return c.addAll(FILES.map(function(u){return new Request(u,{cache:"reload"});}));
  }));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k.indexOf("giltea-")===0&&k!==C;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
// Luôn mở từ bộ nhớ máy trước; có mạng thì cập nhật ngầm cho lần mở sau
self.addEventListener("fetch",function(e){
  if(e.request.method!=="GET")return;
  var nav=e.request.mode==="navigate";
  e.respondWith(caches.open(C).then(function(c){
    return c.match(e.request,{ignoreSearch:nav}).then(function(hit){
      if(hit)return hit;
      return nav?c.match("./index.html"):undefined;
    }).then(function(hit){
      var net=fetch(e.request).then(function(r){if(r.ok)c.put(e.request,r.clone());return r;});
      if(hit){e.waitUntil(net.catch(function(){}));return hit;}
      return net;
    });
  }));
});
