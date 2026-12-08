/* SPAI AI Lab — lõi chạy lab: hàm dùng chung + nạp mã lab đã giải mã (mã từng lab nằm trong bài, đã mã hoá theo gói) */
(function(){
"use strict";
var L=window.SPAI_LABS={};
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function q(el,s){return el.querySelector(s)} function qa(el,s){return Array.prototype.slice.call(el.querySelectorAll(s))}
function store(k,v){try{if(v===undefined) return JSON.parse(localStorage.getItem("spai-lab-"+k)||"null"); localStorage.setItem("spai-lab-"+k,JSON.stringify(v))}catch(e){return null}}
function bar(label,val,max,txt){var p=Math.max(0,Math.min(100,max?val/max*100:0));return '<div class="barrow"><span>'+esc(label)+'</span><div class="track"><div class="fill" style="width:'+p.toFixed(1)+'%"></div></div><b>'+esc(txt!=null?txt:val)+'</b></div>'}
function noDau(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D")}
function money(n){return Math.round(n).toLocaleString("vi-VN")}
function renderMermaid(target,code){
  if(!window.mermaid){target.textContent=code;return}
  var id="m"+Math.random().toString(36).slice(2);
  mermaid.render(id,code).then(function(r){target.innerHTML='<div class="mermaid">'+r.svg+'</div>';var sv=target.querySelector("svg");if(sv&&window.SPAI_fit)SPAI_fit(sv)}).catch(function(e){target.innerHTML='<pre class="out mono">'+esc(code)+'</pre>'});
}

var GUIDE={};

function guideHtml(g,id){
  var h='<div class="card" style="margin:10px 0 14px"><h4>Cách làm (khoảng '+g.m+' phút)</h4><ol style="margin:0;padding-left:20px">'+g.s.map(function(x){return '<li style="margin:3px 0">'+x+'</li>'}).join("")+'</ol>';
  if(g.code) h+='<div class="code" style="margin-top:12px"><span class="lab">Khối lệnh — gõ từng dòng</span><pre>'+esc(g.code)+'</pre><button type="button" class="copy" data-gcopy="'+id+'">Sao chép</button></div>';
  if(g.note) h+='<p class="hint" style="margin:10px 0 0">Lưu ý: '+g.note+'</p>';
  return h+'</div>';
}
function bocGuide(k){var f=L[k];if(!f||!GUIDE[k]||f.__g)return;
  L[k]=function(el){f(el);var h3=el.querySelector(".labbox h3");if(!h3)return;var at=h3.nextElementSibling&&h3.nextElementSibling.classList.contains("hint")?h3.nextElementSibling:h3;
    at.insertAdjacentHTML("afterend",guideHtml(GUIDE[k],k));
    var b=el.querySelector('[data-gcopy="'+k+'"]');if(b)b.addEventListener("click",function(){SPAI_copy(GUIDE[k].code);b.textContent="Đã chép ✓";setTimeout(function(){b.textContent="Sao chép"},1500)});};L[k].__g=1;}
/* Nạp mã lab (chuỗi JS đã giải mã từ bài) — chạy trong phạm vi có sẵn các hàm dùng chung */
window.SPAI_napLab=function(code){
  (new Function("L","GUIDE","esc","q","qa","store","bar","noDau","money","renderMermaid",code))(L,GUIDE,esc,q,qa,store,bar,noDau,money,renderMermaid);
  Object.keys(L).forEach(bocGuide);
};
})();
