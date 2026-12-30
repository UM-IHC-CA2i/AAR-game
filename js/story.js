/* Story: four acts, told as a full-screen group chat.
   Acts 1-4 are shared (js/content/story/shared.js); each job's opening and endings are in js/content/story/<job>.js.
   A job file may also override a shared act by using the same key. This file only plays it.
   Scenes: open (after the job pick), act0-act3 (first time the player enters each region),
   and one ending (before the score). Act choices set flags; flags can change later lines and pick the ending.
   Flags and Compute from choices never change the model's real results. */
(() => {
  const C = ML.content;
  // The job's scenes on top of the shared acts; casts are merged.
  const S = () => { const j = C.story[ML.st.job], sh = C.storyShared || {};
    return j && Object.assign({}, sh, j, {cast: Object.assign({}, sh.cast, j.cast)}); };
  const st = () => { ML.st.flags = ML.st.flags || {}; ML.st.seen = ML.st.seen || []; return ML.st; };
  const story = ML.story = {};

  /* Lines: {who: cast key | 'you' | omitted for the narrator, text, img (placeholder label), when: flag, unless: flag}.
     when / unless hide a line unless that flag is set / not set. A flag name may start with '!' to mean "not". */
  const shows = l => (!l.when || story.flag(l.when)) && (!l.unless || !story.flag(l.unless));
  story.flag = f => f[0] === '!' ? !st().flags[f.slice(1)] : !!st().flags[f];

  // Safe calls: story flags marked safe plus safe build picks (see C.storyRules). Picks the ending.
  story.safeCount = () => {
    const R = C.storyRules, s = st();
    return R.safeFlags.filter(f => s.flags[f]).length + R.safePicks.filter(([id, ok]) => s.picks[id] != null && ok(s.picks[id])).length;
  };
  story.ending = () => C.storyRules.endings.find(e => story.safeCount() >= e.min).id;

  /* Chat player: each scene is a group chat. The first line arrives on its own; after that every line waits
     for a tap (typing dots for cast lines, then the text types out; a tap during either finishes it). A choice shows as reply buttons; the pick is sent as your message. */
  let q = null, timer = null; // q: the scene now playing {key, sc, lines, i, done}
  story.play = (key, done) => {
    const sc = S() && S()[key];
    if (!sc) return done && done();
    clearTimeout(timer);
    st().seen.push(key); ML.save();
    q = {key, sc, lines: (Array.isArray(sc) ? sc : sc.lines).filter(shows), i: 0, done, last: null};
    open();
  };

  /* A build stop with a scene keyed 'stop:<id>' plays it the first time (js/rooms.js), then opens the stop. */
  story.atStop = (id, then) => { const k = 'stop:' + id; if (!story.scene(k) || st().seen.includes(k)) return false; story.play(k, then); return true; };

  /* First visit to a region on the map. New run: opening chat (ends with the mission brief), comic walk,
     project window, Act 1, then the map (and the tour on the first run). Later worlds: project window, then the act. */
  story.check = () => {
    if (!ML.st.job || ML.st.screen !== 'map' || q || ML.intro.busy() || ML.map.done()) return;
    const r = ML.map.region(), key = 'act' + r, I = ML.intro;
    // Each act opens with its comic (scene.comic), then the chat.
    const act = k => () => I.comic((S()[k] || {}).comic, () => story.play(k, I.land));
    if (!st().seen.includes('open')) return story.play('open', () => I.walk(() => I.desk(0, act('act0'))));
    if (!st().seen.includes(key)) I.desk(r, act(key));
  };
  story.scene = key => S() && S()[key]; // job scene or shared value (brief, walk, desk, ...)

  const cut = () => ML.$('cut'), log = () => ML.$('ch-log'), foot = () => ML.$('ch-foot');
  const wait = on => { q.wait = on; const t = ML.$('ch-tap'); if (t) t.classList.toggle('on', on); };
  const castOf = () => S().cast || {};
  // A world color per cast member, in cast order; look draws the head (js/heads.js).
  const person = story.person = k => {
    if (k === 'you') return {name: 'You', you: true, look: ML.you()};
    const c = castOf()[k] || {name: k}, i = Object.keys(castOf()).indexOf(k);
    return Object.assign({z: 'z' + ((i < 0 ? 0 : i) % 4 + 1)}, c);
  };
  const open = () => {
    const el = cut(), sc = q.sc, r = sc.region != null ? sc.region : -1;
    // Header lists the people who speak in this scene.
    const said = sc.lines.concat(...((sc.choice || {}).options || []).map(o => o.reply || []), ...sc.lines.filter(l => l.reply).map(l => l.reply.map(o => o.then)).flat(2));
    const names = [...new Set(said.map(l => l.who).filter(k => k && k !== 'you'))].map(k => person(k).name).join(', ');
    el.className = 'cut chat' + (r >= 0 ? ' z' + (r + 1) : '');
    const heads = [...new Set(said.map(l => l.who).filter(k => k && k !== 'you'))].slice(0, 3).map(k => ML.face(person(k).look, 'n', 28)).join('');
    el.innerHTML = `<header class="ch-top"><span class="ch-grp" aria-hidden="true">${ML.icon('event')}</span>
        <div class="ch-id"><b>${ML.esc(sc.where || S().app || 'Messages')}</b><small>${ML.esc(S().app || 'Messages')} &middot; ${names ? ML.esc(names) + ', ' : ''}you</small></div>
        <span class="ch-heads">${heads}</span><button class="ct-skip" data-act="cutSkip">Skip</button></header>
      <div class="ch-log" id="ch-log" data-act="cutNext" aria-live="polite"><div class="ch-day"><span>${[sc.time, sc.title].filter(Boolean).map(ML.esc).join(' &middot; ')}</span></div></div>
      <button class="ch-tap" id="ch-tap" data-act="cutNext">Tap to continue</button><div class="ch-foot" id="ch-foot"></div>`;
    el.hidden = false;
    step();
  };
  const scroll = () => { const l = log(); l.scrollTo({top: l.scrollHeight, behavior: ML.calm() ? 'auto' : 'smooth'}); };
  // After the reply bar slides open (.35s), the thread is shorter: scroll again so the last line stays in view.
  const scrollOpen = () => { scroll(); setTimeout(() => q && log() && scroll(), 380); };
  const add = html => { const t = log().querySelector('.ch-typing'); if (t) t.remove(); log().insertAdjacentHTML('beforeend', html); scroll(); };
  // typed: the text types out after the bubble appears (see step).
  const bubble = (line, typed) => {
    if (line.card || line.recap) { q.last = null; return line.recap ? recap() : card(line.card); }
    if (!line.who) { q.last = null; return `<p class="ch-note">${ML.esc(line.text)}</p>`; }
    const p = person(line.who), first = q.last !== line.who; q.last = line.who;
    const body = (line.img ? ML.ph(line.img) : '') + (typed ? '<p class="tx"></p>' : `<p>${ML.esc(line.text)}</p>`);
    const head = first ? ML.face(p.look, line.mood, 34, typed ? 'talk' : '') : '<span class="hd sp" style="width:34px"></span>';
    if (p.you) return `<div class="ch-msg me${first ? ' first' : ''}">${head}<div class="ch-b">${body}</div></div>`;
    return `<div class="ch-msg ${p.z}${first ? ' first' : ''}">${head}<div class="ch-b">
      ${first ? `<b class="ch-who">${ML.esc(p.name)}${p.role ? ` <small>${ML.esc(p.role)}</small>` : ''}</b>` : ''}${body}</div></div>`;
  };
  /* Card line {card: {k, title, text, art, list: [[title, text]], stats: [[number, label]]}}: an explainer or report
     inside the chat. art names a drawing in the shared scene's art (js/content/story/shared.js). */
  const card = c => `<div class="ch-card">${c.k ? `<div class="eb">${ML.esc(c.k)}</div>` : ''}${c.title ? `<h3>${ML.esc(c.title)}</h3>` : ''}${c.text ? `<p>${ML.esc(c.text)}</p>` : ''}
    ${c.art && (S().art || {})[c.art] ? `<div class="ch-art">${S().art[c.art]}</div>` : ''}
    ${c.stats ? `<div class="ch-stat">${c.stats.map(([n, l]) => `<div><b>${ML.esc(n)}</b><small>${ML.esc(l)}</small></div>`).join('')}</div>` : ''}
    ${c.list ? `<ul class="ch-list">${c.list.map(([t, d], i) => `<li><i>${i + 1}</i><span><b>${ML.esc(t)}</b>${ML.esc(d)}</span></li>`).join('')}</ul>` : ''}</div>`;
  /* Recap line {recap: true}: a "So far" card built from this player's run: build picks, the act choice
     (choice.short names it) and games won per world, for every world before this scene's region. */
  const recap = () => {
    const s = st(), r = q.sc.region != null ? q.sc.region : C.regions.length;
    const worlds = C.regions.slice(0, r).map((g, k) => {
      const items = Object.keys(C.stops).filter(id => C.stops[id].region === k && C.stops[id].opts.length > 1 && s.picks[id] != null)
        .map(id => [ML.stopName(id), C.stops[id].opts[s.picks[id]][0]]);
      const ch = (S()['act' + k] || {}).choice;
      if (ch && s.seen.includes('act' + k)) { const o = ch.options.find(o => o.flag && s.flags[o.flag]) || ch.options.find(o => !o.flag); if (o) items.push([ch.short || 'Your call', o.text]); }
      const [w, l] = s.res[k] || [0, 0]; items.push(['Games', `${w} won, ${l} lost`]);
      return `<div class="rc-w z${k + 1}"><b>${ML.esc(g.name)}</b><dl>${items.map(([a, b]) => `<dt>${ML.esc(a)}</dt><dd>${ML.esc(b)}</dd>`).join('')}</dl></div>`;
    });
    return `<div class="ch-card recap"><div class="eb">So far</div><h3>Your model up to now</h3>${worlds.join('')}</div>`;
  };
  // Type a line out about 20 ms a letter; a tap on the thread finishes it (typing.fin).
  let typing = null;
  const typeOut = (el, text, done) => {
    let n = 0;
    const t = setInterval(() => { n++; el.textContent = text.slice(0, n); log().scrollTop = log().scrollHeight; if (n >= text.length) typing.fin(); }, 20);
    typing = {t, el, text, fin: () => { clearInterval(t); typing = null; el.textContent = text; done(); }};
  };
  // Show the next line (typing dots first for cast), then wait for a tap. Lines marked auto (your sent reply) go straight on.
  const step = now => {
    clearTimeout(timer); wait(false);
    const line = q.lines[q.i];
    if (!line) return finish();
    if (line.reply) return replies(line);
    const typed = line.who && !ML.calm();
    const show = () => {
      add(bubble(line, typed)); q.i++;
      const next = () => { const h = log().querySelector('.hd.talk'); if (h) h.classList.remove('talk'); line.auto ? step(true) : wait(true); };
      if (!typed) return next();
      const tx = [...log().querySelectorAll('.tx')].pop(); tx.classList.remove('tx'); typeOut(tx, line.text, next);
    };
    if (now || ML.calm()) return show();
    const p = line.who && line.who !== 'you' ? person(line.who) : null;
    if (p && !log().querySelector('.ch-typing')) add(`<div class="ch-msg ch-typing ${p.z}">${ML.face(p.look, line.mood, 34, 'talk')}<div class="ch-b"><i></i><i></i><i></i></div></div>`);
    timer = setTimeout(show, p ? 650 : 300);
  };
  // Reply line: pick what you say; it only changes what comes next (then: one line or a list, e.g. explainer cards).
  const replies = line => {
    foot().innerHTML = `<p class="ct-q">Reply</p>${line.reply.map((o, k) => `<button class="ct-opt" data-act="cutReply" data-arg="${k}">${ML.esc(o.text)}${o.note ? `<small>${ML.esc(o.note)}</small>` : ''}</button>`).join('')}`;
    foot().classList.add('on'); scrollOpen();
  };
  const finish = () => {
    clearTimeout(timer); wait(false);
    const ch = q.sc.choice;
    // The opening ends with the mission brief, then the walk to the lab.
    if (q.key === 'open' && !ch && story.scene('brief') && !q.briefed) { q.briefed = true; wait(false); return ML.intro.brief(cut(), end); }
    foot().innerHTML = ch ? `<p class="ct-q">${ML.esc(ch.q)}</p>${ch.options.map((o, k) =>
        `<button class="ct-opt" data-act="cutPick" data-arg="${k}">${ML.esc(o.text)}${o.note ? `<small>${ML.esc(o.note)}</small>` : ''}</button>`).join('')}`
      : ML.btn('Continue', 'cutEnd');
    foot().classList.add('on');
    scrollOpen();
  };
  // Close the chat without running its done step (resets, job switch).
  story.stop = () => { clearTimeout(timer); if (typing) clearInterval(typing.t); typing = null; q = null; cut().hidden = true; cut().innerHTML = ''; };
  const end = () => { if (!q) return; clearTimeout(timer); const d = q.done; cut().hidden = true; cut().innerHTML = ''; q = null; d && d(); };

  // Tap the thread: finish the line typing out, show a line waiting behind typing dots, or move to the next line.
  ML.act.cutNext = () => {
    if (!q || q.briefed) return;
    if (typing) return typing.fin();
    if (log().querySelector('.ch-typing')) return step(true);
    if (q.wait) step();
  };
  ML.act.cutReply = k => {
    const o = q.lines[q.i].reply[+k];
    foot().classList.remove('on'); foot().innerHTML = '';
    q.lines.splice(q.i, 1, {who: 'you', text: o.text, auto: true}, ...[].concat(o.then || []).filter(shows));
    step(true);
  };
  ML.act.cutEnd = () => q && end();
  ML.act.cutPick = k => {
    const o = q.sc.choice.options[+k];
    if (o.flag) st().flags[o.flag] = true;
    if (o.compute) ML.addCompute(o.compute);
    ML.save();
    if (o.compute) ML.toast(ML.signed(o.compute) + ' Compute');
    // Your pick is sent as a message, then a short reply for the option picked.
    foot().classList.remove('on'); foot().innerHTML = '';
    add(bubble({who: 'you', text: o.text}));
    q.lines = (o.reply || []).filter(shows); q.i = 0; q.sc = Object.assign({}, q.sc, {choice: null});
    timer = setTimeout(step, ML.calm() ? 0 : 500);
  };
  // Skip shows every line at once; choices and replies cannot be skipped. Pressed again with nothing left, it ends the scene.
  ML.act.cutSkip = () => {
    if (!q || q.briefed) return;
    if (!q.sc.choice && !q.lines[q.i]) return end();
    if (typing) { clearInterval(typing.t); typing.el.textContent = typing.text; typing = null; } // finish without moving on
    clearTimeout(timer); wait(false); log().querySelectorAll('.hd.talk').forEach(h => h.classList.remove('talk'));
    while (q.lines[q.i] && !q.lines[q.i].reply) add(bubble(q.lines[q.i++]));
    q.lines[q.i] ? replies(q.lines[q.i]) : finish();
  };
})();
