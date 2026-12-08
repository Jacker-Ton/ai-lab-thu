/* SPAI AI Lab — phần dùng chung: sơ đồ Mermaid, sơ đồ thông minh, sao chép, trắc nghiệm, phân trang */
(function(){
  "use strict";
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

  /* 1. Sơ đồ Mermaid theo màu SPAI */
  function initMermaid(){
    if(!window.mermaid) return Promise.resolve();
    mermaid.initialize({startOnLoad:false,securityLevel:"loose",theme:"base",fontFamily:"Be Vietnam Pro, Segoe UI, Arial, sans-serif",
      themeVariables:{darkMode:true,background:"#0A1426",primaryColor:"#13284D",primaryTextColor:"#F1F4FA",primaryBorderColor:"#6AF7E8",
        secondaryColor:"#2A2410",secondaryTextColor:"#F1F4FA",secondaryBorderColor:"#FFD45C",tertiaryColor:"#0F1F3A",tertiaryTextColor:"#F1F4FA",
        lineColor:"#8FA3C7",textColor:"#F1F4FA",mainBkg:"#13284D",nodeBorder:"#6AF7E8",clusterBkg:"#0C1A33",clusterBorder:"#2E4470",
        edgeLabelBackground:"#0A1426",titleColor:"#FFD45C",actorBkg:"#13284D",actorBorder:"#6AF7E8",actorTextColor:"#F1F4FA",signalColor:"#C9D6F0",signalTextColor:"#F1F4FA",
        noteBkgColor:"#2A2410",noteTextColor:"#FFE9A8",noteBorderColor:"#FFD45C",labelBoxBkgColor:"#13284D",labelTextColor:"#F1F4FA",
        quadrant1Fill:"#12304A",quadrant2Fill:"#1A2A44",quadrant3Fill:"#0F1F3A",quadrant4Fill:"#1C2A3A",quadrantPointFill:"#FFD45C",quadrantTitleFill:"#FFD45C",quadrantPointTextFill:"#F1F4FA",quadrantXAxisTextFill:"#C9D6F0",quadrantYAxisTextFill:"#C9D6F0",quadrantInternalBorderStrokeFill:"#2E4470",quadrantExternalBorderStrokeFill:"#2E4470",
        cScale0:"#1F5F8B",cScale1:"#2E7D6B",cScale2:"#8A6D1F",cScale3:"#6B3F8A",cScale4:"#8A3F4F",cScale5:"#3F6B8A",cScale6:"#4F8A3F",cScale7:"#8A5A3F",
        pie1:"#6AF7E8",pie2:"#FFD45C",pie3:"#FF8A7A",pie4:"#B9A4FF",pie5:"#7BE495",pie6:"#5AA9FF",pieStrokeColor:"#070E1C",pieTitleTextColor:"#FFD45C",pieLegendTextColor:"#F1F4FA",pieSectionTextColor:"#071225",
        xyChart:{backgroundColor:"#0A1426",titleColor:"#FFD45C",xAxisLabelColor:"#C9D6F0",yAxisLabelColor:"#C9D6F0",xAxisTitleColor:"#C9D6F0",yAxisTitleColor:"#C9D6F0",xAxisLineColor:"#2E4470",yAxisLineColor:"#2E4470",xAxisTickColor:"#2E4470",yAxisTickColor:"#2E4470",plotColorPalette:"#6AF7E8,#FFD45C,#FF8A7A,#B9A4FF,#7BE495"}
      },
      flowchart:{htmlLabels:true,curve:"basis",padding:12},mindmap:{padding:14},xyChart:{width:760,height:380}});
    var nodes=$$(".mermaid");
    return mermaid.run({nodes:nodes}).catch(function(e){console.error("Mermaid:",e)}).then(function(){fitAll();zoomBtns()});
  }

  /* 1b. Sơ đồ rộng: co vừa khung nhưng không nhỏ hơn 72% cỡ thật (giữ chữ đọc được), dư thì cuộn ngang */
  function fit(svg){
    var vb=(svg.getAttribute("viewBox")||"").split(/[ ,]+/).map(Number), box=svg.closest(".dia")||svg.parentNode;
    if(vb.length<4||!vb[2]) return;
    var cw=box.clientWidth-26, nat=vb[2], min=nat*0.72;
    svg.style.maxWidth="none"; svg.style.height="auto";
    svg.style.width=(nat<=cw?nat:Math.max(cw,min))+"px";
  }
  function fitAll(){$$(".dia .mermaid svg").forEach(fit)}
  window.SPAI_fit=fit;
  window.addEventListener("resize",function(){clearTimeout(fitAll.t);fitAll.t=setTimeout(fitAll,150)});
  /* 1c. Nút phóng to sơ đồ toàn màn hình */
  function zoomBtns(){
    $$(".dia").forEach(function(d){ if(!$(".mermaid svg",d)||$(".zoom",d)) return;
      var b=document.createElement("button");b.type="button";b.className="zoom";b.textContent="⤢ Phóng to";
      b.addEventListener("click",function(){var on=d.classList.toggle("full");b.textContent=on?"✕ Đóng":"⤢ Phóng to";document.body.style.overflow=on?"hidden":"";
        $$(".mermaid svg",d).forEach(function(s){if(on){var vb=s.getAttribute("viewBox").split(/[ ,]+/).map(Number);s.style.width=Math.max(vb[2]*1.15,Math.min(window.innerWidth-60,vb[2]*1.6))+"px"}else fit(s)})});
      d.insertBefore(b,d.firstChild)});
    document.addEventListener("keydown",function(e){if(e.key==="Escape")$$(".dia.full .zoom").forEach(function(b){b.click()})});
  }

  /* 2. Sơ đồ thông minh: bấm vào khối để xem giải thích */
  function smart(){
    $$(".dia.smart").forEach(function(box){
      var notes={}; try{notes=JSON.parse(box.getAttribute("data-notes")||"{}")}catch(e){}
      var out=$(".note",box); if(!out) return;
      var keys=Object.keys(notes);
      $$("g.node, g.mindmap-node, g[class*='node']",box).forEach(function(g){
        var id=(g.getAttribute("data-id")||g.id||"");
        var txt=(g.textContent||"").trim();
        var hit=null;
        keys.forEach(function(k){
          if(hit) return;
          if(id===k || new RegExp("(^|-)"+k+"-\\d+$").test(id)) hit=k;
        });
        if(!hit) keys.forEach(function(k){ if(!hit && txt && notes[k].t && txt.indexOf(notes[k].t)===0) hit=k; });
        if(!hit) return;
        g.style.cursor="pointer";
        g.addEventListener("click",function(ev){ev.stopPropagation();var n=notes[hit];out.innerHTML="<b>"+(n.t||hit)+":</b> "+n.d;
          $$(".sel-node",box).forEach(function(x){x.classList.remove("sel-node");x.style.filter=""});g.classList.add("sel-node");g.style.filter="drop-shadow(0 0 6px #FFD45C)";});
      });
    });
  }

  /* 3. Thẻ (tab) */
  function tabs(){
    $$(".tabs").forEach(function(t){
      var group=t.getAttribute("data-group");
      $$("button",t).forEach(function(b){b.addEventListener("click",function(){
        $$("button",t).forEach(function(x){x.classList.toggle("on",x===b)});
        $$('.tabpane[data-group="'+group+'"]').forEach(function(p){p.classList.toggle("on",p.getAttribute("data-tab")===b.getAttribute("data-tab"))});
      })});
    });
  }

  /* 4. Nút sao chép cho khối mã */
  function copyBtns(){
    $$(".code").forEach(function(c){
      var b=document.createElement("button");b.className="copy";b.type="button";b.textContent="Sao chép";
      b.addEventListener("click",function(){var t=$("pre",c).innerText;
        var done=function(){b.textContent="Đã chép ✓";setTimeout(function(){b.textContent="Sao chép"},1500)};
        if(navigator.clipboard) navigator.clipboard.writeText(t).then(done,function(){fallback(t);done()}); else {fallback(t);done()}});
      c.appendChild(b);
    });
  }
  function fallback(t){var a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();try{document.execCommand("copy")}catch(e){}a.remove()}
  window.SPAI_copy=function(t){if(navigator.clipboard) return navigator.clipboard.writeText(t).catch(function(){fallback(t)}); fallback(t)};

  /* 5. Trắc nghiệm nhanh */
  function quiz(){
    $$(".q").forEach(function(q){
      var right=+q.getAttribute("data-a");
      $$("button",q).forEach(function(b,i){b.addEventListener("click",function(){
        if(q.classList.contains("done")) return;
        q.classList.add("done");b.classList.add(i===right?"right":"wrong");$$("button",q)[right].classList.add("right");
        tally();
      })});
    });
  }
  function tally(){
    var all=$$(".q"),done=$$(".q.done"),ok=$$(".q.done button.right").filter(function(b){return !b.parentNode.querySelector(".wrong")}).length;
    var s=$("#quizScore"); if(s) s.textContent=done.length===all.length?("Kết quả: "+ok+"/"+all.length+" câu đúng"+(ok===all.length?" — xuất sắc!":ok>=all.length*0.7?" — đạt.":" — xem lại các khối sơ đồ phía trên rồi làm lại.")):("Đã làm "+done.length+"/"+all.length+" câu");
  }

  /* 6. Phân trang: danh sách hơn 10 mục → mỗi trang 10 mục */
  function paginate(list,per){
    per=per||10;
    var items=Array.prototype.slice.call(list.children); if(items.length<=per) return;
    var pages=Math.ceil(items.length/per),cur=1;
    var nav=document.createElement("div");nav.className="pager";
    list.parentNode.insertBefore(nav,list.nextSibling);
    function show(p){cur=Math.max(1,Math.min(pages,p));
      items.forEach(function(it,i){it.style.display=(i>=(cur-1)*per&&i<cur*per)?"":"none"});
      if(list.tagName==="OL") list.setAttribute("start",(cur-1)*per+1), list.style.counterReset="s "+((cur-1)*per);
      nav.innerHTML="";
      var mk=function(lbl,p,dis,on){var b=document.createElement("button");b.type="button";b.textContent=lbl;b.disabled=!!dis;if(on)b.className="on";b.addEventListener("click",function(){show(p)});nav.appendChild(b)};
      mk("‹ Trước",cur-1,cur===1);for(var i=1;i<=pages;i++) mk(String(i),i,false,i===cur);mk("Sau ›",cur+1,cur===pages);
      var s=document.createElement("span");s.className="hint";s.textContent="  Trang "+cur+"/"+pages+" · "+items.length+" mục";nav.appendChild(s);
    }
    show(1);
  }
  window.SPAI_paginate=paginate;

  /* 7. Mục lục bám cuộn + thanh tiến độ đọc */
  function tocSpy(){
    var links=$$(".toc a"); var bar=$(".prog");
    window.addEventListener("scroll",function(){
      var h=document.documentElement; if(bar) bar.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+"%";
      var cur=null; links.forEach(function(a){var s=document.getElementById(a.getAttribute("href").slice(1)); if(s&&s.getBoundingClientRect().top<120) cur=a});
      links.forEach(function(a){a.classList.toggle("on",a===cur)});
    },{passive:true});
  }

  /* Chạy toàn bộ phần tương tác. Trang bài bị khoá: chỉ chạy sau khi nội dung đã giải mã (cong.js gọi SPAI_init). */
  function run(){
    tabs();copyBtns();quiz();tally();tocSpy();
    $$(".paged").forEach(function(l){paginate(l,10)});
    initMermaid().then(function(){smart()});
    if(window.SPAI_LABS){$$("[data-lab]").forEach(function(el){var f=window.SPAI_LABS[el.getAttribute("data-lab")];if(f){try{f(el)}catch(e){el.innerHTML='<div class="warn">Lab lỗi: '+e.message+'</div>';console.error(e)}}})}
  }
  window.SPAI_init=run;
  document.addEventListener("DOMContentLoaded",function(){ if(!document.getElementById("khoa-bai")) run(); });
})();
