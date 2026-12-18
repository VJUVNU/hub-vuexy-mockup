(function () {
  var ICON = {
    dashboard: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    requests: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    tasks: '<path d="M4 13h4l2 3h4l2-3h4M4 13l2-8h12l2 8v6H4z"/>',
    ai: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 4v4M9 14h.01M15 14h.01"/>',
    data: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    schedule: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    office: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    review: '<path d="M14 3H6a1 1 0 0 0-1 1v16h7M14 3l5 5v3M14 3v5h5"/><circle cx="17" cy="17" r="3"/><path d="m21 21-1.8-1.8"/>',
    meetings: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    google: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
    reports: '<path d="M3 3v18h18M7 16V10M12 16V6M17 16v-4"/>',
    contacts: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M16 4a3.5 3.5 0 0 1 0 7M18 14.5c2.4.5 4 2.3 4 5.5"/>',
    catalog: '<path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z"/>',
    links: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    lang: '<path d="M4 5h8M8 3v2M6 5c0 4 3 7 6 8M10 5c0 4-3 7-6 8M13 21l4-10 4 10M14.5 17h5"/>',
    grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>'
  };

  function svg(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + '</svg>';
  }
  window.hubIcon = svg;

  var NAV = [
    ['dashboard', 'Dashboard', 'dashboard.html', 'dashboard'],
    ['requests', 'My Requests', 'requests.html', 'requests'],
    ['tasks', 'My Tasks', 'tasks.html', 'tasks'],
    ['ai', 'AI Chat', 'ai-chat.html', 'ai'],
    null,
    ['data', 'Data Hub', 'data-hub.html', 'data'],
    ['schedule', 'Work Schedule', 'work-schedule.html', 'schedule'],
    ['office', 'E-Office', 'office.html', 'office'],
    ['review', 'Document Review', 'document-review.html', 'review'],
    ['meetings', 'Online Meetings', 'online-meetings.html', 'meetings'],
    ['google', 'Google Workspace', 'google-workspace.html', 'google'],
    ['profile', 'My profile', 'my-profile.html', 'profile'],
    ['reports', 'Workflow Reports', 'workflow-reports.html', 'reports'],
    ['contacts', 'Contact Directory', 'contact-directory.html', 'contacts'],
    ['catalog', 'VNU Catalogs', 'vnu-catalog.html', 'catalog'],
    ['links', 'Shortlinks', 'shortlinks.html', 'links']
  ];

  function shell() {
    var page = document.body.getAttribute('data-page');
    var side = document.getElementById('side');
    if (side) {
      var html = '<a class="brand" href="dashboard.html"><span class="logo">VJU</span>VJU Hub</a>';
      NAV.forEach(function (n) {
        if (!n) { html += '<div class="nav-label">APPS</div>'; return; }
        html += '<a class="nav' + (n[0] === page ? ' active' : '') + '" href="' + n[2] + '"' + (n[0] === page ? ' aria-current="page"' : '') + '>' + svg(n[3]) + n[1] + '</a>';
      });
      side.setAttribute('aria-label', 'Main');
      side.innerHTML = html;
    }
    var top = document.getElementById('topbar');
    if (top) {
      top.className = 'topbar';
      top.innerHTML =
        '<div style="display:flex;align-items:center;gap:8px"><button class="ib menu-btn" aria-label="Open menu" data-side-toggle>' + svg('menu') + '</button>' +
        '<span class="when">Wednesday, 16-12-2026 <span>· Vietnam <b>17:15</b> · Japan <b>19:15</b></span></span></div>' +
        '<div class="icons"><button class="ib" aria-label="Language">' + svg('lang') + '</button>' +
        '<button class="ib" aria-label="Apps">' + svg('grid') + '</button>' +
        '<button class="ib" aria-label="Notifications, 9 unread">' + svg('bell') + '<span class="badge-dot">9+</span></button>' +
        '<span class="me" title="Signed in">MK</span></div>';
    }
  }

  function rowsOf(list) {
    return Array.prototype.slice.call(list.querySelectorAll('[data-row]'));
  }

  function applyList(list) {
    var state = list._state || {};
    var shown = 0;
    var rows = rowsOf(list);
    var used = {};
    Object.keys(state).forEach(function (key) {
      used[key] = key === 'q' || rows.some(function (r) { return r.hasAttribute('data-' + key); });
    });
    rows.forEach(function (row) {
      var ok = true;
      Object.keys(state).forEach(function (key) {
        var v = state[key];
        if (!v || v === 'all' || !used[key]) return;
        if (key === 'q') {
          if (row.textContent.toLowerCase().indexOf(v) < 0) ok = false;
          return;
        }
        var have = (row.getAttribute('data-' + key) || '').split(' ');
        if (have.indexOf(v) < 0) ok = false;
      });
      row.classList.toggle('hidden', !ok);
      if (ok) shown++;
    });
    document.querySelectorAll('[data-count-for="' + list.id + '"]').forEach(function (el) {
      el.textContent = shown + ' ' + (el.getAttribute('data-noun') || 'items');
    });
    var empty = document.querySelector('[data-empty-for="' + list.id + '"]');
    if (empty) empty.classList.toggle('hidden', shown > 0);
    list.querySelectorAll('[data-group]').forEach(function (g) {
      var any = g.querySelector('[data-row]:not(.hidden)');
      g.classList.toggle('hidden', !any);
    });
  }

  function setState(listId, key, value) {
    var list = document.getElementById(listId);
    if (!list) return;
    list._state = list._state || {};
    list._state[key] = value;
    applyList(list);
  }

  window.hubFilter = setState;

  function renderChips(pop) {
    var box = document.querySelector('[data-chips-for="' + pop.id + '"]');
    var listId = pop.getAttribute('data-list');
    var parts = [];
    pop.querySelectorAll('[data-key]').forEach(function (ctrl) {
      var key = ctrl.getAttribute('data-key');
      var value = 'all', label = '';
      if (ctrl.tagName === 'SELECT') {
        value = ctrl.value;
        label = ctrl.options[ctrl.selectedIndex].text;
      } else {
        var on = ctrl.querySelector('.opt.on');
        if (on) { value = on.getAttribute('data-value'); label = on.getAttribute('data-label') || on.textContent; }
      }
      setState(listId, key, value);
      if (value && value !== 'all') parts.push({ key: key, name: ctrl.getAttribute('data-name'), label: label, ctrl: ctrl });
    });
    var btnCount = document.querySelector('[data-pop-toggle="' + pop.id + '"] .btn-count');
    if (btnCount) { btnCount.textContent = parts.length; btnCount.classList.toggle('hidden', parts.length === 0); }
    if (!box) return;
    box.classList.toggle('hidden', parts.length === 0);
    box.innerHTML = '';
    parts.forEach(function (p) {
      var chip = document.createElement('span');
      chip.className = 'chip';
      chip.innerHTML = p.name + ': ' + p.label + ' <button aria-label="Remove filter">' + svg('x') + '</button>';
      chip.querySelector('button').addEventListener('click', function () { resetCtrl(p.ctrl); renderChips(pop); });
      box.appendChild(chip);
    });
    if (parts.length) {
      var clear = document.createElement('button');
      clear.className = 'link-btn';
      clear.textContent = 'Clear all';
      clear.addEventListener('click', function () { pop.querySelectorAll('[data-key]').forEach(resetCtrl); renderChips(pop); });
      box.appendChild(clear);
    }
  }

  function resetCtrl(ctrl) {
    if (ctrl.tagName === 'SELECT') { ctrl.selectedIndex = 0; return; }
    ctrl.querySelectorAll('.opt').forEach(function (o, i) { o.classList.toggle('on', i === 0); });
  }

  function closeLayers() {
    document.querySelectorAll('.pop').forEach(function (p) { p.classList.add('hidden'); });
    document.querySelectorAll('.drawer, .modal, .drawer-bg').forEach(function (d) { d.classList.add('hidden'); });
    document.querySelectorAll('[aria-expanded="true"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }

  function toast(text) {
    var t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.textContent = text;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }
  window.hubToast = toast;

  function notes() {
    var tpl = document.getElementById('notes');
    if (!tpl) return;
    var fab = document.createElement('button');
    fab.className = 'notes-fab';
    fab.setAttribute('aria-expanded', 'false');
    fab.innerHTML = svg('info') + 'Đã đơn giản gì';
    var panel = document.createElement('div');
    panel.className = 'notes-panel hidden';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Thay đổi so với bản Vuexy hiện tại');
    panel.innerHTML = tpl.innerHTML;
    fab.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = panel.classList.toggle('hidden') === false;
      fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    panel.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', function () { panel.classList.add('hidden'); fab.setAttribute('aria-expanded', 'false'); });
    document.body.appendChild(panel);
    document.body.appendChild(fab);
  }

  function sortTable(th) {
    var table = th.closest('table');
    var idx = Array.prototype.indexOf.call(th.parentNode.children, th);
    var asc = th.getAttribute('aria-sort') !== 'ascending';
    table.querySelectorAll('th').forEach(function (h) { h.removeAttribute('aria-sort'); var a = h.querySelector('.arr'); if (a) a.remove(); });
    th.setAttribute('aria-sort', asc ? 'ascending' : 'descending');
    th.insertAdjacentHTML('beforeend', '<span class="arr"> ' + (asc ? '↑' : '↓') + '</span>');
    table.querySelectorAll('tbody').forEach(function (body) {
      var rows = Array.prototype.slice.call(body.rows);
      rows.sort(function (a, b) {
        var x = a.cells[idx], y = b.cells[idx];
        var vx = x.getAttribute('data-v') || x.textContent.trim();
        var vy = y.getAttribute('data-v') || y.textContent.trim();
        var nx = parseFloat(vx), ny = parseFloat(vy);
        var c = (!isNaN(nx) && !isNaN(ny)) ? nx - ny : vx.localeCompare(vy, 'vi');
        return asc ? c : -c;
      });
      rows.forEach(function (r) { body.appendChild(r); });
    });
  }

  function wire() {
    document.addEventListener('click', function (e) {
      var t = e.target;

      var sideBtn = t.closest('[data-side-toggle]');
      if (sideBtn) { document.body.classList.toggle('side-open'); e.stopPropagation(); return; }
      if (document.body.classList.contains('side-open') && !t.closest('.side')) document.body.classList.remove('side-open');

      var seg = t.closest('[data-tab]');
      if (seg) {
        var group = seg.parentNode;
        group.querySelectorAll('[data-tab]').forEach(function (b) { b.classList.toggle('on', b === seg); b.setAttribute('aria-selected', b === seg ? 'true' : 'false'); });
        var listId = group.getAttribute('data-list');
        if (listId) setState(listId, group.getAttribute('data-key') || 'status', seg.getAttribute('data-tab'));
        var panels = group.getAttribute('data-panels');
        if (panels) document.querySelectorAll('[data-panel-of="' + panels + '"]').forEach(function (p) { p.classList.toggle('hidden', p.getAttribute('data-panel') !== seg.getAttribute('data-tab')); });
        return;
      }

      var opt = t.closest('.opt');
      if (opt) { opt.parentNode.querySelectorAll('.opt').forEach(function (o) { o.classList.toggle('on', o === opt); }); return; }

      var popBtn = t.closest('[data-pop-toggle]');
      if (popBtn) {
        e.stopPropagation();
        var pop = document.getElementById(popBtn.getAttribute('data-pop-toggle'));
        var willOpen = pop.classList.contains('hidden');
        closeLayers();
        if (willOpen) { pop.classList.remove('hidden'); popBtn.setAttribute('aria-expanded', 'true'); }
        return;
      }

      var apply = t.closest('[data-pop-apply]');
      if (apply) { var p = apply.closest('.pop'); renderChips(p); p.classList.add('hidden'); return; }
      var reset = t.closest('[data-pop-reset]');
      if (reset) { var rp = reset.closest('.pop'); rp.querySelectorAll('[data-key]').forEach(resetCtrl); return; }

      var openLayer = t.closest('[data-open]');
      if (openLayer) {
        e.preventDefault();
        e.stopPropagation();
        closeLayers();
        var layer = document.getElementById(openLayer.getAttribute('data-open'));
        layer.classList.remove('hidden');
        var bg = document.querySelector('.drawer-bg');
        if (bg) bg.classList.remove('hidden');
        var focus = layer.querySelector('input, textarea, select, button');
        if (focus) focus.focus();
        return;
      }
      if (t.closest('[data-close]') || t.classList.contains('drawer-bg')) { closeLayers(); return; }

      var toastBtn = t.closest('[data-toast]');
      if (toastBtn) { toast(toastBtn.getAttribute('data-toast')); return; }

      var th = t.closest('th.sort');
      if (th) { sortTable(th); return; }

      var expand = t.closest('[data-toggle]');
      if (expand) {
        var target = document.getElementById(expand.getAttribute('data-toggle'));
        var hidden = target.classList.toggle('hidden');
        expand.setAttribute('aria-expanded', hidden ? 'false' : 'true');
        var label = expand.getAttribute(hidden ? 'data-closed' : 'data-opened');
        if (label) expand.querySelector('.lbl-t').textContent = label;
        return;
      }

      var row = t.closest('[data-href]');
      if (row && !t.closest('a, button, input, select, label')) { location.href = row.getAttribute('data-href'); return; }

      if (!t.closest('.pop, .drawer, .modal')) {
        document.querySelectorAll('.pop').forEach(function (pp) { pp.classList.add('hidden'); });
        document.querySelectorAll('[data-pop-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeLayers(); document.body.classList.remove('side-open'); }
      if (e.key === 'Enter' && e.target.matches && e.target.matches('tr[data-href]')) location.href = e.target.getAttribute('data-href');
    });

    document.querySelectorAll('[data-search]').forEach(function (input) {
      input.addEventListener('input', function () { setState(input.getAttribute('data-search'), 'q', input.value.trim().toLowerCase()); });
    });

    document.querySelectorAll('tr[data-href]').forEach(function (r) { r.setAttribute('tabindex', '0'); });

    document.querySelectorAll('[data-initial-tab]').forEach(function (g) {
      var b = g.querySelector('[data-tab="' + g.getAttribute('data-initial-tab') + '"]');
      if (b) b.click();
    });
    document.querySelectorAll('[data-list-auto]').forEach(applyList);
  }

  document.addEventListener('DOMContentLoaded', function () { shell(); wire(); notes(); });
})();
