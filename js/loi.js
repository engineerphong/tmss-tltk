/* Lõi dùng chung: đăng nhập, phân quyền, đọc/ghi dữ liệu. Chạy trong HOME.html; các màn hình con gọi qua parent.LTK */
(() => {
  const C = window.CAU_HINH, TS = { '.sv': 'timestamp' };
  const THU = !(C.firebase && C.firebase.apiKey);
  const QUYEN = { letan: ['letan', 'tiendo', 'dongson'], cvdv: ['letan', 'baogia', 'tiendo', 'dongson'], dieuphoi: ['tiendo', 'dongson', 'letan'], hotline: ['letan', 'tiendo', 'dongson'], ktv: ['tiendo', 'dongson'], phutung: ['phutung'], master: ['letan', 'baogia', 'tiendo', 'dongson', 'phutung', 'quantri'] };
  const VAITRO = { letan: 'Lễ tân', cvdv: 'CVDV', dieuphoi: 'Điều phối', hotline: 'Hotline', ktv: 'KTV', phutung: 'Phụ tùng', master: 'Quản trị' };
  let cn = C.daiLy[0], me = null, lech = 0;

  /* ---------- kho Firebase ---------- */
  function khoFirebase() {
    const app = FB.initializeApp(C.firebase), auth = FB.getAuth(app), db = FB.getDatabase(app);
    if (C.gialap) { FB.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); FB.connectDatabaseEmulator(db, '127.0.0.1', 9000); }
    FB.onValue(FB.ref(db, '.info/serverTimeOffset'), s => lech = s.val() || 0);
    const q = (p, o) => { const r = FB.ref(db, p); if (!o) return r; const a = [FB.orderByChild(o.by)]; if ('eq' in o) a.push(FB.equalTo(o.eq)); if ('tu' in o) a.push(FB.startAt(o.tu)); if ('den' in o) a.push(FB.endAt(o.den)); return FB.query(r, ...a); };
    return {
      on: (p, o, cb, loi) => FB.onValue(q(p, o), s => cb(s.val()), e => (loi || console.warn)(e)),
      get: async (p, o) => (await FB.get(q(p, o))).val(),
      up: v => FB.update(FB.ref(db), v),
      tang: async p => (await FB.runTransaction(FB.ref(db, p), x => (x || 0) + 1)).snapshot.val(),
      id: () => FB.push(FB.ref(db, 'x')).key,
      cho: () => new Promise(r => { const u = FB.onAuthStateChanged(auth, x => { u(); r(x && x.uid); }); }),
      vao: async (e, m, nho) => { await FB.setPersistence(auth, nho ? FB.browserLocalPersistence : FB.browserSessionPersistence); return (await FB.signInWithEmailAndPassword(auth, e, m)).user.uid; },
      ra: () => FB.signOut(auth),
      quen: e => FB.sendPasswordResetEmail(auth, e),
      taoToi: async (e, m) => (await FB.createUserWithEmailAndPassword(auth, e, m)).user.uid,
      taoNguoi: async (e, m) => { // dùng kết nối phụ để Quản trị không bị đăng xuất
        const a2 = FB.initializeApp(C.firebase, 'phu' + Date.now()), au = FB.getAuth(a2);
        if (C.gialap) FB.connectAuthEmulator(au, 'http://127.0.0.1:9099', { disableWarnings: true });
        try { return (await FB.createUserWithEmailAndPassword(au, e, m)).user.uid; } finally { await FB.signOut(au).catch(() => {}); FB.deleteApp(a2); }
      },
      doiMK: async (cu, moi) => { const u = auth.currentUser; await FB.reauthenticateWithCredential(u, FB.EmailAuthProvider.credential(u.email, cu)); await FB.updatePassword(u, moi); }
    };
  }

  /* ---------- kho chạy thử (chỉ trên máy này, dữ liệu mẫu) ---------- */
  function khoThu() {
    const K = 'ltk-chay-thu-v4', nghe = new Set();
    const doc = () => { try { return JSON.parse(localStorage.getItem(K)); } catch (e) { return null; } };
    let cay = doc(); if (!cay) { cay = window.MAU(); luu(); }
    function luu() { localStorage.setItem(K, JSON.stringify(cay)); }
    const lay = (p, o) => { let v = cay; for (const k of p.split('/')) { v = v == null ? null : v[k]; } if (v == null) return null; v = JSON.parse(JSON.stringify(v));
      if (o) { const r = Object.entries(v).filter(([, x]) => { const y = x[o.by]; return 'eq' in o ? y === o.eq : y != null && (!('tu' in o) || y >= o.tu) && (!('den' in o) || y <= o.den); }); v = r.length ? Object.fromEntries(r) : null; } return v; };
    const dat = (p, v) => { const ks = p.split('/'), c = ks.pop(); let n = cay; for (const k of ks) n = n[k] = n[k] || {}; if (v === null || v === undefined) delete n[c]; else n[c] = JSON.parse(JSON.stringify(v, (k, x) => x && x['.sv'] ? Date.now() : x)); };
    const bao = () => nghe.forEach(f => f());
    addEventListener('storage', e => { if (e.key === K) { cay = doc() || window.MAU(); bao(); } });
    return {
      on: (p, o, cb) => { let cu; const f = () => { const v = lay(p, o), s = JSON.stringify(v); if (s !== cu) { cu = s; cb(v); } }; nghe.add(f); setTimeout(f); return () => nghe.delete(f); },
      get: async (p, o) => lay(p, o),
      up: async v => { cay = doc() || cay; for (const p in v) dat(p, v[p]); luu(); bao(); },
      tang: async p => { cay = doc() || cay; const v = (lay(p) || 0) + 1; dat(p, v); luu(); return v; },
      id: () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      cho: async () => sessionStorage.getItem('ltk-uid'),
      vao: async (e, m) => { const u = Object.entries(lay(cn + '/danhba')).find(([k, x]) => (x.email || 'master') === e); if (!u || m !== '123456') throw { code: 'auth/invalid-credential' }; sessionStorage.setItem('ltk-uid', u[0]); return u[0]; },
      ra: async () => sessionStorage.removeItem('ltk-uid'),
      quen: async () => {}, taoToi: async () => {}, taoNguoi: async () => 'u' + Date.now(), doiMK: async () => {},
      xoaMau: () => { localStorage.removeItem(K); sessionStorage.clear(); location.reload(); }
    };
  }

  const kho = THU ? khoThu() : khoFirebase();
  const P = p => cn + '/' + p;
  const now = () => Date.now() + lech;
  const ngayKey = t => { const d = new Date(t ?? now()); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

  /* ---------- mã phụ tùng NVPT / Quản trị thêm hoặc sửa ở tab Phụ tùng (nhánh pt), ghép lên bảng giá; so với file giá đã nạp, cái nào mới hơn thì thắng ---------- */
  function ghepPT(D, v) {
    if (!D) return D; if (!D.goc) for (const k of ['goc', 'ngung']) Object.defineProperty(D, k, { value: {} }); // không lẫn vào bảng giá khi Quản trị nạp lại
    for (const x of Object.values(v || {})) { const u = String(x.ma).toUpperCase(), n = u.replace(/[\s\-.]/g, ''); if (!(u in D.goc)) D.goc[u] = D.P[u] || null; const g = D.goc[u];
      D.P[u] = g && !(x.t > D.ver) ? [...g.slice(0, 4), x.dv] : [x.ma, x.ten, x.gia, x.thue, x.dv]; if (n !== u) D.A[n] = u; if (x.tt === 0) D.ngung[u] = 1; else delete D.ngung[u]; }
    return D;
  }
  /* ---------- bảng giá: nén, tải 1 lần rồi lưu trên máy ---------- */
  let giaP = null;
  async function gia() {
    return giaP = giaP || (async () => {
      const ver = await kho.get(P('gia/ver')); if (!ver) return null;
      const xong = async D => { Object.defineProperty(D, 'ver', { value: ver }); return ghepPT(D, await kho.get(P('pt')).catch(() => null)); };
      if (THU) return xong(await kho.get(P('gia/tho')));
      const url = 'https://ltk.cache/' + cn + '/' + ver; let kc = null, b64 = null;
      try { kc = await caches.open('ltk-gia'); const r = await kc.match(url); if (r) b64 = await r.text(); } catch (e) {}
      if (!b64) { b64 = await kho.get(P('gia/data')); try { for (const k of await kc.keys()) await kc.delete(k); await kc.put(url, new Response(b64)); } catch (e) {} }
      return xong(await giaiNen(b64));
    })().catch(e => { giaP = null; throw e; });
  }
  /* ---------- gợi ý biển số: chỉ có biển số, không có tên / SĐT khách; tải 1 lần mỗi lần đăng nhập ---------- */
  let bienP = null;
  const bien = () => bienP = bienP || kho.get(P('bien')).then(s => s ? s.split(',') : []).catch(() => { bienP = null; return []; });
  async function nen(o) { const b = new Uint8Array(await new Response(new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); }
  async function giaiNen(s) { const b = Uint8Array.from(atob(s), c => c.charCodeAt(0)); return JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text()); }

  /* ---------- lịch sử sửa chữa: ghi dấu vết trước, máy chủ mới cho đọc ---------- */
  async function docKH(q, kieu) {
    let k = String(q || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (k.length < 4) return null;
    if (me.vaitro !== 'cvdv' && me.vaitro !== 'master') throw new Error('Tài khoản không có quyền xem lịch sử');
    if (k.length === 17) k = (await kho.get(P('vin/' + k))) || k;
    if (me.vaitro !== 'master') {
      const id = kho.id();
      await kho.up({ [P('nhatky/' + id)]: { uid: me.uid, k, kieu, t: TS }, [P('quyenxem/' + me.uid)]: { k, log: id, t: TS } });
    }
    const s = await kho.get(P('kh/' + k)); return s ? JSON.parse(s) : null;
  }

  const LTK = window.LTK = {
    THU, TS, VAITRO, QUYEN, kho, P, now, ngayKey, gia, ghepPT, bien, nen, docKH,
    get me() { return me; }, get cn() { return cn; }, datCN: v => { cn = v; },
    on: (p, o, cb, loi) => kho.on(P(p), o, cb, loi), get: (p, o) => kho.get(P(p), o), id: kho.id,
    up: v => kho.up(Object.fromEntries(Object.entries(v).map(([k, x]) => [P(k), x]))),
    tang: p => kho.tang(P(p)),
    /* số lệnh theo dạng TMSS: S/H/BGT_ + mã đại lý + năm tháng ngày + 3 số thứ tự trong ngày */
    /* S08060 + yyMMdd + số thứ tự trong ngày (001, 002…), giống cách TMSS đánh số */
    async soLenh(chu) { const n = await kho.tang(P(`dem/${ngayKey()}/${{ S: 'RO', BGT_: 'BGT' }[chu] || 'H'}`)); return chu + ({ 'TLTK-TP': '08061' }[cn] || '08060') + String(ngayKey()).slice(2) + String(n).padStart(3, '0'); },
    async vao(email, mk, nho) { return LTK.nhan(await kho.vao(email, mk, nho)); },
    async nhan(uid) { const x = uid && await kho.get(P('danhba/' + uid)); me = x ? { uid, ...x } : null; if (x) try { me.sdt = (await kho.get(P('hoso/' + uid + '/sdt'))) || ''; } catch (e) { me.sdt = ''; } if (uid && !x) await kho.ra(); return me; },
    async ra() { await kho.ra(); location.reload(); },
    loi: e => { const c = (e && (e.code || e.message) || '') + ''; return /permission/i.test(c) ? 'Tài khoản không có quyền làm việc này, hoặc xe đã được người khác nhận.' : /invalid-credential|wrong-password|user-not-found/.test(c) ? 'Sai mật khẩu.' : /too-many/.test(c) ? 'Nhập sai nhiều lần, chờ vài phút rồi thử lại.' : /network/.test(c) ? 'Mất kết nối mạng.' : /email-already/.test(c) ? 'Tài khoản này đã có.' : 'Lỗi: ' + (e && e.message || e); }
  };
})();
