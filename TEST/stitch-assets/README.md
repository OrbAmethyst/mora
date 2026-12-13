# Stitch assets — downloaded via Google Stitch MCP (13 Dec 2026)

Projects found:
- `projects/5945989385549778761` — Progressive Reading Habit App (18 screens)
- `projects/14195076225111280315` — Daily Reading Habit App (15 screens, incl. artwork image screens)

Files here:
- `iris.jpg`, `teapot.jpg`, `cabin.jpg` — original generated artwork screens (896×1200 JPEG)
  from the Daily project image screens (botanical iris / teapot with figs & olive / lake cabin).
- `today_obsidian_dark.html` — Daily project screen `today_obsidian_dark.html`
  (file `17823575739918257919`).
- `code_horizon.html` — Daily project `code.html` (file `17823575739918254313`),
  the Fanned Carousel · Horizon Gradient Blur screen.

Download route: `stitch.googleapis.com/v1/projects/{id}/files/{file}:download`
with the MCP API key; responses are JSON-wrapped (`dataString`) and were decoded locally.
The alpine artwork used by the Horizon cards exists only as lh3 URLs inside the HTML
exports (Google-login-gated), so Figma/web keep a generated alpine fill for that card;
swap the fill with the original anytime.
