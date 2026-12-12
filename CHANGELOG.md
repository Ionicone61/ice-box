# Changelog


## v0.4.0 (2026-12-12)

- **Frosty is now Hugo.** The yeti has a new name everywhere: the UI, the speech bubbles, the README and docs. `frosty.js` is now `hugo.js`. The status API's `frosty` field is now `hugo`; `frosty` is still sent for one release so phones with the old app cached keep working.
- Service worker cache bumped to `icebox-v3` so installed copies pick up the rename.
- **Runs on Windows.** Some homelabs are run from a Windows PC, so `server.py` now works with plain Python on Windows as well as in Docker:
  - The internet check uses Windows `ping` options there. It only counts a real reply: Windows can exit "OK" for "destination host unreachable". It doesn't flash a console window.
  - Times like "7:05 PM" are built without the Linux-only `%-I` / `%-d` formats.
  - The README has PowerShell and autostart instructions.

## v0.3.0 (2026-12-11)

### New
- **`/kiosk` wall-screen shell.** Keep your existing dashboard on the wall screen and toggle to ICE BOX with one tap.
  It switches to ICE BOX automatically in ICE mode or a drill, switches back when it clears, and returns to the dashboard after 10 idle minutes.
  Set `kiosk_panel_url` in `config.json`.
- **Custom Start menu links** (`start_links`): add your own pages, which open in an ICE BOX window or a new tab on phones.

## v0.2.0 (2026-12-11)

### New
- **Six step-by-step guides.** Someone is hurt or sick, the internet is down, the power went out, bad weather is coming, can't reach the admin, and something's not working. They are plain JSON files in `icebox/guides/`, so you can write your own.
- **Guide and numbers editors** on the operator page (`/ops`), with validation and an optional PIN. Your edits are kept separately, and *Revert* restores the built-in version.
- **Library shelves.** Your Kiwix books sorted into topics (Medical, Water & food, Fix it…), each with a search box that searches only that shelf. Use the short book names; ICE BOX finds the current version itself.
- **Important numbers.** A tap-to-call window plus **`/print`**: a one-page *paper ICE BOX* with the numbers and a short version of every guide, for when every screen is dark.
- **Phone alerts.** ICE BOX switches Home Assistant `input_boolean`s for ICE mode and drills, so an HA automation can push "tap for help" notifications that open the right guide.
- **Live browser demo** on GitHub Pages, built from the real front end (`demo/build.py`).

### Upgrading from v0.1
Pull, then add any of the new optional keys to your `config.json` (`library_shelves`, `contacts`, `print_note`, `ha_ice_boolean`, `ha_drill_boolean`, `ops_pin`). All of them are optional, and everything keeps working without them. See the README's configuration table.

## v0.1.0 (2026-12-11)

First public release: Frosty, the ice desktop, the "Are we OK?" panel, ICE mode, the internet guide, drills, messages, lights, the operator page and demo mode.
