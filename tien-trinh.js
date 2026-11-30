/* 📍 Lưu tiến trình làm bài cho các đảo.
   - Lưu đáp án từng câu theo từng bài (localStorage).
   - Mở lại bài đã làm → hỏi: ▶ Làm tiếp  /  ↺ Làm lại từ đầu.
   Mỗi trang có một "adapter" bên dưới, gắn vào hàm sẵn có của trang. */
(function () {
  if (window.TienTrinh) return;
  var PAGE = location.pathname.split('/').pop() || '';

  /* ---------- kho lưu ---------- */
  function load(ns) { try { return JSON.parse(localStorage.getItem('tt_' + ns) || '{}') || {}; } catch (e) { return {}; } }
  function save(ns, o) { try { localStorage.setItem('tt_' + ns, JSON.stringify(o)); } catch (e) { } }
  function get(ns, k) { return load(ns)[k]; }
  function set(ns, k, v) { var o = load(ns); o[k] = v; save(ns, o); }
  function del(ns, k) { var o = load(ns); delete o[k]; save(ns, o); }

  /* ---------- hộp hỏi ---------- */
  var css = '.tt-ov{position:fixed;inset:0;z-index:2147483642;background:rgba(40,25,10,.55);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.tt-box{width:min(380px,100%);background:#fdf6e8;border:2px solid #5a3b22;border-radius:16px;padding:18px 16px 14px;font-family:"Be Vietnam Pro","Segoe UI",sans-serif;color:#3b2a1a;box-shadow:0 10px 40px rgba(0,0,0,.35);text-align:center}' +
    '.tt-t{font-weight:800;font-size:17px;margin-bottom:6px}' +
    '.tt-s{font-size:14px;color:#6b4f33;margin-bottom:14px;line-height:1.5}' +
    '.tt-s b{color:#2e7d32}' +
    '.tt-b{display:block;width:100%;margin-top:8px;padding:12px;border-radius:12px;font-size:15px;font-weight:800;cursor:pointer;font-family:inherit}' +
    '.tt-go{background:#ffd25a;color:#5a3b22;border:2px solid #5a3b22;box-shadow:0 3px 0 #5a3b22}' +
    '.tt-re{background:#fff;color:#b23a1f;border:2px solid #e3a28f}' +
    '.tt-x{background:none;border:none;color:#8a6a4a;font-size:13px;margin-top:6px;cursor:pointer;text-decoration:underline}' +
    /* thanh ⬆ số câu ⬇ (giống Mon2 đảo 2) */
    '.tt-nav{position:sticky;top:0;z-index:90;display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.97);border:1.5px solid #d8c7a5;border-radius:12px;padding:6px 8px;margin:0 0 10px;box-shadow:0 2px 8px rgba(0,0,0,.12)}' +
    '.tt-nb{flex-shrink:0;min-width:34px;height:34px;border-radius:9px;border:1.5px solid #1f4e79;background:#fff;color:#1f4e79;font-size:15px;cursor:pointer;font-weight:700;padding:0 6px;font-family:inherit}' +
    '.tt-nb.wide{padding:0 9px;font-size:12px}' +
    '.tt-sc{display:flex;gap:5px;overflow-x:auto;flex:1;padding:3px 2px;scrollbar-width:thin}' +
    '.tt-n{min-width:30px;height:30px;border-radius:8px;border:1.5px solid #d8c7a5;background:#fff;font-size:12px;font-weight:700;cursor:pointer;flex-shrink:0;color:#333;font-family:inherit}' +
    '.tt-n.cc{background:#e8f5ec;border-color:#2e7d32;color:#2e7d32}' +
    '.tt-n.cw{background:#fdf0ee;border-color:#c0392b;color:#c0392b}' +
    '.tt-n.cur{box-shadow:0 0 0 3px #1f4e79}';
  function addCss() { if (document.getElementById('tt-css')) return; var st = document.createElement('style'); st.id = 'tt-css'; st.textContent = css; document.head.appendChild(st); }

  // o: {title, done, total, correct, next}  → Promise('tiep' | 'lai' | null)
  function ask(o) {
    addCss();
    return new Promise(function (ok) {
      var fin = o.done >= o.total;
      var ov = document.createElement('div'); ov.className = 'tt-ov';
      ov.innerHTML = '<div class="tt-box"><div class="tt-t">📍 ' + esc(o.title || 'Bài này bạn đã làm') + '</div>' +
        '<div class="tt-s">' + (fin ? '✅ Đã làm xong ' : 'Đã làm <b>' + o.done + '/' + o.total + '</b> câu · ') +
        (fin ? '— đúng <b>' + o.correct + '/' + o.total + '</b>' : 'đúng <b>' + o.correct + '</b>') + '</div>' +
        '<button class="tt-b tt-go" data-v="tiep">' + (fin ? '👀 Xem lại bài đã làm' : '▶ Làm tiếp (từ câu ' + (o.next + 1) + ')') + '</button>' +
        '<button class="tt-b tt-re" data-v="lai">↺ Làm lại từ đầu</button>' +
        '<button class="tt-x" data-v="">Đóng</button></div>';
      document.body.appendChild(ov);
      ov.addEventListener('click', function (e) {
        var b = e.target.closest('[data-v]');
        if (!b && e.target !== ov) return;
        var v = b ? b.getAttribute('data-v') : '';
        ov.remove(); ok(v || null);
      });
    });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  window.TienTrinh = { ask: ask, get: get, set: set, del: del, load: load, save: save, css: addCss };

  /* =====================================================================
     ADAPTER từng trang
     ===================================================================== */
  var A = {};

  /* ---------- Đảo 2 · Mon2 văn cảnh: chọn lại đề đã làm → hỏi ---------- */
  A['dao2-hailuu-mondai2-vancanh.html'] = function () {
    if (typeof toggleRound !== 'function' || typeof prog === 'undefined') return;
    var orig = toggleRound;
    toggleRound = function (r) {
      r = String(r);
      if (r === 'all' || selRounds.indexOf(r) >= 0 || !DATA[r]) return orig(r);
      var qs = DATA[r], done = 0, cor = 0, next = -1;
      qs.forEach(function (q, i) {
        var a = prog.ans[r + '_' + i];
        if (a === undefined) { if (next < 0) next = i; return; }
        done++; if (a === q.a - 1) cor++;
      });
      if (!done) return orig(r);
      ask({ title: (r === 'ontap' ? 'Ôn tập' : '第' + r + '回') + ' — bạn đã làm đề này', done: done, total: qs.length, correct: cor, next: Math.max(next, 0) }).then(function (v) {
        if (!v) return;
        if (v === 'lai') { qs.forEach(function (q, i) { delete prog.ans[r + '_' + i]; }); saveProg(); }
        orig(r);
        setTimeout(function () {
          var i0 = visibleQs.findIndex(function (x) { return String(x.round) === r && (v === 'lai' || prog.ans[x.key] === undefined); });
          if (i0 < 0) i0 = visibleQs.findIndex(function (x) { return String(x.round) === r; });
          if (i0 >= 0) jumpToVQ(i0);
        }, 120);
      });
    };
  };

  /* ---------- Đảo 2 · Mon2 bí mật ngữ cảnh: lưu đáp án từng đề ---------- */
  A['dao2-hailuu-mondai2-bimatngucanh.html'] = function () {
    if (typeof startTest !== 'function' || typeof state === 'undefined') return;
    var NS = 'dao2_bimat';
    var oSave = saveExamProgress;
    saveExamProgress = function () {
      var r = oSave.apply(this, arguments);
      var t = QUIZ_DATA[state.testIndex];
      if (t && !t._combo && state.answers && state.answers.some(function (a) { return a !== null; })) set(NS, String(state.testIndex), state.answers.slice());
      return r;
    };
    var oStart = startTest;
    startTest = function (i) {
      var t = QUIZ_DATA[i], sv = t && !t._combo ? get(NS, String(i)) : null;
      if (!sv || sv.length !== t.questions.length || !sv.some(function (a) { return a !== null; })) return oStart(i);
      var done = 0, cor = 0, next = -1;
      sv.forEach(function (a, k) { if (a === null) { if (next < 0) next = k; return; } done++; if (a === t.questions[k].c) cor++; });
      ask({ title: t.name + ' — bạn đã làm đề này', done: done, total: sv.length, correct: cor, next: Math.max(next, 0) }).then(function (v) {
        if (!v) return;
        if (v === 'lai') { del(NS, String(i)); return oStart(i); }
        oStart(i);
        state.answers = sv.slice(); state.qIndex = Math.max(next, 0);
        saveExamProgress(); render(); scrollTo(0, 0);
      });
    };
  };

  /* ---------- Đảo 2 · Mon3 đồng nghĩa ---------- */
  A['dao2-hailuu-mondai3-dongnghia.html'] = function () {
    if (typeof startQ !== 'function' || typeof sel !== 'function') return;
    var NS = 'dao2_m3';
    var curKey = null;
    function keyNow() { return Array.from(selRounds).sort().join(',') + '|' + document.getElementById('qc').value; }
    var oStart = startQ;
    startQ = function (resumeIdx, resumeSc) {
      var k = keyNow(), sv = get(NS, k);
      var resume = resumeIdx != null;
      if (!sv || !sv.qAns || !sv.qAns.some(Boolean)) { curKey = k; return oStart(resumeIdx, resumeSc); }
      var apply = function () {
        oStart(0, 0); curKey = k;
        if (sv.qAns.length !== qq.length) return;
        qAns = sv.qAns.slice(); sc = sv.sc || 0;
        var nx = qAns.findIndex(function (a) { return !a; });
        qi = resume ? resumeIdx : (nx < 0 ? 0 : nx);
        showQ();
      };
      if (resume) return apply();
      var done = sv.qAns.filter(Boolean).length, cor = sv.qAns.filter(function (a) { return a && a.c === a.co; }).length;
      var nx = sv.qAns.findIndex(function (a) { return !a; });
      ask({ title: (k.split('|')[0] ? k.split('|')[0].split(',').map(function (r) { return '第' + r + '回'; }).join('・') : 'Tất cả') + ' — bạn đã làm bộ câu này', done: done, total: sv.qAns.length, correct: cor, next: nx < 0 ? 0 : nx }).then(function (v) {
        if (!v) return;
        if (v === 'lai') { del(NS, k); curKey = k; return oStart(); }
        apply();
      });
    };
    if (typeof startM3AtItem === 'function') { var oItem = startM3AtItem; startM3AtItem = function (it) { curKey = null; return oItem(it); }; }
    var oSel = sel;
    sel = function (c) {
      var r = oSel.apply(this, arguments);
      if (curKey && !(window.DcOnSai && DcOnSai.isReviewing())) set(NS, curKey, { qAns: qAns, sc: sc });
      return r;
    };
  };

  /* ---------- Đảo 2 · Mon4 cách dùng ---------- */
  A['dao2-hailuu-mondai4-cachdung.html'] = function () {
    if (typeof startRound !== 'function' || typeof pick !== 'function') return;
    var NS = 'dao2_m4';
    var curKey = null;
    function lim() { return (document.getElementById('m4Count') || {}).value || 'all'; }
    function wrapStart(orig, keyFn) {
      return function () {
        var args = arguments, k = keyFn.apply(null, args);
        if (!k) { curKey = null; return orig.apply(this, args); }
        var sv = get(NS, k);
        if (!sv || !sv.qAns || !sv.qAns.some(function (a) { return a !== undefined && a !== null; })) { curKey = k; return orig.apply(this, args); }
        var done = 0, cor = 0, nx = -1, n = sv.n;
        for (var i = 0; i < n; i++) { var a = sv.qAns[i]; if (a === undefined || a === null) { if (nx < 0) nx = i; continue; } done++; if (sv.c && a === sv.c[i]) cor++; }
        ask({ title: k.slice(2).split('|')[0].replace('__ALL__', 'Tất cả').split(',').join('・') + ' — bạn đã làm đề này', done: done, total: n, correct: cor, next: Math.max(nx, 0) }).then(function (v) {
          if (!v) return;
          if (v === 'lai') { del(NS, k); curKey = k; return orig.apply(null, args); }
          orig.apply(null, args); curKey = k;
          if (shuffled.length !== n) return;
          qAns = sv.qAns.map(function (a) { return a === null ? undefined : a; });
          score = sv.score || 0; cur = Math.max(nx, 0); showQ();
        });
      };
    }
    startRound = wrapStart(startRound, function (r, j) { return (j == null && allData[r] || r === '__ALL__') ? 'r:' + r + '|' + lim() : null; });
    if (typeof startSelected === 'function') startSelected = wrapStart(startSelected, function () { return selRounds.size ? 's:' + Array.from(selRounds).sort().join(',') + '|' + lim() : null; });
    var oPick = pick;
    pick = function (chosen, replay) {
      var r = oPick.apply(this, arguments);
      if (!replay && curKey && !(window.DcOnSai && DcOnSai.isReviewing())) {
        var arr = []; for (var i = 0; i < shuffled.length; i++) arr.push(qAns[i] === undefined ? null : qAns[i]);
        set(NS, curKey, { qAns: arr, c: shuffled.map(function (q) { return q.c; }), score: score, n: shuffled.length });
      }
      return r;
    };
  };

  /* ---------- Đảo 10 · Đại chiến đề thi: lưu đáp án từng kỳ × Mondai + thanh ⬆ ⬇ ---------- */
  A['dao10-daichien-dethi.html'] = function () {
    if (typeof state === 'undefined' || typeof render !== 'function' || typeof trackAnswer !== 'function') return;
    var NS = 'dao10_dethi';
    function on() { return state.exam && state.exam !== '__review__' && state.mon && state.mon !== 'saidung' && quizView === 'practice' && FULL_DATA[state.exam] && Array.isArray(FULL_DATA[state.exam][state.mon]); }
    function K() { return state.exam + '|' + state.mon; }
    function arr() { return FULL_DATA[state.exam][state.mon]; }
    function stats(sv) {
      var a = arr(), done = 0, cor = 0, nx = -1;
      for (var i = 0; i < a.length; i++) {
        var c = sv[i];
        if (c === undefined || c === null) { if (nx < 0) nx = i; continue; }
        done++; try { if (isAnsCorrect(state.mon, a[i], c)) cor++; } catch (e) { }
      }
      return { done: done, cor: cor, nx: nx, total: a.length };
    }
    // ghi đáp án
    var oTrack = trackAnswer;
    trackAnswer = function (mon, item, ch) {
      var r = oTrack.apply(this, arguments);
      if (on() && mon === state.mon) { var sv = get(NS, K()) || {}; sv[state.idx] = ch; set(NS, K(), sv); }
      return r;
    };
    // hiện lại đáp án đã chọn + vẽ thanh số câu
    var oRender = render;
    render = function () {
      if (state.chosen === null && on()) { var sv = get(NS, K()); if (sv && sv[state.idx] !== undefined && sv[state.idx] !== null) state.chosen = sv[state.idx]; }
      var x = oRender.apply(this, arguments);
      try { drawNav(); } catch (e) { }
      return x;
    };
    // đổi kỳ / đổi Mondai → hỏi làm tiếp hay làm lại
    function check() {
      if (!on()) return;
      var sv = get(NS, K()); if (!sv) return;
      var s = stats(sv); if (!s.done) return;
      var lab = 'Kỳ ' + state.exam + ' · ' + ((typeof MON_LABELS !== 'undefined' && MON_LABELS[state.mon]) || state.mon);
      ask({ title: lab, done: s.done, total: s.total, correct: s.cor, next: Math.max(s.nx, 0) }).then(function (v) {
        if (!v) return;
        if (v === 'lai') { del(NS, K()); state.idx = 0; }
        else state.idx = s.nx < 0 ? 0 : s.nx;
        state.chosen = null; render(); try { saveDethiProgress(); } catch (e) { }
      });
    }
    var sel = document.getElementById('examSelect'), seg = document.getElementById('monSeg');
    if (sel) sel.addEventListener('change', function () { setTimeout(check, 0); });
    if (seg) seg.addEventListener('click', function (e) { if (e.target.closest('button')) setTimeout(check, 0); });

    // thanh ⬆ | số câu | ⏭ Chưa làm | ↺ | ⬇
    addCss();
    var nav = document.createElement('div'); nav.className = 'tt-nav'; nav.id = 'ttNav';
    nav.innerHTML = '<button class="tt-nb" data-a="top" title="Lên đầu trang">⬆</button><div class="tt-sc" id="ttSc"></div>' +
      '<button class="tt-nb wide" data-a="next" title="Nhảy tới câu chưa làm">⏭ Chưa làm</button>' +
      '<button class="tt-nb" data-a="reset" title="Làm lại phần này">↺</button>' +
      '<button class="tt-nb" data-a="bot" title="Xuống cuối trang">⬇</button>';
    var top = document.getElementById('topNav');
    if (top && top.parentNode) top.parentNode.insertBefore(nav, top); else return;
    nav.addEventListener('click', function (e) {
      var n = e.target.closest('.tt-n'), b = e.target.closest('[data-a]');
      if (n) { state.idx = +n.getAttribute('data-i'); state.chosen = null; render(); try { saveDethiProgress(); } catch (x) { } return; }
      if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'top') scrollTo({ top: 0, behavior: 'smooth' });
      else if (a === 'bot') scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
      else if (a === 'next') {
        var sv = get(NS, K()) || {}, L = arr().length;
        for (var k = 1; k <= L; k++) { var i = (state.idx + k) % L; if (sv[i] === undefined || sv[i] === null) { state.idx = i; state.chosen = null; render(); return; } }
        alert('Bạn đã làm hết phần này 🎉');
      } else if (a === 'reset') {
        if (!confirm('Làm lại toàn bộ phần này? (đáp án đã lưu sẽ bị xóa)')) return;
        del(NS, K()); state.idx = 0; state.chosen = null; render();
      }
    });
    var lastSig = '';
    function drawNav() {
      if (!on()) { nav.style.display = 'none'; return; }
      nav.style.display = 'flex';
      var sv = get(NS, K()) || {}, a = arr(), sc = document.getElementById('ttSc');
      var sig = K() + '|' + a.length;
      if (sig !== lastSig) { lastSig = sig; sc.innerHTML = a.map(function (_, i) { return '<button class="tt-n" data-i="' + i + '">' + (i + 1) + '</button>'; }).join(''); }
      var bs = sc.children;
      for (var i = 0; i < bs.length; i++) {
        var c = sv[i], cl = 'tt-n';
        if (c !== undefined && c !== null) { var ok = false; try { ok = isAnsCorrect(state.mon, a[i], c); } catch (e) { } cl += ok ? ' cc' : ' cw'; }
        if (i === state.idx) cl += ' cur';
        bs[i].className = cl;
      }
      var cb = bs[state.idx]; if (cb) sc.scrollLeft = cb.offsetLeft - sc.clientWidth / 2 + cb.clientWidth / 2;
    }
    drawNav();
  };

  /* ---------- Đảo 10 · Từ vựng 30 vòng: lưu đáp án từng phần (回 × 問題) + thanh số câu ---------- */
  A['dao10-daichien-tuvung30.html'] = function () {
    if (typeof restart !== 'function' || typeof choose !== 'function' || typeof Q === 'undefined') return;
    var NS = 'dao10_tv30';
    function K() { return selKai + '|' + selMon; }
    function on() { return !reviewMode && pool.length > 0; }
    function sv() { return get(NS, K()) || {}; }
    function stats() {
      var s = sv(), done = 0, cor = 0, nx = -1;
      for (var i = 0; i < pool.length; i++) {
        var a = s[Q.indexOf(pool[i])];
        if (!a) { if (nx < 0) nx = i; continue; }
        done++; if (a[1]) cor++;
      }
      return { done: done, cor: cor, nx: nx, total: pool.length };
    }
    function label() {
      var k = selKai === 'all' ? 'Tất cả 回' : '第' + selKai + '回';
      var m = selMon === 'all' ? '全問題' : (BL[selMon] || selMon);
      return k + ' · ' + m;
    }
    // đồng bộ ✅/❌ theo đáp án đã lưu
    var oUpd = updStats;
    updStats = function () {
      if (on()) { var s = stats(); ok = s.cor; ng = s.done - s.cor; }
      var r = oUpd.apply(this, arguments);
      try { drawNav(); } catch (e) { }
      return r;
    };
    // ghi đáp án
    var oChoose = choose;
    choose = function (btn, sel, ans) {
      if (answered) return;
      var q = pool[idx];
      var r = oChoose.apply(this, arguments);
      if (on() && q) { var s = sv(); s[Q.indexOf(q)] = [btn.textContent.trim(), sel === ans ? 1 : 0]; set(NS, K(), s); }
      updStats();
      return r;
    };
    // câu đã làm → hiện lại đáp án đã chọn + giải thích
    var oRender = render;
    render = function () {
      var r = oRender.apply(this, arguments);
      if (on() && idx < pool.length) {
        var q = pool[idx], a = sv()[Q.indexOf(q)];
        if (a) {
          answered = true;
          document.querySelectorAll('.opt').forEach(function (b) {
            b.disabled = true; var t = b.textContent.trim();
            if (t === q.ans) b.classList.add('ok'); else if (t === a[0]) b.classList.add('ng');
          });
          var ex = document.getElementById('expl'); if (ex) ex.classList.add('show');
          var nx = document.getElementById('nxt'); if (nx) nx.style.display = 'block';
        }
      }
      try { drawNav(); } catch (e) { }
      return r;
    };
    // vào phần đã làm → hỏi làm tiếp / làm lại
    function check() {
      if (!on()) return;
      var s = stats(); if (!s.done) return;
      ask({ title: label(), done: s.done, total: s.total, correct: s.cor, next: Math.max(s.nx, 0) }).then(function (v) {
        if (!v) return;
        if (v === 'lai') { del(NS, K()); wrongList = []; idx = 0; }
        else idx = s.nx < 0 ? 0 : s.nx;
        answered = false; render(); updStats(); scrollTo(0, 0);
      });
    }
    var oRestart = restart;
    restart = function () { var r = oRestart.apply(this, arguments); check(); return r; };

    // thanh ⬆ | số câu | ⏭ Chưa làm | ↺ | ⬇
    addCss();
    var nav = document.createElement('div'); nav.className = 'tt-nav'; nav.id = 'ttNav';
    nav.innerHTML = '<button class="tt-nb" data-a="top" title="Lên đầu trang">⬆</button><div class="tt-sc" id="ttSc"></div>' +
      '<button class="tt-nb wide" data-a="next" title="Nhảy tới câu chưa làm">⏭ Chưa làm</button>' +
      '<button class="tt-nb" data-a="reset" title="Làm lại phần này">↺</button>' +
      '<button class="tt-nb" data-a="bot" title="Xuống cuối trang">⬇</button>';
    var area = document.getElementById('area');
    if (!area || !area.parentNode) return;
    area.parentNode.insertBefore(nav, area);
    nav.addEventListener('click', function (e) {
      var n = e.target.closest('.tt-n'), b = e.target.closest('[data-a]');
      if (n) { idx = +n.getAttribute('data-i'); answered = false; render(); updStats(); return; }
      if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'top') scrollTo({ top: 0, behavior: 'smooth' });
      else if (a === 'bot') scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
      else if (a === 'next') {
        var s = sv(), L = pool.length;
        for (var k = 1; k <= L; k++) { var i = (idx + k) % L; if (!s[Q.indexOf(pool[i])]) { idx = i; answered = false; render(); updStats(); return; } }
        alert('Bạn đã làm hết phần này 🎉');
      } else if (a === 'reset') {
        if (!confirm('Làm lại toàn bộ phần ' + label() + '? (đáp án đã lưu của phần này sẽ bị xóa)')) return;
        del(NS, K()); wrongList = []; idx = 0; answered = false; render(); updStats();
      }
    });
    var lastSig = '';
    function drawNav() {
      if (!on()) { nav.style.display = 'none'; return; }
      nav.style.display = 'flex';
      var s = sv(), sc = document.getElementById('ttSc');
      var sig = K() + '|' + pool.length;
      if (sig !== lastSig) { lastSig = sig; sc.innerHTML = pool.map(function (_, i) { return '<button class="tt-n" data-i="' + i + '">' + (i + 1) + '</button>'; }).join(''); }
      var bs = sc.children;
      for (var i = 0; i < bs.length; i++) {
        var a = s[Q.indexOf(pool[i])], cl = 'tt-n';
        if (a) cl += a[1] ? ' cc' : ' cw';
        if (i === idx) cl += ' cur';
        bs[i].className = cl;
      }
      var cb = bs[idx]; if (cb) sc.scrollLeft = cb.offsetLeft - sc.clientWidth / 2 + cb.clientWidth / 2;
    }
    // trang đã dựng xong trước khi script này chạy → cập nhật + hỏi cho phần đang mở
    render(); updStats(); check();
  };

  function boot() { var f = A[PAGE]; if (f) try { f(); } catch (e) { if (window.console) console.warn('tien-trinh', e); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
