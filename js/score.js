/* Scoring. Every job is scored on the same standards.
   PLACEHOLDER numbers: the ranking scores below are made up. Later they come from the
   pretrained lookup (results.json) keyed by data source, model, training length and shortcut fix. */
(() => {
  const C = ML.content, clamp = v => Math.max(0, Math.min(100, Math.round(v)));
  const opt = id => { const i = ML.st.picks[id]; return i == null ? null : C.stops[id].opts[i][2]; };

  // Ranking score (AUC: 0.5 = coin flip, 1 = perfect) at home and at Hospital B.
  ML.auc = () => {
    const [w, l] = ML.st.res[0];
    let a = .72 + ({small: .03, medium: .07, large: .1, vit: ['huge', 'public'].includes(opt('src')) ? .1 : .01}[opt('model')] || 0)
      + ({5: 0, 20: .06, 100: .02}[opt('train')] || 0) + Math.min(.05, (w - l) * .01) + (opt('clean') ? .02 : 0);
    const home = Math.min(.98, a + .08);
    const b = Math.min(.95, a - (opt('boss') ? 0 : .06) + (opt('src') === 'medium' ? .03 : 0));
    return {home: +home.toFixed(2), b: +b.toFixed(2)};
  };

  ML.score = () => {
    const st = ML.st, a = ML.auc(), [dw, dl] = st.res[0], [pw, pl] = st.res[2];
    const parts = {
      data: 45 + dw * 10 - dl * 6 + (opt('clean') || 0) + ({small: 0, huge: 5, medium: 10, public: 2}[opt('src')] || 0),
      b: (a.b - .5) * 200,
      goal: 60 + (opt('thr') ? 20 : 0) + (pw - pl) * 5,
      safe: ({suggest: 85, signoff: 90, alone: 45}[opt('tool')] || 50) + ({show: 5, ask: 10, cap: 5}[opt('guard')] || 0),
      read: st.final == null ? 0 : C.finalCase.choices[st.final][1],
      left: st.c * 2
    };
    Object.keys(parts).forEach(k => parts[k] = clamp(parts[k]));
    const vals = Object.values(parts);
    return {parts, total: Math.round(vals.reduce((s, v) => s + v, 0) / vals.length), auc: a};
  };

  ML.standards = [
    ['data', 'Data quality', 'From the cleaning rooms and your data source'],
    ['b', 'Hospital B score', 'How well it ranks sick films above healthy ones at a new hospital'],
    ['goal', 'Job target', 'How close your cutoff lands to your job\'s target'],
    ['safe', 'Safe use', 'How much the agent may do, and its guardrail'],
    ['read', 'Reading room', 'Your call on the last case'],
    ['left', 'Compute left', 'Small bonus for a lean build']
  ];

  // Extra panel shown inside some stop sheets.
  ML.stopInfo = id => {
    const a = ML.auc();
    if (id === 'own') return `<div class="panel"><div class="kv"><b>Ranking score at home</b>${a.home}</div><small>0.5 is a coin flip, 1.0 is perfect.</small></div>`;
    if (id === 'boss') return `<div class="panel"><div class="kv"><b>Home</b>${a.home}</div><div class="kv"><b>Hospital B</b>${a.b} <span class="tag r">${(a.b - a.home).toFixed(2)}</span></div><small>${ML.st.res[0][0] ? 'Did your data rooms catch the chest tubes?' : 'A drop like this is common at a new site.'}</small></div>`;
    if (id === 'thr') return `<div class="note"><b>Your target: ${ML.esc(ML.job().goal)}.</b> ${ML.esc(ML.job().goalLong)}</div>`;
    return '';
  };
})();
