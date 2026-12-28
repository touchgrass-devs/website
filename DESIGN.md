# Touchgrass.DEVS — Design System (v2, dark site with soft 3D sculptures)

The source of truth for the live design. Reference: `misc/designs/DESIGN_1.md` (Refero style "constellation floating on black velvet"). We use its palette, type behaviour and particle concept, adapted for our content. The light v1 site (old components in `components/*.jsx`) is superseded; see the archive below.

## Concept (v2.1, soft 3D sculptures)
This replaces the triangle-particle field (2026-12-14). The user's mood image showed soft, rounded, clay-like cubes with a teal liquid fill.
One fixed WebGL scene (`components/v2/VoxelScene.jsx`) holds 150 instanced rounded cubes (`RoundedBoxGeometry`, 0.22 radius). The material is a satin pink-white `MeshPhysicalMaterial` (`#efe4e0`) with sheen and clearcoat, lit by a RoomEnvironment env map, a warm key light, an **iris rim light** and a faint saffron under-light. A wavy, slightly emissive **liquid fill** rises inside each sculpture; its level and colour carry meaning (teal by default, iris for AI and the portal, saffron for launch, green for the ground).

**Transition: reassembly, not morphing.** When the active sculpture changes, the voxels lift off on arcs, tumble, and re-stack from the ground up (sorted bottom-first, staggered over about 1.4s, with a small squash on landing). Voxels a shape doesn't need become sparse slow-orbiting satellites; two thirds of them are hidden.

**Every section and subsection names a sculpture** with `data-shape`. The innermost element crossing the middle of the viewport wins.

| Section | Sculpture(s) | Liquid |
|---|---|---|
| Hero | `>_` mark | teal 30% |
| Manifesto | four columns (four developers) | teal |
| Services 1–4 | browser window → dashboard bars → spark → shield | teal / teal / iris / teal |
| Process 1–4 | magnifier → pointer → staggered brick wall → launch arrow | teal / iris / teal / saffron |
| Stack 1–4 | tower of four slabs; the fill rises one layer per discipline | teal |
| Ground rules | patch of ground with voxel grass | green |
| FAQ + Contact | standing ring (portal) | iris 50% |

**Travel:** scroll progress moves the whole sculpture between per-chapter anchors, so it drifts across the page while it rebuilds. On desktop it moves from centre-right in the hero to the left for Manifesto and Services, right for Process, left for Stack, bottom-right for Ground rules and right for FAQ/Contact. Below 1024px it sits small at the top right. It also has a gentle idle bob and sway, and tilts toward the pointer.

A fixed chapter readout (`ChapterHUD`, bottom right, desktop) shows `0N / 07`.

## Color
| Token | Value | Role |
|---|---|---|
| `void` | `#000000` | Every surface. No panels, no cards |
| `bone` | `#f2f2f2` | Headlines, primary text |
| `mist` | `#bdbdbd` | Body copy |
| `ash` | `#9a9a9a` | Nav, labels, secondary text |
| `iris` | `#8052ff` | The one filled button style; logo mark; focus ring; main particle colour |
| `saffron` | `#ffb829` | Emphasis words (hero, closing line), links, form errors |
| `verdant` | `#15846e` | Token only. 3D liquid uses teal `#19c2a8` and grass green `#2bd49a` |

3D: voxels are satin pink-white `#efe4e0`. Liquid fills are teal `#19c2a8`, iris, saffron or green `#2bd49a`. The rim light is iris.

## Type
- **Hanken Grotesk** (`next/font`, weights 200/300/400/600) is the single family. It replaces the reference's paid PP Neue Montreal; the reference's own fallback, Inter, is on impeccable's reflex-reject list.
- Hierarchy comes from scale, not weight: headings are 400, body is 200.
- `.t-display` clamp(3rem…6rem) / `.t-h2` clamp(2.5rem…4.875rem) / `.t-h3` clamp(1.75rem…2.625rem) / `.t-h4` 1.5rem. Tracking is -0.04em on display and h2, which is impeccable's floor. The cap is 6rem, not the reference's 113px.
- `.t-body` 1.125rem / 200 / 1.6. `.t-label` 13px / 600 / uppercase / 0.025em, used for nav and form labels only.

