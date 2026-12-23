/* SPAI AI Lab — cổng đăng nhập học viên (BOSS duyệt 08/12/2026, phương án A + 9 mục (a))
 * - Học viên: Mã đăng ký (email xác nhận) + SĐT đã đăng ký → Apps Script kiểm tab "Đăng ký" (đã CK, còn hạn) → trả khoá gói.
 * - Khoá 5 buổi dùng khoá AI5. Học viên gói cũ vẫn xem bài gói cũ; gói cao xem được gói thấp (2M ⊃ P2P ⊃ BB). Quản trị viên: mật khẩu riêng → xem hết.
 * - Phiên giữ 7 ngày (không quá hạn học), không giới hạn thiết bị. Nội dung bài giải mã ngay trên trình duyệt (AES-GCM).
 */
(function(){
"use strict";
var CFG=window.SPAI_CONG||{}, KEY="spai-ailab-phien", HANG={BB:1,P2P:2,"2M":3};
var TEN_GOI={AI5:"Khoá AI Agent 5 buổi",BB:"BB · Basic Begin",P2P:"P2P · Project Practice Pro","2M":"2M · Master Mind"};
function $(s,r){return (r||document).querySelector(s)}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function b64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}

/* ---- Phiên đăng nhập ---- */
function docPhien(){try{var p=JSON.parse(localStorage.getItem(KEY)||"null");if(p&&p.hetHan>Date.now())return p;if(p)localStorage.removeItem(KEY);}catch(e){}return null}
function luuPhien(p){try{localStorage.setItem(KEY,JSON.stringify(p))}catch(e){}}
function dangXuat(){localStorage.removeItem(KEY);location.reload()}
function duocXem(p,goi){return !!(p&&p.cacGoi&&p.cacGoi.indexOf(goi)>=0)}
function ngayVN(ms){var d=new Date(ms);return ("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2)+"/"+d.getFullYear()}

/* ---- Gọi máy chủ ---- */
function goi(body){
  if(!CFG.api) return Promise.resolve({ok:false,error:"Trang chưa cấu hình máy chủ đăng nhập"});
  return fetch(CFG.api,{method:"POST",body:JSON.stringify(body)}).then(function(r){return r.json()})
    .catch(function(){return {ok:false,error:"Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại."}});
}

/* ---- Biểu mẫu đăng nhập (dùng chung cho khung khoá bài + hộp thoại) ---- */
function bieuMau(ghiChu){
  return '<form class="cong-form" autocomplete="off" novalidate>'+(ghiChu?'<p class="hint">'+ghiChu+'</p>':'')+
   '<div class="cong-hv"><label>Mã đăng ký <span class="hint">(trong email xác nhận, dạng SP…-1234)</span></label><input name="ma" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="SP261207203015-1234">'+
   '<label>Số điện thoại đã đăng ký</label><input name="sdt" inputmode="tel" autocomplete="off" placeholder="0912 345 678"></div>'+
   '<div class="cong-qt" hidden><label>Mật khẩu quản trị viên</label><input name="mk" type="password" autocomplete="off"></div>'+
   '<p class="cong-loi" role="alert"></p><button class="btn" type="submit">Đăng nhập</button> <a href="#" class="cong-doi hint">Quản trị viên?</a>'+
   '<p class="hint" style="margin-top:12px">Chưa có mã? <a href="https://ai-practical.acgentic.com/dang-ky/">Đăng ký khoá học</a>. Mã gửi qua email ngay khi chuyển khoản thành công.</p></form>';
}
function ganBieuMau(root,xong){
  var f=$(".cong-form",root),qt=false;if(!f)return;
  $(".cong-doi",f).addEventListener("click",function(e){e.preventDefault();qt=!qt;$(".cong-hv",f).hidden=qt;$(".cong-qt",f).hidden=!qt;this.textContent=qt?"Học viên?":"Quản trị viên?";$(".cong-loi",f).textContent=""});
  f.addEventListener("submit",function(e){
    e.preventDefault();var loi=$(".cong-loi",f),nut=$("button",f),body;
    if(qt){var mk=f.mk.value;if(!mk){loi.textContent="Nhập mật khẩu quản trị viên.";return}body={action:"lab_dangnhap",admin:mk};}
    else{var ma=f.ma.value.trim().toUpperCase().replace(/\s+/g,""),sdt=f.sdt.value.replace(/\D/g,"");
      if(!/^SP\d{12}-\d{4}$/.test(ma)){loi.textContent="Mã đăng ký chưa đúng dạng (ví dụ SP261207203015-1234).";return}
      if(!/^(0|84)\d{9,10}$/.test(sdt)){loi.textContent="Số điện thoại chưa đúng.";return}
      body={action:"lab_dangnhap",ma:ma,sdt:sdt};}
    nut.disabled=true;nut.textContent="Đang kiểm tra…";loi.textContent="";
    goi(body).then(function(r){
      nut.disabled=false;nut.textContent="Đăng nhập";
      if(!r||!r.ok){loi.textContent=(r&&r.error)||"Đăng nhập không thành công.";return}
      luuPhien({ten:r.ten,goi:r.goi,cacGoi:r.cacGoi,hetHan:r.hetHan,hanHoc:r.hanHoc,khoa:r.khoa,admin:!!r.admin,luc:Date.now()});
      xong&&xong();
    });
  });
}

/* ---- Hộp thoại đăng nhập từ thanh menu ---- */
function moHop(){
  var d=$("#cong-hop");
  if(!d){d=document.createElement("div");d.id="cong-hop";d.className="cong-hop";document.body.appendChild(d);
    d.addEventListener("click",function(e){if(e.target===d)dongHop()});}
  var p=docPhien();
  d.innerHTML='<div class="cong-the"><button class="cong-x" type="button" aria-label="Đóng">✕</button>'+(p?
    '<h3>Tài khoản</h3><p><b>'+esc(p.ten)+'</b><br>'+(p.admin?'Quản trị viên — xem toàn bộ bài học':esc(TEN_GOI[p.goi]||p.goi)+(p.cacGoi.length>1?' · xem được: '+esc(p.cacGoi.join(", ")):''))+'</p><p class="hint">Phiên đăng nhập đến '+ngayVN(p.hetHan)+(p.hanHoc?' · hạn học đến '+esc(p.hanHoc.split("-").reverse().join("/")):"")+'.</p><button class="btn ghost" type="button" id="cong-ra">Đăng xuất</button>'
    :'<h3>Đăng nhập học viên</h3>'+bieuMau())+'</div>';
  d.hidden=false;$(".cong-x",d).onclick=dongHop;
  if(p)$("#cong-ra",d).onclick=dangXuat; else ganBieuMau(d,function(){location.reload()});
}
function dongHop(){var d=$("#cong-hop");if(d)d.hidden=true}

/* ---- Thanh menu + trang lộ trình ---- */
function capNhatMenu(){
  var p=docPhien(),n=$("#cong-nut");
  if(n){n.textContent=p?("👤 "+(p.admin?"Quản trị":(p.ten||"Học viên").split(" ").pop())+" · "+(p.admin?"tất cả":p.goi==="AI5"?"5 buổi":p.goi)):"Đăng nhập";n.onclick=function(e){e.preventDefault();moHop()};}
  Array.prototype.forEach.call(document.querySelectorAll(".cong-mo"),function(a){a.onclick=function(e){e.preventDefault();moHop()}});
  var cu=$("#goi-cu");if(cu){cu.hidden=!(p&&!p.admin&&HANG[p.goi]);if(!cu.hidden)cu.open=true;}   // chỉ học viên đã mua gói cũ mới thấy bài gói cũ
  Array.prototype.forEach.call(document.querySelectorAll("li[data-goi]"),function(li){
    var g=li.getAttribute("data-goi"),ok=duocXem(p,li.getAttribute("data-khoa")||g);
    li.classList.toggle("mo",ok);if(!li.querySelector(".khoa-ic")){var s=document.createElement("small");s.className="khoa-ic";li.querySelector("a>span:last-child").appendChild(s)}
    li.querySelector(".khoa-ic").textContent=ok?"✓ Đã mở":g==="AI5"?"🔒 Dành cho học viên":"🔒 Cần đăng nhập gói "+g+(HANG[g]<3?" trở lên":"");
  });
}

/* ---- Trang bài: giải mã nội dung ---- */
function giaiMa(goi,ym,iv,ct,khoaB64){
  return crypto.subtle.importKey("raw",b64(khoaB64),{name:"AES-GCM"},false,["decrypt"])
   .then(function(k){return crypto.subtle.decrypt({name:"AES-GCM",iv:b64(iv)},k,b64(ct))})
   .then(function(buf){return JSON.parse(new TextDecoder().decode(buf))});
}
function khungKhoa(goiBai,tieuDe,noiDung,coForm){
  var o=$("#noi-dung");
  o.innerHTML='<section class="blk khoa"><div class="khoa-ic-to">🔒</div><h2>'+tieuDe+'</h2>'+noiDung+(coForm?bieuMau():"")+'</section>';
  if(coForm) ganBieuMau(o,moBai);
}
function moBai(){
  var tag=$("#khoa-bai");if(!tag)return;
  var g=JSON.parse(tag.textContent),p=docPhien(),ma=g.khoa||g.goi,moi=g.goi==="AI5";capNhatMenu();
  var ten=TEN_GOI[g.goi]||g.goi,len=HANG[g.goi]<3?" (hoặc gói cao hơn)":"";
  if(!p) return khungKhoa(g.goi,moi?"Bài này dành cho học viên khoá 5 buổi":"Buổi này dành cho học viên gói "+esc(ten)+len,'<p>Đăng nhập bằng <b>Mã đăng ký</b> trong email xác nhận và <b>số điện thoại</b> đã đăng ký. Mã chỉ mở được sau khi đã chuyển khoản học phí.</p>',true);
  if(!duocXem(p,ma)){
    if(moi){khungKhoa(g.goi,"Bài này thuộc khoá 5 buổi",'<p>Tài khoản <b>'+esc(p.ten)+'</b> đang học gói <b>'+esc(TEN_GOI[p.goi]||p.goi)+'</b>. Bài của gói này nằm ở <a href="'+CFG.up+'index.html#goi-cu">cuối trang lộ trình</a>.</p><p><a href="#" class="btn ghost" id="cong-khac">Đăng nhập mã khác</a></p>',false);}
    else     khungKhoa(g.goi,"Buổi này thuộc gói "+esc(ten),'<p>Tài khoản <b>'+esc(p.ten)+'</b> đang học gói <b>'+esc(TEN_GOI[p.goi]||p.goi)+'</b>, xem được các buổi của gói '+esc(p.cacGoi.join(", "))+'.</p><p><a href="#" class="btn ghost" id="cong-khac">Đăng nhập mã khác</a></p>',false);
    $("#cong-khac").onclick=function(e){e.preventDefault();localStorage.removeItem(KEY);moBai()};
    return;
  }
  var k=p.khoa&&p.khoa[ma]&&p.khoa[ma][g.ym];
  if(!k){
    // Vừa đăng nhập mà máy chủ vẫn không có khoá tháng của bài → bài chưa được mã hoá lại theo tháng mới, không bắt học viên đăng nhập vòng vòng
    if(p.luc&&Date.now()-p.luc<5*60e3) return khungKhoa(g.goi,"Bài đang chờ cập nhật khoá tháng mới",'<p>Tài khoản của bạn hợp lệ nhưng bài này đang dùng khoá bảo mật của tháng '+esc(g.ym)+'. Hệ thống tự cập nhật hằng ngày; nếu sau 1 ngày vẫn thấy thông báo này, nhắn giảng viên trong nhóm Zalo lớp.</p>',false);
    localStorage.removeItem(KEY);return khungKhoa(g.goi,"Vui lòng đăng nhập lại",'<p>Bài vừa được cập nhật khoá bảo mật định kỳ hằng tháng. Đăng nhập lại để tiếp tục học.</p>',true);}
  $("#noi-dung").innerHTML='<section class="blk khoa"><p class="hint">Đang mở bài…</p></section>';
  giaiMa(g.goi,g.ym,g.iv,g.ct,k).then(function(d){
    $("#noi-dung").innerHTML=d.html;var t=$("#toc-bai");if(t)t.innerHTML=d.toc;
    if(window.SPAI_napLab) window.SPAI_napLab(d.js);
    if(window.SPAI_init) window.SPAI_init();
    if(location.hash){var el=document.getElementById(location.hash.slice(1));if(el)el.scrollIntoView();}
  }).catch(function(){localStorage.removeItem(KEY);khungKhoa(g.goi,"Không mở được bài",'<p>Khoá trong phiên đăng nhập không khớp bài. Đăng nhập lại.</p>',true)});
}

document.addEventListener("DOMContentLoaded",function(){capNhatMenu();moBai();});
})();
