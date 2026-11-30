// Play Studio · Tank-G (UltraRig) tab. Loaded only by pessoal.html (the user's own copy of the app), before app.js.
// It adds its own rail button, view and sheet, and talks to the Tank-G on its own link (USB serial now, Bluetooth
// later), separate from the Play pedal's MIDI link: both pedals run at the same time. Settings live under "tg-".
// The protocol (queue, line buffer, parsers) is in vendor/tg-proto.js; ?tgsim swaps the USB port for vendor/tg-sim.js.
(function () {
  "use strict";
  const P = window.TGProto, SIM = new URLSearchParams(location.search).has("tgsim");
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const T = s => (window.PSI18N ? window.PSI18N.t(s) : s);
  const LOGMAX = 200, POLL_MS = 1200, USB_VID = 0x3654;

  // ── DOM: rail button, view, preset sheet ─────────────────────────────────
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8" cy="14.5" r="1.6"/><circle cx="16" cy="14.5" r="1.6"/><path d="M7 9h10"/></svg>';
  const VIEW = `
  <section class="view" id="v-tankg" hidden>
    <header class="tg-top">
      <h1 translate="no">Tank-G</h1>
      <button type="button" class="tg-conn" id="tg-conn" data-st="off" title="Tank-G connection"><span class="tg-dot" aria-hidden="true"></span><span id="tg-conn-t">Not connected</span></button>
      <span class="tg-sp"></span>
      <button type="button" class="tg-chip" id="tg-wake" aria-pressed="false" title="Keeps the screen from turning off while you play"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></svg><span>Screen on</span></button>
    </header>

    <div class="tg-gate glass" id="tg-gate">
      <div class="tg-gate-ico" aria-hidden="true">${ICON}</div>
      <h2>Connect the Tank-G by USB</h2>
      <p class="tg-gate-st" id="tg-gate-st">Plug the pedal into this computer, then press Connect.</p>
      <ul>
        <li>Use a <b>data</b> USB cable straight into the computer (no hub).</li>
        <li><b>Close the UltraRig Editor</b> and the UltraRig web page: only one program can talk to the pedal at a time.</li>
        <li>In the list, pick <b>“Dispositivo Serial USB”</b> (or “UltraRig”).</li>
      </ul>
      <div class="tg-gate-btns"><button type="button" class="btn primary" id="tg-connect">Connect</button><a class="btn" id="tg-try-sim" href="?tgsim">Try with a simulated Tank-G</a></div>
      <p class="tg-gate-no" id="tg-noserial" hidden>This browser can't open USB ports. Use <b>Chrome or Edge on a computer</b>. iPhone and iPad can't use USB from a web page.</p>
    </div>

    <div class="tg-body" id="tg-body" hidden>
      <div class="tg-preset glass">
        <button type="button" class="tg-arrow" data-pstep="-1" aria-label="Previous Tank-G preset"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
        <button type="button" class="tg-pname" id="tg-open-grid" title="Choose a Tank-G preset"><span class="cap-lbl">Preset</span><b class="mono" id="tg-p" translate="no">—</b><small id="tg-p-sub"></small></button>
        <button type="button" class="tg-arrow" data-pstep="1" aria-label="Next Tank-G preset"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>
      <div class="tg-scenes" aria-label="Scenes">
        ${[0, 1, 2, 3].map(k => `<button type="button" class="tg-scene" data-scene="${k}" style="--sc:var(${["--c-harmony", "--c-double", "--c-delay", "--c-reverb"][k]})"><span class="n mono">${k + 1}</span><span class="l">Scene ${k + 1}</span><small></small></button>`).join("")}
      </div>
      <div class="tg-blocks glass" aria-label="Effect blocks">
        <span class="cap-lbl">Blocks</span>
        <div class="tg-chips" id="tg-chips" translate="no"></div>
      </div>
      <div class="tg-row">
        <button type="button" class="tg-big" id="tg-tap" title="Tap the beat: sets the Tank-G's tempo"><span class="cap-lbl">Tap tempo</span><b class="mono" id="tg-bpm">—</b><small id="tg-bpm-s">BPM</small></button>
        <button type="button" class="tg-big" id="tg-tuner" aria-pressed="false" title="Turns the Tank-G's tuner on or off"><span class="cap-lbl">Tuner</span><b id="tg-tuner-t">Off</b><small id="tg-tuner-s"></small></button>
        <div class="tg-fsw glass">
          <span class="cap-lbl">Footswitches</span>
          <div class="tg-fsw-btns">${"abcd".split("").map(f => `<button type="button" data-fs="${f}" translate="no" aria-label="Footswitch ${f.toUpperCase()}">${f.toUpperCase()}</button>`).join("")}</div>
          <small>tap = press · hold = hold</small>
        </div>
      </div>
      <div class="tg-status glass">
        <div><span class="cap-lbl">Last command</span><div class="mono" id="tg-last" translate="no">—</div></div>
        <div><span class="cap-lbl">Reply</span><div class="mono" id="tg-reply" translate="no">—</div></div>
        <div class="tg-ms"><span class="cap-lbl">Time</span><div class="mono" id="tg-ms">—</div></div>
        <button type="button" class="btn" id="tg-log-open" aria-expanded="false">Log</button>
      </div>
      <div class="tg-logbox glass" id="tg-logbox" hidden>
        <div class="tg-logbar"><span class="cap-lbl" id="tg-log-n"></span><span class="tg-sp"></span><button type="button" class="btn" id="tg-log-copy">Copy</button><button type="button" class="btn" id="tg-log-clear">Clear</button><button type="button" class="btn" id="tg-disc">Disconnect</button></div>
        <div class="tg-log mono" id="tg-log" translate="no"></div>
      </div>
      <p class="tg-foot">While this tab is connected, the UltraRig Editor and the UltraRig app can't connect to the Tank-G (one connection at a time).</p>
    </div>
  </section>`;
  const SHEET = `
  <div class="picker" id="tg-grid" hidden role="dialog" aria-modal="true" aria-labelledby="tg-grid-t">
    <div class="picker-card glass tg-grid-card">
      <header><h2 id="tg-grid-t">Tank-G presets</h2><button class="icon-btn" id="tg-grid-x" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
      <div class="tg-grid" id="tg-grid-b" translate="no"></div>
    </div>
  </div>`;
  function mount() {
    const nav = $(".rail nav"), main = $(".main");
    if (!nav || !main) return false;
    const b = document.createElement("button"); b.dataset.view = "tankg"; b.className = "tg-rail"; b.innerHTML = ICON + '<span translate="no">Tank-G</span><i class="tg-rail-dot" aria-hidden="true"></i>';
    nav.appendChild(b);
    main.insertAdjacentHTML("beforeend", VIEW);
    document.body.insertAdjacentHTML("beforeend", SHEET);
    if (SIM) $("#tg-try-sim").hidden = true;
    return true;
  }

  // ── state ────────────────────────────────────────────────────────────────
  const S = { st: "off", fw: "", preset: null, scenes: null, scene: -1, tuner: null, bpm: null, last: null, want: null, fx: null, fxBusy: new Set() };
  const LOG = [];
  // preset names: the pedal only says a name when a preset loads (PLOAD), so the ones seen are remembered here
  let NAMES = {}; try { NAMES = JSON.parse(localStorage.getItem("tg-names")) || {}; } catch {}
  function keepName(n, reply) { const nm = P.ploadName(reply); if (nm == null || NAMES[n] === nm) return; NAMES[n] = nm; try { localStorage.setItem("tg-names", JSON.stringify(NAMES)); } catch {} }
  const t0 = performance.now();
  const stamp = () => { const d = new Date(); return d.toTimeString().slice(0, 8) + "." + String(d.getMilliseconds()).padStart(3, "0"); };
  function log(kind, text) {
    LOG.push(`${stamp()} ${kind} ${text}`); if (LOG.length > LOGMAX) LOG.splice(0, LOG.length - LOGMAX);
    if (!$("#tg-logbox").hidden) paintLog();
  }
  function toast(text, kind = "", ms = 2600) {
    const box = $("#toasts"); if (!box) return;
    const t = document.createElement("div"); t.className = "toast glass " + kind; t.textContent = text;
    box.appendChild(t); setTimeout(() => t.remove(), ms);
    while (box.children.length > 3) box.firstChild.remove();
  }

  // ── transport: USB serial (Web Serial) or the simulator ──────────────────
  let pollN = 0, port = null, reader = null, writer = null, queue = null, lb = null, pollT = 0, retryT = 0, retryN = 0, wantOpen = false;
  const enc = new TextEncoder();
  function newQueue(tx) {
    lb = new P.LineBuffer();
    queue = new P.CmdQueue(tx, {
      onNotice: l => log("··", l),
      onUnsolicited: l => log("? ", l + "   (no command waiting)"),
      onDone: r => {
        if (r.quiet && r.ok) return;
        log(r.ok ? "← " : "✕ ", `${r.line} → ${r.reply || r.err} (${r.ms} ms)`);
        if (!r.quiet && !r.superseded) { S.last = r; paintLast(); }
        if (r.pair) pairWarn();
      },
    });
  }
  const feed = text => { for (const l of lb.push(text)) queue && queue.onLine(l); };

  async function openSim() {
    const sim = window.TGSim.createSim(); sim.onData(feed); newQueue(sim);
    port = { sim: true }; return true;
  }
  async function openSerial(p) {
    await p.open({ baudRate: 115200 });
    try { await p.setSignals({ dataTerminalReady: true, requestToSend: true }); } catch {}
    port = p; writer = p.writable.getWriter();
    newQueue({ write: line => writer.write(enc.encode(line)) });
    readLoop(p);
    return true;
  }
  async function readLoop(p) {
    const dec = new TextDecoder();
    try {
      reader = p.readable.getReader();
      for (;;) { const { value, done } = await reader.read(); if (done) break; if (value) feed(dec.decode(value, { stream: true })); }
    } catch (e) { log("✕ ", "read: " + (e.message || e)); }
    finally { try { reader && reader.releaseLock(); } catch {} reader = null; }
    if (port === p) lost("The Tank-G was unplugged or stopped answering");
  }
  async function closePort() {
    const p = port; port = null; clearTimeout(pollT);
    if (queue) queue.abort("disconnected"); queue = null;
    if (!p || p.sim) return;
    try { if (reader) await reader.cancel(); } catch {}
    try { if (writer) { writer.releaseLock(); } } catch {}
    writer = null;
    try { await p.close(); } catch {}
  }
  const send = (line, opts) => queue ? queue.send(line, opts) : Promise.resolve({ ok: false, err: "not connected", line });

  // ── connect / reconnect ───────────────────────────────────────────────────
  function setSt(st, msg) { S.st = st; if (msg != null) S.msg = msg; paint(); }
  async function connect(pick) {
    clearTimeout(retryT); wantOpen = true;
    if (port) return;
    setSt("connecting", "Connecting…");
    try {
      if (SIM) await openSim();
      else {
        if (!("serial" in navigator)) return setSt("off", "");
        let p = (await navigator.serial.getPorts()).find(x => (x.getInfo().usbVendorId || 0) === USB_VID) || null;
        if (!p && pick) p = await navigator.serial.requestPort({ filters: [{ usbVendorId: USB_VID }] });
        if (!p) return setSt("off", "Plug the pedal into this computer, then press Connect.");
        await openSerial(p);
      }
    } catch (e) {
      port = null;
      const m = String(e && e.message || e);
      if (/No port selected|NotFoundError/i.test(m + (e && e.name))) return setSt("off", "No port chosen. Press Connect and pick “Dispositivo Serial USB”.");
      log("✕ ", "open: " + m);
      const busy = /access|denied|in use|Failed to open/i.test(m);
      setSt("off", busy ? "The port is busy: close the UltraRig Editor (and the UltraRig web page), then it reconnects by itself." : "Couldn't open the port: " + m);
      return retry();
    }
    retryN = 0;
    // the first command right after opening often gets no reply (seen on the real pedal): a throwaway PING first
    await send("PING", { quiet: true });
    const r = await send("PING");
    if (!r.ok) { log("✕ ", "no answer to PING"); await closePort(); setSt("off", "The port opened but the Tank-G didn't answer. Is it the right port?"); return retry(); }
    S.fw = (r.reply || "").replace(/^PONG\s*/, "");
    setSt("on", "");
    toast("Tank-G connected");
    await refresh(true);
    poll();
  }
  function retry() {
    if (!wantOpen) return;
    const waits = [1000, 2000, 5000, 10000], w = waits[Math.min(retryN++, waits.length - 1)];
    clearTimeout(retryT); retryT = setTimeout(() => connect(false), w);
  }
  async function lost(why) {
    await closePort();
    setSt("off", why); toast(T(why), "warn", 3000);
    retry();
  }
  async function disconnect() {
    wantOpen = false; clearTimeout(retryT);
    await closePort(); setSt("off", "Disconnected. Press Connect to talk to the Tank-G again.");
  }
  if ("serial" in navigator) {
    navigator.serial.addEventListener("connect", () => { if (wantOpen && !port) { retryN = 0; connect(false); } });
    navigator.serial.addEventListener("disconnect", e => { if (port && e.target === port) lost("The Tank-G was unplugged"); });
  }

  // ── reading the pedal's state (quietly, when nothing else is waiting) ────
  async function refresh(all, fxs = true) {
    const a = await send("SNAPS", { quiet: true }); if (a.ok) { const s = P.parseSnaps(a.reply); if (s) { S.scenes = s.saved; S.scene = s.current; } }
    const b = await send("LVL", { quiet: true }); if (b.ok) { const l = P.parseLvl(b.reply); if (l && l.preset != null && S.want == null) S.preset = l.preset; }
    if (all) { const c = await send("TUNER", { quiet: true }); if (c.ok) S.tuner = P.parseTuner(c.reply); }
    if (all || fxs) await readFx();
    paint();
  }
  async function readFx() { const r = await send("FXS", { quiet: true }); if (r.ok) S.fx = P.parseFxs(r.lines || []); }
  function poll() {
    clearTimeout(pollT);
    pollT = setTimeout(async () => {
      if (S.st !== "on") return;
      if (!queue.busy && !document.hidden) await refresh(false, ++pollN % 3 === 0);
      poll();
    }, POLL_MS);
  }

  // ── actions (only on a tap: nothing is ever written by itself) ───────────
  const need = () => { if (S.st === "on") return true; toast("Tank-G not connected", "warn"); return false; };
  async function scene(k) {
    if (!need()) return;
    S.scene = k; paint();                                   // feels instant; the reply confirms or undoes it
    const r = await send(`SNAP ${k}`, { group: "nav" });
    if (r.superseded) return;
    if (!r.ok && !r.pair) toast(/empty/i.test(r.err || "") ? `Scene ${k + 1} is empty on this preset` : `Scene ${k + 1}: ${r.err}`, "warn");
    await refresh(false);
  }
  async function loadPreset(n) {
    if (!need()) return false;
    S.want = n; paint();
    const r = await send(`PLOAD ${n}`, { group: "nav" });
    if (r.superseded) return "superseded";
    S.want = null;
    if (r.ok) { S.preset = n; keepName(n, r.reply); await refresh(false); return true; }
    paint();
    if (!r.pair) toast(`Preset ${P.presetLabel(n)}: ${r.err}`, "warn");
    return false;
  }
  async function stepPreset(d) {
    if (!need()) return;
    let base = S.want != null ? S.want : S.preset != null && S.preset >= 0 ? S.preset : d > 0 ? -1 : 0;
    for (let i = 1; i <= P.SLOTS; i++) {                    // skips empty slots (the pedal answers ERR)
      const n = ((base + d * i) % P.SLOTS + P.SLOTS) % P.SLOTS;
      S.want = n; paint();
      const r = await send(`PLOAD ${n}`, { group: "nav" });
      if (r.superseded) return;
      if (r.ok) { S.want = null; S.preset = n; keepName(n, r.reply); return refresh(false); }
      if (r.pair || !/^ERR PLOAD/i.test(r.err || "")) { S.want = null; paint(); return r.pair ? null : toast(`Preset ${P.presetLabel(n)}: ${r.err}`, "warn"); }
    }
    S.want = null; paint();
  }
  const tapper = new P.Tapper(); let tapSendT = 0;
  function tap() {
    if (!need()) return;
    const bpm = tapper.tap(performance.now());
    const el = $("#tg-tap"); el.classList.remove("beat"); void el.offsetWidth; el.classList.add("beat");
    if (bpm == null) { $("#tg-bpm-s").textContent = "tap again"; return; }
    S.bpm = bpm; paint();
    clearTimeout(tapSendT);                                 // one BPM line per beat at most, the latest value
    tapSendT = setTimeout(async () => { const r = await send(P.bpmCommand(bpm), { group: "bpm" }); if (r.ok) { const m = /BPM\s+([\d.]+)/.exec(r.reply); if (m) { S.bpm = +m[1]; paint(); } } }, 30);
  }
  async function tuner() {
    if (!need()) return;
    if (!S.tuner) { const c = await send("TUNER"); if (c.ok) S.tuner = P.parseTuner(c.reply); if (!S.tuner) return toast("The Tank-G didn't say its tuner state", "warn"); }
    const on = !S.tuner.on, { mute, ref } = S.tuner;      // keeps the pedal's own mute and reference
    const r = await send(`TUNER ${on ? 1 : 0} ${mute} ${ref}`);
    const t = r.ok && P.parseTuner(r.reply); if (t) S.tuner = t; else if (!r.pair) toast("Tuner: " + r.err, "warn");
    paint();
  }
  // an effect block on/off (FXE <id> <0/1>): live only, the preset isn't saved
  async function block(id) {
    if (!need() || !S.fx) return;
    const b = S.fx.blocks.find(x => x.id === id); if (!b || S.fxBusy.has(id)) return;
    const on = !b.on; S.fxBusy.add(id); b.on = on; paint();
    const r = await send(`FXE ${id} ${on ? 1 : 0}`);
    S.fxBusy.delete(id);
    if (!r.ok && !r.pair) toast(`${b.name}: ${r.err}`, "warn");
    await readFx(); paint();
  }
  async function footswitch(f, hold) {
    if (!need()) return;
    const r = await send(`FSDO ${f}${hold ? " hold" : ""}`);
    if (!r.ok && !r.pair) toast(`Footswitch ${f.toUpperCase()}: ${r.err}`, "warn");
    await refresh(false);
  }
  function pairWarn() { toast("The Tank-G wants pairing: hold B+C for 3 s on the pedal, then connect again.", "warn", 6000); }

  // ── painting ──────────────────────────────────────────────────────────────
  function paint() {
    const on = S.st === "on";
    $("#tg-gate").hidden = on; $("#tg-body").hidden = !on;
    const c = $("#tg-conn"); c.dataset.st = S.st;
    $("#tg-conn-t").textContent = on ? (SIM ? "Simulated · connected" : "USB · connected") : S.st === "connecting" ? "Connecting…" : "Not connected";
    c.title = on && S.fw ? "Firmware: " + S.fw : "Tank-G connection";
    const rd = $(".tg-rail-dot"); if (rd) rd.dataset.st = S.st;
    const noSerial = !SIM && !("serial" in navigator);
    $("#tg-noserial").hidden = !noSerial; $("#tg-connect").hidden = noSerial;
    $("#tg-gate-st").textContent = S.msg || "Plug the pedal into this computer, then press Connect.";
    $("#tg-connect").disabled = S.st === "connecting";
    if (!on) return;
    const shown = S.want != null ? S.want : S.preset;
    $("#tg-p").textContent = shown == null ? "—" : shown < 0 ? "—" : P.presetLabel(shown);
    const nm = shown != null && shown >= 0 ? NAMES[shown] : null;
    $("#tg-p-sub").textContent = S.want != null ? "loading…" : shown === -1 ? "no preset loaded" : shown == null ? "" : nm || `bank ${Math.floor(shown / 4) + 1}`;
    $("#tg-p-sub").setAttribute("translate", nm && S.want == null ? "no" : "yes");
    for (const b of $$(".tg-scene")) {
      const k = +b.dataset.scene, saved = S.scenes ? S.scenes[k] : null;
      b.setAttribute("aria-pressed", String(k === S.scene)); b.classList.toggle("empty", saved === false);
      b.querySelector("small").textContent = saved === false ? "empty" : k === S.scene ? "active" : "";
    }
    $("#tg-bpm").textContent = S.bpm == null ? "—" : String(S.bpm);
    $("#tg-bpm-s").textContent = "BPM";
    const tu = S.tuner; $("#tg-tuner").setAttribute("aria-pressed", String(!!(tu && tu.on)));
    $("#tg-tuner-t").textContent = !tu ? "—" : tu.on ? "On" : "Off";
    $("#tg-tuner-s").textContent = tu ? `${tu.ref} Hz${tu.mute ? " · mute" : ""}` : "";
    const fx = S.fx, chips = $("#tg-chips");
    const sig = fx ? JSON.stringify(fx.blocks) + [...S.fxBusy] : "";
    if (chips.dataset.sig !== sig) {
      chips.dataset.sig = sig;
      chips.innerHTML = !fx ? '<span class="tg-chips-none">…</span>' : !fx.blocks.length ? '<span class="tg-chips-none">No blocks on this preset</span>'
        : fx.blocks.map((b, i) => (i && b.slot[0] !== fx.blocks[i - 1].slot[0] ? '<span class="tg-amp" title="Amp">AMP</span>' : "")
          + `<button type="button" class="tg-fx" data-fx="${b.id}" aria-pressed="${b.on}"${S.fxBusy.has(b.id) ? ' data-busy="1"' : ""} title="${b.on ? "On" : "Off"} · ${b.slot}"><i></i>${esc(b.name)}</button>`).join("");
    }
    if (!$("#tg-grid").hidden) paintGrid();
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function paintLast() {
    const r = S.last; if (!r) return;
    $("#tg-last").textContent = r.line; $("#tg-reply").textContent = r.reply || r.err || "—";
    $("#tg-reply").classList.toggle("err", !r.ok); $("#tg-ms").textContent = r.ms + " ms";
  }
  function paintLog() {
    const el = $("#tg-log"), atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 8;
    el.textContent = LOG.join("\n"); if (atEnd) el.scrollTop = el.scrollHeight;
    $("#tg-log-n").textContent = `${LOG.length} lines`;
  }
  function paintGrid() {
    const cur = S.want != null ? S.want : S.preset, rows = [];
    for (let bank = 0; bank < P.BANKS; bank++) {
      rows.push(`<span class="tg-bank mono">${bank + 1}</span>` + [0, 1, 2, 3].map(i => { const n = bank * 4 + i;
        return `<button type="button" class="tg-cell mono" data-tgp="${n}"${n === cur ? ' aria-current="true"' : ""}><b>${P.presetLabel(n)}</b>${NAMES[n] ? `<small>${esc(NAMES[n])}</small>` : ""}</button>`; }).join(""));
    }
    $("#tg-grid-b").innerHTML = rows.join("");
  }

  // ── wiring ────────────────────────────────────────────────────────────────
  let wake = null;
  async function setWake(on) {
    try {
      if (on) { wake = await navigator.wakeLock.request("screen"); wake.addEventListener("release", () => { if (!document.hidden) { wake = null; paintWake(); } }); }
      else if (wake) { const w = wake; wake = null; await w.release(); }
    } catch { wake = null; toast("This browser can't keep the screen on", "warn"); }
    try { localStorage.setItem("tg-wake", on && wake ? "1" : "0"); } catch {}
    paintWake();
  }
  const paintWake = () => $("#tg-wake").setAttribute("aria-pressed", String(!!wake));
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !wake) { let w = "0"; try { w = localStorage.getItem("tg-wake"); } catch {} if (w === "1") setWake(true); } });

  function wire() {
    const v = $("#v-tankg");
    v.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.__held) { b.__held = false; return; }
      if (b.id === "tg-connect") return connect(true);
      if (b.id === "tg-conn") return S.st === "on" ? toggleLog(true) : connect(true);
      if (b.id === "tg-wake") return setWake(!wake);
      if (b.dataset.scene != null) return scene(+b.dataset.scene);
      if (b.dataset.fx != null) return block(+b.dataset.fx);
      if (b.dataset.pstep) return stepPreset(+b.dataset.pstep);
      if (b.id === "tg-open-grid") { paintGrid(); $("#tg-grid").hidden = false; return; }
      if (b.id === "tg-tuner") return tuner();
      if (b.dataset.fs) return footswitch(b.dataset.fs, false);
      if (b.id === "tg-log-open") return toggleLog();
      if (b.id === "tg-log-copy") return copyLog();
      if (b.id === "tg-log-clear") { LOG.length = 0; return paintLog(); }
      if (b.id === "tg-disc") return disconnect();
    });
    // TAP on pointerdown: a click waits for the finger to lift, which drags the beat late
    $("#tg-tap").addEventListener("pointerdown", e => { e.preventDefault(); tap(); });
    // footswitch hold: 600 ms down = "FSDO x hold"
    for (const b of $$("[data-fs]")) {
      let ht = 0;
      b.addEventListener("pointerdown", () => { b.__held = false; ht = setTimeout(() => { b.__held = true; footswitch(b.dataset.fs, true); }, 600); });
      for (const ev of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(ev, () => clearTimeout(ht));
    }
    $("#tg-grid").addEventListener("click", e => {
      if (e.target.id === "tg-grid" || e.target.closest("#tg-grid-x")) { $("#tg-grid").hidden = true; return; }
      const c = e.target.closest("[data-tgp]"); if (!c) return;
      $("#tg-grid").hidden = true; loadPreset(+c.dataset.tgp);
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") $("#tg-grid").hidden = true;
      // on this tab, ← → step the Tank-G preset (app.js leaves a key that is already handled alone)
      if (document.body.dataset.view !== "tankg" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && $("#tg-grid").hidden) { e.preventDefault(); stepPreset(e.key === "ArrowRight" ? 1 : -1); }
      else if (/^[1-4]$/.test(e.key) && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); scene(+e.key - 1); }
    });
  }
  function toggleLog(open) {
    const box = $("#tg-logbox"), show = open != null ? open : box.hidden;
    box.hidden = !show; $("#tg-log-open").setAttribute("aria-expanded", String(show));
    if (show) { paintLog(); box.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  }
  async function copyLog() {
    const text = LOG.join("\n");
    try { await navigator.clipboard.writeText(text); toast("Log copied"); }
    catch { const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); toast("Log copied"); }
  }

  if (!mount()) return;
  wire(); paint();
  window.TankG = { S, LOG, send, connect, disconnect, get queue() { return queue; } };   // debug hook
  // reconnect by itself: a port the user already chose (or the sim) opens without asking again
  if (SIM) connect(false);
  else if ("serial" in navigator) navigator.serial.getPorts().then(ps => { if (ps.some(p => (p.getInfo().usbVendorId || 0) === USB_VID)) connect(false); });
})();
