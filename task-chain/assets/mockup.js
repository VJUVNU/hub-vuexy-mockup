(function () {
  'use strict';
  var d = document, html = d.documentElement, body = d.body;
  var page = JSON.parse(d.getElementById('cv-page').textContent);
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  function load(k, v) { try { return JSON.parse(localStorage.getItem('cv-' + k)) || v; } catch (e) { return v; } }
  function save(k, v) { try { localStorage.setItem('cv-' + k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }

  /* ----- Mức xem ----- */
  function level() { return html.dataset.level; }
  function applyLevel(l) {
    if (l) { html.dataset.level = l; save('muc', l); }
    var share = load('share', { yen: true });
    $$('[data-share]').forEach(function (i) { i.checked = !!share[i.dataset.share]; sw(i); });
    $$('[data-guarded]').forEach(function (n) { n.dataset.full = level() === 'b' || (level() === 'c' && share[n.dataset.guarded]) ? '1' : '0'; });
    $$('.demo [data-muc-pick]').forEach(function (b) { b.setAttribute('aria-current', String(b.dataset.mucPick === level())); });
  }
  function sw(i) { var b = i.closest('.MuiSwitch-switchBase'); if (b) b.classList.toggle('Mui-checked', i.checked); }

  /* ----- Mở nhánh ----- */
  function shown(row, get) {
    for (var p = row.dataset.parent; p; ) {
      if (p === 'root') return true;
      var up = get(p); if (!up || up.dataset.open !== '1') return false;
      p = up.dataset.parent;
    }
    return true;
  }
  function tree(card) {
    var get = function (k) { return $('[data-cv-row="' + k + '"]', card); };
    $$('.cv-item', card).forEach(function (r) {
      r.hidden = !(r.dataset.cvRow === 'root' || (shown(r, get) && (card.dataset.others === '1' || !r.dataset.other)));
      var t = $(':scope > .cv-toggle', r); if (t) t.setAttribute('aria-expanded', String(r.dataset.open === '1'));
    });
  }
  function list(tb) {
    var head = $('.cv-toggle-row', tb); if (!head) return;
    var on = head.closest('tr').dataset.open === '1', get = function (k) { return $('[data-cv-row="' + k + '"]', tb); };
    head.setAttribute('aria-expanded', String(on));
    head.title = on ? 'Thu gọn chuỗi việc' : 'Mở chuỗi việc'; head.setAttribute('aria-label', head.title);
    $$('.cv-tr', tb).forEach(function (r) {
      r.hidden = !(on && shown(r, get));
      var t = $('.cv-toggle', r); if (t) { t.setAttribute('aria-expanded', String(r.dataset.open === '1')); $('td', r).style.setProperty('--cv-x', t.offsetLeft + 11 + 'px'); }
    });
  }
  function redraw() { $$('.cv-card').forEach(tree); $$('tbody').forEach(list); }
  function lock(t) { /* giữ nguyên bề rộng cột khi mở nhánh */
    if (!t || t.style.tableLayout) return;
    var th = $$('thead th', t), w = th.map(function (h) { return h.getBoundingClientRect().width; });
    th.forEach(function (h, i) { h.dataset.w = h.style.width; h.style.width = w[i] + 'px'; }); t.style.tableLayout = 'fixed';
  }
  function unlock() { $$('table').forEach(function (t) { if (!t.style.tableLayout) return; t.style.tableLayout = ''; $$('thead th', t).forEach(function (h) { h.style.width = h.dataset.w || ''; }); }); }
  window.addEventListener('resize', unlock);
  function flip(el) { el.dataset.open = el.dataset.open === '1' ? '0' : '1'; }
  function fold(b, el, open) { b.setAttribute('aria-expanded', String(open)); el.hidden = !open; }

  /* ----- Đưa kết quả vào câu trả lời ----- */
  function noteBox() { return $$('.case-step-card').filter(function (c) { return !c.hidden; }).map(function (c) { return $('textarea:not([aria-hidden])', c); })[0]; }
  function grow(t) { t.style.height = 'auto'; t.style.height = Math.max(t.scrollHeight, 84) + 'px'; }
  function chips(card) { return $$('.MuiChip-deletable', card || d); }
  function count(card) {
    var n = chips(card).filter(function (c) { return !c.hidden; }).length;
    $$('.MuiTypography-caption', card).forEach(function (e) { if (/^\d+\/10 /.test(e.textContent)) e.textContent = e.textContent.replace(/^\d+/, n); });
  }
  function use(b) {
    var r = b.closest('.cv-result'), c = b.closest('.case-step-card'), t = $('textarea:not([aria-hidden])', c), files = JSON.parse(r.dataset.files);
    t.value = (t.value.trim() ? t.value.trim() + '\n\n' : '') + r.dataset.result;
    grow(t);
    chips(c).forEach(function (x) { if (files.indexOf(x.getAttribute('aria-label')) >= 0) { x.hidden = false; x.style.display = ''; } });
    count(c); b.hidden = true; $('.cv-used', r).hidden = false;
  }

  /* ----- Thẻ tab, ô chọn phản hồi, hộp xác nhận ----- */
  function variant(kind, i) { $$('.cv-variant[data-kind="' + kind + '"]').forEach(function (v) { v.hidden = +v.dataset.i !== i; }); }
  function dialog(on) { var v = $('.cv-dialog'); if (v) v.hidden = !on; }
  function submit() {
    var c = $$('.case-step-card').filter(function (x) { return x.offsetParent; })[0], t = c && $('textarea:not([aria-hidden])', c);
    save('sent', { text: t ? t.value : '', files: c ? chips(c).filter(function (x) { return !x.hidden; }).map(function (x) { return x.getAttribute('aria-label'); }) : [] });
    location.href = page.sentUrl;
  }

  d.addEventListener('click', function (e) {
    var x = e.target.closest('[data-cv]'), a;
    if (x) {
      var k = x.dataset.cv;
      e.preventDefault(); e.stopPropagation();
      if (k === 'list-toggle' || k === 'row-toggle') { lock(x.closest('table')); flip(x.closest('tr, .cv-item')); redraw(); }
      if (k === 'detail') fold(x, $('.cv-detail', x.parentNode), x.getAttribute('aria-expanded') !== 'true');
      if (k === 'root-toggle') { var rt = x.closest('.cv-root'), lk = $('.cv-linkbtn', rt); flip(rt); $('.cv-root-head', rt).setAttribute('aria-expanded', String(rt.dataset.open === '1')); lk.textContent = rt.dataset.open === '1' ? lk.dataset.less : lk.dataset.more; }
      if (k === 'others') { var c = x.closest('.cv-card'); c.dataset.others = c.dataset.others === '1' ? '0' : '1'; x.textContent = c.dataset.others === '1' ? x.dataset.less : x.dataset.more; if (c.dataset.others === '1') { var s = $('[data-cv-row="son"]', c); if (s) s.dataset.open = '1'; } redraw(); }
      if (k === 'use') use(x);
      return;
    }
    if ((a = e.target.closest('.demo'))) return;
    if ((a = e.target.closest('[role="tab"]')) && a.closest('.cv-variant')) { variant('tabs', $$('[role="tab"]', a.closest('[role="tablist"]')).indexOf(a)); return; }
    if ((a = e.target.closest('.MuiChip-deleteIcon'))) { a.closest('.MuiChip-root').hidden = true; a.closest('.MuiChip-root').style.display = 'none'; count(a.closest('.case-step-card')); return; }
    if (e.target.closest('.cv-dialog')) {
      var b = e.target.closest('button'); if (!b && !e.target.closest('.MuiDialog-paper')) return dialog(false);
      if (b) { if (/MuiButton-(contained|variantContained)/.test(b.className)) submit(); else dialog(false); }
      return;
    }
    if ((a = e.target.closest('.case-step-card button[type="submit"]'))) { e.preventDefault(); if (page.sentUrl) dialog(true); return; }
    if ((a = e.target.closest('.case-go-to-form button'))) { $('#case-step').scrollIntoView({ behavior: 'smooth' }); return; }
    if ((a = e.target.closest('[data-href]')) && !e.target.closest('label')) {
      var u = page.cases[a.dataset.href]; e.preventDefault(); if (u) location.href = u; return;
    }
    if ((a = e.target.closest('a[href="#"]'))) e.preventDefault();
  });
  d.addEventListener('change', function (e) {
    var i = e.target;
    if (i.dataset.share) { var s = load('share', { yen: true }); s[i.dataset.share] = i.checked; save('share', s); applyLevel(); }
    if (i.type === 'radio' && i.closest('.cv-variant')) { var n = $$('input[type="radio"]', i.closest('[role="radiogroup"]')).indexOf(i); variant('step', n); $$('.cv-variant[data-kind="step"]').forEach(function (v) { $$('input[type="radio"]', v).forEach(function (r, j) { r.checked = j === +v.dataset.i; }); }); }
  });
  d.addEventListener('input', function (e) { if (e.target.tagName === 'TEXTAREA') grow(e.target); });
  d.addEventListener('submit', function (e) { e.preventDefault(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { dialog(false); panel(false); } });

  /* ----- Sau khi gửi: hiện đúng câu trả lời và tệp đã chọn ----- */
  if (page.sent) {
    var s = load('sent', null);
    if (s && s.text) $$('.case-reading, [data-sent]').forEach(function (n) { if (n.textContent.indexOf(page.sentStart) === 0) n.textContent = s.text; });
    if (s) $$('[data-cv-row="son"] [data-file]').forEach(function (f) { if (s.files.indexOf(f.dataset.file) < 0) f.style.display = 'none'; });
  }

  /* ----- Công cụ demo ----- */
  function li(items) { return '<ul>' + items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>'; }
  function link(u, t, cur) { return '<a href="' + u + '" aria-current="' + !!cur + '">' + t + '</a>'; }
  var demo = d.createElement('div'); demo.className = 'demo';
  demo.innerHTML = '<div class="demo-panel" hidden><h2>Vai</h2>' + li(page.roles.map(function (r) { return link(r.url, r.label, r.current); })) +
    '<h2>Màn</h2>' + li(page.screens.map(function (r) { return link(r.url, r.label, r.current); })) +
    '<h2>Người giao gốc được xem</h2>' + li([['a', 'a. Tên, trạng thái, hạn'], ['b', 'b. Cả kết quả'], ['c', 'c. Kết quả được chia sẻ']].map(function (m) { return '<button type="button" data-muc-pick="' + m[0] + '">' + m[1] + '</button>'; })) +
    '<button type="button" class="demo-reset">Làm lại từ đầu</button></div><button type="button" class="demo-btn" aria-expanded="false">Demo</button>';
  body.appendChild(demo);
  function panel(on) { $('.demo-panel').hidden = !on; $('.demo-btn').setAttribute('aria-expanded', String(on)); }
  demo.addEventListener('click', function (e) {
    var m = e.target.closest('[data-muc-pick]');
    if (m) applyLevel(m.dataset.mucPick);
    if (e.target.closest('.demo-btn')) panel($('.demo-panel').hidden);
    if (e.target.closest('.demo-reset')) { ['muc', 'share', 'sent'].forEach(function (k) { localStorage.removeItem('cv-' + k); }); location.href = page.startUrl; }
  });

  chips().forEach(function (c) { c.hidden = true; c.style.display = 'none'; });
  $$('.case-step-card').forEach(count);
  applyLevel(); redraw();
  if (location.hash === '#case-step') setTimeout(function () { $('#case-step').scrollIntoView(); }, 60);
  html.dataset.ready = '1';
})();
