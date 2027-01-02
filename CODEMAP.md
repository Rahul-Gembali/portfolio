# Portfolio source map

Use these repo-root slash paths in coding-agent requests. The compiled static pages are not the edit targets.

| Request/path | Owns |
| --- | --- |
| `/sections/hero` | Name, introduction, CTA, navigation, portrait host, robot control UI and hero effects |
| `/sections/work` | Featured projects, theme-specific visuals, screenshots, live preview and case studies |
| `/sections/archive` | Smaller projects, categories, archive cards, scroll-driven F1 frame sequence |
| `/sections/journey` | Education, hackathon and internship timeline |
| `/sections/milestones` | The Vault: scroll tunnel, certificates and small projects, card motion, second robot host |
| `/sections/credentials` | Secondary certificate cards and early interests (including application-only activities) |
| `/sections/about` | Biography and learning interests |
| `/sections/contact` | Email, copy button and social links |
| `/site.config.json` | Enable, disable, add, and order sections |
| `/shared/template.html` | HTML shell, metadata, favicon, fonts |
| `/shared/boot.html`, `/shared/boot.css`, `/shared/boot.js` | First-visit loading screen, first-frame readiness, bounded fallback/skip |
| `/resume/data.json`, `/resume/style.css`, `/scripts/build_resume.py` | Résumé content, web view and one-page PDF generator |
| `/robots.txt`, `/sitemap.xml`, `/shared/profile.json` | Search crawler access, generated sitemap, and verified profile identity |
| `/projects/data.json`, `/projects/style.css` | Static search-friendly project case studies, links, screenshots, and design |
| `/scripts/share-card.html`, `/assets/social-preview.jpg` | Editable social share artwork and 1200×630 JPEG served to link unfurlers |
| `/shared/icons.html`, `/shared/dialog.html`, `/shared/dialog.js`, `/shared/overrides.css` | Shared icons, glass modal, zoom viewer, live iframe |
| `/shared/style.css`, `/shared/animation.js`, `/shared/springs.js`, `/shared/ui-motion.js`, `/shared/robot-effects.js`, `/shared/dom.js` | Theme tokens, common UI, shared CSS, effect helpers, event contracts and utilities |
| `/shared/fullscreen.js` | Whole-page fullscreen, hero and scrolling dock controls, permission/error feedback |
| `/mecha` | Shared 3D engine, joints, paint, geometry, pointer and tilt tracking |
| `/assets`, `/fonts`, `/brand.svg` | Static media & identity |
| `/assets/favicon.svg`, `/favicon.png`, `/favicon.ico`, `/apple-touch-icon.png` | Square RG search favicon and browser/home-screen icons |
| `/scripts/build.py`, `/tests` | Build and modularity checks |

## Common requests

- **Update résumé:** edit `/resume/data.json` and run `python scripts/build_resume.py` (optional local ReportLab, not a site-build dependency). Commit `/resume/index.html` and `/resume/Rahul-Gembali-Resume.pdf` with the source. The hero and Contact use relative file links; the view page is intentionally not indexed to keep search focused on the canonical portfolio homepage. Verify the PDF is exactly one page and text can be selected/extracted.
- **Change startup screen:** edit `/shared/boot.*`; the main builder inlines the small controller before first paint when Hero is enabled. The robot emits `portfolio:robot-ready` on its first rendered frame and `portfolio:robot-unavailable` on initialization/import failure. A 12-second timeout and Escape/Skip prevent a blocked site. Anchor links and back/forward navigation bypass the intro. Leave the static poster available for fallback and JS-disabled visitors.
- **Change the public search domain:** update the canonical link, Open Graph URL and absolute social-image URLs in `/shared/template.html`, the sitemap URL in `/robots.txt`, and the URL and identity IDs in `/shared/profile.json` together. The builder generates the sitemap for the homepage and case studies; section hash links are not separate sitemap pages. Preserve the Google verification tag, rebuild, and verify the live preferred domain.
- **Change the search favicon:** update the square 192×192 master `/assets/favicon.svg` (keep the RG mark consistent with `/brand.svg`), then export `favicon.png` (192×192), `favicon.ico` (16/32/48/64) and `apple-touch-icon.png` (180×180). Keep the stable PNG URL referenced in the homepage, case studies and résumé. No icon changes are needed to the hero or social preview.
- **Change share-preview artwork:** edit `/scripts/share-card.html`, open it on a local static server at 1200×630 and capture a JPEG to `/assets/social-preview.jpg`. It reuses the local brand, font and actual 3D render. The `og:image` and `twitter:image` URLs in `/shared/template.html` must be absolute public HTTPS addresses; if the filename changes, update both. Preserve the preview dimensions and test the deployed image independently of the page.
- **Add a full project case study:** add an entry to `/projects/data.json` (unique slug, title, subtitle, summary, repo, CTA, technology, image, alt text and factual sections); run `python scripts/build.py`. The builder generates its standalone HTML, homepage and related-project links and sitemap. Remove generated pages for deleted slugs before publishing. No JS or 3D engine is needed on these pages.
- **Add a featured project:** `/sections/work/data.js`. Duplicate an entry with a unique key; use its key for `assets/<key>.webp`. Add title, label/category, repo name, CTA, tech, alt, summary and story. The list, counters and arrows derive from data. Set `embed:false` if the live page disallows frames. Optional `theme:'ananta'`, `'kestrel'` or `'campus'` reuses an existing visual theme. For a new theme, edit only Work's style and motion files. If making it first, update the static no-JS fallback in Work's markup too.
- **Add a small project:** `/sections/archive/data.js`. Append `[id,title,category,repo,description]` and a matching `assets/<id>.webp`. Existing categories are Motion, Games and Tools. Add new category buttons in Archive's HTML if needed. The Vault automatically reuses the preview, title, description and repo from this entry (except the central Mecha Lab robot).
- **Add a certificate:** `/sections/milestones/data.js`. Add a redacted scan to `assets/` then set `image:'assets/filename.webp'` on the matching record. For a new record provide title, label, stamp, subtitle, details, paper color and optional illustration index (`art:0`, 1 or 2), glow, projectRepo and projectCta. The card list, page buttons and scroll positions are computed from the record count. The Vault mixes certificates with archive previews. Record ordering lives in `/sections/milestones/vault-data.js`; any new records are included automatically. `flight.js` owns the deterministic perspective trajectories, stagger, occlusion and directional exits; `warp.js` owns the scroll-driven Canvas 2D particles. The gallery layout and mobile sizing are in `overrides.css`; `index.js` owns scroll mapping, active record, rail, directory and detail dialogs. All scans have direct-access buttons and full-screen zoom. Earlier achievements are appended from `/sections/credentials/data.js`; that optional static section is disabled by default to avoid duplication. Keep labels short. The active record capsule uses the responsive spring helper in `/shared/springs.js`. Reduced motion or a short viewport displays the records in a static grid.
- **Add an earlier or secondary certificate:** `/sections/credentials/data.js`. Supply title, issuer, status, description, accent and optional image. These records appear in Milestones even when the optional Early explorations section is hidden. Do not attach application forms with private data; label application-only records accurately. Current public certificate scans are in `assets/certificates/`. Keep originals private, use upright copies, redact personal identifiers and strip metadata.
- **Change college details:** `/sections/journey/section.html`. For bio use `/sections/about/section.html`.
- **Hide the certificate section:** set Milestones `enabled:false` in `/site.config.json`, rebuild. The hero remains functional; conversely, if Hero is disabled, Milestones still hosts the robot (without the hero tilt/pause controls).
- **Change section order:** reorder records in `/site.config.json`. Navigation to disabled sections is removed; the back-to-top and skip links are repaired.
- **Add a Skills section:** create `/sections/skills/section.html` with a root element `<section id="skills">`, and `style.css`. Optional `index.js` exports `init()`; optional `motion.js` exports `motion()`. Add `{"name":"skills","anchor":"skills","enabled":true}` in the desired position in the config array. Add a link in the Hero navigation if desired. Scope new styles and JS to the Skills section.

