# Rahul Gembali

[Open the portfolio](https://rahul-gembali.github.io/portfolio/) · [Explore Mecha Lab](https://rahul-gembali.github.io/strike-x105/)

A student portfolio for games, interfaces and experiments in creative development. This is a standalone static project. It ships the Three.js model, fonts and previews locally. The separate Mecha Lab site is only needed for the full viewer link and its archive demo.

## Run or publish

Run `python -m http.server 8000` from this folder, then open http://localhost:8000. No build, API keys or database are needed. GitHub Pages publishes from the root of `main`. A secure origin is necessary to use the phone sensors.

- Move the cursor or drag on the robot. On a phone, press Tilt while holding the device comfortably. The target button resets the neutral angle. The pause button stops tracking.
- Use the featured project controls or arrow keys to change projects. Each screenshot has its own image element, preventing stale previews during slow downloads. Live preview loads the selected Pages app only on request. Closing the dialog removes the embedded document.
- Filter the project archive, open a study or select a milestone. The close control and Escape dismiss the dialog. Reduced motion switches the scroll sequence to a static gallery.

## Maintenance

- Edit the name, introduction, experience and contact details in index.html. 2030 is an estimated graduation year.
- app.js contains the featured work, case studies, archive and milestones. To attach a certificate, redact personal identifiers, add the image to assets and set the corresponding milestone's image property, for example `image:'assets/ignite.webp'`. Until then the cards are illustrated summaries.
- mecha/portrait.js moves a single canvas between two stages. Keep the camera at Z = 3500 in both stages, matching the projection in mecha/foundry.js. Check WebGL and the fallback independently because the fallback does not use camera Z. Check both hero and gallery on portrait and landscape screens. The bundled WebP portraits also cover startup.
- The robot is an unofficial fan interpretation of the Strike Gundam, adapted from my Mecha Lab viewer. The character and associated designs belong to their respective rights holders. Space Grotesk, IBM Plex Mono and Three.js license files are included.

## Motion

Click or tap the robot to replay its power-up. The warm sweep is shaded on the animated geometry. Tilt mode takes priority over the replay hotspot. Scroll through Milestones to orbit the model. A reduced-motion preference removes the entrance effects, orbit and automatic animations.

The archive scrubs a 16-frame preview sampled from my F1 Kinetic Scroll image sequence. The local WebP sheet loads as the archive approaches, unless reduced motion or data saving is enabled. Scroll in either direction, or move the pointer across the thumbnail. The full project still uses all 96 frames.
