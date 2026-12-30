/* Render loop, screen switching and job themes. Loaded last. */
ML.render = () => {
  const st = ML.st, scr = ML.$('scr');
  // First run: title, job pick, then the player screen (head, nickname). The map tour (js/intro.js) teaches the rest.
  if ((st.screen === 'map' || st.screen === 'score' || st.screen === 'nick') && !st.job) st.screen = 'home';
  else if (st.screen === 'map' && !st.nick) st.screen = 'nick';
  // The Arcade layout replaces some screens (home, map); otherwise the shared screen is used.
  // The title screen is plain Arcade; from the select screen on, the player's picked look (prefs.theme).
  ML.setTheme(urlTheme || (st.screen === 'home' && !(ML.selJob && ML.selJob()) ? 'arcade' : ML.look()));
  const L = ML.layouts.arcade || {}, fn = L[st.screen] || ML.screens[st.screen] || ML.screens.home;
  ML.scrollY = 0;
  scr.innerHTML = fn();
  scr.scrollTop = ML.scrollY;
  if (st.screen === 'map' && L.afterMap) L.afterMap();
  ML.$('rail').hidden = st.screen === 'nick';
  if (st.screen === 'score') ML.lb.submitRun();
  ML.story.check();
  ML.dev();
  ML.host();
};
ML.go = screen => { ML.st.screen = screen; ML.save(); ML.closeSheet(); ML.render(); };

/* Themes (config.themes): Arcade is the base; the picked theme's css file loads on top of it.
   The theme is the player's choice (prefs.theme), separate from the job. */
ML.theme = () => document.documentElement.dataset.theme || 'arcade';
ML.looks = () => Object.keys(ML.content.config.themes).filter(k => k !== 'arcade');
ML.look = () => ML.looks().includes(ML.st.prefs.theme) ? ML.st.prefs.theme : ML.looks()[0];
// Theme chips for the select screen and Settings; tapping one calls act (default 'pickLook').
ML.lookPicker = (act = 'pickLook') => `<div class="look-pick" role="radiogroup" aria-label="Theme">${ML.looks().map(k =>
  `<button class="ar-slot look ${k === ML.look() ? 'on' : ''}" role="radio" aria-checked="${k === ML.look()}" data-act="${act}" data-arg="${k}"><span>${ML.esc(ML.content.config.themes[k].name)}</span></button>`).join('')}</div>`;
ML.act.pickLook = k => { ML.st.prefs.theme = k; ML.save(); const y = ML.$('scr').scrollTop; ML.render(); ML.$('scr').scrollTop = y; };
ML.setTheme = id => {
  const T = ML.content.config.themes, t = T[id] || T.arcade, root = document.documentElement;
  if (root.dataset.theme === id) return;
  root.dataset.theme = T[id] ? id : 'arcade';
  const css = ML.$('job-css'), f = ML.$('job-font');
  if (t.css) css.href = t.css + '?v=' + ML.content.config.ver; else css.removeAttribute('href');
  if (t.font) f.href = t.font; else f.removeAttribute('href');
  document.querySelector('meta[name="theme-color"]').content = t.bar || '#131116';
};
ML.applyPrefs = () => {
  const p = ML.st.prefs, root = document.documentElement;
  root.toggleAttribute('data-calm', !!p.motion);
  root.toggleAttribute('data-big', !!p.big);
};

/* Side rail: Settings, Help, Leaderboard (always on top of the screen, under sheets). */
ML.$('rail').innerHTML = [['settings', 'Settings', '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'],
  ['help', 'Help', '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>'],
  ['board', 'Leaderboard', '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>']]
  .map(([a, n, d]) => `<button data-act="${a}" aria-label="${n}" title="${n}"><svg viewBox="0 0 24 24">${d}</svg></button>`).join('');

if (ML.st.c == null) ML.st.c = ML.econ().start;
ML.$('ov').addEventListener('click', e => { if (e.target.id === 'ov' && !e.target.dataset.lock) ML.closeSheet(); });
const urlTheme = (location.search.match(/[?&]theme=([\w-]+)/) || [])[1];
ML.$('font-css').href = ML.content.config.baseFont;
ML.applyPrefs();
ML.render();

// Portrait only. Browsers allow the lock only in some cases (installed app, full screen), so try on the first tap and ignore a refusal; css/base.css .turn covers the rest.
document.addEventListener('pointerdown', () => { try { screen.orientation.lock('portrait').catch(() => {}); } catch (e) {} }, {once: true});
