# Changelog

Dated, newest first. One line per meaningful change. Design rationale lives in `DESIGN.md`; deep history before this file lives in `notes.md` and git log.

## 2026-12-28
- **Drawn scrollbar** replaces the browser's: a ruler on the right edge with a tick per section and a block to drag. On touch screens it is a slim mark that shows while scrolling.
- **Stack: every book pops out on hover.** Books could freeze while sliding in or slip out from under the cursor; the hover area now stays still and only the drawn book moves.
- The old building version of the page (`/v4-building`) is deleted.
- **Contact form sends email** through a small server route (`app/api/contact`) and Resend, with spam protection. It needs two settings before it works: `RESEND_API_KEY` and `CONTACT_TO`.
- **Design 4: speed pass, same look.** Scripts before the first view 311 to 144 KB, drawings made one at a time and about five times faster, less than half the draw calls in the hero, no layout shift, and a coarser print only on a device that can't keep up.

## 2026-12-27
- **Design 4: new hero object**, a typewriter that types out a website and answers the visitor's own keyboard. It replaces the computer with grass on top.
- **Design 4: every hover now changes its drawing a lot.** The camera goes to the hovered part, the rest fades to line work, and the part acts (all 26 parts redone).
- **Design 4: Process drawings are slow** and play once at their own pace; the fold scrolls about a third longer.
- **Design 4: FAQ** answers fold down directly under the question, beside a turntable with one object per question.
- **Design 4: footer rebuilt** as a meadow with the name standing in it.
- **Design 4:** linked index of services, ornaments and a wave on the bookshelves; the compass circle on click is gone.

## 2026-12-22
- **Design 4 is the home page (`/`)** and goes live on touchgrassdevs.foo; `/v4` redirects there. The contact form stays unconnected until there is a backend.
- **Design 4: the rest of the page.** Manifesto, Process (a fold-out sheet that slides sideways), Stack (a bookcase), Ground rules (a quartered sheet of instruments), FAQ, Contact and footer, with eleven new drawn objects. The nav now links to Services, Process, Stack and Ground rules.
- **Design 4: the drawings no longer shake.** Each one is printed on its own canvas inside the page, the light stays still, and the ruled shading settles in only after an object stops turning.
- **Design 4: hover effects on every list and section item**, and the letters inside the drawings can be hovered too.
- **Design 4: product objects replace the building.** The hero is a desk computer growing grass, and each service has its own object: a page taken apart, a control desk, a cut-open engine, and the computer in service. Every A to D item moves its own part. The building version stays at `/v4-building` for comparison.
- **Design 4, "The Treatise" (route `/v4`), first batch: nav, hero, Services.** An old architecture book in which the product is a domed building, drawn in Three.js with ruled engraving lines. Each service is a plate: front elevation, plan with the roof raised, section, repairs. Lettered keys, dimension lines, edge rulers and a compass respond to the cursor. Design 3 is untouched.

## 2026-12-16
- **Design 3, batch 3.** The idle motion and ink boil are about half as strong (boil runs 2.5 times a second). The UI is now hand-drawn too: buttons, tags, cards and the band cards use the `.sk` ink system (an SVG displacement wobble plus an off-register second stroke) and the nav links get a drawn underline. There are fuller layouts: a tilted tool-marquee tape, handwritten margin notes (Caveat), "built with" tool chips under each service, a step track on each Process card, and two new sections, **Stack** (an exploded layer-cake scene beside a 2x2 card grid) and **Ground rules** (full width, with the plot faded out, a pastel mood board and a closing quote with CTAs).

## 2026-12-15
- **Design 3, batch 2: more life.** The 3D now looks hand-drawn: wobbly ink that redraws 6 times a second, a loose second stroke, pencil hatching on shaded faces, fills that stop short of the line, and paper grain. Idle motion is always on: heads bob, grass sways, sparks float, the crane swings, the flag waves, and "Zz" rises. Added the Manifesto (one developer logged off on the lawn) and the charcoal Process band, where the plot turns to chalk: survey, then a pure line sketch, then the build, then the launch. Also added pastel tags and cards, hand-drawn squiggle, marker and ring strokes, paper grain, a dot grid and torn band edges.
- **Design 3, "The Plot" (branch `claude/design-v3`, route `/v3`), first batch: nav, hero, Services.** Light theme from `misc/designs/DESIGN_2.md`. One Three.js isometric diorama: a 6x6 lawn whose ink-outlined blocks rebuild into four developers, a browser, a dashboard, an AI spark and a shield as you scroll. v2 moved to the `app/(v2)` route group, unchanged, still at `/`.

## 2026-12-14
- **Core visual swap: particles → soft 3D sculptures.** `VoxelScene` (150 rounded satin voxels with a wavy liquid fill) replaces `ParticleField`. Sculptures reassemble from the ground up on every section *and* subsection (21 shapes), and drift across the page between chapter anchors as you scroll. Sections got art direction: masked line reveals, scroll-scrubbed word lighting, outline step numerals, a typographic tool wall, hairline item rows, a hero meta strip with a scroll cue, and an oversized footer wordmark.
- Added three new sections with new copy (the skeleton previously reused only existing copy): **Manifesto** (four developers, direct access, "then log off"), **Process** (Discover, Design, Build, Launch & care) and **FAQ** (cost, timeline, code ownership, existing teams, after launch, getting started). The particle field grew from 5 to 7 chapters: a starfield for Manifesto and a four-segment ribbon for Process, while the portal moved to FAQ + Contact. Nav gained a Process link, and the chapter HUD moved to the bottom right.
- **v2 skeleton (branch `claude/project-thread-70tedw`)** from reference `misc/designs/DESIGN_1.md`: pure-black site with one Three.js particle field that morphs per chapter (`>_` mark → service clusters → stack layers → grass meadow → portal). New dark tokens and Hanken Grotesk replace the light v1 system; new components live in `components/v2/`, and the old ones are left untouched and unused.
- Contact form now shows an honest error on a failed send instead of a fake success.
- Rewrote `CLAUDE.md` for the new workflow: reference-driven builds (Refero, Godly, 21st.dev), `impeccable` as master design skill plus `gsap`/`threejs`, Playwright previews. `notes.md` is now archive-only; blueprint no longer source of truth.
- Added `DESIGN.md` (palette, type, shape, motion, section order) and this changelog.
- Ran the site locally and captured mobile (390px) and desktop (1440px) previews.

## Before 2026-12-14 (from git log)
- Philosophy section moved to a dark theme; Navbar simplified.
- Services rebuilt with interactive device mockups; Contact form wired to a backend API route.
- Footer and liquid-metal Hero CTA added; preloader removed.
- Expertise logo marquee (TechMarquee), MacDock and MeshTitle components added.
- Hero, Services, Expertise, Philosophy, Contact sections built.
