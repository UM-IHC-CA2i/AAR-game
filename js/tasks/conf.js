/* Case conference: bigger multiple choice. Each round has 3 cases; 2 right clears it.
   task: {levels: [{items: [{c, film, films, q, opts, a: [right indexes], why}]}]}. films = 4-film grid; more than one right answer (or multi: true) = tap all, then Check. */
ML.tasks.conf = {
  run(ctx) {
    const t = ctx.task, kit = ML.kit;
    kit.rounds(ctx, (n, api) => {
      const L = t.levels[n - 1], area = api.area;
      let i = 0, right = 0;
      const show = () => {
        const it = L.items[i], multi = it.a.length > 1 || L.multi;
        let sel = new Set(), done = false;
        api.status(`case ${i + 1}/3 · right ${right}`);
        area.innerHTML = `<div class="rg-scroll">${it.c || it.film ? `<div class="rg-two${it.film ? '' : ' one'}">${it.c ? kit.chart(it.c) : ''}${it.film ? kit.filmBox(it.film) : ''}</div>` : ''}
          <p class="rg-q">${it.q}</p><div class="rg-opts ${it.films ? 'films' : ''}" id="rg-op"></div><div id="rg-why" aria-live="polite"></div></div>`;
        const op = api.$('#rg-op');
        const order = it.films ? it.films.map((_, k) => k) : ML.shuffle(it.opts.map((_, k) => k));
        order.forEach(k => {
          const o = (it.films || it.opts)[k];
          const b = kit.h('button', 'rg-opt', it.films ? `${kit.filmBox(o)}<span>Film ${k + 1}</span>` : o);
          b.dataset.k = k;
          b.onclick = () => {
            if (done) return;
            if (multi) { sel.has(k) ? sel.delete(k) : sel.add(k); b.classList.toggle('sel'); ML.fx.play('tap'); } else { sel = new Set([k]); reveal(); }
          };
          op.appendChild(b);
        });
        const reveal = () => {
          done = true;
          const ok = it.a.length === sel.size && it.a.every(k => sel.has(k));
          if (ok) { right++; ML.fx.play('coin'); } else ML.fx.play('bump');
          [...op.children].forEach(b => { const k = +b.dataset.k; if (it.a.includes(k)) b.classList.add('right'); else if (sel.has(k)) b.classList.add('wrong'); });
          api.$('#rg-why').innerHTML = `<div class="rg-why"><b class="${ok ? 'ok' : 'no'}">${ok ? 'Right.' : 'Not quite.'}</b> ${it.why}</div>`;
          api.status(`case ${i + 1}/3 · right ${right}`);
          api.foot([[i < 2 ? 'Next case' : 'Finish round', () => {
            api.foot([]);
            if (++i < 3) show(); else api.end(right >= 2, `<p>${right} of 3 right.</p>`, it.why);
          }]]);
        };
        api.foot(multi ? [['Check', () => { if (!done) reveal(); }]] : []);
      };
      show();
    });
  }
};
