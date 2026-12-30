/* Line placement check: tap the tip of each tube or line on the film, then say where it sits.
   task: {opts: [labels], levels: [{c, film, devs: [{k: 'ett'|'ng'|'cvc', name, a: option index, why}], note}]}. Tips come from kit.TIP. */
ML.tasks.lines = {
  run(ctx) {
    const t = ctx.task, kit = ML.kit, O = t.opts;
    kit.rounds(ctx, (n, api) => {
      const L = t.levels[n - 1], area = api.area, res = {};
      let cur = null, wrong = 0;
      area.innerHTML = `<div class="rg-scroll">${kit.chart(L.c)}<div class="rg-devs" id="rg-devs"></div>
        <div class="rg-film lines" id="rg-fl" style="width:74%">${kit.cxr(L.film)}<svg viewBox="0 0 100 120" preserveAspectRatio="none" class="rg-mk" id="rg-mk"></svg></div>
        <div class="rg-cap">Stand-in drawing. Tap where a tube ends.</div><div class="rg-chips" id="rg-ch"></div></div>`;
      const fl = api.$('#rg-fl'), mk = api.$('#rg-mk'), ch = api.$('#rg-ch');
      const tip = d => kit.TIP[d.k](L.film);
      const devs = () => {
        api.$('#rg-devs').innerHTML = L.devs.map(d => `<span class="${res[d.k] == null ? '' : res[d.k] ? 'ok' : 'no'}${cur === d ? ' cur' : ''}">${d.name}${res[d.k] == null ? '' : ': ' + O[d.a]}</span>`).join('');
        api.status(`${Object.keys(res).length}/${L.devs.length} checked`);
      };
      const marks = () => {
        mk.innerHTML = L.devs.filter(d => res[d.k] != null || cur === d).map(d => { const [x, y] = tip(d); return `<circle cx="${x}" cy="${y}" r="3.2" fill="none" stroke="${cur === d ? '#5fc8ff' : res[d.k] ? '#4fe08f' : '#ff6464'}" stroke-width="1"/>`; }).join('') +
          `<path d="M40 40H60" stroke="#ffd34d" stroke-width=".4" stroke-dasharray="1 1"/><text x="61" y="41.5" font-size="3.6" fill="#ffd34d" font-family="monospace">carina</text>`;
      };
      devs(); marks();
      fl.addEventListener('pointerdown', e => {
        const [x, y] = kit.unitsAt(fl, e);
        const d = L.devs.filter(d => res[d.k] == null).find(d => { const [tx, ty] = tip(d); return Math.hypot(tx - x, ty - y) < 8; });
        if (!d) { api.toast('No tube tip there. Follow each line to where it ends.', 1400); return; }
        cur = d; ML.fx.play('tap'); devs(); marks();
        ch.innerHTML = `<p class="small"><b>${d.name}</b>: where is the tip?</p>` + O.map((o, k) => `<button data-k="${k}">${o}</button>`).join('');
      });
      ch.onclick = e => {
        const b = e.target.closest('button'); if (!b || !cur) return;
        const d = cur, ok = +b.dataset.k === d.a;
        res[d.k] = ok; cur = null; ch.innerHTML = '';
        if (ok) { ML.fx.play('coin'); api.toast(d.why, 2200); } else { wrong++; ML.fx.play('bump'); ML.fx.buzz(25); api.toast(`Not ${O[+b.dataset.k].toLowerCase()}: ${d.why}`, 2600); }
        devs(); marks();
        if (Object.keys(res).length === L.devs.length) {
          const list = L.devs.map(x => `<p class="small"><b>${x.name}</b> (${O[x.a].toLowerCase()}): ${x.why}</p>`).join('');
          setTimeout(() => api.end(wrong === 0, (wrong ? `<p>${wrong} call${wrong > 1 ? 's' : ''} wrong.</p>` : '<p>Every tip checked.</p>') + list + (L.note ? `<p>${L.note}</p>` : ''),
            L.devs.find(x => !res[x.k]) ? L.devs.find(x => !res[x.k]).why : ''), 900);
        }
      };
      api.timer(L.secs || 50, () => api.end(false, '<p>Time ran out before every tip was checked.</p>', 'Follow each line to its tip, then compare with the carina.'));
    });
  }
};
