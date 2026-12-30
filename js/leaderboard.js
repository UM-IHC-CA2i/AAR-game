/* Leaderboard adapter.
   ===================== WHERE TO PLUG IN THE LIVE BACKEND =====================
   In js/content/config.js set:
     leaderboard: {mode: 'http', url: 'https://your-endpoint', event: 'day3-2026'}
   No backend is chosen yet. Anything that offers one POST and one GET works
   (Google Apps Script web app, a Supabase edge function or REST table, a Firebase
   function, a tiny server). The game only needs:

   POST <url>   body (JSON, Content-Type: text/plain to avoid a CORS preflight):
     {"id": "k3j9x2ab1q2w",        // random per device (kept across runs)
      "run": "m1x2c3",             // random per run, lets the server ignore retries
      "nick": "Swift Photon",      // up to 16 characters
      "job": "att",                // att | res | edu | mgr (keys in content/jobs.js)
      "look": "att",               // which theme was played (picked by the player)
      "score": 74,                 // total, 0-100
      "parts": {"data": 70, "b": 66, "goal": 80, "safe": 90, "read": 100, "left": 40},
      "compute": 20,               // Compute left at the end
      "finishedAt": "2026-12-17T19:42:00.000Z",
      "event": "day3-2026"}
     Any 2xx reply counts as saved.

   GET <url>?event=day3-2026&n=100
     Reply: a JSON array of entries (same shape as above), best score first.
     Suggested: keep only the best entry per id.

   mode 'local' (default) keeps entries in this browser only and is labeled
   "Local preview" in the game. In 'http' mode failed posts wait in an offline
   queue and are retried on the next load and when the phone comes back online.
   =========================================================================== */
(() => {
  const cfg = () => ML.content.config.leaderboard;
  const KEY = () => 'modelLab.lb.' + cfg().event, QKEY = 'modelLab.lbQueue', TIMEOUT = 6000;
  const read = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const sort = list => list.sort((a, b) => b.score - a.score || String(a.finishedAt).localeCompare(String(b.finishedAt)));

  // Local copy: best entry per device id.
  const keepLocal = e => {
    const list = read(KEY()), i = list.findIndex(x => x.id === e.id);
    if (i < 0) list.push(e); else if (e.score >= list[i].score) list[i] = e;
    write(KEY(), sort(list));
  };

  const timed = (url, opts) => {
    const ctl = window.AbortController ? new AbortController() : null, t = setTimeout(() => ctl && ctl.abort(), TIMEOUT);
    return fetch(url, Object.assign({signal: ctl && ctl.signal}, opts)).finally(() => clearTimeout(t))
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r; });
  };
  const post = e => timed(cfg().url, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify(e)});

  const flush = () => {
    if (ML.lb.local() || !navigator.onLine) return Promise.resolve();
    const q = read(QKEY); if (!q.length) return Promise.resolve();
    return q.reduce((p, e) => p.then(() => post(e).then(() => write(QKEY, read(QKEY).filter(x => x.run !== e.run)))), Promise.resolve()).catch(() => {});
  };

  ML.lb = {
    local: () => cfg().mode !== 'http' || !cfg().url,
    // Save an entry. Resolves {ok, queued}.
    submit(e) {
      keepLocal(e);
      if (ML.lb.local()) return Promise.resolve({ok: true, queued: false});
      return post(e).then(() => ({ok: true, queued: false}), () => { write(QKEY, read(QKEY).concat(e)); return {ok: false, queued: true}; });
    },
    // Best n entries, best first. Falls back to the local copy when offline.
    top(n = 10) {
      if (ML.lb.local()) return Promise.resolve(read(KEY()).slice(0, n));
      const u = cfg().url + (cfg().url.includes('?') ? '&' : '?') + 'event=' + encodeURIComponent(cfg().event) + '&n=' + n;
      return timed(u).then(r => r.json()).then(list => sort(Array.isArray(list) ? list : []).slice(0, n), () => read(KEY()).slice(0, n));
    },
    // Called when the score screen appears; sends once per run.
    submitRun() {
      const st = ML.st; if (st.sent) return;
      st.sent = true; ML.save();
      const s = ML.score();
      ML.fx.win();
      ML.lb.submit({id: ML.device(), run: Math.random().toString(36).slice(2, 8), nick: st.nick, job: st.job, look: ML.theme(),
        score: s.total, parts: s.parts, compute: st.c, finishedAt: new Date().toISOString(), event: cfg().event})
        .then(r => {
          const el = ML.$('lb-status'); if (!el) return;
          el.innerHTML = r.queued ? 'Offline: your score is saved and will be sent when the connection is back.'
            : ML.lb.local() ? `Saved as <b>${ML.esc(st.nick)}</b> (local preview).` : `Sent to the live leaderboard as <b>${ML.esc(st.nick)}</b>.`;
        });
    },
    flush
  };
  window.addEventListener('online', flush);
  setTimeout(flush, 1500);
})();
