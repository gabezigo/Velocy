(function () {
  var WEBHOOK = 'https://rendr.app.n8n.cloud/webhook-test/nps';
  var USER = { name: 'James Mitchell', email: 'gzigo1995@gmail.com' };
  var force = location.search.indexOf('nps=1') !== -1;
  if (!force && localStorage.getItem('nps_done')) return;
  var company = localStorage.getItem('ws') || 'Agentis';

  var css = document.createElement('style');
  css.textContent = `
  #nps{position:fixed;right:24px;bottom:24px;width:340px;max-width:calc(100vw - 32px);background:#111;color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:20px;z-index:9999;font-family:inherit;box-shadow:0 12px 40px rgba(0,0,0,.5)}
  #nps .nps-q{font-size:15px;line-height:1.4;margin:0 24px 14px 0}
  #nps .nps-scores{display:flex;gap:4px;flex-wrap:wrap}
  #nps .nps-scores button{width:26px;height:30px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;border-radius:6px;cursor:pointer;font:inherit;font-size:13px}
  #nps .nps-scores button.on{background:#fff;color:#000}
  #nps .nps-labels{display:flex;justify-content:space-between;font-size:11px;opacity:.55;margin:6px 0 14px}
  #nps textarea{width:100%;box-sizing:border-box;background:#0a0a0a;color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:8px;padding:10px;font:inherit;font-size:13px;resize:none;margin-bottom:12px}
  #nps #nps-go{width:100%;padding:10px;border:0;border-radius:8px;background:#fff;color:#000;font:inherit;font-weight:500;cursor:pointer}
  #nps #nps-go:disabled{opacity:.35;cursor:default}
  #nps #nps-x{position:absolute;top:10px;right:12px;background:none;border:0;color:#fff;font-size:20px;cursor:pointer;opacity:.6}`;
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.id = 'nps';
  box.innerHTML = `
    <button id="nps-x" type="button" aria-label="Close">×</button>
    <p class="nps-q">How likely are you to recommend Velocy to a colleague?</p>
    <div class="nps-scores">${[0,1,2,3,4,5,6,7,8,9,10].map(function (n) { return '<button type="button" data-s="' + n + '">' + n + '</button>'; }).join('')}</div>
    <div class="nps-labels"><span>Not likely</span><span>Very likely</span></div>
    <textarea id="nps-c" rows="3" placeholder="What is the main reason for your score?"></textarea>
    <button id="nps-go" type="button" disabled>Send</button>`;

  var score = null;
  box.querySelectorAll('.nps-scores button').forEach(function (b) {
    b.onclick = function () {
      score = b.getAttribute('data-s');
      box.querySelectorAll('.nps-scores button').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      box.querySelector('#nps-go').disabled = false;
    };
  });
  box.querySelector('#nps-x').onclick = function () { box.remove(); };
  box.querySelector('#nps-go').onclick = function () {
    var data = new URLSearchParams({ name: USER.name, email: USER.email, company: company, score: score, comment: box.querySelector('#nps-c').value });
    fetch(WEBHOOK, { method: 'POST', mode: 'no-cors', body: data });
    localStorage.setItem('nps_done', '1');
    box.innerHTML = '<p class="nps-q">Thanks for the feedback!</p>';
    setTimeout(function () { box.remove(); }, 2200);
  };

  setTimeout(function () { document.body.appendChild(box); }, 3000);
})();
