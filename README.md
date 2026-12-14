# Bingxi Li · Robot learning and embodied AI

Static personal portfolio at [abbott400097.github.io](https://abbott400097.github.io/). GitHub Pages serves the root of the main branch.

For camera support, serve the source over HTTPS or run `python3 -m http.server 8000 --bind 127.0.0.1` in this directory. No install or build is required. All assets, the PDF and Three.js are local. External project and lab links need internet access.

## Site layout

The personal site lives at the root. `UNC/`, `final-study/` and `project/` are separate course pages with their own assets and URLs. Retain those directories when copying a portfolio-only release into this repository. The root files `extras.js`, `fx.js`, `hero3d.js`, `more.js` and `sim.js` belong to the previous layout and are no longer loaded by the homepage.

## Interactions

Drag the palm to rotate it, or tap to grasp and release. Hover and select the projected orbits individually. With the hand focused, [ and ] cycle through the tracks and Escape clears the selection. Focus it to use arrow keys or Home. Use X-ray to inspect each joint chain. The sound control is opt-in. The motion control pauses the scene. The interface respects reduced motion and suspends the hero when a dialog takes focus or the scene leaves the viewport. Swipe the project carousel and drag the skills diagram in About.

Select Play to start three rounds. Tap the hand, select Catch or press Space when the two rings meet. The closing rings synchronize the drop and finger motion. At contact, the wrist settles and the English i dots and the three score markers record the result. A perfect catch earns 100 points and a gold star, a regular catch earns 60 and a mint check, and a miss gets zero and a coral cross. On a miss, the block rolls off the palm before a new one drops in from above.

Each perfect catch sweeps light across the page and builds up a gold finish. The first exposes a second crystal and a beveled serif face. The second adds an independent cuff, rose-gold italic lettering and an extra orbit. The third adds a mechanical dial and a deeper engraved display face. Each face shares a cap line and baseline. Chinese uses one design with changing ink. The fixed score display shows the 300-point target from the first round. The catch button samples the frame on press. Misses leave earned levels intact. Leaving the game keeps the finish for the current page. Replay or reload to return to silver.

The pause control suspends the current round. In reduced motion, watch for the cue light. Escape exits. The challenge is a timing game for visitors and does not measure the performance of a policy.

Both addresses in Contact are mailto links. The adjacent controls copy each address. If the browser blocks copying, the address is selected for manual copying.

## Mirror mode

At the end of any game, choose Mirror my hand. Other entry points include the Hand lab header, the Teleoperation link, the quick menu (M), and `#mirror`. The invitation previews a procedural gesture. Only the Enable camera button requests video. Audio is disabled. Closing the dialog, hiding the document, stopping the camera or leaving the page ends the stream. Delayed permission responses are discarded after cancellation. Tracking requires a supported browser with a secure origin, a working camera, WebAssembly and a worker with graphics support.

The worker loads a local MediaPipe runtime, one compatible WebAssembly variant and a hand detector on demand. No frames or landmarks leave the device. It sends 21 landmarks for one hand to the renderer, which smooths the wrist orientation and maps the finger angles onto the model. It can lose track with occlusion, foreshortening or poor lighting. This is a visual approximation for visitors. No physical robot is connected.

The source ZIP is the portfolio only. Start the local server above and visit localhost on port 8000. The standalone HTML embeds the model and both runtime variants for offline use. Its camera feature depends on browser support for local file permissions and gzip decompression.

## Editing

- `signature.css` and `orbit.js` implement the Space Grotesk wordmark, responsive playing controls, and timing game. The score lives in memory only.
- `contact.css` styles the two contact rows. For address updates, change the corresponding link text, mailto URL and JSON-LD in `index.html`.

- `mechanism.js` builds the hand. `stage.js` handles the lighting, camera and joint view. `crystal.js` defines the cube shader. `atmosphere.js` draws the trails, stars and orbital paths.
- `motion.js` coordinates animation, input, audio and the fallback. For browsers without WebGL 2 or using ?flat, `poses.js` supplies 66 synchronized frames. A further 50 frames load from `assets/scan-poses.js` on the first X-ray request. Starting a game with motion enabled in fallback mode loads four result poses and two 65-frame roll-and-refill sequences from assets/spill-poses.js. In fallback mode the hand uses discrete angles and fixed grasp frames.
- `assets/mirror.js`, `assets/retarget.js`, `assets/vision/tracker.js` and `assets/mirror.css` handle the optional live mirror. Runtime provenance, version and Apache license are under `assets/vision/`.
- `editorial.css` defines the topic strip and headings. `assets/editions.js` and `assets/editions.css` implement the three independent project studies. The illustrations are interactive interpretations of the linked work.
- `night.css` defines the visual treatment. `atlas.js` and `projects.js` enhance existing content with the skills network and project carousel.

- `index.html` holds the English page and Chinese translations in the data-zh attributes.
- `site.js` holds case studies, keyboard navigation, language and theme settings and the dialog logic. The page defaults to English and remembers the language and color choices locally when storage is available.
- `site.css`, `memory.css`, `memory.js`, `figures.js` and `campus.js` implement the visual system, figures and the paired gripper demonstration.
- `lab/` contains the 20-target kinematic demo, its WebGL renderer, a 2D fallback and local Three.js. Controls include orbit, manual grasp, turn, pause, timeline, mute and reset.
- `Bingxi_Li_CV.pdf` is unchanged from the public site. Replace it when updating the CV. The canonical and sharing URLs still point to the original GitHub Pages origin.
- `og.jpg`, `assets/mark.svg` and `apple-touch-icon.png` are the sharing and icon assets.

## Navigation

The original #research, #vla-memory, #projects, #card-pi0, #card-fm, #card-signal, #education, #skills, #honors, #pi0-details and #signalmap-details anchors remain. New entry points include #memory-details, #models-details, #about, #contact and #simulator. The lab can be opened with ?flat#simulator for a 2D check. Use ?lang=zh to open Chinese directly. Press Ctrl K, Command K, / or ? for the quick menu. Escape dismisses it.

## Research and credits

The benchmark comparison refers to existing checkpoints on the original CV. The paired grippers illustrate a research question. The hand model plays a kinematic sequence. Neither is a learned policy replay. The 73% figure reflects positive goal progress in an unreproduced historical run. Project results are from the existing site and https://github.com/Abbott400097/openpi-dexterous-public.

The three English wordmarks in assets/lettering.js use Bodoni Moda, Cormorant Garamond Italic and Cinzel Decorative. The Chinese title uses Noto Serif CJK SC. The topic strip pairs Syne, Instrument Serif, Michroma, Barlow Condensed, Fraunces, Unbounded and IBM Plex Mono. See the SIL OFL notices in assets/fonts. The bevels and engraving patterns are in assets/engrave.js.

The hero uses a procedural five-finger model with a custom glass material and light environment. Its release and grasp are choreographed for storytelling. The lab is a separate interactive kinematic study. The hand study plate was rendered from the included model. The campus plate uses simplified building footprints from https://github.com/Abbott400097/Signal-Map, © OpenStreetMap contributors under ODbL 1.0. See https://www.openstreetmap.org/copyright and the data in campus.js. Building heights and event markers are illustrative.

Space Grotesk, Geist, Instrument Serif and IBM Plex Mono are included under SIL OFL. Three.js 0.180 is included under MIT. License files are under assets/fonts/ and lab/.
