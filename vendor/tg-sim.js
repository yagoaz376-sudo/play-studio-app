// A pretend Tank-G (UltraRig) for tankg.html?sim and the Node tests. Answers in the format seen on the real pedal
// (2026-11-29), splits replies into odd chunks like Bluetooth notifications do, and sprinkles "@" notices.
(function (root) {
  "use strict";
  function createSim(opts = {}) {
    const mode = typeof location !== "undefined" ? new URLSearchParams(location.search).get("tgsim") : "", uneven = mode === "uneven", stereo = mode === "stereo", demo = mode === "demo", old = opts.old || /old/.test(mode || "");
    const lat = opts.latency == null ? 15 : opts.latency;
    const st = {
      preset: 0, scene: 3, bpm: 1200, tuner: 0, mute: 1, ref: 440,
      empty: new Set(opts.emptyPresets || [6, 7, 13, 22, 23, 30, 31]),
      fx: (demo ? [["P0", "comp", 1], ["P1", "ts9", 1, 1, 0], ["P2", "klon", 0, 1, 0], ["P3", "fuzz", 1, 2, 0], ["Q0", "delay", 1, 1, 0], ["Q1", "phaser", 1, 2, 0], ["Q2", "plate", 1], ["Q3", "tremolo", 0], ["Q4", "hall", 1]] : stereo ? [["P0", "comp", 1], ["P1", "ts9", 1], ["Q0", "delay", 1, 1, 0], ["Q1", "chorus", 0, 1, 0], ["Q2", "phaser", 1, 2, 0], ["Q3", "plate", 0]] : uneven ? [["P0", "comp", 1], ["P1", "klon", 1], ["P2", "ts9", 0], ["P3", "fuzz", 0], ["P4", "chorus", 1], ["Q0", "plate", 1]]
        : [["P0", "comp", 1], ["P1", "klon", 1], ["P2", "ts9", 1], ["Q0", "vintage", 1], ["Q1", "plate", 1], ["Q2", "boost", 0]]).flatMap(x => x[0] === "Q0" && !old ? [["Q0", "capture", 1], [x[0], ...x.slice(1)]] : [x])
        .map(([s, n, o, l = 0, g = -1], id, all) => ({ s: s[0] === "Q" && !old ? "Q" + all.slice(0, id).filter(y => y[0][0] === "Q").length : s, n, o, id, l, g })),
      scenes: {}, silent: new Set(opts.silent || []),   // silent: commands it never answers (timeout tests)
    };
    const scenesOf = n => st.scenes[n] || (st.scenes[n] = n % 3 === 1 ? [true, true, false, true] : [true, true, true, true]);
    let cb = () => {}, free = 0;   // free: when the wire is idle again (a line never mixes with another)
    const emit = text => {
      // odd chunk sizes, like BLE notifications, so the line buffer gets exercised
      let i = 0; const parts = [];
      while (i < text.length) { const n = 1 + Math.floor(Math.random() * 18); parts.push(text.slice(i, i + n)); i += n; }
      const now = Date.now(); free = Math.max(free, now + lat);
      parts.forEach(p => { const at = free++ - now; setTimeout(() => cb(p), at); });
    };
    function answer(line) {
      const [w, a, b, c] = line.trim().split(/\s+/); const W = (w || "").toUpperCase();
      if (st.silent.has(W)) return null;
      switch (W) {
        case "PING": return "PONG tankg_fw M6.01 sim";
        case "SNAPS": return `SNAPS ${scenesOf(st.preset).map(x => x ? 1 : 0).join("")} current=${st.scene}`;
        case "SNAP": {
          const k = +a; if (!(k >= 0 && k <= 3)) return "ERR SNAP bad slot";
          if (!scenesOf(st.preset)[k]) return "ERR SNAP empty slot";
          st.scene = k; return `SNAP ok ${k} missing=0 ms=${4 + Math.floor(Math.random() * 6)}`;
        }
        case "PLOAD": {
          const n = +a; if (!(n >= 0 && n <= 31)) return "ERR PLOAD bad slot";
          if (st.empty.has(n)) return "ERR PLOAD empty";
          st.preset = n; st.scene = 2; return `PLOAD ok ${n} '${["Mayer Clean", "Crunch", "Lead", "Ambient"][n % 4]} ${Math.floor(n / 4) + 1}' missing=0 capture=0 ir=0 ms=2`;
        }
        case "LVL": return `LVL in=-720 out=-734 ci=0 co=0 fx=26781/54527 m=2 s=${st.scene} c=64 p=${st.preset} tu=${st.tuner} bat=96,4155,1`;
        case "TUNER":
          if (a != null) { st.tuner = +a ? 1 : 0; if (b != null) st.mute = +b ? 1 : 0; if (c != null) st.ref = +c; }
          return `TUNER ${st.tuner} mute=${st.mute} ref=${st.ref}`;
        case "BPM":
          if (a != null) { const v = +a; if (!(v >= 400 && v <= 3000)) return "ERR BPM range"; st.bpm = v; }
          return `BPM ${(st.bpm / 10).toFixed(1)}`;
        case "FXS": return st.fx.map(f => `FX ${f.s} id=${f.id} ${f.n} on=${f.o} p=0,0,0,0,0,0,0 ticks=900 l=${f.l} g=${f.g} fu=0 mem=0`).join("\n")
          + (st.fx.some(f => f.g >= 0) ? "\nFXMIX Q 0 0 0\nFXXO Q 0 0 1\nFXRT Q 0 0 0 100" : "")
          + "\nFXS amp=1 on=1\nFXS cpu=26667/55573 ticks (47%) mem_fx=53616 B\nFXS peak=49524 ticks skipped=0";
        case "FXE": { const f = st.fx.find(x => x.id === +a); if (!f || !/^[01]$/.test(b || "")) return "ERR FXE bad args"; f.o = +b; return `FXE ok ${f.id} ${f.o}`; }
        case "FSDO": return `FSMODE layout=factory mode=preset bank=${Math.floor(st.preset / 4)} bypass=0`;
        default: return `ERR ${W} unknown`;
      }
    }
    return {
      st,
      onData(f) { cb = f; },
      async write(text) {
        for (const line of text.split("\n")) {
          if (!line.trim()) continue;
          if (Math.random() < 0.08) emit("@L in=-700 out=-710\n");
          const r = answer(line); if (r != null) emit(r + "\r\n");
        }
      },
    };
  }
  if (typeof module === "object" && module.exports) module.exports = { createSim }; else root.TGSim = { createSim };
})(typeof window !== "undefined" ? window : globalThis);
