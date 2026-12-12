<p align="center"><img src="docs/hugo.png" width="128" alt="Hugo the yeti"></p>

<h1 align="center">ICE BOX</h1>
<p align="center"><b>I</b>n <b>C</b>ase of <b>E</b>mergency: a homelab front end for the people who <i>didn't</i> build the homelab.</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-00d8ff" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/python-3.9%2B-00a8cc" alt="Python 3.9+">
  <img src="https://img.shields.io/badge/dependencies-none-19c37d" alt="No dependencies">
  <img src="https://img.shields.io/badge/works-offline-0a4d5c" alt="Works offline">
  <img src="https://img.shields.io/badge/Home%20Assistant-compatible-41bdf5" alt="Home Assistant compatible">
</p>

<p align="center">
  <a href="https://ionicone61.github.io/ice-box/"><b>Live demo</b></a> ·
  <a href="#try-it-in-30-seconds-demo-mode-no-home-assistant">Run it locally</a> ·
  <a href="#real-setup">Setup</a> ·
  <a href="#configuration">Configuration</a> ·
  <a href="#roadmap">Roadmap</a> ·
  <a href="#credits-and-inspiration">Credits</a>
</p>

> [!NOTE]
> ## 🦶 A big thank you to TalkingSasquach ([@skizzophrenic](https://github.com/skizzophrenic))
>
> ICE BOX would not exist without **[SquachWatch-CYD](https://github.com/skizzophrenic/SquachWatch-CYD)**.
> Its throwback look and its friendly, Clippy-style sidekick that walks you through what's going on
> showed that a homelab gadget can be *fun and approachable*, not just technical. Hugo the yeti is a
> direct tribute to that idea, which is why he's a cousin of the Squach. 🧊
>
> If you have a Cheap Yellow Display, **go [star and try SquachWatch](https://github.com/skizzophrenic/SquachWatch-CYD)**.
> Thank you, TalkingSasquach!

<p align="center"><a href="https://ionicone61.github.io/ice-box/"><img src="docs/demo.gif" width="640" alt="ICE BOX in action: the internet drops, the desktop switches to ICE mode, and Hugo walks through what to do until it's back"></a></p>

<p align="center"><b><a href="https://ionicone61.github.io/ice-box/">▶ Try the live demo in your browser</a></b><br>
<sub>No install, fake data. Use the yellow <i>Live demo</i> button to pull the plug on the internet and see what happens.</sub></p>

Most homelab dashboards are built for the person who built them: CPU graphs, container lists, a voice
assistant that answers trivia. ICE BOX is the opposite. It's for the **rest of the household**: the person who
needs to know, on a bad day with no internet, **"Are we OK? What should I do? How do I reach you?"**

It looks like a frozen 90s desktop (bevelled windows, a Start menu, a taskbar) because that's a computer
almost everyone already knows how to use. Its helper is **Hugo**, a yeti who pops up in a speech bubble,
explains what's going on in plain words, and walks you through what to do step by step.

## Features

- **"Are we OK?" panel.** Always on screen, in plain English, never "VM 104 down".
- **ICE mode.** When the internet drops, the whole desktop rearranges itself: help, messaging and status
  come first, entertainment fades back, and Hugo offers a walkthrough. When it's back, he says so.
- **Guides that read the sensors.** "Internet is down" checks whether the router answers, tells you whether to
  restart it, and ticks itself off when the connection returns. Built-in guides cover a medical emergency, the
  internet, a power cut, severe weather, "can't reach the admin" and "something's not working". They are plain
  JSON files in `icebox/guides/`, editable from the operator page.
- **Library shelves.** Your Kiwix books sorted into topics such as Medical, Water & food and Fix it, each with a
  search box that searches only that shelf.
- **Important numbers and a paper copy.** A numbers window (tap to call on a phone), plus `/print`: a one-page
  "paper ICE BOX" with the numbers and a short version of every guide, for when every screen is dark.
- **Phone alerts.** ICE BOX switches a Home Assistant `input_boolean` when ICE mode starts or a drill runs, so an
  HA automation can push a "tap for help" notification to phones.
- **Practice drills.** Fake an outage from the Start menu and rehearse with Hugo. Nothing is switched off.
- **Message button.** Quick buttons ("I'm OK", "The power is out") send to the admin's phone through Home Assistant.
- **Lights, Library, Movies.** Home Assistant light groups, plus links to local services such as Kiwix and Jellyfin
  that keep working offline.
- **Operator page (`/ops`).** The technical side: raw pings, entity states, the message log, a drill switch, and
  editors for guides and numbers (optionally behind a PIN).
- **Works anywhere.** A Raspberry Pi touchscreen (800×480), phones (add to home screen), any browser.
- **Fully local.** No cloud, no web fonts, no CDNs, no build step. One Python file with no dependencies, plus static files.

| ICE mode | Hugo's guide | Phone |
|---|---|---|
| <img src="docs/ice-mode.png" width="320"> | <img src="docs/guide.png" width="320"> | <img src="docs/phone.png" width="150"> |

| Lights | Operator page |
|---|---|
| <img src="docs/lights.png" width="320"> | <img src="docs/ops.png" width="400"> |

## Try it in 30 seconds (demo mode, no Home Assistant)

```bash
git clone https://github.com/Ionicone61/ice-box.git && cd ice-box
docker run --rm -p 8088:8088 -v "$PWD/icebox:/app:ro" \
  -e ICEBOX_DEMO=1 -e ICEBOX_CONFIG=/app/config.example.json \
  python:3.13-alpine python -u /app/server.py
```

Open <http://localhost:8088>. Try **Start → Practice drill…** to see ICE mode, and tap Hugo.
No Docker? Run `ICEBOX_DEMO=1 ICEBOX_CONFIG=icebox/config.example.json ICEBOX_DATA=./data python3 icebox/server.py` (Python 3.9+).

**Windows** (for homelabs run from a Windows PC). Use Docker Desktop with the same `docker compose up -d`, or run it directly with Python 3.9+ from [python.org](https://www.python.org/downloads/) in PowerShell:
```powershell
$env:ICEBOX_DEMO = "1"; $env:ICEBOX_CONFIG = "icebox\config.example.json"; $env:ICEBOX_DATA = ".\data"
py icebox\server.py
```
Allow Python through Windows Firewall when asked if phones on your network should reach it. To start it with Windows, add a Task Scheduler task that runs `pythonw icebox\server.py` at log-on, with the same variables set.

## Real setup

1. **Create a Home Assistant user for ICE BOX.** Go to Settings → People → Users → Add user. Make it a
   non-admin and tick *Can only log in from the local network*. Log in as that user once, open its profile →
   Security → **Long-lived access tokens** → create one.
2. **Configure.** `cp icebox/config.example.json icebox/config.json` and edit it (see the table below).
   Put the token in a `.env` file next to `docker-compose.yml`: `HA_TOKEN=eyJ...`
3. **Run it.** `docker compose up -d`, then open `http://<host>:8088`.

`config.json` and `.env` are git-ignored, so your house's details stay local.

### Configuration

| Key | What it does |
|---|---|
| `contact_name` | Who the **Message** button reaches ("Message Sam"). It also appears in Hugo's lines. |
| `user_name` | The sender name on messages. |
| `home_assistant_url` | For example `http://homeassistant.local:8123`. Can be overridden with the `HA_URL` env var. |
| `internet_targets` | IPs pinged to decide whether the internet is up. ICE mode starts after ~20 s of all of them failing. |
| `router_ip`, `router_name` | Your router's IP, and what people at home call it ("the internet box by the TV"). Used in the guides. |
| `lights` | `[{key, name, entity}]`: light groups shown in the Lights window. |
| `services` | `[{entity, name, meaning}]`: sensors whose state is `up` when healthy. The [Uptime Kuma integration](https://www.home-assistant.io/integrations/uptime_kuma/) is a good fit. `meaning` is the plain-words version ("movies and shows"). |
| `people` | `[{entity, name}]`: `person.*` entities for "Sam is home". |
| `weather_entity` | Optional `weather.*` entity. |
| `notify_services` | HA notify services for messages, e.g. `["mobile_app_sams_phone"]`. A local [ntfy](https://ntfy.sh) server also works without internet. |
| `library_url`, `movies_url` | Optional local links (Kiwix, Jellyfin). The icon is hidden when blank. |
| `smart_lights_need_internet` | `true` if your bulbs are cloud-controlled. Hugo then says "use the wall switch" in ICE mode. |
| `power_note` | What the Power window says until you connect a UPS. |
| `quick_messages` | The one-tap message buttons. |
| `library_shelves` | `[{key, title, icon, hint, books}]`. `books` are Kiwix book names **without** the date (`mdwiki_en_all`); ICE BOX looks up the current version in the Kiwix catalog. Icons: `medical`, `water`, `tools`, `shelter`, `library`, `weather`. Blank means the Library opens Kiwix directly. |
| `contacts` | The starting Important Numbers `[{name, number, note}]`. Once edited on `/ops`, the saved copy in the data folder wins. |
| `print_note` | An extra line on the printed sheet ("Flashlights are in the hall closet"). |
| `ha_ice_boolean`, `ha_drill_boolean` | Optional HA `input_boolean` entities ICE BOX turns on/off for ICE mode and drills. Create them in HA first (Settings → Helpers → Toggle), then point a notification automation at them. The ICE BOX HA user needs no extra rights. |
| `ops_pin` | If set, saving guides or numbers from `/ops` asks for this PIN. |
| `ops_extra_entities`, `ops_links` | Extra entities and links for the operator page. `{host}` in a link becomes the current hostname. |
| `start_links` | Extra Start menu items `[{name, url, icon}]`, for example your blog or wiki. They open in an ICE BOX window, or a new tab on phones. |
| `kiosk_panel_url` | Optional: your existing dashboard, for the `/kiosk` wall-screen toggle (see below). `{host}` works here too. |

### Raspberry Pi wall panel

Point a Chromium kiosk at it, for example from `~/.config/autostart`:

```bash
chromium --kiosk --noerrdialogs --disable-infobars --no-first-run --ozone-platform=wayland http://localhost:8088
```

Windows tidy themselves away after 5 minutes without a touch.

**Already have a wall dashboard?** Set `kiosk_panel_url` and point the kiosk at **`/kiosk`** instead.
The screen then shows your dashboard by default, with a small **❄ ICE BOX** button to flip over. It switches to ICE BOX
**automatically** when ICE mode (or a drill) starts, goes back when it clears, and returns from ICE BOX to the
dashboard after 10 idle minutes. The dashboard must allow being shown in a frame. Phones keep using the normal `/`.

### Phones

Open `http://<host>:8088` in Chrome or Safari, then **Add to Home screen**. Hugo becomes the app icon.

### Deep links

`/?open=help`, `lights`, `message`, `contacts`, `internet`, `power`, `library`, `movies`, `status`. These are handy
as the click action of a Home Assistant notification ("Internet is down — tap for help").

### Phone alerts (Home Assistant)

With `ha_ice_boolean: "input_boolean.icebox_ice_mode"` and `ha_drill_boolean: "input_boolean.icebox_drill"`:

```yaml
alias: ICE BOX phone alerts
triggers:
  - { trigger: state, entity_id: input_boolean.icebox_ice_mode, to: "on", id: ice }
  - { trigger: state, entity_id: input_boolean.icebox_drill, to: "on", id: drill }
actions:
  - action: notify.mobile_app_jordans_phone
    data:
      title: "{{ 'ICE BOX: practice drill' if trigger.id == 'drill' else 'ICE BOX: the internet is down' }}"
      message: "The house is OK. Tap to open ICE BOX and Hugo will walk you through it."
      data: { clickAction: "http://icebox.local:8088/?open=help", tag: icebox, ttl: 0, priority: high }
```

For alerts to arrive while the internet is down, turn on the companion app's **persistent connection** on home Wi-Fi.

### Writing guides

Each guide is a JSON file (see `icebox/guides/internet.json`). Steps have `text`, optional `text_if`
(say something else when a condition holds), an optional `check` that ticks itself off, and `choices`
of `[label, target, condition?]`. Targets are another step or `@close`, `@message`, `@lights`, `@contacts`,
`@library`, `@library:<shelf>`, `@guide:<id>`. Conditions: `internet_ok`, `internet_down`, `router_ok`,
`router_down`, `home_ok`, `services_down`, `drill`, `ice`, `has_library`, `has_movies`. `{contact}`,
`{router}`, `{user}` and `{down}` are filled in. `summary` lines go on the printed sheet. The `/ops` editor
validates a guide before saving it.

## API

| Method | Path | |
|---|---|---|
| GET | `/api/state` | Plain-language status (what the desktop shows) |
| GET | `/api/config` | Names and links for the front end |
| GET | `/api/ops` | Raw technical state |
| POST | `/api/lights` | `{"group": "living", "on": true}` |
| POST | `/api/message` | `{"text": "I'm OK"}` |
| POST | `/api/drill` | `{"on": true}`: start or stop a practice drill |
| GET | `/api/guides` | All guides |
| POST / DELETE | `/api/guides/<id>` | Save a guide / revert to built-in (PIN header `X-Ops-Pin` if set) |
| GET / POST | `/api/contacts` | Important numbers |
| GET | `/api/library` | Shelves with resolved Kiwix books |

## Security

ICE BOX has **no login**. Anyone who can reach the port can switch the configured lights, send messages
and start a drill. That's deliberate, because the person using it in an emergency shouldn't need a password.
The guide and numbers editors can be protected with `ops_pin`. **Keep it on your LAN** (or VPN). Don't port-forward it. Give it a non-admin, local-only HA user, as above.

## Roadmap

- ~~Guides as editable files, with an editor on the operator page~~ (done)
- Power: UPS (NUT) and portable solar generator battery level, hours left, and a "stretch the battery" button that shuts down non-essential machines
- Off-grid messaging over Meshtastic
- ~~The library sorted into topics~~ (done)
- Local voice and AI answers grounded in the offline library

## Meet Hugo

<img src="docs/hugo-avatar.png" width="160" align="right" alt="Hugo the yeti">

*(Hugo was called Frosty until v0.3.x; same yeti, new name.)*

Hugo is a yeti because a household helper for emergencies should feel calm and friendly, not like a
control room. He's drawn entirely in code (`icebox/static/hugo.js`), so there are no image files to load,
he stays crisp at any size, and you can restyle him. He has three moods: **happy** (all good),
**thinking** (something needs a look) and **alert** (ICE mode). He blinks, bobs, waves when he has
something to say, and hops when it's urgent.

Feel free to use Hugo as an avatar or sticker for your own ICE BOX: `docs/hugo-avatar.png`.

## Credits and inspiration

ICE BOX stands on the shoulders of these projects:

- **[SquachWatch-CYD](https://github.com/skizzophrenic/SquachWatch-CYD)** by TalkingSasquach
  ([@skizzophrenic](https://github.com/skizzophrenic)), the main inspiration. Its throwback
  look and a friendly, Clippy-style character that walks the user through what's happening are the direct
  inspiration for Hugo and the retro desktop. It showed that a little character makes technical things
  approachable. If you have a CYD or a LilyGo T-Watch, go check it out.
- **[Project N.O.M.A.D.](https://github.com/Crosstalk-Solutions/project-nomad)** by Crosstalk Solutions. It
  proved there's real appetite for offline-first home servers (offline Wikipedia, maps, local AI). ICE BOX aims
  to be the household-facing companion to that kind of setup: it doesn't replace the library, it tells
  people what's going on and what to do.
- **[Cairn](https://github.com/dbeley/cairn)** by dbeley, a declarative take on the same offline-server idea.
  It helped clarify the gap ICE BOX fills: a link dashboard isn't guidance.
- The classic **Office Assistant** from late-90s desktops, for proving that a helper in a speech bubble is
  instantly understood, even if it was sometimes annoying. Hugo tries hard to only speak when it matters.
- The projects ICE BOX builds on or recommends pairing with: [Home Assistant](https://www.home-assistant.io),
  [Uptime Kuma](https://github.com/louislam/uptime-kuma), [Kiwix](https://kiwix.org),
  [Jellyfin](https://jellyfin.org), [ntfy](https://ntfy.sh) and [Meshtastic](https://meshtastic.org).

Built with help from [Claude Code](https://claude.com/claude-code).

## Contributing

Ideas, guides and translations are very welcome. Open an issue or a pull request. ICE BOX's rule of thumb: if a
non-technical person under stress wouldn't understand a sentence on the home side, it needs rewriting.

The live demo is the real front end plus `demo/demo.js`, which answers the API in the browser. Build it with
`python3 demo/build.py` (output in `site/`); GitHub Actions publishes it to Pages on every push to `main`.

## License

MIT. Hugo is part of the project and covered by the same license.
