/* Shared namespace, helpers, state and Compute. Loaded first. */
window.ML = {content: {}, tasks: {}, rooms: {}, screens: {}, layouts: {}, act: {}};

ML.$ = id => document.getElementById(id);
ML.esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
ML.hash = s => { let x = 7; for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x; };
ML.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
ML.pickN = (a, n) => ML.shuffle(a).slice(0, n);

/* ---------- state (saved in the browser so a refresh keeps progress) ---------- */
const SAVE_KEY = 'modelLab.v1';
ML.fresh = () => ({
  job: null, screen: 'home',
  nick: '', toured: false,  // nick kept across resets; toured (the map tour has played) resets so every new run gets the tour
  look: null,          // your drawn head from the player screen (js/heads.js look); kept across resets
  prefs: {sound: true, vib: true, motion: false, big: false, theme: 'att'}, // theme: the look, picked apart from the job
  sent: false,         // this run's score already sent to the leaderboard
  path: [],            // node ids, one per map row
  c: null,             // Compute, set from config on start
  picks: {},           // stop id -> option index
  res: [[0, 0], [0, 0], [0, 0], [0, 0]], // per region: [wins, losses]
  asked: [],           // recharge questions already used
  final: null,         // reading-room choice index
  flags: {},           // story flags set by act choices (js/story.js)
  seen: [],            // story scenes already played
  inv: {shield: 0, retry: 0, double: 0} // power-ups (js/loot.js); they change Compute and setbacks, never model results
});
ML.load = () => { try { const s = Object.assign(ML.fresh(), JSON.parse(localStorage.getItem(SAVE_KEY)) || {}); s.inv = Object.assign(ML.fresh().inv, s.inv); return s; } catch (e) { return ML.fresh(); } };
ML.save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(ML.st)); } catch (e) {} };
ML.st = ML.load();
const KEEP = ['nick', 'look', 'prefs', 'planSig'];
ML.reset = keepJob => { if (ML.story) ML.story.stop(); if (ML.intro) ML.intro.stop(); const j = ML.st.job, old = ML.st; ML.st = ML.fresh(); KEEP.forEach(k => ML.st[k] = old[k]); ML.st.c = ML.econ().start; if (keepJob) { ML.st.job = j; ML.st.screen = 'map'; } ML.save(); };

/* ---------- Compute ---------- */
ML.econ = () => ML.content.config.econ;
ML.addCompute = n => { ML.st.c = Math.max(0, ML.st.c + n); ML.save(); };
ML.canAfford = n => ML.st.c >= n;
ML.signed = n => (n > 0 ? '+' : '') + n;

/* Random id for this device (leaderboard). Survives resets. */
ML.device = () => { let d; try { d = localStorage.getItem('modelLab.device'); if (!d) { d = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); localStorage.setItem('modelLab.device', d); } } catch (e) { d = d || 'anon'; } return d; };

/* ---------- actions: any element with data-act="name" data-arg="x" calls ML.act.name(x, el) ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const f = ML.act[el.dataset.act];
  if (f) f(el.dataset.arg, el);
});
/* Forms: <form data-form="name"> calls ML.act.name(form) on submit (Enter key or button). */
document.addEventListener('submit', e => {
  const f = ML.act[e.target.dataset.form];
  if (f) { e.preventDefault(); f(e.target); }
});
