// The language bar of src/components/LangHint.tsx for the pages without React (/car,
// /flights): same texts, same memory of a closed bar. Runs in the browser because the
// page is cached and the same for everyone.
const COPY = {
  ar: ['فاستامور متوفر بالعربية', 'افتح بالعربية', 'إغلاق'],
  fr: ['Fastamor existe en français', 'Ouvrir en français', 'Fermer'],
  es: ['Fastamor está en español', 'Abrir en español', 'Cerrar'],
  de: ['Fastamor gibt es auf Deutsch', 'Auf Deutsch öffnen', 'Schließen'],
};
export const LANG_HINT = `<script>(function(){try{
var C=${JSON.stringify(COPY)},K='fa_lang_hint',H='fa_lang_chosen';
if(/^\\/(ar|fr|es|de)(\\/|$)/.test(location.pathname)){sessionStorage.setItem(H,'1');return}
if(localStorage.getItem(K)||sessionStorage.getItem(H))return;
var l='',n=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];
for(var i=0;i<n.length;i++){var s=n[i].slice(0,2).toLowerCase();if(s==='en')return;if(C[s]){l=s;break}}
var a=l&&document.querySelector('link[rel="alternate"][hreflang="'+l+'"]');if(!a)return;
var t=C[l],b=document.createElement('aside');b.lang=l;b.dir=l==='ar'?'rtl':'ltr';b.setAttribute('aria-label',t[0]);
b.style.cssText='display:flex;align-items:center;justify-content:center;gap:12px;background:#14204A;color:#fff;padding:6px 12px;font:14px/1.4 Cairo,sans-serif';
var x=document.createElement('span');x.textContent=t[0];
var g=document.createElement('a');g.href=new URL(a.href).pathname+location.search;g.hreflang=l;g.textContent=t[1];g.style.cssText='flex-shrink:0;background:#fff;color:#14204A;font-weight:700;padding:6px 12px;border-radius:99px;text-decoration:none';
var c=document.createElement('button');c.type='button';c.setAttribute('aria-label',t[2]);c.textContent='\\u2715';c.style.cssText='flex-shrink:0;background:none;border:0;color:#fff;font-size:16px;padding:8px 12px;cursor:pointer';
c.onclick=function(){b.remove();try{localStorage.setItem(K,'1')}catch(e){}};
b.append(x,g,c);document.body.prepend(b)}catch(e){}})()</script>`;
