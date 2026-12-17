# Bingxi Li · Robot learning and embodied AI

Static personal portfolio at [abbott400097.github.io](https://abbott400097.github.io/). GitHub Pages serves the root of the main branch.

For camera support, serve the source over HTTPS or run `python3 -m http.server 8000 --bind 127.0.0.1` in this directory. No install or build is required. All assets, the PDF and Three.js are local. External project and lab links need internet access.

## Site layout

The personal site lives at the root. `UNC/`, `final-study/` and `project/` are separate course pages with their own assets and URLs. Retain those directories when copying a portfolio-only release into this repository. The root files `extras.js`, `fx.js`, `hero3d.js`, `more.js` and `sim.js` belong to the previous layout and are no longer loaded by the homepage.

## Motion and navigation

The home page opens on the playable hand. Hover an orbit to give it its own momentum. Move to [the motion study](https://abbott400097.github.io/#study) and scroll, drag horizontally, use arrow keys, or play a complete grasp, slip or Perfect catch. A Perfect replay uses the fully gold crystal from the game. After a game the controls show the three most recent outcomes in page memory. Each replay is a reconstruction. No video is stored.

In assets/tide.js, coarse wheel events update a position target in document coordinates. The page eases toward it, preserving direction and momentum across successive wheel events. Fine trackpad input, touch panning, reduced motion and nested scrollers use native scroll. The playhead in assets/cuts.js drives the continuous WebGL joint model in assets/kinetic.js. The six WebP sheets in assets/strip-* provide the faint background exposures and a blended fallback with 81 grasp poses and 64 additional slip poses. A seventh sheet, loaded on the first Perfect catch, contains the gold crystal with fingertip occlusion for each grasp pose.

As the page scrolls, measurement traces give way to a drafting grid, a set of softly coloured prints and the night sky. Read through the projects vertically. On wide displays a single artwork column changes as the text scrolls past. Hover or focus project thumbnails for a live preview. Move over an illustration to magnify details. Three lead cursors and a group of smaller cursors assemble the prints in [Independent builds](https://abbott400097.github.io/#more-work). A frame is drawn and copied. Each title is dropped in place and then aligned. Pairs of pointers resize and centre the discs. Each title shows its offset in CSS pixels until it snaps onto the margin. Three pixel studies develop inside these frames, then break into tiles to reveal the assembly. Six coloured pointers drag twelve parts into their sockets, with a second alignment pass on the palm. The assembled hand is the opening pose of the grip control. A portrait folds into its mirror image, then a swallow follows a path between keyframes. Four local WebP sheets contain the loose parts, their seated positions and 75 grip poses rendered from the homepage model through one camera. They load near this section. If they are unavailable, a vector drawing uses the same joint projections and drag points. The final cursor carries the pixel star to the heading. The desktop sequence lasts just over 12 seconds. One clock controls the pointers, parts, sound cues and final control preview. Choose Skip intro to finish immediately. Drag or use the arrow keys to close a mechanical hand, pass a signal between two profiles or explore the frames of a swallow in flight. Press the star beside the heading to switch between the original prints and the playable pixel studies, even when the page is paused. The 160 × 100 plates share joint samples and paths with the main prints. Replay returns to the original illustrations and keeps your slider settings. The measured selections and the final trip to the heading were inspired by [H. Gu’s Toolbox](https://github.com/WEBGRS/webgrs.github.io/blob/main/index.html#L4608-L4963).

In About, hover or drag tools to light the network. Select an underlined skill to guide the glider to the matching research note. The Old Well responds to the pointer. Click the campus print to send birds into flight. Moving the pointer in About or [Contact](https://abbott400097.github.io/#contact) calls the plane in from a distance. The blue and orange glider banks in along a curve, follows pointer movement and circles a resting pointer. It banks away on leaving the area and turns back if you return mid-flight. Click or tap to send it somewhere. Draw a route by dragging across the open space and replay it with Enter on the flight hint. Mail links, copy buttons and footer controls stay interactive. On touchscreens, vertical swipes scroll the page. Reduced motion turns off free flight.

In [the project globe](https://abbott400097.github.io/#connections), drag to rotate and hover a dot or a label to see its neighbours. Select a record to bring it to the front and unfold the related items. Names beneath the description lead to the next record. During exploration the paper plane folds into an orbiting satellite. It sends a pulse to the selected point. The menu and arrow keys access every record, including those on the far side. Escape releases the selection. The graph links each project to its tools, models and concepts. Trace the 16 marks around the rim to play a melody. Complete a circuit in either direction for a closing chord. Touch users can tap the marks. With the globe focused, use [ or ] to play them in order. Update the bilingual records in `assets/research-map.js`.

[Air Mail](https://abbott400097.github.io/#flight) is a free-flight exploration game. Hold and drag to steer, tap a destination, or use the arrow keys or WASD. Space or the wind icon gives a short boost. The top-right control expands the same playable map. Selecting the globe or leaving the area pauses flight.

Fly over envelopes on the first eight islands in any order to reveal Golden Bough. Open the stamp album with B, or the sea chart with M. Mark a destination to guide the compass. You can return directly to a place you have already visited. Visiting all eight tools in About or collecting eight stamps opens night flight, which has its own geography and collection. A full set of nine stamps unlocks a downloadable postcard. Stamps, chart coverage and position for both maps stay in this browser when local storage is available.

The game draws its own illustrations using Canvas. The flight controls and journal are in `assets/airmail.js`, the water and landmarks are in `assets/sea.js` and `assets/isles.js`, and the flight effects and printed collection are in `assets/postmarks.js`, `assets/postbook.js` and `assets/stamps.js`. The plane and its satellite transform share `assets/wings.js`.

At the foot of [Contact](https://abbott400097.github.io/#contact), choose the up arrow to follow the glider back to the first orbit. The blue and orange paper plane banks through three projected rings. The second turn rolls the plane around its spine. Each wingtip leaves a separate trail. Move the pointer to bend the course. Three perfect catches unlock a gold glider. The final approach follows the current location of the cube. The flight follows the actual page scroll and leaves the game state intact. A wheel, touch, pointer press or Escape immediately gives control back. Reduced motion, forced colours and the site pause setting go straight to the top. The existing sound switch controls takeoff, lift and arrival.

## A flight through the portfolio

A Perfect catch unlocks the Sunrise glider. Two Perfect catches reveal Kite Cay on the globe and open Cloud Run. Tap the next gold marker, select the next stop below the chart or press R to fly through each gate. Cross three gates in order, then land on Kite Cay. Tailwinds assist manual steering. Day and night have separate checkpoints.

Three Perfect catches unlock night flight immediately and add the replayable Return Signal finale under the chart. Use the music switch during night flight to hear the alternate arrangement. Effects follow the separate sound switch. The site respects reduced motion.

Select a project on the globe, follow its link or choose one of the project stars. The stars remember first visits in order. Once every star is lit, Open postcard replays the route over an illustrated landscape. Drag along its timeline, download a 2400 × 1500 PNG or save the standalone silent HTML animation. This postcard and the nine-stamp reward are separate.

The journal in `bl2-voyage-v1` holds the best number of Perfect catches, a flag for landing on Kite Cay, the order of projects visited and the completion date. The current round is temporary. Existing maps and stamps remain in `bl2-post-v1`. Both journals stay in local browser storage when available. Clearing site data clears both collections.

## Interactions

Drag the palm to rotate it, or tap to grasp and release. Hover and select the projected orbits individually. With the hand focused, [ and ] cycle through the tracks and Escape clears the selection. Focus it to use arrow keys or Home. Use X-ray to inspect each joint chain. Reset or Home returns the open hand and cube to their starting pose, with awards and results intact. Sound effects default to on across the site. The first click, tap or key press activates audio without a separate setup step. Use the waveform to mute or restore effects. The site remembers that choice in this browser. Background music is off until you select the musical note. Nodes have pitched tones that pan across the sphere. Pinning a point plays a chord and rotating the sphere gives soft ticks. The original stereo score has eight bars at 69 BPM. The score ducks beneath cues. Audio pauses in hidden tabs. The motion control pauses the scene. The interface respects reduced motion and suspends the hero when a dialog takes focus or the scene leaves the viewport. Swipe across a project illustration and drag the skills diagram in About.

Select **Play catch** on the first screen to start three rounds. The same button turns into Catch and its rings follow the cube’s timing. Tap the hand, select Catch or press Space when the two rings meet. The closing rings synchronize the drop and finger motion. At contact, the wrist settles and the English i dots and the three score markers record the result. A perfect catch earns 100 points and a yellow dot, a regular catch earns 60 and a green dot, and a miss gets zero and a red dot. On a miss, the block rolls off the palm before a new one drops in from above.

Each perfect catch sends a wash of pigment across the page. The suspended eight-faced crystal starts as translucent champagne glass. The first gold turns the core pearl and the edge copper. The second gives it a smoky rose core and gold edge. The third turns the core gold. As the glass turns, the light shifts between honey and raspberry inside the facets. The rose reflection recedes as the core turns gold. Each wordmark keeps the same cap height and baseline. Chinese uses a single design. The target is 300 points. Two ascending notes precede the catch cue. A finished scorecard lets you drag the mechanism freely. Retry keeps the golds and repeats only the other rounds. Start a fresh game from the regular controls or reload to clear the awards.

With effects enabled, entering the English name plays D5, F♯5 and A5. The three dots each have a note. Red plays A4, green E5 and yellow D6. Hover over one to play it or activate a dot to hear the three notes in order starting there. The visible notes also support Tab and Enter.

The pause control suspends the current round. In reduced motion, watch for the cue light. Escape exits. The challenge is a timing game for visitors and does not measure the performance of a policy.

Both addresses in Contact are mailto links. The adjacent controls copy each address. If the browser blocks copying, the address is selected for manual copying.

## Camera game

Select **Camera** beneath the hand, choose Play again with your hand after a game, or open Hand catch in the lab header, Teleoperation in the moving topic strip, the M shortcut in the quick menu or `#mirror`. Before enabling the camera, use Show grip or Open hand to try the illustrated example. The example and the robot follow the same 21 joints. Only Enable camera requests access, with the microphone disabled. After permission, the practice view mirrors the camera feed and overlays 21 tracked joints. The robot follows the hand in a second view. Raise one open hand with your wrist below your fingers and palm facing the camera. Hold it steady until the joints turn green, then make a fist. Both steps must be completed with the same hand. The preview stays open if the hand is turned away, out of frame, lost or already closed. Practice does not use a round or affect the score. After a successful grip, the homepage takes over the same camera session. Reopen your hand to start the first round. Close your fist when the rings align, then reopen to arm the next round. The game uses the first exposure of a confirmed fist for timing. A sustained fist cannot fire again. Losing tracking resets the current approach without scoring.

Camera frames are used locally for the practice preview and tracking only. The hero continues to render the mechanical hand. A palm orientation check prompts for a front-facing, upright hand. The model constrains wrist rotation and follows finger flexion. Without WebGL a canvas drawing follows each finger in practice and pre-rendered grasp poses are used in the game. Choose Stop camera or press Escape to exit early. The camera stops at the final score, on leaving the scene or hiding the document. A stale permission response cannot resume a cancelled session. There is a 60-second timeout when paused or no hand is detected.

On iOS and iPadOS the page starts the local MediaPipe detector on the main thread with an HTML canvas. Other platforms try a worker where supported, then switch to the same local path if initialization or frame transfer fails. The site loads one compatible WebAssembly variant and the hand detector on demand. No frames or landmarks leave the device. The detector returns 21 landmarks for one hand to the renderer, which smooths the wrist orientation and maps the finger angles onto the model. It can lose track with occlusion, foreshortening or poor lighting. This is a visual approximation for visitors. No physical robot is connected.

The source ZIP is the portfolio only. Start the local server above and visit localhost on port 8000. The standalone HTML embeds the model and both runtime variants for offline use. Its camera feature depends on browser support for local file permissions and gzip decompression.

## Adding a project

Add one object to `window.networkWorks` in [assets/research-map.js](assets/research-map.js). Replace the sample text and URL before publishing. Each entry needs a permanent lowercase slug, an English title and summary, and a working HTTPS URL or local fragment. The Chinese copy, tool list and year are optional.

```js
{
  id: 'robot-vision',
  name: 'Robot Vision', zh: '机器人视觉',
  en: 'Describe the experiment and what you learned.',
  cn: '写下实验内容和得到的结论。',
  section: 'build',
  link: 'https://example.org/robot-vision/',
  year: '2027',
  tools: ['Python', 'PyTorch'],
},
```

| Section | Appearance |
| --- | --- |
| `build` (default) | An Independent builds card below the original interactive prints. Set `source` for a separate repository link. |
| `selected` | A featured poster with thumbnails, keyboard and touch navigation. Optional `short`, `shortZh`, `category` and `categoryZh` customize the navigation. |
| `orbit` | A globe entry only. |
| `native` | Reserved for existing hand-built demos and case studies with their own HTML. |

Every row appears on the globe and contributes a star to the postcard. New tool names get a generic description. To personalize one, add its English and Chinese text to `window.networkTools` in the same file. Cards receive a drawing based on the id. Set `cover` to a local image such as `assets/robot-vision.webp` to replace it. The drawing remains if loading fails. A custom simulation still needs its own code.

Keep the same id when renaming or reordering a project. Visitors retain their earlier stars and can reopen their previous postcard while discovering new work. The current route updates when they finish. The original ten numeric save keys map to their historical projects in `assets/voyage.js`.

Preview on localhost. Check the new card and the globe in both languages. Open the project and confirm its star lights up. The browser console lists skipped projects with duplicate ids, incomplete text or invalid destinations. No counters, thumbnails or timelines need manual edits.

### Open source contributions

The Open source section reads globe entries with a `pull` field. Set `pull` to the upstream repository label and `link` to the exact public pull request. Use a formatted string for `metric` and pairs of English and Chinese strings for `subject` and `outcome`. Describe the scope of the measurement in the outcome. The illustrations explain the methods. The validation results come from the linked pull requests.

The `diagram` key selects a drawing registered in `window.studies`. The current keys are `handoff` (study-gripper.js), `tetra` (study-tetra.js) and `field` (study-field.js). Load any new drawing script before `assets/contributions.js` and set its palette, duration and stage labels there. The shared controls handle playback, replay, horizontal dragging and keyboard navigation. With reduced motion, each illustration starts on a still frame.

## Editing

- `signature.css` and `orbit.js` implement the Space Grotesk wordmark, responsive playing controls, and timing game. The score lives in memory only.
- `contact.css` styles the two contact rows. For address updates, change the corresponding link text, mailto URL and JSON-LD in `index.html`.

- `mechanism.js` builds the hand. `stage.js` handles the lighting, camera and joint view. `crystal.js` defines the cube shader. `atmosphere.js` draws the trails, stars and orbital paths.
- `motion.js` coordinates animation, input, audio and the fallback. For browsers without WebGL 2 or using ?flat, `poses.js` supplies 66 synchronized frames. A further 50 frames load from `assets/scan-poses.js` on the first X-ray request. Starting a game with motion enabled in fallback mode loads four result poses and two 65-frame roll-and-refill sequences from assets/spill-poses.js. In fallback mode the hand uses discrete angles and fixed grasp frames.
- `assets/audio.js` synthesizes game feedback and background music.
- `assets/mirror.js`, `assets/retarget.js`, `assets/handplay.js`, `assets/vision/tracker.js` and `assets/mirror.css` handle the optional hand controls. Runtime provenance, version and Apache license are under `assets/vision/`.
- `editorial.css` defines the topic strip and headings. `assets/editions.js` and `assets/editions.css` draw three original interactive prints. `assets/spindle.js` and `assets/spindle.css` stage their arrival. `assets/pixel-press.js` draws the alternate plates. The illustrations are interactive interpretations of the linked work.
- `night.css` defines the visual treatment. `atlas.js` and `projects.js` enhance existing content with the skills network and project carousel.

- `index.html` holds the English page and Chinese translations in the data-zh attributes.
- `site.js` holds case studies, keyboard navigation, language and theme settings and the dialog logic. The page defaults to English and remembers the language and color choices locally when storage is available.
- `site.css`, `memory.css`, `memory.js`, `figures.js` and `campus.js` implement the visual system, figures and the paired gripper demonstration.
- [Figure 02](https://abbott400097.github.io/#ideal) loads the interactive lab near the viewport. `assets/articulation.js` drives a single 90° turn, with horizontal scrubbing, vertical camera tilt and a keyboard slider. Open the model to continue from that point. Reduced motion keeps the pose still until you move the controls.
- `assets/ascent.js` coordinates the glider handoff, real viewport scroll and last glint at the cube. `assets/wings.js` projects the folds and both wingtips. The return flight needs no image or video downloads. The full-size canvas is attached only during the flight.
- `lab/` contains the 20-target kinematic demo, its WebGL renderer, a 2D fallback and local Three.js. Controls include orbit, manual grasp, turn, pause, timeline, mute and reset.
- `Bingxi_Li_CV.pdf` is unchanged from the public site. Replace it when updating the CV. The canonical and sharing URLs still point to the original GitHub Pages origin.
- `og.jpg`, `assets/mark.svg` and `apple-touch-icon.png` are the sharing and icon assets.

## Navigation

The original #research, #vla-memory, #projects, #card-pi0, #card-fm, #card-signal, #education, #skills, #honors, #pi0-details and #signalmap-details anchors remain. New entry points include #memory-details, #models-details, #more-work, #about, #connections, #flight, #contact, #mirror and #simulator. The lab can be opened with ?flat#simulator for a 2D check. Use ?lang=zh to open Chinese directly. Press Ctrl K, Command K, / or ? for the quick menu. Escape dismisses it.

## Research and credits

The benchmark comparison refers to existing checkpoints on the original CV. The paired grippers illustrate a research question. The hand model plays a kinematic sequence. Neither is a learned policy replay. The 73% figure reflects positive goal progress in an unreproduced historical run. Project results are from the existing site and https://github.com/Abbott400097/openpi-dexterous-public.

The three English wordmarks in assets/lettering.js use Fraunces, Cormorant Garamond Italic and UnifrakturCook. The flat SVG outlines use custom spacing and circular score marks. The Chinese title uses Noto Serif CJK SC. The topic strip pairs Syne, Instrument Serif, Michroma, Barlow Condensed, Fraunces, Unbounded and IBM Plex Mono. See the SIL OFL notices in assets/fonts. The wordmark and moving pigment layers are in assets/engrave.js and assets/wash.js.

The hero uses a procedural five-finger model with a custom glass material and light environment. Its release and grasp are choreographed for storytelling. The lab is a separate interactive kinematic study. The hand study plate was rendered from the included model. The campus plate uses simplified building footprints from https://github.com/Abbott400097/Signal-Map, © OpenStreetMap contributors under ODbL 1.0. See https://www.openstreetmap.org/copyright and the data in campus.js. Building heights and event markers are illustrative.

Space Grotesk, Geist, Instrument Serif and IBM Plex Mono are included under SIL OFL. Three.js 0.180 is included under MIT. License files are under assets/fonts/ and lab/.
