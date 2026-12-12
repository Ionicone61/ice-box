"""ICE BOX — "In Case of Emergency" household console with Frosty the yeti.

Serves the ice desktop (static/) and a small JSON API:
  GET  /api/config           names, links and quick messages for the front end
  GET  /api/state            plain-language household status (the home side)
  GET  /api/ops              raw technical state (the operator side)
  POST /api/lights           {"group": "<key>", "on": true|false}
  POST /api/message          {"text": "..."}
  POST /api/drill            {"on": true|false}   practice ICE mode, nothing is switched off

Pure standard library, so it runs on python:3.x-alpine with no installs. Everything
house-specific lives in config.json (see config.example.json). Set ICEBOX_DEMO=1 to run
with made-up data and no Home Assistant at all.
"""
import json
import os
import random
import subprocess
import threading
import time
import urllib.error
import urllib.request
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
STATIC = os.path.join(HERE, "static")
DATA = os.environ.get("ICEBOX_DATA", "/data")
CONFIG_PATH = os.environ.get("ICEBOX_CONFIG", os.path.join(HERE, "config.json"))
HA_TOKEN = os.environ.get("HA_TOKEN", "")
PORT = int(os.environ.get("PORT", "8088"))
POLL = 10  # seconds

DEFAULTS = {
    "contact_name": "Sam",               # who "Message ..." reaches
    "user_name": "Jordan",               # who uses the home side (message sender name)
    "home_assistant_url": "http://homeassistant.local:8123",
    "internet_targets": ["1.1.1.1", "9.9.9.9"],
    "router_ip": "192.168.1.1",
    "router_name": "the internet box (your router)",
    "lights": [],                         # [{"key", "name", "entity"}]
    "services": [],                       # [{"entity", "name", "meaning"}]; entity state "up" = OK
    "people": [],                         # [{"entity", "name"}]
    "weather_entity": "",
    "notify_services": [],                # HA notify services for "Message <contact>", e.g. "mobile_app_x"
    "library_url": "",                    # e.g. a Kiwix server; hidden when empty
    "movies_url": "",                     # e.g. Jellyfin; hidden when empty
    "smart_lights_need_internet": True,   # cloud bulbs: tell the user to use wall switches in ICE mode
    "power_note": "There's no battery backup connected yet, so if the power goes out the servers turn off with it.",
    "quick_messages": ["I'm OK", "Please call me when you can", "The power is out at home",
                       "The internet is down at home", "I need help"],
    "demo": False,
}


def load_config():
    cfg = dict(DEFAULTS)
    try:
        with open(CONFIG_PATH) as f:
            cfg.update(json.load(f))
    except FileNotFoundError:
        print(f"No config at {CONFIG_PATH}; using defaults (try ICEBOX_DEMO=1).", flush=True)
    if os.environ.get("HA_URL"):
        cfg["home_assistant_url"] = os.environ["HA_URL"]
    if os.environ.get("ICEBOX_DEMO", "").lower() in ("1", "true", "yes"):
        cfg["demo"] = True
    cfg["home_assistant_url"] = cfg["home_assistant_url"].rstrip("/")
    return cfg


CFG = load_config()
LIGHTS = {l["key"]: (l["entity"], l["name"]) for l in CFG["lights"]}

WEATHER_WORDS = {
    "clear-night": "Clear night", "sunny": "Sunny", "partlycloudy": "Partly cloudy",
    "cloudy": "Cloudy", "rainy": "Rain", "pouring": "Heavy rain", "lightning": "Thunderstorms",
    "lightning-rainy": "Thunderstorms and rain", "windy": "Windy", "windy-variant": "Windy",
    "fog": "Foggy", "hail": "Hail", "snowy": "Snow", "snowy-rainy": "Sleet", "exceptional": "Severe weather",
}

lock = threading.Lock()
raw = {"ha_ok": False, "ha_error": "", "states": {}, "internet": None, "router": None,
       "pings": {}, "updated": 0, "internet_since": time.time()}
_hist = {"internet": []}


def load_json(name, default):
    try:
        with open(os.path.join(DATA, name)) as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def save_json(name, obj):
    os.makedirs(DATA, exist_ok=True)
    tmp = os.path.join(DATA, name + ".tmp")
    with open(tmp, "w") as f:
        json.dump(obj, f)
    os.replace(tmp, os.path.join(DATA, name))


