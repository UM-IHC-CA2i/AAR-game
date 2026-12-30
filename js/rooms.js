/* What happens when a map node is tapped. One handler per room kind in ML.rooms. */
(() => {
  const C = ML.content, E = () => ML.econ();

  ML.act.node = id => {
    const n = ML.map.nodes[id];
    if (!ML.map.avail().includes(id)) { ML.toast(ML.st.path.includes(id) ? 'Already done' : n.row < ML.st.path.length ? 'Skipped: you took another road' : 'Not reachable yet'); return; }
    ML.rooms[n.kind === 'stop' && C.stops[id].kind === 'final' ? 'final' : n.kind](n);
  };

  // Close a room: record the result, move onto the node, redraw.
  const finish = (n, gain, won, msg) => {
    if (n.id === 'trial') { ML.closeSheet(); ML.render(); return ML.toast('Trial room: map unchanged'); }
    if (gain) ML.addCompute(gain);
    if (won != null) ML.st.res[n.region][won ? 0 : 1]++;
    ML.map.advance(n.id);
    ML.closeSheet(); ML.render();
    if (msg) ML.toast(msg);
  };
  ML.finishRoom = finish;

  /* ---------- rooms ---------- */
  ML.rooms.cache = n => ML.sheet(
    ML.head('cache', 'Free Compute', C.cacheText.title) + `<p>${C.cacheText.text}</p>${ML.loot([[ML.signed(E().cache) + ' Compute', 'g']])}` +
    ML.btn('Collect', 'collect', n.id, 'go'), n.region, 'room');
  ML.act.collect = id => finish(ML.map.nodes[id], E().cache, null, ML.signed(E().cache) + ' Compute');

  ML.rooms.event = n => ML.ask({
    kind: 'event', ribbon: 'Event', title: n.item.title, text: n.item.text, options: n.item.options, why: n.item.why,
    right: E().eventGood, wrong: E().eventRisky, region: n.region,
    onDone: ok => finish(n, 0, ok)
  });

  ML.rooms.hazard = n => ML.ask({
    kind: 'hazard', ribbon: n.main ? 'Hazard on the road' : 'Hazard', title: n.item.title, text: n.item.text,
    warn: ML.st.inv.shield ? 'A wrong call would send you back one row, but your Shield will block it.' : 'A wrong call sends you back one row.',
    options: n.item.options, why: n.item.why, right: E().hazardPass, wrong: E().hazardFail, region: n.region,
    next: 'Continue',
    onDone: ok => {
      if (ok) return finish(n, 0, true);
      if (ML.st.inv.shield) { ML.st.inv.shield--; ML.addCompute(-E().hazardFail); return finish(n, 0, false, 'Shield used: no setback'); }
      ML.st.res[n.region][1]++;
      ML.map.back(); ML.closeSheet(); ML.render(); ML.toast('Sent back one row');
    }
  });

  // Mini-tasks: intro card, then js/tasks/<id>.js, else the mechanic in js/tasks/<play>.js, else the placeholder.
  const runTask = n => {
    const t = n.task, runner = ML.tasks[t.id] || ML.tasks[t.play] || ML.tasks.placeholder;
    const ctx = {
      task: t, region: n.region,
      play: () => runner.run(ctx),
      done: (gain, won) => finish(n, gain, won, gain ? ML.signed(gain) + ' Compute' : ''),
      skip: () => finish(n, 0, null, 'Skipped')
    };
    ML.kit.intro(ctx);
  };
  ML.runTask = runTask;
  ML.rooms.task = runTask;
  ML.rooms.quick = runTask;

  /* ---------- build stops ---------- */
  ML.rooms.stop = n => {
    if (ML.story.atStop(n.id, () => ML.rooms.stop(n))) return; // a stop scene (e.g. Clean the data) plays first
    const S = C.stops[n.id], ids = Object.keys(C.stops), short = S.opts.some(o => !ML.canAfford(o[1]));
    ML.sheet(
      ML.head('stop', S.boss ? 'Boss stop ' + (ids.indexOf(n.id) + 1) : 'Build stop ' + (ids.indexOf(n.id) + 1), ML.stopName(n.id)) +
      `<p>${S.what}</p>` + ML.stopInfo(n.id) +
      `<div class="opts">` + S.opts.map(([label, cost], i) => ML.btn(
        `${ML.esc(label)}<small>${cost ? cost + ' Compute' : 'Free'}${ML.canAfford(cost) ? '' : ' &middot; not enough'}</small>`,
        'pickOpt', n.id + ':' + i, 'alt', ML.canAfford(cost) ? '' : 'disabled')).join('') + `</div>` +
      (short ? `<div class="note">Short on Compute? Play a quick swipe round to earn more.</div>` + ML.btn('Recharge: quick swipe round', 'recharge', n.id, 'ghost') : ''),
      S.region, 'room');
  };
  ML.act.pickOpt = arg => {
    const [id, i] = arg.split(':'), [, cost, , flag] = C.stops[id].opts[i];
    ML.st.picks[id] = +i;
    if (flag) (ML.st.flags = ML.st.flags || {})[flag] = true;
    finish(ML.map.nodes[id], -cost, null, cost ? '-' + cost + ' Compute' : 'Done');
  };

  /* ---------- reading room (last stop) ---------- */
  ML.rooms.final = n => {
    const J = ML.job(), F = C.finalCase;
    ML.sheet(
      ML.head('stop', 'Final stop', ML.stopName(n.id)) + `<p>${C.stops.read.what}</p>` +
      `<p><i>${ML.esc(J.final.intro)}</i></p>` + ML.ph(F.img, true) +
      `<div class="eb">What the ${J.agent} did</div><div class="note">${ML.esc(J.final.did)}</div>` +
      `<div class="eb">Report</div><div class="report">${ML.esc(F.report).replace(/\n/g, '<br>')}</div>` +
      `<p><b>${F.question}</b></p><div class="opts">` + F.choices.map((c, i) => ML.btn(ML.esc(c[0]), 'finalPick', i, 'alt')).join('') + '</div><div id="final-after"></div>',
      3);
    ML.$('ov').dataset.lock = '1';
  };
  ML.act.finalPick = i => {
    if (ML.st.final != null && !ML.$('final-after')) return;
    ML.st.final = +i; ML.save();
    document.querySelectorAll('#sheet [data-act="finalPick"]').forEach(b => { b.disabled = true; if (b.dataset.arg === i) b.classList.add('chosen'); });
    ML.$('final-after').innerHTML = `<div class="note">${ML.esc(C.finalCase.choices[i][2])}</div>` + ML.btn('See your score', 'toScore');
  };
  ML.act.toScore = () => { ML.map.advance('read'); ML.closeSheet(); const e = ML.story.ending(); ML.st.ending = e; ML.intro.desk(4, () => ML.story.play(e, () => ML.go('score'))); };

  /* ---------- recharge: a swipe round built from the questions ----------
     Each card shows a question with one answer (the right one or a wrong one); swipe right if it is right.
     Right cards pay Compute, wrong cards cost nothing. Questions are not repeated until all are used. */
  const RECHARGE_CARDS = 4;
  let returnTo = '';
  ML.act.recharge = from => {
    if (from != null) returnTo = from;
    let left = C.questions.map((_, i) => i).filter(i => !ML.st.asked.includes(i));
    if (left.length < RECHARGE_CARDS) { ML.st.asked = []; left = C.questions.map((_, i) => i); }
    const picks = ML.pickN(left, Math.min(RECHARGE_CARDS, left.length));
    ML.st.asked.push(...picks); ML.save();
    const items = picks.map(qi => {
      const q = C.questions[qi], ok = Math.random() < .5;
      const a = ok ? q.options[0] : q.options[1 + Math.floor(Math.random() * (q.options.length - 1))];
      return {q: q.q, text: a, ans: ok ? 1 : 0, why: (ok ? 'That answer was right. ' : 'That answer was wrong. Right answer: ' + q.options[0] + '. ') + q.why};
    });
    const task = {name: 'Right or wrong?', ribbon: 'Recharge', badge: 'cache', type: 'quick', play: 'swipe', secs: 20, pass: 0,
      blurb: 'Each card shows a question and one answer. Swipe right if the answer is right, left if it is wrong. Right calls earn Compute; wrong calls cost nothing.',
      learn: 'You can recharge any time from the Compute button.',
      sides: ['Wrong', 'Right'], items, perRight: E().recharge, perWrong: 0};
    const ctx = {task, region: ML.map.region(), play: () => ML.tasks.swipe.run(ctx),
      done: g => { ML.addCompute(g); ML.render(); rechargeMenu(); }};
    ML.kit.intro(ctx);
  };
  const rechargeMenu = () => ML.sheet(
    ML.head('cache', 'Recharge', 'You have ' + ML.st.c + ' Compute') +
    ML.btn('Another round', 'recharge') +
    (returnTo && C.stops[returnTo] ? ML.btn('Back to ' + ML.esc(ML.stopName(returnTo)), 'node', returnTo, 'alt') : '') +
    ML.btn('Back to the map', 'close', '', 'alt'));

  ML.act.computeInfo = () => {
    const e = E();
    ML.sheet(`<div class="eb">Compute</div><h2>Energy for your build</h2>
      <p>Compute is computer time, the kind used to process data and train a model. Here it works like energy: collect it, then spend it on building.</p>
      <div class="panel"><table>
        <tr><td><b>Start</b></td><td>${e.start}</td></tr>
        <tr><td><b>Earn</b></td><td>Mini-game ${ML.signed(e.taskWin)}, speed round ${ML.signed(e.quickRight)} per card, chests and mystery rooms, Compute room ${ML.signed(e.cache)}, hazard ${ML.signed(e.hazardPass)}, good event call ${ML.signed(e.eventGood)}, recharge card ${ML.signed(e.recharge)}</td></tr>
        <tr><td><b>Lose</b></td><td>Lost mini-game ${e.taskLose}, wrong card ${e.quickWrong}, risky event ${e.eventRisky}, failed hazard ${e.hazardFail} and back one row</td></tr>
        <tr><td><b>Spend</b></td><td>Data source, model, training, fixes after testing, and power-ups at the vendor. Bigger choices cost more.</td></tr>
        <tr><td><b>Left over</b></td><td>Small bonus at the end</td></tr></table></div>
      <p class="small">Compute changes what you can afford. It never changes how well your model really works.</p>` +
      ML.btn('Recharge: quick swipe round', 'recharge', '', 'ghost') + ML.btn('Close', 'close', '', 'alt'));
  };
})();
