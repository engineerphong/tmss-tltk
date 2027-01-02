/* Giao diện điện thoại, dùng chung cho HOME, các màn con và file báo giá offline (off_web.py đặt window.LTK_OFF). Chỉ vẽ lại phần nhìn: dữ liệu, quyền và thao tác ghi vẫn gọi đúng hàm có sẵn của từng màn.
   Tự nhận máy: màn cảm ứng hoặc màn hình hẹp hơn 768px = điện thoại. Người dùng đổi bằng nút, máy nhớ lựa chọn (localStorage ltk-gd). */
(() => {
  const D = document, H = D.documentElement, $ = (s, g = D) => g.querySelector(s), $$ = (s, g = D) => [...g.querySelectorAll(s)];
  const OFF = window.LTK_OFF, LT = window.LTK || OFF || (() => { try { return parent.LTK; } catch (e) { return null; } })(); if (!LT) return;
  const HOME = !!window.LTK, E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), n2 = n => String(n).padStart(2, '0');
  const ve1 = (d, k = '') => `<svg class="ic ${k}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {
    letan: ve1('<path d="M4 17v-4l2-5h12l2 5v4zM4 13h16M7 17v2M17 17v2"/>'), baogia: ve1('<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>'), tiendo: ve1('<path d="M14.500 6.500a4 4 0 0 0-5 5L4 17l3 3 5.500-5.500a4 4 0 0 0 5-5L15 12l-3-3z"/>'), dongson: ve1('<path d="M4 4h13v5H4zM17 6h3v6h-8v3M10 15h4v6h-4z"/>'),
    phutung: ve1('<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>'), quantri: ve1('<path d="M4 6h10M18 6h2M4 12h3M11 12h9M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>'),
    pc: ve1('<path d="M3 5h18v11H3zM9 20h6M12 16v4"/>'), dt: ve1('<path d="M7 3h10v18H7zM11 18h2"/>'), tim: ve1('<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>'), in: ve1('<path d="M7 9V3h10v6M7 18H4V9h16v9h-3M7 14h10v7H7z"/>'), tao: ve1('<path d="M12 5v14M5 12h14"/>'), hop: ve1('<path d="M4 4h16v5H4zM5 9v11h14V9M10 13h4"/>'), gio: ve1('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'), xong: ve1('<path d="M5 12l5 5 9-10"/>'), tien: ve1('<path d="M3 6h18v12H3z"/><circle cx="12" cy="12" r="3"/>'), dung: ve1('<path d="M8 5v14M16 5v14"/>'), them: ve1('<path d="M5 12h.01M12 12h.01M19 12h.01"/>')
  };
  const may = () => matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) < 768 && screen.width < 768;
  const nghe = LT.mbNghe || (LT.mbNghe = new Set());
  let mb = false;
  /* nhớ lựa chọn, đổi class và khung nhìn. iPhone tự phóng to khi chạm ô chữ nhỏ hơn 16px: maximum-scale=1 chặn việc đó, vẫn phóng bằng 2 ngón được. Android thì không đặt vì sẽ khóa phóng to */
  const IOS = /iP(hone|od|ad)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, DT = 'width=device-width,initial-scale=1,viewport-fit=cover' + (IOS ? ',maximum-scale=1' : '');
  const batDau = vao => { const nho = () => { try { return localStorage.getItem('ltk-gd'); } catch (e) { return null; } }; LT.mb = (nho() || (may() ? 'mb' : 'pc')) === 'mb'; H.classList.toggle('mb', LT.mb);
    /* máy nhỏ chọn giao diện PC: thu cả màn rộng 1280 cho vừa điện thoại, dùng 2 ngón để phóng to. Màn đăng nhập giữ nguyên */
    const khungNhin = () => { const v = !vao() ? 'width=device-width,initial-scale=1' : LT.mb ? DT : may() ? 'width=1280' : 'width=device-width,initial-scale=1', m = $('meta[name=viewport]'); if (m.content !== v) m.content = v; };
    LT.doiGD = (b, nho = true) => { LT.mb = b; if (nho) try { localStorage.setItem('ltk-gd', b ? 'mb' : 'pc'); } catch (e) { } H.classList.toggle('mb', b); khungNhin(); nghe.forEach(f => { try { f(b); } catch (e) { nghe.delete(f); } }); }; return khungNhin; };
  const nutMB = () => { const b = D.createElement('button'); b.type = 'button'; b.className = 'b mbNut'; b.title = 'Chuyển sang giao diện điện thoại'; b.innerHTML = I.dt + 'Mobile'; b.onclick = () => LT.doiGD(true); return b; };

  /* ================= HOME: nhận máy, thanh trên, thanh tab dưới, nút chuyển ================= */
  if (HOME) {
    const TEN = { letan: 'Lễ tân', baogia: 'Báo giá', tiendo: 'SC chung', dongson: 'Đồng sơn', phutung: 'Phụ tùng', quantri: 'Quản trị' };
    const khungNhin = batDau(() => $('#app').style.display === 'flex');
    addEventListener('DOMContentLoaded', () => {
      const app = $('#app'), tabs = $('#tabs'), ai = $('#ai');
      LT.mbLogo = $('#thanh img').src;
      app.insertAdjacentHTML('beforeend', '<nav id="mbDuoi" class="mbx" aria-label="Chọn màn"></nav>');
      const nav = $('#mbDuoi');
      const ve = () => { const b = $$('button', tabs), on = b.find(x => x.classList.contains('on'));
        nav.innerHTML = b.map(x => `<button data-k="${x.dataset.k}" class="${x === on ? 'on' : ''}">${I[x.dataset.k] || ''}<span>${TEN[x.dataset.k] || E(x.textContent)}</span></button>`).join(''); nav.classList.toggle('mot', b.length < 2);
        LT.mbNav(); khungNhin(); };
      /* màn đang mở vuốt xuống thì cất hàng tab dưới, vuốt lên thì hiện lại */
      LT.mbNav = () => { const f = $('#khung iframe.on'); let c; try { c = f && f.contentWindow.mbCuon; } catch (e) { } app.classList.toggle('catnav', LT.mb && c === 'xuong'); };
      nav.onclick = e => { const b = e.target.closest('button'), t = b && $(`button[data-k="${b.dataset.k}"]`, tabs); if (t) t.click(); };
      new MutationObserver(ve).observe(tabs, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
      const veToi = () => { if (!LT.me || !ai.firstChild) return; if (!$('.mbNut', ai)) { const b = nutMB(); ai.insertBefore(b, $('#dmk', ai) || $('#thoat', ai)); } };
      new MutationObserver(veToi).observe(ai, { childList: true }); veToi(); ve(); // đăng nhập sẵn thì khung có thể đã vẽ xong trước đó
      LT.mbToi = () => { const m = LT.me, t = to(m.ten, `<div class="lb" style="font-size:13.5px">${E(LT.VAITRO[m.vaitro])} · ${E(LT.cn)}${LT.THU ? ' · chạy thử' : ''}</div><div class="dsl"><button data-a="pc">Chuyển sang giao diện máy tính</button>${$('#dmk') ? '<button data-a="dmk">Đổi mật khẩu</button>' : ''}<button data-a="thoat"><span class="d">Thoát</span></button></div>`);
        t.nd.onclick = e => { const a = (e.target.closest('button') || {}).dataset; if (!a) return; t.dong(); if (a.a === 'pc') LT.doiGD(false); else $('#' + a.a).click(); }; };
    });
  }

  /* ================= tờ trượt từ dưới lên ================= */
  function to(ten, html) {
    const n = D.createElement('div'); n.className = 'mbt'; n.innerHTML = `<div role="dialog" aria-label="${E(ten)}"><header><span>${E(ten)}</span><button aria-label="Đóng">×</button></header><div class="nd">${html || ''}</div></div>`; D.body.append(n);
    const t = { el: n, nd: $('.nd', n), huy: null, dong: ok => { if (!n.isConnected) return; n.remove(); if (ok !== true && t.huy) t.huy(); } };
    $('header button', n).onclick = () => t.dong(); n.addEventListener('click', e => { if (e.target === n) t.dong(); }); return t;
  }
  addEventListener('keydown', e => { if (e.key === 'Escape') { const t = $$('.mbt').pop(); if (t) { e.stopImmediatePropagation(); $('header button', t).click(); } } }, true);
  /* vuốt đầu tờ xuống để đóng */
  D.addEventListener('pointerdown', e => { const h = mb && !e.target.closest('button') && e.target.closest('.mhop>header,.mbt header'); if (!h) return; const o = h.parentNode, y0 = e.clientY; let d = 0;
    const di = v => { d = Math.max(0, v.clientY - y0); o.style.transform = `translateY(${d}px)`; }, het = () => { removeEventListener('pointermove', di); removeEventListener('pointerup', het); removeEventListener('pointercancel', het); o.style.transform = ''; if (d > 80) $('button', h).click(); };
    addEventListener('pointermove', di); addEventListener('pointerup', het); addEventListener('pointercancel', het); });
  /* vuốt ngang để đổi thẻ: f(+1 | -1) */
  function vuot(o, f) { let x, y; o.addEventListener('touchstart', e => { const t = e.touches[0]; x = e.touches.length > 1 || e.target.closest('.mbp,.hg,.mbt,.mnen,input,textarea,[contenteditable]') ? null : t.clientX; y = t.clientY; }, { passive: true });
    o.addEventListener('touchend', e => { if (x == null || !mb) return; const t = e.changedTouches[0], dx = t.clientX - x, dy = t.clientY - y; x = null; if (Math.abs(dx) > 70 && Math.abs(dx) > 2.2 * Math.abs(dy)) f(dx < 0 ? 1 : -1); }, { passive: true }); }

  /* ================= hộp chọn thay bàn phím ================= */
  const datO = (o, v) => { o.value = v; for (const s of ['input', 'change']) o.dispatchEvent(new Event(s, { bubbles: true })); };
  const nut = (a, k, on) => a.map(([v, t]) => `<button type="button" data-${k}="${E(v)}" class="${v === on ? 'on' : ''}">${t}</button>`).join('');
  const bienS = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

  /* biển số: bàn phím riêng + gợi ý. nguon() trả danh sách biển số; san = true thì hiện sẵn khi chưa gõ */
  function phimBien(o, nguon, san, ten) {
    let v = bienS(o.value), ds = [], moi = !!v; const t = to(ten || 'Biển số', '<div class="gt"></div><div class="gy"></div><div class="ph" style="grid-template-columns:repeat(5,1fr)">' + [...'1234567890'].map(c => `<button data-c="${c}">${c}</button>`).join('') + '</div><div class="ph" style="grid-template-columns:repeat(7,1fr)">' + [...'ABCDEFGHKLMNPRSTUVXYZ'].map(c => `<button data-c="${c}">${c}</button>`).join('') + '</div><div class="ph" style="grid-template-columns:1fr 1fr 2fr"><button class="phx phc" data-c="<">Xóa 1</button><button class="phc" data-c="0<">Xóa hết</button><button class="xg" style="margin:0" data-c="ok">Xong</button></div>');
    const xong = b => { t.dong(true); datO(o, b); }, g = $('.gt', t.nd), y = $('.gy', t.nd);
    const ve = () => { g.textContent = v || 'Chạm số và chữ bên dưới'; g.classList.toggle('tr', !v); let a = [];
      if (v.length >= (san ? 1 : 3)) { const p = [], q = []; for (const b of new Set(ds)) { const i = b.indexOf(v); if (i >= 0) (i ? q : p).push(b); } a = p.concat(q).slice(0, 12); } else if (san) a = [...new Set(ds)].slice(0, 40);
      y.innerHTML = a.map(b => { const i = v ? b.indexOf(v) : -1; return `<button data-b="${E(b)}">${i < 0 ? E(b) : E(b.slice(0, i)) + '<b>' + E(v) + '</b>' + E(b.slice(i + v.length))}</button>`; }).join('') || (san || v.length >= 3 ? '<span>Không có biển số nào trùng</span>' : '<span>Gõ 3 ký tự bất kỳ của biển số để có gợi ý</span>'); };
    t.nd.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.b) return xong(b.dataset.b); const c = b.dataset.c; if (c === 'ok') return xong(v); if (c === '<') v = v.slice(0, -1); else if (c === '0<') v = ''; else v = (moi ? '' : v) + c; moi = false; ve(); };
    Promise.resolve(nguon()).then(a => { ds = (a || []).map(bienS).filter(Boolean); ve(); }); ve();
  }
  /* số: km, tiền, giảm giá, số lượng, thuế, điện thoại */
  const SO = { km: ['Số Km', [], '000'], gia: ['Số tiền', [['0', '0']], '000'], giam: ['Giảm giá', [['0', 'Không'], ['5%', '5%'], ['10%', '10%'], ['15%', '15%'], ['20%', '20%'], ['30%', '30%'], ['50%', '50%'], ['100%', '100%']], '%'], sl: ['Số lượng', [['1', '1'], ['2', '2'], ['4', '4'], ['5', '5'], ['0.5', '0.5']], '.'], thue: ['Thuế (%)', [['0', '0%'], ['5', '5%'], ['8', '8%'], ['10', '10%']], '.'], sdt: ['Số điện thoại', [], ''] };
  function phimSo(o, k, ten) {
    const [t0, nh, them] = SO[k], dt = k === 'sdt'; let v = dt ? o.value.replace(/[^\d+]/g, '') : o.value.replace(/,/g, '').trim(), moi = true; if (v === '0') v = '';
    const P = [...'123456789', them === '000' ? '000' : k === 'sl' ? '-' : '', '0', them === '000' ? '' : them];
    const t = to(ten || t0, `<div class="gt"></div>${k === 'gia' ? `<div class="hg" style="margin-bottom:8px">${[-100000, -50000, 50000, 100000].map(x => `<button data-d="${x}">${x < 0 ? '−' : '+'}${Math.abs(x / 1000)}.000</button>`).join('')}<button data-v="0">Về 0</button></div>` : nh.length ? `<div class="hg" style="margin-bottom:8px">${nut(nh, 'v')}</div>` : ''}<div class="ph" style="grid-template-columns:repeat(3,1fr)">${P.map(c => c ? `<button data-c="${c}">${c}</button>` : '<span></span>').join('')}</div><div class="ph" style="grid-template-columns:1fr 1fr 2fr"><button class="phx phc" data-c="<">Xóa 1</button><button class="phc" data-c="0<">Xóa hết</button><button class="xg" style="margin:0" data-c="ok">Xong</button></div>`), g = $('.gt', t.nd);
    const dep = s => dt || /%/.test(s) ? s : s.replace(/^(-?\d+)/, m => (+m).toLocaleString('en-US')), ve = () => { g.textContent = dep(v) || (dt ? 'Chưa nhập' : '0'); g.classList.toggle('tr', !v); }, xong = s => { t.dong(true); datO(o, dt ? s : s || '0'); };
    t.nd.onclick = e => { const b = e.target.closest('button'); if (!b) return; const { c, d, v: q } = b.dataset; if (q != null) return xong(q); if (d) { v = String(Math.max(0, (parseFloat(v) || 0) + +d)); moi = false; return ve(); } if (c === 'ok') return xong(k === 'km' && !v ? '' : v);
      if (c === '<') v = moi && !v ? '' : v.slice(0, -1); else if (c === '0<') v = ''; else { if (moi) v = ''; if (c === '-') v = v.startsWith('-') ? v.slice(1) : '-' + v; else if (c === '%') v = v && !/%/.test(v) ? v + '%' : v; else if (c !== '.' || !v.includes('.')) v = (/%/.test(v) ? '' : v) + c; } moi = false; ve(); }; ve();
  }
  /* ngày giờ. vn: ô ghi dd/mm/yyyy [hh:mm]; còn lại là ô datetime-local / date */
  const THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], ngayV = d => `${n2(d.getDate())}/${n2(d.getMonth() + 1)}/${d.getFullYear()}`, gioV = d => `${n2(d.getHours())}:${n2(d.getMinutes())}`, isoV = d => `${d.getFullYear()}-${n2(d.getMonth() + 1)}-${n2(d.getDate())}`;
  const docV = s => { const m = /(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/.exec(s || ''); return m ? new Date(+m[3], m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)) : null; }, docI = s => { const m = /(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null; };
  const tuO = o => o ? o.type.startsWith('date') ? docI(o.value) : docV(o.value) : null;
  const cong = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k, d.getHours(), d.getMinutes());
  function moc(o) { // mốc để cộng nhanh: [tên, thời điểm]
    const r = { dkGX: ['tgToi', 'khách tới'], dkBD: ['tgToi', 'khách tới'], dkKT: ['dkBD', 'bắt đầu'] }[o.id]; if (r && tuO(D.getElementById(r[0]))) return [r[1], tuO(D.getElementById(r[0]))];
    const b = o.name === 'kt' ? o.form.bd : o.classList.contains('kt') ? $('.bd', o.closest('tr')) : null; return b && tuO(b) ? ['bắt đầu', tuO(b)] : ['bây giờ', null]; }
  function chonGio(o, ten) {
    const vn = o.type === 'text', g = vn ? o.dataset.dt === 'dt' : o.type === 'datetime-local', nay = new Date(LT.now()); let d = tuO(o), lich = !g, nam = false; if (!d) { d = new Date(nay); d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0); } let thg = new Date(d.getFullYear(), d.getMonth(), 1);
    const t = to(ten || 'Chọn giờ', ''), [mt, m0] = moc(o), xong = x => { const cu = o.value; t.dong(true); datO(o, vn ? ngayV(x) + (g ? ' ' + gioV(x) : '') : isoV(x) + (g ? 'T' + gioV(x) : '')); if (o.id === 'dkGX' && o.value !== cu && window.doiGX) window.doiGX(); };
    const ve = () => { const y = $('.hg.ng', t.nd), sl = y ? y.scrollLeft : null, k = Math.floor((d.getHours() * 60 + d.getMinutes()) / 5) * 5;
      t.nd.innerHTML = `<div class="gt" style="font-size:20px">${g ? gioV(d) + ' · ' : ''}${THU[d.getDay()]} ${ngayV(d)}</div>` + (g ? `<div class="lb">Tính từ lúc ${mt}</div><div class="hg">${m0 ? '' : '<button data-r="0">Bây giờ</button>'}${[[30, '30 phút'], [60, '1 giờ'], [90, '1 giờ 30'], [120, '2 giờ'], [180, '3 giờ'], [240, '4 giờ'], [480, '8 giờ']].map(([m, s]) => `<button data-r="${m}">+ ${s}</button>`).join('')}</div>` : o.id === 'hetBH' && docV($('#ngayGX').value) ? `<div class="lb">Tính từ Ngày g/x mới</div><div class="hg">${[1, 2, 3, 5].map(x => `<button data-y="${x}">+ ${x} năm</button>`).join('')}</div>` : '')
        + (g && !lich ? `<div class="lb">Ngày</div><div class="hg ng">${Array.from({ length: 15 }, (_, i) => cong(nay, i - 1)).map((x, i) => `<button data-n="${i - 1}" class="${isoV(x) === isoV(d) ? 'on' : ''}">${i === 1 ? 'Hôm nay' : i === 2 ? 'Ngày mai' : THU[x.getDay()] + ' ' + x.getDate() + '/' + (x.getMonth() + 1)}</button>`).join('')}<button data-l="1">Lịch…</button></div>` : lichHTML())
        + (g ? `<div class="lb">Giờ</div><div class="lg" style="grid-template-columns:repeat(5,1fr)">${Array.from({ length: 15 }, (_, i) => i + 6).map(h => `<button data-h="${h}" class="${h === d.getHours() ? 'on' : ''}">${h}</button>`).join('')}</div><div class="lb">Phút</div><div class="lg" style="grid-template-columns:repeat(6,1fr)">${Array.from({ length: 12 }, (_, i) => i * 5).map(m => `<button data-m="${m}" class="${m === k % 60 ? 'on' : ''}">${n2(m)}</button>`).join('')}</div><div style="position:sticky;bottom:calc(-12px - env(safe-area-inset-bottom,0px));background:#fff;padding:8px 0 12px"><button class="xg" data-ok="1">Chọn ${gioV(d)} · ${d.getDate()}/${d.getMonth() + 1}</button></div>` : '');
      const z = $('.hg.ng', t.nd); if (z) { const a = $('.on', z); z.scrollLeft = sl != null ? sl : a ? a.offsetLeft - 60 : 0; } };
    const lichHTML = () => { const y = thg.getFullYear(), m = thg.getMonth(); if (nam) return `<div class="td"><button class="g" data-nam="0">Chọn năm</button></div><div class="lg" style="grid-template-columns:repeat(4,1fr)">${Array.from({ length: 28 }, (_, i) => nay.getFullYear() - 21 + i).map(x => `<button data-nx="${x}" class="${x === y ? 'on' : ''}">${x}</button>`).join('')}</div>`;
      const l = (new Date(y, m, 1).getDay() + 6) % 7, c = new Date(y, m + 1, 0).getDate(); return `<div class="td"><button data-t="-1" aria-label="Tháng trước">‹</button><button class="g" data-nam="1">Tháng ${m + 1} / ${y} ▾</button><button data-t="1" aria-label="Tháng sau">›</button></div><div class="lg" style="grid-template-columns:repeat(7,1fr)">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(x => `<span class="nh">${x}</span>`).join('')}${'<span></span>'.repeat(l)}${Array.from({ length: c }, (_, i) => i + 1).map(x => `<button data-dd="${x}" class="${isoV(new Date(y, m, x)) === isoV(d) ? 'on' : ''}">${x}</button>`).join('')}</div>`; };
    t.nd.onclick = e => { const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
      if (s.ok) return xong(d); if (s.r != null) { const x = new Date((m0 || nay).getTime() + s.r * 6e4); x.setMinutes(Math.round(x.getMinutes() / 5) * 5, 0, 0); return xong(x); } if (s.y) { const x = docV($('#ngayGX').value); x.setFullYear(x.getFullYear() + +s.y); return xong(x); }
      if (s.n != null) { const x = cong(nay, +s.n); d.setFullYear(x.getFullYear(), x.getMonth(), x.getDate()); } if (s.l) lich = true; if (s.h) d.setHours(+s.h); if (s.m) d.setMinutes(+s.m); if (s.t) thg.setMonth(thg.getMonth() + +s.t); if (s.nam) nam = s.nam === '1'; if (s.nx) { thg.setFullYear(+s.nx); nam = false; }
      if (s.dd) { d.setFullYear(thg.getFullYear(), thg.getMonth(), +s.dd); if (!g) return xong(d); lich = false; } ve(); }; ve();
  }
  /* danh sách chọn 1 dòng từ thẻ select */
  function chonDS(o, ten) { const mot = x => x.disabled ? '' : `<button data-i="${x.index}"><span>${E(x.text || '(để trống)')}</span>${x.selected ? '<b>✓</b>' : ''}</button>`;
    const t = to(ten || 'Chọn', '<div class="dsl">' + [...o.children].map(c => c.tagName === 'OPTGROUP' ? `<h6>${E(c.label)}</h6>` + [...c.children].map(mot).join('') : mot(c)).join('') + '</div>');
    t.nd.onclick = e => { const b = e.target.closest('button'); if (!b) return; t.dong(true); o.selectedIndex = +b.dataset.i; for (const s of ['input', 'change']) o.dispatchEvent(new Event(s, { bubbles: true })); }; }
  /* mã công việc, phụ tùng, model: dùng đúng bộ gợi ý của màn Báo giá, hiện thành danh sách bấm. huy(): khi đóng mà không chọn */
  const LOC = { model: ['Chọn mã kiểu xe', ['VIOS', 'CAMRY', 'ALTIS', 'CROSS', 'INNOVA', 'FORTUNER', 'VELOZ', 'AVANZA', 'YARIS', 'RAIZE', 'WIGO', 'HILUX', 'HIACE', 'LAND CRUISER', 'PRADO', 'ALPHARD', 'RAV4', 'LEXUS']],
    job: ['Chọn công việc', ['BD', 'BD5K', 'BD10K', 'BD20K', 'BD40K', 'thay', 'phanh', 'dầu', 'lọc', 'bugi', 'lốp', 'cân', 'vệ sinh', 'sơn']], part: ['Chọn phụ tùng', ['lọc dầu', 'dầu máy', 'lọc gió', 'dầu phanh', 'nước làm mát', 'bố thắng', 'má phanh', 'đĩa phanh', 'bugi', 'ắc quy', 'gạt mưa', 'lốp', 'đèn', 'dây đai', 'giảm xóc', 'cản']] };
  function chonMa(o, k, huy) {
    const cu = o.value, [ten, nh] = LOC[k], t = to(ten, `<input class="tim" type="search" placeholder="Tìm theo mã hoặc tên" autocomplete="off"><div class="hg" style="margin-bottom:6px">${k === 'part' ? '' : '<button data-q="" class="on">Tất cả</button>'}${nh.map(x => `<button data-q="${E(x)}">${E(x)}</button>`).join('')}</div><div class="dsl"></div>`), q = $('.tim', t.nd), ds = $('.dsl', t.nd); let muc = [], chon = false;
    const tim = s => { o.value = s; o.dispatchEvent(new Event('input')); const ac = $('.ac'); muc = ac ? [...ac.children] : []; if (ac) ac.remove(); // thẻ gợi ý tách khỏi trang, hàm chọn gắn trên từng dòng vẫn chạy
      ds.innerHTML = muc.map((d, i) => `<button data-i="${i}">${[...d.children].map((c, j) => j ? `<small>${c.innerHTML}</small>` : `<b>${c.innerHTML}</b>`).join('')}</button>`).join('') || `<div class="lb" style="padding:14px 4px">${s.length < 2 && k === 'part' ? 'Chạm một nhóm ở trên, hoặc tìm theo mã, tên phụ tùng.' : 'Không có mục nào trùng.'}</div>`; };
    const on = b => $$('[data-q]', t.nd).forEach(x => x.classList.toggle('on', x === b)); let cho; q.oninput = () => { on(null); clearTimeout(cho); cho = setTimeout(() => tim(q.value), 180); };
    t.nd.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.q != null) { on(b); q.value = ''; return tim(b.dataset.q); } chon = true; t.dong(true); const a = muc[+b.dataset.i]; a.onmousedown({ preventDefault() {} }); };
    t.huy = () => { o.value = cu; if (huy) huy(); }; if (k === 'part') { tim(''); } else tim('');
  }
  const DVT = ['Cái', 'Bộ', 'Lít', 'Chai', 'Hộp', 'Tuýp', 'Kg', 'Gram'];
  function chonDV(o) { const t = to('Đơn vị tính', `<div class="mbch">${nut(DVT.map(x => [x, x]), 'v')}</div>`); $$('button', t.nd).forEach(b => b.onclick = () => { t.dong(true); datO(o, b.dataset.v); }); }

  /* ---------- ô nào mở hộp nào ---------- */
  let MAN = null;
  function loaiO(o) {
    if (o.closest('.mbt,dialog,#mbTren') || MAN === 'quantri' || HOME || MAN === 'phutung' && !o.closest('.mhop')) return null; const id = o.id, n = o.name, k = o.dataset.k;
    if (o.tagName === 'SELECT') return o.classList.contains('an') ? null : 'sel';
    if (/^date/.test(o.type) || o.dataset.dt) return 'gio';
    if (['q', 'bienSo', 'lsQ', 'archQ'].includes(id) || n === 'bs') return 'bien';
    if (n === 'sdt' || ['dienThoai', 'dtMX', 'sdtTD', 'cvdvPhone'].includes(id)) return 'sdt';
    if (id === 'soKM') return 'km'; if (id === 'ban') return 'sl';
    if (MAN === 'baogia') { if (id === 'model') return 'model'; if (k === 'code') return o.closest('#bPart') ? 'part' : o.closest('#bJob,#bSon') ? 'job' : null; if (['tG', 'tH', 'tK'].includes(id)) return 'gia'; if (o.closest('#tPart,#tJob,#tSon')) return { price: 'gia', disc: 'giam', qty: 'sl', tax: 'thue', unit: 'dv' }[k] || null; }
    return null;
  }
  const tenO = o => { const td = o.closest('td'); if (td && td.dataset.n) return td.dataset.n; if (td && td.closest('#fm')) return ({ kh: 'Khoang', to: 'Tổ nhóm', bd: 'Bắt đầu (kế hoạch)', kt: 'Kết thúc (kế hoạch)' })[[...o.classList].find(c => ['kh', 'to', 'bd', 'kt'].includes(c))]; const a = o.closest('label') || (o.previousElementSibling || (o.parentNode.previousElementSibling || {})); return a && /^(LABEL|H4|SPAN)$/.test(a.tagName || '') ? a.textContent.replace(/[:*]/g, '').trim() : ''; };
  const TRUOC = {}; // mỗi màn khai nguồn gợi ý biển số: id hoặc name → [hàm, hiện sẵn]
  function moO(o) { const k = o.dataset.mbo, t = tenO(o); if (D.activeElement && D.activeElement !== D.body) D.activeElement.blur();
    if (k === 'sel') return chonDS(o, o.id === 'chonXe' ? 'Công việc dang dở' : t); if (k === 'gio') return chonGio(o, t); if (k === 'bien') { const s = (o.form && TRUOC[o.form.id + '.' + o.name]) || TRUOC[o.id || o.name] || [() => LT.bien()]; return phimBien(o, s[0], s[1], t); }
    if (k === 'dv') return chonDV(o); if (LOC[k]) return chonMa(o, k); return phimSo(o, k, t); }
  function danhDau() { if (!mb) return; $$('input,select').forEach(o => { const k = loaiO(o); if (k) { if (o.dataset.mbo !== k) o.dataset.mbo = k; if (!o.classList.contains('mbo')) { o.classList.add('mbo'); if (o.tagName === 'INPUT') o.inputMode = 'none'; } } else if (o.classList.contains('mbo')) { o.classList.remove('mbo'); delete o.dataset.mbo; } }); }
  D.addEventListener('click', e => { if (!mb || e.target.closest('.mbt')) return; const { clientX: x, clientY: y, target: g } = e;
    let o = $$('.mbo').find(i => { if (i.disabled || !g.contains(i)) return false; const r = i.getBoundingClientRect(); return r.width && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
    if (!o && g.tagName === 'LABEL') { const s = g.nextElementSibling; o = s && (s.matches('.mbo') ? s : s.matches('.model-wrap') ? $('.mbo', s) : null); if (o && o.disabled) o = null; }
    if (!o || o.classList.contains('khoa') || o.readOnly) return; e.preventDefault(); e.stopPropagation(); moO(o); }, true);

  /* ================= hộp có sẵn của web (hop trong man.js) thành tờ trượt ================= */
  function thanhNut(s) { if (s.classList.contains('an') || s.options.length > 16) return; const c = D.createElement('div'); c.className = 'mbch mbx'; c.style.display = 'flex'; s.after(c); s.classList.add('an'); let cu;
    const ve = () => { const k = s.value + '|' + s.disabled + '|' + s.options.length; if (k === cu) return; cu = k; c.innerHTML = [...s.options].map(x => `<button type="button" data-v="${E(x.value)}" aria-pressed="${x.selected}" ${s.disabled ? 'disabled' : ''}>${E(x.text.replace(/^— | —$/g, ''))}</button>`).join(''); };
    c.onclick = e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); datO(s, b.dataset.v); ve(); }; ve(); const h = setInterval(() => s.isConnected ? ve() : clearInterval(h), 200); }
  function nangHop(n) {
    /* phiếu xem trước: thu vừa bề ngang màn, chạm để phóng to cỡ thật */
    const xe = $('.xem', n), to0 = xe && xe.firstElementChild; if (to0) { const z = () => (xe.clientWidth - 12) / 816; to0.style.zoom = z(); xe.onclick = () => { to0.style.zoom = to0.style.zoom == 1 ? z() : 1; }; }
    $$('select.i', n).forEach(s => { if (!s.closest('table')) thanhNut(s); }); danhDau();
    const v = $('#vao', n), r = $('#ra', n); if (v && r) { const t = D.createElement('div'); t.className = 'mbs mbx'; t.style.cssText = 'display:flex;margin-bottom:12px'; t.innerHTML = '<button type="button" aria-selected="true">Xe vào</button><button type="button" aria-selected="false">Xe ra</button>'; n.querySelector('.hai').before(t); const b = $$('button', t), ch = i => { v.hidden = i === 1; r.hidden = i === 0; b.forEach((x, j) => x.setAttribute('aria-selected', i === j)); };
      b.forEach((x, i) => x.onclick = () => ch(i)); queueMicrotask(() => { if (r.hidden) t.remove(); else ch(0); }); }
    const f = $('form', n), bs = f && f.bs; if (bs && !bs.value) setTimeout(() => { if (bs.isConnected && !bs.value) moO(bs); }, 60);
    const fm = $('#fm', n); if (fm) { $$('details.kv', fm).forEach(d => d.open = true); fm.addEventListener('click', e => { const c = e.target.closest('.cdm'); if (c && mb) { const o = $('.co', c.closest('tr')); if (!o.disabled) o.click(); } }); }
  }
  if (typeof window.hop === 'function') { const goc = window.hop; window.hop = function (...a) { const n = goc.apply(this, a); if (mb) nangHop(n); return n; }; }

  /* ================= vẽ màn ================= */
  const KH = D.createElement('div'); KH.id = 'mbMan'; KH.className = 'mbx mbm'; let htmlCu = '';
  function thay(h) { if (h === htmlCu) return; htmlCu = h; const s = $$('.mbp', KH).map(x => x.scrollLeft); KH.innerHTML = h; $$('.mbp', KH).forEach((x, i) => { if (s[i]) x.scrollLeft = s[i]; }); }
  const the = (a, k, on) => `<div class="mbs" role="tablist">${a.map(([v, t, n]) => `<button role="tab" data-${k}="${v}" aria-selected="${v === on}">${t}${n != null ? `<small>${n}</small>` : ''}</button>`).join('')}</div>`;
  const vien = (a, k, on) => `<div class="mbp">${a.map(([v, t, n, m]) => `<button data-${k}="${E(v)}" aria-pressed="${v === on}">${m ? `<i style="background:${m}"></i>` : ''}${t}${n != null ? ` <b>${n}</b>` : ''}</button>`).join('')}</div>`;
  const gim = h => `<div class="mbg">${h}</div>`; // hàng duy nhất được ghim ở mép trên khi vuốt xuống
  const trong = s => `<div class="mbtr">${s}</div>`, ke = (a, v, b) => { const i = a.indexOf(v) + b; return i < 0 || i >= a.length ? v : a[i]; };

  const timQ = f => { const o = D.createElement('input'); o.onchange = () => f(bienS(o.value)); phimBien(o, ...TRUOC.q, 'Tìm biển số'); };

  /* ---------- Dashboard lễ tân ---------- */
  function manLeTan() {
    let t = CV ? 'ban' : 'cho', lc = '', lb = CV ? me.ban : 0, q = '';
    TRUOC.q = [() => Object.values(XE).filter(x => !['ra', 'huy'].includes(x.tt)).map(x => x.bs), true]; TRUOC['vao.bs'] = [async () => t === 'hen' || CV ? [...ds(x => x.tt === 'hen' && x.ngay === homnay()).map(e => e[1].bs), ...await L.bien()] : L.bien()]; TRUOC['ra.bs'] = [() => ds(x => x.vao && !['ra', 'huy', 'hen'].includes(x.tt)).map(e => e[1].bs), true];
    const card = ([id, x]) => { const hen = x.tt === 'hen', l = lau(x), duoc = LT0 && x.ban || CV && (!x.ban || x.ban === me.ban), m = l ? '#EB0A1E' : { dangtiep: '#00A65A', dungtiep: '#F08A00', hen: '#1F4FA3' }[x.tt] || '#8A94A8', s = l ? 'Chờ lâu' : { dangtiep: 'Đang tiếp nhận', dungtiep: 'Dừng tiếp nhận', hen: 'Khách hẹn' }[x.tt] || 'Đang chờ', v = [];
      if (keoDuoc(x) && LT0) v.push(`<button data-v="ban">${x.ban ? 'Đổi CVDV' : 'Chọn CVDV'}</button>`); if (hen && CV && keoDuoc(x)) v.push('<button class="chn" data-v="toi">Khách đã tới</button>');
      if (duoc && ['cho', 'dungtiep'].includes(x.tt)) v.push(`<button class="chn" data-v="nhan">${x.tt === 'dungtiep' ? 'Tiếp tục' : LT0 ? 'Tiếp nhận dùm' : 'Tiếp nhận'}</button>`); if (CV && x.tt === 'dangtiep' && x.ban === me.ban) v.push('<button class="chn" data-v="bg">Vào báo giá</button><button class="xa" data-v="tx">Tiếp nhận xong</button>');
      return `<div class="mbc" data-id="${id}"><div class="t"><span class="lo" style="background:${LOAI[x.cv][2]}">${LOAI[x.cv][0]}</span><b>${E(x.bs)}</b>${x.hen ? '<span class="H">H</span>' : ''}<span class="nhan cu" style="background:${m}">${s}</span></div><div class="p"><b>${E(x.kh || 'Chưa có tên khách')}</b><span>${hen ? 'Hẹn ' : 'Tới '}${gio(hen ? x.giohen : x.vao)}${hen && x.giohen > L.now() ? '' : ' · ' + phut(x) + ' phút'}</span>${x.so ? `<span>${E(x.so)}</span>` : ''}${x.ban ? `<span>CVDV ${E(CD.ban[x.ban - 1] || x.ban)}</span>` : ''}</div>${v.length ? `<div class="v">${v.join('')}</div>` : ''}</div>`; };
    const LT0 = me.vaitro === 'letan' || me.vaitro === 'master', locQ = a => q ? a.filter(e => e[1].bs.includes(q)) : a;
    function ve() {
      const cho = ds(x => x.tt === 'cho' && !x.ban), hen = ds(x => x.tt === 'hen' && x.ngay === homnay()), ban = ds(x => x.ban && ['cho', 'dangtiep', 'dungtiep'].includes(x.tt)), v = Object.values(XE);
      let h = gim(the([['cho', 'Khách chờ', cho.length], ['ban', 'CVDV', ban.length], ['hen', 'Hẹn', hen.length]], 't', t));
      if (q) h += `<div class="mbp"><button data-bo="1" aria-pressed="true">Biển số ${E(q)} ✕</button></div>`;
      else if (t === 'cho') h += vien([['', 'Tất cả', cho.length], ...Object.keys(LOAI).map(k => [k, LOAI[k][1], cho.filter(e => e[1].cv === k).length, LOAI[k][2]])], 'c', lc);
      else if (t === 'ban') h += vien([[0, 'Tất cả', ban.length], ...(CD.ban || []).map((n, i) => [i + 1, `${i + 1}. ${E(n)}`, ban.filter(e => e[1].ban === i + 1).length])].sort((a, b) => CV ? (b[0] === me.ban) - (a[0] === me.ban) : 0), 'b', lb);
      if (q) { const a = locQ(ds(x => !['ra', 'huy'].includes(x.tt))); h += a.map(card).join('') || trong('Không có xe này trên Dashboard.'); }
      else if (t === 'cho') { const a = cho.filter(e => !lc || e[1].cv === lc); h += `<div class="mbp">${[['Đã tiếp nhận', v.filter(x => x.tiepluc && (x.tt === 'xong' || x.tt === 'ra') && x.ngay === homnay()).length], ['Đang tiếp nhận', v.filter(x => x.tt === 'dangtiep').length], ['Dừng tiếp nhận', v.filter(x => x.tt === 'dungtiep').length], ['Chờ lâu', v.filter(lau).length]].map(([a, b], i) => `<div class="oso ${i === 3 && b ? 'do' : ''}"><b>${b}</b>${a}</div>`).join('')}</div>` + (a.map(card).join('') || trong('Không có khách chờ phân CVDV.')); }
      else if (t === 'hen') h += (hen.map(card).join('') || trong('Hôm nay chưa có khách hẹn.')) + '<div class="mbc" data-ds="1" style="text-align:center;color:#0B2E6F;font-weight:700">Danh sách khách hẹn từ hôm nay</div>';
      else h += (CD.ban || []).map((n, i) => [i + 1, n]).filter(([b]) => lb ? b === lb : ban.some(e => e[1].ban === b)).map(([b, n]) => { const a = ban.filter(e => e[1].ban === b); return `<div class="mbh"><span>${b}. ${E(n)}</span><small>${a.length} xe · hẹn ${hen.filter(e => e[1].ban === b).length}</small></div>` + (a.map(card).join('') || trong('Chưa có xe.')); }).join('') || trong('Chưa có xe nào ở bàn CVDV.');
      const th = !$('#them').hidden, tH = !$('#taoHen').hidden; h += `<div class="mbcta"><button class="gon" data-cta="tim" aria-label="Tìm biển số">${I.tim}</button>${tH ? '<button data-cta="hen">+ Tạo hẹn</button>' : ''}${th ? '<button class="chn" data-cta="them">+ Thêm xe</button>' : ''}</div>`; thay(h);
    }
    const chonBanMB = id => { const x = XE[id], so = b => ds(y => y.ban === b && ['cho', 'dangtiep', 'dungtiep'].includes(y.tt)).length, s = to(`${x.bs}: chọn CVDV`, `<div class="dsl">${(CD.ban || []).map((n, i) => `<button data-b="${i + 1}"><span><b>${i + 1}.</b> ${E(n)}${x.ban === i + 1 ? ' ✓' : ''}</span><span>${so(i + 1)} xe</span></button>`).join('')}${x.ban && x.tt !== 'hen' ? '<button data-b="0"><span class="d">Trả về danh sách chờ</span></button>' : ''}</div>`);
      s.nd.onclick = e => { const b = e.target.closest('button'); if (!b) return; s.dong(true); const k = +b.dataset.b || null, y = XE[id]; if (!thaDuoc(y, k)) return; if (y.tt === 'hen') henToi(id, k, `Khách ${y.bs} đã tới lúc ${gio(L.now())}, chờ ${CD.ban[k - 1]} tiếp nhận`); else dat(id, { ban: k }, k ? 'Đã phân xe cho ' + CD.ban[k - 1] : 'Đã trả về danh sách chờ'); }; };
    KH.onclick = e => { const b = e.target.closest('button,.mbc'); if (!b) return; const s = b.dataset, id = (b.closest('[data-id]') || { dataset: {} }).dataset.id;
      if (s.t) { t = s.t; ve(); scrollTo(0, 0); } else if (s.c != null) { lc = s.c; ve(); } else if (s.b != null) { lb = +s.b; ve(); } else if (s.bo) { q = ''; ve(); } else if (s.ds) moDS();
      else if (s.cta === 'them') $('#them').click(); else if (s.cta === 'hen') $('#taoHen').click(); else if (s.cta === 'tim') timQ(x => { q = x; ve(); });
      else if (s.v === 'nhan') nhan(id); else if (s.v === 'tx') tiepXong(id); else if (s.v === 'bg') L.mo('baogia', { xe: id }); else if (s.v === 'ban') chonBanMB(id); else if (s.v === 'toi') henToi(id, me.ban, 'Khách đã tới, chờ tiếp nhận'); else if (s.id) moXe(id); };
    vuot(KH, d => { t = ke(['cho', 'ban', 'hen'], t, d); ve(); }); return ve;
  }

  /* ---------- 2 bảng tiến độ: phần chung ---------- */
  const ngayKe = (t, k) => { const d = new Date(t); d.setDate(d.getDate() + k); return d.getTime(); };
  const hangNgay = n => { const k = Math.round((n - dau(L.now())) / 864e5), d = new Date(n); return `<div class="mbn"><button data-n="-1" aria-label="Ngày trước">‹</button><button class="g" data-n="lich">${k === 0 ? 'Hôm nay · ' : k === 1 ? 'Ngày mai · ' : k === -1 ? 'Hôm qua · ' : ''}${THU[d.getDay()]} ${ngay(n)}</button><button data-n="1" aria-label="Ngày sau">›</button><button data-n="tim" aria-label="Tìm biển số">${I.tim}</button><button data-n="them" aria-label="Thêm lựa chọn">${I.them}</button></div>`; };
  const chonNgay = (n, f) => { const o = D.createElement('input'); o.type = 'date'; o.value = isoD(n); o.onchange = () => { const d = docI(o.value); if (d) f(d.getTime()); }; chonGio(o, 'Chọn ngày'); };
  const datNgay = n => { $('#den').value = $('#tu').value = isoD(n); $('#tu').onchange(); };
  const vtri = (t, n) => Math.max(0, Math.min(100, (t - n - 7 * 36e5) / (13 * 36e5) * 100));
  const daiGio = (a, n) => { const v = L.now(); return `<div class="dai">${a.map(([x, y, m]) => `<i style="left:${vtri(x, n)}%;width:${Math.max(1.2, vtri(y, n) - vtri(x, n))}%;background:${m}"></i>`).join('')}${v > n && v < n + 864e5 ? `<u style="left:${vtri(v, n)}%"></u>` : ''}</div><div class="daig"><span>7g</span><span>10g</span><span>13g</span><span>16g</span><span>20g</span></div>`; };
  const trongNgay = (a, z, n) => z > n && a < n + 864e5;
  const themLua = () => { const t = to('Lựa chọn', `<div class="dsl"><button data-a="ht"><span>${$('#ht').checked ? 'Ẩn' : 'Hiện'} xe hoàn thành</span></button>${$('#xoaTD').hidden ? '' : '<button data-a="xoa"><span class="d">Xóa xe</span></button>'}</div>${$('#xem').hidden ? '' : `<div class="lb">${E($('#xem').textContent)}</div>`}`);
    t.nd.onclick = e => { const b = e.target.closest('button'); if (!b) return; t.dong(true); if (b.dataset.a === 'ht') { $('#ht').checked = !$('#ht').checked; $('#ht').onchange(); } else $('#xoaTD').click(); }; };

  /* ---------- Tiến độ sửa chữa chung ---------- */
  function manTienDo() {
    let t = 'kh', n = dau(L.now()), ls = '', q = ''; TRUOC.q = [() => Object.values(tat()).map(x => x.bs), true];
    const nh = x => `<span class="nhan" style="background:${MAU[tt(x)][1]}">${MAU[tt(x)][0]}</span>`;
    const dong = ([id, x]) => `<div class="dx" data-id="${id}"><span class="gi">${gio(bd(x))}<br>${gio(x.kttt || x.kt)}</span><span class="ma" style="--m:${LOAI[x.cv][2]}"><b>${E(x.bs)}${hieu(x)}</b><small>${LOAI[x.cv][1]}${x.cvdv ? ' · ' + E(x.cvdv) : ''}${x.gx ? ' · g/x ' + gio(x.gx) + (dau(x.gx) === n ? '' : ' ' + ngay(x.gx)) : ''}</small></span>${nh(x)}</div>`;
    const cardXe = ([id, x], dg) => { const laHen = x.tt === 'hen' && !tuDat(x), [m, s] = dg ? ['#EB0A1E', 'Dừng ngoài khoang'] : laHen ? ['#00A57C', 'Hẹn'] : tt(x) === 'tre' ? ['#EE1C25', 'Trễ g/x'] : ['#8A94A8', 'Chờ xếp']; return `<div class="mbc" data-id="${id}"><div class="t"><span class="lo" style="background:${LOAI[x.cv][2]}">${LOAI[x.cv][0]}</span><b>${E(x.bs)}</b>${hieu(x)}<span class="nhan cu" style="background:${m}">${s}</span></div><div class="p">${x.cvdv ? `<b>CVDV ${E(x.cvdv)}</b>` : ''}${x.toi ? `<span>${laHen ? 'Hẹn tới' : 'Tới'} ${gio(x.toi)} ${ngay(x.toi)}</span>` : ''}${x.gx ? `<span>g/x ${gio(x.gx)} ${ngay(x.gx)}</span>` : ''}${dg && x.lydo ? `<span>${E(x.lydo)}</span>` : ''}${x.ro || x.sh ? `<span>${E(x.ro || x.sh)}</span>` : ''}</div>${duoc(x) ? `<div class="v"><button class="chn" data-xep="${id}">Xếp vào khoang</button></div>` : ''}</div>`; };
    function ve() {
      const A = Object.entries(tat()), S = A.filter(([, x]) => x.k && trongNgay(bd(x), kt(x), n)), cho = A.filter(([, x]) => x.tt === 'cho' || x.tt === 'hen' && !x.k && x.toi >= n && x.toi < n + 864e5).sort((a, b) => (b[1].ut ? 1 : 0) - (a[1].ut ? 1 : 0) || (a[1].gx || a[1].toi || 0) - (b[1].gx || b[1].toi || 0)), dg = A.filter(e => e[1].tt === 'dungngoai');
      let h = hangNgay(n) + gim(the([['kh', 'Khoang', S.length], ['cho', 'Xe chờ', cho.length], ['dg', 'Xe dừng', dg.length]], 't', t));
      if (q) h += `<div class="mbp"><button data-bo="1" aria-pressed="true">Biển số ${E(q)} ✕</button></div>`; else if (t === 'kh') h += vien([['', 'Tất cả', S.length], ...Object.keys(MAU).map(k => [k, MAU[k][0], S.filter(e => tt(e[1]) === k).length, MAU[k][1]]).filter(a => a[2]), ['trong', 'Khoang trống']], 'l', ls);
      const biet = new Set((CD.khoang || []).map(k => k.ma)), kv = [...(CD.khoang || []), ...[...new Set(S.map(e => e[1].k))].filter(k => !biet.has(k)).map(ma => ({ ma, ktv: '(khoang đã gỡ)' }))].filter(k => !an.has(k.ma));
      if (q) h += A.filter(e => e[1].bs.includes(q)).map(e => e[1].k ? `<div class="mbc"><div class="mbh" style="margin:0"><span>${E(e[1].k)}</span><small>${ngay(bd(e[1]))}</small></div>${dong(e)}</div>` : cardXe(e, e[1].tt === 'dungngoai')).join('') || trong('Không có xe này trên bảng.');
      else if (t === 'cho') h += cho.map(e => cardXe(e)).join('') || trong('Không có xe chờ xếp khoang.');
      else if (t === 'dg') h += dg.map(e => cardXe(e, 1)).join('') || trong('Không có xe dừng ngoài khoang.');
      else h += kv.map(k => { const a = S.filter(e => e[1].k === k.ma).sort((a, b) => bd(a[1]) - bd(b[1])), b = ls && ls !== 'trong' ? a.filter(e => tt(e[1]) === ls) : a; if (ls === 'trong' ? a.length : ls && !b.length) return ''; const dl = a.filter(e => ['dangsua', 'dung'].includes(e[1].tt)).map(e => e[1].bs);
        return `<div class="mbc" style="cursor:default"><div class="t"><b style="font-size:14.5px;color:#0B2E6F">${E(k.ma)}</b><span class="kt">${E(k.ktv || '')}</span><span class="cu kd" style="color:${dl.length ? '#1F4FA3' : '#067647'}">${dl.length ? 'Đang: ' + dl.map(E).join(', ') : a.length ? '' : 'Trống'}</span>${SX || CV || HL ? `<button class="tron" data-vao="${E(k.ma)}" aria-label="${SX || CV ? 'Xếp xe vào khoang' : 'Thêm hẹn vào khoang'} ${E(k.ma)}">+</button>` : ''}</div>${daiGio(a.map(e => [bd(e[1]), kt(e[1]), MAU[tt(e[1])][1]]), n)}${b.map(dong).join('')}</div>`; }).join('') || trong((CD.khoang || []).length ? 'Không có khoang nào khớp bộ lọc.' : 'Chưa khai báo khoang. Quản trị nhập ở tab Quản trị, mục Cài đặt.');
      if (HL) h += '<div class="mbcta"><button class="chn" data-hen="1">+ Thêm hẹn</button></div>'; thay(h);
    }
    /* giờ trống sớm nhất của khoang trong ngày đang xem */
    const giTrong = (k, dai) => { const tr = t => Math.ceil(t / 3e5) * 3e5; let b = tr(n === dau(L.now()) ? Math.max(n + 8 * 36e5, L.now()) : n + 8 * 36e5); for (const x of Object.values(tat()).filter(x => x.k === k && x.tt !== 'xong' && kt(x) > b).sort((x, y) => bd(x) - bd(y))) { if (b + dai <= bd(x)) break; b = Math.max(b, tr(kt(x))); } return b; };
    const moXep = (id, k) => { const x = tat()[id]; if (!x) return; moXe(id); const f = $('.mhop form'); if (!f || !f.k || f.k.disabled) return; if (k) f.k.value = k; const dai = (x.dai || 60) * 6e4, dien = d => { const b = giTrong(f.k.value, d); f.bd.value = isoDT(b); f.kt.value = isoDT(b + d); }; dien(dai);
      const doan = () => tuGio(f.kt.value) - tuGio(f.bd.value); let d = doan(); f.k.addEventListener('change', () => dien(d)); f.kt.addEventListener('change', () => { if (doan() > 0) d = doan(); }); f.bd.addEventListener('change', () => { f.kt.value = isoDT(tuGio(f.bd.value) + d); }); };
    const kDau = () => (CD.khoang || [{}])[0].ma, henMoi = (k = kDau()) => moHen(CD, { bang: true, trung: trungMoi, k, bd: giTrong(k, 36e5) });
    const vaoKhoang = k => { const a = Object.entries(tat()).filter(([, x]) => !x.k && duoc(x) && (x.tt !== 'hen' || x.toi >= n && x.toi < n + 864e5)), s = to(`Xếp vào ${k}`, `<div class="dsl">${a.map(([id, x]) => `<button data-i="${id}"><span><b>${E(x.bs)}</b> · ${LOAI[x.cv][1]}</span><span>${x.tt === 'hen' ? 'Hẹn ' + gio(x.toi) : x.tt === 'dungngoai' ? 'Dừng' : x.gx ? 'g/x ' + gio(x.gx) : ''}</span>${x.cvdv ? `<small>CVDV ${E(x.cvdv)}</small>` : ''}</button>`).join('') || trong('Không có xe chờ nào được xếp.')}${HL ? '<button data-i="+"><b>+ Thêm hẹn mới vào khoang này</b></button>' : ''}</div>`);
      s.nd.onclick = e => { const b = e.target.closest('button'); if (!b) return; s.dong(true); b.dataset.i === '+' ? henMoi(k) : moXep(b.dataset.i, k); }; };
    KH.onclick = e => { const b = e.target.closest('button,[data-id]'); if (!b) return; const s = b.dataset, sang = x => { n = x; datNgay(n); ve(); };
      if (s.t) { t = s.t; ve(); scrollTo(0, 0); } else if (s.l != null) { ls = s.l; ve(); } else if (s.bo) { q = ''; ve(); } else if (s.n === 'lich') chonNgay(n, sang); else if (s.n === 'tim') timQ(x => { q = x; ve(); }); else if (s.n === 'them') themLua(); else if (s.n) sang(ngayKe(n, +s.n));
      else if (s.vao) SX || CV ? vaoKhoang(s.vao) : henMoi(s.vao); else if (s.xep) moXep(s.xep); else if (s.hen) henMoi(); else if (s.id) moXe(s.id); };
    vuot(KH, d => { t = ke(['kh', 'cho', 'dg'], t, d); ve(); }); return ve;
  }

  /* ---------- Tiến độ đồng sơn ---------- */
  function manDongSon() {
    let t = 'xe', n = dau(L.now()), lx = '', kn = 'to', q = ''; TRUOC.q = [() => tren().map(e => e[1].bs), true];
    const TT = { trong: '', kh: 'Kế hoạch', lam: 'Đang làm', dung: 'Dừng', ngoai: 'Dừng ngoài', xong: 'Xong' }, MS = { kh: '#00A57C', lam: '#3F6FC4', dung: '#7F7F7F', ngoai: '#7F7F7F', xong: '#008000' };
    const nhom = ([, x]) => x.tt === 'xong' ? 'xong' : ngoai(x) ? 'dung' : daLam(x) ? 'th' : 'cho', NH = { cho: ['Xe chờ', '#8A94A8'], th: ['Đang làm', '#3F6FC4'], dung: ['Dừng ngoài khoang', '#EB0A1E'], xong: ['Hoàn thành', '#008000'] };
    /* cấp độ chậm giao xe: cùng cách tính với cột phải của bản máy tính */
    const capDo = x => x.tt === 'hen' || !x.gx || x.tt === 'xong' ? 0 : treGX(x) ? 3 : cs(x).some(s => !s.kttt && s.kt > x.gx) ? 2 : cs(x).some(cham) ? 1 : 0, CAP = ['', 'Có công đoạn trễ', 'Kế hoạch quá giờ g/x', 'Đã quá giờ g/x'];
    const buoc = (c, k) => { const a = c.filter(s => goc(s.key) === k), s = a.find(s => st(s) !== 'xong') || a[a.length - 1]; return `<span class="${s ? 'co' : ''}" style="--m:${CDOAN[k][1]}">${CDOAN[k][0]}<small style="${s && cham(s) ? 'color:#EB0A1E;font-weight:700' : ''}">${s ? cham(s) ? 'Trễ' : TT[st(s)] : '—'}</small></span>`; };
    const card = e => { const [id, x] = e, g = nhom(e), cd = capDo(x), hen = x.tt === 'hen'; return `<div class="mbc" data-id="${id}"><div class="t"><b>${E(x.bs)}</b>${x.hen ? '<span class="H">H</span>' : ''}${x.ut ? '<span class="H s">*</span>' : ''}${x.kc ? '<span class="H">C</span>' : ''}<span class="nhan cu" style="background:${hen ? '#00A57C' : NH[g][1]}">${hen ? 'Hẹn' : NH[g][0]}</span></div><div class="p">${x.cvdv ? `<b>CVDV ${E(x.cvdv)}</b>` : ''}${x.gx ? `<span>g/x ${gio(x.gx)} ${ngay(x.gx)}</span>` : x.toi ? `<span>Hẹn tới ${gio(x.toi)} ${ngay(x.toi)}</span>` : ''}${x.ro || x.sh ? `<span>${E(x.ro || x.sh)}</span>` : ''}${cd ? `<b style="color:#EB0A1E;font-weight:700">${CAP[cd]}</b>` : ''}</div><div class="cdn">${KHOA.map(k => buoc(cs(x), k)).join('')}</div></div>`; };
    function ve() {
      const A = tren(), S = bangSo(), nay = A.filter(([, x]) => x.gx && x.tt !== 'hen' && dau(x.gx) === dau(L.now())), ch = A.filter(e => capDo(e[1]));
      let h = (t === 'to' ? hangNgay(n) : `<div class="mbn"><button class="g" data-n="tim" style="justify-content:flex-start;gap:8px;padding:0 14px;font-weight:500;color:#667085">${I.tim}Tìm biển số</button><button data-n="them" aria-label="Thêm lựa chọn">${I.them}</button></div>`) + the([['xe', 'Theo xe', A.length], ['to', 'Tổ · Khoang · KTV']], 't', t);
      h += gim(q ? `<div class="mbp"><button data-bo="1" aria-pressed="true">Biển số ${E(q)} ✕</button></div>` : t === 'to' ? vien([['to', 'Theo tổ nhóm'], ['khoang', 'Theo khoang'], ['ktv', 'Theo KTV']], 'kn', kn)
      : vien([['', 'Tất cả', A.length], ...Object.keys(NH).map(k => [k, NH[k][0], A.filter(e => nhom(e) === k).length, NH[k][1]]).filter(a => a[2] || a[0] !== 'xong'), ['nay', 'Giao hôm nay', nay.length, '#F4A93A'], ['cham', 'Có thể chậm', ch.length, '#EB0A1E']], 'l', lx)); const sx = (a, b) => capDo(b[1]) - capDo(a[1]) || (a[1].gx || a[1].toi || 9e15) - (b[1].gx || b[1].toi || 9e15);
      if (q) h += A.filter(e => e[1].bs.includes(q)).map(card).join('') || trong('Không có xe này trên bảng.');
      else if (t === 'xe') { if (!lx) h += `<div class="mbp">${Object.keys(S).map(k => `<button class="oso ${['cd', 'dung', 'gx'].includes(k) && S[k][1].length ? 'do' : ''}" data-so="${k}"><b>${S[k][1].length}</b>${k.startsWith('c_') ? 'Đang làm ' : ''}${S[k][0]}</button>`).join('')}</div>`;
        h += (lx === 'nay' ? nay : lx === 'cham' ? ch : lx ? A.filter(e => nhom(e) === lx) : A).slice().sort(sx).map(card).join('') || trong('Không có xe nào.'); }
      else { $('#kn').value = kn; h += hang().map(r => { const a = r.v.map(e => ({ ...e, a: e.s.bdtt || e.s.bd, z: e.s.bdtt ? ketTT(e.s) : e.s.kt })).filter(e => e.a && trongNgay(e.a, e.z, n)).sort((x, y) => x.a - y.a);
        return `<div class="mbc" style="cursor:default"><div class="t">${r.cd ? `<span class="lo" style="background:${CDOAN[r.cd][1]};text-shadow:0 0 2px rgba(0,0,0,.6)">${CDOAN[r.cd][0]}</span>` : ''}<b style="font-size:14.5px;color:#0B2E6F">${E(r.ma)}</b><span class="cu kd" style="color:#067647">${a.length ? '' : 'Trống'}</span></div>${daiGio(a.map(e => [e.a, e.z, CDOAN[goc(e.s.key)][1]]), n)}${a.map(e => `<div class="dx" data-id="${e.id}"><span class="gi">${gio(e.a)}<br>${gio(e.z)}</span><span class="ma" style="--m:${CDOAN[goc(e.s.key)][1]}"><b>${E(e.x.bs)}</b><small>${tenCD(e.s.key)}${kn !== 'ktv' && e.s.ktv.length ? ' · ' + E(e.s.ktv.join(', ')) : ''}${kn !== 'to' && e.s.to ? ' · ' + E(e.s.to) : ''}</small></span><span class="nhan" style="background:${cham(e.s) ? '#EE1C25' : MS[st(e.s)] || '#8A94A8'}">${cham(e.s) ? 'Trễ' : TT[st(e.s)]}</span></div>`).join('')}</div>`; }).join('') || trong(kn === 'ktv' ? 'Chưa có danh sách KTV Đồng sơn.' : 'Chưa có dữ liệu.'); }
      if (HL) h += '<div class="mbcta"><button class="chn" data-hen="1">+ Thêm hẹn</button></div>'; thay(h);
    }
    KH.onclick = e => { const b = e.target.closest('button,[data-id]'); if (!b) return; const s = b.dataset;
      if (s.t) { t = s.t; ve(); scrollTo(0, 0); } else if (s.l != null) { lx = s.l; ve(); } else if (s.kn) { kn = s.kn; ve(); } else if (s.bo) { q = ''; ve(); } else if (s.n === 'tim') timQ(x => { q = x; ve(); }); else if (s.n === 'lich') chonNgay(n, x => { n = x; ve(); }); else if (s.n === 'them') themLua(); else if (s.n) { n = ngayKe(n, +s.n); ve(); }
      else if (s.so) { const S = bangSo()[s.so], w = to(`${S[0]}: ${S[1].length} xe`, `<div class="dsl">${S[1].map(([id, x]) => `<button data-i="${id}"><b>${E(x.bs)}</b><span>${x.gx ? 'g/x ' + gio(x.gx) + ' ' + ngay(x.gx) : ''}</span>${x.cvdv ? `<small>CVDV ${E(x.cvdv)}</small>` : ''}</button>`).join('') || trong('Không có xe.')}</div>`); w.nd.onclick = v => { const b = v.target.closest('button'); if (b) { w.dong(true); moXe(b.dataset.i); } }; }
      else if (s.hen) $('#them').click(); else if (s.id) moXe(s.id); };
    vuot(KH, d => { t = ke(['xe', 'to'], t, d); ve(); }); return ve;
  }

  /* ---------- Báo giá ---------- */
  const COTBG = { job: [['stt'], ['ma'], ['ten'], ['c2', 'Đơn giá'], ['c2', 'Giảm giá'], ['c3 tien', 'Thành tiền', 9], ['c2', 'Thuế %'], ['c3', 'Ghi chú', 8], ['bo']], part: [['stt'], ['ma'], ['ten'], ['c3 sl', 'Số lượng'], ['c2', 'Đơn vị', 3], ['c3', 'Đơn giá'], ['c2', 'Giảm giá', 1], ['c3 tien', 'Thành tiền', 9], ['c2', 'Thuế %', 2], ['c3', 'Ghi chú', 8], ['bo']], ps: [['stt'], ['nd', 'Nội dung'], ['c3', 'Phát sinh'], ['c3', 'Làm sớm']] };
  function manBaoGia() {
    const page = $('.page'), id = s => D.getElementById(s), THE = ['xe', 'cv', 'pt', 'tong']; let t = 'xe', m = 'xe';
    for (const c of page.children) { if (c.id === 'h2Job') m = 'cv'; else if (c.tagName === 'H2' && /PHỤ TÙNG/.test(c.textContent)) m = 'pt'; else if (c.matches('.endblock')) m = 'tong'; c.dataset.mbm = c.id === 'alert' ? 'xe cv' : m; }
    for (const x of ['#tJob', '#tSon', '#tPart', 'table.ps']) { const b = $(x, page); if (b) b.classList.add('the'); }
    /* ô chính của khách và xe ở trên, ô ít dùng gom vào Thêm thông tin */
    const kv = $('.kv'), CHINH = ['bienSo', 'soKM', 'model', 'tenKH', 'dienThoai', 'tgToi', 'dkGX']; $$('label', kv).forEach(l => { const o = l.nextElementSibling, i = CHINH.indexOf(o.id || 'model'); for (const y of [l, o]) y.style.setProperty('--o', i < 0 ? 20 : i); if (i < 0) { l.classList.add('phu'); o.classList.add('phu'); } });
    const tdKh = $('.tdKh'); if (tdKh) tdKh.dataset.mbm = 'xe cv';
    kv.insertAdjacentHTML('afterend', '<button type="button" id="mbThem" class="mbx" data-mbm="xe">Thêm thông tin xe và khách ▾</button>'); id('mbThem').onclick = () => { id('mbThem').textContent = kv.classList.toggle('du') ? 'Thu gọn ▴' : 'Thêm thông tin xe và khách ▾'; };
    /* câu yêu cầu hay dùng: chạm để thêm, chạm lại để bỏ */
    const YC = ['Bảo dưỡng định kỳ', 'Kiểm tra tổng quát', 'Kiểm tra phanh', 'Kiểm tra gầm kêu', 'Kiểm tra máy lạnh', 'Kiểm tra đèn báo lỗi', 'Kiểm tra ắc quy', 'Cân chỉnh thước lái', 'Cân bằng động', 'Thay lốp', 'Sơn dặm', 'Làm theo bảo hiểm'], yc = id('yeuCau'), tach = () => yc.value.split(/\s*[,;\n]\s*/).filter(Boolean);
    $('.req').insertAdjacentHTML('beforeend', `<div class="mbp mbx" id="mbYC">${YC.map(x => `<button type="button" data-y="${x}">${x}</button>`).join('')}</div>`); const veYC = () => { const a = tach(); $$('#mbYC button').forEach(b => b.setAttribute('aria-pressed', a.includes(b.dataset.y))); };
    id('mbYC').onclick = e => { const y = e.target.dataset.y; if (!y) return; const a = tach(), i = a.indexOf(y); i < 0 ? a.push(y) : a.splice(i, 1); yc.value = a.join(', '); yc.dispatchEvent(new Event('input', { bubbles: true })); veYC(); }; yc.addEventListener('input', veYC);
    $('.bar').insertAdjacentHTML('afterend', '<div id="mbThanh" class="mbx mbg"></div>'); KH.className = 'mbx'; KH.innerHTML = '<div class="mbcta"><button id="mbTong"></button><button class="chn" id="mbLam">In · Lưu · Lịch sử</button></div>';
    const soDong = b => id(b) ? $$('tr:not(.empty)', id(b)).length : 0, ghiH = (o, h) => { if (o.dataset.h !== h) { o.dataset.h = h; o.innerHTML = h; } };
    const veThe = () => { ghiH(id('mbThanh'), the([['xe', 'Xe'], ['cv', 'Công việc', soDong('bJob') + soDong('bSon') || null], ['pt', 'Phụ tùng', soDong('bPart') || null], ['tong', 'Tổng tiền']], 't', t)); ghiH(id('mbTong'), `<small>Khách trả</small>${E(id('tE').textContent)} đ`); $$('[data-mbm]', page).forEach(c => c.classList.toggle('hien', c.dataset.mbm.split(' ').includes(t))); };
    const sang = k => { if (k === t) return; t = k; veThe(); scrollTo(0, 0); }; id('mbThanh').onclick = e => { const b = e.target.closest('button'); if (b) sang(b.dataset.t); }; id('mbTong').onclick = () => sang('tong');
    const toiO = o => { const c = o.closest('[data-mbm]'); if (c && !c.classList.contains('hien')) sang(c.dataset.mbm.split(' ')[0]); if (o.closest('.phu') && !kv.classList.contains('du')) id('mbThem').click(); o.scrollIntoView({ block: 'center' }); };
    /* dòng công việc, phụ tùng thành thẻ; số lượng có nút − và + */
    const nutSL = (o, s, v) => { const b = D.createElement('button'); b.type = 'button'; b.className = 'mbx'; b.textContent = s; b.setAttribute('aria-label', v > 0 ? 'Tăng 1' : 'Giảm 1'); b.onclick = () => datO(o, String(Math.max(0, Math.round(((parseFloat(o.value.replace(/,/g, '')) || 0) + v) * 100) / 100))); return b; };
    const veDong = () => { for (const [b, k] of [['bJob', 'job'], ['bSon', 'job'], ['bPart', 'part'], ['bPS', 'ps']]) if (id(b)) for (const r of id(b).rows) { if (r.dataset.mb || r.cells.length !== COTBG[k].length) continue; r.dataset.mb = 1;
      COTBG[k].forEach(([c, n, o], i) => { const d = r.cells[i]; d.classList.add(...c.split(' ')); if (n) { d.dataset.n = n; d.classList.add('nhd'); } if (o) d.style.setProperty('--o', o); });
      const o = k === 'part' && !r.classList.contains('lx') && $('input', r.cells[3]); if (o) { o.before(nutSL(o, '−', -1)); o.after(nutSL(o, '+', 1)); } } };
    /* thêm dòng: mở luôn danh sách chọn; đóng mà chưa chọn thì bỏ dòng trống */
    for (const [n, b] of [['addJob', 'bJob'], ['addSon', 'bSon'], ['addPart', 'bPart']]) if (id(n)) id(n).addEventListener('click', () => { if (!mb) return; if (D.activeElement) D.activeElement.blur(); const r = [...id(b).rows].reverse().find(r => !$('[data-k=code]', r).value); if (r) chonMa($('[data-k=code]', r), b === 'bPart' ? 'part' : 'job', () => { if (r.isConnected && r.classList.contains('empty')) $('.x', r).click(); }); });
    /* mọi nút của thanh công cụ nằm trong 1 tờ, bấm là gọi đúng nút gốc */
    const NUT = [['btnPKX', 'In phiếu kiểm tra xe', 'in'], ['btnTam', 'Báo giá tạm', 'baogia'], ['btnPrint', 'Báo giá', 'baogia', 1], ['btnXPT', 'Xuất P.Tùng', 'phutung'], [id('xeXong') ? 'xeXong' : 'btnLSC', 'Lệnh sửa chữa', 'tiendo', 1], ['btnNew', 'Báo giá mới', 'tao'], ['btnArchive', 'Báo giá đã lưu', 'hop'], ['btnLS', 'Lịch sử sửa chữa', 'gio'], ['btnQT', 'Quyết toán', 'tien'], ['xeTD', 'Xem tiến độ', 'dongson'], ['xeDung', 'Dừng tiếp nhận', 'dung']];
    id('mbLam').onclick = () => { const w = to('In, lưu, tra cứu', ''), v = () => { w.nd.innerHTML = `<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px"><b style="flex:1;color:#0B2E6F;font-size:13.5px">Cấp QC (bắt buộc khi in lệnh)</b><div class="lg" style="grid-template-columns:repeat(3,48px)">${$$('.qcb').map(b => `<button data-qc="${b.dataset.v}" class="${b.classList.contains('on') ? 'on' : ''}">${b.dataset.v}</button>`).join('')}</div></div><div class="o3">${NUT.filter(a => id(a[0]) && !id(a[0]).hidden).map(a => { const b = id(a[0]); return `<button data-i="${a[0]}" class="${a[3] ? 'chn' : ''} ${b.classList.contains('mo') ? 'mo' : ''}" ${b.disabled ? 'disabled' : ''}>${I[a[2]]}${a[1]}</button>`; }).join('')}</div>`; }; v();
      w.nd.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.qc) { $(`.qcb[data-v="${b.dataset.qc}"]`).click(); return v(); } w.dong(true); id(b.dataset.i).click(); setTimeout(() => { const o = $('.page .thieu'); if (o) toiO(o); }, 400); }; };
    if (id('chonXe')) id('chonXe').addEventListener('change', () => sang('xe')); vuot(page, d => sang(ke(THE, t, d)));
    const GOI = { bienSo: 'Chạm để nhập biển số', model: 'Chạm để chọn xe' }, goiCu = {}; for (const k in GOI) goiCu[k] = id(k).placeholder; nghe.add(x => { for (const k in GOI) id(k).placeholder = x ? GOI[k] : goiCu[k]; }); if (LT.mb) for (const k in GOI) id(k).placeholder = GOI[k];
    const ve = () => { veDong(); veThe(); veYC(); danhDau(); }; let hen = 0; new MutationObserver(() => { if (mb && !hen) { hen = 1; setTimeout(() => { hen = 0; if (mb) ve(); }); } }).observe(page, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); return ve;
  }

  /* ---------- Phụ tùng: Xuất P.Tùng và Danh mục mã. Mọi thao tác ghi đều bấm vào đúng nút, ô gốc của bản máy tính ---------- */
  function manPhuTung() {
    let t = $('#xp').hidden ? 'ql' : 'xp', l = '', q = '', mo = null, dq = '', dl = '', dn = 30;
    TRUOC.q = [() => Object.values(DS).map(x => x.yc && x.yc.bs).filter(Boolean), true];
    const MS = { cho: '#F08A00', du: '#067647', tra: '#C62828' }, so = n => PT.so(n), dongG = k => $$('#xG tr').find(r => r.dataset.k === k), cho = a => a.filter(e => tt(e[1]) !== 'du').length;
    const tab = a => gim(the([['xp', 'Xuất P.Tùng', cho(a) || null], ['ql', 'Danh mục mã']], 't', t));
    const card = ([id, x]) => { const T = PT.tinh(x), k = tt(x); return `<div class="mbc" data-id="${E(id)}"><div class="t"><b>${E(x.yc.bs)}</b><span class="nhan cu" style="background:${MS[k]}">${NHAN[k]}</span></div><div class="p"><b>CVDV ${E(x.yc.cvdv)}</b><span>${gio(x.t)} ${ngay(x.t)}</span><span>${k === 'du' ? T.length : `Còn ${T.filter(r => r.no).length}/${T.length}`} mã</span><span>${E(x.yc.ro)}</span></div></div>`; };
    function veXP(A) {
      const cv = $('#xCv').value, D1 = A.filter(([, x]) => !cv || x.yc.cvdv === cv), D2 = D1.filter(([, x]) => q ? bienS(x.yc.bs).includes(q) : !l || (tt(x) === 'du') === (l === 'du')).sort((a, b) => b[1].t - a[1].t);
      return tab(A) + `<div class="mbn"><button class="g" data-a="ngay">${ngay(new Date($('#xTu').value + 'T00:00'))} đến ${ngay(new Date($('#xDen').value + 'T00:00'))} ▾</button><button class="g" data-a="cv">${cv ? E(cv) : 'Mọi CVDV'} ▾</button><button data-a="tim" aria-label="Tìm biển số">${I.tim}</button></div>`
        + (q ? `<div class="mbp"><button data-bo="1" aria-pressed="true">Biển số ${E(q)} ✕</button></div>` : vien([['', 'Tất cả', D1.length], ['cho', 'Chưa khớp', cho(D1), MS.cho], ['du', 'Đã xuất đủ', D1.length - cho(D1), MS.du]], 'l', l))
        + (D2.map(card).join('') || trong(/luật Firebase/.test($('#xB').textContent) ? E($('#xB').textContent) : 'Không có lệnh nào. Lệnh hiện ở đây sau khi CVDV in Xuất P.Tùng.'));
    }
    function veLenh(x) {
      const y = x.yc, T = PT.tinh(x), P = phieu(x), k = tt(x), co = T.some(r => r.no), dong = r => { const n = nhap[r.k] || { sl: r.no, vt: '' };
        return `<div class="mbc ptd" data-k="${E(r.k)}"><label class="t">${r.no ? `<input type="checkbox" data-c ${tick.has(r.k) ? 'checked' : ''} aria-label="Chọn ${E(r.ma || r.ten)}">` : ''}<b>${E(r.ma || r.ten)}</b><span class="nhan cu" style="background:${r.no > 0 ? MS.cho : r.no < 0 ? MS.tra : MS.du}">${r.no > 0 ? r.da ? 'Xuất thiếu' : 'Chờ xuất' : r.no < 0 ? 'Trả lại' : 'Đã khớp'}</span></label><div class="p"><b>${E(r.ma ? r.ten : '')}</b></div><div class="sld"><span>Cần <b>${so(r.can)}</b> ${E(r.dv)}</span><span>Đã xuất <b>${so(r.da)}</b></span>${r.no ? `<span>Nợ <b>${so(r.no)}</b></span>` : ''}<span class="cu"><b>${so3(r.gia * (r.no ? n.sl : r.da))}</b></span></div>`
          + (r.no ? `<div class="xuat"><div class="buoc" role="group" aria-label="Số lượng xuất"><button data-b="-1" aria-label="Giảm 1">−</button><button class="so" data-b="0" aria-label="Nhập số lượng">${so(n.sl)}</button><button data-b="1" aria-label="Tăng 1">+</button></div><input class="i" data-vt value="${E(n.vt)}" placeholder="Vị trí kho" aria-label="Vị trí"></div>` : '') + '</div>'; };
      return gim(`<div class="qlai"><button data-a="ve" aria-label="Về danh sách">‹</button><b>${E(y.bs)}</b><small>${E(y.ro)}</small><span class="nhan" style="background:${MS[k]}">${NHAN[k]}</span></div>`)
        + `<div class="mbc kvn" style="cursor:default">${[['Khách', y.kh], ['Xe', y.model], ['CVDV', y.cvdv], ['Yêu cầu', y.yeucau]].filter(a => a[1]).map(a => `<span>${a[0]}</span><b>${E(a[1])}</b>`).join('')}</div>${T.map(dong).join('')}`
        + `<div class="mbc kvn tien" style="cursor:default"><span>Đã xuất, trước thuế</span><b>${$('#g1').textContent}</b><span>Thuế</span><b>${$('#g2').textContent}</b><span>Sau thuế</span><b class="lon">${$('#g3').textContent} đ</b></div>`
        + (P.length ? `<div class="mbh"><span>Đã xuất kho</span><small>${P.length} phiếu</small></div><div class="mbc" style="cursor:default">${P.flatMap(p => Object.values(p.d || {}).map(o => `<div class="dx" style="cursor:default"><span class="gi">${gio(p.t)}<br>${ngay(p.t)}</span><span class="ma" style="--m:${o.sl < 0 ? MS.tra : MS.du}"><b>${E(o.ma || o.ten)}</b><small>${E(o.ma ? o.ten : '')}${o.vt ? ' · ' + E(o.vt) : ''} · ${E(p.boi)}</small></span><b>${so(o.sl)}</b></div>`)).join('')}</div><div class="mbc v2"><button data-g="bXem">Xem phiếu xuất</button><button data-g="bIn">In lại PXK</button></div>` : '')
        + (co ? `<div class="mbcta"><button data-g="bXN" ${tick.size ? '' : 'disabled'}>Xuất ${tick.size || ''} mã đã tick</button><button class="chn" data-g="bXNT">Xuất tất cả</button></div>` : '');
    }
    const dsMa = () => { const k = PT.nk(dq), f = fold(dq.trim()), A = DL.filter(r => (!dq.trim() || k && r.n.includes(k) || r.f.includes(f)) && (!dl || (dl === 'ng' ? !r.tt : r.tao === dl))); KQ = A;
      return `<div class="mbh"><span>${so3(A.length)} mã</span></div>` + (A.length ? `<div class="mbc dsma">${A.slice(0, dn).map(r => `<div class="dx" data-ma="${E(r.u)}"><span class="ma" style="--m:${r.tt ? r.tao === 'TLTK' ? '#1F4FA3' : '#CBD2DF' : MS.tra}"><b>${E(r.ma)}</b><small>${E(r.ten)}${r.tt ? '' : ' · Ngưng'}</small></span><b class="gia">${so3(r.gia)}<small>${E(r.dv)}</small></b></div>`).join('')}</div>` : trong(G ? 'Không có mã nào khớp.' : 'Đang tải bảng giá…')) + (A.length > dn ? `<div class="mbc v2"><button data-a="nua">Xem thêm ${so3(Math.min(30, A.length - dn))} mã</button></div>` : ''); };
    const veQL = A => tab(A) + `<div class="mbn"><input class="tim" id="ptQ" type="search" placeholder="Tìm mã hoặc tên phụ tùng" autocomplete="off" value="${E(dq)}"><button data-a="them" aria-label="Xuất, nhập Excel">${I.them}</button></div>` + vien([['', 'Tất cả'], ['TLTK', 'TLTK tạo'], ['TMV', 'TMV'], ['ng', 'Đã ngưng']], 'd', dl) + `<div id="ptDS">${dsMa()}</div><div class="mbcta"><button class="chn" data-g="bThem">+ Thêm mã</button></div>`;
    function ve() {
      const A = Object.entries(DS).filter(([, x]) => x.yc), go = D.activeElement; if (mo && !(DS[mo] && DS[mo].yc)) mo = null;
      if (go && KH.contains(go) && go.matches('input:not([type=checkbox])')) { if (go.id === 'ptQ') $('#ptDS').innerHTML = dsMa(); return; } // đang gõ thì không vẽ đè ô
      thay(t === 'ql' ? veQL(A) : mo ? veLenh(DS[mo]) : veXP(A));
    }
    const moLenh = id => { mo = id; if (id) { loc = {}; chon = id; window.veDS(); } ve(); scrollTo(0, 0); };
    /* chi tiết 1 mã; thêm và sửa dùng đúng mẫu nhập gốc đặt trong tờ trượt */
    const moMa = u => { const r = dongCua(u); if (!r) return; xemMa = u; qt.clear(); window.veQ(); window.veCT(); const H1 = Object.values(r.c.ls || {}).sort((a, b) => b.den - a.den);
      const s = to(r.ma, `<div class="kvn">${COT.map(([k, n]) => [n, k === 'ma' ? '' : String(giaTri(r, k))]).concat([['Được tạo bởi', r.tao]]).filter(a => a[1]).map(a => `<span>${E(a[0])}</span><b>${E(a[1])}</b>`).join('')}</div>${H1.length ? `<h6>Lịch sử giá bán</h6><div class="kvn">${H1.map(h => `<span>${h.tu ? ngayDu(h.tu) : ''} đến ${ngayDu(h.den)}</span><b>${so3(h.gia)}</b>`).join('')}</div>` : ''}<button class="xg" data-sua="1">Sửa</button>`);
      $('[data-sua]', s.nd).onclick = () => { s.dong(true); $('#bSua').click(); moMau(); }; };
    const cF = $('#cF'), cho0 = cF.parentNode, truoc = cF.nextSibling, tra = () => { if (cF.parentNode !== cho0) cho0.insertBefore(cF, truoc); };
    function moMau() { if (che === 'xem') return; const n = hop(che === 'them' ? 'Thêm phụ tùng' : 'Sửa ' + (dongCua(xemMa) || {}).ma, '<div id="oMau"></div>'); $('#oMau', n).append(cF); if (D.activeElement) D.activeElement.blur();
      const ob = new MutationObserver(() => { if (che === 'xem' && n.isConnected) { tra(); dongHop(); } if (!n.isConnected) { ob.disconnect(); tra(); if (che !== 'xem') { che = 'xem'; window.veCT(); } } }); ob.observe(D.body, { childList: true, subtree: true }); }
    const khoangNgay = () => { const nay = L.now(), dat = (a, b) => { $('#xTu').value = isoD(a); $('#xDen').value = isoD(b); nghe2(); ve(); }, s = to('Khoảng ngày in LXPT', `<div class="dsl">${[[0, 'Hôm nay'], [7, '7 ngày qua'], [30, '30 ngày qua'], [90, '90 ngày qua']].map(a => `<button data-d="${a[0]}">${a[1]}</button>`).join('')}<button data-o="xTu">Chọn Từ ngày…</button><button data-o="xDen">Chọn Đến ngày…</button></div>`);
      s.nd.onclick = e => { const b = e.target.closest('button'); if (!b) return; s.dong(true); if (b.dataset.d) return dat(nay - b.dataset.d * 864e5, nay); chonNgay(new Date($('#' + b.dataset.o).value + 'T00:00'), x => { $('#' + b.dataset.o).value = isoD(x); nghe2(); ve(); }); }; };
    const nghe2 = () => $('#xF').requestSubmit();
    KH.onclick = e => { const b = e.target.closest('button,[data-id],[data-ma]'); if (!b) return; const s = b.dataset;
      if (s.t) { t = s.t; mo = null; moThe(t); ve(); scrollTo(0, 0); } else if (s.l != null) { l = s.l; ve(); } else if (s.d != null) { dl = s.d; dn = 30; ve(); } else if (s.bo) { q = ''; ve(); }
      else if (s.g === 'bThem') { $('#bThem').click(); moMau(); } else if (s.g) $('#' + s.g).click();
      else if (s.b != null) { const k = b.closest('[data-k]').dataset.k, o = $('[data-sl]', dongG(k)); if (s.b === '0') phimSo(o, 'sl', 'Số lượng xuất'); else datO(o, String(Math.round((nhap[k].sl + +s.b) * 1000) / 1000)); }
      else if (s.a === 've') moLenh(null); else if (s.a === 'ngay') khoangNgay(); else if (s.a === 'tim') timQ(x => { q = x; ve(); }); else if (s.a === 'nua') { dn += 30; ve(); }
      else if (s.a === 'cv') chonDS($('#xCv'), 'Chọn CVDV'); else if (s.a === 'them') { const w = to('Danh mục phụ tùng', '<div class="dsl"><button data-x="bXuat">Xuất Excel các mã đang lọc</button><button data-x="bNhap">Nhập từ Excel</button><button data-x="bDau">Nhập dầu động cơ từ Excel</button></div>'); w.nd.onclick = v => { const c = v.target.closest('button'); if (c) { w.dong(true); qt.clear(); $('#' + c.dataset.x).click(); } }; }
      else if (s.ma) moMa(s.ma); else if (s.id) moLenh(s.id); };
    KH.addEventListener('change', e => { const o = e.target, r = o.closest('[data-k]'); if (!r) return; const g = dongG(r.dataset.k); if (!g) return; if ('c' in o.dataset) { const c = $('[data-c]', g); c.checked = o.checked; c.dispatchEvent(new Event('change', { bubbles: true })); } else if ('vt' in o.dataset) datO($('[data-vt]', g), o.value); });
    KH.addEventListener('input', e => { if (e.target.id === 'ptQ') { dq = e.target.value; dn = 30; htmlCu = ''; $('#ptDS').innerHTML = dsMa(); } });
    KH.addEventListener('focusout', () => setTimeout(() => { if (mb) ve(); })); KH.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) e.target.blur(); });
    $('#xG').addEventListener('change', () => queueMicrotask(ve)); $('#xCv').addEventListener('change', ve);
    vuot(KH, d => { if (mo) { if (d < 0) moLenh(null); return; } const k = ke(['xp', 'ql'], t, d); if (k !== t) { t = k; moThe(t); ve(); } }); return ve;
  }

  /* ---------- Quản trị: 1 hàng thẻ chọn mục, mỗi lần hiện 1 mục; biểu mẫu và nút giữ nguyên bản gốc ---------- */
  function manQuanTri() {
    const S = $$('main>section'), M = [['Nạp dữ liệu', 'Nạp dữ liệu'], ['Thống kê', 'Tổng hợp RO'], ['Tài khoản', 'Tài khoản'], ['Nhật ký', 'Nhật ký'], ['Cài đặt Dashboard', 'Bàn, khoang'], ['Cài đặt Đồng sơn', 'Đồng sơn'], ['Dọn dữ liệu', 'Dọn dữ liệu']].map(([d, n]) => [n, S.find(s => $('h2', s).textContent.startsWith(d))]).filter(a => a[1]);
    for (const s of S) if (!M.some(a => a[1] === s)) M.push([$('h2', s).textContent, s]); // mục mới thêm ở bản máy tính tự có thẻ
    let t = 0; const g = D.createElement('div'); g.className = 'mbx mbg'; $('main').before(g); KH.hidden = true;
    const ve = () => { g.innerHTML = vien(M.map((a, i) => [String(i), E(a[0])]), 'm', String(t)); M.forEach((a, i) => a[1].classList.toggle('hien', i === t)); }, sang = i => { if (i === t) return; const x = $('.mbp', g).scrollLeft; t = i; ve(); const p = $('.mbp', g), o = $('[aria-pressed=true]', g); p.scrollLeft = x; p.scrollTo({ left: o.offsetLeft - p.clientWidth / 2 + o.offsetWidth / 2, behavior: 'smooth' }); scrollTo(0, 0); };
    g.onclick = e => { const b = e.target.closest('button'); if (b) sang(+b.dataset.m); }; vuot($('main'), d => sang(Math.max(0, Math.min(M.length - 1, t + d)))); let x = 0; return () => { if (!x) { x = 1; ve(); } };
  }

  /* ---------- đầu trang cuộn theo nội dung + ghim đúng 1 hàng: vuốt xuống ghim hàng thẻ trên, vuốt lên ghim hàng tab dưới, kèm mũi tên về cuối / đầu trang ---------- */
  function dauCuoi() {
    const TEN = { letan: 'Dashboard lễ tân', baogia: OFF ? 'Báo giá (offline)' : 'Báo giá', tiendo: 'Tiến độ sửa chữa chung', dongson: 'Tiến độ đồng sơn', phutung: 'Phụ tùng', quantri: 'Quản trị' }, me = LT.me, logo = OFF ? ($('.head img') || {}).src : LT.mbLogo;
    const o = D.createElement('div'); o.id = 'mbDau'; o.className = 'mbx'; o.innerHTML = `${logo ? `<img src="${logo}" alt="Toyota">` : ''}<b>${TEN[MAN]}</b><button id="mbPC" aria-label="Chuyển sang giao diện máy tính">${I.pc}PC</button>${me ? `<button id="mbToi" aria-label="Tài khoản">${E(String(me.ten || '').trim().slice(0, 1).toUpperCase())}</button>` : ''}`; D.body.prepend(o);
    $('#mbPC').onclick = () => LT.doiGD(false); if (me) $('#mbToi').onclick = () => LT.mbToi();
    const m = D.createElement('button'); m.id = 'mbMui'; m.className = 'mbx'; m.type = 'button'; D.body.append(m);
    let c = 'dau', y0 = 0, khoa = 0, xuongMui; const S = D.scrollingElement;
    const dat = x => { if (x === c) return; c = window.mbCuon = x; H.classList.toggle('xuong', x === 'xuong'); H.classList.toggle('cuon', x !== 'dau'); khoa = performance.now() + 250; if (LT.mbNav) LT.mbNav(); };
    const mui = (y, max) => { const d = c === 'xuong' && y < max - 30; if (d !== xuongMui) { xuongMui = d; m.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d ? 'M12 5v14M6 13l6 6 6-6' : 'M12 19V5M6 11l6-6 6 6'}"/></svg>`; m.setAttribute('aria-label', d ? 'Về cuối trang' : 'Về đầu trang'); } };
    const f = () => { const max = S.scrollHeight - innerHeight, y = Math.max(0, Math.min(max, S.scrollTop)); // khóa 0,25 giây sau khi đổi: hàng tab ẩn / hiện làm khung cao thấp, không tính là vuốt
      if (!mb || y <= 6) { dat('dau'); y0 = 0; } else if (performance.now() < khoa) y0 = y;
      else if (c === 'dau') { if (y > 24 && max > 110) { dat('xuong'); y0 = y; } } else if (c === 'xuong') { y0 = Math.max(y0, y); if (y < y0 - 14) { dat('len'); y0 = y; } } else { y0 = Math.min(y0, y); if (y > y0 + 14) { dat('xuong'); y0 = y; } } mui(y, max); };
    m.onclick = () => { const d = xuongMui; scrollTo({ top: d ? S.scrollHeight : 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
    addEventListener('scroll', f, { passive: true }); new ResizeObserver(f).observe(D.body); return f;
  }

  /* ================= chạy ================= */
  if (HOME) { mb = LT.mb; nghe.add(b => { mb = b; }); return; }
  const b = D.body; MAN = $('#tJob') ? 'baogia' : $('#oH') ? 'letan' : $('#nGiao') ? 'dongson' : $('#dung') ? 'tiendo' : $('#xG') ? 'phutung' : 'quantri';
  if (OFF) { batDau(() => true)(); LT.doiGD(LT.mb, false); const i = $('#dataInfo'); i.before(nutMB()); }
  b.append(KH); b.classList.add({ baogia: 'mbb', quantri: 'mbq' }[MAN] || 'mbk');
  const mbk = b.classList.contains('mbk'), veMB = { letan: manLeTan, tiendo: manTienDo, dongson: manDongSon, baogia: manBaoGia, phutung: manPhuTung, quantri: manQuanTri }[MAN](), cuon = dauCuoi(), veM = () => { if (mb) veMB(); };
  if (mbk && window.ve) { const goc = window.ve; window.ve = function () { goc(); veM(); }; setInterval(veM, 20000); }
  if (MAN === 'phutung') for (const k of ['veDS', 'veRO', 'veQ', 'veCT']) { const goc = window[k]; window[k] = function () { goc(); veM(); }; }
  const doi = x => { mb = x; H.classList.toggle('mb', x); $$('.mbt').forEach(n => n.remove()); if (!x) { $$('.mbo').forEach(o => { o.classList.remove('mbo'); delete o.dataset.mbo; if (o.tagName === 'INPUT') o.removeAttribute('inputmode'); }); if (mbk && window.ve) window.ve(); } danhDau(); veM(); cuon(); }; nghe.add(doi);
  let cho = 0; new MutationObserver(() => { if (mb && !cho) { cho = 1; queueMicrotask(() => { cho = 0; danhDau(); }); } }).observe(b, { childList: true, subtree: true }); doi(LT.mb);
})();
