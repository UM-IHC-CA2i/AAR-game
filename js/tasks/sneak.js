/* Shortcut sneak: place walls so the robot (the model) walks to the lung edge, not a nearer shortcut.
   task: {clues: {E: [tag, text], ...}, levels: [{map: [rows], walls}]}. E = real sign, others = shortcuts, R = robot, # = wall. */
ML.tasks.sneak = {
  run(ctx) {
    const t = ctx.task, T = t.clues;
    ML.kit.rounds(ctx, (n, api) => {
      const L = t.levels[n - 1], R = L.map.length, C = L.map[0].length, walls = new Set(), area = api.area;
      let running = false, rob;
      area.innerHTML = `<div class="rg-scroll"><p class="small">Green = the real sign. Red = shortcuts. Orange = your walls.</p><div class="rg-grid" id="rg-gr"></div><p class="small" id="rg-msg" aria-live="polite"></p></div>`;
      const gr = api.$('#rg-gr'), cw = Math.min(46, Math.floor((area.clientWidth - 40) / C));
      gr.style.gridTemplateColumns = `repeat(${C},${cw}px)`;
      const cells = [];
      const st = () => api.status(`walls left ${L.walls - walls.size}`);
      L.map.forEach((row, r) => [...row].forEach((ch, c) => {
        const e = ML.kit.h('div', 'rg-cell');
        if (ch === '#') e.classList.add('w');
        if (T[ch]) { e.classList.add(ch === 'E' ? 'tE' : 'tS'); e.textContent = T[ch][0]; }
        if (ch === 'R') rob = [r, c];
        e.onclick = () => {
          if (running || ch !== '.') return;
          const k = r + ',' + c;
          if (walls.has(k)) { walls.delete(k); e.classList.remove('pw'); } else if (walls.size < L.walls) { walls.add(k); e.classList.add('pw'); ML.fx.play('tap'); }
          st();
        };
        gr.appendChild(e); cells.push(e);
      }));
      const bot = ML.kit.h('div', 'rg-tok bot');
      bot.style.width = bot.style.height = (cw - 8) + 'px';
      gr.appendChild(bot);
      const put = ([r, c]) => { bot.style.left = (c * (cw + 2) + 4) + 'px'; bot.style.top = (r * (cw + 2) + 4) + 'px'; };
      put(rob); st();
      // Breadth-first walk: the robot takes the nearest clue; on a tie it prefers a shortcut.
      const route = () => {
        const key = p => p.join(','), prev = {[key(rob)]: null}, q = [rob], hits = [];
        while (q.length) {
          const p = q.shift();
          if (T[L.map[p[0]][p[1]]]) { hits.push(p); continue; }
          for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const np = [p[0] + d[0], p[1] + d[1]];
            if (np[0] < 0 || np[1] < 0 || np[0] >= R || np[1] >= C || L.map[np[0]][np[1]] === '#' || walls.has(key(np)) || key(np) in prev) continue;
            prev[key(np)] = p; q.push(np);
          }
        }
        if (!hits.length) return null;
        const dist = p => { let d = 0, k = p; while (prev[key(k)]) { k = prev[key(k)]; d++; } return d; };
        const md = Math.min(...hits.map(dist)), best = hits.filter(p => dist(p) === md);
        let k = best.find(p => L.map[p[0]][p[1]] !== 'E') || best[0];
        const path = []; while (k) { path.unshift(k); k = prev[key(k)]; }
        return path;
      };
      api.foot([['Clear walls', () => { if (running) return; walls.clear(); cells.forEach(c => c.classList.remove('pw')); st(); }, true], ['Run', () => {
        if (running) return;
        const path = route();
        if (!path) { api.$('#rg-msg').textContent = 'The robot cannot reach any clue. Leave a way to the edge.'; return; }
        running = true;
        let i = 0;
        const iv = setInterval(() => {
          put(path[i++]);
          if (i < path.length) return;
          clearInterval(iv);
          const ch = L.map[path.at(-1)[0]][path.at(-1)[1]];
          setTimeout(() => ch === 'E' ? api.end(true, '<p>The robot learned the lung edge.</p>')
            : api.end(false, `<p>The robot went for ${T[ch][1]}. It is closer than the edge, so the model would learn that instead.</p>`, `The model grabbed a shortcut: ${T[ch][1]}.`), 350);
        }, 140);
        api.on(() => clearInterval(iv));
      }]]);
    });
  }
};
