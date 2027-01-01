# AI coding agent instructions — Rahul Gembali portfolio

This is Rahul's personal portfolio. Work in **this repository only**. Do not modify the separate strike-x105, Ananta, CampusQuiz or other demo repositories unless Rahul explicitly asks. Preserve the existing cinematic design, responsive layouts, motion and accessibility unless asked to redesign them.

## Start here, not with a full repository scan

1. Read this file and [CODEMAP.md](CODEMAP.md).
2. Match Rahul's requested `/sections/<name>` or plain-language section name to the smallest source folder. Read only that folder and the shared modules it imports. For content changes start with the relevant `data.js` or `section.html`.
3. Avoid scanning binary assets, fonts, the generated site, or the vendored `mecha/three.js`. Only inspect the robot engine for robot-specific work.
4. Make the change in source. Do not hand-edit generated `/index.html`, `/site.css`, or `/app.js`; they are overwritten by the build.
5. Run `python scripts/build.py`, then `python scripts/build.py --check` and `python -m unittest discover -s tests`. Serve with `python -m http.server 8000`. Test the changed section on mobile and desktop and, when relevant, keyboard, reduced motion and neighboring sections.
6. Commit the source **and generated files** together. GitHub Pages publishes from the root of main. Keep the current Pages URL and relative asset paths.

## Section boundaries

- Each section is self-contained under `/sections/<name>/`: `section.html` for markup, `style.css` for its CSS, optional `data.js` for content, `index.js` exporting `init()` for behavior, `motion.js` exporting `motion()` for section-specific effects.
- `/site.config.json` sets the section order and enabled state. To hide a whole section set `enabled:false`; to add one create a new folder and register its unique name and anchor. It must work when neighboring sections are disabled. To permanently delete, first disable, test, then delete the folder (keep its disabled configuration entry to remove old navigation links).
- Shared components and utilities live in `/shared/`. The single robot renderer and controls live in `/mecha/`. Do not duplicate either across sections.
- Do not add build dependencies, backend services, subscription requirements, or runtime remote code without asking Rahul. Assets and fonts are local; use relative paths for GitHub Pages.
- Keep existing factual claims accurate. Do not invent certificates, rankings, dates, qualifications, or employer details. Certificate files must be redacted before publishing.
- Preserve the existing separate project links. Do not embed CampusQuiz; it is intended to open in a new tab.
- Existing custom CSS cascade slots preserve the exact order of the original styles. Make local CSS edits inside the relevant slot or append overrides in `sections/<name>/overrides.css`. Read CODEMAP for details.
