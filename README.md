# SAMEEP STUDIO — Portfolio (V8)

A standalone, responsive portfolio for Sameep's independent creative practice.

## Preview locally

No build step or package installation is required. Open `index.html` in a browser, or run a simple local server from this folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy

Upload the contents of this folder to GitHub Pages or another static hosting provider. All local assets use relative paths, so the site can be served from a repository subpath.

## Interactions

- Responsive desktop and mobile layouts.
- Custom SAMEEP STUDIO geometric S mark and wordmark.
- GSAP / ScrollTrigger for the general reveal and timeline effects; the skills fall is driven by a native scroll-progress controller and does not depend on the animation CDN. Reduced-motion preferences are respected.
- Wider, scroll-drawn SVG story ribbon with roomier milestone cards; reached milestones illuminate and the active milestone receives a stronger lime glow.
- Compact 16:9 CSS 3D project ring with a clearly featured active card, quieter side previews, filters, pagination, previous/next controls, drag/swipe and **smoothed mouse-wheel rotation while hovering the carousel**.
- Landscape project cards with a 16:9 badge and clear client/concept labels.
- Creative workflow toolkit with higher-contrast, more readable tool chips.
- Sticky technical-skills tunnel with two full passes of 34 skill/tool marks across balanced left and right rails. V8 restores a dark, perspective-rich corridor with lime lighting; the rails and falling-pose portrait remain synchronised to page scroll with restrained 2.5D movement, never a full 360° body turn.
- The standing portrait arrival now includes a head-to-shoes flash scan and a stretch-settle word animation behind the figure.
- A closing monochrome crowd scene sits before the footer. A moving background crowd and staggered foreground/background pedestrian cut-outs cross in opposite directions at different scales and speeds; motion starts when the scene enters view.
- Desktop cursor and parallax treatments.
- Project enquiry form that opens the visitor's email app with the brief prefilled.
- Fiverr, LinkedIn, Instagram and direct email links.

## Work classification

- **Client work:** PX Tax Classes; Physiotherapy Clinic (Poland).
- **Concepts:** SONIQ Earbuds; AUREL Perfume; GLOW THEORY Vitamin C Serum; Embera Coffee; GILD & GLAZE; VÉRAN Watch.

Project video previews are intentionally left as placeholders until Sameep supplies the final media. The current 3D work ring is designed for a 16:9 presentation. Each project supports its own `mediaRatio` value; a `9:16` clip is framed vertically inside the landscape card.

## Skills included

Python, C++, SQL, HTML, CSS, JavaScript, React, AI / ML, Deep Learning, AI Agents, AI Automation, Vercel, Streamlit, Claude Code, Codex, ChatGPT, RAG, LLM, Prompt Engineering, Vector Database, Excel, Blender, DaVinci Resolve, CapCut, Clipchamp, Google Flow, Veo, Kling AI, Runway, Higgsfield, ElevenLabs, Canva, YouTube and Instagram.

## Important implementation notes

- The hero portrait is a stylised, generated visual based on the supplied photograph. The technical-skills corridor uses a separate generated falling-pose cutout. Its movement is scrubbed by the visitor’s scroll, **not a rigged real-time 3D character**. At the tunnel exit, a centred standing portrait arrives in the About section; a head-to-shoes flash scan and oversized low-contrast stretch-settle typography animate behind it.
- The selected-work ring uses CSS 3D transforms and wheel / pointer interaction, not a WebGL scene. Card dimensions remain landscape 16:9; portrait footage is contained within that frame rather than cropped.
- The skill/tool marks are local inline SVG illustrations; they do not require remote icon CDNs. The closing crowd image is a locally bundled generated monochrome visual.
- The enquiry form is client-side only; it does not store form data or send messages through a server. It opens the visitor's configured email application.
- Google Fonts and GSAP / ScrollTrigger load from CDNs. The local layout, carousel and CSS motion remain available if the animation CDN is unavailable.
- The previous portfolio site remains untouched; this is a separate website.
