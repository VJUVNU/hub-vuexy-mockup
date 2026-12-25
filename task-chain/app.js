(function () {
  var D = window.DATA, P = D.PEOPLE, ROOT = D.ROOT, ROLES = D.ROLES;
  var MID = 'TA-2026-900102', LEAF = 'TA-2026-900104';

  /* Trạng thái mockup (mất khi tải lại trang) */
  var ui = {
    open: {}, nodes: {}, chains: { root: true },
    share: { 'TA-2026-900101': true, 'TA-2026-900102': false, 'TA-2026-900103': false, 'TA-2026-900104': false, 'TA-2026-900105': false },
    answer: '', files: [], used: {}, sent: false, pane: 'overview'
  };

  var STATE = {
    done: ['green', 'Đã xong'], review: ['indigo', 'Chờ duyệt'], progress: ['amber', 'Đang làm'],
    late: ['red', 'Quá hạn'], rework: ['red', 'Làm lại · vòng 2']
  };

  /* ---------- Đường dẫn ---------- */
  function route() {
    var h = location.hash.replace(/^#\/?/, ''), q = {};
    var parts = h.split('?');
    (parts[1] || '').split('&').forEach(function (kv) { var a = kv.split('='); if (a[0]) q[a[0]] = a[1]; });
    var seg = parts[0].split('/');
    return {
      page: seg[0] === 'requests' || seg[0] === 'case' ? seg[0] : 'tasks',
      code: seg[1] || null,
      execute: seg[2] === 'execute',
      role: ROLES[q.v] ? q.v : 'tiep',
      level: /^[abc]$/.test(q.m) ? q.m : 'a',
      group: q.g !== '0'
    };
  }
  function href(o) {
    var r = route(), k;
    for (k in o) r[k] = o[k];
    var path = r.page === 'case' ? 'case/' + r.code + (r.execute ? '/execute' : '') : r.page;
    return '#/' + path + '?v=' + r.role + '&m=' + r.level + '&g=' + (r.group ? 1 : 0);
  }
  function go(o) { location.hash = href(o); }

  /* ---------- Trợ giúp ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function name(id, role) { return ROLES[role].me === id ? 'Bạn' : P[id].name; }
  function initials(id) { var w = P[id].name.split(' '); return w[w.length - 2].charAt(0) + w[w.length - 1].charAt(0); }
  function av(id) { return '<span class="av" title="' + P[id].name + '">' + initials(id) + '</span>'; }
  function tag(state) { return '<span class="tag ' + STATE[state][0] + '">' + STATE[state][1] + '</span>'; }
  function due(d, state) {
    if (state === 'done') return '<span class="muted">Hạn ' + d + '</span>';
    var late = state === 'late';
    return '<span class="' + (late ? 'late' : '') + '">Hạn ' + d + (late ? ' · quá hạn' : '') + '</span>';
  }
  function fileChips(files) {
    if (!files.length) return '';
    return '<div class="files">' + files.map(function (f) {
      return '<span class="file"><b>' + f.split('.').pop() + '</b>' + esc(f) + '</span>';
    }).join('') + '</div>';
  }
  function kid(code) { return D.KIDS.filter(function (k) { return k.code === code; })[0]; }
  function childrenOf(code) { return D.KIDS.filter(function (k) { return k.parent === code; }); }
  function descendants(code) {
    var out = [];
    childrenOf(code).forEach(function (c) { out.push(c); out = out.concat(descendants(c.code)); });
    return out;
  }
  function parts() {
    return D.PARTS.map(function (p) {
      if (p.who !== 'son' || !ui.sent) return p;
      return { id: p.id, code: p.code, who: p.who, unit: p.unit, due: p.due, state: 'review', sent: '25/12/2026', result: ui.answer, files: ui.files.map(function (f) { return f.name; }) };
    });
  }
  function doneCount(list) { return list.filter(function (x) { return x.state === 'done'; }).length; }
  function progress(list) {
    if (!list.length) return '';
    var d = doneCount(list);
    return '<span class="prog"><span class="bar"><span style="width:' + (100 * d / list.length) + '%"></span></span>đã xong ' + d + '/' + list.length + '</span>';
  }

  /* ---------- Quyền xem: một chỗ duy nhất ---------- */
  function canSeeNode(role, k) {
    if (role === 'goc' || role === 'tiep') return true;
    return k.who === ROLES.lam.me;
  }
  function access(role, k, level) {
    var me = ROLES[role].me;
    if (role === 'tiep') return { ask: true, result: true, open: true };
    if (role === 'lam') { var mine = k.who === me; return { ask: mine, result: mine, open: mine }; }
    var result = level === 'b' || (level === 'c' && ui.share[k.code]);
    return { ask: false, result: result, open: false };
  }
  function canSeePart(role, p) {
    if (role === 'goc') return true;
    if (role === 'tiep') return p.who === 'son';
    return false;
  }
  function canOpenCase(role, code) {
    if (code === ROOT.code) return role !== 'lam';
    var k = kid(code);
    if (!k) return false;
    return role === 'tiep' || (role === 'lam' && k.who === ROLES.lam.me);
  }
  function myCase(role) { return role === 'lam' ? LEAF : ROOT.code; }

  /* ---------- Khung trang ---------- */
  function shell(r) {
    var seg = function (label, items, extra) {
      return '<div class="grp' + (extra || '') + '"><span class="k">' + label + '</span>' + items.map(function (i) {
        return '<button data-go=\'' + JSON.stringify(i[1]) + '\' class="' + (i[2] ? 'on' : '') + '">' + i[0] + '</button>';
      }).join('') + '</div>';
    };
    var isCase = function (c) { return r.page === 'case' && r.code === c && !r.execute; };
    document.getElementById('demo').innerHTML =
      seg('Vai xem', Object.keys(ROLES).map(function (k) { return [ROLES[k].label, { role: k }, r.role === k]; })) +
      seg('Người giao gốc thấy', [['a · tên, trạng thái, hạn', { level: 'a' }, r.level === 'a'], ['b · cả kết quả', { level: 'b' }, r.level === 'b'], ['c · người giao tiếp chọn', { level: 'c' }, r.level === 'c']]) +
      '<div class="grp"><button id="cmpBtn">So sánh 3 mức</button></div>' +
      seg('Màn', [
        ['My Tasks', { page: 'tasks' }, r.page === 'tasks'], ['My Requests', { page: 'requests' }, r.page === 'requests'],
        ['Phiếu gốc', { page: 'case', code: ROOT.code, execute: false }, isCase(ROOT.code)],
        ['Phiếu giữa', { page: 'case', code: MID, execute: false }, isCase(MID)],
        ['Phiếu con', { page: 'case', code: LEAF, execute: false }, isCase(LEAF)],
        ['Execute Task (giao tiếp)', { page: 'case', code: ROOT.code, execute: true, role: 'tiep' }, r.page === 'case' && r.execute]
      ]);
    document.documentElement.style.setProperty('--demo-h', document.getElementById('demo').offsetHeight + 'px');

    var nav = function (label, page, on) { return '<a class="nav' + (on ? ' active' : '') + '" href="' + href({ page: page }) + '">' + label + '</a>'; };
    var here = r.page === 'case' ? (r.role === 'goc' ? 'requests' : 'tasks') : r.page;
    document.getElementById('side').innerHTML =
      '<div class="brand"><span class="logo">VJU</span>VJU Hub</div><div class="nav">Dashboard</div>' +
      nav('Yêu cầu của tôi', 'requests', here === 'requests') + nav('Việc của tôi', 'tasks', here === 'tasks') +
      '<div class="nav-label">ỨNG DỤNG</div><div class="nav">E-Office</div><div class="nav">Lịch làm việc</div><div class="nav">Danh bạ</div>';
    var me = ROLES[r.role];
    document.getElementById('topbar').innerHTML =
      '<div class="when">Thứ Sáu, 25-12-2026 · Đang xem với vai <b>' + me.label + '</b>: ' + P[me.me].name + ' (' + P[me.me].title + ')</div>' +
      '<span class="me">' + me.initials + '</span>';
  }

  /* ---------- Danh sách ---------- */
  /* Dòng phẳng "như hiện nay": tiêu đề lặp lại */
  function flatRows(role, page) {
    var t = ROOT.title, rows = [];
    var row = function (code, step, who, d, state, note) { rows.push({ code: code, title: t, step: step, who: who, due: d, state: state, note: note, chain: true }); };
    var k;
    if (page === 'tasks') {
      if (role === 'goc') row(ROOT.code, 'Duyệt kết quả (Review Completions)', 'diep', '28/12/2026', 'progress');
      if (role === 'tiep') {
        if (!ui.sent) row(ROOT.code, 'Thực hiện (Execute Task)', 'hung', '15/01/2027', 'progress');
      }
      if (role === 'lam') {
        k = kid(LEAF); row(k.code, 'Thực hiện (Execute Task)', k.by, k.due, k.state);
        row(MID, 'Thực hiện (Execute Task)', 'son', '05/01/2027', 'progress', 'Hỗ trợ');
        row(ROOT.code, 'Thực hiện (Execute Task)', 'hung', '15/01/2027', 'progress', 'Hỗ trợ');
      }
    } else {
      if (role === 'goc') row(ROOT.code, 'Thực hiện (Execute Task)', 'hung', ROOT.due, 'progress');
      if (role === 'tiep') childrenOf(ROOT.code).forEach(function (c) {
        row(c.code, c.state === 'done' ? 'Hoàn thành' : 'Thực hiện (Execute Task)', c.who, c.due, c.state);
      });
    }
    return rows;
  }

  function codeLink(r, code, label, cls) {
    return canOpenCase(r.role, code)
      ? '<a class="' + cls + '" href="' + href({ page: 'case', code: code, execute: false }) + '">' + label + '</a>'
      : '<span class="' + cls + '">' + label + '</span>';
  }

  function flatTr(r, x) {
    var title = x.chain ? codeLink(r, x.code, esc(x.title), 'tt') : '<span class="tt">' + esc(x.title) + '</span>';
    return '<tr><td>' + title + '<div class="subl"><span>' + x.step + '</span>·<span class="mono">' + x.code + '</span>' +
      (x.note ? '<span class="tag teal">' + x.note + '</span>' : '') + '</div></td>' +
      '<td><span class="person">' + av(x.who) + name(x.who, r.role) + '</span></td><td>' + tag(x.state) + '</td>' +
      '<td class="r">' + due(x.due, x.state) + '</td></tr>';
  }

  /* Dòng con trong chuỗi: lời giao thay cho tiêu đề lặp */
  function chainKidRows(r, list, depth, out) {
    list.forEach(function (k) {
      var a = access(r.role, k, r.level), subs = childrenOf(k.code), open = ui.open[k.code];
      var head = a.ask ? esc(k.ask) : 'Phần việc giao cho ' + P[k.who].name;
      var sub = 'Người giao: ' + name(k.by, r.role) + ' · <span class="mono">' + k.code + '</span>';
      if (!a.ask && r.role === 'goc') sub += ' · <span title="Lời giao là nội dung chi tiết">không xem lời giao</span>';
      out.push('<tr class="kid"><td style="padding-left:' + (16 + depth * 30) + 'px"><div class="rowhead">' +
        (subs.length ? '<button class="tw" data-open="' + k.code + '" aria-expanded="' + !!open + '" aria-label="Mở nhánh">' + (open ? '▾' : '▸') + '</button>' : '<span class="tw ghost">└</span>') +
        '<div>' + codeLink(r, k.code, head, 'tt') + '<div class="subl">' + sub + (subs.length ? progress(subs) : '') + '</div></div></div></td>' +
        '<td><span class="person">' + av(k.who) + name(k.who, r.role) + '</span></td><td>' + tag(k.state) + '</td><td class="r">' + due(k.due, k.state) + '</td></tr>');
      if (open) chainKidRows(r, subs, depth + 1, out);
    });
  }

  function chainRows(r) {
    var out = [], role = r.role;
    var all, top, meta;
    if (role === 'lam') {
      top = [kid(LEAF)];
      if (r.page === 'requests') return out;
      all = top;
    } else {
      top = childrenOf(ROOT.code);
      all = descendants(ROOT.code);
    }
    var open = ui.chains.root;
    var vis = parts().filter(function (p) { return canSeePart(role, p); });
    var units = (role === 'goc' ? vis : []).concat(all);
    var late = units.filter(function (x) { return x.state === 'late'; }).length;
    meta = '<span class="tag gray">Chuỗi việc</span><span class="mono">' + ROOT.code + '</span>' + progress(units) +
      (late ? '<span class="tag red">' + late + ' quá hạn</span>' : '');
    var receiver = role === 'goc' ? '<span class="person">' + av('son') + av('diep') + av('khanh') + ' 3 trưởng đơn vị</span>'
      : '<span class="person">' + av(ROLES[role].me) + 'Bạn</span>';
    var myState = role === 'tiep' ? parts()[0].state : role === 'lam' ? kid(LEAF).state : 'progress';
    var myDue = role === 'lam' ? kid(LEAF).due : ROOT.due;
    out.push('<tr class="chain"><td><div class="rowhead"><button class="tw" data-chain aria-expanded="' + open + '" aria-label="Mở chuỗi">' + (open ? '▾' : '▸') + '</button><div>' +
      codeLink(r, role === 'lam' ? LEAF : ROOT.code, esc(ROOT.title), 'tt') + '<div class="subl">' + meta + '</div></div></div></td>' +
      '<td>' + receiver + '</td><td>' + tag(myState) + '</td><td class="r">' + due(myDue, myState) + '</td></tr>');
    if (!open) return out;
    if (role === 'goc') {
      parts().forEach(function (p) {
        var subs = p.who === 'son' ? top : [], o = ui.open[p.id];
        out.push('<tr class="kid"><td style="padding-left:46px"><div class="rowhead">' +
          (subs.length ? '<button class="tw" data-open="' + p.id + '" aria-expanded="' + !!o + '" aria-label="Mở nhánh">' + (o ? '▾' : '▸') + '</button>' : '<span class="tw ghost">└</span>') +
          '<div><span class="tt">Phần: ' + p.unit + '</span><div class="subl">' + P[p.who].title + (subs.length ? progress(all) : '') + '</div></div></div></td>' +
          '<td><span class="person">' + av(p.who) + P[p.who].name + '</span></td><td>' + tag(p.state) + '</td><td class="r">' + due(p.due, p.state) + '</td></tr>');
        if (o) chainKidRows(r, subs, 3, out);
      });
    } else {
      chainKidRows(r, top, 1, out);
    }
    return out;
  }

  function listPage(r) {
    var isTasks = r.page === 'tasks', role = r.role;
    var singles = D.SINGLES[role][r.page];
    var flat = flatRows(role, r.page);
    var rows = r.group ? chainRows(r).concat(singles.map(function (x) { return flatTr(r, x); }))
      : flat.map(function (x) { return flatTr(r, x); }).concat(singles.map(function (x) { return flatTr(r, x); }));
    var count = r.group ? (rows.length ? singles.length + (chainRows(r).length ? 1 : 0) : 0) : flat.length + singles.length;
    var why = r.group
      ? 'Mỗi chuỗi một dòng mang tên việc gốc. Bấm ▸ để mở các nhánh bạn được xem.' + (role === 'lam' ? ' Bạn không còn phải làm người hỗ trợ (supporter) ở phiếu cấp trên để đọc yêu cầu gốc.' : '')
      : (flat.length > 1 ? 'Như hiện nay: ' + flat.length + ' phiếu trùng một tiêu đề, không biết phiếu nào thuộc cấp nào.' : 'Như hiện nay: chỉ liệt kê từng phiếu, không thấy các cấp bên dưới.');
    if (role === 'lam' && !isTasks) why = 'Bạn không gửi yêu cầu nào trong chuỗi này, nên hai cách hiển thị giống nhau.';
    return '<div class="page-head"><div><h1>' + (isTasks ? 'Việc của tôi' : 'Yêu cầu của tôi') + '</h1><div class="sub">' + (isTasks ? 'My Tasks' : 'My Requests') + '</div></div>' +
      '<div class="switch" role="group" aria-label="Cách hiển thị"><button data-go=\'{"group":true}\' class="' + (r.group ? 'on' : '') + '">Gom theo chuỗi</button>' +
      '<button data-go=\'{"group":false}\' class="' + (r.group ? '' : 'on') + '">Danh sách phẳng như hiện nay</button></div></div>' +
      '<div class="note' + (r.group ? '' : ' warn') + '">' + why + '</div>' +
      '<section class="card"><div class="table-wrap"><table class="t" style="min-width:760px"><thead><tr><th style="width:52%">' + (isTasks ? 'Việc' : 'Yêu cầu') + '</th>' +
      '<th style="width:21%">' + (r.group ? 'Người nhận' : isTasks ? 'Người yêu cầu' : 'Người thực hiện') + '</th><th style="width:11%">Trạng thái</th><th class="r" style="width:16%">Hạn</th></tr></thead><tbody>' +
      rows.join('') + '</tbody></table></div><div class="foot"><span>' + count + ' dòng' + (r.group ? ' (chưa tính nhánh bên trong)' : '') + '</span></div></section>';
  }

  /* ---------- Cây chuỗi việc ---------- */
  function node(r, id, who, sub, state, d, body, children, cur) {
    var open = ui.nodes[id];
    return '<li><div class="node' + (cur ? ' cur' : '') + '"><button class="node-h" data-node="' + id + '" aria-expanded="' + !!open + '">' + av(who) +
      '<span class="grow"><span class="who">' + name(who, r.role) + '</span>' + (cur ? ' <span class="tag red">Phiếu đang xem</span>' : '') +
      '<div class="meta">' + sub + '</div></span><span class="end">' + tag(state) + due(d, state) + '</span><span aria-hidden="true">' + (open ? '▾' : '▸') + '</span></button>' +
      (open ? '<div class="node-b">' + body + '</div>' : '') + '</div>' + (children ? '<ul>' + children + '</ul>' : '') + '</li>';
  }
  function resultBlock(x, allowed, hiddenText) {
    if (!allowed) return '<div class="hiddenrow">' + (hiddenText || 'Nội dung chi tiết không thuộc quyền xem của bạn.') + '</div>';
    if (x.result) return '<div><div class="lbl2">Kết quả mới nhất' + (x.sent ? ' · nộp ' + x.sent : '') + '</div><div class="quote">' + esc(x.result) + '</div></div>' + fileChips(x.files);
    return '<div><div class="lbl2">Kết quả</div><div class="muted">Chưa nộp.' + (x.note ? ' Ghi chú gần nhất: ' + esc(x.note) : '') + '</div></div>' + fileChips(x.files);
  }
  function kidNode(r, k, cur) {
    var a = access(r.role, k, r.level), subs = childrenOf(k.code).filter(function (c) { return canSeeNode(r.role, c); });
    var body = '';
    if (a.ask) body += '<div><div class="lbl2">Lời giao của ' + name(k.by, r.role) + '</div><div class="quote">' + esc(k.ask) + '</div></div>';
    body += resultBlock(k, a.result, r.role === 'goc'
      ? (r.level === 'c' ? 'Người giao tiếp không chia sẻ kết quả của việc này.' : 'Mức a: chỉ xem tên, trạng thái, hạn. Nội dung chỉ thấy phần người giao tiếp đã gửi lên.') : null);
    if (a.result && k.rounds.length) body += k.rounds.map(function (x) {
      return '<div class="note warn"><b>Vòng ' + x.n + '</b> · ' + name(x.by, r.role) + ' · ' + x.at + '<br>' + esc(x.text) + '</div>';
    }).join('');
    if (r.role === 'tiep' && r.level === 'c' && k.by === 'son') body += '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-share="' + k.code + '"' + (ui.share[k.code] ? ' checked' : '') + '> Cho người giao gốc xem kết quả của việc này</label>';
    if (a.open && k.code !== r.code) body += '<div><a class="btn sm" href="' + href({ page: 'case', code: k.code, execute: false }) + '">Mở phiếu ' + k.code + '</a></div>';
    var sub = k.code + (a.ask ? ' · ' + esc(k.ask) : '') + (childrenOf(k.code).length && r.role !== 'lam' ? ' · đã xong ' + doneCount(childrenOf(k.code)) + '/' + childrenOf(k.code).length : '');
    return node(r, k.code, k.who, sub, k.state, k.due, body, subs.map(function (c) { return kidNode(r, c, c.code === r.code); }).join(''), cur);
  }
  function tree(r) {
    var html = '';
    if (r.role === 'lam') {
      /* Đường đi từ việc gốc tới phiếu của mình: chỉ tên, không trạng thái, không nhánh khác */
      var k = kid(LEAF);
      return '<ul class="tree"><li><div class="hiddenrow">' + P.hung.name + ' giao gốc → ' + P.son.name + ' → ' + P.kiet.name + ' giao cho bạn</div><ul>' +
        kidNode(r, k, r.code === k.code) + '</ul></li></ul><p class="muted" style="margin:10px 0 0">Các nhánh khác không hiển thị với bạn.</p>';
    }
    parts().forEach(function (p) {
      if (!canSeePart(r.role, p)) return;
      var children = p.who === 'son' ? childrenOf(ROOT.code).map(function (c) { return kidNode(r, c, c.code === r.code); }).join('') : '';
      var text = r.role === 'goc' && p.who === 'son' && !ui.sent ? 'Người giao tiếp chưa gửi kết quả lên.' : null;
      var body = text ? '<div class="muted">' + text + '</div>' : resultBlock(p, true);
      html += node(r, p.id, p.who, 'Phần: ' + p.unit + ' · trên phiếu gốc', p.state, p.due, body, children, false);
    });
    if (r.role === 'tiep') html += '<li><div class="hiddenrow">2 trưởng đơn vị khác cùng được giao. Nhánh của họ không hiển thị với bạn.</div></li>';
    return '<ul class="tree">' + html + '</ul>';
  }

  /* ---------- Chi tiết phiếu ---------- */
  function originCard(r, isRoot) {
    return '<section class="card origin" aria-label="Yêu cầu gốc"><div class="card-h"><h2>Yêu cầu gốc</h2><span class="ro">' + (isRoot ? 'Phiếu này là phiếu gốc' : 'Chỉ đọc') + '</span></div>' +
      '<div class="card-b stackv"><div><b>' + esc(ROOT.title) + '</b><div class="muted" style="font-size:13px"><span class="mono">' + ROOT.code + '</span> · ' + P[ROOT.by].name + ' · ' + P[ROOT.by].phone + ' · gửi ' + ROOT.created + ' · hạn ' + ROOT.due + '</div></div>' +
      '<div style="white-space:pre-line">' + esc(ROOT.content) + '</div>' +
      '<div><div class="lbl2">Tệp đính kèm</div>' + fileChips(ROOT.files) + '</div>' +
      '<div><div class="lbl2">Văn bản eOffice</div><div class="quote"><b>' + ROOT.eoffice.no + '</b> · ' + ROOT.eoffice.date + '<br>' + ROOT.eoffice.title + '</div><div style="margin-top:8px">' + fileChips([ROOT.eoffice.file]) + '</div></div></div></section>';
  }

  function steps(state) {
    var at = state === 'done' ? 4 : state === 'review' ? 2 : 1;
    var names = ['Đã gửi', 'Thực hiện', 'Duyệt kết quả', 'Hoàn thành'];
    return '<section class="card"><div class="steps">' + names.map(function (n, i) {
      var cls = i < at ? 'done' : i === at ? 'now' : '';
      return '<div class="step ' + cls + '"><span class="dot">' + (i < at ? '✓' : i + 1) + '</span><span class="n1">' + n + '</span><span class="n2">' + (i === 1 && state === 'rework' ? 'Làm lại · vòng 2' : '') + '</span></div>';
    }).join('') + '</div></section>';
  }

  function collect(r) {
    var list = childrenOf(ROOT.code);
    var items = list.map(function (k) {
      var subs = descendants(k.code);
      var has = k.result || k.files.length;
      var html = '<div class="item"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span><b>' + P[k.who].name + '</b> <span class="muted mono">' + k.code + '</span></span>' + tag(k.state) + '</div>' +
        '<div class="muted">' + esc(k.ask) + '</div>' +
        (k.result ? '<div class="quote">' + esc(k.result) + '</div>' : '<div class="muted"><i>Chưa nộp kết quả.' + (k.note ? ' Ghi chú: ' + esc(k.note) : '') + '</i></div>') + fileChips(k.files);
      subs.forEach(function (s) {
        if (s.state === 'done') html += '<div class="muted">Cấp dưới của ' + P[k.who].name + ' đã xong (' + P[s.who].name + '): ' + esc(s.result) + '</div>';
      });
      if (has) html += '<div><button class="btn sm" data-use="' + k.code + '"' + (ui.used[k.code] ? ' disabled' : '') + '>' + (ui.used[k.code] ? '✓ Đã đưa vào câu trả lời' : k.result ? 'Đưa vào câu trả lời' : 'Đưa tệp vào câu trả lời') + '</button></div>';
      return html + '</div>';
    }).join('');
    return '<div class="collect"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><b>Kết quả từ cấp dưới</b>' + progress(list) + '</div>' + items +
      '<button class="btn" data-use="all">Đưa tất cả kết quả đã xong vào câu trả lời</button></div>';
  }

  function pane(r, code) {
    var head = function (title, sub) {
      return '<div class="card-h" style="flex-direction:column;align-items:flex-start;gap:4px"><span class="muted" style="font-size:12px;font-weight:600;letter-spacing:.04em">BƯỚC CỦA BẠN</span><h2 style="font-size:18px">' + title + '</h2>' + (sub || '') + '</div>';
    };
    var form = function (extra, value, files) {
      return extra + '<label class="field"><span class="t1">Kết quả thực hiện <span style="color:var(--primary)">*</span></span><textarea id="answer" placeholder="Bạn đã làm được gì?">' + esc(value) + '</textarea></label>' +
        '<div class="field"><span class="t1">Tệp đính kèm (' + files.length + ')</span><div class="files">' + (files.map(function (f, i) {
          return '<span class="file"><b>' + f.name.split('.').pop() + '</b>' + esc(f.name) + '<span class="muted">từ ' + f.from + '</span><button data-rm="' + i + '" aria-label="Bỏ tệp">✕</button></span>';
        }).join('') || '<span class="muted">Chưa có tệp</span>') + '</div></div>';
    };
    if (code === ROOT.code && r.role === 'tiep') {
      if (ui.sent) return '<aside class="card">' + head('Đã gửi lên', tag('review')) + '<div class="card-b stackv"><div class="quote">' + esc(ui.answer) + '</div>' + fileChips(ui.files.map(function (f) { return f.name; })) + '<div class="muted">Người giao gốc giờ thấy nội dung này. Đổi vai để kiểm tra.</div><button class="btn" data-unsend>Làm lại thao tác mẫu</button></div></aside>';
      var open = childrenOf(ROOT.code).filter(function (k) { return k.state !== 'done'; }).length;
      return '<aside class="card pane">' + head('Thực hiện (Execute Task)', due(ROOT.due, 'progress')) + '<div class="card-b stackv">' + collect(r) +
        '<div class="note warn">Còn ' + open + ' phiếu cấp dưới chưa xong. Bạn vẫn gửi được; Hub không tự hoàn thành thay bạn.</div>' +
        form('', ui.answer, ui.files) +
        '<div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-toast="Đã lưu nháp (mockup)">Lưu nháp</button><button class="btn primary" data-send>Gửi lên người giao</button></div></div></aside>';
    }
    if (code === ROOT.code) return '<aside class="card">' + head('Duyệt kết quả (Review Completions)', '<span class="muted">1 phần chờ duyệt: ' + P.diep.name + '</span>') +
      '<div class="card-b stackv">' + resultBlock(parts()[1], true) + (ui.sent ? '<div><b>' + P.son.name + '</b> đã gửi lên</div>' + resultBlock(parts()[0], true) : '') +
      '<div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-toast="Đã yêu cầu làm lại (mockup)">Yêu cầu làm lại</button><button class="btn primary" data-toast="Đã duyệt (mockup)">Duyệt</button></div></div></aside>';
    var k = kid(code);
    if (k.who === ROLES[r.role].me) return '<aside class="card pane">' + head('Thực hiện (Execute Task)', due(k.due, k.state)) + '<div class="card-b stackv">' +
      k.rounds.map(function (x) { return '<div class="note bad"><b>Vòng làm lại</b> · ' + P[x.by].name + ' · ' + x.at + '<br>' + esc(x.text) + '</div>'; }).join('') +
      form('', k.result || '', k.files.map(function (f) { return { name: f, from: 'vòng 1' }; })).replace(/<button data-rm[^>]*>✕<\/button>/g, '') +
      '<div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-toast="Đã lưu nháp (mockup)">Lưu nháp</button><button class="btn primary" data-toast="Đã gửi lại cho người giao (mockup)">Gửi lại</button></div></div></aside>';
    return '<aside class="card">' + head('Bạn là người giao phiếu này', '<span class="muted">' + P[k.who].name + ' đang giữ bước thực hiện</span>') +
      '<div class="card-b stackv">' + (k.state === 'done' ? '<div class="note">Bạn đã duyệt kết quả. Nội dung đã sẵn ở mục “Kết quả từ cấp dưới” của phiếu cha.</div>' : '<div class="muted">Khi được nộp, bạn duyệt tại đây (Review Completions) và kết quả tự hiện ở phiếu cha.</div>') +
      '<a class="btn" href="' + href({ code: k.parent, execute: k.parent === ROOT.code }) + '">Về phiếu cha ' + k.parent + '</a></div></aside>';
  }

  function casePage(r) {
    var code = r.code;
    if (!canOpenCase(r.role, code)) {
      return '<section class="card"><div class="card-b stackv"><h2>Bạn không có quyền mở phiếu này</h2><div class="muted">Vai “' + ROLES[r.role].label + '” không được mở <span class="mono">' + esc(code) + '</span>. ' +
        (r.role === 'goc' ? 'Người giao gốc theo dõi các cấp dưới ngay trên cây chuỗi việc của phiếu gốc.' : 'Bạn đọc yêu cầu gốc ngay trên phiếu của mình.') +
        '</div><div><a class="btn primary" href="' + href({ code: myCase(r.role), execute: false }) + '">Mở phiếu của bạn</a></div></div></section>';
    }
    var isRoot = code === ROOT.code, k = isRoot ? null : kid(code);
    var state = isRoot ? (r.role === 'tiep' ? parts()[0].state : 'progress') : k.state;
    var level = isRoot ? 'Phiếu gốc' : childrenOf(code).length ? 'Phiếu giữa (cấp 2)' : 'Phiếu con (cấp ' + (k.parent === ROOT.code ? 2 : 3) + ')';
    var title = isRoot || r.role === 'goc' ? ROOT.title : k.ask;
    var crumb = '<a href="' + href({ page: r.role === 'goc' ? 'requests' : 'tasks' }) + '">' + (r.role === 'goc' ? 'Yêu cầu của tôi' : 'Việc của tôi') + '</a>';
    if (!isRoot) {
      crumb += ' › ' + codeLink(r, ROOT.code, esc(ROOT.title), '');
      if (k.parent !== ROOT.code) crumb += ' › ' + codeLink(r, k.parent, 'Phần của ' + P[kid(k.parent).who].name, '');
    }
    var head = '<div class="page-head"><div style="min-width:0"><div class="crumb">' + crumb + ' › <span class="mono">' + code + '</span></div><h1 style="font-size:23px">' + esc(title) + '</h1>' +
      '<div class="subl" style="margin-top:8px;font-size:14px">' + tag(state) + '<span class="tag gray">' + level + '</span><span>Task Assignment</span>' +
      (isRoot ? '<span>Người giao: ' + name('hung', r.role) + '</span>' : '<span>' + name(k.by, r.role) + ' giao cho ' + name(k.who, r.role) + '</span>') + '</div></div></div>';
    var ask = isRoot ? '' : '<section class="card"><div class="card-h"><h2>Lời giao của ' + name(k.by, r.role) + '</h2><span class="ro">' + (k.by === ROLES[r.role].me ? 'Bạn viết' : 'Chỉ đọc') + '</span></div><div class="card-b stackv"><div>' + esc(k.ask) + '</div><div>' + due(k.due, k.state) + '</div></div></section>';
    var treeCard = '<section class="card" aria-label="Chuỗi việc"><div class="card-h"><h2>Chuỗi việc</h2><button class="link-btn" data-all>Mở / đóng tất cả</button></div><div class="card-b">' + tree(r) + '</div></section>';
    var activity = '<section class="card"><div class="card-h"><h2>Trao đổi trên phiếu này</h2></div><ul class="list"><li>' + av(isRoot ? 'hung' : k.by) + '<span class="grow"><span class="t1">' + name(isRoot ? 'hung' : k.by, r.role) + '</span><div class="muted">' + (isRoot ? 'đã gửi yêu cầu · ' + ROOT.created : 'đã giao tiếp việc này') + '</div></span></li></ul></section>';
    return head + steps(state) + '<div class="split case"><div class="col">' + originCard(r, isRoot) + ask + treeCard + activity + '</div><div class="col" id="pane">' + pane(r, code) + '</div></div>';
  }

  /* ---------- So sánh 3 mức ---------- */
  function compare(r) {
    var titles = { a: 'a · Chỉ tên, trạng thái, hạn (mặc định)', b: 'b · Xem cả kết quả cấp dưới', c: 'c · Người giao tiếp chọn từng việc' };
    var cols = ['a', 'b', 'c'].map(function (l) {
      return '<div class="c' + (r.level === l ? ' on' : '') + '"><b>' + titles[l] + '</b>' + descendants(ROOT.code).map(function (k) {
        var a = access('goc', k, l);
        return '<div class="n" style="margin-left:' + (k.parent === ROOT.code ? 0 : 18) + 'px"><b>' + P[k.who].name + '</b> ' + tag(k.state) + '<div class="muted">Hạn ' + k.due + '</div>' +
          (a.result ? '<div>' + esc(k.result || 'Chưa nộp.') + '</div>' : '<div class="muted"><i>Nội dung ẩn</i></div>') + '</div>';
      }).join('') + '<button class="btn sm" data-pick="' + l + '">Xem thử mức ' + l + '</button></div>';
    }).join('');
    document.getElementById('overlay').innerHTML = '<div class="drawer-bg" data-x></div><div class="modal cmp" role="dialog" aria-label="So sánh 3 mức xem"><div class="card-h"><h2>Người giao gốc thấy gì ở các cấp bên dưới</h2><button class="btn sm" data-x>Đóng</button></div><div class="cols">' + cols + '</div>' +
      '<div class="card-b muted" style="padding-top:0">Ở cả ba mức: người giao gốc luôn đọc được phần các trưởng đơn vị đã gửi lên. Mức c đang tính theo các ô chia sẻ người giao tiếp đã đánh dấu (mặc định chỉ việc của ' + P.yen.name + ').</div></div>';
  }
  function closeOverlay() { document.getElementById('overlay').innerHTML = ''; }

  var toastTimer;
  function toast(msg) {
    var old = document.querySelector('.toast'); if (old) old.remove();
    var el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
    document.body.appendChild(el);
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.remove(); }, 2600);
  }

  function useResult(code) {
    var k = kid(code);
    if (ui.used[code] || (!k.result && !k.files.length)) return;
    ui.used[code] = true;
    if (k.result) ui.answer += (ui.answer ? '\n\n' : '') + '— ' + P[k.who].name + ' (' + k.code + '):\n' + k.result;
    k.files.forEach(function (f) { ui.files.push({ name: f, from: k.code }); });
  }

  /* ---------- Vẽ lại ---------- */
  var lastKey = '';
  function render() {
    var r = route();
    var key = r.page + r.code + r.execute + r.role;
    if (r.page === 'case' && key !== lastKey) ui.nodes = { 'p-son': true };
    shell(r);
    document.getElementById('view').innerHTML = r.page === 'case' ? casePage(r) : listPage(r);
    if (r.execute && key !== lastKey) {
      var el = document.getElementById('pane');
      if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.pageYOffset - 60);
    } else if (key !== lastKey) window.scrollTo(0, 0);
    lastKey = key;
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, [data-x]');
    if (!t) return;
    var d = t.dataset, r = route();
    if (d.go) return go(JSON.parse(d.go));
    if (t.id === 'cmpBtn') return compare(r);
    if (d.pick) { closeOverlay(); return go({ level: d.pick, role: 'goc', page: 'case', code: ROOT.code, execute: false }); }
    if (d.x !== undefined) return closeOverlay();
    if (d.toast) return toast(d.toast);
    if (d.open) ui.open[d.open] = !ui.open[d.open];
    else if (d.chain !== undefined) ui.chains.root = !ui.chains.root;
    else if (d.node) ui.nodes[d.node] = !ui.nodes[d.node];
    else if (d.all !== undefined) {
      var ids = [].map.call(document.querySelectorAll('[data-node]'), function (n) { return n.dataset.node; });
      var openAll = ids.some(function (i) { return !ui.nodes[i]; });
      /* Mở hết thì các nút con mới hiện, nên đánh dấu cả chuỗi */
      D.KIDS.forEach(function (k) { ui.nodes[k.code] = openAll; });
      ids.forEach(function (i) { ui.nodes[i] = openAll; });
    }
    else if (d.use) {
      if (d.use === 'all') childrenOf(ROOT.code).filter(function (k) { return k.state === 'done'; }).forEach(function (k) { useResult(k.code); });
      else useResult(d.use);
      toast('Đã đưa vào câu trả lời. Sửa lại trước khi gửi.');
    }
    else if (d.rm !== undefined) {
      var gone = ui.files.splice(+d.rm, 1)[0];
      if (!ui.files.some(function (f) { return f.from === gone.from; }) && ui.answer.indexOf('(' + gone.from + ')') < 0) delete ui.used[gone.from];
    }
    else if (d.send !== undefined) {
      if (!ui.answer.trim()) return toast('Hãy nhập Kết quả thực hiện trước khi gửi.');
      ui.sent = true; toast('Đã gửi lên người giao gốc.');
    }
    else if (d.unsend !== undefined) { ui.sent = false; ui.answer = ''; ui.files = []; ui.used = {}; }
    else return;
    var y = window.pageYOffset;
    render();
    window.scrollTo(0, y);
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'answer' && route().role === 'tiep') ui.answer = e.target.value; });
  document.addEventListener('change', function (e) { if (e.target.dataset.share) ui.share[e.target.dataset.share] = e.target.checked; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeOverlay(); });
  window.addEventListener('hashchange', function () { closeOverlay(); render(); });
  render();
})();
