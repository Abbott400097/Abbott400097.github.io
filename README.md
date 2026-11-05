# Bingxi Li, personal site

A single-page research site. Plain static files, no build step.

## Files

| File | What it does |
| --- | --- |
| `index.html` | All page content and styles |
| `sim.js` | Shadow Hand kinematics, the block-rotation motion, camera, and the 2D fallback renderer |
| `hero3d.js` | WebGL hero (three.js 0.180 from jsDelivr). Falls back to the 2D sketch when offline, without WebGL 2, or with `?flat` in the URL |
| `fx.js` | Card tilt, cursor trail, counters, the small sim screens, the particle field in the π0 panel |
| `extras.js` | Boot screen, command menu, theme switch, odometer numbers, skill graph, confetti |
| `more.js` | Sound (off by default), project detail panels, chart tooltips, the ablation slope chart, live GitHub activity, section dots, keyboard shortcuts |
| `Bingxi_Li_CV.pdf` | The CV linked from the page |
| `og.jpg`, `apple-touch-icon.png` | Link preview image and home-screen icon |

## Run it locally

Double-click `index.html`, or serve the folder:

```
python -m http.server 8000
```

then open http://localhost:8000. The 3D hero needs an internet connection to load three.js; without one you get the 2D version.

## Publish on GitHub Pages

1. Create a repository named `<your-username>.github.io`.
2. Put every file from this folder at the root of that repository and push.
3. In `index.html`, change `<meta property="og:image" content="og.jpg">` to the full URL, for example `https://<your-username>.github.io/og.jpg`. Link previews on chat apps and social sites need an absolute URL.

## Edit the content

- Text lives in `index.html`: the hero, the four highlight numbers (`.stats`), Research, Projects, Education, Skills, Honors, and the footer. Change "Updated October 2026" in the footer when you edit.
- Replace `Bingxi_Li_CV.pdf` to update the CV. Keep the file name or update the three links to it.
- The skill graph nodes are listed in `extras.js` (`const N = [...]`). Keep them in sync with the Skills chips.
- The boot screen lines are in `extras.js` (`const lines = [...]`).

## Things visitors can do

- Click the hand or "Turn the block" to rotate the block; click the floor to send a ripple; drag to orbit the camera. While the block turns, rings ahead of each fingertip show where it will be over the next 0.5 s.
- "Teleop" lets the mouse drive the hand: up and down to grasp, sideways to lead with one finger.
- Ctrl K (⌘K on Mac) or `/` opens the command menu; `?` lists the shortcuts.
- The speaker button turns on synthesized sound: the hand hums with its joint speed, and medals chime.
- "All strategies and lessons" and "Features and data" open detail panels. They can be linked directly with `#pi0-details` and `#signalmap-details`.
- Project cards show when each repository was last pushed, fetched live from the GitHub API (hidden if the request fails).
- Click the name in the hero to scatter the letters.
- ↑ ↑ ↓ ↓ ← → ← → B A makes the hand wave.
- Clicking a medal in Honors flips it.

People who set "reduce motion" in their operating system get a calm version: no boot screen, no automatic animation, everything visible from the start.

## Credits

three.js (MIT license). Archivo and Source Serif 4 from Google Fonts (SIL Open Font License). The π0 results come from the README of [openpi-dexterous-public](https://github.com/Abbott400097/openpi-dexterous-public).
