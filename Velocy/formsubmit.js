// SUPABASE
const SUPABASE_URL = 'https://twndmusdpauqwcouhjzw.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR3bmRtdXNkcGF1cXdjb3Voanp3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM0MDM0MzIsImV4cCI6MjEwODk3OTQzMn0.R71BxKxJBnlTntNqDY8uwMmNmo_PI0cZBToYA3A0Dqg';

async function supabaseRequest(path, method, body) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'Prefer': method === 'POST' ? 'return=representation' : 'return=minimal'
    },
    body: body ? JSON.stringify(body) : null
  });
  return res;
}

async function updateLastLogin() {
  const email = localStorage.getItem('userEmail');
  if (!email) return;
  await supabaseRequest(`users?email=eq.${email}`, 'PATCH', {
    last_login: new Date().toISOString()
  });
}

async function updateLastActivity() {
  const email = localStorage.getItem('userEmail');
  if (!email) return;
  await supabaseRequest(`users?email=eq.${email}`, 'PATCH', {
    last_activity: new Date().toISOString()
  });
}

async function trackAction(action) {
  const email = localStorage.getItem('userEmail');
  if (!email) return;
  const q = `users?email=eq.${encodeURIComponent(email)}`;
  const res = await supabaseRequest(`${q}&select=actions`, 'GET');
  const rows = await res.json();
  const actions = (rows[0] && rows[0].actions) || {};
  actions[action] = (actions[action] || 0) + 1;
  await supabaseRequest(q, 'PATCH', {
    actions,
    last_activity: new Date().toISOString()
  });
}

async function createUser(data) {
  const res = await supabaseRequest('users', 'POST', {
    email: data.email,
    workspace: data.workspace,
    company: data.company,
    role: data.role,
    status: 'active'
  });
  console.log('Supabase insert:', res.status);
}

function attachSignup() {
  const form = document.getElementById('signupForm');
  if (!form || form.dataset.bound) return;
  form.dataset.bound = '1';

  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    const data = {
      workspace: document.getElementById('wsInput').value,
      email: document.getElementById('signup-email').value,
      company: document.getElementById('signup-company')?.value || '',
      role: document.getElementById('signup-role')?.value || ''
    };

    await createUser(data);

    localStorage.setItem('userEmail', data.email);
    localStorage.setItem('ws', data.workspace);
    window.location.href = 'workspace.html';
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    updateLastLogin();
    attachSignup();
  });
} else {
  updateLastLogin();
  attachSignup();
}

document.addEventListener('click', function (e) {
  if (e.target.closest('.newgoal-btn-trigger')) trackAction('goal_created');
}, true);

// n8n activation automation
// document.addEventListener('DOMContentLoaded', () => {
//   const form = document.getElementById('signupForm');
//   if (!form) return;

//   form.addEventListener('submit', async function (e) {
//     e.preventDefault();

//     const data = {
//       workspace: document.getElementById('wsInput').value,
//       email: document.getElementById('signup-email').value,
//       company: document.getElementById('signup-company')?.value || '',
//       role: document.getElementById('signup-role')?.value || ''
//     };

//     // Replace with your n8n Test URL
//     const webhookUrl = 'https://zigogabe.app.n8n.cloud/webhook-test/onboarding';

//     try {
//       await fetch(webhookUrl, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json'
//         },
//         body: JSON.stringify(data)
//       });
//     } catch (err) {
//       console.log('Webhook error:', err);
//     }

//     localStorage.setItem('email', data.email);
// localStorage.setItem('ws', data.workspace);

//     // Still redirect to demo page
//     localStorage.setItem('ws', data.workspace);
//     window.location.href = 'workspace.html';
//   });
// });

// n8n activation automation end