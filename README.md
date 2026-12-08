# Atharva Karpe — Portfolio v2

A WebGL-driven portfolio: a full-page particle field (22k points) that morphs between
shapes as you scroll, plus GSAP-choreographed sections and Lenis smooth scrolling.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the build locally
```

## Edit content

**All text lives in `src/data/content.js`**: projects, experience, certifications, metrics,
toolkit, contact details. Change it there; the page re-renders from it. The certification
count updates automatically from the `certifications` array.

## Structure

```
index.html                     page shell (sections + meta/SEO)
public/                        copied as-is: favicon, resume PDF
src/
  main.js                      boot order: render → WebGL → scroll → animations → preloader
  data/content.js              ALL portfolio content
  styles/
    base.css                   tokens, fonts, background layers, grain
    components.css             preloader, cursor, nav, buttons, spotlight cards
    sections.css               every section's layout and effects
  js/
    webgl/
      scene.js                 Three.js renderer, cursor repulsion, morph/position/fade API
      shapes.js                point clouds: cloud, globe, wave, helix, galaxy
      shaders.js               GLSL: staggered morph, burst, colour, glow sprites
    core/
      smooth-scroll.js         Lenis synced to GSAP's ticker
      cursor.js                dot + ring cursor with contextual labels
      preloader.js             counter + curtain intro (skipped on repeat visits)
      interactions.js          magnetic, tilt, spotlight, text scramble, IST clock, menu, toast
    sections/
      render.js                data → markup
      integration-map.js       interactive SVG systems map with auto-tour
      animations.js            pins (horizontal work, lifecycle), scene sync, reveals
_legacy/index.html             the previous single-file site, kept for reference
.github/workflows/deploy.yml   GitHub Pages deploy on push to main
```

## Recruiter features

| Feature | Where | Edit in |
|---|---|---|
| **Hiring-for switch**: Technical vs Techno-functional; changes headline, facts, résumé, section order | Hero; share `?for=technical` / `?for=functional` | `modeCopy` in content.js |
| **Case-study pages**: architecture diagram, stakeholders, illustrative code, result | "Read the case study" buttons; deep link `#case-1`…`#case-7` | `caseDetails` in content.js |
| **Ask my agent**: Agentforce-style Q&A with a visible Topic → Action trace, answers only from portfolio data | Bottom-right button | `src/js/features/agent.js` |
| **SOQL console**: query the portfolio (`SELECT Name FROM Project__c WHERE Impact__c > 30`) | `Ctrl+K` or `/`, nav `>_` button | `src/js/features/console.js` |
| **Proof + testimonials**: hidden until you add links / real quotes | Proof section | `links`, `testimonials` in content.js |
| **Analytics**: GoatCounter, off until configured | n/a | `links.goatcounter` |

## How the scene follows the page

Each section declares what the particles should do:

```html
<section data-morph="2" data-scene-x="3" data-scene-opacity=".4">
```

- `data-morph`: 0 cloud · 1 globe · 2 wave · 3 helix · 4 galaxy
- `data-scene-x`: horizontal offset in world units (scaled down on small screens)
- `data-scene-opacity`: brightness behind that section

## Deploy (GitHub Pages)

1. Push this folder to the repo's `main` branch.
2. Repo → Settings → Pages → Source: **GitHub Actions**.
3. Each push builds and deploys `dist/`. `base: './'` in `vite.config.js` keeps paths relative.

## Accessibility & performance

- `prefers-reduced-motion`: no WebGL, no smooth scroll, no preloader; content shows statically.
- No WebGL support: falls back to the animated aurora background.
- Mobile: fewer particles, capped pixel ratio, no custom cursor, vertical project list.
- Three.js loads as a separate chunk after the text has rendered.
