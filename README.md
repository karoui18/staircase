# Under-stair configurator

A static, single-page furniture and room visualization of the rounded hybrid (option F). Vanilla JavaScript and Three.js loaded from a pinned CDN URL; an interactive SVG fallback is available without the CDN. No npm dependencies, build step, or backend.

## Run locally

From this directory, run `python3 -m http.server 8000` and open http://localhost:8000. Internet access and WebGL are needed for the textured Three.js renderer.

## Deploy on Vercel

Import the GitHub repository, select the Other framework preset, use the repository root, and leave the build and install commands empty. Serve the root directory as static output (output directory `.` if an override is needed).

## Features

- Perspective, front, top, and side camera presets; orbit and zoom.
- Adjustable rounded column, finishes, niche, stairs, and room visibility.
- Adjacent door and opposite WC entrance with adjustable door and corridor parameters.
- Procedural wood texture, lighting and shadows.

## Design assumptions

Furniture envelope: 1970 mm wide, 820 mm deep, 635–2030 mm high. Stair, door and corridor details are indicative and adjustable where supported. This is a conceptual visualization, not a fabrication or collision-certified model. The real room and opening dimensions must be checked before construction.

## Validation

JavaScript syntax checked. Actual textured WebGL rendering depends on browser and CDN availability; it has not been independently verified in this environment.
