# Under-stair configurator

A static, single-page furniture and room visualization with six switchable furniture layouts (options A–F). Vanilla JavaScript and Three.js loaded from a pinned CDN URL; an interactive SVG fallback is available without the CDN. Flowbite 4.0.1 is loaded from a pinned CDN for the UI. No npm dependencies, build step, or backend.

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

The sidebar contains six keyboard-accessible design buttons with geometry-derived SVG snapshots, hover and selected states. Click to switch the shared 3D/SVG model while retaining the current room and camera settings. Rounded designs E/F retain separate radius values. Gallery thumbnails are generated from the same model; the responsive gallery is vertical on desktop and horizontally scrollable on mobile.

- A: five vertical compartments.
- B: continuous drawers and upper cabinets.
- C: hybrid drawers and full-height wardrobe.
- D: lateral bench.
- E: central bench and rounded column.
- F: hybrid drawers, optional niche and rounded column.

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

## Current modular architecture (A–F)

Native ES modules; no install or build step. `index.html` loads `js/app.js`; serve over HTTP(S). Each option is independent in `js/options/A.js` through `F.js`. Options G–I and IKEA-specific components have been removed. The staircase, room, doors, cameras, materials and parquet remain independent modules.

### Lighting

- Studio: direct lights for fast geometry editing.
- Architectural daylight: analytic sky, PMREM and opening-dependent area lights (raster preview, not GI).
- Global illumination: `js/lighting/gi.js` uses the pinned MIT-licensed three-gpu-pathtracer 0.0.24 and three-mesh-bvh 0.9.5 with Three.js r180. `sky.js` captures the analytic sky as a raw half-float cubemap, not a PMREM atlas. Actual stochastic multi-bounce light transport is computed progressively, with 6/8/10 bounce and 32/128/256 sample presets. Exposure is adjustable. Camera changes reset accumulation; geometry changes invalidate the BVH. Switching away stops rendering; GPU/module failures fall back to Studio. No exact real-world daylight direction, window size, surface reflectance or fixture output has been measured. Rectangular doorway and stairwell emitters approximate light entering openings; they are not sampling-only portals. The room remains a cutaway design study, not a calibrated architectural lighting simulation. No denoiser is claimed.

The WC-exit first-person view works across all remaining options. Curved-door, drawer and cabinet interactions are preserved. Physical construction dimensions and collisions still need site checks.

The GI draft preset renders at 35% linear resolution for responsive review; High uses 75%, Final 100%. Pause/resume retains accumulated samples, and Restart clears them. The 80 ms inter-frame yield prevents continuous GPU submission from starving interaction.

## Plan-based ground-floor context

`js/ground-floor.js` adds the interior footprint (8.04 × 8.24 m), plan-derived exterior apertures, bedroom/dressing transition, utility room, open kitchen/living space and 2.07 × 1.00 m WC. The 2022 construction plan is registered approximately to the later measured stair and photo-based bedroom door; the local geometry is retained where the references differ. Current furniture and finishes outside the known stair/parquet area are not surveyed; generic counters represent the planned kitchen layout, and window glazing is optically open. Source documents and photos are not included. `Room` is an elevated cutaway, `Top` shows the floor plan, and `WC exit` enables the full context by default. Local `3D`, `Front`, `Doors` and stair-only inspection remain focused on the existing cabinet. The WC-exit camera defaults to 1.75 m above the floor, a level gaze and approximately 75° horizontal field of view, with eye height 1.40–1.90 m and signed position −350 to +650 mm relative to the WC wall. The full-ground-floor toggle permits comparison with the previous local cutaway.

## Ray tracing and PBR materials

Four selectable modes: Studio and Architectural daylight (raster), RT (two-bounce progressive ray-traced preview, 16/32/64 samples at 35/65/100% scale), and RT-GI (6/8/12 bounces, 32/128/256 samples at 35/75/100% scale). Both RT modes use the existing WebGL path tracer/BVH and physical sky rig, not hardware RTX/DXR or a dedicated real-time hardware pipeline. `js/materials/pbr.js` owns the shared MeshPhysicalMaterial library. Original seamless procedural albedo, tangent-space normal and linear roughness maps distinguish oak, matte plaster, lacquer, brushed metal and ceramic; clearcoat approximates satin timber varnish and painted finishes. Grain UVs follow face directions in metre units. The parquet retains its actual mitred plank geometry and per-board tone. No proprietary or external texture scans; reflectance/finish parameters are illustrative, not measured. Camera, staircase and floor-plan geometry are unchanged.

