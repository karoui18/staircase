# Under-stair configurator

A static, single-page furniture and room visualization with nine switchable furniture layouts (options A–I). Vanilla JavaScript and Three.js loaded from a pinned CDN URL; an interactive SVG fallback is available without the CDN. Flowbite 4.0.1 is loaded from a pinned CDN for the UI. No npm dependencies, build step, or backend.

## Run locally

From this directory, run `python3 -m http.server 8000` and open http://localhost:8000. Internet access and WebGL are needed for the textured Three.js renderer.

## Deploy on Vercel

Import the GitHub repository, select the Other framework preset, use the repository root, and leave the build and install commands empty. Serve the root directory as static output (output directory `.` if an override is needed).

## Features

- Perspective, front, top, and side camera presets; orbit and zoom.
- Adjustable rounded column, finishes, niche, stairs, and room visibility.
- Bedroom door and perpendicular WC doorway with adjustable door and corridor parameters.
- Procedural wood texture, lighting and shadows.

## Design assumptions

Furniture envelope: 1970 mm wide, 820 mm deep, 635–2030 mm high. Stair, door and corridor details are indicative and adjustable where supported. This is a conceptual visualization, not a fabrication or collision-certified model. The real room and opening dimensions must be checked before construction.

## Validation

JavaScript syntax checked. Actual textured WebGL rendering depends on browser and CDN availability; it has not been independently verified in this environment.

## Design gallery and staircase reference

The sidebar contains nine keyboard-accessible design buttons with geometry-derived SVG snapshots, hover and selected states. Click to switch the shared 3D/SVG model while retaining the current room and camera settings. Rounded designs E/F retain separate radius values. Gallery thumbnails are generated from the same model; the responsive gallery is vertical on desktop and horizontally scrollable on mobile.

- A: five vertical compartments.
- B: continuous drawers and upper cabinets.
- C: hybrid drawers and full-height wardrobe.
- D: lateral bench.
- E: central bench and rounded column.
- F: hybrid drawers, optional niche and rounded column.
- G: unmodified PLATSA layout.
- H: NORDLI 40 + 80 cm drawer bases, METOD upper storage, PLATSA right unit and custom joinery.
- I: PLATSA/HJÄLPA drawer bases, forward-facing METOD cabinet plus separately accessible side-facing rear METOD cabinet.

Measured underside reference (mm): x = 0 / 500 / 1000 / 1500 / 2000; heights = 657 / 1011 / 1366 / 1728 / 2075. The staircase underside interpolates these points, with the furniture centred in the 2000 mm opening. The conflicting raw depth readings of 845–870 mm are exposed as an adjustable stair-width control. The user subsequently supplied real staircase photographs and perspective sketches; the appearance now follows these visual references while ignoring the sketch legends. Tread count, exact component dimensions and door/WC geometry are still provisional; this is not a fabrication or collision-certified model. Rounded columns contain conceptual shelves and a moving curved leaf; physical opening hardware and collision clearance remain unverified.

## Flooring

Honey-coloured oak Hungarian-point (point de Hongrie) parquet, with 45-degree mitred chevrons pointing in world +X (left to right along the cabinet). The WebGL renderer uses individual clipped board meshes with directional grain UVs and vertex colours; the SVG fallback uses matching individual board polygons and grain. Nominal plank width is approximately 99 mm perpendicular to its grain and diagonal run is approximately 396 mm; these and the colour palette are illustrative, pending a product reference or photo. The floor finish is independent of the cabinet material selector.

## Responsive workspace

