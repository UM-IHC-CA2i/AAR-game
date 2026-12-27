/* Render loop, screen switching and looks. Loaded last. */
ML.render = () => {
  const st = ML.st, scr = ML.$('scr');
  // First run: tutorial, then nickname, then the job pick.
  if (!st.tut) st.screen = 'tut';
  else if (!st.nick && st.screen !== 'tut') st.screen = 'nick';
  else if ((st.screen === 'map' || st.screen === 'score') && !st.job) st.screen = 'home';
  // A look's layout can replace any screen (home, map); otherwise the shared screen is used.
  const L = ML.layouts[ML.look().layout] || {}, fn = L[st.screen] || ML.screens[st.screen] || ML.screens.home;
  ML.scrollY = 0;
  scr.innerHTML = fn();
  scr.scrollTop = ML.scrollY;
  ML.$('rail').hidden = st.screen === 'tut' || st.screen === 'nick';
  if (st.screen === 'score') ML.lb.submitRun();
  ML.dev();
};
ML.go = screen => { ML.st.screen = screen; ML.save(); ML.closeSheet(); ML.render(); };

/* Looks: css/themes/<id>.css sets colors and fonts; js/layouts/<id>.js can replace home and map. */
ML.look = () => { const L = ML.content.config.looks; return L.find(l => l.id === ML.st.look) || L[0]; };
ML.setLook = id => {
  const cfg = ML.content.config, l = cfg.looks.find(x => x.id === id) || cfg.looks[0], root = document.documentElement;
  ML.st.look = l.id; ML.save();
  root.dataset.look = l.id;
  ML.$('theme-css').href = l.css + '?v=' + cfg.ver;
  const f = ML.$('font-css');
  if (l.font) f.href = l.font; else f.removeAttribute('href');
  document.querySelector('meta[name="theme-color"]').content = l.bar || '#ffffff';
};
ML.applyPrefs = () => {
  const p = ML.st.prefs, root = document.documentElement;
  root.toggleAttribute('data-calm', !!p.motion);
  root.toggleAttribute('data-big', !!p.big);
};

/* Side rail: Settings, Help, Leaderboard (always on top of the screen, under sheets). */
ML.$('rail').innerHTML = [['settings', 'Settings', '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'],
  ['help', 'Help', '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>'],
  ['board', 'Leaderboard', '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>']]
  .map(([a, n, d]) => `<button data-act="${a}" aria-label="${n}" title="${n}"><svg viewBox="0 0 24 24">${d}</svg></button>`).join('');

if (ML.st.c == null) ML.st.c = ML.econ().start;
ML.$('ov').addEventListener('click', e => { if (e.target.id === 'ov' && !e.target.dataset.lock) ML.closeSheet(); });
const urlLook = (location.search.match(/[?&]look=([\w-]+)/) || [])[1];
ML.setLook(urlLook || ML.look().id);
ML.applyPrefs();
ML.render();
