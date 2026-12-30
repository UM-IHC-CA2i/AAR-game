/* Pick: a short case, then one tap on the best of 3-4 answers. A few cases per round.
   task: {items: [{img, q, options: [right, wrong...], why}], n}. img is optional (a labeled placeholder).
   Right answers move on by themselves; after a wrong one the player reads why and taps Next. */
ML.tasks.pick = {
  run(ctx) {
    const t = ctx.task, items = ML.pickN(t.items, Math.min(t.n || 3, t.items.length));
    let i = 0, right = 0, busy = false;
    const misses = [];
    const root = ML.kit.stage(ctx, `<div class="pk-case" id="pk-case"></div><p class="sw-why" id="pk-why" aria-live="polite"></p><div class="pk-opts" id="pk-opts"></div>`);
    const draw = () => {
      const it = items[i];
      ML.kit.info(`Case ${i + 1} / ${items.length}`);
      ML.$('pk-case').innerHTML = (it.img ? ML.ph(it.img) : '') + `<p class="pk-q">${ML.esc(it.q)}</p>`;
      ML.$('pk-why').textContent = '';
      ML.$('pk-opts').innerHTML = ML.shuffle(it.options.map((_, k) => k))
        .map(k => `<button class="pk-opt" data-act="pkPick" data-arg="${k}">${ML.esc(it.options[k])}</button>`).join('');
      busy = false;
    };
    const next = () => {
      if (!ML.kit.alive(root)) return;
      if (++i >= items.length) return ML.kit.result(ctx, {right, total: items.length, misses});
      draw();
    };
    ML.act.pkPick = k => {
      if (busy) return;
      busy = true;
      const it = items[i], ok = +k === 0;
      ML.$('pk-opts').querySelectorAll('.pk-opt').forEach(b => {
        b.disabled = true;
        if (b.dataset.arg === '0') b.classList.add('right'); else if (b.dataset.arg === k) b.classList.add('wrong');
      });
      if (ok) { right++; ML.fx.play('coin'); ML.kit.pop(root, 'Nice', 'g'); setTimeout(next, 700); return; }
      ML.fx.play('bump'); ML.fx.buzz(30); misses.push(it.why); ML.kit.pop(root, 'Missed', 'r');
      ML.$('pk-why').textContent = it.why;
      ML.$('pk-opts').insertAdjacentHTML('beforeend', ML.btn('Next', 'pkNext', '', 'go'));
    };
    ML.act.pkNext = next;
    draw();
  }
};
