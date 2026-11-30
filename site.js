/* rastreamento compartilhado (modo demonstração: só grava no navegador) */
(function(){
  var p=new URLSearchParams(location.search),U={};
  try{U=JSON.parse(sessionStorage.getItem('am_utm')||'{}')}catch(e){}
  ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(function(k){if(p.get(k))U[k]=p.get(k)});
  sessionStorage.setItem('am_utm',JSON.stringify(U));
  window.amTrack=function(ev,data){var d=Object.assign({event:ev,funnel:'v1',demo:true},U,data||{});
    (window.dataLayer=window.dataLayer||[]).push(d);
    try{var sid=sessionStorage.getItem('am_sid')||(Date.now().toString(36)+Math.random().toString(36).slice(2,6));sessionStorage.setItem('am_sid',sid);
      var L=JSON.parse(localStorage.getItem('am_events')||'[]');L.push(Object.assign({ts:Date.now(),sid:sid},d));localStorage.setItem('am_events',JSON.stringify(L.slice(-2000)))}catch(e){}};
  /* contatos captados (modo demonstração: só no navegador; nunca vão para o rastreamento de anúncios) */
  window.amContact=function(c){try{var L=JSON.parse(localStorage.getItem('am_contacts')||'[]');L.push(Object.assign({ts:Date.now(),consent:true,utm:U},c));localStorage.setItem('am_contacts',JSON.stringify(L.slice(-1000)))}catch(e){}};
  /* leva a origem adiante nos links para a VSL */
  window.amVsl=function(extra){var q=new URLSearchParams(Object.assign({},U,extra||{}));return '/?'+q.toString()};
  document.addEventListener('click',function(e){var a=e.target.closest('a[data-vsl]');if(!a)return;e.preventDefault();
    amTrack('CTAClick',{from:location.pathname});location.href=amVsl(JSON.parse(a.getAttribute('data-vsl')||'{}'))+(a.getAttribute('data-hash')||'')});
})();
