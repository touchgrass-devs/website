# Touchgrass.DEVS — Design System (v2, dark particle site)

The source of truth for the live design. Reference: `misc/designs/DESIGN_1.md` (Refero style "constellation floating on black velvet"). We use its palette, type behaviour and particle concept, adapted for our content. The light v1 site (old components in `components/*.jsx`) is superseded; see the archive below.

## Concept
One persistent WebGL particle field (`components/v2/ParticleField.jsx`) sits behind the whole page. It's made of thousands of tiny outlined and filled triangles, and it **morphs into a new shape per chapter** as you scroll, scattering mid-transition. Each shape belongs to its section's story:

| # | Section | Shape | Why |
|---|---|---|---|
| 01 | Hero | `>_` mark from our logo, extruded; the underscore blinks like a cursor | The brand mark, built from particles |
| 02 | Manifesto | The mark lets go into a wide, slow-drifting starfield | A breath: "build like it matters, then log off" |
| 03 | Services | Four orbiting clusters (sphere shell, lattice cube, neural cloud, torus); the cluster for the service in view grows and the rest dim | One cluster per service |
| 04 | Process | A twisting ribbon in four segments, each with a knot; the segment for the step in view lights up | Discover, Design, Build, Launch & care |
| 05 | Stack | Four stacked ring-discs spinning in alternating directions | Layers of the stack |
| 06 | Ground rules | A meadow of grass blades swaying in wind, recoloured green, pinned to the bottom of the viewport | "Touch grass" |
| 07 | FAQ + Contact | A vortex portal (rim plus a spinning inner disc) | The way in |

About 14% of particles stay ambient dust in every chapter. The pointer pushes nearby particles away and tilts the shapes slightly. A fixed chapter readout (`ChapterHUD`, bottom right, desktop) shows `0N / 05` and the chapter name. It is the page's one numbered system; there are no per-section eyebrows.

## Color
| Token | Value | Role |
|---|---|---|
| `void` | `#000000` | Every surface. No panels, no cards |
| `bone` | `#f2f2f2` | Headlines, primary text |
| `mist` | `#bdbdbd` | Body copy |
| `ash` | `#9a9a9a` | Nav, labels, secondary text |
| `iris` | `#8052ff` | The one filled button style; logo mark; focus ring; main particle colour |
| `saffron` | `#ffb829` | Emphasis words (hero, closing line), links, form errors |
| `verdant` | `#15846e` | Token only. Particles use a lifted `#1fb894`, and the meadow uses `#2bd49a` |

The particle palette is iris 42%, light iris 16%, saffron 15%, verdant 15% and bone 12%, with normal (not additive) blending so particles stay distinct.

## Type
- **Hanken Grotesk** (`next/font`, weights 200/300/400/600) is the single family. It replaces the reference's paid PP Neue Montreal; the reference's own fallback, Inter, is on impeccable's reflex-reject list.
- Hierarchy comes from scale, not weight: headings are 400, body is 200.
- `.t-display` clamp(3rem…6rem) / `.t-h2` clamp(2.5rem…4.875rem) / `.t-h3` clamp(1.75rem…2.625rem) / `.t-h4` 1.5rem. Tracking is -0.04em on display and h2, which is impeccable's floor. The cap is 6rem, not the reference's 113px.
- `.t-body` 1.125rem / 200 / 1.6. `.t-label` 13px / 600 / uppercase / 0.025em, used for nav and form labels only.

## Layout & shape
- Step numbers (`01`–`04`, saffron) appear only in Process, because it's a real sequence.
- Max content width 1280px, with 24px side padding on mobile and 48px on desktop. On desktop the copy takes 6 columns, zig-zagging opposite the particle shape: hero, process, FAQ and contact copy sit left, while services and stack copy sit right. The manifesto and ground rules span the full width. Below 1024px the shape centres in the upper screen at 40% alpha behind the text.
- Long scroll with one idea per viewport. Sections open with about 30vh of space so each morph has room.
- No cards, borders or shadows. Inputs are underline-only. The only pills are the iris button and the project-type toggles.

## Motion
- Morph: scroll-driven. Each boundary blends while the next section's top travels from 85% to 30% of the viewport, eased in the render loop, with a per-particle stagger and a scatter at the midpoint.
- Intro: particles fly in from a far sphere over 2.4s.
- Text reveal: GSAP blur + rise (28px, 1.1s, expo out), once per element. Content stays visible without JS.
- Easing: `cubic-bezier(0.16,1,0.3,1)` (`ease-out-expo`). No bounce.
- Reduced motion: no intro, no idle or time animation. Shapes still change on scroll, with no easing.
- Performance: 18k particles on desktop, 9k under 768px. DPR is capped at 1.75 and rendering pauses on hidden tabs.

## Components (`components/v2/`)
`Page` (composition) · `ParticleField` · `ChapterHUD` · `Nav` (transparent; its iris CTA only fades in after the hero so two filled buttons never share a view) · `Sections` (Hero, Manifesto, Services, Process, Expertise, Philosophy, Faq, Footer) · `ContactV2`.

## Open questions / not yet done
- PRODUCT.md (impeccable `init`) hasn't been written yet, because the user asked to build the skeleton first.
- Bloom/post-processing, custom section transitions and per-chapter camera moves aren't built yet.
- Contact email `team@touchgrassdevs.foo` is still a placeholder.
- The new copy (Manifesto, Process, FAQ) was written by Claude for the skeleton. The FAQ makes business promises the user should confirm: the client owns the code and accounts once the project is paid, quotes come after the first call, and pricing is milestone-based.

## Archive: v1 (light) system
Light `#f5f5f7` canvas with white rounded cards, Plus Jakarta Sans, a `grass-accent #2e4a3f` green and a gold `#c4a265` accent. Its tokens are still in `tailwind.config.js` and its components are in `components/*.jsx`, unused by the v2 page.
