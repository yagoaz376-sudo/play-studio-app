// Tank-G (UltraRig) text protocol: pure logic, no browser APIs, so Node tests can load it (tools/test-tankg.js).
// The pedal speaks ASCII lines ending in "\n" over USB serial (confirmed 2026-11-29, ~13-28 ms per reply) or
// Bluetooth (Nordic UART). One command at a time: send, wait for its reply line (prefix or "ERR"), then the next.
// Lines starting with "@" are the pedal's own notices, never a reply.
(function (root) {
  "use strict";
  const BANKS = 8, SLOTS = 32, MAX_LINE = 190;

  // preset n (0..31) <-> the pedal's own label ("1A".."8D")
  const presetLabel = n => (Number.isInteger(n) && n >= 0 && n < SLOTS) ? `${Math.floor(n / 4) + 1}${"ABCD"[n % 4]}` : "—";
  function parsePreset(s) {
    const m = /^\s*([1-8])\s*([a-dA-D])\s*$/.exec(String(s));
    return m ? (m[1] - 1) * 4 + "ABCD".indexOf(m[2].toUpperCase()) : null;
  }

  // Joins notifications / serial chunks into whole lines; drops "\r" and empty lines.
  class LineBuffer {
    constructor() { this.buf = ""; }
    push(text) {
      this.buf += text;
      const out = [];
      let i;
      while ((i = this.buf.indexOf("\n")) >= 0) {
        const line = this.buf.slice(0, i).replace(/\r/g, "").trim();
        this.buf = this.buf.slice(i + 1);
        if (line) out.push(line);
      }
      if (this.buf.length > 4096) this.buf = this.buf.slice(-4096);   // a stuck stream never grows forever
      return out;
    }
  }

  // "KEY a=1 b=x c=2,3" -> {a:"1", b:"x", c:"2,3"}
  function kv(line) {
    const o = {};
    for (const m of String(line).matchAll(/(\w+)=(\S+)/g)) o[m[1]] = m[2];
    return o;
  }
  // "SNAPS 1101 current=2" -> {saved:[true,true,false,true], current:2}
  function parseSnaps(line) {
    const m = /^SNAPS\s+([01]+)(?:\s+current=(-?\d+))?/.exec(line);
    if (!m) return null;
    return { saved: [...m[1]].map(c => c === "1"), current: m[2] == null ? -1 : +m[2] };
  }
  // "LVL … p=5 s=3 …" -> {preset:5, scene:3, bpm?, raw}
  function parseLvl(line) {
    if (!/^LVL\b/.test(line)) return null;
    const o = kv(line);
    return { preset: o.p != null ? +o.p : null, scene: o.s != null ? +o.s : null, raw: o };
  }
  // "TUNER 0 mute=1 ref=440" -> {on:false, mute:1, ref:440}
  function parseTuner(line) {
    const m = /^TUNER\s+([01])\b/.exec(line);
    if (!m) return null;
    const o = kv(line);
    return { on: m[1] === "1", mute: o.mute != null ? +o.mute : 1, ref: o.ref != null ? +o.ref : 440 };
  }

  // "PLOAD ok 0 'Mayer Clean' missing=0 capture=0 ir=0 ms=2" (real pedal) -> "Mayer Clean"
  const ploadName = line => { const m = /^PLOAD ok\s+\d+\s+'([^']*)'/.exec(line || ""); return m ? m[1] : null; };

  // Tap tempo: average of the last 2-4 intervals; a gap over 2.5 s starts over. Returns BPM (rounded to 0.1) or null.
  class Tapper {
    constructor() { this.t = []; }
    tap(now) {
      const t = this.t;
      if (t.length && now - t[t.length - 1] > 2500) t.length = 0;
      t.push(now); if (t.length > 5) t.shift();
      if (t.length < 2) return null;
      const avg = (t[t.length - 1] - t[0]) / (t.length - 1);
      const bpm = Math.round(600000 / avg) / 10;
      return Math.min(300, Math.max(40, bpm));
    }
  }
  const bpmCommand = bpm => `BPM ${Math.round(Math.min(300, Math.max(40, bpm)) * 10)}`;

  // What each command answers with. Anything not listed: the first non-"@" line.
  function expectFor(line) {
    const w = line.split(/\s+/)[0].toUpperCase();
    const table = { PING: { p: null, ms: 1500 }, SNAP: { p: "SNAP", ms: 1500 }, SNAPS: { p: "SNAPS", ms: 1500 }, PLOAD: { p: "PLOAD", ms: 8000 },
      LVL: { p: "LVL", ms: 1500 }, FSDO: { p: "FSMODE", ms: 1500 }, BPM: { p: "BPM", ms: 1500 }, TUNER: { p: "TUNER", ms: 1500 }, FXE: { p: "FXE", ms: 1500 }, FXS: { p: "FXS", ms: 1500, multi: /^FX[A-Z]*\s/, end: /^FXS peak\b/ } };
    return Object.assign({ word: w }, table[w] || { p: null, ms: 1500 });
  }
  function matches(exp, line) {
    if (line.startsWith("ERR")) return new RegExp(`^ERR\\s+${exp.word}\\b`, "i").test(line) || /^ERR\b/.test(line) && !exp.p;
    if (!exp.p) return true;
    return line === exp.p || line.startsWith(exp.p + " ");
  }

  // One command at a time over any transport { write(line) -> Promise }. Feed every incoming line to onLine().
  // send(line, {group}) -> Promise<{ok, line, ms, err}>. With a group (e.g. "nav"), a newer command replaces the
  // one still waiting in the queue (the one on the wire always finishes): fast stomps keep only the last scene/preset.
  // FXS answers with many lines (seen on the real pedal): "FX P0 id=0 comp on=1 p=… l=0 g=-1 …", …, "FXS amp=1 on=1", …,
  // "FXS peak=…". l = lane, g = group: a stereo split is a group (g ≥ 0) whose blocks sit on lanes 1 and 2 (preset 1B:
  // "FX Q0 … delay … l=1 g=0", "FX Q1 … phaser … l=2 g=0", then "FXMIX Q 0 …", "FXXO Q 0 …", "FXRT Q 0 …").
  // Alpha 15 (2026-12-28): the NAM capture is a chain block too, "FX Q0 id=6 capture on=1 …" (seen at Q0 on every
  // preset so far), and "FXS amp=0 on=1". It comes back with amp:true so the app shows it as the amp, not a tile.
  // -> {blocks:[{slot:"P0", id:0, name:"comp", on:true, lane:0, group:-1, amp:false}], amp:{on:true}|null}
  function parseFxs(lines) {
    const blocks = []; let amp = null;
    for (const l of lines) {
      const m = /^FX\s+(\S+)\s+id=(\d+)\s+(\S+)\s+on=([01])/.exec(l);
      if (m) { const o = kv(l); blocks.push({ slot: m[1], id: +m[2], name: m[3], on: m[4] === "1", lane: o.l != null ? +o.l : 0, group: o.g != null ? +o.g : -1, amp: /^capture$/i.test(m[3]) }); continue; }
      const a = /^FXS\s+amp=(\d+)\s+on=([01])/.exec(l); if (a) amp = { model: +a[1], on: a[2] === "1" };
    }
    return { blocks, amp };
  }

  class CmdQueue {
    constructor(transport, opts = {}) {
      this.tx = transport; this.q = []; this.cur = null; this.now = opts.now || (() => Date.now());
      this.onUnsolicited = opts.onUnsolicited || (() => {}); this.onNotice = opts.onNotice || (() => {});
      this.onDone = opts.onDone || (() => {});
    }
    send(line, opts = {}) {
      line = String(line).replace(/[\r\n]/g, "").trim();
      if (!line || line.length > MAX_LINE) return Promise.resolve({ ok: false, line, err: "bad line", ms: 0 });
      return new Promise(resolve => {
        const item = { line, group: opts.group || null, exp: expectFor(line), resolve, quiet: !!opts.quiet, lines: [] };
        if (item.group) {
          const i = this.q.findIndex(x => x.group === item.group);
          if (i >= 0) { const old = this.q.splice(i, 1)[0]; old.resolve({ ok: false, line: old.line, err: "superseded", ms: 0, superseded: true }); }
        }
        this.q.push(item); this._next();
      });
    }
    get busy() { return !!this.cur || this.q.length > 0; }
    _next() {
      if (this.cur || !this.q.length) return;
      const it = this.cur = this.q.shift();
      it.t0 = this.now();
      it.timer = setTimeout(() => this._finish(it.lines.length ? { ok: true, reply: it.lines.join("\n"), lines: it.lines, partial: true } : { ok: false, err: "timeout" }), it.exp.ms);
      Promise.resolve().then(() => this.tx.write(it.line + "\n")).catch(e => this._finish({ ok: false, err: "write: " + (e && e.message || e) }));
    }
    _finish(r) {
      const it = this.cur; if (!it) return;
      clearTimeout(it.timer); this.cur = null;
      const res = Object.assign({ line: it.line, ms: this.now() - it.t0, quiet: it.quiet }, r);
      it.resolve(res); this.onDone(res); this._next();
    }
    onLine(line) {
      if (line[0] === "@") return this.onNotice(line);
      const it = this.cur;
      if (it && it.exp.multi && it.exp.multi.test(line)) {          // a many-line reply: collect until its last line
        it.lines.push(line);
        if (it.exp.end.test(line)) this._finish({ ok: true, reply: it.lines.join("\n"), lines: it.lines });
        return;
      }
      if (!it || !matches(it.exp, line)) return this.onUnsolicited(line);
      const err = line.startsWith("ERR");
      this._finish({ ok: !err, reply: line, err: err ? line : null, pair: err && /\bpair\b/i.test(line) });
    }
    abort(why = "disconnected") {
      const all = this.q.splice(0);
      if (this.cur) this._finish({ ok: false, err: why });
      for (const it of all) it.resolve({ ok: false, line: it.line, err: why, ms: 0 });
    }
  }

  const api = { BANKS, SLOTS, MAX_LINE, presetLabel, parsePreset, LineBuffer, kv, parseSnaps, parseLvl, parseTuner, parseFxs, ploadName, Tapper, bpmCommand, expectFor, matches, CmdQueue };
  if (typeof module === "object" && module.exports) module.exports = api; else root.TGProto = api;
})(typeof window !== "undefined" ? window : globalThis);
