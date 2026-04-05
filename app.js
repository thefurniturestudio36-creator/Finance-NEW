const ADMIN_EMAIL = 'thefurniturestudio36@gmail.com';
const ADMIN_PASSWORD = 'Mecca123456!';
const KOALAFI_URL_BASE = 'https://apply.koalafi.com/?dealerId=843a8d08-3414-4ba8-89e7-77b594e2f4aa&cm=Store&dealerPublicId=843a8d08-3414-4ba8-89e7-77b594e2f4aa';
const DASHBOARD_URLS = {
  koalafi: 'https://merchant.koalafi.com',
  snap: 'https://merchant.snapfinance.com',
  acima: 'https://portal.acima.com',
  progressive: 'https://progcentral.progleasing.com/retailer/login',
  kafene: 'https://merchant.kafene.com/login'
};
const STORAGE_KEY = 'tfs_finance_portal_state_v1';
const EXTENSION_EVENT = 'TFS_FINANCE_SET_APPLICANT';

const state = loadState();
render();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      loggedIn: saved.loggedIn || false,
      applicant: saved.applicant || defaultApplicant(),
      consent: saved.consent || false,
      banner: saved.banner || '',
      results: saved.results || defaultResults()
    };
  } catch {
    return { loggedIn: false, applicant: defaultApplicant(), consent: false, banner: '', results: defaultResults() };
  }
}
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
function defaultApplicant() {
  return {
    firstName: '', lastName: '', phone: '', email: '', dob: '', ssn: '', monthlyIncome: '',
    address1: '', address2: '', city: '', state: 'TX', zip: '', payFrequency: '', lastPaycheck: '',
    directDeposit: false, routingNumber: '', accountNumber: '', cardName: '', cardNumber: '',
    cardExp: '', employerName: '', employerPhone: '', employerZip: '', yearsAtAddress: '', monthsAtAddress: '',
    bankYearsOpen: '', bankMonthsOpen: ''
  };
}
function defaultResults() {
  return [
    { id: 'koalafi', name: 'Koalafi', status: 'ready', amount: null, notes: 'Launches new tab and auto-fills.', dashboard: DASHBOARD_URLS.koalafi, best: false },
    { id: 'snap', name: 'Snap', status: 'ready', amount: null, notes: 'Dashboard shortcut ready. Autofill mapping not built yet.', dashboard: DASHBOARD_URLS.snap, best: false },
    { id: 'acima', name: 'Acima', status: 'ready', amount: null, notes: 'Dashboard shortcut ready. Autofill mapping not built yet.', dashboard: DASHBOARD_URLS.acima, best: false },
    { id: 'progressive', name: 'Progressive Leasing', status: 'ready', amount: null, notes: 'Dashboard shortcut ready. Hosted app path to be mapped.', dashboard: DASHBOARD_URLS.progressive, best: false },
    { id: 'kafene', name: 'Kafene', status: 'ready', amount: null, notes: 'Dashboard shortcut ready. Autofill mapping not built yet.', dashboard: DASHBOARD_URLS.kafene, best: false }
  ];
}
function render() {
  saveState();
  document.getElementById('app').innerHTML = state.loggedIn ? dashboardView() : loginView();
  bindEvents();
}
function loginView() {
  return `
    <div class="login-wrap">
      <div class="card login-card">
        <h1>TFS Finance Portal</h1>
        <p>Shared store login for in-store financing submissions.</p>
        <div class="field full">
          <label>Email</label>
          <input id="login-email" type="email" placeholder="Email" value="${escapeHtml(ADMIN_EMAIL)}" />
        </div>
        <div class="field full" style="margin-top:14px;">
          <label>Password</label>
          <input id="login-password" type="password" placeholder="Password" />
        </div>
        <div class="actions" style="margin-top:20px;">
          <button class="primary" id="login-btn">Log in</button>
        </div>
        <p class="small" style="margin-top:16px;">This starter build stores applicant data only for the active session and clears it after launch.</p>
      </div>
    </div>`;
}
function dashboardView() {
  const a = state.applicant;
  return `
  <div class="container">
    <div class="card">
      <div class="header">
        <div>
          <div class="brand">TFS Finance Portal</div>
          <div class="small">Online intake + Koalafi autofill launcher for Chrome</div>
        </div>
        <div class="actions">
          <button class="secondary" id="demo-results-btn">Demo lender results</button>
          <button class="danger" id="logout-btn">Log out</button>
        </div>
      </div>
      <div class="section">
        <div class="banner warn"><strong>Current build:</strong> Koalafi autofill is wired. Other lenders currently open dashboard shortcuts only.</div>
        ${state.banner ? `<div class="banner"><strong>Status:</strong> ${escapeHtml(state.banner)}</div>` : ''}
        <h2>Customer intake</h2>
        <div class="grid">
          ${input('First Name','firstName',a.firstName)}
          ${input('Last Name','lastName',a.lastName)}
          ${input('Phone','phone',a.phone,'tel')}
          ${input('Email','email',a.email,'email')}
          ${input('Date of Birth (MM/DD/YYYY)','dob',a.dob)}
          ${input('SSN / ITIN','ssn',a.ssn)}
          ${input('Monthly Income','monthlyIncome',a.monthlyIncome,'number')}
          ${select('Pay Frequency','payFrequency',a.payFrequency,[['','Select'],['Once a week','Once a week'],['Every other week','Every other week'],['Twice a month','Twice a month'],['Once a month','Once a month']])}
          ${input('Last Paycheck (MM/DD/YYYY)','lastPaycheck',a.lastPaycheck)}
          <div class="field"><label>Direct Deposit</label><select name="directDeposit"><option value="false" ${!a.directDeposit?'selected':''}>No</option><option value="true" ${a.directDeposit?'selected':''}>Yes</option></select></div>
        </div>
      </div>
      <hr class="sep" />
      <div class="section">
        <h2>Address</h2>
        <div class="grid">
          ${input('Address Line 1','address1',a.address1)}
          ${input('Address Line 2','address2',a.address2)}
          ${input('City','city',a.city)}
          ${input('State','state',a.state)}
          ${input('Zip','zip',a.zip)}
          ${input('Years at Address','yearsAtAddress',a.yearsAtAddress,'number')}
          ${input('Months at Address','monthsAtAddress',a.monthsAtAddress,'number')}
        </div>
      </div>
      <hr class="sep" />
      <div class="section">
        <h2>Employment / bank / card</h2>
        <div class="grid">
          ${input('Employer Name','employerName',a.employerName)}
          ${input('Employer Phone','employerPhone',a.employerPhone,'tel')}
          ${input('Employer Zip','employerZip',a.employerZip)}
          ${input('Routing Number','routingNumber',a.routingNumber)}
          ${input('Account Number','accountNumber',a.accountNumber)}
          ${input('Bank Open - Years','bankYearsOpen',a.bankYearsOpen,'number')}
          ${input('Bank Open - Months','bankMonthsOpen',a.bankMonthsOpen,'number')}
          ${input('Name on Card','cardName',a.cardName)}
          ${input('Card Number','cardNumber',a.cardNumber)}
          ${input('Card Expiration (MM/YY)','cardExp',a.cardExp)}
        </div>
      </div>
      <hr class="sep" />
      <div class="section">
        <div class="checkbox-row">
          <input type="checkbox" id="consent" ${state.consent ? 'checked' : ''} />
          <label for="consent" style="margin:0;color:var(--text);">I confirm the customer authorized submission to financing partners and agreed to share the entered information for financing review.</label>
        </div>
        <div class="actions" style="margin-top:16px;">
          <button class="primary" id="launch-koalafi-btn">Apply Koalafi</button>
          <button class="secondary" data-dashboard="koalafi">Open Koalafi Dashboard</button>
          <button class="secondary" data-dashboard="snap">Open Snap Dashboard</button>
          <button class="secondary" data-dashboard="acima">Open Acima Dashboard</button>
          <button class="secondary" data-dashboard="progressive">Open Progressive Dashboard</button>
          <button class="secondary" data-dashboard="kafene">Open Kafene Dashboard</button>
          <button class="warn" id="clear-btn">Clear customer</button>
        </div>
      </div>
      <hr class="sep" />
      <div class="section">
        <h2>Results board</h2>
        <div class="result-grid">
          ${state.results.map(resultCard).join('')}
        </div>
      </div>
      <div class="footer-note">Security note: this starter build stores data in the browser during the active session. For full production use, move authentication to a secure backend and rotate credentials out of the frontend.</div>
    </div>
  </div>`;
}
function resultCard(item) {
  const cls = item.best ? 'result-card best' : 'result-card';
  const badgeClass = item.status === 'approved' ? 'success' : item.status === 'pending' || item.status === 'ready' ? 'pending' : 'error';
  const statusLabel = item.status.charAt(0).toUpperCase() + item.status.slice(1);
  return `
    <div class="${cls}">
      <div class="badge ${badgeClass}">${item.best ? 'Best Result · ' : ''}${statusLabel}</div>
      <div style="font-size:18px;font-weight:800;margin-bottom:8px;">${escapeHtml(item.name)}</div>
      <div class="small" style="margin-bottom:12px;">${item.amount ? `Approval amount: $${escapeHtml(String(item.amount))}` : 'No live amount in this starter build.'}</div>
      <div style="margin-bottom:14px;color:var(--muted);">${escapeHtml(item.notes)}</div>
      <div class="actions">
        ${item.id === 'koalafi' ? '<button class="primary" id="card-launch-koalafi">Apply</button>' : ''}
        <button class="secondary" data-dashboard="${item.id}">Open Dashboard</button>
      </div>
    </div>`;
}
function input(label, name, value = '', type = 'text') {
  return `<div class="field"><label>${label}</label><input type="${type}" name="${name}" value="${escapeHtml(value)}" /></div>`;
}
function select(label, name, value, options) {
  return `<div class="field"><label>${label}</label><select name="${name}">${options.map(([v, text]) => `<option value="${escapeAttr(v)}" ${v === value ? 'selected' : ''}>${escapeHtml(text)}</option>`).join('')}</select></div>`;
}
function bindEvents() {
  const loginBtn = document.getElementById('login-btn');
  if (loginBtn) loginBtn.onclick = handleLogin;
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.onclick = () => { state.loggedIn = false; state.banner = ''; render(); };
  const clearBtn = document.getElementById('clear-btn');
  if (clearBtn) clearBtn.onclick = clearApplicant;
  const demoBtn = document.getElementById('demo-results-btn');
  if (demoBtn) demoBtn.onclick = demoResults;
  const launchBtn = document.getElementById('launch-koalafi-btn');
  if (launchBtn) launchBtn.onclick = launchKoalafi;
  const cardLaunch = document.getElementById('card-launch-koalafi');
  if (cardLaunch) cardLaunch.onclick = launchKoalafi;
  const consentBox = document.getElementById('consent');
  if (consentBox) consentBox.onchange = (e) => { state.consent = e.target.checked; saveState(); };
  document.querySelectorAll('input[name], select[name]').forEach(el => {
    el.addEventListener('input', syncApplicant);
    el.addEventListener('change', syncApplicant);
  });
  document.querySelectorAll('[data-dashboard]').forEach(btn => {
    btn.onclick = () => window.open(DASHBOARD_URLS[btn.dataset.dashboard], '_blank', 'noopener,noreferrer');
  });
}
function handleLogin() {
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  if (email === ADMIN_EMAIL.toLowerCase() && password === ADMIN_PASSWORD) {
    state.loggedIn = true;
    state.banner = 'Logged in.';
    render();
  } else {
    alert('Invalid email or password.');
  }
}
function syncApplicant() {
  const next = { ...state.applicant };
  document.querySelectorAll('input[name], select[name]').forEach(el => {
    next[el.name] = el.type === 'checkbox' ? el.checked : (el.name === 'directDeposit' ? el.value === 'true' : el.value);
  });
  state.applicant = next;
  saveState();
}
function validateApplicant() {
  const required = ['firstName','lastName','phone','email','dob','ssn','monthlyIncome','address1','city','state','zip','payFrequency','lastPaycheck'];
  const missing = required.filter(k => !String(state.applicant[k] || '').trim());
  if (!state.consent) missing.unshift('consent checkbox');
  return missing;
}
function launchKoalafi() {
  syncApplicant();
  const missing = validateApplicant();
  if (missing.length) {
    alert(`Missing required fields: ${missing.join(', ')}`);
    return;
  }
  const payload = {
    provider: 'koalafi',
    timestamp: new Date().toISOString(),
    applicant: state.applicant
  };
  localStorage.setItem('tfs_current_applicant', JSON.stringify(payload));
  window.dispatchEvent(new CustomEvent(EXTENSION_EVENT, { detail: payload }));
  // fallback for pages without extension bridge
  window.postMessage({ type: EXTENSION_EVENT, payload }, '*');
  state.banner = 'Koalafi launch started. New tab opened. Extension should auto-fill phone, pause for OTP, then continue.';
  const result = state.results.find(r => r.id === 'koalafi');
  result.status = 'pending';
  result.amount = null;
  result.notes = 'Application launched. Enter OTP when prompted, then the extension should continue filling.';
  state.results.forEach(r => r.best = false);
  saveState();
  render();
  window.open(KOALAFI_URL_BASE, '_blank', 'noopener,noreferrer');
  clearApplicant(true);
}
function clearApplicant(silent = false) {
  state.applicant = defaultApplicant();
  state.consent = false;
  localStorage.removeItem('tfs_current_applicant');
  if (!silent) state.banner = 'Customer form cleared.';
  saveState();
  render();
}
function demoResults() {
  const amounts = [4200, 3500, null, null, null];
  state.results = state.results.map((r, i) => ({
    ...r,
    status: i < 2 ? 'approved' : i === 2 ? 'pending' : 'ready',
    amount: amounts[i],
    notes: i < 2 ? 'Demo result only. Replace with live integration later.' : r.notes,
    best: false
  }));
  const best = state.results.filter(r => r.amount).sort((a,b) => b.amount - a.amount)[0];
  if (best) best.best = true;
  state.banner = 'Demo results loaded.';
  render();
}
function escapeHtml(str) { return String(str).replace(/[&<>"]/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s])); }
function escapeAttr(str) { return escapeHtml(str).replace(/'/g, '&#39;'); }
