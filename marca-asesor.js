/* UNO Brokers · Páginas de herramientas con los datos del asesor
   Liga: ?a=Nombre&w=3312345678 (también acepta ?asesor=Nombre&tel=3312345678).
   Con liga: encabezado, pie, WhatsApp y teléfono salen con los datos del asesor.
   Botón "Compartir con mis datos": el asesor genera su liga y la comparte. */
(function(){
  var UNO_WA='523339675255';
  function cleanName(s){ return (s||'').replace(/[^\p{L}\p{M}\s.'-]/gu,'').replace(/\s+/g,' ').trim().slice(0,40); }
  function cleanPhone(s){
    var d=(s||'').replace(/\D/g,'');
    if(d.length===10) return '52'+d;
    if(d.length===12 && d.indexOf('52')===0) return d;
    if(d.length===13 && d.indexOf('521')===0) return '52'+d.slice(3);
    return '';
  }
  function fmt(wa){ var l=wa.slice(2); return l.slice(0,2)+' '+l.slice(2,6)+' '+l.slice(6); }
  var adv=null;
  try{
    var q=new URLSearchParams(location.search);
    var n=cleanName(q.get('a')||q.get('asesor')), w=cleanPhone(q.get('w')||q.get('tel'));
    if(n&&w) adv={name:n,wa:w};
  }catch(e){}

  function personalizar(){
    var tel=fmt(adv.wa), here=location.pathname+location.search;
    // Marca: encabezado y pie
    document.querySelectorAll('header .brand, header .logo, header .logo-main, nav .logo, footer .brand, #footerName, #footerBrand').forEach(function(el){
      if(/uno\s*brokers/i.test(el.textContent)){ el.textContent=adv.name; if(el.tagName==='A'){ el.setAttribute('href',here); } }
    });
    document.querySelectorAll('a[href^="mailto:info.unobrokers"]').forEach(function(el){ el.style.display='none'; });
    document.querySelectorAll('header .logo-sub').forEach(function(el){ el.style.display='none'; });
    // Teléfono y WhatsApp: ligas
    document.querySelectorAll('a[href]').forEach(function(a){
      var h=a.getAttribute('href')||'';
      if(h.indexOf('wa.me/'+UNO_WA)>-1) a.setAttribute('href',h.replace('wa.me/'+UNO_WA,'wa.me/'+adv.wa));
      else if(h.indexOf('phone='+UNO_WA)>-1) a.setAttribute('href',h.replace('phone='+UNO_WA,'phone='+adv.wa));
      else if(/^tel:\+?(52)?\s?33\s?3967\s?5255$/.test(h)) a.setAttribute('href','tel:+'+adv.wa);
    });
    // Teléfono escrito en el texto
    var re=/(\+52\s*)?33\s?3967\s?5255/g, tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT), t, lista=[];
    while((t=tw.nextNode())){ if(re.test(t.nodeValue) && !/SCRIPT|STYLE|NOSCRIPT/.test(t.parentNode.nodeName)) lista.push(t); re.lastIndex=0; }
    lista.forEach(function(x){ x.nodeValue=x.nodeValue.replace(re,function(m){ return /^\+52/.test(m)?'+52 '+tel:tel; }); });
    // Pie: fuera la presentación de UNO Brokers; queda el Aviso de privacidad
    var ft=document.querySelector('footer');
    if(ft && !window.__maSuave){ // __maSuave: páginas de desarrollos; el pie conserva la leyenda de comercialización
      ft.querySelectorAll('.ub-footlinks, .authority, address').forEach(function(el){ el.style.display='none'; });
      ft.querySelectorAll('p').forEach(function(p){
        if(/desde 1995|30 años|Prolongaci[oó]n Av\. Vallarta/i.test(p.textContent) && !/Aviso de Privacidad/i.test(p.textContent)){ p.style.display='none'; }
      });
      ft.querySelectorAll('a[href]').forEach(function(a){
        var h=a.getAttribute('href')||'';
        if(/^https:\/\/unobrokers\.com\.mx\/?(#contacto)?$/.test(h)){
          if(/contacto/i.test(a.textContent)) a.setAttribute('href','https://wa.me/'+adv.wa);
          else a.style.display='none';
        }
      });
      var fw=document.createTreeWalker(ft,NodeFilter.SHOW_TEXT), fn, fl=[];
      while((fn=fw.nextNode())) fl.push(fn);
      fl.forEach(function(x){
        var v=x.nodeValue;
        if(/^\s*UNO\s*BROKERS\s*$/i.test(v)) v=v.replace(/UNO\s*BROKERS/i,adv.name);
        v=v.replace(/\s*·?\s*info\.unobrokers@gmail\.com/i,'');
        v=v.replace(/\s*·\s*Inmobiliaria en Guadalajara y Zapopan( desde 1995)?/i,'').replace(/\s*·\s*unobrokers\.com\.mx/i,'').replace(/UNO\s*BROKERS(?=\s*[·.®])(?!\.com)/gi,adv.name).replace(/\s*·\s*Los Sueños Residencial/i,'');
        if(v!==x.nodeValue) x.nodeValue=v;
      });
      if(!/\d{2}\s\d{4}\s\d{4}/.test(ft.innerText)){
        var p=document.createElement('p'); p.innerHTML='<strong></strong> · WhatsApp <a></a>';
        p.querySelector('strong').textContent=adv.name; var l=p.querySelector('a'); l.href='https://wa.me/'+adv.wa; l.textContent=tel;
        ft.insertBefore(p,ft.firstChild);
      }
    }
    document.title=document.title.replace(/UNO Brokers/gi,adv.name);
  }
  if(adv){
    personalizar();
    // WhatsApp que la propia página arma al momento del clic
    document.addEventListener('click',function(e){
      var a=e.target.closest&&e.target.closest('a[href*="'+UNO_WA+'"]');
      if(a) a.setAttribute('href',a.getAttribute('href').replace('wa.me/'+UNO_WA,'wa.me/'+adv.wa).replace('phone='+UNO_WA,'phone='+adv.wa));
    },true);
  }

  /* Botón y ventana para compartir con los datos del asesor */
  var prev;
  function abrir(){
    prev=document.activeElement;
    var g={n:'',w:''}; try{ var s=JSON.parse(localStorage.getItem('uno_asesor')||'null'); if(s) g={n:cleanName(s.n),w:s.w||''}; }catch(e){}
    if(adv){ g={n:adv.name,w:fmt(adv.wa)}; }
    var ov=document.createElement('div');
    ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-label','Compartir con tus datos');
    ov.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(12,31,61,.78);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
    var st='width:100%;box-sizing:border-box;padding:12px;font-size:16px;border:1.5px solid #9aa5b5;border-radius:8px;margin:4px 0 12px;color:#1e242e;background:#fff';
    var bt='width:100%;margin-top:10px;padding:13px;font-size:16px;border-radius:10px;cursor:pointer;box-sizing:border-box;text-align:center;text-decoration:none;display:block;';
    ov.innerHTML='<div style="background:#fff;color:#1e242e;max-width:400px;width:100%;border-radius:14px;padding:22px;box-shadow:0 20px 50px rgba(0,0,0,.4);max-height:92vh;overflow:auto">'+
      '<h2 style="margin:0 0 6px;font-size:20px;color:#0c1f3d">Compartir con tus datos</h2>'+
      '<p style="margin:0 0 14px;font-size:15px;line-height:1.45;color:#2b3442">Escribe tu nombre y tu WhatsApp. Tu cliente verá esta herramienta con tus datos de contacto.</p>'+
      '<label style="font-size:14px;font-weight:600;color:#0c1f3d">Tu nombre</label><input id="maN" type="text" autocomplete="name" maxlength="40" style="'+st+'">'+
      '<label style="font-size:14px;font-weight:600;color:#0c1f3d">Tu WhatsApp (10 dígitos)</label><input id="maW" type="tel" inputmode="tel" autocomplete="tel" maxlength="18" placeholder="33 1234 5678" style="'+st+'">'+
      '<p id="maE" hidden style="margin:-4px 0 10px;font-size:14px;color:#b3261e;font-weight:600"></p>'+
      '<button type="button" id="maGen" style="'+bt+'border:0;background:#c9a24b;color:#0c1f3d;font-weight:700">Crear mi liga</button>'+
      '<div id="maOut" hidden><input id="maL" type="text" readonly style="'+st+';margin-top:14px">'+
      '<a id="maWa" target="_blank" rel="noopener" style="'+bt+'background:#1f8f4e;color:#fff;font-weight:700">Compartir por WhatsApp</a>'+
      '<button type="button" id="maCp" style="'+bt+'border:1.5px solid #0c1f3d;background:#fff;color:#0c1f3d">Copiar liga</button>'+
      '<p id="maOk" hidden style="margin:8px 0 0;font-size:14px;color:#1f6f3d;font-weight:600">Liga copiada.</p></div>'+
      '<button type="button" id="maX" style="'+bt+'border:0;background:none;color:#4a5565;font-size:14px;text-decoration:underline">Cerrar</button></div>';
    document.body.appendChild(ov); document.body.style.overflow='hidden';
    var n=ov.querySelector('#maN'), w=ov.querySelector('#maW'), e=ov.querySelector('#maE');
    n.value=g.n; w.value=g.w; (g.n?w:n).focus();
    function cerrar(){ document.removeEventListener('keydown',key); ov.remove(); document.body.style.overflow=''; if(prev&&prev.focus) prev.focus(); }
    function key(ev){ if(ev.key==='Escape') cerrar(); }
    document.addEventListener('keydown',key);
    ov.querySelector('#maX').onclick=cerrar; ov.addEventListener('click',function(ev){ if(ev.target===ov) cerrar(); });
    function gen(){
      var nn=cleanName(n.value), ww=cleanPhone(w.value); e.hidden=true;
      if(!nn){ e.textContent='Escribe tu nombre.'; e.hidden=false; n.focus(); return; }
      if(!ww){ e.textContent='Escribe tu WhatsApp con 10 dígitos, por ejemplo 33 1234 5678.'; e.hidden=false; w.focus(); return; }
      try{ localStorage.setItem('uno_asesor',JSON.stringify({n:nn,w:w.value})); }catch(x){}
      var link=location.origin+location.pathname+'?a='+encodeURIComponent(nn)+'&w='+ww.slice(2);
      ov.querySelector('#maL').value=link;
      var titulo=(document.querySelector('h1')||{}).textContent||document.title;
      ov.querySelector('#maWa').href='https://wa.me/?text='+encodeURIComponent('Te comparto esta herramienta: '+titulo.replace(/\s+/g,' ').trim()+'. '+link);
      ov.querySelector('#maOut').hidden=false;
      try{ if(window.gtag) gtag('event','share_tool',{page:location.pathname}); }catch(x){}
    }
    ov.querySelector('#maGen').onclick=gen;
    [n,w].forEach(function(i){ i.addEventListener('keydown',function(ev){ if(ev.key==='Enter'){ ev.preventDefault(); gen(); } }); });
    ov.querySelector('#maCp').onclick=function(){
      var L=ov.querySelector('#maL'), ok=ov.querySelector('#maOk');
      function done(){ ok.hidden=false; }
      if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(L.value).then(done,function(){ L.select(); try{document.execCommand('copy');}catch(x){} done(); });
      else{ L.select(); try{document.execCommand('copy');}catch(x){} done(); }
    };
  }
  function boton(){
    if(document.querySelector('[data-open-share],#shareBtn')) return; // la página ya trae su propio botón de compartir
    var b=document.createElement('button'); b.type='button'; b.id='maFab';
    b.textContent='📤 Compartir con mis datos';
    b.style.cssText='position:fixed;left:16px;bottom:84px;z-index:9990;padding:11px 16px;font-size:15px;font-weight:700;border-radius:999px;border:2px solid #c9a24b;background:#0c1f3d;color:#fff;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
    b.addEventListener('click',abrir);
    var st=document.createElement('style'); st.textContent='@media print{#maFab{display:none!important}}'; document.head.appendChild(st);
    document.body.appendChild(b);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boton); else boton();
})();
