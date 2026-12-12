// ICE BOX front end: ice desktop, windows, Start menu, Frosty and phase-1 guides.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const narrow = () => window.matchMedia("(max-width: 640px)").matches;

  // House-specific names and links come from the server's config.json (/api/config).
  let C = { contact_name: "your contact", user_name: "", router_name: "the internet box (your router)",
            library_url: "", movies_url: "", quick_messages: ["I'm OK", "I need help"], demo: false };
  let S = null;          // latest /api/state
  let lastLevel = null;
  let lastInternet = null;
  const wins = new Map(); // app id -> window element
  let z = 20;

  // ---------------- Apps on the desktop ----------------
  let APPS = [];
  function buildApps() {
    APPS = [
      { id: "power", label: "Power", icon: "power", open: () => openStatusApp("power") },
      { id: "internet", label: "Internet", icon: "internet", open: () => openStatusApp("internet") },
      { id: "lights", label: "Lights", icon: "lights", open: openLights },
      { id: "message", label: `Message ${C.contact_name}`, icon: "message", open: openMessage },
      C.library_url && { id: "library", label: "Library", icon: "library", open: () => openFrame("library", "Library", "library", C.library_url) },
      C.movies_url && { id: "movies", label: "Movies", icon: "movies", open: () => openFrame("movies", "Movies", "movies", C.movies_url) },
      { id: "help", label: "Help me", icon: "help", open: () => openGuide(S && S.ice ? "internet" : "menu") },
    ].filter(Boolean);
  }
  // In ICE mode the emergency things come first and fun things fade back.
  const ICE_ORDER = ["help", "message", "internet", "power", "lights", "library", "movies"];

  function renderIcons() {
    const box = $("#icons");
    const order = S && S.ice ? ICE_ORDER : APPS.map((a) => a.id);
    box.innerHTML = "";
    for (const id of order) {
      const a = APPS.find((x) => x.id === id);
      if (!a) continue;
      const b = document.createElement("button");
      b.className = "icon";
      if (S && S.ice && id === "movies") b.classList.add("dim");
      if (S && S.ice && id === "help") b.classList.add("urgent");
      b.innerHTML = ICONS[a.icon] + `<span>${esc(a.label)}</span>`;
      b.addEventListener("click", a.open);
      box.appendChild(b);
    }
  }

  // ---------------- Window manager ----------------
  function openWindow(id, title, icon, html, opts = {}) {
    let w = wins.get(id);
    if (!w) {
      w = document.createElement("div");
      w.className = "window raised" + (opts.frame ? " frame" : "");
      w.innerHTML = `<div class="titlebar">${ICONS[icon] || ""}<span class="t"></span>
        <button class="btn x" aria-label="Close">×</button></div><div class="content"></div><div class="actions"></div>`;
      $(".x", w).addEventListener("click", () => closeWindow(id));
      w.addEventListener("pointerdown", () => focusWindow(w));
      dragByTitle(w);
      document.body.appendChild(w);
      wins.set(id, w);
      const W = Math.min(opts.width || 460, window.innerWidth - 16);
      w.style.width = W + "px";
      if (opts.height) w.style.height = Math.min(opts.height, window.innerHeight - 60) + "px";
      const n = wins.size - 1;
      w.style.left = Math.max(8, (window.innerWidth - W) / 2 - 60 + n * 22) + "px";
      w.style.top = Math.max(6, 14 + n * 18) + "px";
    }
    $(".t", w).textContent = title;
    $(".content", w).innerHTML = html;
    $(".actions", w).innerHTML = "";
    (opts.actions || []).forEach(([label, fn, primary]) => {
      const b = document.createElement("button");
      b.className = "btn" + (primary ? " primary" : "");
      b.textContent = label;
      b.addEventListener("click", fn);
      $(".actions", w).appendChild(b);
    });
    $(".actions", w).style.display = (opts.actions || []).length ? "" : "none";
    $("#bubble").hidden = true; // Frosty steps back while a window is open
    focusWindow(w);
    renderTasks();
    return w;
  }
  function closeWindow(id) {
    const w = wins.get(id);
    if (w) { w.remove(); wins.delete(id); renderTasks(); }
  }
  function focusWindow(w) {
    wins.forEach((x) => x.classList.add("inactive"));
    w.classList.remove("inactive");
    w.style.zIndex = ++z;
  }
  function dragByTitle(w) {
    const bar = $(".titlebar", w);
    bar.addEventListener("pointerdown", (e) => {
      if (narrow() || e.target.closest("button")) return;
      const sx = e.clientX - w.offsetLeft, sy = e.clientY - w.offsetTop;
      const move = (ev) => {
        w.style.left = Math.min(Math.max(-w.offsetWidth + 80, ev.clientX - sx), window.innerWidth - 80) + "px";
        w.style.top = Math.min(Math.max(0, ev.clientY - sy), window.innerHeight - 80) + "px";
      };
      const up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); };
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
    });
  }
  function renderTasks() {
    const t = $("#tasks");
    t.innerHTML = "";
    wins.forEach((w, id) => {
      const b = document.createElement("button");
      b.className = "btn" + (w.classList.contains("inactive") ? "" : " pressed");
      b.textContent = $(".t", w).textContent;
      b.addEventListener("click", () => focusWindow(w) || renderTasks());
      t.appendChild(b);
    });
  }

  // ---------------- Status gadget + tray ----------------
  function renderGadget() {
    const g = $("#gadget .body");
    if (!S) { g.innerHTML = `<div class="headline">Checking the house…</div>`; return; }
    const ppl = (S.people || []).map((p) => `${esc(p.name)} ${p.home ? "is home" : "is away"}`).join(" · ");
    const wx = S.weather ? `${esc(S.weather.text)} ${esc(S.weather.temp)}` : "";
    g.innerHTML = `
      <div class="headline sunken"><span class="dot ${S.level}"></span>${esc(S.headline)}</div>
      <ul class="cardlist">${S.cards.map((c) => `<li><span class="dot ${c.level}"></span>${esc(c.line)}</li>`).join("")}</ul>
      <div class="meta"><span>${ppl}</span><span>${wx}</span></div>`;
    $("#traytext").textContent = S.level === "ok" ? "All OK" : S.level === "watch" ? "Check" : "ICE MODE";
    $("#traydot").className = "dot " + S.level;
    $("#icebadge").textContent = S.drill ? "DRILL" : "ICE";
    document.body.classList.toggle("ice", !!S.ice);
  }
  function tickClock() {
    $("#clock").textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  // ---------------- Frosty ----------------
  let bubbleTimer = null;
  function frosty(mood, text, acts = [], stay = false) {
    const f = $("#frosty");
    f.innerHTML = frostySVG(mood);
    f.className = mood === "alert" ? "alert" : "wave";
    setTimeout(() => (f.className = ""), 2000);
    const b = $("#bubble");
    b.innerHTML = `<div class="who">Frosty</div><div>${esc(text)}</div><div class="acts"></div>`;
    acts.forEach(([label, fn]) => {
      const btn = document.createElement("button");
      btn.className = "btn";
      btn.textContent = label;
      btn.addEventListener("click", (e) => { e.stopPropagation(); fn(); });
      $(".acts", b).appendChild(btn);
    });
    const ok = document.createElement("button");
    ok.className = "btn";
    ok.textContent = acts.length ? "Not now" : "OK";
    ok.addEventListener("click", (e) => { e.stopPropagation(); b.hidden = true; });
    $(".acts", b).appendChild(ok);
    b.hidden = false;
    clearTimeout(bubbleTimer);
    if (!stay) bubbleTimer = setTimeout(() => (b.hidden = true), 25000);
  }
  function frostyFromState() {
    if (!S) return;
    const f = S.frosty;
    const acts = [];
    if (f.action === "help") acts.push(["Help me", () => openGuide("internet")]);
    if (f.action === "message") acts.push([`Message ${C.contact_name}`, openMessage]);
    frosty(f.mood, f.text, acts, f.mood !== "happy");
  }
  function frostyMenu() {
    frosty("happy", "What can I help with?", [
      ["Something's not working", () => openGuide("menu")],
      [`Message ${C.contact_name}`, openMessage],
      ["Are we OK?", () => openStatusApp("all")],
    ], true);
  }

  // ---------------- Status windows ----------------
  function card(key) { return S && S.cards.find((c) => c.key === key); }
  function statusBox(c) {
    return `<div class="statusbox sunken"><span class="dot ${c.level}"></span>
      <div><b>${esc(c.line)}</b><br>${esc(c.detail)}</div></div>`;
  }
  function openStatusApp(which) {
    if (!S) return;
    if (which === "all") {
      return openWindow("status", "Are we OK?", "info",
        `<h2><span class="dot ${S.level}"></span>${esc(S.headline)}</h2>` + S.cards.map(statusBox).join(""),
        { width: 520, actions: [["Close", () => closeWindow("status"), true]] });
    }
    const c = card(which);
    let extra = "";
    if (which === "internet") {
      extra = `<p><b>These still work without the internet:</b></p>
        <ul class="plain">${C.movies_url ? "<li>Movies (the <b>Movies</b> icon)</li>" : ""}
        ${C.library_url ? "<li>The <b>Library</b>: Wikipedia, first aid, how-to guides</li>" : ""}
        <li>This screen and the home Wi-Fi</li><li>Every wall switch and anything with a plug</li></ul>`;
    }
    if (which === "power") {
      extra = `<p><b>Coming soon:</b> once the battery backup and solar generator are connected, this window shows how many hours of power are left, and a button to make it last longer.</p>`;
    }
    openWindow(which, c.title, which, statusBox(c) + extra, {
      width: 470,
      actions: which === "internet" && c.level !== "ok"
        ? [["Walk me through it", () => openGuide("internet"), true], ["Close", () => closeWindow(which)]]
        : [["OK", () => closeWindow(which), true]],
    });
  }

  // ---------------- Lights ----------------
  function openLights() {
    if (!S) return;
    const home = card("home");
    const rows = S.lights.map((l) => `
      <div class="lightrow"><span class="name">${ICONS.lights}${esc(l.name)}</span>
      <button class="btn ${l.on ? "on" : ""}" data-key="${esc(l.key)}" data-on="${l.on}" ${l.available ? "" : "disabled"}>
        ${l.available ? (l.on ? "On" : "Off") : "Unavailable"}</button></div>`).join("");
    const w = openWindow("lights", "Lights", "lights",
      `${home.level !== "ok" || S.ice ? statusBox(home) : ""}${rows}
       <p style="font-size:13px;color:#3b6573;margin-top:8px">Tap a button to switch it. The wall switches always work too.</p>`,
      { width: 420, actions: [["Close", () => closeWindow("lights"), true]] });
    w.querySelectorAll("[data-key]").forEach((b) => b.addEventListener("click", async () => {
      b.disabled = true;
      b.textContent = "…";
      const on = b.dataset.on !== "true";
      const r = await post("/api/lights", { group: b.dataset.key, on });
      if (!r.ok) frosty("think", "Hmm, that light didn't answer. The smart bulbs need the internet, so try the wall switch.");
      setTimeout(async () => { await refresh(); if (wins.has("lights")) openLights(); }, 1500);
    }));
  }

  // ---------------- Message <contact> ----------------
  function openMessage() {
    const who = C.contact_name;
    const log = (S && S.messages || []).slice().reverse().map((m) =>
      `<div>${esc(m.at)}: ${esc(m.text)} ${m.delivered ? "✓ sent" : "✗ not delivered"}</div>`).join("");
    const offline = S && (S.ice && !S.drill);
    const w = openWindow("message", `Message ${who}`, "message", `
      ${offline ? `<div class="statusbox sunken"><span class="dot watch"></span><div>The internet is down, so this may not reach ${esc(who)}'s phone until it's back.
        It's saved here either way.</div></div>` : ""}
      <div class="quick">${C.quick_messages.map((q) => `<button class="btn" data-q="${esc(q)}">${esc(q)}</button>`).join("")}</div>
      <textarea class="msg sunken" placeholder="Or type your own message…" maxlength="500"></textarea>
      <div class="msglog">${log}</div>`,
      { width: 480, actions: [["Send", () => send(), true], ["Cancel", () => closeWindow("message")]] });
    const ta = $("textarea", w);
    w.querySelectorAll("[data-q]").forEach((b) => b.addEventListener("click", () => { ta.value = b.dataset.q; ta.focus(); }));
    async function send() {
      const text = ta.value.trim();
      if (!text) { frosty("think", "Type a message first, or tap one of the quick buttons."); return; }
      const r = await post("/api/message", { text });
      closeWindow("message");
      if (r.ok) frosty("happy", `Sent to ${who}'s phone!`);
      else frosty("think", `I couldn't send that right now. I saved it, and ${who} can see it on this screen.`);
      refresh();
    }
  }

  // ---------------- Library / Movies (embedded) ----------------
  function openFrame(id, title, icon, url) {
    if (narrow()) { window.open(url, "_blank"); return; }
    openWindow(id, title, icon, `<iframe src="${esc(url)}" title="${esc(title)}"></iframe>`,
      { frame: true, width: 780, height: 430 });
  }

  // ---------------- Guides (phase 1, built in; phase 2 moves these to operator-editable files) ----------------
  const GUIDES = {
    menu: {
      title: "Help me",
      start: "pick",
      steps: {
        pick: { text: "What's going on? Pick the closest one.", choices: () => [
          ["The internet isn't working", "@internet"],
          C.movies_url && ["Movies won't play", "movies"],
          ["The lights won't respond", "lights"],
          ["This screen looks stuck", "screen"],
          [`I just want ${C.contact_name}`, "@message"],
        ].filter(Boolean) },
        movies: { text: () => {
          const down = (card("services")?.down || []).map((d) => d.name);
          return down.length ? `I can see a problem: ${down.join(" and ")} ${down.length > 1 ? "are" : "is"} down. That's a job for ${C.contact_name}, so let's send a message.`
            : `The movie servers look fine to me. Try closing the movie app and opening it again. If it still won't play, let ${C.contact_name} know.`;
        }, choices: () => [[`Message ${C.contact_name}`, "@message"], ["Done", "@close"]] },
        lights: { text: () => S && !S.ice
          ? "The smart lights should be working. Try the Lights icon once more. If a light still won't respond, flip its wall switch off, wait 5 seconds, and turn it back on."
          : "The smart bulbs need the internet, which is down right now. Use the wall switches. They always work.",
          choices: [["Open Lights", "@lights"], ["Done", "@close"]] },
        screen: { text: "If this screen ever freezes: unplug the small screen's power cord, count to 10, and plug it back in. It takes about 2 minutes to start up. Nothing gets lost.",
          choices: [["Got it", "@close"]] },
      },
    },
    internet: {
      title: "Internet is down",
      start: "calm",
      steps: {
        calm: { text: () => S && S.drill
            ? "PRACTICE RUN: let's pretend the internet just went out. First: the house is fine. Lights, the fridge and anything with a plug work normally."
            : "First, the house is fine. Wall lights, the fridge and anything with a plug work normally. Only things that need the internet stop.",
          choices: [["OK, what next?", "router"]] },
        router: { text: () => S && S.drill
            ? `Look at ${C.router_name}. In a real outage I'd check whether it's answering me. Right now it is. In this practice, what color are its lights?`
            : (S && card("internet")?.router_ok === false
              ? `I can't reach ${C.router_name} at all, so it probably needs a restart. Are its lights on?`
              : `I can still reach ${C.router_name}, so the problem is most likely with the internet provider. Look at the box: what color are its lights?`),
          choices: [["Green / normal", "wait"], ["Red, orange or off", "restart"]] },
        restart: { text: () => `Let's restart it. Unplug the power cord of ${C.router_name}, count slowly to 30, then plug it back in. It takes about 5 minutes to come back. I'll keep watching and tell you when it's working.`,
          check: ["Internet is back", () => S && card("internet")?.level === "ok" && !S.drill],
          choices: [["I plugged it back in", "wait"]] },
        wait: { text: () => "Then there's nothing to fix at home. It's usually the provider's side and it comes back by itself. I'll keep checking and let you know." +
            (C.movies_url || C.library_url ? ` Meanwhile, ${[C.movies_url && "Movies", C.library_url && "the Library"].filter(Boolean).join(" and ")} still work${C.movies_url && C.library_url ? "" : "s"}.` : ""),
          check: ["Internet is back", () => S && card("internet")?.level === "ok" && !S.drill],
          choices: () => [[`Let ${C.contact_name} know`, "@message"], C.library_url && ["Open the Library", "@library"], ["OK", "@close"]].filter(Boolean) },
      },
    },
  };
  let guide = null; // {id, step}
  function openGuide(id, step) {
    const g = GUIDES[id];
    guide = { id, step: step || g.start };
    renderGuide();
  }
  function renderGuide() {
    if (!guide) return;
    const g = GUIDES[guide.id], s = g.steps[guide.step];
    const text = typeof s.text === "function" ? s.text() : s.text;
    let chk = "";
    if (s.check) {
      const done = s.check[1]();
      chk = `<div class="check sunken"><span class="dot ${done ? "ok" : "watch"}"></span>${done ? "✔ " + esc(s.check[0]) + "!" : "Watching: " + esc(s.check[0].toLowerCase()) + "…"}</div>`;
    }
    const keys = Object.keys(g.steps), n = keys.indexOf(guide.step) + 1;
    const w = openWindow("guide", g.title + (S && S.drill ? " (practice)" : ""), "help", `
      <div style="display:flex;gap:12px;align-items:flex-start">
        <div style="width:74px;flex:none">${frostySVG(S && S.ice ? "alert" : "happy")}</div>
        <div><div class="steps">Step ${n} of ${keys.length}</div><p>${esc(text)}</p>${chk}</div>
      </div>
      <div class="choice">${(typeof s.choices === "function" ? s.choices() : s.choices).map(([label, go]) => `<button class="btn" data-go="${esc(go)}">${esc(label)}</button>`).join("")}</div>`,
      { width: 500 });
    w.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => {
      const go = b.dataset.go;
      if (go === "@close") { closeWindow("guide"); guide = null; return; }
      if (go === "@message") { closeWindow("guide"); guide = null; return openMessage(); }
      if (go === "@lights") { closeWindow("guide"); guide = null; return openLights(); }
      if (go === "@library") { closeWindow("guide"); guide = null; return openFrame("library", "Library", "library", C.library_url); }
      if (go.startsWith("@")) return openGuide(go.slice(1));
      guide.step = go;
      renderGuide();
    }));
  }

  // ---------------- Start menu ----------------
  function buildStart() {
    $("#start").innerHTML = frostyHead() + "<span>Start</span>";
    const m = $("#startmenu");
    const items = [...APPS.map((a) => [a.icon, a.label, a.open]), null,
      ["drill", "Practice drill…", toggleDrill],
      ["ops", `${C.contact_name}'s side (Ops)`, () => (location.href = "/ops")],
      ["info", "About ICE BOX", about]];
    m.innerHTML = `<div class="side"><b>ICE</b> BOX</div><ul>${items.map((it, i) => it
      ? `<li><button data-i="${i}">${ICONS[it[0]]}${esc(it[1])}</button></li>` : "<hr>").join("")}</ul>`;
    m.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => {
      m.hidden = true;
      items[+b.dataset.i][2]();
    }));
    $("#start").addEventListener("click", (e) => { e.stopPropagation(); m.hidden = !m.hidden; $("#start").classList.toggle("pressed", !m.hidden); });
    document.addEventListener("click", (e) => { if (!m.contains(e.target)) { m.hidden = true; $("#start").classList.remove("pressed"); } });
  }
  function toggleDrill() {
    const on = !(S && S.drill);
    openWindow("drill", "Practice drill", "drill",
      on ? `<p>A drill <b>pretends</b> the internet is down so you can practice with Frosty.</p><p>Nothing gets turned off, and you can stop it any time from the Start menu.</p>`
         : `<p>A practice drill is running. Stop it now?</p>`,
      { width: 420, actions: [[on ? "Start practice" : "Stop practice", async () => {
        await post("/api/drill", { on });
        closeWindow("drill");
        await refresh();
        if (!on) frosty("happy", "Practice is over. Nice work! Everything's back to normal.");
      }, true], ["Cancel", () => closeWindow("drill")]] });
  }
  function about() {
    openWindow("about", "About ICE BOX", "info", `
      <div style="display:flex;gap:12px;align-items:center"><div style="width:90px">${frostySVG("happy")}</div>
      <div><h2>ICE BOX</h2><p><b>I</b>n <b>C</b>ase of <b>E</b>mergency.</p>
      <p>Your home's helper. It works even when the internet doesn't. Set up for this house by ${esc(C.contact_name)} (and Frosty).</p>
      ${C.demo ? "<p><b>Demo mode:</b> the data on this screen is made up.</p>" : ""}</div></div>`,
      { width: 440, actions: [["OK", () => closeWindow("about"), true]] });
  }

  // ---------------- Data ----------------
  async function post(url, body) {
    try {
      const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      return await r.json();
    } catch { return { ok: false }; }
  }
  async function refresh() {
    try {
      const r = await fetch("/api/state", { cache: "no-store" });
      S = await r.json();
    } catch {
      S = S || null;
      $("#traytext").textContent = "No signal";
      return;
    }
    const internetOk = card("internet")?.level === "ok";
    renderGadget();
    if (S.level !== lastLevel) {
      renderIcons();
      if (lastLevel !== null || S.level !== "ok") frostyFromState();
      if (lastLevel === "ice" && S.level !== "ice" && lastInternet === false && internetOk)
        frosty("happy", "Good news! The internet is back. Everything's working again.");
      lastLevel = S.level;
    }
    lastInternet = internetOk;
    if (guide && wins.has("guide")) renderGuide();
  }

  // Wall panel: tidy up after 5 minutes without a touch.
  let idle = Date.now();
  ["pointerdown", "keydown"].forEach((ev) => addEventListener(ev, () => (idle = Date.now()), { passive: true }));
  setInterval(() => {
    if (Date.now() - idle > 5 * 60 * 1000 && wins.size) { [...wins.keys()].forEach(closeWindow); guide = null; }
  }, 30000);

  // ---------------- Snow ----------------
  function snow() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = $("#snow"), x = c.getContext("2d");
    let W, H, flakes;
    const size = () => {
      W = c.width = innerWidth; H = c.height = innerHeight;
      flakes = Array.from({ length: Math.round((W * H) / 16000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + 0.6, s: Math.random() * 0.4 + 0.2, d: Math.random() * 6 }));
    };
    size();
    addEventListener("resize", size);
    let last = 0;
    (function frame(t) {
      requestAnimationFrame(frame);
      if (t - last < 40) return; // ~25 fps keeps the Pi cool
      last = t;
      x.clearRect(0, 0, W, H);
      x.fillStyle = "rgba(234,252,255,.75)";
      for (const f of flakes) {
        f.y += f.s * (document.body.classList.contains("ice") ? 2 : 1);
        f.x += Math.sin((t / 1600) + f.d) * 0.3;
        if (f.y > H) { f.y = -4; f.x = Math.random() * W; }
        x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.283); x.fill();
      }
    })(0);
  }

  // ---------------- Boot ----------------
  $("#gadget .titlebar").insertAdjacentHTML("afterbegin", ICONS.info);
  $("#frosty").innerHTML = frostySVG("happy");
  $("#frosty").addEventListener("click", frostyMenu);
  renderGadget();
  tickClock();
  setInterval(tickClock, 10000);
  snow();
  fetch("/api/config", { cache: "no-store" }).then((r) => r.json()).then((c) => Object.assign(C, c)).catch(() => {})
    .then(() => { buildApps(); buildStart(); renderIcons(); return refresh(); }).then(() => {
    frostyFromState();
    // Deep links, e.g. /?open=help from a phone notification: open that app straight away.
    const want = new URLSearchParams(location.search).get("open");
    const app = APPS.find((a) => a.id === want);
    if (app) app.open();
    if (want === "status") openStatusApp("all");
  });
  setInterval(refresh, 5000);
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
})();