settings = load_json("settings.json", {"drill": False})


def ping(host):
    try:
        r = subprocess.run(["ping", "-c", "1", "-W", "2", host], capture_output=True, text=True, timeout=4)
    except (OSError, subprocess.TimeoutExpired):
        return None
    if r.returncode != 0:
        return None
    for part in r.stdout.split():
        if part.startswith("time="):
            try:
                return float(part[5:])
            except ValueError:
                pass
    return 0.0


def ha(method, path, body=None, timeout=6):
    req = urllib.request.Request(
        CFG["home_assistant_url"] + path, method=method,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"Authorization": "Bearer " + HA_TOKEN, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read() or b"null")


# ---------------------------------------------------------------- demo mode
_demo = {"lights": {}}


def demo_states():
    s = {}
    for l in CFG["lights"]:
        s[l["entity"]] = {"state": "on" if _demo["lights"].get(l["key"], l["key"] == CFG["lights"][0]["key"]) else "off"}
    for sv in CFG["services"]:
        s[sv["entity"]] = {"state": "up"}
    for p in CFG["people"]:
        s[p["entity"]] = {"state": "home"}
    if CFG["weather_entity"]:
        s[CFG["weather_entity"]] = {"state": "snowy", "attributes": {"temperature": 28, "temperature_unit": "°F"}}
    return s


def poll_once():
    if CFG["demo"]:
        pings = {h: round(random.uniform(8, 30), 1) for h in CFG["internet_targets"] + [CFG["router_ip"]]}
        up_now, states, ha_ok, err = True, demo_states(), True, ""
    else:
        pings = {h: ping(h) for h in CFG["internet_targets"] + [CFG["router_ip"]]}
        up_now = any(pings[h] is not None for h in CFG["internet_targets"])
        try:
            states = {s["entity_id"]: s for s in ha("GET", "/api/states")}
            ha_ok, err = True, ""
        except (urllib.error.URLError, OSError, ValueError) as e:
            states, ha_ok, err = {}, False, str(e)[:120]
    # Debounce: 2 polls in a row (~20 s) before we call it either way, so one lost ping isn't an emergency.
    h = _hist["internet"]
    h.append(up_now)
    del h[:-2]
    with lock:
        prev = raw["internet"]
        if prev is None or (len(h) == 2 and h[0] == h[1] and h[1] != prev):
            raw["internet"] = h[-1]
            raw["internet_since"] = time.time()
        raw.update(pings=pings, router=pings[CFG["router_ip"]] is not None, updated=time.time(),
                   ha_ok=ha_ok, ha_error=err)
        if ha_ok:
            raw["states"] = states


def poller():
    while True:
        try:
            poll_once()
        except Exception as e:  # never let the poller die
            with lock:
                raw["ha_error"] = "poller: " + str(e)[:120]
        time.sleep(POLL)


def st(states, eid):
    s = states.get(eid)
    return s["state"] if s else None