- Desktop (1180 px and wider): three-column design gallery, primary 3D viewport, and configuration inspector.
- Tablet (761–1179 px): two-column gallery and viewport; grouped inspector beneath the viewport.
- Mobile (760 px and narrower): square-thumbnail horizontal gallery, full-width viewer, large camera controls, then configuration fields.
- Camera preset buttons, reset, +/- zoom, pointer orbit, two-finger pinch zoom and keyboard arrow/+/− controls. Room dimensions can collapse using Flowbite; essential controls and layout have local fallback CSS/JS.
- Design direction: restrained warm architectural palette, clear type hierarchy, subtle hover/active states, reduced-motion support and focus indicators. Based on the [Flowbite CDN quickstart](https://flowbite.com/docs/getting-started/quickstart/) and [Taste Skill](https://github.com/Leonxlnx/taste-skill) design/redesign guidance, adapted for an interactive product workspace rather than a landing page.

Validation: exact model/geometry source preserved through the UI redesign; JavaScript syntax, unique and referenced control IDs, and simulated DOM interaction tests passed (A–F switching, radius retention, camera presets, zoom, finish, collapse, references and floor markup). Real browser screenshots at 1440/1024/768/390 px, loaded Flowbite behaviour, mobile touch behaviour and final WebGL rendering are not yet verified; external CDN/network access from the test runtime was unavailable.

## Photo-based stair and door reconstruction

The reference photos show a warm light-oak lower quarter-turn staircase with a prominent continuous outer stringer, a wall stringer, closed treads/risers, square-profile spindles, sloping handrail and newel posts. These are modeled as separate textured timber components, independent of the furniture finish. Three lower winders and eleven straight-flight steps, rail spacing and continuation beyond the measured opening are estimates, not measured construction dimensions. The previous underside measurements and six furniture configurations remain unchanged. Top view retains the lower turn while hiding the main flight. The scene includes a right-hinged white two-panel door and metal handle, white walls and skirting; the door-direction control defaults to opening into the adjoining room (interpretation of the perspective references) and also supports opening into the hall. Exact swing direction is not conclusively established by the closed-door photos. No personal reference images are included in this public repository.

Validation: JavaScript syntax, measured underside stations, stair polygon heights and sampled furniture clearance at 845/860/870 mm widths, both door swing directions and top-view geometry checked. Simulated UI tests: initial=true, six=true, roomSwing=true, hallSwing=true, top=true, hideStair=true. Live WebGL appearance and full collision analysis remain unverified.

## Architectural integration

The upper stair now meets a modeled landing at an estimated 2.70 m upper floor level. A 2.44 m ceiling underside and a slab with an open stairwell are modeled, with a ceiling visibility switch. Interior view sections stair components above the ceiling line; disabling the ceiling restores the complete flight and landing. Top view retains the lower winders without the ceiling or main flight. The default camera is lower and more frontal, and oak grain contrast has been reduced. The ceiling and upper-floor levels are estimates, not dimensions supplied by the user. Prior measured underside stations and all six furniture builders are unchanged. JavaScript syntax, stair-to-landing alignment, ceiling section heights, sampled cabinet clearance, and simulated UI tests passed. Real-browser WebGL visual review remains outstanding.

## Current modular architecture (A–I)

Native ES modules; no npm install/build required. Serve over HTTP(S), not `file://`. The entry point is `index.html` → `js/app.js`. `styles.css` is independent. Each option has its own file in `js/options/A.js` through `I.js`; the option registry and depth metrics are in `js/options/index.js`. Shared custom components live in `custom-parts.js`; catalogue-based IKEA meshes in `ikea-parts.js` and `G.js`. `core.js` owns measured dimensions, shared state and primitives. `staircase.js`, `doors.js`, `room.js`, `floor.js`, `camera.js`, `vector.js` and `renderer.js` own their respective subsystems. Add a new option by exporting its builder and registering its metadata and builder in `options/index.js`.

Lighting is independently switchable in the inspector: `js/lighting/studio.js` (fast direct lighting) and `js/lighting/daylight.js` (Three.js analytic Sky, PMREM environment, door-angle-dependent RectAreaLights). The `lighting/index.js` controller caches rigs and handles fallback. This is image-based indirect lighting and portal proxies, **not** ray-traced multi-bounce GI or true path-tracing portals. Source positions are assumptions, not a measured daylight simulation. Shadow maps update on changes to geometry or lighting instead of each camera movement. Duplicate and degenerate meshes are filtered, selected trim materials have depth offsets, and curved leaves and shelves are partitioned to limit z-fighting; not a general Boolean intersection solver.

H and I use real IKEA France catalogue dimensions and original meshes, not proprietary GLB assets. NORDLI drawers are 470 mm deep overall, 540 mm high. METOD wall carcasses are 366 mm deep without their rail (376 mm with it); supports, rail allowance and custom front compatibility need installer verification. In I the rear 400 mm wide carcass opens at the exposed right end; verify reach, anchorage, door clearance and safe mounting before buying. The forward drawer bases have an inaccessible service void behind them; it is not counted as usable storage. The existing G shopping list is retained; H/I component references are shown in the UI, but custom joinery costs and stock are not estimated. WC exit camera remains available for every option. 