## Layout & shape
- Section art direction: an outline numeral (`.t-numeral`) in Process turns saffron when that step is active. Stack tool names are set at h3 size with iris slashes. Services and the ground rules use hairline-divided item rows. The hero has a meta strip with a scroll cue. The footer carries an oversized `>_ touchgrass` wordmark (decorative, near-black).
- Step numbers (`01`–`04`, saffron) appear only in Process, because it's a real sequence.
- Max content width 1280px, with 24px side padding on mobile and 48px on desktop. On desktop the copy takes 6 columns, zig-zagging opposite the particle shape: hero, process, FAQ and contact copy sit left, while services and stack copy sit right. The manifesto and ground rules span the full width. Below 1024px the shape centres in the upper screen at 40% alpha behind the text.
- Long scroll with one idea per viewport. Sections open with about 30vh of space so each morph has room.
- No cards, borders or shadows. Inputs are underline-only. The only pills are the iris button and the project-type toggles.

## Motion
- Sculpture transition: reassembly (above). Each voxel takes about 0.95s with ease-in-out-cubic, a stagger of up to 0.45s from the bottom up, an arc lift of 0.8–2.6 units and a tumble in flight. Travel between anchors is scrubbed to scroll and smoothed in the render loop.
- Intro: voxels fly in from a far sphere and stack into the `>_` mark.
- Type: headlines rise in a masked line reveal (`data-lines`, 1.25s expo, staggered by line). The Manifesto statement and the closing line light up word by word as you scroll (`data-words`, scrubbed). Body text uses a blur and rise (`data-reveal`). Inactive subsections sit at 25–30% opacity, and Services adds a 1px blur.
- Text reveal: GSAP blur + rise (28px, 1.1s, expo out), once per element. Content stays visible without JS.
- Easing: `cubic-bezier(0.16,1,0.3,1)` (`ease-out-expo`). No bounce.
- Reduced motion: no intro, no idle or time animation. Shapes still change on scroll, with no easing.
- Performance: one InstancedMesh of 150 voxels with matrices updated on the CPU. DPR is capped at 1.75 and rendering pauses on hidden tabs.

## Components (`components/v2/`)
`Page` (composition) · `VoxelScene` · `ChapterHUD` · `Nav` (transparent; its iris CTA only fades in after the hero so two filled buttons never share a view) · `Sections` (Hero, Manifesto, Services, Process, Expertise, Philosophy, Faq, Footer) · `ContactV2`.

## Open questions / not yet done
- PRODUCT.md (impeccable `init`) hasn't been written yet, because the user asked to build the skeleton first.
- Bloom/post-processing, custom section transitions and per-chapter camera moves aren't built yet.
- Contact email `team@touchgrassdevs.foo` is still a placeholder.
- The new copy (Manifesto, Process, FAQ) was written by Claude for the skeleton. The FAQ makes business promises the user should confirm: the client owns the code and accounts once the project is paid, quotes come after the first call, and pricing is milestone-based.

## Archive: v1 (light) system
Light `#f5f5f7` canvas with white rounded cards, Plus Jakarta Sans, a `grass-accent #2e4a3f` green and a gold `#c4a265` accent. Its tokens are still in `tailwind.config.js` and its components are in `components/*.jsx`, unused by the v2 page.


---

# Design 3 — "The Plot" (variant, `/v3`, branch `claude/design-v3`)
A second direction to compare against v2. Code: `components/v3/`, `app/(v3)/v3/` (own root layout). Theme source: `misc/designs/DESIGN_2.md` (light, editorial). Only the theme is borrowed; the concept is ours.

**Concept.** One fixed orthographic, true-isometric Three.js scene (`PlotScene.jsx`): a 6x6 square of lawn on a white paper slab. Everything is axis-aligned boxes with flat face shading (top = colour, sides mixed 9–30% toward graphite) and ink edges drawn in the fragment shader, so creases and silhouettes get one constant line width (about 1.4px). Each `[data-scene]` element owns the plot while it crosses 55% of the viewport. On a change, blocks fly bottom-up to their new slots (expo.out, 14ms stagger) and surplus blocks sink into the lawn. Pointer sway is a few degrees of yaw. Rendering only happens when something changed. Reduced motion means instant swaps and no sway.

| Scene | Built from blocks |
|---|---|
| hero | 4 developers (pastel bodies, white heads, graphite visors) around a workbench with a laptop |
| web | standing browser window, violet hero band, lavender cards, one developer |
| apps | dashboard lying on the lawn, bar chart, KPI tiles |
| ai | voxel spark on a plinth, stacked documents |
| support | voxel shield with a check, toolbox, two developers |
Grass tufts sit in every scene.