## Cabinet finishes

Eight presets: Oak + greige, White, White + oak, Sage green, Sage green + oak, Muted blue, Muted blue + oak, Walnut. `js/materials/finishes.js` defines approximate, IKEA-inspired colours (not official manufacturer paint codes). Solid finishes use lacquer on all wooden cabinet surfaces. Mixed finishes use lacquer on closed cabinetry and natural oak on worktops, open storage and slatted accents. Original oak/greige and walnut assignments are retained. The furniture registry scopes finish changes to newly built cabinet geometry, leaving stair, parquet and surrounding room materials unchanged. PBR, RT, RT-GI, SVG and sidebar previews share the same palette.

## Door and drawer animation

`js/motion.js` owns time-based eased poses (roughly 420–650 ms for full travel). Drawers translate as a complete tray, while flat, curved and room door leaves rotate with their hardware around the existing hinge. Repeated clicks reverse from the current pose, Close all animates open components together, and manual room-door sliders remain direct controls. Reduced-motion preferences disable animations. The WebGL renderer moves only tagged meshes during the animation and updates lighting; RT/RT-GI use the raster preview during movement and restart accumulation at the final pose. The vector fallback also follows the intermediate poses. Existing opening angles, travel, cabinet dimensions and conceptual hinge clearances remain unchanged.

## Real-time architecture lighting

Default mode: rasterized PBR with physical sky, shadow-mapped sun, modeled window area emitters, proposed interior spotlights, optional furniture strips, and single-frame GTAO at 60% resolution. No progressive accumulation is used in Architecture; AO is skipped while orbiting, zooming or animating moving parts and restored at rest. The older Studio and simple Daylight modes remain available. RT and RT-GI use the same proposed architectural lights, not the old doorway-only rig. Day / Mixed / Night presets, independent daylight and artificial dimmers, 2700 / 3000 / 4000 K approximate colour settings, AO and furniture LED toggles. `js/lighting/fixtures.js` is the proposed editable fixture layout, not a surveyed electrical plan; only the sun and a single hall spot cast raster shadows to limit render cost. `js/ground-floor.js` builds thin alpha-blended PBR clear panes and stores the actual window opening coordinates, used by `js/lighting/architecture.js`. Panes do not block shadows or GTAO. Glazing is a fast clear-glass approximation, not physical refraction. Area lights approximate diffuse window light and interior bounce; no baked lightmaps, real-time ray-traced GI, calibrated lux values, or measured FPS are claimed. `js/lighting/post.js` owns the postprocessing and falls back to direct PBR if unsupported.

The proposed fixture lumen values are reference ratings; renderer power is scaled for exposure, with hemispherical interior bounce fill. This avoids clipping pale cabinetry and parquet in Mixed mode without claiming photometric calibration.

## Design workbench

The original A–F option builders remain available; session-local editable copies use `js/design/study.js`. The workbench estimates clear storage volume, modeled closed/current passage, and potential interference at 12 opening increments using footprint and local height screening. Exports: concept SVG, DXF closed-plan outlines (mm), panel bounding inventory CSV and study JSON. These are design-study outputs, not fabrication-certified drawings. See `docs/design-workflow.md` for design and maker verification rules. Existing geometry, materials and rendering modes are unchanged for original options.

## Expanded design collection

Options G–L are six new bespoke concepts; A–F remain the original reference builders. New concepts are defined in `js/options/concepts.js`, including proposed localized LED accents and the tall sliding rack. All support editable copies and design-workbench metrics/exports. See `docs/new-concepts.md` for design rationale and limitations.

## Interactive-first rendering

RT and RT-GI are explicitly requested stills, not progressive work triggered by navigation. The normal view remains PBR and GTAO even when a still mode is selected. Refine still uses independent 35/65/100% resolution and 32/128/256 sample targets; a fixed view, scene and integrator retain accumulation as the sample target increases. Camera motion suspends tracing and shows rasterized interaction, with no auto-restart. A changed camera cannot reuse the old per-pixel accumulation without reprojection; the BVH is retained for camera-only changes. Scene/light changes invalidate samples. This is not hardware-accelerated real-time path tracing or temporal denoising.

