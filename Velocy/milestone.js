(function () {
  var WEBHOOK = 'https://rendr.app.n8n.cloud/webhook-test/milestone';
  var USER = { name: 'James Mitchell', email: 'YOUR_EMAIL' };
  var TARGET = 3;
  var list = document.querySelector('.goal-list');
  if (!list) return;
  var force = location.search.indexOf('ms=1') !== -1;
  var fired = false;

  function doneGoals() {
    return Array.prototype.filter.call(list.querySelectorAll('.goal'), function (g) {
      var s = g.querySelector('.status span');
      return s && s.textContent.trim() === 'Done';
    });
  }

  function check() {
    if (fired || (!force && localStorage.getItem('milestone_done'))) return;
    var done = doneGoals();
    if (done.length < TARGET) return;
    fired = true;
    var names = done.slice(0, 3).map(function (g) {
      return g.querySelector('.goal-name').textContent.trim();
    });
    var data = new URLSearchParams({
      name: USER.name,
      email: USER.email,
      company: localStorage.getItem('ws') || 'Agentis',
      milestone: 'Closed ' + done.length + ' goals: ' + names.join(', ')
    });
    fetch(WEBHOOK, { method: 'POST', mode: 'no-cors', body: data });
    localStorage.setItem('milestone_done', '1');
  }

  new MutationObserver(check).observe(list, { childList: true, subtree: true, characterData: true });
  check();
})();
