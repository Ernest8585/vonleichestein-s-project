const PLANS = [
  { id: 'basic', name: 'Basic', priceUsd: 20, dailyViews: 5, videosPerDay: 5, earnPerView: 0.25, minWithdrawal: 50, support: 'Basic support', accent: 'gray' },
  { id: 'standard', name: 'Standard', priceUsd: 25, dailyViews: 10, videosPerDay: 10, earnPerView: 0.40, minWithdrawal: 100, support: 'Priority support', accent: 'green', popular: true },
  { id: 'premium', name: 'Premium', priceUsd: 35, dailyViews: 15, videosPerDay: 15, earnPerView: 1.00, minWithdrawal: 200, support: '24/7 Priority support', accent: 'amber' },
  { id: 'ultimate', name: 'Ultimate', priceUsd: 45, dailyViews: 20, videosPerDay: 20, earnPerView: 1.50, minWithdrawal: 500, support: 'VIP support', accent: 'purple' },
  { id: 'platinum', name: 'Platinum', priceUsd: 60, dailyViews: 30, videosPerDay: 30, earnPerView: 2.00, minWithdrawal: 800, support: 'VIP+ support', accent: 'blue' },
  { id: 'diamond', name: 'Diamond', priceUsd: 80, dailyViews: 40, videosPerDay: 40, earnPerView: 3.00, minWithdrawal: 1500, support: 'Dedicated account manager', accent: 'blue' },
  { id: 'elite', name: 'Elite', priceUsd: 100, dailyViews: 50, videosPerDay: 50, earnPerView: 4.00, minWithdrawal: 3000, support: 'Personal concierge support', accent: 'blue' },
];

