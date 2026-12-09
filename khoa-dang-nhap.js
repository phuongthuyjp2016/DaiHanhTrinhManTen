/* Khóa đăng nhập cho các trang đảo.
 * Gắn ở đầu <head> mỗi trang: <script src="khoa-dang-nhap.js"></script>
 * Trang bị che cho tới khi Firebase xác nhận người đang đăng nhập là admin
 * hoặc có email trong danh sách quyền (event_codes/_dhtm_allowlist — admin thêm/bớt
 * ở Bảng Admin của DaiHaiTrinhManten.dc.html). Dùng chung phiên đăng nhập với trang chính.
 */
(function () {
  var HUB = 'DaiHaiTrinhManten.dc.html';
  var ADMIN_EMAILS = ['phuongthuy.jp2016@gmail.com', 'queanh1021994@gmail.com'];
  var FB = 'https://www.gstatic.com/firebasejs/10.14.1/';
  var CONFIG = {
    apiKey: 'AIzaSyC84j3PM2_PInZbUm3IBCfQSessFndkSJ8',
    authDomain: 'daihanhtrinhmanten.firebaseapp.com',
    projectId: 'daihanhtrinhmanten',
    storageBucket: 'daihanhtrinhmanten.firebasestorage.app',
    messagingSenderId: '30871212921',
    appId: '1:30871212921:web:2788a345640d7c8e6715a8'
  };

  var root = document.documentElement;
  root.classList.add('dhtm-locked');
  var css = document.createElement('style');
  css.textContent =
    'html.dhtm-locked body{visibility:hidden!important}' +
    '#dhtm-gate{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:20px;' +
    'background:#0e5273;font-family:"Be Vietnam Pro",Arial,"Segoe UI",sans-serif;text-align:center;visibility:visible}' +
    '#dhtm-gate .box{max-width:360px;display:flex;flex-direction:column;align-items:center;gap:14px;color:#cdeef2;font-size:14px;line-height:1.6}' +
    '#dhtm-gate .title{font-weight:800;color:#fff;font-size:22px}' +
    '#dhtm-gate button{background:#fff;border:none;border-radius:14px;padding:13px 22px;font-weight:700;font-size:15px;color:#3a2a18;cursor:pointer;box-shadow:0 6px 0 rgba(0,0,0,.2)}' +
    '#dhtm-gate a{color:#ffe9b0;font-weight:700}' +
    '#dhtm-gate .err{background:#fff2f0;border:2px solid #e07a6e;border-radius:14px;padding:10px 14px;color:#a12d22;font-weight:700;font-size:13px}';
  (document.head || root).appendChild(css);

  var gate = document.createElement('div');
  gate.id = 'dhtm-gate';
  root.appendChild(gate);

  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function show(html) { gate.innerHTML = '<div class="box">' + html + '</div>'; }
  function unlock() { root.classList.remove('dhtm-locked'); if (gate.parentNode) gate.parentNode.removeChild(gate); }
  var norm = function (e) { return String(e || '').trim().toLowerCase(); };

  show('<div class="title">🔒 Đại Hải Trình Manten</div><div>Đang kiểm tra quyền truy cập...</div>');

  Promise.all([
    import(FB + 'firebase-app.js'),
    import(FB + 'firebase-auth.js'),
    import(FB + 'firebase-firestore.js')
  ]).then(function (m) {
    var A = m[0], Au = m[1], F = m[2];
    var app = A.getApps().length ? A.getApp() : A.initializeApp(CONFIG);
    var auth = Au.getAuth(app);
    var db = F.getFirestore(app);

    function allowed(email) {
      var em = norm(email);
      if (!em) return Promise.resolve(false);
      if (ADMIN_EMAILS.indexOf(em) !== -1) return Promise.resolve(true);
      return F.getDoc(F.doc(db, 'event_codes', '_dhtm_allowlist')).then(function (snap) {
        return snap.exists() && (snap.data().emails || []).map(norm).indexOf(em) !== -1;
      }).catch(function (e) { console.error('[khoa-dang-nhap] không đọc được danh sách quyền', e); return false; });
    }

    var lastErr = '';
    function askLogin(errHtml) {
      show('<div class="title">🔒 Đại Hải Trình Manten</div>' +
        '<div>Trang này chỉ dành cho thành viên đã được cấp quyền. Đăng nhập để tiếp tục.</div>' +
        '<button type="button" id="dhtm-gate-login">Đăng nhập với Google</button>' +
        (errHtml ? '<div class="err">' + errHtml + '</div>' : '') +
        '<a href="' + HUB + '">← Về bản đồ Đại Hải Trình</a>');
      document.getElementById('dhtm-gate-login').onclick = function () {
        Au.signInWithPopup(auth, new Au.GoogleAuthProvider()).catch(function (e) {
          console.error('[khoa-dang-nhap] đăng nhập thất bại', e);
          askLogin('Đăng nhập thất bại, thử lại sau.');
        });
      };
    }

    Au.onAuthStateChanged(auth, function (user) {
      if (!user) { if (root.classList.contains('dhtm-locked')) askLogin(lastErr); else location.reload(); return; }
      lastErr = '';
      allowed(user.email).then(function (ok) {
        if (ok) { unlock(); return; }
        Au.signOut(auth);
        root.classList.add('dhtm-locked');
        if (!gate.parentNode) root.appendChild(gate);
        lastErr = 'Tài khoản ' + esc(user.email) + ' chưa được cấp quyền vào Đại Hải Trình. Nhắn admin để được cấp quyền nhé!';
        askLogin(lastErr);
      });
    });
  }).catch(function (e) {
    console.error('[khoa-dang-nhap] không tải được Firebase', e);
    show('<div class="title">🔒 Đại Hải Trình Manten</div><div>Không kết nối được máy chủ để kiểm tra quyền. Kiểm tra mạng rồi tải lại trang nhé.</div>');
  });
})();