## Lightweight game-style scene rendering

Parquet now uses a cached 1024 px repeating texture atlas generated from the existing mitred plank geometry rather than thousands of individual triangles. A small camera-independent floor contact AO map is generated from static footprints and retained in an eight-entry LRU cache; it is a geometric approximation, not bounced irradiance. Static opaque meshes merge by material and local 3m zone; moving and transparent geometry remain independent. Geometry and merged buffers are reused within bounded caches. Shadow maps are invalidated only by geometry/lighting changes, not camera movement. Interactive pixel ratio is capped at .85 during movement (1.5 at rest); Speed mode disables the extra GTAO pass, retaining baked contact AO. The status shows submitted draw calls and cache sizes, not FPS. No temporal reprojection or hardware real-time RT is claimed.

## Option M — rounded open end shelves

Option A-inspired variation using the approved concept widths 450/450/400/320/220 mm (1840 mm total), retaining the original A open/drawer/open/closed sequence before the new open rounded shelf tower. All bays are 820 mm deep by default. The five intermediate shelves have a quarter-round front-right corner, with an open side toward the doorway and a back and left support. The closed cupboard is automatically narrowed if the adjustable gap moves the modeled switch closer than 30 mm. At the default 130 mm gap, the switch begins at x=1930 mm and the unit ends at 1840 mm (90 mm clearance). This is a modeled clearance, not a site measurement. A–L are unchanged. Direct link: `?option=M`.

## Web & Pinterest inspiration collection N–W

Ten original parametric adaptations of selected public design references, with links in the design workbench. N–W use a nominal 1840 mm width, reduced by up to 40 mm at the minimum adjustable door gap to preserve 30 mm modeled switch clearance. All use the existing measured slope and ≤820 mm nominal depth. Select an inspiration option to apply its proposed palette; all finishes remain selectable. Includes rounded cane cabinetry, slats, side-facing shelves, curved niche, illuminated mosaic, handleless fronts, continuous sideboard, pull-out storage, two-track sliding panels and Shaker detailing. Cane is an opaque procedural visual approximation, not physical weave or ventilation. Hardware and switch measurement require on-site validation. A–M remain independent. Sources are linked, not redistributed.

## Hybrid baked floor lighting and garden walking view

The existing contact-AO map is complemented by a real `MeshPhysicalMaterial.lightMap` on parquet surfaces, using shared world-position UV1. A small analytical 64×64 day/fixture diffuse field is baked from modeled windows, proposed fixtures and approximate static wall visibility; eight structural contexts are cached. Dimming and colour temperature recombine the cached fields without rebaking; moving leaves and furniture retain dynamic PBR/direct lights. This is a lightweight irradiance approximation, not an offline multi-bounce bake of every room surface. An original procedural grass texture, exterior strips and a cached half-float analytic sky/grass cubemap provide outdoor context from the WC/full-floor walking view; this is illustrative, not the actual garden or a photographic HDRI. The cutaway and top views retain neutral backgrounds. WC view supports WASD (physical keys also work as ZQSD), arrows, drag look, optional pointer lock, Shift speed, E/locked click interaction, touch directional buttons and reset. Approximate polygon/cylinder collision checks against room and moving cabinetry prevent ordinary wall crossing; no stair climbing, physics or clearance certification. All 23 design builders preserved.

## M collection — X, Y, Z, AA, AB, AC

Six separate designs derived from M, retaining its switch-safe 1840 mm nominal width. X reduces the second open bay from four compartments to two. Y gives that bay a hinged door and two internal shelves. Z replaces the second module (drawer bank) with a cupboard and one shelf. AA widens the curved end to 320 mm, with three intermediate curved shelves. AB adds two drawers below a single illuminated display niche. AC reduces the full cabinet depth to 700 mm for more passage space, with fewer middle and curved shelves. All other new variants are 820 mm deep. Original M and A–W remain unchanged. All new options support independent editable studies, finishes, animations and concept exports. Switch clearance is modeled, not surveyed; verify hardware, opening interference and usable storage before fabrication.
