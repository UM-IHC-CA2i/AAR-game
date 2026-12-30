/* Confusion grid: each case card says what the model said and what was really there.
   Tap the box it belongs in (true or false, positive or negative). Sensitivity and specificity fill in as you go.
   task: {n, items: [{text, sub, cell: 'tp' | 'fn' | 'fp' | 'tn', why}]} */
ML.tasks.grid = {
  CELLS: {tp: ['True positive', 'Flagged, and it was there'], fp: ['False positive', 'Flagged, but nothing there'],
          fn: ['False negative', 'Not flagged, but it was there'], tn: ['True negative', 'Not flagged, nothing there']},
  run(ctx) {
    const t = ctx.task, items = ML.pickN(t.items, Math.min(t.n || 8, t.items.length)), C = this.CELLS;
    let i = 0, right = 0, busy = false;
    const n = {tp: 0, fp: 0, fn: 0, tn: 0}, misses = [];
    const cell = k => `<button class="cg-cell ${k}" data-act="cgPick" data-arg="${k}"><b>${C[k][0]}</b><small>${C[k][1]}</small><span class="cg-n" id="cg-${k}">0</span></button>`;
    const root = ML.kit.stage(ctx, `<div class="dg-slot cg-slot" id="cg-slot"></div><p class="sw-why" id="cg-why" aria-live="polite"></p>
      <div class="cg-grid"><span class="cg-ax top">Really there</span><span class="cg-ax top">Not there</span>
        <span class="cg-ax side">Model flagged</span>${cell('tp')}${cell('fp')}<span class="cg-ax side">Model passed</span>${cell('fn')}${cell('tn')}</div>
      <div class="cg-meters"><div><span>Sensitivity</span><i><b id="cg-se"></b></i><em id="cg-sev">-</em></div><div><span>Specificity</span><i><b id="cg-sp"></b></i><em id="cg-spv">-</em></div></div>`);
    const meters = () => {
      const se = n.tp + n.fn ? n.tp / (n.tp + n.fn) : 0, sp = n.tn + n.fp ? n.tn / (n.tn + n.fp) : 0;
      ML.$('cg-se').style.transform = `scaleX(${se})`; ML.$('cg-sp').style.transform = `scaleX(${sp})`;
      ML.$('cg-sev').textContent = n.tp + n.fn ? Math.round(se * 100) + '%' : '-'; ML.$('cg-spv').textContent = n.tn + n.fp ? Math.round(sp * 100) + '%' : '-';
    };
    const draw = () => {
      const it = items[i];
      ML.$('cg-slot').innerHTML = `<div class="dg-card"><b>${ML.esc(it.text)}</b>${it.sub ? `<small>${ML.esc(it.sub)}</small>` : ''}</div>`;
      ML.kit.info(`${i + 1} / ${items.length}`); busy = false;
    };
    ML.act.cgPick = k => {
      if (busy) return; busy = true;
      const it = items[i], ok = k === it.cell, b = root.querySelector('.cg-cell.' + k);
      b.classList.add(ok ? 'yes' : 'no'); setTimeout(() => b.classList.remove('yes', 'no'), 500);
      n[it.cell]++; ML.$('cg-' + it.cell).textContent = n[it.cell]; meters();
      if (ok) { right++; ML.fx.play('coin'); ML.$('cg-why').textContent = ''; }
      else { ML.fx.play('bump'); ML.fx.buzz(30); ML.kit.pop(root, C[it.cell][0], 'r'); ML.$('cg-why').textContent = it.why || `That one is a ${C[it.cell][0].toLowerCase()}.`; misses.push(it.why); }
      setTimeout(() => {
        if (!ML.kit.alive(root)) return;
        if (++i < items.length) return draw();
        ML.kit.result(ctx, {right, total: items.length, misses: misses.concat([`Sensitivity = true positives / all real cases. Specificity = true negatives / all normal films.`])});
      }, ok ? 450 : 1400);
    };
    meters(); draw();
  }
};
