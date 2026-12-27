/* Tap hunt: tap every target, leave the rest alone. Ends when all targets are found or time runs out.
   task: {prompt, layout: 'grid' | 'lines' | 'film', tiles: [{text, sub, hit}], secs} */
ML.tasks.tap = {
  run(ctx) {
    const t = ctx.task, tiles = ML.shuffle(t.tiles), goal = tiles.filter(x => x.hit).length;
    let found = 0, wrong = 0, over = false;
    const misses = [];
    const tile = (x, k) => `<button class="tp-tile" data-act="tpHit" data-arg="${k}">${t.layout === 'grid' ? `<span class="tp-film" aria-hidden="true"></span>` : ''}<b>${ML.esc(x.text)}</b>${x.sub ? `<small>${ML.esc(x.sub)}</small>` : ''}</button>`;
    const body = t.layout === 'film'
      ? `<div class="tp-filmwrap"><svg class="tp-xray" viewBox="0 0 160 150" aria-hidden="true"><rect x="1" y="1" width="158" height="148" rx="8"/><path d="M74 28c-14 0-30 10-38 34-7 22-8 48-4 66 8 6 26 6 40 0 3-26 3-70 2-100zM86 28c14 0 30 10 38 34 7 22 8 48 4 66-8 6-26 6-40 0-3-26-3-70-2-100z"/></svg>${tiles.map(tile).join('')}</div>`
      : `<div class="tp-${t.layout}">${tiles.map(tile).join('')}</div>`;
    const root = ML.kit.stage(ctx, `<p class="stg-ask">${ML.esc(t.prompt)}</p>${body}${ML.btn('Done', 'tpDone', '', 'alt center')}`);
    const info = () => ML.kit.info(`${found} / ${goal} found`);
    const end = () => {
      if (over) return; over = true; stop();
      tiles.forEach((x, k) => { if (x.hit && !x.got) misses.push('Missed: ' + x.text); });
      // Score: every target found plus every non-target left alone.
      const right = found + (tiles.length - goal - wrong);
      setTimeout(() => ML.kit.alive(root) && ML.kit.result(ctx, {right, total: tiles.length, label: `${found} of ${goal} found, ${wrong} wrong tap${wrong === 1 ? '' : 's'}`, misses}), 450);
    };
    const stop = ML.kit.timer(root, t.secs, end);
    ML.act.tpHit = (k, el) => {
      const x = tiles[k]; if (over || x.got || x.bad) return;
      if (x.hit) { x.got = true; found++; el.classList.add('got'); ML.fx.play('coin'); info(); if (found === goal) end(); }
      else { x.bad = true; wrong++; el.classList.add('bad'); ML.fx.play('bump'); ML.fx.buzz(30); misses.push('"' + x.text + '" was fine to keep.'); }
    };
    ML.act.tpDone = end;
    info();
  }
};
