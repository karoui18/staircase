# Under-stair configurator

A static, single-page furniture and room visualization with six switchable furniture layouts (options A–F). Vanilla JavaScript and Three.js loaded from a pinned CDN URL; an interactive SVG fallback is available without the CDN. No npm dependencies, build step, or backend.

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

## Design gallery and staircase reference

The sidebar contains six keyboard-accessible design buttons with geometry-derived SVG snapshots, hover and selected states. Click to switch the shared 3D/SVG model while retaining the current room and camera settings. Rounded designs E/F retain separate radius values. No additional runtime dependencies were introduced.

- A: five vertical compartments.
- B: continuous drawers and upper cabinets.
- C: hybrid drawers and full-height wardrobe.
- D: lateral bench.
- E: central bench and rounded column.
- F: hybrid drawers, optional niche and rounded column.

Measured underside reference (mm): x = 0 / 500 / 1000 / 1500 / 2000; heights = 657 / 1011 / 1366 / 1728 / 2075. The staircase underside interpolates these points, with the furniture centred in the 2000 mm opening. The conflicting raw depth readings of 845–870 mm are exposed as an adjustable stair-width control. The original stair photos were not recovered. Tread count, finish, thickness, stair structure and door/WC geometry are provisional; this is not a fabrication or collision-certified model. Rounded columns are exterior visualization solids; internal fittings and opening hardware are not modeled.

## Flooring

Honey-coloured oak Hungarian-point (point de Hongrie) parquet, with 45-degree mitred chevrons pointing in world +X (left to right along the cabinet). The WebGL canvas texture and projected SVG fallback share the same procedural board layout. Nominal plank width is approximately 99 mm perpendicular to its grain and diagonal run is approximately 396 mm; these and the colour palette are illustrative, pending a product reference or photo. The floor finish is independent of the cabinet material selector.
