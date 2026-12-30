/* Worklist drop: a patient chart slides down; tap a lane before it reaches the floor. One mistake per round allowed.
   task: {lanes: [names], levels: [{dur (s per card), cases: [chart + {a: lane index, why}]}]} */
ML.tasks.lanes = {
  run(ctx) {
    const t = ctx.task, names = t.lanes;
    ML.kit.rounds(ctx, (n, api) => {
      const L = t.levels[n - 1], list = ML.shuffle(L.cases), wrong = [], area = api.area;
      let i = 0, raf;
      area.innerHTML = `<div class="rg-well" id="rg-well"><div class="rg-floor"></div></div>
        <div class="rg-laneb">${names.map((x, k) => `<button class="l${k}">${x}</button>`).join('')}</div>`;
      const well = api.$('#rg-well'), lb = api.$('.rg-laneb');
      const report = () => wrong.map(([c, g]) => `<p class="small"><b>${c.who}, ${c.where}</b>: you chose ${g}; best is ${names[c.a]}. ${c.why}</p>`).join('');
      const next = () => {
        api.status(`${i}/${list.length} · wrong ${wrong.length}`);
        if (wrong.length > 1) return api.end(false, '<p>Two films in the wrong lane:</p>' + report(), wrong[0][0].why);
        if (i >= list.length) return api.end(true, wrong.length ? '<p>One slip:</p>' + report() : '<p>Every film in the right lane.</p>');
        const c = list[i], e = ML.kit.h('div', 'rg-wcase', ML.kit.chart(c));
        well.appendChild(e);
        const t0 = performance.now(), fall = Math.max(0, well.clientHeight - e.offsetHeight - 8), dur = L.dur * 1000;
        const choose = g => {
          cancelAnimationFrame(raf); lb.onclick = null;
          if (g !== c.a) { wrong.push([c, g == null ? 'nothing (it hit the floor)' : names[g]]); ML.fx.play('bump'); ML.fx.buzz(25); ML.kit.pop(area, 'Wrong lane', 'r'); }
          else { ML.fx.play('coin'); ML.kit.pop(area, '+1', 'g'); }
          e.classList.add('out');
          setTimeout(() => { e.remove(); i++; if (api.alive()) next(); }, 220);
        };
        const lp = now => { if (!api.alive()) return; const k = (now - t0) / dur; e.style.transform = `translateY(${Math.min(1, k) * fall}px)`; if (k >= 1) return choose(null); raf = requestAnimationFrame(lp); };
        raf = requestAnimationFrame(lp);
        lb.onclick = ev => { const b = ev.target.closest('button'); if (b) choose([...lb.children].indexOf(b)); };
      };
      api.on(() => cancelAnimationFrame(raf));
      next();
    });
  }
};
