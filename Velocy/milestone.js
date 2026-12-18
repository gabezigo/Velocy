(function () {
  var WEBHOOK = 'https://rendr.app.n8n.cloud/webhook-test/milestone';
  var USER = { name: 'James Mitchell', email: 'YOUR_EMAIL' };
  var list = document.querySelector('.goal-list');
  if (!list) return;
  var force = location.search.indexOf('ms=1') !== -1;
  var DONE_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="#94a3b8" stroke="#94a3b8" stroke-width="1.5"><circle cx="12" cy="12" r="10"/></svg>';

  function isDone(g) {
    var s = g.querySelector('.status span');
    return s && s.textContent.trim() === 'Done';
  }

  list.querySelectorAll('.goal').forEach(function (g) {
    if (isDone(g)) return;
    var right = g.querySelector('.flex-right');
    if (!right) return;
    var b = document.createElement('button');
    b.textContent = 'Mark done';
    b.style.cssText = 'margin-right:12px;padding:4px 10px;border-radius:6px;border:1px solid #94a3b8;background:transparent;color:inherit;font-size:12px;cursor:pointer';
    b.addEventListener('click', function () {
      g.querySelector('.status span').textContent = 'Done';
      g.querySelector('.i-status').innerHTML = DONE_ICON;
      var p = g.querySelector('.progress');
      if (p) p.textContent = '100%';
      b.remove();
      if (!force && localStorage.getItem('milestone_done')) return;
      var doneCount = Array.prototype.filter.call(list.querySelectorAll('.goal'), isDone).length;
      var name = g.querySelector('.goal-name').textContent.trim();
      fetch(WEBHOOK, {
        method: 'POST',
        mode: 'no-cors',
        body: new URLSearchParams({
          name: USER.name,
          email: USER.email,
          company: localStorage.getItem('ws') || 'Agentis',
          milestone: 'Closed the goal "' + name + '" (' + doneCount + ' goals closed in total)'
        })
      });
      localStorage.setItem('milestone_done', '1');
    });
    right.insertBefore(b, right.firstChild);
  });
})();
