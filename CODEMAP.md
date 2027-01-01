# Portfolio source map

Use these repo-root slash paths in coding-agent requests. The compiled static pages are not the edit targets.

| Request/path | Owns |
| --- | --- |
| `/sections/hero` | Name, introduction, CTA, navigation, portrait host, robot control UI and hero effects |
| `/sections/work` | Featured projects, theme-specific visuals, screenshots, live preview and case studies |
| `/sections/archive` | Smaller projects, categories, archive cards, scroll-driven F1 frame sequence |
| `/sections/journey` | Education, hackathon and internship timeline |
| `/sections/milestones` | Scroll gallery, achievement/certificate records, card motion, second robot host |
| `/sections/credentials` | Secondary certificate cards and early interests (including application-only activities) |
| `/sections/about` | Biography and learning interests |
| `/sections/contact` | Email, copy button and social links |
| `/site.config.json` | Enable, disable, add, and order sections |
| `/shared/template.html` | HTML shell, metadata, favicon, fonts |
| `/shared/icons.html`, `/shared/dialog.html`, `/shared/dialog.js` | Shared icons, accessible modal, zoom viewer, live iframe |
| `/shared/style.css`, `/shared/animation.js`, `/shared/springs.js`, `/shared/ui-motion.js`, `/shared/robot-effects.js`, `/shared/dom.js` | Theme tokens, common UI, shared CSS, effect helpers, event contracts and utilities |
| `/shared/fullscreen.js` | Whole-page fullscreen, hero and scrolling dock controls, permission/error feedback |
| `/mecha` | Shared 3D engine, joints, paint, geometry, pointer and tilt tracking |
| `/assets`, `/fonts`, `/brand.svg` | Static media & identity |
| `/scripts/build.py`, `/tests` | Build and modularity checks |

## Common requests

- **Add a featured project:** `/sections/work/data.js`. Duplicate an entry with a unique key; use its key for `assets/<key>.webp`. Add title, label/category, repo name, CTA, tech, alt, summary and story. The list, counters and arrows derive from data. Set `embed:false` if the live page disallows frames. Optional `theme:'ananta'`, `'kestrel'` or `'campus'` reuses an existing visual theme. For a new theme, edit only Work's style and motion files. If making it first, update the static no-JS fallback in Work's markup too.
- **Add a small project:** `/sections/archive/data.js`. Append `[id,title,category,repo,description]` and a matching `assets/<id>.webp`. Existing categories are Motion, Games and Tools. Add new category buttons in Archive's HTML if needed.
- **Add a certificate:** `/sections/milestones/data.js`. Add a redacted scan to `assets/` then set `image:'assets/filename.webp'` on the matching record. For a new record provide title, label, stamp, subtitle, details, paper color and optional illustration index (`art:0`, 1 or 2), glow, projectRepo and projectCta. The card list, page buttons and scroll positions are computed from the record count. The gallery pairs consecutive entries into simultaneous left/right flight lanes. All scans have direct-access buttons and full-screen zoom. Earlier achievements are appended from `/sections/credentials/data.js`; that optional static section is disabled by default to avoid duplication. Keep labels short. The paired active capsules use the responsive spring helper in `/shared/springs.js`; the gallery keeps its original scroll-controlled card transforms.
- **Add an earlier or secondary certificate:** `/sections/credentials/data.js`. Supply title, issuer, status, description, accent and optional image. These records appear in Milestones even when the optional Early explorations section is hidden. Do not attach application forms with private data; label application-only records accurately. Current public certificate scans are in `assets/certificates/`. Keep originals private, use upright copies, redact personal identifiers and strip metadata.
- **Change college details:** `/sections/journey/section.html`. For bio use `/sections/about/section.html`.
- **Hide the certificate section:** set Milestones `enabled:false` in `/site.config.json`, rebuild. The hero remains functional; conversely, if Hero is disabled, Milestones still hosts the robot (without the hero tilt/pause controls).
- **Change section order:** reorder records in `/site.config.json`. Navigation to disabled sections is removed; the back-to-top and skip links are repaired.
- **Add a Skills section:** create `/sections/skills/section.html` with a root element `<section id="skills">`, and `style.css`. Optional `index.js` exports `init()`; optional `motion.js` exports `motion()`. Add `{"name":"skills","anchor":"skills","enabled":true}` in the desired position in the config array. Add a link in the Hero navigation if desired. Scope new styles and JS to the Skills section.

## How styling and builds work

The original CSS had three sequential sheets with responsive overrides. To preserve their cascade exactly, existing CSS is stored in ordered `/* @slot 123 */` blocks inside each section's style file, including shared styles. The builder merges active blocks numerically into `site.css`; **do not renumber or duplicate existing slots**. A new section's ordinary (unmarked) CSS is appended after the existing cascade. For additional local styles on old sections, use `overrides.css` in the section folder, or place additions inside an existing slot that belongs to it. Mixed selectors that genuinely serve multiple sections stay in shared/style.css. All CSS URLs remain relative to the site root because the final CSS is published there.

The Python standard-library builder assembles HTML at build time, so there is no fragment-fetch delay or runtime framework. The generated app imports only the enabled sections' entry/motion modules; an import map versions their transitive module dependencies to prevent stale cached releases; all init functions run before motion. A shared dialog and animation helpers are reused rather than copied.

## Robot and event contracts

Hero and Milestones share one Three.js canvas. `mecha/portrait.js` transfers it between visible hosts and manages rendering, input and reduced motion. It also supports either host independently. `mecha/tilt.js` owns sensor calibration and tilt mode; pointer input must not override tilt. On touch devices, tilt automatically starts when sensor permission is implicit; permission-gated browsers require a deliberate button tap. The gallery uses a torso camera rather than the previous full-body view. Keep camera Z = 3500 consistent with the shader projection in `mecha/foundry.js`. Check WebGL and software fallback independently.
- `portfolio:dialog` detail boolean pauses/resumes the robot.
- `portfolio:story` detail index controls gallery focus; `portfolio:orbit` detail radians changes gallery view.
- `portfolio:ignite` detail gallery boolean triggers ring effects.
- `portfolio:project` detail project key triggers the Work transition.

For UI motion: `springIn` and `revealCascade` in `shared/animation.js` provide finite staggered entrances; `springPills` in `shared/springs.js` handles measured elastic selection indicators (one for Archive, two for Milestones). CSS keyframes live in each section's overrides. Fullscreen uses the browser's document-level API. Reduced-motion preferences disable the extra effects.

All paths shown start at the repository root, not the computer's filesystem root.