**Layout.** Desktop: text in the left 46%, plot origin at 72% x / 60% y, view height 11.5 units. Mobile: plot centred at 26% from the top, 13.5 units wide; each service gets a 56svh window where the plot shows, and text blocks carry a white background so the plot slides under them.

**Tokens.** Graphite `#151515` text and primary buttons, steel `#505050` secondary text, fog `#eeeeee` hairlines, plaster `#f7f7f7` hover. Accents are violet `#8e44ec`, blue `#59b5f8` and green `#3bbb96`, with one voice per section: hero green, Services violet, Process blue (planned). Hero green text uses `#1f8f6f` to reach 3:1 contrast. Pastels: lavender, sky, peach and mint washes and creams. The 3D uses raw hex values (colour management off).
**Type.** Inter Tight 700/500 for headings at -0.025em (`t-display` 56px max, `t-h1` 40, `t-h2` 28, `t-h3` 22), Inter 500/600/700 for copy (`t-body` 18/1.56, `t-sm` 16/1.5, `t-cap` 14). Nothing above 56px or below 14px. (Don't name classes `h-*`: they collide with Tailwind height utilities.)
**Shape.** Buttons have an 8px radius and 12/24 padding, flat, with no shadows anywhere. Cards will use 12px. Hairline rows replace cards in Services. The logo mark is an isometric block icon in the same ink style.
**Motion.** The hero headline rises in masked lines and the rest fades up 18px once. The 3D rebuild is the main moment.

**Copy.** The hero headline "Build like it matters. Then touch grass." and its subline are adapted from existing copy (the manifesto line and the meta description). The service copy is verbatim.
**Hand-drawn layer (batch 2).** The shader (`PlotScene.jsx`) adds ink weight that varies 0.6–1.5× along each edge and "boils" (changes its noise seed) 6×/s; a loose second stroke offset about 2.4–4 line widths, on roughly 40% of edge runs; pencil hatching on shaded faces only, spaced about 6–9px and patchy; a fill that fades toward paper within about 3 line widths of the ink; and screen-space grain. `ColorManagement` is off at module scope (it must be off before any `THREE.Color` is made).
**Idle motion (always on, about 30fps, stops when the tab is hidden or motion is reduced).** Block roles in `scenes.js` are `bob` (heads, visors), `grass` (tufts sway in height), `bar` (dashboard bars breathe), `float`, `swing` (crane load), `flag`, `zz` (the sleeping developer) and `drip` (the watering can).
**Dark band.** Anything with `[data-theme="dark"]` tweens the ink to `#f2efe8` and the paper to graphite, so the plot becomes chalk on charcoal. `SCENE_LOOK` sets the sketch amount: discover 0.7, design 1 (line drawing only).

| Scene | Built from blocks |
|---|---|
| manifesto | two at a desk with laptops, one lying on the lawn with Zz, one watering grass |
| discover | 4x4 survey tiles, a voxel magnifier, two developers |
| design | the product as a pure line drawing, a floating pencil |
| build | the product in colour, a crane with a swinging block, a developer carrying a block |
| launch | the product, a waving blue flag, confetti, all four developers |

**UI life.** Paper grain over the whole page (SVG noise, 6%, multiply). A dot grid (24px) behind the hero and manifesto on desktop. Pastel `tag`s in the hero (Websites, Web apps, AI, Support; one pastel pair each). A self-drawing green squiggle under "touch grass." and a lavender marker swipe behind "then log off." Manifesto cards are `pinned` pastel cards at ±1.3° that straighten on hover. Each service's items sit in a pastel card (lavender, sky, peach, mint). The Process band (`band`, `band-card`) has torn edges, a blue ring scribbled round "launch", white step cards with an outlined blue numbered badge and a doodle icon, and a blue outlined `btn-chroma` ("Start with a call", new copy). Doodle icons live in `Doodles.jsx`.
**Batch 3 (naveed: "idle too much, buttons still plain, too little on screen").** Motion is about half as strong: boil 2.5/s; bob 0.015, grass 7%, float 0.04, swing 0.06, sway 0.05 rad. The ink is less wobbly, with fewer second strokes and lighter hatching.
**UI ink system `.sk`.** It moves the fill and border onto `::before` (filter `#sk-rough`: feTurbulence 0.035, displacement 3.2) and draws an off-register second stroke on `::after` (`#sk-rough2`, offset 3–6px, slightly rotated). It is tuned per component through `--sk-fill/-ink/-ink2/-w/-w2/-o2/-dx/-dy/-rot`. The second stroke is the wash colour on pastel cards and tags, mint on the secondary button, translucent graphite on the primary button and blue on band cards. On hover the second stroke settles into register. Filters are defined in `Page.jsx`.
**Density.** There is a tilted lavender tape marquee of all 21 tools (60s loop, pauses on hover). There are handwritten notes in Caveat 600, desktop only, with drawn arrows: "the four of us, building", "logged off. on purpose." and "still just a sketch" (our microcopy). Each service shows "built with" tool chips, mapped service to discipline. Each Process card has a 4-dot step track. Service steps are 86svh and Process steps 80svh.
**Stack** (scene `stack`): four pastel layers floating apart, the plot on the right, a 2x2 grid of pastel discipline cards on the left. **Ground rules** (scene `off`): the canvas fades out and the section is full width, with 4 `pinned` pastel cards (ruler, bolt, tag and smile doodles, staggered heights), the closing quote with a green squiggle under "built to last.", and primary and secondary CTAs.
**Next:** FAQ, Contact (the `#contact` links are dead until then) and the footer.

---

# Design 4: "The Treatise" (the live site, `/`)
Code: `components/v4/`, `app/(v4)/` (own root layout). `/v4` redirects to `/`. Brief (naveed, 2026-12-22): architectural, "architecting the product"; sharp straight-edged rects whose lines run past the vertices; clean circles and semicircles; old-book colours; scales; a fitting effect for every interaction; 3D that is refined, not clumsy like Design 3.

**Concept.** The site is an old technical treatise and each plate draws one engineered object that explains the service. The first version drew one building for everything; naveed felt that made us look like architects (2026-12-22), so the objects replaced it. Naveed approved the objects the same day, and the building version was deleted on 2026-12-28. Objects are Three.js, orthographic (`kit.js` = shaders and helpers, `models.js` = objects, `stage.js` = poses, callouts, render loop). One off-page renderer draws them all and copies each finished drawing into the 2D canvas inside its own `[data-slot]`, so a drawing is part of the paper. Never go back to one fixed canvas: the drawings shook against the page while scrolling. It starts flat and closed (`FROM`) and opens as the plate arrives (`POSES`).

| Plate | Object | What hovering does (smooth, about 1.6s, and always a big change) |
|---|---|---|
| hero | typewriter in the grass (`typewriter.js`); it rises from its plan and types out a website | types in short bursts, and the visitor's own keys work it |
| web | a web page taken apart into layers, 100vw / 100svh dimensions | the mark flies out with a fan of colour chips; the button sends out rings and a solid rises; the landing block takes over and opens into layers; the cards turn over and come back taller |
| apps | control desk | bars push out of the screen as columns; the door opens and three people walk out; the switchboard lifts and its controls float; drawers run out and records rise in a wave |
| ai (night) | globe cut through the middle | core and rings swell with pages in orbit; a lens runs along the shelf; big gears join the train; traffic runs both ways and the boxes open |
| support | desk computer in service | big fan with air rings; module docks and two more stack on it; a jar comes down over the bug; the dish swells and a trace runs on the screen |
| Manifesto | lawn, deck chair, parasol, red telephone | it rings and the receiver flies up; the chair rocks and the parasol turns |
| Process | surveying instrument, drawing board, tower crane, rocket | a full sweep with line of sight, flags and plan; the sheet is wiped and redrawn (plays to the end once started); the crane fetches and lowers the last block; launch with smoke |
| Ground rules | caliper, stopwatch, balance, spirit level | a rough block is cut finer until it is a ball; the watch turns round; coins drop until it balances; the post sinks level and the ball rolls to the middle |
| FAQ | turntable with one object per question (`turntable.js`) | the question's object comes to the front and acts |
| Contact (night) | post box and letter | the letter moves in as fields are finished; on success it goes in, the door shuts and the flag goes up |

**Hover rule (naveed, 2026-12-27).** A hover on a sub-section must change the drawing a lot, smoothly. Three things happen together: the camera goes round to that part (`VIEWS`), the rest of the drawing drains to line work (`uFocus`), and the part does something new. Durations are in `PLAY`. Callout letters keep the drawn angle so they never slide out from under the pointer.
**Process speed (naveed, 2026-12-27).** Slow. Each Process drawing makes itself once at its own pace (`MAKE`, 3 to 5s), however fast the page scrolls.

**Layouts.** Services: a linked index of the four services beside the heading, then lettered plates. Manifesto: one engraving with a note in each margin. Process: a fold-out sheet, pinned and slid sideways on desktop, stacked on mobile and under reduced motion. Stack: a bookcase in CSS 3D, one shelf per discipline, one book per tool and one line ornament per shelf. GSAP slides in `.book` (the still hover area); CSS pops only the `.volume` inside it. Never put both on one element: the books froze. Ground rules: a quartered sheet with the instruments meeting at the middle. FAQ: heading and turntable stay on the left; each answer is a lighter paper flap that folds down directly under its question, full width, with its words set in order. Contact: the form is the drawing's title block. Footer: a meadow (`meadow.js`, Canvas 2D) with an engraved sun and hills; the name stands in the grass, blades are springs that bend with the wind and the cursor, and dandelion clocks shed seeds when brushed.

**Drawing rules.** Constant-width ink lines (0.7 to 1.5px), straight edges overshoot corners by 0.13 units, curves stay exact, no wobble. Tone is ruled lines whose weight follows the light: horizontal on walls, vertical on cylinders, parallels on domes. Colour follows the old draughtsman's code: rose = cut surfaces, yellow = wood, brass or new work, verdigris = copper and screens. Colour management is bypassed (`raw()`).
**Tokens.** Paper `#e8ddc3`, leaf `#efe6d1`, ink `#2b2119`, ink-2 `#5a4a39`, brick `#a13d22` (interaction only), copper `#2c6759` (emphasis), night `#24443e` with ink `#eadfc4`.
**Type.** IM Fell French Canon for display, titles and drawing letters; Libre Caslon Text 400/700 for copy. Display max 5.75rem, body 17px, nothing below 11px (ruler numbers).
**Scrollbar.** `Scrollbar` in `Chrome.jsx`, the browser's own is hidden. A third ruler, 14px, on the right edge; a long tick marks each nav section and Contact, spaced by their real place on the page. The ink block slides, drags and jumps on click; on hover it widens in brick and names the section. The browser still does the scrolling. Touch screens get a 3px brick mark that fades when scrolling stops.

**Shape.** No radii, no shadows. Every rect is two pseudo-elements, one overshooting horizontally and one vertically (`.btn`, `.sheet`). Captions sit under drawings, never above headings.
**Interactions.** Drag a drawing to turn it; it settles back. Hovering a key line strikes a compass ring round its letter, and sets the part moving (table above); the letters in the drawing do the same. Every list item has a hover: `.mark` squares it off with overrunning lines and rules it in, `.ruled` headings get cap line and baseline, `.tool` and `.navlink` get a dimension line, books tip out of the shelf. When a hover covers a whole object, it moves but keeps its colours (`WHOLE` in `stage.js`). Buttons extend their lines and get measured in px. Nav links get a dimension line. Edge rulers track cursor and scroll. Nothing happens on a click on blank paper (naveed had the compass circle removed, 2026-12-27).
**Motion.** Hero intro about 3.5s: guide lines, then letters, then the typewriter, which types its page, then the grass. Sheets rule their own frames once. The light never moves: a moving sun made every shadow and ruled line crawl. While a drawing turns its shade is a flat wash, and the ruling is cut as it settles (`uCalm`). Idle is only grass, fans and other small parts at about 30fps; nothing renders off screen. Reduced motion: final poses, no idle.

**Speed.** Words first: `Page.jsx` loads `stage.js` after the first paint, and the meadow loads a screen away. `createModels().need(id)` makes one drawing at a time (hero first, the rest when near or idle). Line width is per segment (`segs(pos, w)`), so each moving group is one line draw call. Only every third type bar moves; the rest are merged. Shadows recast on every second drawing. `pace()` lowers resolution, then idle rate, only on a device under 40 fps. `callouts.js` stays free of three.js so the first bundle does too.
**Copy.** Same as Design 3. New microcopy: plate captions and "Four red keys, one for each of us. Type, and it types."
**Contact form** posts to `app/api/contact/route.js`, which checks the fields, drops bots (hidden `reference` field, five messages per visitor every ten minutes) and sends one email through Resend, with the visitor as reply-to. It needs `RESEND_API_KEY` and `CONTACT_TO` in Vercel and in `.env.local`; `CONTACT_FROM` is optional and needs a domain verified with Resend. If sending fails, the form says so. The public address `team@touchgrassdevs.foo` still has to be confirmed by naveed.
