# Rahul Gembali

**Live portfolio:** https://rahul-gembali.vercel.app/

[Open the portfolio](https://rahul-gembali.github.io/portfolio/) · [Explore Mecha Lab](https://rahul-gembali.github.io/strike-x105/)

A student portfolio for games, interfaces and experiments in creative development. This is a standalone static project. It ships the Three.js model, fonts and previews locally. The separate Mecha Lab site is only needed for the full viewer link and its archive demo.

## Run or publish

Run `python -m http.server 8000` from this folder, then open http://localhost:8000. The published files are ready to serve; no runtime build, API keys or database are needed. After editing source files, run the dependency-free Python builder. GitHub Pages publishes from the root of `main`. A secure origin is necessary to use the phone sensors.

- Move the cursor or drag on the robot. On a phone, tilt starts by default when motion sensors are available; hold the device comfortably for calibration. If the browser requires permission, tap Enable tilt. The target button resets the neutral angle. The pause button stops tracking.
- The fullscreen corner button enters or exits whole-page fullscreen; it remains available when scrolling. Some mobile browsers and in-app viewers block this feature, in which case the interface explains the limitation.
- Use the featured project controls or arrow keys to change projects. Each screenshot has its own image element, preventing stale previews during slow downloads. Live preview loads the selected Pages app only on request. Closing the dialog removes the embedded document.
- Filter the project archive, open a study or select a milestone. The close control and Escape dismiss the dialog. Reduced motion switches the scroll sequence to a static gallery.

## Maintain or extend

Start with [AGENTS.md](AGENTS.md) and [CODEMAP.md](CODEMAP.md), which give coding agents exact section paths, dependencies and examples. The eight sections live under `sections/`: hero, work, archive, journey, milestones, credentials, about and contact. Their order and visibility are controlled by `site.config.json`. Edit each section's own source rather than the generated root files.

```sh
python scripts/build.py
python scripts/build.py --check
python -m unittest discover -s tests
python -m http.server 8000
```

Commit the generated `index.html`, `site.css` and `app.js` with the source changes. GitHub Pages serves them directly. No remote project needs to change.

The Vault uses upright copies of genuine certificates, with personal identifiers redacted where needed. Application-only activities are identified as such; private source forms are not included. The expected 2030 graduation date is an estimate.

The robot is an unofficial fan interpretation of the Strike Gundam, adapted from my Mecha Lab viewer. The character and associated designs belong to their respective rights holders. Space Grotesk, IBM Plex Mono and Three.js license files are included.

## Motion

Click or tap the robot to replay its power-up. The warm sweep is shaded on the animated geometry. Tilt mode takes priority over the replay hotspot. Scroll through the Vault to fly past certificates and small-project previews in staggered perspective paths, departing to either side, above or below the large upper-body robot. The same section reuses archive thumbnails and genuine certificate scans; no duplicate project content needs to be maintained. Tap a visible card or use the rail or All directory to inspect a certificate, see a project preview and open its live site or source. Reduced motion and short landscape viewports render a static grid. The elastic selection capsules, staggered typography and control recoil use local CSS and Web Animations without extra dependencies. A reduced-motion preference removes the entrance effects, orbit and automatic animations.

The archive scrubs a 16-frame preview sampled from my F1 Kinetic Scroll image sequence. The local WebP sheet loads as the archive approaches, unless reduced motion or data saving is enabled. Scroll in either direction, or move the pointer across the thumbnail. The full project still uses all 96 frames.
