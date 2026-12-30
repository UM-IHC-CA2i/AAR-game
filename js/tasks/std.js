/* Standardize the data: records from different scanners arrive in different formats. Tap the standard bin for each one.
   task: {levels: [{bins: [3 names], cards: [{src, raw, a: bin index, why}], secs}]}. One mistake per round allowed. */
ML.tasks.std = {
  run(ctx) {
    const t = ctx.task;
    ML.kit.rounds(ctx, (n, api) => {
      const L = t.levels[n - 1], list = ML.shuffle(L.cards), wrong = [], area = api.area;
      let i = 0;
      area.innerHTML = `<div class="rg-scroll rg-std"><p class="small">${L.ask}</p><div class="rg-rec" id="rg-rec"></div>
        <div class="rg-bins" id="rg-bins">${L.bins.map((x, k) => `<button data-k="${k}">${x}</button>`).join('')}</div>
        <div class="eb">Clean table</div><table class="rg-tab" id="rg-tab"><tr><th>Source</th><th>Raw</th><th>Standard</th></tr></table></div>`;
      const rec = api.$('#rg-rec'), tab = api.$('#rg-tab');
      const show = () => {
        api.status(`${i}/${list.length} · wrong ${wrong.length}`);
        if (wrong.length > 1) return api.end(false, '<p>Two records in the wrong bin:</p>' + wrong.map(c => `<p class="small"><b>${c.raw}</b> goes to ${L.bins[c.a]}. ${c.why}</p>`).join(''), wrong[0].why);
        if (i >= list.length) return api.end(true, '<p>One clean format for every record.</p>' + wrong.map(c => `<p class="small"><b>${c.raw}</b> goes to ${L.bins[c.a]}. ${c.why}</p>`).join(''));
        const c = list[i];
        rec.innerHTML = `<span class="src">${c.src}</span><b>${c.raw}</b>`;
        rec.classList.remove('in'); void rec.offsetWidth; rec.classList.add('in');
      };
      api.$('#rg-bins').onclick = e => {
        const b = e.target.closest('button'); if (!b || i >= list.length) return;
        const c = list[i], k = +b.dataset.k, ok = k === c.a;
        if (ok) { ML.fx.play('coin'); ML.kit.pop(area, '+1', 'g'); } else { wrong.push(c); ML.fx.play('bump'); ML.fx.buzz(25); api.toast(c.why, 2200); }
        tab.insertAdjacentHTML('beforeend', `<tr class="${ok ? '' : 'bad'}"><td>${c.src}</td><td>${c.raw}</td><td>${L.bins[c.a]}</td></tr>`);
        i++; show();
      };
      show();
      api.timer(L.secs || 45, () => api.end(false, `<p>Time ran out at ${i} of ${list.length}.</p>`, 'Agree on one format before training.'));
    });
  }
};