def ago(ts):
    mins = int((time.time() - ts) // 60)
    if mins < 1:
        return "just now"
    if mins < 60:
        return f"{mins} minute{'s' if mins != 1 else ''} ago"
    hrs = mins // 60
    return f"about {hrs} hour{'s' if hrs != 1 else ''} ago"


def household():
    """Turn raw state into the plain-language view the home side sees."""
    with lock:
        r = json.loads(json.dumps(raw))
    states, drill = r["states"], settings.get("drill", False)
    internet = r["internet"] if r["internet"] is not None else True
    since = ago(r["internet_since"])

    # Power: placeholder until a UPS / solar generator source is added.
    power = {"key": "power", "level": "ok", "title": "Power", "line": "Running on wall power",
             "detail": CFG["power_note"]}

    if drill:
        net = {"key": "internet", "level": "ice", "title": "Internet",
               "line": "PRACTICE: pretending the internet is down",
               "detail": "This is a drill. Nothing is actually broken and nothing was turned off."}
    elif internet:
        net = {"key": "internet", "level": "ok", "title": "Internet", "line": "Internet is working",
               "detail": f"Connected (checked every {POLL} seconds)."}
    else:
        where = ("The problem is outside the house (the internet provider). The home network itself is fine."
                 if r["router"] else
                 f"{CFG['router_name'][0].upper() + CFG['router_name'][1:]} isn't answering either. It may need a restart.")
        net = {"key": "internet", "level": "ice", "title": "Internet",
               "line": f"Internet is down (since {since})", "detail": where, "router_ok": bool(r["router"])}

    home_ok = r["ha_ok"]
    lights = []
    for key, (eid, name) in LIGHTS.items():
        s = st(states, eid)
        lights.append({"key": key, "name": name, "on": s == "on", "available": home_ok and s in ("on", "off")})
    home = {"key": "home", "level": "ok" if home_ok else "watch", "title": "Home controls",
            "line": "Home controls are working" if home_ok else "Home controls are resting",
            "detail": ("You can switch lights from here."
                       if home_ok else "The home control system isn't answering. Wall switches still work.")}
    if home_ok and CFG["smart_lights_need_internet"] and (not internet or drill):
        home["detail"] = ("The smart bulbs use the internet, so they may not respond right now. "
                          "The wall switches always work.")

    down = []
    for sv in CFG["services"]:
        s = st(states, sv["entity"])
        if home_ok and s not in (None, "up"):
            down.append({"name": sv["name"], "meaning": sv.get("meaning", "")})
    n = len(down)
    services = {"key": "services", "level": "watch" if down else "ok", "title": "Home servers",
                "line": "All home servers are running" if not down else
                        f"{n} home server{'s' if n > 1 else ''} need{'s' if n == 1 else ''} attention",
                "detail": "; ".join(f"{d['name']} is down ({d['meaning']})" for d in down) or
                          "Everything the house relies on is running.",
                "down": down}
    if not home_ok:
        services.update(level="watch", line="Can't check the home servers right now",
                        detail="The home control system isn't answering, so ICE BOX can't see the other servers.")

    people = [{"name": p["name"], "home": st(states, p["entity"]) == "home"}
              for p in CFG["people"] if st(states, p["entity"])]
    weather = None
    w = st(states, CFG["weather_entity"]) if CFG["weather_entity"] else None
    if w:
        wattr = states.get(CFG["weather_entity"], {}).get("attributes", {})
        t = wattr.get("temperature")
        unit = "F" if str(wattr.get("temperature_unit", "°F")).endswith("F") else "C"
        weather = {"text": WEATHER_WORDS.get(w, w.replace("-", " ").capitalize()),
                   "temp": f"{round(t)}°{unit}" if t is not None else "",
                   "note": "From the last internet forecast" if not internet else ""}

    cards = [power, net, home, services]
    worst = "ice" if any(c["level"] == "ice" for c in cards) else ("watch" if any(c["level"] == "watch" for c in cards) else "ok")
    ice = worst == "ice"
    if ice:
        headline = "ICE mode drill (practice only)" if drill else "ICE mode: the internet is down"
    elif worst == "watch":
        headline = "Mostly OK, one thing needs a look"
    else:
        headline = "Everything's OK"

    return {"level": worst, "ice": ice, "drill": drill, "demo": CFG["demo"], "headline": headline, "cards": cards,
            "lights": lights, "people": people, "weather": weather,
            "frosty": frosty_says(worst, services, home, drill),
            "messages": load_json("messages.json", [])[-5:],
            "updated": datetime.fromtimestamp(r["updated"] or time.time()).strftime("%-I:%M %p")}


def frosty_says(level, services, home, drill):
    c = CFG["contact_name"]
    if drill:
        return {"mood": "alert", "text": "This is a practice run. Let's pretend the internet just went out. "
                "Tap Help me and I'll walk you through what to do. Nothing is really broken.", "action": "help"}
    if level == "ice":
        return {"mood": "alert", "text": "Heads up! The internet is down. Don't worry, the house is OK. "
                "Anything on the home network still works without it. Want me to walk you through it?",
                "action": "help"}
    if level == "watch":
        first = services["down"][0]["name"] if services.get("down") else None
        what = f"{first} isn't answering" if first else home["line"].lower()
        return {"mood": "think", "text": f"Mostly fine, but {what}. You don't need to fix it, "
                f"but you could let {c} know.", "action": "message"}
    return {"mood": "happy", "text": "Hi, I'm Frosty! Everything at home looks good. "
            "Tap any icon, or tap me if you need help.", "action": None}


def public_config():
    return {k: CFG[k] for k in ("contact_name", "user_name", "router_name", "library_url", "movies_url",
                                "quick_messages", "smart_lights_need_internet", "demo")}


def ops_view():
    with lock:
        r = json.loads(json.dumps(raw))
    keep = ([s["entity"] for s in CFG["services"]] + [e for e, _ in LIGHTS.values()] +
            [p["entity"] for p in CFG["people"]] + ([CFG["weather_entity"]] if CFG["weather_entity"] else []) +
            CFG.get("ops_extra_entities", []))
    return {"ha_ok": r["ha_ok"], "ha_error": r["ha_error"], "internet": r["internet"], "demo": CFG["demo"],
            "internet_since": datetime.fromtimestamp(r["internet_since"]).isoformat(timespec="seconds"),
            "router": r["router"], "router_ip": CFG["router_ip"], "pings_ms": r["pings"],
            "links": CFG.get("ops_links", []), "drill": settings.get("drill", False),
            "updated": datetime.fromtimestamp(r["updated"] or 0).isoformat(timespec="seconds"),
            "entities": {e: (r["states"].get(e) or {}).get("state") for e in keep},
            "messages": load_json("messages.json", [])[-20:]}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=STATIC, **kw)

    def log_message(self, fmt, *args):
        if not self.path.startswith("/api/"):
            super().log_message(fmt, *args)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def send_json(self, obj, code=200):
        b = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > 10000:
            return {}
        try:
            return json.loads(self.rfile.read(n) or b"{}")
        except ValueError:
            return {}

    def do_GET(self):
        if self.path == "/api/state":
            return self.send_json(household())
        if self.path == "/api/config":
            return self.send_json(public_config())
        if self.path == "/api/ops":
            return self.send_json(ops_view())
        if self.path in ("/ops", "/ops/"):
            self.path = "/ops.html"
        return super().do_GET()

    def do_POST(self):
        b = self.body()
        if self.path == "/api/lights":
            item = LIGHTS.get(b.get("group"))
            if not item:
                return self.send_json({"ok": False, "error": "unknown light"}, 400)
            if CFG["demo"]:
                _demo["lights"][b["group"]] = bool(b.get("on"))
            else:
                try:
                    ha("POST", f"/api/services/light/turn_{'on' if b.get('on') else 'off'}", {"entity_id": item[0]})
                except (urllib.error.URLError, OSError) as e:
                    return self.send_json({"ok": False, "error": str(e)[:100]}, 502)
            threading.Thread(target=poll_once, daemon=True).start()
            return self.send_json({"ok": True})
        if self.path == "/api/message":
            text = str(b.get("text", "")).strip()[:500]
            sender = CFG["user_name"]
            if not text:
                return self.send_json({"ok": False, "error": "empty"}, 400)
            sent = []
            for svc in CFG["notify_services"]:
                if CFG["demo"]:
                    sent.append(svc)
                    continue
                try:
                    ha("POST", f"/api/services/notify/{svc}",
                       {"title": f"ICE BOX: message from {sender}", "message": text})
                    sent.append(svc)
                except (urllib.error.URLError, OSError):
                    pass
            log = load_json("messages.json", [])
            log.append({"at": datetime.now().strftime("%b %-d, %-I:%M %p"), "from": sender, "text": text,
                        "delivered": bool(sent)})
            save_json("messages.json", log[-100:])
            return self.send_json({"ok": bool(sent), "sent": sent})
        if self.path == "/api/drill":
            settings["drill"] = bool(b.get("on"))
            save_json("settings.json", settings)
            return self.send_json({"ok": True, "drill": settings["drill"]})
        return self.send_json({"ok": False, "error": "not found"}, 404)


if __name__ == "__main__":
    if not CFG["demo"] and not HA_TOKEN:
        print("Warning: HA_TOKEN is not set; home controls will show as resting.", flush=True)
    threading.Thread(target=poller, daemon=True).start()
    poll_once()
    print(f"ICE BOX listening on :{PORT}{' (demo mode)' if CFG['demo'] else ''}", flush=True)
    ThreadingHTTPServer(("", PORT), Handler).serve_forever()
