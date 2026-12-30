/* Spot the difference: Hospital A film on top, Hospital B below; tap each difference on B. Three wrong taps ends the round.
   task: {diffs: {key: {at: [x, y], r, also, name, why}}, levels: [[keys]]}. Keys are also film options (kit.cxr). */
ML.tasks.spot = {
  run(ctx) {
    const t = ctx.task, F = t.diffs, kit = ML.kit;
    kit.rounds(ctx, (n, api) => {
      const want = t.levels[n - 1], opt = {}, found = [], area = api.area;
      let miss = 0;
      want.forEach(k => { opt[k] = true; });
      area.innerHTML = `<div class="rg-scroll rg-spot"><div><div class="eb">Hospital A · clinic</div>${kit.filmBox({})}</div>
        <div><div class="eb">Hospital B · ICU (tap here)</div><div class="rg-film" id="rg-fb">${kit.cxr(opt)}<svg viewBox="0 0 100 120" preserveAspectRatio="none" class="rg-mk"></svg></div></div></div>`;
      const fb = api.$('#rg-fb'), mk = fb.querySelector('.rg-mk');
      const list = () => want.map(k => `<p class="small"><b>${F[k].name}</b>: ${F[k].why}</p>`).join('');
      const st = () => api.status(`${found.length}/${want.length} · misses ${miss}`);
      st();
      fb.addEventListener('pointerdown', e => {
        const [x, y] = kit.unitsAt(fb, e);
        const hit = want.find(k => !found.includes(k) && [F[k].at, ...(F[k].also || [])].some(p => Math.hypot(p[0] - x, p[1] - y) < F[k].r));
        if (hit) {
          found.push(hit); const p = F[hit].at;
          mk.innerHTML += `<circle cx="${p[0]}" cy="${p[1]}" r="${F[hit].r - 2}" fill="none" stroke="#4fe08f" stroke-width="1.4"/>`;
          ML.fx.play('coin'); api.toast(F[hit].name + ': ' + F[hit].why, 2200);
        } else { miss++; ML.fx.play('bump'); mk.innerHTML += `<path d="M${x - 3} ${y - 3}l6 6m0-6l-6 6" stroke="#ff6464" stroke-width="1.2"/>`; }
        st();
        if (found.length === want.length) api.end(true, '<p>All differences found.</p>' + list());
        else if (miss >= 3) api.end(false, '<p>Three wrong taps. What was different:</p>' + list(), 'Markers, devices and labels differ between hospitals.');
      });
      api.timer(45, () => api.end(false, '<p>Time ran out. What was different:</p>' + list(), 'Look for printed text and devices first.'));
    });
  }
};
