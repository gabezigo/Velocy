(function () {
  var WEBHOOK = 'https://rendr.app.n8n.cloud/webhook-test/milestone';
  var USER = { name: 'James Mitchell', email: 'gzigo1995@gmail.com' };
  var list = document.querySelector('.goal-list');
  if (!list) return;
  var force = location.search.indexOf('ms=1') !== -1;

  function ico(c, fill) {
    return '<svg width="14" height="14" viewBox="0 0 24 24" fill="' + (fill ? c : 'none') + '" stroke="' + c + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">';
  }
  var ICONS = {
    'On Track': ico('#10b981') + '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>',
    'At Risk': ico('#f59e0b') + '<path d="M12 2a10 10 0 0 1 0 20"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>',
    'Done': ico('#94a3b8', true) + '<circle cx="12" cy="12" r="10"/></svg>'
  };

  var css = document.createElement('style');
  css.textContent =
    '.goal .status{cursor:pointer;border-radius:6px;transition:background .15s}' +
    '.goal .status:hover{background:rgba(255,255,255,.08)}' +
    '.v-menu{position:fixed;z-index:9999;min-width:150px;padding:4px;border-radius:10px;background:#1c1c1f;border:1px solid rgba(255,255,255,.12);box-shadow:0 8px 24px rgba(0,0,0,.4);display:none}' +
    '.v-menu button{display:flex;align-items:center;gap:8px;width:100%;padding:7px 10px;border:0;border-radius:6px;background:transparent;color:#e5e5e5;font:inherit;font-size:13px;cursor:pointer;text-align:left}' +
    '.v-menu button:hover{background:rgba(255,255,255,.08)}' +
    '.v-toast{position:fixed;left:50%;bottom:28px;transform:translate(-50%,20px);opacity:0;z-index:9999;padding:10px 16px;border-radius:10px;background:#1c1c1f;border:1px solid rgba(255,255,255,.12);color:#e5e5e5;font-size:13px;transition:all .25s}' +
    '.v-toast.show{opacity:1;transform:translate(-50%,0)}';
  document.head.appendChild(css);

  var menu = document.createElement('div');
  menu.className = 'v-menu';
  document.body.appendChild(menu);
  var toastEl = document.createElement('div');
  toastEl.className = 'v-toast';
  document.body.appendChild(toastEl);

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }
  function label(g) {
    var s = g.querySelector('.status span');
    return s ? s.textContent.trim() : '';
  }
  function hide() { menu.style.display = 'none'; }

  function setStatus(g, next) {
    var prev = label(g);
    if (prev === next) return;
    g.querySelector('.status span').textContent = next;
    g.querySelector('.i-status').innerHTML = ICONS[next];
    if (next !== 'Done') return;
    var p = g.querySelector('.progress');
    if (p) p.textContent = '100%';
    var name = g.querySelector('.goal-name').textContent.trim();
    toast('Goal closed: ' + name);
    if (!force && localStorage.getItem('milestone_done')) return;
    var doneCount = Array.prototype.filter.call(list.querySelectorAll('.goal'), function (x) {
      return label(x) === 'Done';
    }).length;
    fetch(WEBHOOK, {
      method: 'POST',
      mode: 'no-cors',
      body: new URLSearchParams({
        name: USER.name,
        email: USER.email,
        company: localStorage.getItem('ws') || 'Agentis',
        milestone: 'Closed the goal "' + name + '" with 12 of 12 tasks done in 26 days, 4 blockers resolved, and ' + doneCount + ' goals closed in total'
      })
    });
    localStorage.setItem('milestone_done', '1');
  }

  list.addEventListener('click', function (e) {
    var st = e.target.closest('.status');
    var g = st && st.closest('.goal');
    if (!g) return;
    e.stopPropagation();
    menu.innerHTML = '';
    ['On Track', 'At Risk', 'Done'].forEach(function (l) {
      var b = document.createElement('button');
      b.innerHTML = ICONS[l] + '<span>' + l + '</span>';
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        hide();
        setStatus(g, l);
      });
      menu.appendChild(b);
    });
    var r = st.getBoundingClientRect();
    menu.style.display = 'block';
    menu.style.top = (r.bottom + 6) + 'px';
    menu.style.left = Math.max(8, r.right - 150) + 'px';
  });
  document.addEventListener('click', hide);
})();
