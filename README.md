# Bingxi Li · Robot learning and embodied AI

Static personal portfolio at [abbott400097.github.io](https://abbott400097.github.io/). GitHub Pages serves the root of the main branch.

For camera support, serve the source over HTTPS or run `python3 -m http.server 8000 --bind 127.0.0.1` in this directory. No install or build is required. All assets, the PDF and Three.js are local. External project and lab links need internet access.

## Site layout

The personal site lives at the root. `UNC/`, `final-study/` and `project/` are separate course pages with their own assets and URLs. Retain those directories when copying a portfolio-only release into this repository. The root files `extras.js`, `fx.js`, `hero3d.js`, `more.js` and `sim.js` belong to the previous layout and are no longer loaded by the homepage.

## Motion and navigation

The home page opens on the playable hand. Hover an orbit to give it its own momentum. Move to [the motion study](https://abbott400097.github.io/#study) and scroll, drag horizontally, use arrow keys, or play a complete grasp or slip. After a game the controls show the three most recent outcomes in page memory. Each replay is a reconstruction. No video is stored.

In assets/tide.js, coarse wheel events update a position target in document coordinates. The page eases toward it, preserving direction and momentum across successive wheel events. Fine trackpad input, touch panning, reduced motion and nested scrollers use native scroll. The playhead in assets/cuts.js drives the continuous WebGL joint model in assets/kinetic.js. The six WebP sheets in assets/strip-* provide the faint background exposures and a blended fallback with 81 grasp poses and 64 additional slip poses.

As the page scrolls, measurement traces give way to a drafting grid, a set of softly coloured prints and the night sky. Read through the projects vertically. On wide displays a single artwork column changes as the text scrolls past. Hover or focus project thumbnails for a live preview. Move over an illustration to magnify details. Three lead cursors and a group of smaller cursors assemble the prints in [Independent builds](https://abbott400097.github.io/#more-work). A frame is drawn and copied. Each title is dropped in place and then aligned. Pairs of pointers resize and centre the discs. Six coloured pointers drag twelve parts into their sockets, with a second alignment pass on the palm. The assembled hand is the opening pose of the grip control. A portrait folds into its mirror image, then a swallow follows a path between keyframes. Four local WebP sheets contain the loose parts, their seated positions and 75 grip poses rendered from the homepage model through one camera. They load near this section. If they are unavailable, a vector drawing uses the same joint projections and drag points. The last gesture previews the control. Choose Skip intro to finish immediately. Drag or use the arrow keys to close a mechanical hand, pass a signal between two profiles or explore the frames of a swallow in flight. Replay repeats the sequence without changing your choices. In About, hover or drag tools to light the network. Select an underlined skill to guide the glider to the matching research note. The Old Well responds to the pointer. Click the campus print to send birds into flight. Moving the pointer in About or [Contact](https://abbott400097.github.io/#contact) calls the plane in from a distance. It follows the pointer, waits briefly and flies away when you stop. Click or tap to send it somewhere. Draw a route by dragging across the open space and replay it with Enter on the flight hint. Mail links, copy buttons and footer controls stay interactive. On touchscreens, vertical swipes scroll the page. Reduced motion turns off free flight.

In [the project globe](https://abbott400097.github.io/#connections), drag to rotate and hover a dot or a label to see its neighbours. Select a record to bring it to the front and unfold the related items. Names beneath the description lead to the next record. During exploration the paper plane folds into an orbiting satellite. It sends a pulse to the selected point. The menu and arrow keys access all 41 records, including those on the far side. Escape releases the selection. The graph connects 10 projects to 31 tools, models and concepts through 47 links. Trace the 16 marks around the rim to play a melody. Complete a circuit in either direction for a closing chord. Touch users can tap the marks. With the globe focused, use [ or ] to play them in order. Update the bilingual records in `assets/research-map.js`.

[Air Mail](https://abbott400097.github.io/#flight) is a free-flight exploration game. Hold and drag to steer, tap a destination, or use the arrow keys or WASD. Space or the wind icon gives a short boost. The top-right control expands the same playable map. Selecting the globe or leaving the area pauses flight.

Fly over envelopes on the first eight islands in any order to reveal Golden Bough. Open the stamp album with B, or the sea chart with M. Mark a destination to guide the compass. You can return directly to a place you have already visited. Visiting all eight tools in About or collecting eight stamps opens night flight, which has its own geography and collection. A full set of nine stamps unlocks a downloadable postcard. Stamps, chart coverage and position for both maps stay in this browser when local storage is available.

The game draws its own illustrations using Canvas. The flight controls and journal are in `assets/airmail.js`, the water and landmarks are in `assets/sea.js` and `assets/isles.js`, and the flight effects and printed collection are in `assets/postmarks.js`, `assets/postbook.js` and `assets/stamps.js`. The plane and its satellite transform share `assets/wings.js`.

## Interactions

Drag the palm to rotate it, or tap to grasp and release. Hover and select the projected orbits individually. With the hand focused, [ and ] cycle through the tracks and Escape clears the selection. Focus it to use arrow keys or Home. Use X-ray to inspect each joint chain. Reset or Home returns the open hand and cube to their starting pose, with awards and results intact. Sound effects default to on across the site. The first click, tap or key press activates audio without a separate setup step. Use the waveform to mute or restore effects. The site remembers that choice in this browser. Background music is off until you select the musical note. Nodes have pitched tones that pan across the sphere. Pinning a point plays a chord and rotating the sphere gives soft ticks. The original stereo score has eight bars at 69 BPM. The score ducks beneath cues. Audio pauses in hidden tabs. The motion control pauses the scene. The interface respects reduced motion and suspends the hero when a dialog takes focus or the scene leaves the viewport. Swipe across a project illustration and drag the skills diagram in About.

Select Play to start three rounds. Tap the hand, select Catch or press Space when the two rings meet. The closing rings synchronize the drop and finger motion. At contact, the wrist settles and the English i dots and the three score markers record the result. A perfect catch earns 100 points and a yellow dot, a regular catch earns 60 and a green dot, and a miss gets zero and a red dot. On a miss, the block rolls off the palm before a new one drops in from above.

Each perfect catch sends a wash of pigment across the page. The suspended eight-faced crystal starts as translucent champagne glass. The first gold turns the core pearl and the edge copper. The second gives it a smoky rose core and gold edge. The third turns the core gold. As the glass turns, the light shifts between honey and raspberry inside the facets. The rose reflection recedes as the core turns gold. Each wordmark keeps the same cap height and baseline. Chinese uses a single design. The target is 300 points. Two ascending notes precede the catch cue. A finished scorecard lets you drag the mechanism freely. Retry keeps the golds and repeats only the other rounds. Start a fresh game from the regular controls or reload to clear the awards.

With effects enabled, entering the English name plays D5, F♯5 and A5. The three dots each have a note. Red plays A4, green E5 and yellow D6. Hover over one to play it or activate a dot to hear the three notes in order starting there. The visible notes also support Tab and Enter.

The pause control suspends the current round. In reduced motion, watch for the cue light. Escape exits. The challenge is a timing game for visitors and does not measure the performance of a policy.

Both addresses in Contact are mailto links. The adjacent controls copy each address. If the browser blocks copying, the address is selected for manual copying.

## Camera game

Choose Play again with your hand after a game, or open Hand catch in the lab header, Teleoperation in the moving topic strip, the M shortcut in the quick menu or `#mirror`. Before enabling the camera, use Show grip or Open hand to try the illustrated example. The example and the robot follow the same 21 joints. Only Enable camera requests access, with the microphone disabled. After permission, the practice view mirrors the camera feed and overlays 21 tracked joints. The robot follows the hand in a second view. Raise one open hand with your wrist below your fingers and palm facing the camera. Hold it steady until the joints turn green, then make a fist. Both steps must be completed with the same hand. The preview stays open if the hand is turned away, out of frame, lost or already closed. Practice does not use a round or affect the score. After a successful grip, the homepage takes over the same camera session. Reopen your hand to start the first round. Close your fist when the rings align, then reopen to arm the next round. The game uses the first exposure of a confirmed fist for timing. A sustained fist cannot fire again. Losing tracking resets the current approach without scoring.

Camera frames are used locally for the practice preview and tracking only. The hero continues to render the mechanical hand. A palm orientation check prompts for a front-facing, upright hand. The model constrains wrist rotation and follows finger flexion. Without WebGL a canvas drawing follows each finger in practice and pre-rendered grasp poses are used in the game. Choose Stop camera or press Escape to exit early. The camera stops at the final score, on leaving the scene or hiding the document. A stale permission response cannot resume a cancelled session. There is a 60-second timeout when paused or no hand is detected.

The worker loads a local MediaPipe runtime, one compatible WebAssembly variant and a hand detector on demand. No frames or landmarks leave the device. It sends 21 landmarks for one hand to the renderer, which smooths the wrist orientation and maps the finger angles onto the model. It can lose track with occlusion, foreshortening or poor lighting. This is a visual approximation for visitors. No physical robot is connected.

The source ZIP is the portfolio only. Start the local server above and visit localhost on port 8000. The standalone HTML embeds the model and both runtime variants for offline use. Its camera feature depends on browser support for local file permissions and gzip decompression.

## Editing

- `signature.css` and `orbit.js` implement the Space Grotesk wordmark, responsive playing controls, and timing game. The score lives in memory only.
- `contact.css` styles the two contact rows. For address updates, change the corresponding link text, mailto URL and JSON-LD in `index.html`.

- `mechanism.js` builds the hand. `stage.js` handles the lighting, camera and joint view. `crystal.js` defines the cube shader. `atmosphere.js` draws the trails, stars and orbital paths.
- `motion.js` coordinates animation, input, audio and the fallback. For browsers without WebGL 2 or using ?flat, `poses.js` supplies 66 synchronized frames. A further 50 frames load from `assets/scan-poses.js` on the first X-ray request. Starting a game with motion enabled in fallback mode loads four result poses and two 65-frame roll-and-refill sequences from assets/spill-poses.js. In fallback mode the hand uses discrete angles and fixed grasp frames.
- `assets/audio.js` synthesizes game feedback and background music.
- `assets/mirror.js`, `assets/retarget.js`, `assets/handplay.js`, `assets/vision/tracker.js` and `assets/mirror.css` handle the optional hand controls. Runtime provenance, version and Apache license are under `assets/vision/`.
- `editorial.css` defines the topic strip and headings. `assets/editions.js` and `assets/editions.css` draw three original interactive prints. `assets/spindle.js` and `assets/spindle.css` stage their arrival. The illustrations are interactive interpretations of the linked work.
- `night.css` defines the visual treatment. `atlas.js` and `projects.js` enhance existing content with the skills network and project carousel.

- `index.html` holds the English page and Chinese translations in the data-zh attributes.
- `site.js` holds case studies, keyboard navigation, language and theme settings and the dialog logic. The page defaults to English and remembers the language and color choices locally when storage is available.
- `site.css`, `memory.css`, `memory.js`, `figures.js` and `campus.js` implement the visual system, figures and the paired gripper demonstration.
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