## How styling and builds work

The original CSS had three sequential sheets with responsive overrides. To preserve their cascade exactly, existing CSS is stored in ordered `/* @slot 123 */` blocks inside each section's style file, including shared styles. The builder merges active blocks numerically into `site.css`; **do not renumber or duplicate existing slots**. A new section's ordinary (unmarked) CSS is appended after the existing cascade. For additional local styles on old sections, use `overrides.css` in the section folder, or place additions inside an existing slot that belongs to it. Mixed selectors that genuinely serve multiple sections stay in shared/style.css. All CSS URLs remain relative to the site root because the final CSS is published there.

The Python standard-library builder assembles HTML at build time, so there is no fragment-fetch delay or runtime framework. The generated app imports only the enabled sections' entry/motion modules; an import map versions their transitive module dependencies to prevent stale cached releases; all init functions run before motion. A shared dialog and animation helpers are reused rather than copied.

## Robot and event contracts

Hero and Milestones share one Three.js canvas. `mecha/portrait.js` transfers it between visible hosts and manages rendering, input and reduced motion. It also supports either host independently. `mecha/tilt.js` owns sensor calibration and tilt mode; pointer input must not override tilt. On mobile, tilt is selected by default when sensor permission is implicit; pending tilt waits for late readings without falling back to pointer input. Permission-gated browsers first listen passively (including previously granted access); if a browser requires a new grant, the Enable tilt button requests it on a deliberate tap. Touch-capable desktops can enable tilt manually. Pausing tracking does not change the selected input mode. The gallery uses a torso camera rather than the previous full-body view. `mecha/index-geometry.js` indexes exact duplicate GPU vertex attributes after the AO bake; the original triangle order, normals, material attributes, and shader inputs are unchanged. The CPU rasterizer keeps its original non-indexed triangle data. `shared/frame.js` coalesces Vault layout and the robot draw into the same frame, in that order. The Vault updates only the visible depth range; keep offscreen records inert and free of compositor layers. Keep camera Z = 3500 consistent with the shader projection in `mecha/foundry.js`. Check WebGL and software fallback independently.
- `portfolio:dialog` detail boolean pauses/resumes the robot.
- `portfolio:story` detail index controls gallery focus; `portfolio:orbit` detail radians changes gallery view.
- `portfolio:ignite` detail gallery boolean triggers ring effects.
- `portfolio:project` detail project key triggers the Work transition.

The shared detail dialog uses tinted glass with one bounded backdrop filter and an opaque fallback. Keep certificate/project images unfiltered, and pause the background robot and flight animations while the modal is open.

For UI motion: `springIn` and `revealCascade` in `shared/animation.js` provide finite staggered entrances; `springPills` in `shared/springs.js` handles measured elastic selection indicators (one each for Archive and the Vault). CSS keyframes live in each section's overrides. Fullscreen uses the browser's document-level API. Reduced-motion preferences disable the extra effects.

All paths shown start at the repository root, not the computer's filesystem root.
