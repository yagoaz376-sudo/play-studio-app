// Play Studio · Tank-G (UltraRig) tab. Loaded only by pessoal.html (the user's own copy of the app), before app.js.
// It adds its own rail button, view and sheet, and talks to the Tank-G on its own link (USB serial now, Bluetooth
// later), separate from the Play pedal's MIDI link: both pedals run at the same time. Settings live under "tg-".
// The protocol (queue, line buffer, parsers) is in vendor/tg-proto.js; ?tgsim swaps the USB port for vendor/tg-sim.js.
// Layout rule (the user's): every control fits on one screen, no scrolling, on phone, iPad and computer.
(function () {
  "use strict";
  const P = window.TGProto, SIM = new URLSearchParams(location.search).has("tgsim");
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const T = s => (window.PSI18N ? window.PSI18N.t(s) : s);
  const LOGMAX = 200, POLL_MS = 1200, USB_VID = 0x3654;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ── DOM: rail button, view, preset sheet ─────────────────────────────────
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8" cy="14.5" r="1.6"/><circle cx="16" cy="14.5" r="1.6"/><path d="M7 9h10"/></svg>';
  const SCENE_C = ["--c-harmony", "--c-double", "--c-delay", "--c-reverb"];
  const VIEW = `
  <section class="view" id="v-tankg" hidden>
    <header class="tg-top">
      <div class="dev-switch tg-topsw" role="group" aria-label="Pedal"></div>
      <span class="tg-sp"></span>
      <div class="tg-tools" id="tg-tools">
      <button type="button" class="tg-chip" id="tg-tap" title="Tap the beat: sets the Tank-G's tempo"><b class="mono" id="tg-bpm">—</b><span id="tg-bpm-s">BPM</span></button>
      <button type="button" class="tg-chip" id="tg-tuner" aria-pressed="false" title="Turns the Tank-G's tuner on or off"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v10"/><circle cx="12" cy="17" r="3"/><path d="M5.5 7.5l2 2M18.5 7.5l-2 2"/></svg><span>Tuner</span></button>
      </div>
      <button type="button" class="tg-chip tg-icon" id="tg-gear" title="Settings" aria-label="Settings" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button>
    </header>

    <div class="tg-gate glass" id="tg-gate">
      <div class="tg-gate-ico" aria-hidden="true">${ICON}</div>
      <h2>Connect the Tank-G</h2>
      <p class="tg-gate-st" id="tg-gate-st">Choose USB or Bluetooth.</p>
      <div class="tg-ways">
        <div class="tg-way" id="tg-way-usb">
          <b>USB</b>
          <span>Computer or Android (Chrome), with a data cable. In the list, pick “Dispositivo Serial USB”.</span>
          <button type="button" class="btn primary" id="tg-connect">Connect by USB</button>
        </div>
        <div class="tg-way" id="tg-way-ble">
          <b>Bluetooth</b>
          <span>iPhone and iPad (in the Bluefy app), Android or computer. The pedal's Bluetooth light must be on: if it isn't, hold B+C for 3 s.</span>
          <button type="button" class="btn primary" id="tg-connect-ble">Connect by Bluetooth</button>
        </div>
      </div>
      <p class="tg-gate-note">Close the UltraRig Editor and the UltraRig app first: the pedal talks to one program at a time.</p>
      <div class="tg-gate-btns"><a class="btn" id="tg-try-sim" href="?tgsim">Try with a simulated Tank-G</a></div>
      <p class="tg-gate-no" id="tg-noserial" hidden>This browser can't reach the Tank-G. On iPhone and iPad, open this page in the Bluefy app (free on the App Store). On a computer or Android, use Chrome.</p>
    </div>

    <div class="tg-body" id="tg-body" hidden>
      <div class="tg-pairbar" id="tg-pairbar" hidden role="status">
        <span><b>Pairing needed.</b> Accept “Pair” when this device asks. No request? Hold B+C on the pedal for 3 s (a “P” shows), then tap Pair.</span>
        <button type="button" class="btn" id="tg-pair">Pair</button>
      </div>
      <div class="tg-preset glass">
        <button type="button" class="tg-arrow" data-pstep="-1" aria-label="Previous Tank-G preset"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
        <button type="button" class="tg-pname" id="tg-open-grid" title="Choose a Tank-G preset"><b class="mono" id="tg-p" translate="no">—</b><span id="tg-p-sub"></span><svg class="caret" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
        <button type="button" class="tg-arrow" data-pstep="1" aria-label="Next Tank-G preset"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>
      <div class="tg-blocks" id="tg-blocks" aria-label="Effect blocks"></div>
      <div class="tg-scenes" aria-label="Scenes">
        ${[0, 1, 2, 3].map(k => `<button type="button" class="tg-scene" data-scene="${k}" style="--sc:var(${SCENE_C[k]})"><span class="n mono">${k + 1}</span><span class="l">Scene ${k + 1}</span></button>`).join("")}
      </div>
    </div>
  </section>`;
  const SHEET = `
  <div class="picker" id="tg-grid" hidden role="dialog" aria-modal="true" aria-labelledby="tg-grid-t">
    <div class="picker-card glass tg-grid-card">
      <header><h2 id="tg-grid-t">Tank-G presets</h2><button class="icon-btn" id="tg-grid-x" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
      <div class="tg-grid" id="tg-grid-b" translate="no"></div>
    </div>
  </div>
  <div class="picker" id="tg-set" hidden role="dialog" aria-modal="true" aria-labelledby="tg-set-t">
    <div class="picker-card glass tg-set-card">
      <header><h2 id="tg-set-t">Settings</h2><button class="icon-btn" id="tg-set-x" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
      <section class="tg-set-sec">
        <span class="cap-lbl">Language</span>
        <div class="tg-seg3" translate="no"><button type="button" data-lang="pt" aria-pressed="false">Português</button><button type="button" data-lang="en" aria-pressed="false">English</button><button type="button" data-lang="es" aria-pressed="false">Español</button></div>
      </section>
      <section class="tg-set-sec">
        <span class="cap-lbl">Theme</span>
        <div class="tg-seg3"><button type="button" data-theme-set="auto" aria-pressed="false">Auto</button><button type="button" data-theme-set="dark" aria-pressed="false">Dark</button><button type="button" data-theme-set="light" aria-pressed="false">Light</button></div>
      </section>
      <section class="tg-set-sec">
        <button type="button" class="tg-switch" id="tg-wake" role="switch" aria-pressed="false"><span><b>Keep the screen on</b><small>So it doesn't go dark while you play</small></span><i aria-hidden="true"></i></button>
      </section>
      <section class="tg-set-sec">
        <button type="button" class="btn tg-reload" id="tg-reload">Reload the page</button>
      </section>
      <section class="tg-set-sec" id="tg-set-conn" hidden>
        <button type="button" class="btn tg-disc" id="tg-disc">Disconnect the Tank-G</button>
      </section>
    </div>
  </div>`;
  // Pedal switch (Play Studio ⇄ Tank-G) where the logo was. Both buttons carry data-view, so app.js's own setView()
  // does the switching; the Play button remembers the last Play page. body[data-dev] drives the CSS (tankg.css).
  const PLAY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 14v-4M8 18V6M12 15V9M16 20V4M20 14v-4"/></svg>';
  // Stand-alone site (UltraRig Remote, repo yagoaz376-sudo/ultrarig-remote): no Play Studio around it, so no pedal switch; a brand + EN/PT
  // toggle sit in its place. The page sets <body data-standalone> and holds just <main class="main">.
  function mountStandalone(main) {
    try { const th = localStorage.getItem("ps-theme"); if (th === "dark" || th === "light") document.documentElement.dataset.theme = th; } catch {}
    document.body.dataset.view = "tankg"; document.body.dataset.dev = "tankg";
    main.insertAdjacentHTML("beforeend", VIEW);
    $("#v-tankg").hidden = false;
    const top = $(".tg-topsw"); top.className = "tg-brand";
    top.removeAttribute("role"); top.removeAttribute("aria-label");
    top.innerHTML = `<span class="tg-brand-ic" aria-hidden="true">${ICON}</span><b translate="no">UltraRig Remote</b><i class="dev-dot tg" aria-hidden="true"></i>`;
    $("#tg-gate").insertAdjacentHTML("beforeend", `<p class="tg-gate-legal">A stage controller: presets, scenes, blocks on/off, tap tempo and tuner. It doesn&#39;t edit parameters or save presets (use the UltraRig app for that). Free, independent project for UltraRig (alpha 13.1 to 15), not made or endorsed by M-VAVE or the UltraRig author.</p>`);
    document.body.insertAdjacentHTML("beforeend", SHEET);
    if (SIM) $("#tg-try-sim").hidden = true;
    return true;
  }
  function mount() {
    const rail = $(".rail"), nav = $(".rail nav"), main = $(".main");
    if (document.body.hasAttribute("data-standalone") && main) return mountStandalone(main);
    if (!rail || !nav || !main) return false;
    let last = "palco"; try { last = localStorage.getItem("tg-lastplay") || "palco"; } catch {}
    const sw = document.createElement("div"); sw.className = "dev-switch"; sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "Pedal");
    const SWITCH = `<button type="button" class="dev-b" data-dev="play" data-view="${esc(last)}" aria-pressed="true" title="Play Studio"><span class="dev-ic">${PLAY_ICON}<i class="dev-dot" aria-hidden="true"></i></span><span translate="no">Play</span></button>`
      + `<button type="button" class="dev-b" data-dev="tankg" data-view="tankg" aria-pressed="false" title="Tank-G"><span class="dev-ic">${ICON}<i class="dev-dot tg" aria-hidden="true"></i></span><span translate="no">Tank-G</span></button>`;
    sw.innerHTML = SWITCH; rail.insertBefore(sw, nav);
    main.insertAdjacentHTML("beforeend", VIEW);
    $(".tg-topsw").innerHTML = SWITCH;
    document.body.insertAdjacentHTML("beforeend", SHEET);
    if (SIM) $("#tg-try-sim").hidden = true;
    const sync = () => {
      const v = document.body.dataset.view || "palco", dev = v === "tankg" ? "tankg" : "play";
      if (document.body.dataset.dev !== dev) document.body.dataset.dev = dev;
      if (dev === "play") for (const pb of $$('.dev-b[data-dev="play"]')) if (pb.dataset.view !== v) { pb.dataset.view = v; try { localStorage.setItem("tg-lastplay", v); } catch {} }
      for (const b of $$(".dev-b")) b.setAttribute("aria-pressed", String(b.dataset.dev === dev));
    };
    new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ["data-view"] });
    sync();
    return true;
  }

  // ── state ────────────────────────────────────────────────────────────────
  const S = { st: "off", fw: "", msg: "", preset: null, scenes: null, scene: -1, tuner: null, bpm: null, want: null, fx: null, fxBusy: new Set() };
  const LOG = [];                                           // kept in memory only: window.TankG.LOG
  // preset names: the pedal only says a name when a preset loads (PLOAD), so the ones seen are remembered here
  const NAMES_KEY = SIM ? "tg-sim-names" : "tg-names";
  let NAMES = {}; try { NAMES = JSON.parse(localStorage.getItem(NAMES_KEY)) || {}; } catch {}
  function keepName(n, reply) { const nm = P.ploadName(reply); if (nm == null || NAMES[n] === nm) return; NAMES[n] = nm; try { localStorage.setItem(NAMES_KEY, JSON.stringify(NAMES)); } catch {} }
  const stamp = () => { const d = new Date(); return d.toTimeString().slice(0, 8) + "." + String(d.getMilliseconds()).padStart(3, "0"); };
  function log(kind, text) { LOG.push(`${stamp()} ${kind} ${text}`); if (LOG.length > LOGMAX) LOG.splice(0, LOG.length - LOGMAX); }
  function toast(text, kind = "", ms = 2600) {
    const box = $("#toasts"); if (!box) return;
    const t = document.createElement("div"); t.className = "toast glass " + kind; t.textContent = text;
    box.appendChild(t); setTimeout(() => t.remove(), ms);
    while (box.children.length > 3) box.firstChild.remove();
  }

  // ── transport: USB serial (Web Serial), Bluetooth (Web Bluetooth, Nordic-UART style) or the simulator ──
  // Bluetooth GATT (from the UltraRig app's own description): service 6e400001-…, the app writes RX (…0002, write with
  // response), the pedal notifies TX (…0003); reading PAIR (…0004) starts the "Just Works" pairing. Without pairing the
  // pedal answers reads only, and a change comes back "ERR <cmd> pair". Writes go in 20-byte pieces (no MTU on the web).
  const NUS = "6e400001-b5a3-f393-e0a9-e50e24dcca9e", NUS_RX = "6e400002-b5a3-f393-e0a9-e50e24dcca9e",
    NUS_TX = "6e400003-b5a3-f393-e0a9-e50e24dcca9e", NUS_PAIR = "6e400004-b5a3-f393-e0a9-e50e24dcca9e";
  const HAS_USB = "serial" in navigator, HAS_BLE = !!(navigator.bluetooth && navigator.bluetooth.requestDevice);
  let bleDev = null, pairChar = null;
  const withTimeout = (p, ms, what) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(what + " timed out")), ms))]);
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
  // Steps are named so an error says where it stopped (iOS only gives a bare code, e.g. "2").
  // Pairing comes before the notifications: a pedal that wants an encrypted link may refuse the notify switch otherwise.
  async function openBle(dev) {
    bleDev = dev;
    if (!dev.__tg) { dev.__tg = true; dev.addEventListener("gattserverdisconnected", () => { if (port && port.ble === dev) lost("The Tank-G's Bluetooth link dropped"); }); }
    let step = "connect";
    try {
      let server;
      try { server = await withTimeout(dev.gatt.connect(), 15000, "Bluetooth connection"); }
      catch (e) { log("✕ ", "connect: " + (e && e.message || e) + " (trying once more)"); try { dev.gatt.disconnect(); } catch {} server = await withTimeout(dev.gatt.connect(), 15000, "Bluetooth connection"); }
      step = "service"; const svc = await server.getPrimaryService(NUS);
      step = "characteristics"; const rx = await svc.getCharacteristic(NUS_RX), tx = await svc.getCharacteristic(NUS_TX);
      step = "pairing";
      try { pairChar = await svc.getCharacteristic(NUS_PAIR); await withTimeout(pairChar.readValue(), 30000, "Pairing"); }
      catch (e) { log("✕ ", "pair read: " + (e && e.message || e)); }
      const dec = new TextDecoder();
      newQueue({ write: async line => {
        const bytes = enc.encode(line);
        for (let i = 0; i < bytes.length; i += 20) { const part = bytes.slice(i, i + 20); await (rx.writeValueWithResponse ? rx.writeValueWithResponse(part) : rx.writeValue(part)); }
      } });
      if (!tx.__tg) { tx.__tg = true; tx.addEventListener("characteristicvaluechanged", e => feed(dec.decode(e.target.value, { stream: true }))); }
      step = "notifications"; await tx.startNotifications();
      port = { ble: dev };
      return true;
    } catch (e) {
      try { dev.gatt.disconnect(); } catch {}
      const err = new Error(`${step}: ${e && e.message || e}`); err.name = e && e.name; throw err;
    }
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
    if (p.ble) { try { p.ble.gatt.disconnect(); } catch {} return; }
    try { if (reader) await reader.cancel(); } catch {}
    try { if (writer) writer.releaseLock(); } catch {}
    writer = null;
    try { await p.close(); } catch {}
  }
  const rawSend = (line, opts) => queue ? queue.send(line, opts) : Promise.resolve({ ok: false, err: "not connected", line });
  // "ERR <cmd> pair" = the Bluetooth link isn't encrypted yet. Reading PAIR again asks for (or resumes) the pairing;
  // then the command goes once more. Only if it still fails does the user get the "hold B+C" advice.
  let pairing = false;
  // "ERR <cmd> pair": the link isn't encrypted yet. The pairing was asked for once, on connect; asking again by
  // itself made iOS show two requests that undo each other. So: a bar says "accept the pairing", its Pair button asks
  // again only on a tap, and a harmless probe (the tuner set to the state it already has) notices when it works.
  async function send(line, opts) {
    const r = await rawSend(line, opts);
    if (r.pair) needPair();
    else if (r.ok && S.needPair && !/^(PING|LVL|SNAPS|FXS|TUNER|BPM)$/.test(line)) { S.needPair = false; paint(); }
    return r;
  }
  let probeT = 0;
  function needPair() {
    if (!S.needPair) { S.needPair = true; paint(); }
    clearTimeout(probeT); probeT = setTimeout(probePair, 3000);
  }
  async function probePair() {
    if (!S.needPair || S.st !== "on" || !S.tuner) return;
    const { on, mute, ref } = S.tuner;
    const r = await rawSend(`TUNER ${on ? 1 : 0} ${mute} ${ref}`, { quiet: true });
    if (r.ok) { S.needPair = false; paint(); toast("Paired: the Tank-G takes commands now"); }
    else if (r.pair) needPair();
    else { S.needPair = false; paint(); }   // another error: pairing is not what blocks it
  }
  async function pairAgain() {
    if (!pairChar) return toast("Connect by Bluetooth first", "warn");
    pairing = true; paint();
    try { await withTimeout(pairChar.readValue(), 30000, "Pairing"); } catch (e) { log("✕ ", "pair read: " + (e && e.message || e)); }
    pairing = false; paint(); probePair();
  }

  // ── connect / reconnect ───────────────────────────────────────────────────
  function setSt(st, msg) { S.st = st; if (msg != null) S.msg = msg; paint(); }
  let LINK = "usb"; try { LINK = localStorage.getItem("tg-link") === "ble" ? "ble" : "usb"; } catch {}
  async function connect(pick, kind) {
    clearTimeout(retryT); wantOpen = true;
    if (port) return;
    if (kind) { LINK = kind; try { localStorage.setItem("tg-link", kind); } catch {} }
    setSt("connecting", "Connecting…");
    try {
      if (SIM) await openSim();
      else if (LINK === "ble") {
        if (!HAS_BLE) return setSt("off", "");
        let d = pick ? null : bleDev;
        if (!d && !pick && navigator.bluetooth.getDevices) { try { d = (await navigator.bluetooth.getDevices()).find(x => /^UltraRig/i.test(x.name || "")) || null; } catch {} }
        if (!d && pick) d = await navigator.bluetooth.requestDevice({ filters: [{ namePrefix: "UltraRig" }], optionalServices: [NUS] });
        if (!d) return setSt("off", "Turn the Tank-G on, then press Connect by Bluetooth.");
        await openBle(d);
      } else {
        if (!HAS_USB) return setSt("off", "");
        let p = (await navigator.serial.getPorts()).find(x => (x.getInfo().usbVendorId || 0) === USB_VID) || null;
        if (!p && pick) p = await navigator.serial.requestPort({ filters: [{ usbVendorId: USB_VID }] });
        if (!p) return setSt("off", "Plug the pedal into this computer, then press Connect.");
        await openSerial(p);
      }
    } catch (e) {
      port = null;
      const m = String(e && e.message || e);
      if (/No port selected|NotFoundError|cancel/i.test(m + (e && e.name))) return setSt("off", LINK === "ble" ? "No pedal chosen. Press Connect by Bluetooth and pick “UltraRig”. Not in the list? Hold B+C on the pedal for 3 s." : "No port chosen. Press Connect by USB and pick “Dispositivo Serial USB”.");
      log("✕ ", "open: " + m);
      if (LINK === "ble") {
        setSt("off", "Couldn't connect by Bluetooth: " + m);
        if (/^connect:/.test(m) && !pick) { bleDev = null; wantOpen = false; return; }   // stale: wait for a tap on Connect
        return retry();
      }
      const busy = /access|denied|in use|Failed to open/i.test(m);
      setSt("off", busy ? "The port is busy: close the UltraRig Editor (and the UltraRig web page), then it reconnects by itself." : "Couldn't open the port: " + m);
      return retry();
    }
    retryN = 0;
    // the first command right after opening often gets no reply (seen on the real pedal): a throwaway PING first
    await send("PING", { quiet: true });
    const r = await send("PING");
    if (!r.ok) { log("✕ ", "no answer to PING"); await closePort(); setSt("off", LINK === "ble" ? "Connected, but the Tank-G didn't answer by Bluetooth." : "The port opened but the Tank-G didn't answer. Is it the right port?"); return retry(); }
    S.fw = (r.reply || "").replace(/^PONG\s*/, "");
    setSt("on", "");
    toast("Tank-G connected");
    await refresh(true);
    if (port && port.ble) { S.needPair = true; probePair(); }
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
  if (HAS_USB) {
    navigator.serial.addEventListener("connect", () => { if (wantOpen && !port && LINK === "usb") { retryN = 0; connect(false); } });
    navigator.serial.addEventListener("disconnect", e => { if (port && e.target === port) lost("The Tank-G was unplugged"); });
  }

  // ── reading the pedal's state (quietly, when nothing else is waiting) ────
  async function refresh(all, fxs = true) {
    const a = await send("SNAPS", { quiet: true }); if (a.ok) { const s = P.parseSnaps(a.reply); if (s) { S.scenes = s.saved; S.scene = s.current; } }
    const b = await send("LVL", { quiet: true }); if (b.ok) { const l = P.parseLvl(b.reply); if (l && l.preset != null && S.want == null) S.preset = l.preset; }
    if (all) {
      const c = await send("TUNER", { quiet: true }); if (c.ok) S.tuner = P.parseTuner(c.reply);
      const d = await send("BPM", { quiet: true }); const m = d.ok && /^BPM\s+([\d.]+)/.exec(d.reply); if (m && S.bpm == null) S.bpm = +m[1];   // bare BPM = read
    }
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

  // ── actions (only on a tap: nothing is ever written by itself; nothing is saved on the pedal) ───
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
    const base = S.want != null ? S.want : S.preset != null && S.preset >= 0 ? S.preset : d > 0 ? -1 : 0;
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
    if (bpm == null) {
      if (S.bpm) return pulse(true);
      const tb = $("#tg-tap"); tb.classList.remove("flash"); void tb.offsetWidth; tb.classList.add("flash"); return;
    }
    S.bpm = bpm; paint(); pulse(true);                       // the blink starts on the finger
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

  // ── painting ──────────────────────────────────────────────────────────────
  // Effect family from the block's name, like the LED colours of real pedals (tankg.css: [data-cat]).
  // Unknown names fall back to "fx". The family caption is a proper name too (not translated).
  const CATS = [
    ["amp", "Amp", /^capture$/i],                        // alpha 15: a capture inside a stereo branch stays a tile
    ["dyn", "Dynamics", /comp|gate|boost|eq|vol|limit|sustain/i],
    ["drive", "Drive", /ts9|ts808|tube|klon|fuzz|drive|od\b|overdrive|dist|muff|rat\b|blues|screamer|bd2|sd1|centaur|crunch|ds1/i],
    ["mod", "Mod", /chorus|phaser|flang|trem|vibe|uni|rotary|leslie|mod|ensemble/i],
    ["pitch", "Pitch", /wah|pitch|whammy|octa|harm|env|filter|synth/i],
    ["delay", "Delay", /delay|echo|tape|dly|vintage|analog/i],
    ["verb", "Reverb", /plate|hall|room|spring|verb|shimmer|ambien|church|cave|cloud|drip/i],
  ];
  const catOf = name => CATS.find(c => c[2].test(name)) || ["fx", "FX"];
  function blockTile(b, inSplit) {
    const [cat, label] = catOf(b.name);
    return `<button type="button" class="tg-fx" data-cat="${cat}" data-fx="${b.id}" aria-pressed="${b.on}"${S.fxBusy.has(b.id) ? ' data-busy="1"' : ""}>`
      + (inSplit && b.lane ? `<em class="tg-lane" translate="no">${"AB"[b.lane - 1] || b.lane}</em>` : "")
      + `<span class="tg-st"><small translate="no">${b.on ? "On" : "Off"}</small><i aria-hidden="true"></i></span>`
      + `<span class="tg-nm"><b translate="no">${esc(b.name)}</b><u translate="no">${label}</u></span></button>`;
  }
  // Every tile has the same size whatever the split before/after the amp: both rows share one column count
  // (at least 3; at most 3 on a phone, 6 elsewhere) and a row with more blocks wraps and gets more height.
  const PHONE = matchMedia("(max-width: 700px)");
  // A stereo split (blocks sharing a group g ≥ 0, on lanes 1 and 2) is framed together, one lane per row:
  // lane A on top, lane B below, each lane's blocks in series left to right (the user's layout, 2026-11-30).
  function blockGroup(list, title, cols) {
    const items = [];                                       // {span, html}
    for (let i = 0; i < list.length;) {
      const b = list[i];
      if (b.group < 0) { items.push({ span: 1, html: blockTile(b, false) }); i++; continue; }
      const run = []; while (i < list.length && list[i].group === b.group) run.push(list[i++]);
      const lanes = [...new Set(run.map(x => x.lane))].sort((x, y) => x - y);
      const per = lanes.map(l => run.filter(x => x.lane === l));
      const k = Math.min(cols, Math.max(...per.map(p => p.length)));
      const cells = per.map((p, r) => p.map((x, c) => `<div class="tg-lcell" data-lane="${r}" style="grid-row:${r + 1};grid-column:${Math.min(c, k - 1) + 1}">${blockTile(x, true)}</div>`).join("")).join("");
      items.push({ span: k, html: `<div class="tg-split" style="grid-column:span ${k};--k:${k};--r:${lanes.length}"><span class="tg-split-l">Stereo</span>${cells}</div>` });
    }
    let col = 0, rows = 1;
    for (const it of items) { if (col + it.span > cols) { col = 0; rows++; } col += it.span; }
    return list.length ? `<div class="tg-bgroup" style="flex-grow:${rows}"><span class="cap-lbl">${title}</span><div class="tg-btiles" style="--cols:${cols}">${items.map(it => it.html).join("")}</div></div>` : "";
  }

  // ── signal chain, drawn as one SVG over the blocks from their real positions (redrawn on every resize) ──
  // Same row: a line from one block's right edge to the next one's left edge; into / out of a stereo frame it forks
  // to (and joins from) each lane with soft curves. Row wrap: down from the block, along the gap, down into the next
  // one, with rounded corners. Inside a frame, each lane's blocks are linked in series.
  const SVGNS = "http://www.w3.org/2000/svg";
  function drawChain() {
    const box = $("#tg-blocks"); if (!box || !box.offsetParent) return;
    let svg = box.querySelector(":scope > svg.tg-chain");
    if (!svg) { svg = document.createElementNS(SVGNS, "svg"); svg.setAttribute("class", "tg-chain"); svg.setAttribute("aria-hidden", "true"); box.appendChild(svg); }
    const R = box.getBoundingClientRect();
    svg.setAttribute("width", R.width); svg.setAttribute("height", R.height); svg.setAttribute("viewBox", `0 0 ${R.width} ${R.height}`);
    const rc = el => { const r = el.getBoundingClientRect(); const x = r.left - R.left, y = r.top - R.top; return { l: x, r: x + r.width, t: y, b: y + r.height, cx: x + r.width / 2, cy: y + r.height / 2 }; };
    const f = n => Math.round(n * 10) / 10;
    const line = (x1, y1, x2, y2) => {
      if (Math.abs(y1 - y2) < 1) return `M${f(x1)} ${f(y1)}H${f(x2)}`;
      const m = (x1 + x2) / 2; return `M${f(x1)} ${f(y1)}C${f(m)} ${f(y1)} ${f(m)} ${f(y2)} ${f(x2)} ${f(y2)}`;
    };
    const wrap = (ax, ay, bx, by) => {
      const gy = (ay + by) / 2, r = Math.max(0, Math.min(10, Math.abs(ax - bx) / 2, (by - ay) / 2));
      if (Math.abs(ax - bx) < 1) return `M${f(ax)} ${f(ay)}V${f(by)}`;
      const dir = bx < ax ? -1 : 1;
      return `M${f(ax)} ${f(ay)}V${f(gy - r)}Q${f(ax)} ${f(gy)} ${f(ax + dir * r)} ${f(gy)}H${f(bx - dir * r)}Q${f(bx)} ${f(gy)} ${f(bx)} ${f(gy + r)}V${f(by)}`;
    };
    const d = [], dots = [];
    for (const grid of box.querySelectorAll(".tg-btiles")) {
      const nodes = [...grid.children].map(el => {
        if (!el.classList.contains("tg-split")) return { el, lanes: [[el]] };
        const by = {}; for (const c of el.querySelectorAll(".tg-lcell")) (by[c.dataset.lane] = by[c.dataset.lane] || []).push(c);
        return { el, split: true, lanes: Object.keys(by).sort().map(k => by[k]) };
      });
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i], b = nodes[i + 1];
        if (a.split) for (const lane of a.lanes) for (let j = 0; j < lane.length - 1; j++) { const p = rc(lane[j]), q = rc(lane[j + 1]); d.push(line(p.r, p.cy, q.l, q.cy)); }
        if (!b) continue;
        const ra = rc(a.el), rb = rc(b.el);
        if (rb.t >= ra.b - 2) {                              // b starts a new row
          const bx = b.split ? rc(b.lanes[0][0]).cx : rb.cx;
          d.push(wrap(ra.cx, ra.b, bx, rb.t));
          continue;
        }
        const outs = a.lanes.map(l => rc(l[l.length - 1])), ins = b.lanes.map(l => rc(l[0]));
        if (outs.length === 1 && ins.length === 1) { d.push(line(outs[0].r, outs[0].cy, ins[0].l, ins[0].cy)); continue; }
        // fork / join through the middle of the gap
        const mx = (ra.r + rb.l) / 2, my = (Math.min(...outs.map(o => o.cy)) + Math.max(...outs.map(o => o.cy))) / 2;
        const ny = (Math.min(...ins.map(o => o.cy)) + Math.max(...ins.map(o => o.cy))) / 2;
        for (const o of outs) d.push(line(o.r, o.cy, mx, outs.length > 1 ? my : o.cy));
        for (const n of ins) d.push(line(mx, ins.length > 1 ? ny : my, n.l, n.cy));
        if (Math.abs(my - ny) >= 1) d.push(`M${f(mx)} ${f(my)}V${f(ny)}`);
        dots.push([mx, ins.length > 1 ? ny : my]);
      }
    }
    svg.innerHTML = `<path d="${d.join("")}"/>` + dots.map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="3"/>`).join("");
  }
  let chainRO = null;
  function watchChain() {
    if (chainRO || !window.ResizeObserver) return;
    chainRO = new ResizeObserver(() => requestAnimationFrame(drawChain)); chainRO.observe($("#tg-blocks"));
  }

  function paintBlocks() {
    const fx = S.fx, box = $("#tg-blocks");
    const sig = fx ? JSON.stringify(fx.blocks) + [...S.fxBusy] + PHONE.matches : "";
    if (box.dataset.sig === sig) return;
    box.dataset.sig = sig;
    if (!fx) { box.innerHTML = '<p class="tg-none">…</p>'; return; }
    if (!fx.blocks.length) { box.innerHTML = '<p class="tg-none">No blocks on this preset</p>'; return; }
    // alpha 15: the capture is a block. Outside a split it marks where the amp is (and isn't a tile: switching it
    // off would mute the amp); before alpha 15, P = before the amp and Q = after it.
    const ai = fx.blocks.findIndex(b => b.amp && b.group < 0), fxb = fx.blocks.filter((b, i) => i !== ai);
    const pre = ai >= 0 ? fx.blocks.slice(0, ai) : fxb.filter(b => b.slot[0] === "P"), post = ai >= 0 ? fx.blocks.slice(ai + 1) : fxb.filter(b => b.slot[0] !== "P");
    if (!pre.length && !post.length) { box.innerHTML = '<p class="tg-none">No blocks on this preset</p>'; return; }
    const cols = Math.min(PHONE.matches ? 3 : 6, Math.max(3, pre.length, post.length));
    box.innerHTML = blockGroup(pre, "Before the amp", cols) + blockGroup(post, "After the amp", cols);
    watchChain(); requestAnimationFrame(drawChain);
  }
  function paint() {
    const on = S.st === "on";
    $("#tg-gate").hidden = on; $("#tg-body").hidden = !on;
    $("#tg-tools").hidden = !on;
    for (const d of $$(".dev-dot.tg")) d.dataset.st = S.st;
    $("#tg-way-usb").hidden = !HAS_USB && !SIM; $("#tg-way-ble").hidden = !HAS_BLE && !SIM;
    $("#tg-noserial").hidden = SIM || HAS_USB || HAS_BLE;
    $("#tg-gate-st").textContent = S.msg || "Choose USB or Bluetooth.";
    $("#tg-connect").disabled = $("#tg-connect-ble").disabled = S.st === "connecting";
    if (!on) return;
    const shown = S.want != null ? S.want : S.preset;
    $("#tg-p").textContent = shown == null || shown < 0 ? "—" : P.presetLabel(shown);
    const nm = shown != null && shown >= 0 ? NAMES[shown] : null;
    const sub = $("#tg-p-sub");
    sub.textContent = S.want != null ? "loading…" : shown === -1 ? "no preset loaded" : nm || (shown != null ? `bank ${Math.floor(shown / 4) + 1}` : "");
    sub.classList.toggle("faint", !nm || S.want != null);
    sub.setAttribute("translate", nm && S.want == null ? "no" : "yes");
    for (const b of $$(".tg-scene")) {
      const k = +b.dataset.scene, saved = S.scenes ? S.scenes[k] : null;
      b.setAttribute("aria-pressed", String(k === S.scene)); b.classList.toggle("empty", saved === false);
      b.title = saved === false ? "Empty on this preset" : "";
    }
    $("#tg-bpm").textContent = S.bpm == null ? "—" : String(S.bpm);
    pulse(false);
    $("#tg-bpm-s").textContent = "BPM";
    $("#tg-tuner").setAttribute("aria-pressed", String(!!(S.tuner && S.tuner.on)));
    $("#tg-pairbar").hidden = !(S.needPair && port && port.ble);
    $("#tg-pair").disabled = !!pairing; $("#tg-pair").textContent = pairing ? "Pairing…" : "Pair";
    paintBlocks();
    if (!$("#tg-grid").hidden) paintGrid();
  }
  // the BPM button blinks on the beat: a CSS animation one beat long, restarted when the tempo changes or on a tap
  function pulse(restart) {
    const tb = $("#tg-tap"), beat = S.bpm ? (60 / S.bpm).toFixed(4) + "s" : "";
    if (!beat) { tb.classList.remove("pulse"); tb.style.removeProperty("--beat"); return; }
    if (tb.style.getPropertyValue("--beat") === beat && !restart && tb.classList.contains("pulse")) return;
    tb.style.setProperty("--beat", beat);
    tb.classList.remove("pulse"); void tb.offsetWidth; tb.classList.add("pulse");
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
  // theme: auto (the device's), dark or light; same key as the rest of Play Studio
  function setTheme(v) {
    const r = document.documentElement;
    if (v === "auto") delete r.dataset.theme; else r.dataset.theme = v;
    try { v === "auto" ? localStorage.removeItem("ps-theme") : localStorage.setItem("ps-theme", v); } catch {}
    paintSettings();
  }
  function paintSettings() {
    const th = document.documentElement.dataset.theme || "auto";
    for (const b of $$("[data-theme-set]")) b.setAttribute("aria-pressed", String(b.dataset.themeSet === th));
    for (const b of $$("#tg-set [data-lang]")) b.setAttribute("aria-pressed", String(window.PSI18N && b.dataset.lang === window.PSI18N.lang));
    $("#tg-set-conn").hidden = S.st !== "on";
    paintWake();
  }
  function openSettings() { paintSettings(); $("#tg-set").hidden = false; }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !wake) { let w = "0"; try { w = localStorage.getItem("tg-wake"); } catch {} if (w === "1") setWake(true); } });

  function wire() {
    $("#v-tankg").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.id === "tg-connect") return connect(true, "usb");
      if (b.id === "tg-connect-ble") return connect(true, "ble");
      if (b.id === "tg-gear") return openSettings();
      if (b.id === "tg-pair") return pairAgain();
      if (b.dataset.scene != null) return scene(+b.dataset.scene);
      if (b.dataset.fx != null) return block(+b.dataset.fx);
      if (b.dataset.pstep) return stepPreset(+b.dataset.pstep);
      if (b.id === "tg-open-grid") { paintGrid(); $("#tg-grid").hidden = false; return; }
      if (b.id === "tg-tuner") return tuner();
    });
    // TAP on pointerdown: a click waits for the finger to lift, which drags the beat late
    $("#tg-tap").addEventListener("pointerdown", e => { e.preventDefault(); tap(); });
    $("#tg-set").addEventListener("click", e => {
      if (e.target.id === "tg-set" || e.target.closest("#tg-set-x")) { $("#tg-set").hidden = true; return; }
      const b = e.target.closest("button"); if (!b) return;
      if (b.id === "tg-wake") return setWake(!wake);
      if (b.dataset.themeSet) return setTheme(b.dataset.themeSet);
      if (b.id === "tg-disc") { $("#tg-set").hidden = true; return disconnect(); }
      if (b.id === "tg-reload") { closePort().finally(() => location.reload()); return; }
    });
    $("#tg-grid").addEventListener("click", e => {
      if (e.target.id === "tg-grid" || e.target.closest("#tg-grid-x")) { $("#tg-grid").hidden = true; return; }
      const c = e.target.closest("[data-tgp]"); if (!c) return;
      $("#tg-grid").hidden = true; loadPreset(+c.dataset.tgp);
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") { $("#tg-grid").hidden = true; $("#tg-set").hidden = true; }
      // on this tab, ← → step the Tank-G preset (app.js leaves a key that is already handled alone), 1-4 = scenes
      if (document.body.dataset.view !== "tankg" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
      if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && $("#tg-grid").hidden) { e.preventDefault(); stepPreset(e.key === "ArrowRight" ? 1 : -1); }
      else if (/^[1-4]$/.test(e.key)) { e.preventDefault(); scene(+e.key - 1); }
    });
  }

  if (!mount()) return;
  wire(); paint();
  // the Tank-G mode has no language toggle: a device that never chose follows its own language (pt → PT)
  try { if (!localStorage.getItem("ps-lang") && /^pt/i.test(navigator.language || "") && window.PSI18N) window.PSI18N.set("pt"); } catch {}
  // ?lang=pt / ?lang=en in the address picks the language (handy for shared links)
  { const l = new URLSearchParams(location.search).get("lang"); if ((l === "pt" || l === "en" || l === "es") && window.PSI18N) window.PSI18N.set(l); }
  function placeTools() {
    const tools = $("#tg-tools");
    if (PHONE.matches) $("#tg-body").insertBefore(tools, $(".tg-scenes")); else $(".tg-top").insertBefore(tools, $("#tg-gear"));
  }
  placeTools();
  PHONE.addEventListener("change", () => { placeTools(); paint(); });
  window.TankG = { S, LOG, send, connect, disconnect, get queue() { return queue; } };   // debug hook
  // reconnect by itself: a port the user already chose (or the sim) opens without asking again
  if (SIM) connect(false);
  else if (LINK === "ble" && HAS_BLE && navigator.bluetooth.getDevices) navigator.bluetooth.getDevices().then(ds => { if (ds.some(d => /^UltraRig/i.test(d.name || ""))) connect(false); }).catch(() => {});
  else if (LINK === "usb" && HAS_USB) navigator.serial.getPorts().then(ps => { if (ps.some(p => (p.getInfo().usbVendorId || 0) === USB_VID)) connect(false); });
})();
