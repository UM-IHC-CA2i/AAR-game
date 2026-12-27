/* Review toolbar above the phone (desktop width). Shown only with ?dev=1. */
ML.dev = () => {
  const el = ML.$('dev'), C = ML.content;
  if (!C.config.dev) { el.hidden = true; return; }
  const st = ML.st, views = [['home', 'Home'], ['map', 'Map'], ['catalog', 'Rooms'], ['score', 'Score']];
  el.className = 'dev'; el.hidden = false;
  el.innerHTML = views.map(([k, n]) => `<button class="${st.screen === k ? 'on' : ''}" data-act="devView" data-arg="${k}">${n}</button>`).join('') +
    `<select id="dev-job">${Object.entries(C.jobs).map(([k, j]) => `<option value="${k}" ${k === st.job ? 'selected' : ''}>${j.role}</option>`).join('')}</select>` +
    `<select id="dev-look">${C.config.looks.map(t => `<option value="${t.id}" ${t.id === ML.look().id ? 'selected' : ''}>${t.name}</option>`).join('')}</select>` +
    `<label>Jump <input id="dev-jump" type="range" min="0" max="${ML.map.rows.length - 1}" value="${st.path.length}"></label>` +
    `<button data-act="devCompute">+50 Compute</button><button data-act="devReset">Reset</button>`;
  ML.$('dev-job').onchange = e => { st.job = e.target.value; ML.save(); ML.render(); };
  ML.$('dev-look').onchange = e => { ML.setLook(e.target.value); ML.render(); };
  ML.$('dev-jump').oninput = e => ML.devJump(+e.target.value);
};
ML.act.devView = v => { if (!ML.st.job) ML.st.job = Object.keys(ML.content.jobs)[0]; ML.go(v); };
ML.act.devCompute = () => { ML.addCompute(50); ML.render(); };
ML.act.devReset = () => { ML.reset(true); ML.render(); };
// Walk the map to row k, choosing rooms in turn.
ML.devJump = k => {
  const st = ML.st; if (!st.job) st.job = Object.keys(ML.content.jobs)[0];
  st.path = []; let p = null;
  for (let i = 0; i < k; i++) { const o = p ? ML.map.kids(p) : ML.map.rows[0].nodes, n = o[i % o.length]; st.path.push(n.id); p = n; }
  st.screen = 'map'; ML.save(); ML.render();
};