const STATUSES = [
  { id: 'v1', title: 'City Walk 1', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-10s.mp4' },
  { id: 'v2', title: 'Coffee Pour 1', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4' },
  { id: 'v3', title: 'Typing Fast 1', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-15s.mp4' },
  { id: 'v4', title: 'Sunset Beach 1', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-20s.mp4' },
  { id: 'v5', title: 'City Walk 2', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-10s.mp4' },
  { id: 'v6', title: 'Coffee Pour 2', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4' },
  { id: 'v7', title: 'Typing Fast 2', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-15s.mp4' },
  { id: 'v8', title: 'Sunset Beach 2', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-20s.mp4' },
  { id: 'v9', title: 'City Walk 3', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-10s.mp4' },
  { id: 'v10', title: 'Coffee Pour 3', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4' },
  { id: 'v11', title: 'Typing Fast 3', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-15s.mp4' },
  { id: 'v12', title: 'Sunset Beach 3', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-20s.mp4' },
  { id: 'v13', title: 'City Walk 4', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-10s.mp4' },
  { id: 'v14', title: 'Coffee Pour 4', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4' },
  { id: 'v15', title: 'Typing Fast 4', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-15s.mp4' },
  { id: 'v16', title: 'Sunset Beach 4', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-20s.mp4' },
  { id: 'v17', title: 'City Walk 5', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-10s.mp4' },
  { id: 'v18', title: 'Coffee Pour 5', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4' },
  { id: 'v19', title: 'Typing Fast 5', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-15s.mp4' },
  { id: 'v20', title: 'Sunset Beach 5', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-20s.mp4' },
  { id: 'v21', title: 'City Walk 6', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-10s.mp4' },
  { id: 'v22', title: 'Coffee Pour 6', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4' },
  { id: 'v23', title: 'Typing Fast 6', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-15s.mp4' },
  { id: 'v24', title: 'Sunset Beach 6', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-20s.mp4' },
  { id: 'v25', title: 'City Walk 7', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-10s.mp4' },
  { id: 'v26', title: 'Coffee Pour 7', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4' },
  { id: 'v27', title: 'Typing Fast 7', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-15s.mp4' },
  { id: 'v28', title: 'Sunset Beach 7', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-20s.mp4' },
  { id: 'v29', title: 'City Walk 8', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-10s.mp4' },
  { id: 'v30', title: 'Coffee Pour 8', mediaUrl: 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4' },
];

function getUser() {
  const raw = localStorage.getItem('wsve_user');
  return raw ? JSON.parse(raw) : null;
}

function setUser(u) {
  localStorage.setItem('wsve_user', JSON.stringify(u));
}

function resetDailyIfNeeded(u) {
  const today = new Date().toISOString().slice(0, 10);
  if (u.lastReset !== today) {
    u.dailyViewsUsed = 0;
    u.viewedToday = {};
    u.lastReset = today;
    u.playlist = [];
    u.playlistDate = today;
  }
}

function ensureUserDefaults(u) {
  u.walletUsd = u.walletUsd ?? 0;
  u.dailyViewsUsed = u.dailyViewsUsed ?? 0;
  u.viewedToday = u.viewedToday ?? {};
  u.lastReset = u.lastReset ?? new Date().toISOString().slice(0, 10);
  u.playlist = u.playlist ?? [];
  u.playlistDate = u.playlistDate ?? u.lastReset;
}

function formatUsd(n) { return `$${n.toFixed(2)}`; }

function renderPlans(container) {
  container.innerHTML = '';
  PLANS.forEach(p => {
    const el = document.createElement('div');
    el.className = `plan-option accent-${p.accent || 'gray'}`;
    el.setAttribute('data-plan', p.id);
    el.innerHTML = `
      ${p.popular ? '<div class="plan-badge">Most Popular</div>' : ''}
      <div class="row" style="align-items:center;"> 
        <div style="flex:1;">
          <div class="title">${p.name}</div>
          <div style="font-size:28px;font-weight:900">${formatUsd(p.priceUsd)} <span class="muted">one-time</span></div>
          <div class="rate" style="font-weight:900;margin-top:6px">${p.earnPerView.toFixed(2)} per view</div>
          <div class="muted">Earn ${formatUsd(p.earnPerView)} for each status you watch</div>
          <div class="spacer"></div>
          <div class="list">
            <div>✔ Earn ${formatUsd(p.earnPerView)} per status view</div>
            <div>✔ Watch up to ${p.videosPerDay} statuses daily</div>
            <div>✔ Minimum withdrawal: $${p.minWithdrawal}</div>
            <div>✔ ${p.support}</div>
          </div>
        </div>
        <div class="radio" aria-hidden="true"></div>
      </div>
    `;
    container.appendChild(el);
  });
  container.querySelectorAll('.plan-option[data-plan]').forEach(card => {
    card.addEventListener('click', async () => {
      const id = card.getAttribute('data-plan');
      container.querySelectorAll('.plan-option').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      localStorage.setItem('wsve_pending_plan', id);
      const u = getUser();
      if (!u) { location.href = '/register.html'; return; }
      location.href = '/payment.html';
    });
  });
}

function getPlan(planId) { return PLANS.find(p => p.id === planId); }

function getStatusById(id) { return STATUSES.find(s => s.id === id); }

function ensureDailyPlaylist(u) {
  const p = u.planId ? getPlan(u.planId) : null;
  if (!p) return [];
  const today = new Date().toISOString().slice(0, 10);
  if (!u.playlist || u.playlistDate !== today || u.playlist.length !== p.videosPerDay) {
    const ids = STATUSES.slice(0, Math.min(p.videosPerDay, STATUSES.length)).map(s => s.id);
    u.playlist = ids;
    u.playlistDate = today;
    setUser(u);
  }
  return u.playlist;
}

function requireAuth() {
  const u = getUser();
  if (!u) { location.href = '/register.html'; return null; }
  ensureUserDefaults(u);
  resetDailyIfNeeded(u);
  setUser(u);
  return u;
}

function higherPlansThan(planId) {
  const current = getPlan(planId);
  if (!current) return PLANS;
  return PLANS.filter(p => p.priceUsd > current.priceUsd);
}

function createResetToken(email) {
  const token = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const resets = JSON.parse(localStorage.getItem('wsve_resets') || '{}');
  resets[token] = { email, createdAt: Date.now() };
  localStorage.setItem('wsve_resets', JSON.stringify(resets));
  return token;
}

function consumeResetToken(token, newPassword) {
  const resets = JSON.parse(localStorage.getItem('wsve_resets') || '{}');
  const entry = resets[token];
  if (!entry) return false;
  const user = getUser();
  if (!user || user.email !== entry.email) return false;
  user.password = newPassword;
  setUser(user);
  delete resets[token];
  localStorage.setItem('wsve_resets', JSON.stringify(resets));
  return true;
}

async function requestWithdrawal(address, amountUsd, minUsd = 20) {
  const u = requireAuth();
  if (amountUsd < minUsd) { alert(`Minimum withdrawal is $${minUsd}`); return false; }
  try {
    const r = await fetch('/api/withdrawal/request', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: u.email, address, amountUsd })
    });
    const data = await r.json();
    if (!r.ok || data.error) { throw new Error(data.error || 'Failed'); }
    alert('Withdrawal requested. Admin approval pending.');
    return true;
  } catch (e) {
    const reqs = JSON.parse(localStorage.getItem('wsve_withdrawals') || '[]');
    reqs.push({ id: 'w' + Date.now(), email: u.email, address, amountUsd, status: 'pending', createdAt: Date.now() });
    localStorage.setItem('wsve_withdrawals', JSON.stringify(reqs));
    alert('Withdrawal requested locally. Admin approval pending.');
    return true;
  }
}
