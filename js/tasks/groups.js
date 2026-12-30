/* Fair cutoff: four patient groups, one shared cutoff slider. Each bar is how many real collapsed lungs the model
   catches in that group (sensitivity). Keep every bar above the line while false alarms stay inside the budget,
   then press Lock. Some rounds have no fair cutoff: the right call is to say so.
   task: {rounds, groups: [names], target, budget} */
ML.tasks.groups = {
  run(ctx) {
    const t = ctx.task, N = t.rounds || 3, G = t.groups || ['Adults, standing', 'Adults, bedside', 'Children', 'Older adults'];
    const tgt = t.target || .85, budget = t.budget || .3;
    // Rounds: feasible, feasible, then one with a group no single cutoff can rescue (shuffled into the last two).
    const plan = ML.shuffle([true, false]).concat().slice(0, Math.max(0, N - 1)); plan.unshift(true);
    let round = 0, right = 0, c = .5, m = [], mf = 0, ok = false, busy = false;
    const misses = [];
    const sens = (g, x) => 1 / (1 + Math.exp((x - m[g]) / .07)), fa = x => 1 / (1 + Math.exp((x - mf) / .08));
    const root = ML.kit.stage(ctx, `<div class="gp-box" id="gp-box">${G.map((g, k) => `<div class="gp-row"><span>${ML.esc(g)}</span><i><b id="gp-b${k}"></b><u style="left:${tgt * 100}%"></u></i><em id="gp-v${k}"></em></div>`).join('')}
        <div class="gp-row fa"><span>False alarms</span><i><b id="gp-fa"></b><u style="left:${budget * 100}%"></u></i><em id="gp-fav"></em></div></div>
      <p class="sw-why" id="gp-msg" aria-live="polite">Every group above its line, false alarms below theirs.</p>
      <div class="gp-slide"><span>Cutoff</span><input type="range" id="gp-c" min="0.2" max="0.9" step="0.005" aria-label="Cutoff"><b id="gp-cv"></b></div>
      <div class="sw-sides"><button class="sw-btn" data-act="gpNone">No cutoff works</button><button class="sw-btn r" data-act="gpLock">Lock cutoff</button></div>`);
    const paint = () => {
      ok = fa(c) <= budget;
      G.forEach((_, k) => { const v = sens(k, c), b = ML.$('gp-b' + k); b.style.transform = `scaleX(${v})`; b.classList.toggle('low', v < tgt); ML.$('gp-v' + k).textContent = Math.round(v * 100) + '%'; if (v < tgt) ok = false; });
      const f = fa(c), fb = ML.$('gp-fa'); fb.style.transform = `scaleX(${f})`; fb.classList.toggle('low', f > budget);
      ML.$('gp-fav').textContent = Math.round(f * 100) + '%'; ML.$('gp-cv').textContent = c.toFixed(2);
      ML.$('gp-box').classList.toggle('good', ok);
    };
    const setup = () => {
      const fair = plan[round];
      m = G.map(() => .62 + Math.random() * .14);
      const lo = Math.min(...m) - .121;           // highest cutoff that keeps every group on target
      if (fair) mf = lo - .068 - (.05 + Math.random() * .04);   // a window of .05 to .09 exists
      else { m[1 + Math.floor(Math.random() * 3)] -= .2; mf = Math.min(...m) - .121 - .068 + .08; } // gap of .08: no window
      c = .3 + Math.random() * .1; ML.$('gp-c').value = c; busy = false;
      ML.$('gp-msg').textContent = 'Every group above its line, false alarms below theirs.';
      ML.kit.info(`Round ${round + 1} / ${N}`); paint();
    };
    ML.$('gp-c').addEventListener('input', e => { if (!busy) { c = +e.target.value; paint(); } });
    const judge = (good, m1) => {
      busy = true; ML.$('gp-msg').textContent = m1;
      if (good) { right++; ML.fx.play('coin'); ML.kit.pop(root, 'Fair call', 'g'); } else { ML.fx.play('bump'); ML.fx.buzz(30); ML.kit.pop(root, 'Not fair yet', 'r'); misses.push(m1); }
      setTimeout(() => { if (!ML.kit.alive(root) || over) return; if (++round >= N) return end(); setup(); }, 1900);
    };
    ML.act.gpLock = () => { if (busy || over) return; judge(ok, ok ? 'Every group is caught and the false alarms fit the budget.' : plan[round] ? 'A bar is still short of its line. Slide until all bars turn green.' : 'No single cutoff works here: raising it misses the weak group, lowering it blows the alarm budget.'); };
    ML.act.gpNone = () => { if (busy || over) return; judge(!plan[round], plan[round] ? 'A fair cutoff did exist here. Look for the narrow window where every bar is green.' : 'Right. One group needs more training films or its own check, not a new cutoff.'); };
    let over = false;
    const end = () => { over = true; stop(); ML.kit.result(ctx, {right, total: N, misses}); };
    const stop = ML.kit.timer(root, t.secs || 60, () => { if (!over) { misses.push('Out of time.'); end(); } });
    setup();
  }
};
