# Touchgrass.DEVS — Landing Site

Landing page for Touchgrass.DEVS, our 4-person freelance dev team. Root: `D:\naveed\touchgrass.devs\landingsite\`.

## How we work
1. **I bring the reference.** A design from Refero Styles, Godly or 21st.dev, my own idea, or I ask you to use your own creativity.
2. **You build what I ask, adapted to us.** Whatever the reference, rebuild it for our content and purpose: the landing page for our freelancing initiative. Never copy a reference's copy, brand or product content.
3. **One section or change per task.** Stop after it and wait for my review. Don't chain into the next section.
4. **Targeted diffs.** "Implement this change" means change only that. If unrelated code must change, tell me first.
5. **Ask one short question only when blocked.** Otherwise state your assumption and proceed.

## Skills
- **`impeccable` is the master design skill.** Use it for every design, redesign, polish, critique or audit. Its rules win on taste, layout, color, type, motion and a11y.
- **`gsap`** for animation and scroll work (timelines, ScrollTrigger).
- **`threejs`** for 3D, only where it earns its cost.
- Project-local skills live in `./.agents/skills/` (`design-taste-frontend`, `animation-vocabulary`, `spline-interactive`); use them as supporting references when relevant. `./.claude/` is not where skills live.

## Preview with Playwright
Use the Playwright MCP to run and inspect the site yourself (`npm run dev`, reuse a running server on :3000).
- Screenshot only at **390px** (mobile) and **1440px** (desktop), after a batch of changes, and only the changed section when one section changed.
- Don't screenshot to verify what code shows (copy, classes, config). Don't re-screenshot a passing result.
- Check the console for errors while you're there.

## The bar: premium
Every section should feel like a $50k agency site, not a template.
- Generous whitespace, typography-led, restrained palette.
- Motion is subtle and purposeful; honor `prefers-reduced-motion`.
- One spacing scale, one radius family, one shadow language across the site.
- Premium means fast too: no layout shift, no scroll jank, pause off-screen canvas/WebGL.

## Tech stack
Next.js 14 (App Router), JavaScript (ask before TypeScript), Tailwind CSS, GSAP (+ Framer Motion where it fits), Three.js where justified. Deploy target: Vercel.

## Content
Don't invent content. Real copy comes from me, or you draft it when I ask. No lorem ipsum or placeholder images in near-final work; flag missing assets instead.

## Tracking files (keep short)
- **`DESIGN.md`**: the design system and its current state: palette, type, spacing, radii, motion, section order, and the text description of any reference I give (write it once, then work from the text). The built site is the source of truth; record every design decision here.
- **`CHANGELOG.md`**: dated, newest first, one line per meaningful change. No routine edits.
- **`notes.md`**: archived history from the earlier blueprint-based build. Read it only when you need the reasoning behind an existing component; don't add to it.
- `sample/landing_site_blueprint/` is the original blueprint: read-only, no longer the source of truth.

## Don't
- Add sections, pages or features I didn't ask for.
- Swap the stack because something is easier.
- Over-engineer: no premature abstraction or component-library bloat.
- Make several variants of an asset; make one and ask for feedback.
