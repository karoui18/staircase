# Under-stair configurator

A static, single-page furniture and room visualization with six switchable furniture layouts (options A–F). Vanilla JavaScript and Three.js loaded from a pinned CDN URL; an interactive SVG fallback is available without the CDN. Flowbite 4.0.1 is loaded from a pinned CDN for the UI. No npm dependencies, build step, or backend.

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

The sidebar contains six keyboard-accessible design buttons with geometry-derived SVG snapshots, hover and selected states. Click to switch the shared 3D/SVG model while retaining the current room and camera settings. Rounded designs E/F retain separate radius values. Gallery thumbnails are generated from the same model; the responsive gallery is vertical on desktop and horizontally scrollable on mobile.

- A: five vertical compartments.
- B: continuous drawers and upper cabinets.
- C: hybrid drawers and full-height wardrobe.
- D: lateral bench.
- E: central bench and rounded column.
- F: hybrid drawers, optional niche and rounded column.

Measured underside reference (mm): x = 0 / 500 / 1000 / 1500 / 2000; heights = 657 / 1011 / 1366 / 1728 / 2075. The staircase underside interpolates these points, with the furniture centred in the 2000 mm opening. The conflicting raw depth readings of 845–870 mm are exposed as an adjustable stair-width control. The original stair photos were not recovered. Tread count, finish, thickness, stair structure and door/WC geometry are provisional; this is not a fabrication or collision-certified model. Rounded columns are exterior visualization solids; internal fittings and opening hardware are not modeled.

## Flooring

Honey-coloured oak Hungarian-point (point de Hongrie) parquet, with 45-degree mitred chevrons pointing in world +X (left to right along the cabinet). The WebGL renderer uses individual clipped board meshes with directional grain UVs and vertex colours; the SVG fallback uses matching individual board polygons and grain. Nominal plank width is approximately 99 mm perpendicular to its grain and diagonal run is approximately 396 mm; these and the colour palette are illustrative, pending a product reference or photo. The floor finish is independent of the cabinet material selector.

## Responsive workspace

- Desktop (1180 px and wider): three-column design gallery, primary 3D viewport, and configuration inspector.
- Tablet (761–1179 px): two-column gallery and viewport; grouped inspector beneath the viewport.
- Mobile (760 px and narrower): square-thumbnail horizontal gallery, full-width viewer, large camera controls, then configuration fields.
- Camera preset buttons, reset, +/- zoom, pointer orbit, two-finger pinch zoom and keyboard arrow/+/− controls. Room dimensions can collapse using Flowbite; essential controls and layout have local fallback CSS/JS.
- Design direction: restrained warm architectural palette, clear type hierarchy, subtle hover/active states, reduced-motion support and focus indicators. Based on the [Flowbite CDN quickstart](https://flowbite.com/docs/getting-started/quickstart/) and [Taste Skill](https://github.com/Leonxlnx/taste-skill) design/redesign guidance, adapted for an interactive product workspace rather than a landing page.

Validation: exact model/geometry source preserved through the UI redesign; JavaScript syntax, unique and referenced control IDs, and simulated DOM interaction tests passed (A–F switching, radius retention, camera presets, zoom, finish, collapse, references and floor markup). Real browser screenshots at 1440/1024/768/390 px, loaded Flowbite behaviour, mobile touch behaviour and final WebGL rendering are not yet verified; external CDN/network access from the test runtime was unavailable.
