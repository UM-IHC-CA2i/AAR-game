/* Report fixer: the agent's draft report has wrong words. Tap a wrong word, then the right chip. Three misses ends the round.
   task: {levels: [{c: chart, film: cxr options (optional), text}], sheet: box label (default Draft report)}. In text, [[shown|right|other...]] marks a wrong word. */
ML.tasks.fixer = {
  run(ctx) {
    const t = ctx.task, kit = ML.kit;
    kit.rounds(ctx, (n, api) => {
      const L = t.levels[n - 1], area = api.area;
      let errs = 0, fixed = 0, miss = 0, act = null;
      const html = L.text.replace(/\[\[(.+?)\]\]|(\S+)/g, (m, opt, w) => { if (opt) { errs++; return `<span class="rw" data-o="${opt}">${opt.split('|')[0]}</span>`; } return `<span class="rw">${w}</span>`; });
      area.innerHTML = `<div class="rg-scroll"><div class="rg-two${L.film ? '' : ' one'}">${kit.chart(L.c)}${L.film ? kit.filmBox(L.film) : ''}</div>
        <div class="rg-card"><div class="eb">${t.sheet || 'Draft report'}</div><div class="rg-rep" id="rg-rep">${html}</div></div><div class="rg-chips" id="rg-chips"></div></div>`;
      const st = () => api.status(`fixed ${fixed}/${errs} · misses ${miss}`);
      st();
      const chips = api.$('#rg-chips');
      api.$('#rg-rep').addEventListener('click', e => {
        const w = e.target.closest('.rw'); if (!w || w.classList.contains('fix')) return;
        if (!w.dataset.o) {
          miss++; w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); ML.fx.play('bump'); st();
          if (miss >= 3) api.end(false, '<p>Three correct words were marked wrong. Read the chart first, then the film.</p>', 'Check each line against the chart and the film.');
          return;
        }
        if (act) act.classList.remove('act');
        act = w; w.classList.add('act');
        const o = w.dataset.o.split('|');
        chips.innerHTML = o.slice(1).concat(o[0]).sort().map(x => `<button>${x}</button>`).join('');
        chips.onclick = ev => {
          const b = ev.target.closest('button'); if (!b) return;
          if (b.textContent === o[1]) {
            w.textContent = o[1]; w.classList.remove('act'); w.classList.add('fix'); fixed++; chips.innerHTML = ''; ML.fx.play('coin'); st();
            if (fixed === errs) api.end(true, '<p>The report now matches the chart and the film.</p>');
          } else { miss++; st(); b.disabled = true; ML.fx.play('bump'); if (miss >= 3) api.end(false, '<p>Too many misses.</p>', 'Sides, sizes and devices are the usual slips.'); }
        };
      });
      api.timer(60, () => api.end(false, `<p>Time ran out with ${fixed} of ${errs} fixed.</p>`, 'Read the chart first, then the film, then the draft.'));
    });
  }
};
